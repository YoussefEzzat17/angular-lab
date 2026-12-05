package com.angularlab.server.exam;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.security.SecureRandom;
import java.util.HashSet;
import java.util.Set;
import java.util.SplittableRandom;
import java.util.regex.Pattern;
import org.junit.jupiter.api.Test;

class CertificateIdsTests {

	private static final Pattern FORMAT = Pattern.compile("^AL-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$");

	@Test
	void ids_have_the_agreed_format_and_never_use_i_l_o_or_u() {
		SecureRandom random = new SecureRandom();
		for (int i = 0; i < 1000; i++) {
			String id = CertificateIds.next(random);
			assertTrue(FORMAT.matcher(id).matches(), id);
			String body = id.substring(3).replace("-", "");
			for (char banned : "ILOU".toCharArray()) {
				assertFalse(body.indexOf(banned) >= 0, id + " contains " + banned);
			}
			assertEquals(12, id.length());
		}
	}

	@Test
	void ids_use_the_whole_alphabet_and_rarely_repeat() {
		SplittableRandom random = new SplittableRandom(1);
		Set<String> ids = new HashSet<>();
		Set<Character> seen = new HashSet<>();
		for (int i = 0; i < 5000; i++) {
			String id = CertificateIds.next(random);
			ids.add(id);
			id.substring(3).replace("-", "").chars().forEach(c -> seen.add((char) c));
		}
		assertEquals(32, seen.size());
		assertEquals(5000, ids.size());
	}

	@Test
	void the_same_generator_state_gives_the_same_id() {
		assertEquals(CertificateIds.next(new SplittableRandom(9)), CertificateIds.next(new SplittableRandom(9)));
	}
}
