-- V3__users.sql
-- Description: Create users table with updated schema
-- Author: Java Developer 1

DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id VARCHAR(255) PRIMARY KEY DEFAULT gen_random_uuid()::text,
    username VARCHAR(255) UNIQUE NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password_hash VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'USER',
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP WITHOUT TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Insert default admin user: username=admin, email=admin@sebi-lodr.gov.in, password=admin123 (bcrypt hashed)
-- Hashed using BCrypt
INSERT INTO users (username, email, password_hash, role, is_active)
VALUES ('admin', 'admin@sebi-lodr.gov.in', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'ADMIN', TRUE)
ON CONFLICT (email) DO UPDATE SET password_hash = '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy';