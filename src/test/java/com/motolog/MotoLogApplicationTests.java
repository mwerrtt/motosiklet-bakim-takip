package com.motolog;

import org.junit.jupiter.api.Test;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.test.context.ActiveProfiles;

/**
 * Uygulama bağlamının (tüm bean'lerin) hatasız yüklendiğini doğrular.
 */
@SpringBootTest
@ActiveProfiles("test")
class MotoLogApplicationTests {

    @Test
    void contextLoads() {
    }
}
