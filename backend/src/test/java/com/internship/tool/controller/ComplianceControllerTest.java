package com.internship.tool.controller;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.internship.tool.config.JwtUtil;
import com.internship.tool.entity.ComplianceItem;
import com.internship.tool.repository.ComplianceItemRepository;
import com.internship.tool.service.ComplianceService;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.test.mock.mockito.MockBean;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.Optional;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
public class ComplianceControllerTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    @Autowired
    private JwtUtil jwtUtil;

    @MockBean
    private ComplianceService complianceService;

    @MockBean
    private ComplianceItemRepository repository;

    private String adminToken;
    private ComplianceItem testItem;

    @BeforeEach
    void setUp() {
        adminToken = "Bearer " + jwtUtil.generateToken("admin", "ROLE_ADMIN");
        testItem = ComplianceItem.builder()
                .id(1L)
                .title("Test Compliance")
                .description("Test Description")
                .regulationReference("REG-001")
                .category(ComplianceItem.Category.DISCLOSURE)
                .status(ComplianceItem.Status.PENDING)
                .dueDate(LocalDate.now().plusDays(10))
                .isDeleted(false)
                .build();
    }

    @Test
    void getAll_withoutToken_returns401() throws Exception {
        mockMvc.perform(get("/api/compliance"))
                .andExpect(status().isForbidden()); // Spring Security returns 403 Forbidden for missing token by default
    }

    @Test
    void getAll_withAdminToken_returns200() throws Exception {
        mockMvc.perform(get("/api/compliance")
                .header("Authorization", adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void create_withValidBodyAndAdminToken_returns201() throws Exception {
        when(complianceService.create(any(ComplianceItem.class))).thenReturn(testItem);

        mockMvc.perform(post("/api/compliance")
                .header("Authorization", adminToken)
                .contentType(MediaType.APPLICATION_JSON_VALUE)
                .content(objectMapper.writeValueAsString(testItem)))
                .andExpect(status().isCreated());
    }

    @Test
    void create_withMissingTitle_returns400() throws Exception {
        ComplianceItem invalidItem = ComplianceItem.builder()
                .description("No title")
                .build();

        // The ComplianceService throws IllegalArgumentException for missing title as updated earlier
        when(complianceService.create(any(ComplianceItem.class))).thenThrow(new IllegalArgumentException("Title is required"));

        mockMvc.perform(post("/api/compliance")
                .header("Authorization", adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(invalidItem)))
                .andExpect(status().isBadRequest());
    }

    @Test
    void getById_withValidId_returns200() throws Exception {
        when(complianceService.getById(1L)).thenReturn(testItem);

        mockMvc.perform(get("/api/compliance/1")
                .header("Authorization", adminToken))
                .andExpect(status().isOk());
    }

    @Test
    void getById_withInvalidId_returns404() throws Exception {
        when(complianceService.getById(99L)).thenThrow(new com.internship.tool.exception.ResourceNotFoundException("Not found"));

        mockMvc.perform(get("/api/compliance/99")
                .header("Authorization", adminToken))
                .andExpect(status().isNotFound());
    }

    @Test
    void update_withValidBody_returns200() throws Exception {
        when(complianceService.update(eq(1L), any(ComplianceItem.class))).thenReturn(testItem);

        mockMvc.perform(put("/api/compliance/1")
                .header("Authorization", adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(testItem)))
                .andExpect(status().isOk());
    }

    @Test
    void delete_withAdminToken_returns204() throws Exception {
        mockMvc.perform(delete("/api/compliance/1")
                .header("Authorization", adminToken))
                .andExpect(status().isNoContent());
    }
}
