package com.angularlab.server.exam;

import java.util.random.RandomGenerator;

/**
 * Certificate ids look like AL-7K2M-9QXD: eight characters from Crockford's base32, which leaves out I, L, O and U so an id
 * read aloud or copied from a printout cannot be mistaken for another. Pass a SecureRandom in production.
 */
public final class CertificateIds {

    private static final String ALPHABET = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";

    private CertificateIds() {
    }

    public static String next(RandomGenerator random) {
        StringBuilder id = new StringBuilder("AL-");
        for (int i = 0; i < 8; i++) {
            if (i == 4) {
                id.append('-');
            }
            id.append(ALPHABET.charAt(random.nextInt(ALPHABET.length())));
        }
        return id.toString();
    }
}
