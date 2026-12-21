package com.mrc.backend.exception;

// Kullanıcının yetkisi olmayan bir işlemde fırlatılır (örn. başkasının siparişini görmek) -> 403 (Forbidden).
public class ForbiddenException extends RuntimeException {
    public ForbiddenException(String message) { super(message); }
}
