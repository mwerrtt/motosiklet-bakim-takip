package com.motolog.controller;

import com.motolog.dto.OptionResponse;
import com.motolog.model.Brand;
import com.motolog.model.MaintenanceCategory;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Arrays;
import java.util.List;

/**
 * Arayüzdeki açılır listeler için marka ve kategori seçeneklerini döner.
 */
@RestController
@RequestMapping("/api/meta")
public class MetaController {

    @GetMapping("/brands")
    public List<OptionResponse> brands() {
        return Arrays.stream(Brand.values())
                .map(b -> new OptionResponse(b.name(), b.getLabel()))
                .toList();
    }

    @GetMapping("/categories")
    public List<OptionResponse> categories() {
        return Arrays.stream(MaintenanceCategory.values())
                .map(c -> new OptionResponse(c.name(), c.getLabel()))
                .toList();
    }
}
