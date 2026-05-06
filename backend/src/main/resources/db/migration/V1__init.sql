-- V1__init.sql
-- Description: Create compliance_items table for SEBI LODR Compliance Manager
-- Author: Java Developer 2

CREATE TABLE IF NOT EXISTS compliance_items (
    id BIGSERIAL PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    regulation_reference VARCHAR(255) NOT NULL,
    category VARCHAR(50) NOT NULL, -- DISCLOSURE, FILING, REPORTING, MEETING
    status VARCHAR(50) NOT NULL DEFAULT 'PENDING', -- PENDING, IN_PROGRESS, COMPLIANT, NON_COMPLIANT, OVERDUE
    due_date DATE NOT NULL,
    compliance_score INTEGER CHECK (compliance_score >= 0 AND compliance_score <= 100),
    ai_description TEXT,
    ai_recommendations TEXT, -- Stored as JSON string
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    is_deleted BOOLEAN NOT NULL DEFAULT FALSE
);

-- Indexes for performance on frequently filtered/sorted columns
CREATE INDEX idx_compliance_status ON compliance_items(status);
CREATE INDEX idx_compliance_due_date ON compliance_items(due_date);
CREATE INDEX idx_compliance_is_deleted ON compliance_items(is_deleted);
