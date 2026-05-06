package com.internship.tool.service;

import com.internship.tool.entity.ComplianceItem;
import com.internship.tool.exception.ResourceNotFoundException;
import com.internship.tool.repository.AuditLogRepository;
import com.internship.tool.repository.ComplianceItemRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;

import java.time.LocalDate;
import java.util.*;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.*;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class ComplianceServiceTest {

    @Mock
    private ComplianceItemRepository repository;

    @Mock
    private AuditLogRepository auditLogRepository;

    @InjectMocks
    private ComplianceService service;

    private ComplianceItem testItem;

    @BeforeEach
    void setUp() {
        testItem = ComplianceItem.builder()
                .id(1L)
                .title("Test Compliance")
                .description("Test Description")
                .regulationReference("REF-123")
                .category(ComplianceItem.Category.DISCLOSURE)
                .status(ComplianceItem.Status.PENDING)
                .dueDate(LocalDate.now().plusDays(7))
                .isDeleted(false)
                .build();
    }

    @Test
    void getAllItems_returnsPagedList() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<ComplianceItem> page = new PageImpl<>(Collections.singletonList(testItem));
        when(repository.findByIsDeletedFalse(pageable)).thenReturn(page);

        Page<ComplianceItem> result = service.getAll(pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        verify(repository).findByIsDeletedFalse(pageable);
    }

    @Test
    void getById_existingId_returnsItem() {
        when(repository.findById(1L)).thenReturn(Optional.of(testItem));

        ComplianceItem result = service.getById(1L);

        assertNotNull(result);
        assertEquals(1L, result.getId());
        verify(repository).findById(1L);
    }

    @Test
    void getById_nonExistingId_throwsResourceNotFoundException() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.getById(99L));
    }

    @Test
    void createItem_validInput_savesAndReturns() {
        when(repository.save(any(ComplianceItem.class))).thenReturn(testItem);

        ComplianceItem result = service.create(testItem);

        assertNotNull(result);
        assertEquals(testItem.getTitle(), result.getTitle());
        verify(repository).save(any(ComplianceItem.class));
    }

    @Test
    void createItem_nullTitle_throwsValidationException() {
        testItem.setTitle(null);
        assertThrows(IllegalArgumentException.class, () -> service.create(testItem));
    }

    @Test
    void updateItem_existingId_updatesFields() {
        ComplianceItem updateDetails = ComplianceItem.builder()
                .title("Updated Title")
                .status(ComplianceItem.Status.COMPLIANT)
                .build();

        when(repository.findById(1L)).thenReturn(Optional.of(testItem));
        when(repository.save(any(ComplianceItem.class))).thenAnswer(invocation -> invocation.getArgument(0));

        ComplianceItem result = service.update(1L, updateDetails);

        assertNotNull(result);
        assertEquals("Updated Title", result.getTitle());
        assertEquals(ComplianceItem.Status.COMPLIANT, result.getStatus());
    }

    @Test
    void updateItem_nonExistingId_throwsResourceNotFoundException() {
        when(repository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(ResourceNotFoundException.class, () -> service.update(99L, testItem));
    }

    @Test
    void deleteItem_existingId_softDeletesSetsDeletedTrue() {
        when(repository.findById(1L)).thenReturn(Optional.of(testItem));

        service.delete(1L);

        assertTrue(testItem.getIsDeleted());
        verify(repository).save(testItem);
    }

    @Test
    void searchItems_byKeyword_returnsMatchingItems() {
        Pageable pageable = PageRequest.of(0, 10);
        Page<ComplianceItem> page = new PageImpl<>(Collections.singletonList(testItem));
        when(repository.search(eq("Test"), eq(pageable))).thenReturn(page);

        Page<ComplianceItem> result = service.search("Test", pageable);

        assertNotNull(result);
        assertEquals(1, result.getTotalElements());
        verify(repository).search("Test", pageable);
    }

    @Test
    void getStats_returnsCorrectCounts() {
        when(repository.getStatusCounts()).thenReturn(List.of(
            new Object[]{"PENDING", 5L},
            new Object[]{"COMPLIANT", 10L}
        ));
        when(repository.countByIsDeletedFalse()).thenReturn(15L);
        when(repository.countOverdue(any(LocalDate.class))).thenReturn(2L);
        when(repository.getAverageComplianceScore()).thenReturn(85.0);

        Map<String, Object> stats = service.getStats();

        assertEquals(15L, stats.get("totalRecords"));
        assertEquals(5L, stats.get("pendingCount"));
        assertEquals(10L, stats.get("completedCount"));
        assertEquals(2L, stats.get("overdueCount"));
        assertEquals(85.0, stats.get("averageScore"));
    }
}