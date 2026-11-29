package com.motolog.exception;

/**
 * Alan doğrulamasını geçen ama iş kuralına uymayan istekler için (HTTP 400).
 */
public class BusinessRuleException extends RuntimeException {
    public BusinessRuleException(String message) {
        super(message);
    }
}
