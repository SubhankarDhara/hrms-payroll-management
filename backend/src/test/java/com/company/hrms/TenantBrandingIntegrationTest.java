package com.company.hrms;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;

import com.company.hrms.auth.AuthDtos.AuthResponse;
import com.company.hrms.auth.AuthDtos.LoginRequest;
import com.company.hrms.auth.AuthDtos.RegisterRequest;
import com.company.hrms.auth.AuthService;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class TenantBrandingIntegrationTest {

    @Autowired
    private AuthService authService;

    @Autowired
    private MockMvc mockMvc;

    @Test
    void registerAndLoginPreservesTenantLogoAndBrandColors() {
        String tinyLogo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==";
        RegisterRequest registerReq = new RegisterRequest(
                "Vertex Dynamic Labs",
                "VERTEXBRAND",
                "Riya Verma",
                "riya@vertexbrand.in",
                "StrongPass@123",
                "+91 98450 11223",
                "STARTER",
                "MONTHLY",
                tinyLogo,
                "#2563eb",
                "#1e40af"
        );

        AuthResponse regResp = authService.register(registerReq, "127.0.0.1", "JUnit");
        assertNotNull(regResp.user());
        assertEquals("Vertex Dynamic Labs", regResp.user().tenantName());
        assertEquals(tinyLogo, regResp.user().logoDataUrl());
        assertEquals("#2563eb", regResp.user().brandPrimaryColor());
        assertEquals("#1e40af", regResp.user().brandSecondaryColor());

        AuthResponse loginResp = authService.login(
                new LoginRequest("VERTEXBRAND", "riya@vertexbrand.in", "StrongPass@123", null),
                "127.0.0.1",
                "JUnit"
        );
        assertEquals(tinyLogo, loginResp.user().logoDataUrl());
        assertEquals("#2563eb", loginResp.user().brandPrimaryColor());
        assertEquals("#1e40af", loginResp.user().brandSecondaryColor());
    }

    @Test
    void authenticatedOwnerCanUpdateBrandingViaHttpAndReadMe() throws Exception {
        AuthResponse regResp = authService.register(
                new RegisterRequest(
                        "ABC Pvt Ltd",
                        "ABC_BRAND_TEST",
                        "Anita Desai",
                        "anita@abcpvt.in",
                        "StrongPass@123",
                        "+91 98111 22334",
                        "STARTER",
                        "MONTHLY",
                        null,
                        null,
                        null
                ),
                "127.0.0.1",
                "JUnit"
        );

        String newLogo = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==";
        String body = """
                {
                  "logoDataUrl": "%s",
                  "brandPrimaryColor": "#0a3d62",
                  "brandSecondaryColor": "#06253c"
                }
                """.formatted(newLogo);

        mockMvc.perform(put("/api/v1/auth/branding")
                        .header("Authorization", "Bearer " + regResp.accessToken())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(body))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tenantName").value("ABC Pvt Ltd"))
                .andExpect(jsonPath("$.data.logoDataUrl").value(newLogo))
                .andExpect(jsonPath("$.data.brandPrimaryColor").value("#0a3d62"));

        mockMvc.perform(get("/api/v1/auth/me")
                        .header("Authorization", "Bearer " + regResp.accessToken()))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.logoDataUrl").value(newLogo))
                .andExpect(jsonPath("$.data.brandPrimaryColor").value("#0a3d62"));
    }
}
