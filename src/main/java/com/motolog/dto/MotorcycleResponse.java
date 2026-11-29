package com.motolog.dto;

import com.motolog.model.Brand;
import com.motolog.model.Motorcycle;

/**
 * API'den dönen motosiklet bilgisi. Varlık nesnesi doğrudan dışarı verilmez.
 */
public record MotorcycleResponse(
        Long id,
        Brand brand,
        String brandLabel,
        String model,
        Integer modelYear,
        Integer engineCc,
        Integer currentKm
) {
    public static MotorcycleResponse from(Motorcycle m) {
        return new MotorcycleResponse(m.getId(), m.getBrand(), m.getBrand().getLabel(),
                m.getModel(), m.getModelYear(), m.getEngineCc(), m.getCurrentKm());
    }
}
