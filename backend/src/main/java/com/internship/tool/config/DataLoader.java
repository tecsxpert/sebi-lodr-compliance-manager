package com.internship.tool.config;

import com.internship.tool.entity.ComplianceItem;
import com.internship.tool.entity.User;
import com.internship.tool.repository.ComplianceItemRepository;
import com.internship.tool.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

@Component
@RequiredArgsConstructor
@Slf4j
public class DataLoader implements CommandLineRunner {

    private final ComplianceItemRepository repository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        seedUsers();
        seedComplianceItems();
    }

    private void seedUsers() {
        if (userRepository.count() == 0) {
            log.info("Seeding admin user...");
            User admin = User.builder()
                .username("admin")
                .email("admin@sebi-lodr.gov.in")
                .passwordHash(passwordEncoder.encode("admin123"))
                .role(User.Role.ADMIN)
                .isActive(true)
                .build();
            userRepository.save(admin);
            log.info("Admin user seeded: admin@sebi-lodr.gov.in / admin123");
        }
    }

    private void seedComplianceItems() {
        if (repository.count() == 0) {
            log.info("Seeding 30 realistic compliance records...");
            List<ComplianceItem> items = new ArrayList<>();
            Random random = new Random();

            String[] regTypes = {"QUARTERLY_REPORT", "BOARD_MEETING", "DISCLOSURE", "ANNUAL_REPORT", "INSIDER_TRADING"};
            ComplianceItem.Status[] statuses = {ComplianceItem.Status.COMPLIANT, ComplianceItem.Status.PENDING, ComplianceItem.Status.NON_COMPLIANT};
            ComplianceItem.Category[] categories = ComplianceItem.Category.values();

            for (int i = 1; i <= 30; i++) {
                String type = regTypes[i % regTypes.length];
                ComplianceItem.Status status = statuses[i % statuses.length];
                ComplianceItem.Category category = categories[i % categories.length];
                
                // Mix of past and future dates
                LocalDate dueDate = LocalDate.now().plusDays(random.nextInt(120) - 60);

                items.add(ComplianceItem.builder()
                    .title(type.replace("_", " ") + " - FY 2025-26 Q" + ((i % 4) + 1))
                    .description("Mandatory " + type.toLowerCase().replace("_", " ") + " as per SEBI LODR guidelines for the period.")
                    .regulationReference("SEBI/LODR/REG-" + (10 + random.nextInt(50)))
                    .category(category)
                    .status(status)
                    .dueDate(dueDate)
                    .complianceScore(status == ComplianceItem.Status.COMPLIANT ? 85 + random.nextInt(15) : 0)
                    .isDeleted(false)
                    .build());
            }

            repository.saveAll(items);
            log.info("30 compliance records seeded.");
        }
    }
}
