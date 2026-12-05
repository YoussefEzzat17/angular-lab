package com.angularlab.server.exam;

import com.angularlab.server.exam.ExamDtos.CertificateView;
import java.util.Locale;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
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
    private final String siteUrl;

    public CertificateController(CertificateService certificates, @Value("${app.site-url}") String siteUrl) {
        this.certificates = certificates;
        this.siteUrl = siteUrl.endsWith("/") ? siteUrl.substring(0, siteUrl.length() - 1) : siteUrl;
    }

    @GetMapping("/{id}")
    public CertificateView get(@PathVariable String id) {
        return certificates.find(normalise(id)).orElseThrow(ExamException::notFound);
    }

    /** The certificate as a PDF to download. The QR code and footer link to the public page, `<site>/certificate/<id>`. */
    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> pdf(@PathVariable String id) {
        String normalised = normalise(id);
        CertificateView certificate = certificates.find(normalised).orElseThrow(ExamException::notFound);
        byte[] bytes = CertificatePdf.render(certificate, siteUrl + "/certificate/" + certificate.id());
        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, ContentDisposition.attachment()
                        .filename("Angular-Lab-Certificate-" + certificate.id() + ".pdf").build().toString())
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                .body(bytes);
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
