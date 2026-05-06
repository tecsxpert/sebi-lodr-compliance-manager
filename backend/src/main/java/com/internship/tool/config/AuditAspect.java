package com.internship.tool.config;

import com.internship.tool.entity.AuditLog;
import com.internship.tool.entity.ComplianceItem;
import com.internship.tool.repository.AuditLogRepository;
import lombok.RequiredArgsConstructor;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.AfterReturning;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

import java.util.UUID;

@Aspect
@Component
@RequiredArgsConstructor
public class AuditAspect {

    private final AuditLogRepository auditLogRepository;

    @Pointcut("execution(* com.internship.tool.service.ComplianceService.create*(..))")
    public void createPointcut() {}

    @Pointcut("execution(* com.internship.tool.service.ComplianceService.update*(..))")
    public void updatePointcut() {}

    @Pointcut("execution(* com.internship.tool.service.ComplianceService.delete*(..))")
    public void deletePointcut() {}

    @AfterReturning(pointcut = "createPointcut()", returning = "result")
    public void auditCreate(JoinPoint joinPoint, Object result) {
        if (result instanceof ComplianceItem item) {
            saveLog("CREATE", item.getId(), "Created compliance item: " + item.getTitle());
        }
    }

    @AfterReturning(pointcut = "updatePointcut()", returning = "result")
    public void auditUpdate(JoinPoint joinPoint, Object result) {
        if (result instanceof ComplianceItem item) {
            saveLog("UPDATE", item.getId(), "Updated compliance item: " + item.getTitle());
        }
    }

    @AfterReturning(pointcut = "deletePointcut()")
    public void auditDelete(JoinPoint joinPoint) {
        Object[] args = joinPoint.getArgs();
        if (args.length > 0) {
            Long id = (Long) args[0];
            saveLog("DELETE", id, "Soft deleted compliance item with ID: " + id);
        }
    }

    private void saveLog(String action, Long entityId, String details) {
        String username = SecurityContextHolder.getContext().getAuthentication() != null 
                ? SecurityContextHolder.getContext().getAuthentication().getName() 
                : "SYSTEM";

        AuditLog log = AuditLog.builder()
                .entityType("ComplianceItem")
                .entityId(entityId)
                .action(action)
                .performedBy(username)
                .details(details)
                .build();
        auditLogRepository.save(log);
    }
}
