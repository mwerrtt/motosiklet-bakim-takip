package com.motolog.dto;

import java.time.LocalDateTime;
import java.util.Map;

/**
 * Tüm hata yanıtlarında kullanılan ortak gövde.
 */
public record ApiError(
        LocalDateTime timestamp,
        int status,
        String error,
        String message,
        Map<String, String> fieldErrors
) {
}
