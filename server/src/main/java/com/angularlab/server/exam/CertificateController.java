package com.angularlab.server.exam;

import com.angularlab.server.exam.ExamDtos.CertificateView;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Public: anyone with a certificate id can check it. Nothing here needs a login or reveals an account. */
@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    private static final Pattern ID = Pattern.compile("^AL-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$");

    private final CertificateService certificates;

    public CertificateController(CertificateService certificates) {
        this.certificates = certificates;
    }

    @GetMapping("/{id}")
    public CertificateView get(@PathVariable String id) {
        return certificates.find(normalise(id)).orElseThrow(ExamException::notFound);
    }

    /** Ids are upper case; a lower-case copy still finds the certificate, and anything malformed is simply not found. */
    static String normalise(String id) {
        String upper = id.toUpperCase(Locale.ROOT);
        if (!ID.matcher(upper).matches()) {
            throw ExamException.notFound();
        }
        return upper;
    }
}
