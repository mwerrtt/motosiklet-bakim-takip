package com.motolog.model;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;

import java.math.BigDecimal;
import java.time.LocalDate;

/**
 * Bir motosiklete ait tek bakım kaydı (maintenance_records tablosu).
 * Para tutarı kayan nokta hatası olmaması için BigDecimal ile tutulur.
 */
@Entity
@Table(name = "maintenance_records")
public class MaintenanceRecord {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "motorcycle_id", nullable = false)
    private Motorcycle motorcycle;

    @Column(name = "service_date", nullable = false)
    private LocalDate serviceDate;

    @Column(nullable = false)
    private Integer km;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private MaintenanceCategory category;

    @Column(nullable = false, precision = 10, scale = 2)
    private BigDecimal cost;

    @Column(length = 500)
    private String description;

    protected MaintenanceRecord() {
        // JPA için gerekli boş yapıcı
    }

    public MaintenanceRecord(Motorcycle motorcycle, LocalDate serviceDate, Integer km,
                             MaintenanceCategory category, BigDecimal cost, String description) {
        this.motorcycle = motorcycle;
        this.serviceDate = serviceDate;
        this.km = km;
        this.category = category;
        this.cost = cost;
        this.description = description;
    }

    public Long getId() { return id; }
    public Motorcycle getMotorcycle() { return motorcycle; }
    public LocalDate getServiceDate() { return serviceDate; }
    public void setServiceDate(LocalDate serviceDate) { this.serviceDate = serviceDate; }
    public Integer getKm() { return km; }
    public void setKm(Integer km) { this.km = km; }
    public MaintenanceCategory getCategory() { return category; }
    public void setCategory(MaintenanceCategory category) { this.category = category; }
    public BigDecimal getCost() { return cost; }
    public void setCost(BigDecimal cost) { this.cost = cost; }
    public String getDescription() { return description; }
    public void setDescription(String description) { this.description = description; }
}
