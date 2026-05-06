package com.internship.tool.service;

import com.internship.tool.entity.ComplianceItem;
import com.internship.tool.repository.ComplianceItemRepository;
import jakarta.mail.MessagingException;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;

@Service
@RequiredArgsConstructor
@Slf4j
public class NotificationScheduler {

    private final ComplianceItemRepository repository;
    private final MailService mailService;

    // Daily reminder at 9 AM
    @Scheduled(cron = "0 0 9 * * *")
    public void sendDailyReminders() {
        log.info("Running daily compliance reminders scheduler");
        LocalDate today = LocalDate.now();
        LocalDate sevenDaysLater = today.plusDays(7);
        
        List<ComplianceItem> dueSoon = repository.findByDueDateBetweenAndIsDeletedFalse(today, sevenDaysLater);
        
        if (!dueSoon.isEmpty()) {
            try {
                // In a real app, you'd fetch user emails. For now, sending to a dummy admin.
                mailService.sendDailyReminder("admin@company.com", dueSoon);
                log.info("Sent daily reminder email with {} items", dueSoon.size());
            } catch (MessagingException e) {
                log.error("Failed to send daily reminder email", e);
            }
        }
    }

    // Deadline alert at 8 AM
    @Scheduled(cron = "0 0 8 * * *")
    public void sendDeadlineAlerts() {
        log.info("Running deadline alerts scheduler");
        LocalDate today = LocalDate.now();
        
        List<ComplianceItem> overdue = repository.findByDueDateBeforeAndStatusNotAndIsDeletedFalse(
                today, ComplianceItem.Status.COMPLIANT);
        
        if (!overdue.isEmpty()) {
            try {
                mailService.sendDeadlineAlert("admin@company.com", overdue);
                log.info("Sent deadline alert email with {} items", overdue.size());
            } catch (MessagingException e) {
                log.error("Failed to send deadline alert email", e);
            }
        }
    }
}
