package com.urlshortener.controller;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import com.urlshortener.dto.request.CreateLinkRequest;
import com.urlshortener.dto.request.RegisterRequest;
import com.urlshortener.dto.request.UpdateLinkStatusRequest;
import com.urlshortener.entity.LinkStatus;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class LinkAndRedirectIntegrationTest {

    @Autowired private MockMvc mockMvc;
    @Autowired private ObjectMapper objectMapper;

    private String registerAndGetToken(String email) throws Exception {
        RegisterRequest reg = new RegisterRequest();
        reg.setName("Test User");
        reg.setEmail(email);
        reg.setPassword("StrongPass123!");
        reg.setConfirmPassword("StrongPass123!");

        MvcResult res = mockMvc.perform(post("/api/v1/auth/register")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(reg)))
                .andExpect(status().isCreated())
                .andReturn();
        JsonNode json = objectMapper.readTree(res.getResponse().getContentAsString());
        return json.path("data").path("accessToken").asText();
    }

    @Test
    void createRedirectAnalyticsDisableAndOwnershipFlow() throws Exception {
        String tokenA = registerAndGetToken("usera@clipo.test");
        String tokenB = registerAndGetToken("userb@clipo.test");

        // Reject invalid URL protocol
        CreateLinkRequest badReq = new CreateLinkRequest();
        badReq.setOriginalUrl("javascript:alert(1)");
        mockMvc.perform(post("/api/v1/links")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(badReq)))
                .andExpect(status().isBadRequest());

        // Create valid custom link
        CreateLinkRequest req = new CreateLinkRequest();
        req.setOriginalUrl("https://spring.io/projects/spring-boot");
        req.setCustomAlias("spring-docs");
        req.setTitle("Spring Boot Docs");

        MvcResult createRes = mockMvc.perform(post("/api/v1/links")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(req)))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.data.shortCode").value("spring-docs"))
                .andReturn();

        long linkId = objectMapper.readTree(createRes.getResponse().getContentAsString())
                .path("data").path("id").asLong();

        // Public redirect works without auth and records click
        mockMvc.perform(get("/spring-docs")
                        .header("User-Agent", "Mozilla/5.0 Chrome/125.0"))
                .andExpect(status().isFound())
                .andExpect(header().string("Location", "https://spring.io/projects/spring-boot"));

        // Analytics reflects recorded click
        mockMvc.perform(get("/api/v1/analytics/links/" + linkId)
                        .header("Authorization", "Bearer " + tokenA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.totalClicks").value(1));

        // Another user cannot access or delete User A's link
        mockMvc.perform(delete("/api/v1/links/" + linkId)
                        .header("Authorization", "Bearer " + tokenB))
                .andExpect(status().isNotFound());

        // Disable link -> redirect returns 410 Gone
        UpdateLinkStatusRequest disableReq = new UpdateLinkStatusRequest();
        disableReq.setStatus(LinkStatus.DISABLED);
        mockMvc.perform(patch("/api/v1/links/" + linkId + "/status")
                        .header("Authorization", "Bearer " + tokenA)
                        .contentType(MediaType.APPLICATION_JSON)
                        .content(objectMapper.writeValueAsString(disableReq)))
                .andExpect(status().isOk());

        mockMvc.perform(get("/spring-docs"))
                .andExpect(status().isGone());

        // Unknown link returns 404
        mockMvc.perform(get("/unknownCode99"))
                .andExpect(status().isNotFound());
    }
}
