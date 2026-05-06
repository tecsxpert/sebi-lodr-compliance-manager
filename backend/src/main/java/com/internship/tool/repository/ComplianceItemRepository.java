package com.internship.tool.repository;

import com.internship.tool.entity.ComplianceItem;
import com.internship.tool.entity.ComplianceItem.Status;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.List;
import java.util.UUID;

@Repository
public interface ComplianceItemRepository extends JpaRepository<ComplianceItem, Long> {

    Page<ComplianceItem> findByIsDeletedFalse(Pageable pageable);

    long countByIsDeletedFalse();

    List<ComplianceItem> findByIsDeletedFalse();

    Page<ComplianceItem> findByStatusAndIsDeletedFalse(Status status, Pageable pageable);

    @Query("SELECT c FROM ComplianceItem c WHERE (LOWER(c.title) LIKE LOWER(CONCAT('%', :q, '%')) " +
           "OR LOWER(c.description) LIKE LOWER(CONCAT('%', :q, '%'))) AND c.isDeleted = false")
    Page<ComplianceItem> search(@Param("q") String q, Pageable pageable);

    List<ComplianceItem> findByDueDateBetweenAndIsDeletedFalse(LocalDate start, LocalDate end);

    List<ComplianceItem> findByDueDateBeforeAndStatusNotAndIsDeletedFalse(LocalDate date, Status status);

    @Query("SELECT c.status as status, COUNT(c) as count FROM ComplianceItem c WHERE c.isDeleted = false GROUP BY c.status")
    List<Object[]> getStatusCounts();

    @Query("SELECT AVG(c.complianceScore) FROM ComplianceItem c WHERE c.isDeleted = false")
    Double getAverageComplianceScore();

    @Query("SELECT COUNT(c) FROM ComplianceItem c WHERE c.dueDate < :today AND c.status != 'COMPLIANT' AND c.isDeleted = false")
    Long countOverdue(@Param("today") LocalDate today);

    @Query("SELECT COUNT(c) FROM ComplianceItem c WHERE c.dueDate BETWEEN :today AND :soon AND c.isDeleted = false")
    Long countDueSoon(@Param("today") LocalDate today, @Param("soon") LocalDate soon);
}
