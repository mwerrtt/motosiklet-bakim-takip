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

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

/**
 * Motosiklet REST uç noktalarının uçtan uca testleri (Controller → Service → Repository → H2).
 */
@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class MotorcycleApiTest {

    @Autowired
    private MockMvc mvc;
    @Autowired
    private MotorcycleRepository motorcycleRepository;
    @Autowired
    private MaintenanceRecordRepository maintenanceRepository;

    @BeforeEach
    void clean() {
        maintenanceRepository.deleteAll();
        motorcycleRepository.deleteAll();
    }

    private String body(String brand, String model, int year, int cc, int km) {
        return """
                {"brand":"%s","model":"%s","modelYear":%d,"engineCc":%d,"currentKm":%d}
                """.formatted(brand, model, year, cc, km);
    }

    @Test
    @DisplayName("Motosiklet eklenir ve listede görünür")
    void createAndList() throws Exception {
        mvc.perform(post("/api/motorcycles").contentType(MediaType.APPLICATION_JSON)
                        .content(body("KTM", "390 Duke", 2023, 373, 8450)))
                .andExpect(status().isCreated())
                .andExpect(header().exists("Location"))
                .andExpect(jsonPath("$.id").isNumber())
                .andExpect(jsonPath("$.brandLabel").value("KTM"))
                .andExpect(jsonPath("$.currentKm").value(8450));

        mvc.perform(post("/api/motorcycles").contentType(MediaType.APPLICATION_JSON)
                        .content(body("BMW_MOTORRAD", "R 1300 GS", 2024, 1300, 3200)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.brandLabel").value("BMW Motorrad"));

        mvc.perform(get("/api/motorcycles"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(2)))
                .andExpect(jsonPath("$[0].model").value("390 Duke"))
                .andExpect(jsonPath("$[1].brand").value("BMW_MOTORRAD"));
    }

    @Test
    @DisplayName("Negatif kilometre ve boş model reddedilir (400)")
    void rejectsInvalidInput() throws Exception {
        mvc.perform(post("/api/motorcycles").contentType(MediaType.APPLICATION_JSON)
                        .content(body("YAMAHA", " ", 2022, 689, -10)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.fieldErrors.currentKm").value("Kilometre negatif olamaz."))
                .andExpect(jsonPath("$.fieldErrors.model").value("Model adı boş bırakılamaz."));
    }

    @Test
    @DisplayName("Gelecekteki model yılı iş kuralı ile reddedilir")
    void rejectsFutureModelYear() throws Exception {
        mvc.perform(post("/api/motorcycles").contentType(MediaType.APPLICATION_JSON)
                        .content(body("HONDA", "CB650R", 2099, 649, 0)))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.error").value("Geçersiz istek"));
    }

    @Test
    @DisplayName("Bilinmeyen marka değeri okunamaz istek olarak 400 döner")
    void rejectsUnknownBrand() throws Exception {
        mvc.perform(post("/api/motorcycles").contentType(MediaType.APPLICATION_JSON)
                        .content(body("VESPA", "GTS", 2022, 300, 100)))
                .andExpect(status().isBadRequest());
    }

    @Test
    @DisplayName("Olmayan motosiklet için 404 döner")
    void notFound() throws Exception {
        mvc.perform(get("/api/motorcycles/9999"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.message").value("9999 numaralı motosiklet bulunamadı."));
    }

    @Test
    @DisplayName("Motosiklet güncellenir ve silinir")
    void updateAndDelete() throws Exception {
        String location = mvc.perform(post("/api/motorcycles").contentType(MediaType.APPLICATION_JSON)
                        .content(body("DUCATI", "Monster", 2021, 937, 12000)))
                .andReturn().getResponse().getHeader("Location");

        mvc.perform(put(location).contentType(MediaType.APPLICATION_JSON)
                        .content(body("DUCATI", "Monster SP", 2021, 937, 12500)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.model").value("Monster SP"))
                .andExpect(jsonPath("$.currentKm").value(12500));

        mvc.perform(delete(location)).andExpect(status().isNoContent());
        mvc.perform(get(location)).andExpect(status().isNotFound());
    }

    @Test
    @DisplayName("Marka ve kategori seçenekleri Türkçe etiketlerle döner")
    void metaOptions() throws Exception {
        mvc.perform(get("/api/meta/brands"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(10)))
                .andExpect(jsonPath("$[9].label").value("Diğer"));
        mvc.perform(get("/api/meta/categories"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$", hasSize(7)))
                .andExpect(jsonPath("$[0].label").value("Yağ değişimi"));
    }
}
