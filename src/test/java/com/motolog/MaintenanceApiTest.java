package com.motolog;

import com.motolog.repository.MaintenanceRecordRepository;
import com.motolog.repository.MotorcycleRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.DisplayName;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Bakım kaydı ekleme, okuma, düzenleme, silme ve özet hesaplama testleri.
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MaintenanceApiTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private MotorcycleRepository motorcycleRepository;
    @Autowired
    private MaintenanceRecordRepository maintenanceRepository;

    private Long motorcycleId;

    @BeforeEach
    void setUp() throws Exception {
        maintenanceRepository.deleteAll();
        motorcycleRepository.deleteAll();
        String json = mvc.perform(post("/api/motorcycles").contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"brand":"KAWASAKI","model":"Z900","modelYear":2022,"engineCc":948,"currentKm":15000}
                                """))
                .andReturn().getResponse().getContentAsString();
        motorcycleId = Long.valueOf(json.replaceAll(".*\"id\":(\\d+).*", "$1"));
    }

    private String record(String date, int km, String category, String cost, String description) {
        return """
                {"serviceDate":"%s","km":%d,"category":"%s","cost":%s,"description":"%s"}
                """.formatted(date, km, category, cost, description);
    }

    private String url() {
        return "/api/motorcycles/" + motorcycleId + "/maintenance";
    }

    @Test
    @DisplayName("Boş motosiklette özet sıfır döner")
    void emptySummary() throws Exception {
        mvc.perform(get("/api/motorcycles/" + motorcycleId + "/summary"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.maintenanceCount").value(0))
                .andExpect(jsonPath("$.totalCost").value(0))
                .andExpect(jsonPath("$.lastServiceDate").doesNotExist());
    }

    @Test
    @DisplayName("Bakım eklenir, en yeni kayıt önce listelenir ve toplam doğru hesaplanır")
    void addListAndSummary() throws Exception {
        mvc.perform(post(url()).contentType(MediaType.APPLICATION_JSON)
                        .content(record("2026-03-14", 15200, "OIL", "1250.50", "Motor yağı ve yağ filtresi")))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.categoryLabel").value("Yağ değişimi"));
        mvc.perform(post(url()).contentType(MediaType.APPLICATION_JSON)
                        .content(record("2026-06-02", 18100, "CHAIN", "349.90", "Zincir temizliği ve gerdirme")))
                .andExpect(status().isCreated());

        mvc.perform(get(url()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].category").value("CHAIN"))
                .andExpect(jsonPath("$[1].category").value("OIL"));

        mvc.perform(get("/api/motorcycles/" + motorcycleId + "/summary"))
                .andExpect(jsonPath("$.maintenanceCount").value(2))
                .andExpect(jsonPath("$.totalCost").value(1600.40))
                .andExpect(jsonPath("$.lastServiceDate").value("2026-06-02"))
                .andExpect(jsonPath("$.lastServiceKm").value(18100))
                .andExpect(jsonPath("$.lastServiceCategory").value("Zincir"))
                // bakım kilometresi güncel kilometreden büyük olduğu için motosiklet ilerletildi
                .andExpect(jsonPath("$.currentKm").value(18100));
    }

    @Test
    @DisplayName("Bakım kaydı düzenlenir ve silinir")
    void updateAndDelete() throws Exception {
        String location = mvc.perform(post(url()).contentType(MediaType.APPLICATION_JSON)
                        .content(record("2026-01-10", 15100, "BRAKE", "900.00", "Ön balata")))
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(put(location).contentType(MediaType.APPLICATION_JSON)
                        .content(record("2026-01-11", 15150, "BRAKE", "950.00", "Ön ve arka balata")))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.cost").value(950.00))
                .andExpect(jsonPath("$.description").value("Ön ve arka balata"));

        mvc.perform(delete(location)).andExpect(status().isNoContent());
        mvc.perform(get(location)).andExpect(status().isNotFound());
        mvc.perform(get(url())).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("Negatif maliyet, negatif kilometre ve ileri tarih reddedilir")
    void rejectsInvalidRecord() throws Exception {
        String future = LocalDate.now().plusDays(3).toString();
        mvc.perform(post(url()).contentType(MediaType.APPLICATION_JSON)
                        .content(record(future, -5, "TIRE", "-10", "Hatalı kayıt")))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.cost").value("Maliyet negatif olamaz."))
                .andExpect(jsonPath("$.fieldErrors.km").value("Kilometre negatif olamaz."))
                .andExpect(jsonPath("$.fieldErrors.serviceDate").value("Bakım tarihi ileri bir tarih olamaz."));
        mvc.perform(get(url())).andExpect(jsonPath("$", hasSize(0)));
    }

    @Test
    @DisplayName("Olmayan motosiklete bakım eklenemez (404)")
    void cannotAddToMissingMotorcycle() throws Exception {
        mvc.perform(post("/api/motorcycles/424242/maintenance").contentType(MediaType.APPLICATION_JSON)
                        .content(record("2026-02-01", 100, "FILTER", "200", "Hava filtresi")))
                .andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Motosiklet silinince bakım kayıtları da silinir")
    void deletingMotorcycleRemovesRecords() throws Exception {
        mvc.perform(post(url()).contentType(MediaType.APPLICATION_JSON)
                .content(record("2026-02-01", 15300, "FILTER", "200", "Hava filtresi")));
        mvc.perform(delete("/api/motorcycles/" + motorcycleId)).andExpect(status().isNoContent());
        org.assertj.core.api.Assertions.assertThat(maintenanceRepository.count()).isZero();
    }
}
