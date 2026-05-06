package com.internship.tool.service;

import com.internship.tool.entity.ComplianceItem;
import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;
import org.thymeleaf.TemplateEngine;
import org.thymeleaf.context.Context;

import java.util.List;

@Service
@RequiredArgsConstructor
public class MailService {

    private final JavaMailSender mailSender;
    private final TemplateEngine templateEngine;

    @Value("${MAIL_FROM:no-reply@sebi-compliance.com}")
    private String mailFrom;

    public void sendDailyReminder(String to, List<ComplianceItem> items) throws MessagingException {
        Context context = new Context();
        context.setVariable("items", items);
        String htmlContent = templateEngine.process("mail/daily_reminder", context);
        sendHtmlMail(to, "Daily Compliance Reminder", htmlContent);
    }

    public void sendDeadlineAlert(String to, List<ComplianceItem> items) throws MessagingException {
        Context context = new Context();
        context.setVariable("items", items);
        String htmlContent = templateEngine.process("mail/deadline_alert", context);
        sendHtmlMail(to, "🚨 OVERDUE COMPLIANCE ALERT", htmlContent);
    }

    private void sendHtmlMail(String to, String subject, String htmlContent) throws MessagingException {
        MimeMessage message = mailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
        helper.setFrom(mailFrom);
        helper.setTo(to);
        helper.setSubject(subject);
        helper.setText(htmlContent, true);
        mailSender.send(message);
    }
}
