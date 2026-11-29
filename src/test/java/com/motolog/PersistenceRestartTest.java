package com.motolog;

import com.motolog.dto.MotorcycleRequest;
import com.motolog.dto.MaintenanceRequest;
import com.motolog.model.Brand;
import com.motolog.model.MaintenanceCategory;
import com.motolog.service.MaintenanceService;
import com.motolog.service.MotorcycleService;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.io.TempDir;
import org.springframework.boot.builder.SpringApplicationBuilder;
import org.springframework.context.ConfigurableApplicationContext;

import java.math.BigDecimal;
import java.nio.file.Files;
import java.nio.file.Path;
import java.time.LocalDate;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Dosya tabanlı H2 veritabanında verinin uygulama kapatılıp yeniden açıldığında korunduğunu doğrular.
 * Gerçek uygulama verisine dokunmamak için geçici bir klasör kullanılır.
 */
class PersistenceRestartTest {

    @TempDir
    Path tempDir;

    private ConfigurableApplicationContext start(Path dbFile) {
        // Komut satırı argümanları application.properties değerlerini ezer.
        // (properties(...) ile verilen değerler varsayılan sayıldığı için ezilir ve test gerçek veritabanına bağlanıyordu.)
        return new SpringApplicationBuilder(MotoLogApplication.class)
                .run("--spring.datasource.url=jdbc:h2:file:" + dbFile.toAbsolutePath(),
                        "--spring.jpa.hibernate.ddl-auto=update",
                        "--server.port=0",
                        "--spring.h2.console.enabled=false");
    }

    @Test
    @DisplayName("Uygulama yeniden başlatıldığında kayıtlar korunur")
    void dataSurvivesRestart() {
        Path dbFile = tempDir.resolve("motolog-restart");
        Long id;

        try (ConfigurableApplicationContext first = start(dbFile)) {
            MotorcycleService motorcycles = first.getBean(MotorcycleService.class);
            MaintenanceService maintenance = first.getBean(MaintenanceService.class);
            id = motorcycles.create(new MotorcycleRequest(Brand.TRIUMPH, "Street Triple 765", 2023, 765, 4100)).id();
            maintenance.create(id, new MaintenanceRequest(LocalDate.of(2026, 5, 20), 4300,
                    MaintenanceCategory.GENERAL_SERVICE, new BigDecimal("4200.00"), "İlk periyodik bakım"));
        }

        assertThat(Files.exists(tempDir.resolve("motolog-restart.mv.db"))).isTrue();

        try (ConfigurableApplicationContext second = start(dbFile)) {
            MotorcycleService motorcycles = second.getBean(MotorcycleService.class);
            assertThat(motorcycles.findById(id).model()).isEqualTo("Street Triple 765");
            assertThat(motorcycles.summary(id).maintenanceCount()).isEqualTo(1);
            assertThat(motorcycles.summary(id).totalCost()).isEqualByComparingTo("4200.00");
        }
    }
}
