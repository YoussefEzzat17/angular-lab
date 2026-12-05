package com.angularlab.server;

import com.jayway.jsonpath.JsonPath;
import java.net.CookieManager;
import java.net.CookiePolicy;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.util.UUID;

/** One browser: its own cookies, and the CSRF token it reads from the XSRF-TOKEN cookie. Talks to a running server. */
public class TestBrowser {

	public static final String PASSWORD = "correct-horse-9";

	public record Reply(int status, String body) {
		public <T> T json(String path) {
			return JsonPath.read(body, path);
		}
	}

	public final CookieManager cookies = new CookieManager(null, CookiePolicy.ACCEPT_ALL);
	private final HttpClient http = HttpClient.newBuilder().cookieHandler(cookies).build();
	private final int port;

	public TestBrowser(int port) {
		this.port = port;
	}

	public static String uniqueEmail() {
		return "user-" + UUID.randomUUID() + "@example.com";
	}

	public Reply send(String method, String path, String body, boolean withCsrf) throws Exception {
		HttpRequest.Builder request = HttpRequest.newBuilder(URI.create("http://localhost:" + port + path))
				.header("Content-Type", "application/json");
		if (withCsrf) {
			request.header("X-XSRF-TOKEN", csrfToken());
		}
		request.method(method, body == null ? HttpRequest.BodyPublishers.noBody() : HttpRequest.BodyPublishers.ofString(body));
		HttpResponse<String> response = http.send(request.build(), HttpResponse.BodyHandlers.ofString());
		return new Reply(response.statusCode(), response.body());
	}

	/** A request that changes data, with the CSRF header. */
	public Reply send(String method, String path, String json) throws Exception {
		return send(method, path, json, true);
	}

	public Reply get(String path) throws Exception {
		return send("GET", path, null, false);
	}

	public Reply write(String method, String path, String body) throws Exception {
		return send(method, path, body, true);
	}

	public String csrfToken() throws Exception {
		if (cookie("XSRF-TOKEN") == null) {
			send("GET", "/api/auth/csrf", null, false);
		}
		return cookie("XSRF-TOKEN");
	}

	public String cookie(String name) {
		return cookies.getCookieStore().getCookies().stream()
				.filter(c -> c.getName().equals(name)).map(c -> c.getValue()).findFirst().orElse(null);
	}

	public Reply register(String email) throws Exception {
		return write("POST", "/api/auth/register",
				"{\"email\":\"" + email + "\",\"password\":\"" + PASSWORD + "\",\"displayName\":\"Test\"}");
	}

	public Reply google(String sub, String email, boolean verified) throws Exception {
		return write("POST", "/api/auth/google",
				"{\"credential\":\"" + sub + "|" + email + "|" + verified + "|Google Name\"}");
	}

	public Reply login(String email, String password) throws Exception {
		return write("POST", "/api/auth/login", "{\"email\":\"" + email + "\",\"password\":\"" + password + "\"}");
	}
}
