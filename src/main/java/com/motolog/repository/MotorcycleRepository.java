package com.motolog.repository;

import com.motolog.model.Motorcycle;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

/**
 * Motosiklet tablosu için veri erişimi. Temel CRUD metotları JpaRepository'den gelir.
 */
public interface MotorcycleRepository extends JpaRepository<Motorcycle, Long> {

    List<Motorcycle> findAllByOrderByIdAsc();
}
