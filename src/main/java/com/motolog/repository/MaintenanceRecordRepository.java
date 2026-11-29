package com.motolog.repository;

import com.motolog.model.MaintenanceRecord;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

/**
 * Bakım kayıtları için veri erişimi. Sorgular metot adlarından türetilir;
 * toplam maliyet için JPQL kullanılır.
 */
public interface MaintenanceRecordRepository extends JpaRepository<MaintenanceRecord, Long> {

    List<MaintenanceRecord> findByMotorcycleIdOrderByServiceDateDescKmDesc(Long motorcycleId);

    Optional<MaintenanceRecord> findFirstByMotorcycleIdOrderByServiceDateDescKmDesc(Long motorcycleId);

    long countByMotorcycleId(Long motorcycleId);

    @Query("select sum(r.cost) from MaintenanceRecord r where r.motorcycle.id = :motorcycleId")
    BigDecimal sumCostByMotorcycleId(@Param("motorcycleId") Long motorcycleId);

    void deleteByMotorcycleId(Long motorcycleId);
}
