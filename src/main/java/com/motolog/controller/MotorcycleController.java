package com.motolog.controller;

import com.motolog.dto.MaintenanceRequest;
import com.motolog.dto.MaintenanceResponse;
import com.motolog.dto.MotorcycleRequest;
import com.motolog.dto.MotorcycleResponse;
import com.motolog.dto.MotorcycleSummary;
import com.motolog.service.MaintenanceService;
import com.motolog.service.MotorcycleService;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.net.URI;
import java.util.List;

/**
 * Motosiklet uç noktaları: /api/motorcycles
 * HTTP isteğini alır, doğrular ve işi servis katmanına devreder.
 */
@RestController
@RequestMapping("/api/motorcycles")
public class MotorcycleController {

    private final MotorcycleService motorcycleService;
    private final MaintenanceService maintenanceService;

    public MotorcycleController(MotorcycleService motorcycleService, MaintenanceService maintenanceService) {
        this.motorcycleService = motorcycleService;
        this.maintenanceService = maintenanceService;
    }

    @GetMapping
    public List<MotorcycleResponse> list() {
        return motorcycleService.findAll();
    }

    @GetMapping("/{id}")
    public MotorcycleResponse get(@PathVariable Long id) {
        return motorcycleService.findById(id);
    }

    @PostMapping
    public ResponseEntity<MotorcycleResponse> create(@Valid @RequestBody MotorcycleRequest request) {
        MotorcycleResponse created = motorcycleService.create(request);
        return ResponseEntity.created(URI.create("/api/motorcycles/" + created.id())).body(created);
    }

    @PutMapping("/{id}")
    public MotorcycleResponse update(@PathVariable Long id, @Valid @RequestBody MotorcycleRequest request) {
        return motorcycleService.update(id, request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        motorcycleService.delete(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/{id}/summary")
    public MotorcycleSummary summary(@PathVariable Long id) {
        return motorcycleService.summary(id);
    }

    @GetMapping("/{id}/maintenance")
    public List<MaintenanceResponse> listMaintenance(@PathVariable Long id) {
        return maintenanceService.findByMotorcycle(id);
    }

    @PostMapping("/{id}/maintenance")
    public ResponseEntity<MaintenanceResponse> addMaintenance(@PathVariable Long id,
                                                              @Valid @RequestBody MaintenanceRequest request) {
        MaintenanceResponse created = maintenanceService.create(id, request);
        return ResponseEntity.created(URI.create("/api/maintenance/" + created.id())).body(created);
    }
}
