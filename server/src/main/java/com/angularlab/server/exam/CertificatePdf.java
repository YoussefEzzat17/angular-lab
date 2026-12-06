package com.angularlab.server.exam;

import com.angularlab.server.exam.ExamDtos.CertificateView;
import com.google.zxing.BarcodeFormat;
import com.google.zxing.EncodeHintType;
import com.google.zxing.WriterException;
import com.google.zxing.common.BitMatrix;
import com.google.zxing.qrcode.QRCodeWriter;
import com.google.zxing.qrcode.decoder.ErrorCorrectionLevel;
import java.awt.Color;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.UncheckedIOException;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.openpdf.text.Document;
import org.openpdf.text.DocumentException;
import org.openpdf.text.PageSize;
import org.openpdf.text.Rectangle;
import org.openpdf.text.pdf.BaseFont;
import org.openpdf.text.pdf.PdfContentByte;
import org.openpdf.text.pdf.PdfWriter;

/**
 * Draws the certificate: A4 landscape, ivory paper, a double gold border, the holder's name in Playfair Display Bold,
 * the founder's signature in Mrs Saint Delafield, and a QR code that links to the verification page. Everything is
 * placed by hand with absolute coordinates (the origin is the bottom-left corner, in points), and the fonts are
 * embedded from {@code resources/fonts} (SIL Open Font License, licence files alongside).
 */
public final class CertificatePdf {

    // A real landscape box, not PageSize.A4.rotate(), which is a portrait box with a /Rotate flag and so would
    // turn the drawing sideways in some viewers.
    private static final Rectangle PAGE = new Rectangle(PageSize.A4.getHeight(), PageSize.A4.getWidth());
    private static final float W = PAGE.getWidth();   // 842
    private static final float H = PAGE.getHeight();  // 595
    private static final float CX = W / 2;

    private static final Color PAPER = new Color(0xFB, 0xF8, 0xF1);
    private static final Color INK = new Color(0x1C, 0x19, 0x17);
    private static final Color GOLD = new Color(0xC9, 0xA2, 0x63);
    private static final Color SOFT_INK = new Color(0x44, 0x40, 0x3C);

    private static final DateTimeFormatter DATE = DateTimeFormatter.ofPattern("d MMMM yyyy", Locale.ENGLISH)
            .withZone(ZoneOffset.UTC);

    private static final String FOUNDER = "Youssef Ezzat";
    private static final String STATEMENT_1 =
            "has successfully passed the Angular Lab Final Exam, covering components, reactivity, forms,";
    private static final String STATEMENT_2 =
            "routing, services, performance, testing and security in modern Angular.";

    /** Font files are read once; each render builds its own BaseFont objects, because a BaseFont records what a document used. */
    private static final Map<String, byte[]> FONT_BYTES = new ConcurrentHashMap<>();

    private CertificatePdf() {
    }

    public static byte[] render(CertificateView certificate, String verifyUrl) {
        ByteArrayOutputStream out = new ByteArrayOutputStream(64 * 1024);
        Document document = new Document(PAGE, 0, 0, 0, 0);
        try {
            PdfWriter writer = PdfWriter.getInstance(document, out);
            document.addTitle("Angular Lab Certificate");
            document.addAuthor("Angular Lab");
            document.addSubject("Final Exam certificate " + certificate.id() + " for " + certificate.holderName());
            document.addCreator("Angular Lab");
            document.open();
            new Page(writer.getDirectContent(), certificate, verifyUrl).draw();
            document.close();
        } catch (DocumentException e) {
            throw new IllegalStateException("could not draw the certificate", e);
        }
        return out.toByteArray();
    }

    private static byte[] fontBytes(String file) {
        return FONT_BYTES.computeIfAbsent(file, name -> {
            try (InputStream in = CertificatePdf.class.getResourceAsStream("/fonts/" + name)) {
                if (in == null) {
                    throw new IllegalStateException("missing font " + name);
                }
                return in.readAllBytes();
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
        });
    }

    private static BaseFont font(String file) {
        try {
            return BaseFont.createFont(file, BaseFont.IDENTITY_H, BaseFont.EMBEDDED, false, fontBytes(file), null);
        } catch (DocumentException | IOException e) {
            throw new IllegalStateException("could not load font " + file, e);
        }
    }

    /** One drawing: the fonts, the canvas and the details of this certificate. */
    private static final class Page {

        private final PdfContentByte cb;
        private final CertificateView certificate;
        private final String verifyUrl;
        private final BaseFont playfair = font("PlayfairDisplay-Bold.ttf");
        private final BaseFont cormorant = font("CormorantGaramond-Medium.ttf");
        private final BaseFont cormorantBold = font("CormorantGaramond-SemiBold.ttf");
        private final BaseFont inter = font("Inter-Regular.ttf");
        private final BaseFont interMedium = font("Inter-Medium.ttf");
        private final BaseFont script = font("MrsSaintDelafield-Regular.ttf");

        Page(PdfContentByte cb, CertificateView certificate, String verifyUrl) {
            this.cb = cb;
            this.certificate = certificate;
            this.verifyUrl = verifyUrl;
        }

        void draw() {
            paper();
            border();
            heading();
            holder();
            statement();
            seal();
            score();
            bottomRow();
            footer();
        }

        // ---- layout ----

        private void paper() {
            cb.setColorFill(PAPER);
            cb.rectangle(0, 0, W, H);
            cb.fill();
        }

        /** A thin outer line and a thicker inner one 18 pt in, with a small diamond on each inner corner. */
        private void border() {
            float outer = 24;
            float inner = outer + 18;
            cb.setColorStroke(GOLD);
            cb.setLineWidth(0.75f);
            cb.rectangle(outer, outer, W - 2 * outer, H - 2 * outer);
            cb.stroke();
            cb.setLineWidth(2.5f);
            cb.rectangle(inner, inner, W - 2 * inner, H - 2 * inner);
            cb.stroke();
            for (float x : new float[] {inner, W - inner}) {
                for (float y : new float[] {inner, H - inner}) {
                    diamond(x, y, 7, PAPER);
                    diamond(x, y, 5, GOLD);
                }
            }
        }

        private void heading() {
            // ‹ Angular Lab ›
            float size = 20;
            float spacing = 1.5f;
            String left = "\u2039";
            String name = "Angular Lab";
            String right = "\u203A";
            float gap = 8;
            float wl = width(cormorantBold, size, left, 0);
            float wn = width(cormorantBold, size, name, spacing);
            float wr = width(cormorantBold, size, right, 0);
            float x = CX - (wl + gap + wn + gap + wr) / 2;
            text(cormorantBold, size, GOLD, left, x, 518, 0);
            text(cormorantBold, size, INK, name, x + wl + gap, 518, spacing);
            text(cormorantBold, size, GOLD, right, x + wl + gap + wn + gap, 518, 0);

            centred(cormorantBold, 36, INK, "CERTIFICATE", 474, 9);
            centred(cormorant, 20, SOFT_INK, "of Completion", 447, 1);
            rule(CX, 427, 130);
            centred(cormorant, 17, SOFT_INK, "This is to certify that", 402, 0.5f);
        }

        /** The name is the largest text on the page; it shrinks only when it would pass 70% of the width. */
        private void holder() {
            String name = certificate.holderName();
            float maxWidth = W * 0.70f;
            float size = 44;
            float natural = width(playfair, size, name, 0);
            if (natural > maxWidth) {
                size = Math.max(12, size * maxWidth / natural);
            }
            centred(playfair, size, INK, name, 350, 0);
            float half = Math.min(W / 2 - 100, Math.max(170, width(playfair, size, name, 0) / 2 + 30));
            cb.setColorStroke(GOLD);
            cb.setLineWidth(1);
            cb.moveTo(CX - half, 335);
            cb.lineTo(CX + half, 335);
            cb.stroke();
        }

        private void statement() {
            centred(inter, 12.5f, SOFT_INK, STATEMENT_1, 311, 0);
            centred(inter, 12.5f, SOFT_INK, STATEMENT_2, 292, 0);
        }

        /** A gold rosette with a ribbon for a distinction; a quiet outline seal for a plain pass. */
        private void seal() {
            float x = CX - 120;
            float y = 232;
            if (certificate.distinction()) {
                rosette(x, y);
            } else {
                outlineSeal(x, y);
            }
        }

        private void rosette(float x, float y) {
            float r = 34;
            cb.setColorFill(GOLD);
            for (int i = 0; i < 24; i++) {
                double angle = i * Math.PI / 12;
                cb.circle(x + (float) Math.cos(angle) * (r + 1), y + (float) Math.sin(angle) * (r + 1), 5.5f);
                cb.fill();
            }
            cb.circle(x, y, r);
            cb.fill();
            cb.setColorStroke(PAPER);
            cb.setLineWidth(1);
            cb.circle(x, y, r - 6);
            cb.stroke();
            cb.setLineWidth(0.5f);
            cb.circle(x, y, r - 10);
            cb.stroke();
            diamond(x, y, 11, PAPER);
            diamond(x, y, 7, GOLD);
            // The ribbon across the lower part of the rosette carries the words on one line.
            String words = "WITH DISTINCTION";
            float size = 9;
            float spacing = 1;
            float ribbonWidth = width(interMedium, size, words, spacing) + 28;
            float ribbonTop = y - r + 3;
            cb.setColorFill(INK);
            cb.rectangle(x - ribbonWidth / 2, ribbonTop - 20, ribbonWidth, 20);
            cb.fill();
            cb.setColorStroke(GOLD);
            cb.setLineWidth(1);
            cb.rectangle(x - ribbonWidth / 2 + 2.5f, ribbonTop - 17.5f, ribbonWidth - 5, 15);
            cb.stroke();
            centredAt(interMedium, size, GOLD, words, x, ribbonTop - 13.5f, spacing);
        }

        private void outlineSeal(float x, float y) {
            cb.setColorStroke(GOLD);
            cb.setLineWidth(1.5f);
            cb.circle(x, y, 34);
            cb.stroke();
            cb.setLineWidth(0.5f);
            cb.circle(x, y, 29);
            cb.stroke();
            centredAt(cormorantBold, 15, INK, "PASSED", x, y - 4.5f, 2);
        }

        private void score() {
            centredAt(cormorantBold, 28, INK, "Score " + certificate.percent() + "%", CX + 120, 224, 0);
            cb.setColorStroke(GOLD);
            cb.setLineWidth(0.75f);
            cb.moveTo(CX + 120 - 50, 212);
            cb.lineTo(CX + 120 + 50, 212);
            cb.stroke();
        }

        private void bottomRow() {
            float lineY = 120;

            // Date of issue, left.
            float dateX = 92;
            float dateWidth = 170;
            text(interMedium, 12, INK, DATE.format(certificate.issuedAt()), dateX, lineY + 8, 0);
            cb.setColorStroke(GOLD);
            cb.setLineWidth(0.75f);
            cb.moveTo(dateX, lineY);
            cb.lineTo(dateX + dateWidth, lineY);
            cb.stroke();
            text(inter, 8.5f, SOFT_INK, "Date of issue", dateX, lineY - 13, 0.3f);

            // The founder's signature, centre.
            centredAt(script, 34, INK, FOUNDER, CX, lineY + 17, 0);
            cb.moveTo(CX - 85, lineY);
            cb.lineTo(CX + 85, lineY);
            cb.stroke();
            centredAt(interMedium, 10, INK, FOUNDER, CX, lineY - 15, 0);
            centredAt(inter, 8.5f, SOFT_INK, "Founder, Angular Lab", CX, lineY - 27, 0.3f);

            // QR code, right.
            qr(W - 92 - 76, 78, 76);
        }

        private void footer() {
            String line = "Certificate ID " + certificate.id() + " \u00B7 " + verifyUrl;
            centred(inter, 7.5f, SOFT_INK, line, 56, 0.2f);
        }

        // ---- drawing helpers ----

        /** A gold rule broken by a diamond in the middle. */
        private void rule(float centreX, float y, float half) {
            cb.setColorStroke(GOLD);
            cb.setLineWidth(1);
            cb.moveTo(centreX - half, y);
            cb.lineTo(centreX - 9, y);
            cb.moveTo(centreX + 9, y);
            cb.lineTo(centreX + half, y);
            cb.stroke();
            diamond(centreX, y, 5, GOLD);
        }

        private void diamond(float x, float y, float r, Color fill) {
            cb.setColorFill(fill);
            cb.moveTo(x - r, y);
            cb.lineTo(x, y + r);
            cb.lineTo(x + r, y);
            cb.lineTo(x, y - r);
            cb.closePath();
            cb.fill();
        }

        /** The QR code as filled squares (runs of dark modules in a row become one rectangle), on a paper-coloured plate. */
        private void qr(float x, float y, float size) {
            BitMatrix matrix;
            try {
                matrix = new QRCodeWriter().encode(verifyUrl, BarcodeFormat.QR_CODE, 0, 0,
                        Map.of(EncodeHintType.MARGIN, 0, EncodeHintType.ERROR_CORRECTION, ErrorCorrectionLevel.M));
            } catch (WriterException e) {
                throw new IllegalStateException("could not encode the verification link", e);
            }
            float module = size / matrix.getWidth();
            cb.setColorFill(INK);
            for (int row = 0; row < matrix.getHeight(); row++) {
                int col = 0;
                while (col < matrix.getWidth()) {
                    if (!matrix.get(col, row)) {
                        col++;
                        continue;
                    }
                    int start = col;
                    while (col < matrix.getWidth() && matrix.get(col, row)) {
                        col++;
                    }
                    // Rows count down from the top of the code; the page counts up from the bottom.
                    cb.rectangle(x + start * module, y + size - (row + 1) * module, (col - start) * module, module);
                }
            }
            cb.fill();
            centredAt(inter, 7, SOFT_INK, "Scan to verify", x + size / 2, y - 11, 0.3f);
        }

        // ---- text helpers ----

        private static float width(BaseFont font, float size, String text, float spacing) {
            return font.getWidthPoint(text, size) + spacing * Math.max(0, text.length() - 1);
        }

        private void text(BaseFont font, float size, Color color, String text, float x, float y, float spacing) {
            cb.beginText();
            cb.setFontAndSize(font, size);
            cb.setColorFill(color);
            cb.setCharacterSpacing(spacing);
            cb.setTextMatrix(x, y);
            cb.showText(text);
            cb.setCharacterSpacing(0);
            cb.endText();
        }

        private void centred(BaseFont font, float size, Color color, String text, float y, float spacing) {
            centredAt(font, size, color, text, CX, y, spacing);
        }

        /** Centred by measuring, because letter-spacing adds a trailing gap that would push the text off centre. */
        private void centredAt(BaseFont font, float size, Color color, String text, float centreX, float y, float spacing) {
            text(font, size, color, text, centreX - width(font, size, text, spacing) / 2, y, spacing);
        }
    }
}
