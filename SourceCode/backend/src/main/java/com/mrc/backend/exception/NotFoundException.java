package com.mrc.backend.exception;

// Aranan kayıt yoksa fırlatılır -> kullanıcıya 404 (Not Found) döner.
public class NotFoundException extends RuntimeException {
    public NotFoundException(String message) { super(message); }
}
