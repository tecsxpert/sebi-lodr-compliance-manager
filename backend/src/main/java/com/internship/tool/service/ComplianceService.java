package com.internship.tool.service;

import com.internship.tool.entity.ComplianceItem;
import com.internship.tool.exception.ResourceNotFoundException;
import com.internship.tool.repository.ComplianceItemRepository;
import com.opencsv.CSVWriter;
import lombok.RequiredArgsConstructor;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

import java.io.BufferedReader;
import java.io.IOException;
import java.io.InputStreamReader;
import java.io.StringWriter;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class ComplianceService {

    private final ComplianceItemRepository repository;

    public Page<ComplianceItem> getAll(Pageable pageable) {
        return repository.findByIsDeletedFalse(pageable);
    }

    public Page<ComplianceItem> search(String query, Pageable pageable) {
        return repository.search(query, pageable);
    }

    public ComplianceItem getById(Long id) {
        return repository.findById(id)
                .filter(item -> !item.getIsDeleted())
                .orElseThrow(() -> new ResourceNotFoundException("Compliance item not found with id: " + id));
    }

    @Transactional
    @CacheEvict(value = "compliance-items", allEntries = true)
    public ComplianceItem create(ComplianceItem item) {
        if (item.getTitle() == null || item.getTitle().isEmpty()) {
            throw new IllegalArgumentException("Title is required");
        }
        item.setIsDeleted(false);
        return repository.save(item);
    }

    @Transactional
    @CacheEvict(value = "compliance-items", allEntries = true)
    public ComplianceItem update(Long id, ComplianceItem details) {
        ComplianceItem item = getById(id);
        item.setTitle(details.getTitle());
        item.setDescription(details.getDescription());
        item.setRegulationReference(details.getRegulationReference());
        item.setCategory(details.getCategory());
        item.setStatus(details.getStatus());
        item.setDueDate(details.getDueDate());
        item.setComplianceScore(details.getComplianceScore());
        item.setAiDescription(details.getAiDescription());
        item.setAiRecommendations(details.getAiRecommendations());
        return repository.save(item);
    }

    @Transactional
    @CacheEvict(value = "compliance-items", allEntries = true)
    public void delete(Long id) {
        ComplianceItem item = getById(id);
        item.setIsDeleted(true);
        repository.save(item);
    }

    public Map<String, Object> getStats() {
        LocalDate today = LocalDate.now();
        Map<String, Long> statusCounts = repository.getStatusCounts().stream()
            .collect(Collectors.toMap(
                row -> row[0].toString(),
                row -> (Long) row[1]
            ));

        return Map.of(
            "totalRecords", repository.countByIsDeletedFalse(),
            "pendingCount", statusCounts.getOrDefault("PENDING", 0L) + statusCounts.getOrDefault("IN_PROGRESS", 0L),
            "completedCount", statusCounts.getOrDefault("COMPLIANT", 0L),
            "overdueCount", repository.countOverdue(today),
            "byStatus", statusCounts,
            "averageScore", repository.getAverageComplianceScore() != null ? repository.getAverageComplianceScore() : 0.0
        );
    }

    public String exportToCsv() throws IOException {
        List<ComplianceItem> items = repository.findByIsDeletedFalse();
        StringWriter sw = new StringWriter();
        try (CSVWriter csvWriter = new CSVWriter(sw)) {
            String[] header = {"ID", "Title", "Regulation Ref", "Category", "Status", "Due Date", "Score"};
            csvWriter.writeNext(header);
            for (ComplianceItem item : items) {
                csvWriter.writeNext(new String[]{
                    item.getId().toString(),
                    item.getTitle(),
                    item.getRegulationReference(),
                    item.getCategory().name(),
                    item.getStatus().name(),
                    item.getDueDate().toString(),
                    item.getComplianceScore() != null ? item.getComplianceScore().toString() : "0"
                });
            }
        }
        return sw.toString();
    }

    @Transactional
    public void uploadCsv(MultipartFile file) throws IOException {
        String filename = file.getOriginalFilename();
        if (filename == null || (!filename.endsWith(".csv") && !filename.endsWith(".xlsx"))) {
            throw new IllegalArgumentException("Only .csv or .xlsx files are allowed");
        }

        List<ComplianceItem> itemsToSave = new ArrayList<>();
        try (BufferedReader br = new BufferedReader(new InputStreamReader(file.getInputStream()))) {
            String line;
            boolean firstLine = true;
            while ((line = br.readLine()) != null) {
                if (firstLine) { firstLine = false; continue; }
                String[] data = line.split(",");
                if (data.length >= 6) {
                    ComplianceItem item = ComplianceItem.builder()
                        .title(data[0].trim())
                        .description(data[1].trim())
                        .regulationReference(data[2].trim())
                        .category(ComplianceItem.Category.valueOf(data[3].trim().toUpperCase()))
                        .status(ComplianceItem.Status.valueOf(data[4].trim().toUpperCase()))
                        .dueDate(LocalDate.parse(data[5].trim()))
                        .complianceScore(data.length > 6 ? Integer.parseInt(data[6].trim()) : 0)
                        .isDeleted(false)
                        .build();
                    itemsToSave.add(item);
                }
            }
        }
        repository.saveAll(itemsToSave);
    }
}