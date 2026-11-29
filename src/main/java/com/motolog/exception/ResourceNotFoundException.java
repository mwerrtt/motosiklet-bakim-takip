package com.motolog.exception;

/**
 * İstenen kayıt veritabanında bulunamadığında fırlatılır (HTTP 404).
 */
public class ResourceNotFoundException extends RuntimeException {
    public ResourceNotFoundException(String message) {
        super(message);
    }
}
