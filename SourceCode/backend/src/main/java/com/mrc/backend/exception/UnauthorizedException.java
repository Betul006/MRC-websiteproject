package com.mrc.backend.exception;

// Giriş yapılmadan kullanıcıya özel bir işlem yapılmaya çalışılırsa fırlatılır -> 401 (Unauthorized).
public class UnauthorizedException extends RuntimeException {
    public UnauthorizedException(String message) { super(message); }
}
