package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.angularlab.server.exam.ExamDtos.CertificateView;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.Instant;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.openpdf.text.Rectangle;
import org.openpdf.text.pdf.PdfReader;
import org.openpdf.text.pdf.parser.PdfTextExtractor;

class CertificatePdfTests extends ExamIntegrationTest {

	private static final String ID = "AL-7K2M-9QXD";
	private static final String VERIFY = "https://angular-lab-omega.vercel.app/certificate/" + ID;
	private static final Instant ISSUED = Instant.parse("2026-12-05T10:15:00Z");

	private static CertificateView certificate(String name, int percent, boolean distinction) {
		return new CertificateView(ID, name, percent, distinction, ISSUED);
	}

	private static String text(byte[] pdf) throws Exception {
		return new PdfTextExtractor(new PdfReader(pdf)).getTextFromPage(1);
	}

	@Test
	void it_is_a_one_page_a4_landscape_pdf() throws Exception {
		byte[] pdf = CertificatePdf.render(certificate("Youssef Ezzat", 92, true), VERIFY);
		assertEquals("%PDF", new String(pdf, 0, 4, StandardCharsets.US_ASCII));
		PdfReader reader = new PdfReader(pdf);
		assertEquals(1, reader.getNumberOfPages());
		Rectangle page = reader.getPageSizeWithRotation(1);
		assertEquals(842, Math.round(page.getWidth()));
		assertEquals(595, Math.round(page.getHeight()));
		// The media box itself is landscape and nothing rotates it, so every viewer shows it the same way up.
		Rectangle box = reader.getPageSize(1);
		assertEquals(842, Math.round(box.getWidth()));
		assertEquals(595, Math.round(box.getHeight()));
		assertEquals(0, reader.getPageRotation(1));
	}

	@Test
	void the_text_carries_the_name_id_score_and_signature() throws Exception {
		String text = text(CertificatePdf.render(certificate("Youssef Ezzat", 92, true), VERIFY));
		assertTrue(text.contains("Youssef Ezzat"), text);
		assertTrue(text.contains(ID), text);
		assertTrue(text.contains("Certificate"), text);
		assertTrue(text.contains("92%"), text);
		assertTrue(text.contains("Founder, Angular Lab"), text);
		assertTrue(text.contains("5 December 2026"), text);
		assertTrue(text.contains("Angular Lab Final Exam"), text);
		assertTrue(text.contains(VERIFY), text);
	}

	@Test
	void the_founders_name_appears_as_well_as_the_holders() throws Exception {
		String text = text(CertificatePdf.render(certificate("Sara Ali", 80, false), VERIFY));
		assertTrue(text.contains("Sara Ali"), text);
		assertTrue(text.contains("Youssef Ezzat"), "the founder's printed name under the signature: " + text);
	}

	@Test
	void with_distinction_appears_only_on_a_distinction_certificate() throws Exception {
		String distinction = text(CertificatePdf.render(certificate("Sara Ali", 92, true), VERIFY));
		assertTrue(distinction.contains("WITH DISTINCTION"), distinction);
		assertFalse(distinction.contains("PASSED"), distinction);

		String plain = text(CertificatePdf.render(certificate("Sara Ali", 80, false), VERIFY));
		assertFalse(plain.contains("WITH DISTINCTION"), plain);
		assertTrue(plain.contains("PASSED"), plain);
		assertTrue(plain.contains("80%"), plain);
	}

	@Test
	void the_metadata_names_the_certificate() throws Exception {
		PdfReader reader = new PdfReader(CertificatePdf.render(certificate("Sara Ali", 80, false), VERIFY));
		assertEquals("Angular Lab Certificate", reader.getInfo().get("Title"));
		assertEquals("Angular Lab", reader.getInfo().get("Author"));
		assertNotNull(reader.getInfo().get("Subject"));
	}

	@Test
	void a_very_long_name_shrinks_to_fit_on_one_page() throws Exception {
		String name = "Wolfeschlegelsteinhausenberger Dorffvoralternwaren Gewissenhaft";
		byte[] pdf = CertificatePdf.render(certificate(name, 75, false), VERIFY);
		assertEquals(1, new PdfReader(pdf).getNumberOfPages());
		assertTrue(text(pdf).contains(name));
	}

	@Test
	void accents_and_apostrophes_in_a_name_survive() throws Exception {
		String name = "Zoë O'Brien-Núñez";
		assertTrue(text(CertificatePdf.render(certificate(name, 75, false), VERIFY)).contains(name));
	}

	@Test
	void it_renders_quickly_after_the_first_call() throws Exception {
		CertificateView certificate = certificate("Youssef Ezzat", 92, true);
		CertificatePdf.render(certificate, VERIFY);
		long start = System.nanoTime();
		CertificatePdf.render(certificate, VERIFY);
		long millis = (System.nanoTime() - start) / 1_000_000;
		assertTrue(millis < 200, "rendered in " + millis + " ms");
	}

	@Test
	void the_output_stays_small() {
		byte[] pdf = CertificatePdf.render(certificate("Youssef Ezzat", 92, true), VERIFY);
		assertTrue(pdf.length < 600_000, "fonts are subset, so the file is " + pdf.length + " bytes");
	}

	@Test
	void samples_are_saved_for_the_owner_to_look_at() throws Exception {
		Path target = Path.of("target");
		Files.createDirectories(target);
		Files.write(target.resolve("sample-certificate.pdf"),
				CertificatePdf.render(certificate("Youssef Ezzat", 92, true), VERIFY));
		Files.write(target.resolve("sample-certificate-passed.pdf"),
				CertificatePdf.render(certificate("Sara Al-Hassan", 78, false), VERIFY));
		assertTrue(Files.size(target.resolve("sample-certificate.pdf")) > 0);
	}

	@Test
	void the_endpoint_serves_the_pdf_without_a_login() throws Exception {
		UUID user = insertUser();
		UUID attempt = jdbc.sql("""
				INSERT INTO exam_attempts (user_id, holder_name, started_at, deadline, submitted_at, status, correct_count, total, percent, passed, distinction)
				VALUES (:u, 'Sara Ali', now(), now(), now(), 'graded', 46, 50, 92, true, true) RETURNING id""")
				.param("u", user).query(UUID.class).single();
		String id = CertificateIds.next(new java.util.SplittableRandom(7));
		jdbc.sql("""
				INSERT INTO certificates (id, user_id, attempt_id, holder_name, percent, distinction)
				VALUES (:id, :u, :a, 'Sara Ali', 92, true)""").param("id", id).param("u", user).param("a", attempt).update();

		HttpResponse<byte[]> reply = get("/api/certificates/" + id + "/pdf");
		assertEquals(200, reply.statusCode());
		assertEquals("application/pdf", reply.headers().firstValue("Content-Type").orElse(""));
		assertEquals("attachment; filename=\"Angular-Lab-Certificate-" + id + ".pdf\"",
				reply.headers().firstValue("Content-Disposition").orElse(""));
		assertEquals("public, max-age=86400", reply.headers().firstValue("Cache-Control").orElse(""));
		String extracted = text(reply.body());
		assertTrue(extracted.contains("Sara Ali"), extracted);
		assertTrue(extracted.contains(id), extracted);
		assertTrue(extracted.contains("/certificate/" + id), "the QR and footer link to the verification page: " + extracted);

		assertEquals(200, get("/api/certificates/" + id.toLowerCase() + "/pdf").statusCode());
	}

	@Test
	void an_unknown_or_malformed_id_has_no_pdf() throws Exception {
		assertEquals(404, get("/api/certificates/AL-0000-0000/pdf").statusCode());
		assertEquals(404, get("/api/certificates/not-an-id/pdf").statusCode());
	}

	/** A plain client with no cookies at all, so a pass proves no login is needed. */
	private HttpResponse<byte[]> get(String path) throws Exception {
		return HttpClient.newHttpClient().send(HttpRequest.newBuilder(URI.create("http://localhost:" + port + path)).build(),
				HttpResponse.BodyHandlers.ofByteArray());
	}
}
