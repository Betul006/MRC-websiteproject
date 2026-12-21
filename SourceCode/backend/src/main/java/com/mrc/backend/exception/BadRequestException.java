package com.mrc.backend.exception;

// Kurala aykırı istekte fırlatılır (örn. stok yetersiz, geçmiş tarihe randevu) -> 400 (Bad Request).
public class BadRequestException extends RuntimeException {
    public BadRequestException(String message) { super(message); }
}
