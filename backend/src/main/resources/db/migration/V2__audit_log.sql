-- V2__audit_log.sql
-- Description: Create audit_log table with specific schema requirements
-- Author: Java Developer 1

DROP TABLE IF EXISTS audit_log;

CREATE TABLE audit_log (
    id BIGSERIAL PRIMARY KEY,
    action VARCHAR(255),
    entity_type VARCHAR(255),
    entity_id BIGINT,
    performed_by VARCHAR(255),
    performed_at TIMESTAMP DEFAULT NOW(),
    details TEXT
);
