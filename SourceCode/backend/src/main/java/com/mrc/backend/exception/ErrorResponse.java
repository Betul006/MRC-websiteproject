package com.mrc.backend.exception;

import java.time.LocalDateTime;
import java.util.Map;

/*
 * Hata olduğunda frontend'e dönen standart cevap.
 * Örnek: { "status": 404, "message": "Product not found", "time": "...", "fieldErrors": {} }
 * fieldErrors: form doğrulama hatalarında hangi alanın neden hatalı olduğu (örn. "quantity": "en az 1 olmalı").
 */
public record ErrorResponse(int status, String message, LocalDateTime time, Map<String, String> fieldErrors) {
    public static ErrorResponse of(int status, String message) {
        return new ErrorResponse(status, message, LocalDateTime.now(), Map.of());
    }
}
