package com.angularlab.server.exam;

import java.util.Map;
import org.springframework.http.HttpStatus;

/**
 * An exam rule that stopped a request. `code` is the machine-readable reason the frontend switches on ("cooldown",
 * "open_attempt", ...); `fields` carries extras such as the id of the open attempt or the time the wait ends.
 */
public class ExamException extends RuntimeException {

    private final HttpStatus status;
    private final String code;
    private final Map<String, String> fields;

    public ExamException(HttpStatus status, String code, Map<String, String> fields) {
        super(code);
        this.status = status;
        this.code = code;
        this.fields = fields;
    }

    public ExamException(HttpStatus status, String code) {
        this(status, code, Map.of());
    }

    public HttpStatus status() {
        return status;
    }

    public String code() {
        return code;
    }

    public Map<String, String> fields() {
        return fields;
    }

    /** The attempt does not exist or belongs to someone else; the two look the same on purpose. */
    public static ExamException notFound() {
        return new ExamException(HttpStatus.NOT_FOUND, "not_found");
    }
}
