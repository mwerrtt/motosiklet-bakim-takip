package com.motolog.dto;

import com.motolog.model.MaintenanceCategory;
import com.motolog.model.MaintenanceRecord;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * API'den dönen bakım kaydı bilgisi.
 */
public record MaintenanceResponse(
        Long id,
        Long motorcycleId,
        LocalDate serviceDate,
        Integer km,
        MaintenanceCategory category,
        String categoryLabel,
        BigDecimal cost,
        String description
) {
    public static MaintenanceResponse from(MaintenanceRecord r) {
        return new MaintenanceResponse(r.getId(), r.getMotorcycle().getId(), r.getServiceDate(),
                r.getKm(), r.getCategory(), r.getCategory().getLabel(), r.getCost(), r.getDescription());
    }
}
