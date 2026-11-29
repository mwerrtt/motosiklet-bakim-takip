package com.motolog.service;

import com.motolog.dto.MotorcycleRequest;
import com.motolog.dto.MotorcycleResponse;
import com.motolog.dto.MotorcycleSummary;
import com.motolog.exception.BusinessRuleException;
import com.motolog.exception.ResourceNotFoundException;
import com.motolog.model.MaintenanceRecord;
import com.motolog.model.Motorcycle;
import com.motolog.repository.MaintenanceRecordRepository;
import com.motolog.repository.MotorcycleRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.Year;
import java.util.List;
import java.util.Optional;

/**
 * Motosikletlerle ilgili iş kuralları. Controller veritabanına doğrudan erişmez,
 * bu sınıf üzerinden çalışır.
 */
@Service
@Transactional(readOnly = true)
public class MotorcycleService {

    private final MotorcycleRepository motorcycleRepository;
    private final MaintenanceRecordRepository maintenanceRepository;

    public MotorcycleService(MotorcycleRepository motorcycleRepository,
                             MaintenanceRecordRepository maintenanceRepository) {
        this.motorcycleRepository = motorcycleRepository;
        this.maintenanceRepository = maintenanceRepository;
    }

    public List<MotorcycleResponse> findAll() {
        return motorcycleRepository.findAllByOrderByIdAsc().stream()
                .map(MotorcycleResponse::from)
                .toList();
    }

    public MotorcycleResponse findById(Long id) {
        return MotorcycleResponse.from(getEntity(id));
    }

    @Transactional
    public MotorcycleResponse create(MotorcycleRequest request) {
        checkModelYear(request.modelYear());
        Motorcycle saved = motorcycleRepository.save(new Motorcycle(
                request.brand(), request.model().trim(), request.modelYear(),
                request.engineCc(), request.currentKm()));
        return MotorcycleResponse.from(saved);
    }

    @Transactional
    public MotorcycleResponse update(Long id, MotorcycleRequest request) {
        checkModelYear(request.modelYear());
        Motorcycle m = getEntity(id);
        m.setBrand(request.brand());
        m.setModel(request.model().trim());
        m.setModelYear(request.modelYear());
        m.setEngineCc(request.engineCc());
        m.setCurrentKm(request.currentKm());
        return MotorcycleResponse.from(m);
    }

    @Transactional
    public void delete(Long id) {
        Motorcycle m = getEntity(id);
        // Önce motosiklete bağlı bakım kayıtları silinir (yabancı anahtar kısıtı)
        maintenanceRepository.deleteByMotorcycleId(m.getId());
        motorcycleRepository.delete(m);
    }

    /** Bakım sayısı, toplam maliyet ve son bakım bilgisi gerçek kayıtlardan hesaplanır. */
    public MotorcycleSummary summary(Long id) {
        Motorcycle m = getEntity(id);
        long count = maintenanceRepository.countByMotorcycleId(id);
        BigDecimal total = Optional.ofNullable(maintenanceRepository.sumCostByMotorcycleId(id))
                .orElse(BigDecimal.ZERO);
        Optional<MaintenanceRecord> last = maintenanceRepository
                .findFirstByMotorcycleIdOrderByServiceDateDescKmDesc(id);
        return new MotorcycleSummary(
                id,
                count,
                total,
                last.map(MaintenanceRecord::getServiceDate).orElse(null),
                last.map(MaintenanceRecord::getKm).orElse(null),
                last.map(r -> r.getCategory().getLabel()).orElse(null),
                m.getCurrentKm());
    }

    Motorcycle getEntity(Long id) {
        return motorcycleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException(id + " numaralı motosiklet bulunamadı."));
    }

    private void checkModelYear(Integer modelYear) {
        int maxYear = Year.now().getValue() + 1;
        if (modelYear != null && modelYear > maxYear) {
            throw new BusinessRuleException("Model yılı en fazla " + maxYear + " olabilir.");
        }
    }
}
