package com.motolog.dto;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Seçili motosikletin kayıtlı bakımlarından hesaplanan özet bilgiler.
 */
public record MotorcycleSummary(
        Long motorcycleId,
        long maintenanceCount,
        BigDecimal totalCost,
        LocalDate lastServiceDate,
        Integer lastServiceKm,
        String lastServiceCategory,
        Integer currentKm
) {
}
