-- =============================================================================
-- AAROVYA SCHEMA MIGRATION: V7__administrator_governance_portal.sql
-- Phase 7: Administrator Governance Portal
-- Dialect: MySQL 8.0 (Strictly MySQL compatible, zero PostgreSQL syntax)
-- Safe, non-destructive, incremental migration.
-- =============================================================================

-- 1. Administrative Users & Least-Privilege Scoped Roles
CREATE TABLE IF NOT EXISTS admin_users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    clearance_level VARCHAR(64) NOT NULL DEFAULT 'Level 1',
    assigned_roles JSON NOT NULL,
    mfa_enforced BOOLEAN NOT NULL DEFAULT TRUE,
    active_sessions INT NOT NULL DEFAULT 1,
    status VARCHAR(32) NOT NULL DEFAULT 'Active',
    last_login TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_admin_email (email),
    INDEX idx_admin_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 2. Separation of Duties Approvals (Dual-Custody / 4-Eyes Principle)
CREATE TABLE IF NOT EXISTS admin_separation_of_duties_approvals (
    id VARCHAR(64) PRIMARY KEY,
    action_type VARCHAR(64) NOT NULL,
    title VARCHAR(255) NOT NULL,
    target_entity_id VARCHAR(128) NOT NULL,
    target_entity_type VARCHAR(64) NOT NULL,
    maker_id VARCHAR(64) NOT NULL,
    maker_name VARCHAR(255) NOT NULL,
    maker_role VARCHAR(64) NOT NULL,
    maker_notes TEXT NOT NULL,
    requested_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    checker_id VARCHAR(64) NULL,
    checker_name VARCHAR(255) NULL,
    checker_role VARCHAR(64) NULL,
    checker_notes TEXT NULL,
    decided_at TIMESTAMP NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'pending',
    audit_token VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sod_status (status),
    INDEX idx_sod_maker (maker_id),
    INDEX idx_sod_checker (checker_id),
    INDEX idx_sod_target (target_entity_type, target_entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Professional Verification Records (Doctors, Labs, Hospitals)
CREATE TABLE IF NOT EXISTS professional_verifications (
    id VARCHAR(64) PRIMARY KEY,
    applicant_type ENUM('Doctor', 'Laboratory', 'Hospital') NOT NULL,
    name VARCHAR(255) NOT NULL,
    license_number VARCHAR(128) NOT NULL UNIQUE,
    council_or_accreditation_body VARCHAR(255) NOT NULL,
    institution VARCHAR(255) NOT NULL,
    contact_email VARCHAR(255) NOT NULL,
    contact_phone VARCHAR(32) NOT NULL,
    submitted_date VARCHAR(64) NOT NULL,
    status ENUM('Pending', 'Verified', 'Rejected', 'Restricted', 'Under Appeal') NOT NULL DEFAULT 'Pending',
    documents JSON NOT NULL,
    restriction_reason TEXT NULL,
    appeal_notes TEXT NULL,
    appeal_submitted_date VARCHAR(64) NULL,
    renewal_due_date VARCHAR(64) NOT NULL,
    reviewed_by VARCHAR(255) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_prof_status (status),
    INDEX idx_prof_type (applicant_type)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Patient Support Cases (STRICT PRIVACY WALL - ZERO CLINICAL RECORD ACCESS)
CREATE TABLE IF NOT EXISTS patient_support_cases (
    id VARCHAR(64) PRIMARY KEY,
    case_type ENUM('account_recovery', 'identity_conflict', 'delegated_access_dispute', 'complaint_history') NOT NULL,
    masked_patient_identifier VARCHAR(128) NOT NULL,
    patient_phone_masked VARCHAR(32) NOT NULL,
    priority ENUM('low', 'medium', 'high', 'critical') NOT NULL DEFAULT 'medium',
    title VARCHAR(255) NOT NULL,
    description TEXT NOT NULL,
    opened_date VARCHAR(64) NOT NULL,
    status ENUM('Open', 'In Investigation', 'Awaiting Dual Approval', 'Resolved', 'Closed') NOT NULL DEFAULT 'Open',
    assigned_to VARCHAR(255) NOT NULL,
    restricted_clinical_access BOOLEAN NOT NULL DEFAULT TRUE,
    resolution_notes TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sup_type (case_type),
    INDEX idx_sup_status (status),
    INDEX idx_sup_priority (priority)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Privacy & Security Incident Command
CREATE TABLE IF NOT EXISTS privacy_security_incidents (
    id VARCHAR(64) PRIMARY KEY,
    category ENUM('Security Incident', 'Privacy Rights Request', 'Access Breach Investigation', 'Anomalous Break-Glass') NOT NULL,
    severity ENUM('Critical', 'High', 'Medium', 'Low') NOT NULL,
    title VARCHAR(255) NOT NULL,
    details TEXT NOT NULL,
    detected_at VARCHAR(64) NOT NULL,
    affected_entity_id_masked VARCHAR(128) NOT NULL,
    containment_status ENUM('Quarantine Active', 'Investigating', 'Contained', 'Resolved') NOT NULL DEFAULT 'Investigating',
    containment_actions_taken JSON NOT NULL,
    patient_notification_dispatched BOOLEAN NOT NULL DEFAULT FALSE,
    patient_notification_date VARCHAR(64) NULL,
    investigator_name VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sec_cat (category),
    INDEX idx_sec_sev (severity),
    INDEX idx_sec_status (containment_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Financial Disputes & Gateway-Verified Refunds
CREATE TABLE IF NOT EXISTS financial_disputes_and_refunds (
    id VARCHAR(64) PRIMARY KEY,
    transaction_ref VARCHAR(128) NOT NULL UNIQUE,
    gateway ENUM('Razorpay', 'UPI', 'Stripe', 'National Health Payment Gateway') NOT NULL,
    gateway_refund_id VARCHAR(128) NULL,
    amount DECIMAL(12, 2) NOT NULL,
    currency VARCHAR(8) NOT NULL DEFAULT 'INR',
    patient_name_masked VARCHAR(128) NOT NULL,
    provider_name VARCHAR(255) NOT NULL,
    dispute_reason TEXT NOT NULL,
    payment_status ENUM('Captured', 'Disputed', 'Refund Pending', 'Refund Reconciled', 'Chargeback Rejected') NOT NULL DEFAULT 'Disputed',
    gateway_verified_refund_status ENUM('None', 'Pending Gateway Confirmation', 'Settled & Verified', 'Failed at Gateway') NOT NULL DEFAULT 'None',
    reconciliation_matched BOOLEAN NOT NULL DEFAULT FALSE,
    date_logged VARCHAR(64) NOT NULL,
    resolved_date VARCHAR(64) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_fin_tx (transaction_ref),
    INDEX idx_fin_status (payment_status),
    INDEX idx_fin_gateway_status (gateway_verified_refund_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. AI Model Version Registry
CREATE TABLE IF NOT EXISTS ai_governance_models (
    id VARCHAR(64) PRIMARY KEY,
    model_name VARCHAR(128) NOT NULL,
    version VARCHAR(64) NOT NULL,
    base_architecture VARCHAR(128) NOT NULL,
    clinical_domain ENUM('General Triage', 'Lab Ingestion OCR', 'Radiology Summarization', 'Pharmacovigilance') NOT NULL,
    status ENUM('Active Production', 'Staging Evaluation', 'Deprecated', 'Rolled Back') NOT NULL DEFAULT 'Staging Evaluation',
    safety_score_percent DECIMAL(5, 2) NOT NULL DEFAULT 99.00,
    hallucination_rate_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.50,
    citation_faithfulness_percent DECIMAL(5, 2) NOT NULL DEFAULT 98.00,
    toxicity_score DECIMAL(6, 4) NOT NULL DEFAULT 0.0000,
    last_safety_audit_date VARCHAR(64) NOT NULL,
    released_by_maker VARCHAR(255) NOT NULL,
    approved_by_checker VARCHAR(255) NOT NULL,
    rollback_target_version VARCHAR(64) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_aimod_status (status),
    INDEX idx_aimod_domain (clinical_domain)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. AI Clinical Knowledge-Base Registry
CREATE TABLE IF NOT EXISTS ai_governance_knowledge_bases (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    version VARCHAR(64) NOT NULL,
    source_standard ENUM('ICD-11 (WHO)', 'SNOMED-CT India', 'LOINC Lab Standards', 'CDSCO National Drug Register') NOT NULL,
    total_embeddings_chunks INT NOT NULL,
    last_synced_date VARCHAR(64) NOT NULL,
    checksum_sha256 VARCHAR(64) NOT NULL,
    status ENUM('Active Synchronized', 'Re-indexing', 'Stale Review') NOT NULL DEFAULT 'Active Synchronized',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_kb_standard (source_standard)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Service Continuity Incidents & Routing Failover
CREATE TABLE IF NOT EXISTS service_continuity_incidents (
    id VARCHAR(64) PRIMARY KEY,
    service_name VARCHAR(255) NOT NULL,
    service_layer ENUM('ABDM M1/M2 Gateway', 'SMS OTP Delivery', 'Health Locker Storage', 'AI Inference Node', 'Database Cluster') NOT NULL,
    status ENUM('Operational', 'Degraded Performance', 'Partial Outage', 'Under Maintenance') NOT NULL DEFAULT 'Operational',
    uptime_last_30_days_percent DECIMAL(5, 2) NOT NULL DEFAULT 99.90,
    current_latency_ms INT NOT NULL DEFAULT 50,
    active_failover BOOLEAN NOT NULL DEFAULT FALSE,
    incident_summary TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_sci_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. System Notification Templates (DLT Registered)
CREATE TABLE IF NOT EXISTS system_notification_templates (
    id VARCHAR(64) PRIMARY KEY,
    channel ENUM('SMS', 'WhatsApp', 'In-App Push', 'Email') NOT NULL,
    template_name VARCHAR(255) NOT NULL,
    category ENUM('Critical Safety Alert', 'Consent Expiry Notice', 'Vaccine Reminder', 'System Maintenance') NOT NULL,
    content_masked TEXT NOT NULL,
    dlt_registered BOOLEAN NOT NULL DEFAULT TRUE,
    approved_by_admin BOOLEAN NOT NULL DEFAULT TRUE,
    last_updated VARCHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_tmpl_cat (category),
    INDEX idx_tmpl_channel (channel)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Data Retention Policies (Statutory Retention Schedule)
CREATE TABLE IF NOT EXISTS data_retention_policies (
    id VARCHAR(64) PRIMARY KEY,
    data_category VARCHAR(128) NOT NULL,
    retention_period_years INT NOT NULL,
    legal_basis VARCHAR(255) NOT NULL,
    auto_purge_mode VARCHAR(64) NOT NULL,
    active_legal_holds_count INT NOT NULL DEFAULT 0,
    last_execution_date VARCHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Judicial Legal Holds
CREATE TABLE IF NOT EXISTS legal_holds (
    id VARCHAR(64) PRIMARY KEY,
    court_or_agency_reference VARCHAR(255) NOT NULL,
    custodian_entity_id VARCHAR(128) NOT NULL,
    custodian_entity_type ENUM('Patient', 'Doctor', 'Laboratory', 'Hospital Facility') NOT NULL,
    reason TEXT NOT NULL,
    records_frozen_count INT NOT NULL DEFAULT 0,
    issued_by_officer VARCHAR(255) NOT NULL,
    issued_date VARCHAR(64) NOT NULL,
    status ENUM('Active Frozen', 'Released') NOT NULL DEFAULT 'Active Frozen',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_lh_status (status),
    INDEX idx_lh_custodian (custodian_entity_type, custodian_entity_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. NIST SP 800-88 Cryptographic Sanitization Certificates
CREATE TABLE IF NOT EXISTS cryptographic_disposal_certificates (
    disposal_id VARCHAR(64) PRIMARY KEY,
    disposal_date VARCHAR(64) NOT NULL,
    method VARCHAR(128) NOT NULL DEFAULT 'NIST SP 800-88 Rev. 1 Cryptographic Wipe',
    records_disposed_count INT NOT NULL,
    sha256_verification_hash VARCHAR(64) NOT NULL,
    disposal_officer_1 VARCHAR(255) NOT NULL,
    disposal_officer_2 VARCHAR(255) NOT NULL,
    certificate_pdf_url VARCHAR(255) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Immutable Tamper-Evident Ledger Index
CREATE TABLE IF NOT EXISTS tamper_evident_audit_ledger (
    id BIGINT AUTO_INCREMENT PRIMARY KEY,
    event_uuid VARCHAR(64) NOT NULL UNIQUE,
    user_id VARCHAR(64) NOT NULL,
    role VARCHAR(32) NOT NULL,
    action VARCHAR(64) NOT NULL,
    details TEXT NOT NULL,
    ip_address VARCHAR(64) NOT NULL,
    merkle_tree_hash VARCHAR(64) NOT NULL,
    previous_block_hash VARCHAR(64) NOT NULL,
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_teal_user (user_id),
    INDEX idx_teal_action (action),
    INDEX idx_teal_time (timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
