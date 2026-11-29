package com.motolog.dto;

import com.motolog.model.Brand;
import jakarta.validation.constraints.Max;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.PositiveOrZero;
import jakarta.validation.constraints.Size;

/**
 * Motosiklet ekleme/güncelleme isteği. Doğrulama mesajları arayüzde aynen gösterilir.
 */
public record MotorcycleRequest(
        @NotNull(message = "Marka seçilmelidir.")
        Brand brand,

        @NotBlank(message = "Model adı boş bırakılamaz.")
        @Size(max = 60, message = "Model adı en fazla 60 karakter olabilir.")
        String model,

        @NotNull(message = "Model yılı girilmelidir.")
        @Min(value = 1950, message = "Model yılı 1950'den önce olamaz.")
        Integer modelYear,

        @NotNull(message = "Motor hacmi girilmelidir.")
        @Min(value = 50, message = "Motor hacmi en az 50 cc olmalıdır.")
        @Max(value = 3000, message = "Motor hacmi en fazla 3000 cc olabilir.")
        Integer engineCc,

        @NotNull(message = "Güncel kilometre girilmelidir.")
        @PositiveOrZero(message = "Kilometre negatif olamaz.")
        @Max(value = 2_000_000, message = "Kilometre değeri gerçekçi değil.")
        Integer currentKm
) {
}
