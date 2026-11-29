package com.motolog.service;

import com.motolog.dto.MaintenanceRequest;
import com.motolog.dto.MaintenanceResponse;
import com.motolog.exception.ResourceNotFoundException;
import com.motolog.model.MaintenanceRecord;
import com.motolog.model.Motorcycle;
import com.motolog.repository.MaintenanceRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

/**
 * Bakım kayıtlarının eklenmesi, okunması, güncellenmesi ve silinmesi.
 */
@Service
@Transactional(readOnly = true)
public class MaintenanceService {

    private final MaintenanceRecordRepository maintenanceRepository;
    private final MotorcycleService motorcycleService;

    public MaintenanceService(MaintenanceRecordRepository maintenanceRepository,
                              MotorcycleService motorcycleService) {
        this.maintenanceRepository = maintenanceRepository;
        this.motorcycleService = motorcycleService;
    }

    public List<MaintenanceResponse> findByMotorcycle(Long motorcycleId) {
        motorcycleService.getEntity(motorcycleId); // motosiklet yoksa 404
        return maintenanceRepository.findByMotorcycleIdOrderByServiceDateDescKmDesc(motorcycleId)
                .stream()
                .map(MaintenanceResponse::from)
                .toList();
    }

    public MaintenanceResponse findById(Long id) {
        return MaintenanceResponse.from(getEntity(id));
    }

    @Transactional
    public MaintenanceResponse create(Long motorcycleId, MaintenanceRequest request) {
        Motorcycle motorcycle = motorcycleService.getEntity(motorcycleId);
        MaintenanceRecord record = new MaintenanceRecord(motorcycle, request.serviceDate(),
                request.km(), request.category(), request.cost(), clean(request.description()));
        MaintenanceRecord saved = maintenanceRepository.save(record);
        updateCurrentKm(motorcycle, request.km());
        return MaintenanceResponse.from(saved);
    }

    @Transactional
    public MaintenanceResponse update(Long id, MaintenanceRequest request) {
        MaintenanceRecord record = getEntity(id);
        record.setServiceDate(request.serviceDate());
        record.setKm(request.km());
        record.setCategory(request.category());
        record.setCost(request.cost());
        record.setDescription(clean(request.description()));
        updateCurrentKm(record.getMotorcycle(), request.km());
        return MaintenanceResponse.from(record);
    }

    @Transactional
    public void delete(Long id) {
        maintenanceRepository.delete(getEntity(id));
    }

    private MaintenanceRecord getEntity(Long id) {
        return maintenanceRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(id + " numaralı bakım kaydı bulunamadı."));
    }

    /** Bakım kilometresi motosikletin güncel kilometresinden büyükse güncel kilometre ilerletilir. */
    private void updateCurrentKm(Motorcycle motorcycle, Integer km) {
        if (km != null && km > motorcycle.getCurrentKm()) {
            motorcycle.setCurrentKm(km);
        }
    }

    private String clean(String text) {
        if (text == null || text.isBlank()) {
            return null;
        }
        return text.trim();
    }
}
