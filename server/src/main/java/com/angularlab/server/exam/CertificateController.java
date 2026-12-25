package com.angularlab.server.exam;

import com.angularlab.server.auth.AuthRateLimiter;
import com.angularlab.server.auth.ClientAddress;
import com.angularlab.server.exam.ExamDtos.CertificateView;
import jakarta.servlet.http.HttpServletRequest;
import java.util.LinkedHashMap;
import java.util.Locale;
import java.util.Map;
import java.util.regex.Pattern;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.ContentDisposition;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

/** Public: anyone with a certificate id can check it. Nothing here needs a login or reveals an account. */
@RestController
@RequestMapping("/api/certificates")
public class CertificateController {

    private static final Pattern ID = Pattern.compile("^AL-[0-9A-HJKMNP-TV-Z]{4}-[0-9A-HJKMNP-TV-Z]{4}$");

    /** PDFs drawn per address in one rate-limit window. Drawing one is real work on a small instance. */
    static final int PDFS_PER_IP = 30;
    /** A certificate never changes once issued, so its PDF is drawn once and kept (the most recent few). */
    private static final int CACHED_PDFS = 64;

    private final CertificateService certificates;
    private final String siteUrl;
    private final AuthRateLimiter limiter;
    private final Map<String, byte[]> pdfs = new LinkedHashMap<>(16, 0.75f, true) {
        @Override
        protected boolean removeEldestEntry(Map.Entry<String, byte[]> eldest) {
            return size() > CACHED_PDFS;
        }
    };

    public CertificateController(CertificateService certificates, @Value("${app.site-url}") String siteUrl,
                                 AuthRateLimiter limiter) {
        this.certificates = certificates;
        this.siteUrl = siteUrl.endsWith("/") ? siteUrl.substring(0, siteUrl.length() - 1) : siteUrl;
        this.limiter = limiter;
    }

    @GetMapping("/{id}")
    public CertificateView get(@PathVariable String id) {
        return certificates.find(normalise(id)).orElseThrow(ExamException::notFound);
    }

    /** The certificate as a PDF to download. The QR code and footer link to the public page, `<site>/certificate/<id>`. */
    @GetMapping("/{id}/pdf")
    public ResponseEntity<byte[]> pdf(@PathVariable String id, HttpServletRequest request) {
        String normalised = normalise(id);
        CertificateView certificate = certificates.find(normalised).orElseThrow(ExamException::notFound);
        byte[] bytes;
        synchronized (pdfs) {
            bytes = pdfs.get(certificate.id());
        }
        if (bytes == null) {
            String ipKey = "pdf-ip:" + ClientAddress.of(request);
            String peerKey = "pdf-peer:" + ClientAddress.peer(request);
            if (limiter.retryAfter(ipKey, PDFS_PER_IP) > 0
                    || limiter.retryAfter(peerKey, PDFS_PER_IP * ClientAddress.PEER_FACTOR) > 0) {
                throw new ResponseStatusException(HttpStatus.TOO_MANY_REQUESTS, "Too many downloads. Please try again later.");
            }
            limiter.record(ipKey);
            limiter.record(peerKey);
            bytes = CertificatePdf.render(certificate, siteUrl + "/certificate/" + certificate.id());
            synchronized (pdfs) {
                pdfs.put(certificate.id(), bytes);
            }
        }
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
