package com.motolog.dto;

import com.motolog.model.MaintenanceCategory;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Digits;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PastOrPresent;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Bakım kaydı ekleme/güncelleme isteği.
 */
public record MaintenanceRequest(
        @NotNull(message = "Bakım tarihi girilmelidir.")
        @PastOrPresent(message = "Bakım tarihi ileri bir tarih olamaz.")
        LocalDate serviceDate,

        @NotNull(message = "Bakım kilometresi girilmelidir.")
        @PositiveOrZero(message = "Kilometre negatif olamaz.")
        @Max(value = 2_000_000, message = "Kilometre değeri gerçekçi değil.")
        Integer km,

        @NotNull(message = "Bakım kategorisi seçilmelidir.")
        MaintenanceCategory category,

        @NotNull(message = "Maliyet girilmelidir.")
        @DecimalMin(value = "0.00", message = "Maliyet negatif olamaz.")
        @Digits(integer = 8, fraction = 2, message = "Maliyet en fazla 2 ondalık basamak içerebilir.")
        BigDecimal cost,

        @Size(max = 500, message = "Açıklama en fazla 500 karakter olabilir.")
        String description
) {
}
