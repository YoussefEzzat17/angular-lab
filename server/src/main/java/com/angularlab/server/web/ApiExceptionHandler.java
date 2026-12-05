package com.angularlab.server.web;

import com.angularlab.server.exam.ExamException;
import java.util.LinkedHashMap;
import java.util.Map;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.server.ResponseStatusException;

/** Every error leaves the API as {"message": "...", "fields": {...}}, so the frontend has one shape to handle. */
@RestControllerAdvice
public class ApiExceptionHandler {

    public record ApiError(String message, Map<String, String> fields) {
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<ApiError> invalid(MethodArgumentNotValidException ex) {
        Map<String, String> fields = new LinkedHashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(e -> fields.putIfAbsent(e.getField(), e.getDefaultMessage()));
        return ResponseEntity.badRequest().body(new ApiError("Some fields are invalid.", fields));
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    ResponseEntity<ApiError> unreadable() {
        return ResponseEntity.badRequest().body(new ApiError("The request body is missing or malformed.", Map.of()));
    }

    /** An exam rule: `message` is the machine code ("cooldown", "open_attempt", ...) and `fields` carries its extras. */
    @ExceptionHandler(ExamException.class)
    ResponseEntity<ApiError> exam(ExamException ex) {
        return ResponseEntity.status(ex.status()).body(new ApiError(ex.code(), ex.fields()));
    }

    @ExceptionHandler(ResponseStatusException.class)
    ResponseEntity<ApiError> status(ResponseStatusException ex) {
        HttpStatusCode code = ex.getStatusCode();
        String message = ex.getReason() != null ? ex.getReason() : HttpStatus.valueOf(code.value()).getReasonPhrase();
        return ResponseEntity.status(code).headers(ex.getHeaders()).body(new ApiError(message, Map.of()));
    }
}
