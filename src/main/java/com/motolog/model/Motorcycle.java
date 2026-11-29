package com.motolog.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

import java.time.LocalDateTime;

/**
 * Garajdaki bir motosikleti temsil eden JPA varlığı (motorcycles tablosu).
 */
@Entity
@Table(name = "motorcycles")
public class Motorcycle {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 20)
    private Brand brand;

    @Column(nullable = false, length = 60)
    private String model;

    @Column(name = "model_year", nullable = false)
    private Integer modelYear;

    @Column(name = "engine_cc", nullable = false)
    private Integer engineCc;

    @Column(name = "current_km", nullable = false)
    private Integer currentKm;

    @Column(name = "created_at", nullable = false, updatable = false)
    private LocalDateTime createdAt;

    protected Motorcycle() {
        // JPA için gerekli boş yapıcı
    }

    public Motorcycle(Brand brand, String model, Integer modelYear, Integer engineCc, Integer currentKm) {
        this.brand = brand;
        this.model = model;
        this.modelYear = modelYear;
        this.engineCc = engineCc;
        this.currentKm = currentKm;
    }

    @PrePersist
    void onCreate() {
        this.createdAt = LocalDateTime.now();
    }

    public Long getId() { return id; }
    public Brand getBrand() { return brand; }
    public void setBrand(Brand brand) { this.brand = brand; }
    public String getModel() { return model; }
    public void setModel(String model) { this.model = model; }
    public Integer getModelYear() { return modelYear; }
    public void setModelYear(Integer modelYear) { this.modelYear = modelYear; }
    public Integer getEngineCc() { return engineCc; }
    public void setEngineCc(Integer engineCc) { this.engineCc = engineCc; }
    public Integer getCurrentKm() { return currentKm; }
    public void setCurrentKm(Integer currentKm) { this.currentKm = currentKm; }
    public LocalDateTime getCreatedAt() { return createdAt; }
}
