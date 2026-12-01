-- =============================================================================
-- AAROVYA UNIFIED MASTER DATABASE SCHEMA (Phases 1 through 7)
-- Database Dialect: MySQL 8.0 Enterprise (InnoDB, utf8mb4_unicode_ci)
-- Non-destructive, idempotent execution: CREATE TABLE IF NOT EXISTS
-- =============================================================================

CREATE DATABASE IF NOT EXISTS aarovya_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE aarovya_db;

-- =============================================================================
-- SECTION 1: CORE PATIENT IDENTITY, GUARDIANS & SOVEREIGNTY (Phase 2)
-- =============================================================================

CREATE TABLE IF NOT EXISTS guardians (
    id VARCHAR(64) PRIMARY KEY,
    patient_id VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    relation VARCHAR(128) NOT NULL,
    phone VARCHAR(32) NOT NULL,
    email VARCHAR(255) NOT NULL,
    authority_proof_document VARCHAR(512) NOT NULL,
    verification_status ENUM('pending', 'verified', 'rejected') NOT NULL DEFAULT 'pending',
    delegated_permissions JSON NOT NULL,
    granted_date VARCHAR(64) NOT NULL,
    expiry_date VARCHAR(64) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_guardians_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS dependents (
    id VARCHAR(64) PRIMARY KEY,
    guardian_patient_id VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    relationship VARCHAR(128) NOT NULL,
    date_of_birth VARCHAR(32) NOT NULL,
    gender VARCHAR(32) NOT NULL,
    blood_group VARCHAR(16) NOT NULL,
    abha_id VARCHAR(64) NULL,
    is_independent BOOLEAN NOT NULL DEFAULT FALSE,
    independent_transition_date VARCHAR(64) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_dependents_guardian (guardian_patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS caregiver_invitations (
    id VARCHAR(64) PRIMARY KEY,
    patient_id VARCHAR(64) NOT NULL,
    caregiver_name VARCHAR(255) NOT NULL,
    caregiver_email VARCHAR(255) NOT NULL,
    relationship VARCHAR(128) NOT NULL,
    status ENUM('pending', 'accepted', 'declined', 'revoked') NOT NULL DEFAULT 'pending',
    permissions JSON NOT NULL,
    sent_date VARCHAR(64) NOT NULL,
    expiry_date VARCHAR(64) NOT NULL,
    INDEX idx_caregiver_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS correction_requests (
    id VARCHAR(64) PRIMARY KEY,
    record_id VARCHAR(64) NOT NULL,
    patient_id VARCHAR(64) NOT NULL,
    target_field VARCHAR(128) NOT NULL,
    current_value TEXT NOT NULL,
    proposed_value TEXT NOT NULL,
    clinical_justification TEXT NOT NULL,
    status ENUM('Submitted', 'Under Clinician Review', 'Approved', 'Rejected') NOT NULL DEFAULT 'Submitted',
    submitted_date VARCHAR(64) NOT NULL,
    resolved_date VARCHAR(64) NULL,
    reviewed_by VARCHAR(255) NULL,
    reviewer_comments TEXT NULL,
    INDEX idx_correction_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS data_export_requests (
    id VARCHAR(64) PRIMARY KEY,
    patient_id VARCHAR(64) NOT NULL,
    request_date VARCHAR(64) NOT NULL,
    format ENUM('JSON', 'PDF_ARCHIVE', 'ABDM_FHIR') NOT NULL,
    status ENUM('Pending', 'Ready', 'Expired') NOT NULL DEFAULT 'Pending',
    download_url VARCHAR(512) NULL,
    expires_at VARCHAR(64) NULL,
    size_bytes BIGINT NULL,
    INDEX idx_export_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SECTION 2: AI INGESTION & CONSENT-AWARE RAG SUBSYSTEM (Phase 3)
-- =============================================================================

CREATE TABLE IF NOT EXISTS ingestion_jobs (
    id VARCHAR(64) PRIMARY KEY,
    record_id VARCHAR(64) NOT NULL,
    patient_id VARCHAR(64) NOT NULL,
    file_name VARCHAR(255) NOT NULL,
    mime_type VARCHAR(128) NOT NULL,
    status ENUM('queued', 'extracting', 'chunking', 'embedding', 'indexed', 'failed') NOT NULL DEFAULT 'queued',
    extracted_text LONGTEXT NULL,
    ocr_confidence_percent DECIMAL(5, 2) NOT NULL DEFAULT 0.00,
    source_sha256 VARCHAR(64) NOT NULL,
    total_chunks INT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    INDEX idx_ingest_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS document_chunks (
    id VARCHAR(64) PRIMARY KEY,
    ingestion_job_id VARCHAR(64) NOT NULL,
    record_id VARCHAR(64) NOT NULL,
    chunk_index INT NOT NULL,
    text_content TEXT NOT NULL,
    token_count INT NOT NULL,
    embedding_vector JSON NULL,
    page_number INT NOT NULL DEFAULT 1,
    INDEX idx_chunk_job (ingestion_job_id),
    INDEX idx_chunk_record (record_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS ai_query_audit_logs (
    id VARCHAR(64) PRIMARY KEY,
    patient_id VARCHAR(64) NOT NULL,
    query_text TEXT NOT NULL,
    response_summary TEXT NOT NULL,
    citations_count INT NOT NULL DEFAULT 0,
    consent_filters_applied JSON NOT NULL,
    hallucination_flag BOOLEAN NOT NULL DEFAULT FALSE,
    queried_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_ai_audit_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SECTION 3: DOCTOR CLINICAL WORKSPACE & APPOINTMENTS (Phase 4)
-- =============================================================================

CREATE TABLE IF NOT EXISTS doctor_profiles (
    doctor_id VARCHAR(64) PRIMARY KEY,
    full_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(128) NOT NULL UNIQUE,
    state_medical_council VARCHAR(255) NOT NULL,
    qualification VARCHAR(255) NOT NULL,
    speciality VARCHAR(128) NOT NULL,
    experience_years INT NOT NULL DEFAULT 0,
    hospital_affiliations JSON NOT NULL,
    consultation_fee_rupees DECIMAL(10, 2) NOT NULL DEFAULT 0.00,
    verification_status ENUM('verified', 'pending', 'under_review', 'rejected') NOT NULL DEFAULT 'pending',
    bio TEXT NULL,
    rating DECIMAL(3, 2) NOT NULL DEFAULT 5.00,
    INDEX idx_doctor_reg (registration_number),
    INDEX idx_doctor_status (verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doctor_appointments (
    id VARCHAR(64) PRIMARY KEY,
    doctor_id VARCHAR(64) NOT NULL,
    patient_id VARCHAR(64) NOT NULL,
    patient_name VARCHAR(255) NOT NULL,
    appointment_date VARCHAR(32) NOT NULL,
    slot_time VARCHAR(32) NOT NULL,
    mode ENUM('In-Person Consultation', 'Tele-Consultation (Video)', 'Emergency Triage') NOT NULL,
    status ENUM('Confirmed', 'In-Progress', 'Completed', 'Cancelled', 'Rescheduled') NOT NULL DEFAULT 'Confirmed',
    chief_complaint TEXT NOT NULL,
    teleconsult_room_url VARCHAR(512) NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_appt_doc (doctor_id),
    INDEX idx_appt_pat (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS clinical_notes (
    id VARCHAR(64) PRIMARY KEY,
    appointment_id VARCHAR(64) NOT NULL,
    doctor_id VARCHAR(64) NOT NULL,
    patient_id VARCHAR(64) NOT NULL,
    recorded_at VARCHAR(64) NOT NULL,
    subjective_history TEXT NOT NULL,
    objective_vitals JSON NOT NULL,
    icd11_diagnosis_code VARCHAR(64) NOT NULL,
    icd11_diagnosis_label VARCHAR(255) NOT NULL,
    clinical_impression TEXT NOT NULL,
    treatment_plan TEXT NOT NULL,
    follow_up_advice VARCHAR(255) NULL,
    signed_by_doctor VARCHAR(255) NOT NULL,
    is_amended BOOLEAN NOT NULL DEFAULT FALSE,
    amendment_reason TEXT NULL,
    INDEX idx_note_pat (patient_id),
    INDEX idx_note_doc (doctor_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SECTION 4: LABORATORY PORTAL & SPECIMEN CUSTODY (Phase 5)
-- =============================================================================

CREATE TABLE IF NOT EXISTS lab_organization_profiles (
    organization_id VARCHAR(64) PRIMARY KEY,
    organization_name VARCHAR(255) NOT NULL,
    nabl_accreditation_number VARCHAR(128) NOT NULL UNIQUE,
    nabl_valid_until VARCHAR(32) NOT NULL,
    lab_director_name VARCHAR(255) NOT NULL,
    pathologist_council_reg VARCHAR(128) NOT NULL,
    status ENUM('verified', 'pending_audit', 'under_review', 'suspended') NOT NULL DEFAULT 'pending_audit',
    address TEXT NOT NULL,
    approved_disciplines JSON NOT NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS lab_catalog_tests (
    id VARCHAR(64) PRIMARY KEY,
    organization_id VARCHAR(64) NOT NULL,
    test_code VARCHAR(64) NOT NULL,
    test_name VARCHAR(255) NOT NULL,
    category ENUM('Pathology', 'Biochemistry', 'Microbiology', 'Molecular Biology', 'Radiology', 'Hematology') NOT NULL,
    specimen_type VARCHAR(128) NOT NULL,
    fasting_required BOOLEAN NOT NULL DEFAULT FALSE,
    tat_hours INT NOT NULL DEFAULT 24,
    effective_price_rupees DECIMAL(10, 2) NOT NULL,
    is_available BOOLEAN NOT NULL DEFAULT TRUE,
    nabl_scope_approved BOOLEAN NOT NULL DEFAULT TRUE,
    INDEX idx_lab_cat_test (test_code)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS specimen_tracking_records (
    tracking_id VARCHAR(64) PRIMARY KEY,
    booking_id VARCHAR(64) NOT NULL,
    barcode VARCHAR(128) NOT NULL UNIQUE,
    current_stage ENUM('Collected', 'In-Transit', 'Received at Lab', 'Processing & Analysis', 'Results Validated', 'Report Published') NOT NULL DEFAULT 'Collected',
    specimen_type VARCHAR(128) NOT NULL,
    transport_temp_celsius DECIMAL(4, 1) NOT NULL DEFAULT 4.0,
    collected_at VARCHAR(64) NOT NULL,
    chain_of_custody JSON NOT NULL,
    INDEX idx_specimen_barcode (barcode)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SECTION 5: MEDICATION MANAGEMENT & EMERGENCY SOS (Phase 6)
-- =============================================================================

CREATE TABLE IF NOT EXISTS patient_medications (
    id VARCHAR(64) PRIMARY KEY,
    patient_id VARCHAR(64) NOT NULL,
    name VARCHAR(255) NOT NULL,
    generic_name VARCHAR(255) NOT NULL,
    strength VARCHAR(64) NOT NULL,
    form ENUM('Tablet', 'Capsule', 'Syrup', 'Injection', 'Inhaler', 'Drops') NOT NULL,
    frequency VARCHAR(64) NOT NULL,
    times_of_day JSON NOT NULL,
    instructions VARCHAR(255) NOT NULL,
    start_date VARCHAR(32) NOT NULL,
    status ENUM('active', 'completed', 'discontinued') NOT NULL DEFAULT 'active',
    total_quantity_stock INT NOT NULL DEFAULT 30,
    refill_threshold_days INT NOT NULL DEFAULT 7,
    INDEX idx_med_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medication_dose_reporting_logs (
    id VARCHAR(64) PRIMARY KEY,
    medication_id VARCHAR(64) NOT NULL,
    patient_id VARCHAR(64) NOT NULL,
    scheduled_time VARCHAR(64) NOT NULL,
    reported_at VARCHAR(64) NOT NULL,
    reported_state ENUM('taken', 'skipped', 'missed', 'delayed', 'partial', 'uncertain') NOT NULL,
    patient_notes TEXT NULL,
    INDEX idx_dose_med (medication_id),
    INDEX idx_dose_pat (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS emergency_tokens (
    token_id VARCHAR(128) PRIMARY KEY,
    patient_id VARCHAR(64) NOT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    expires_at TIMESTAMP NULL,
    status ENUM('active', 'rotated', 'revoked') NOT NULL DEFAULT 'active',
    rotation_count INT NOT NULL DEFAULT 0,
    qr_payload_url VARCHAR(512) NOT NULL,
    INDEX idx_emg_token (token_id),
    INDEX idx_emg_pat (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS emergency_break_glass_sessions (
    session_id VARCHAR(64) PRIMARY KEY,
    token_id VARCHAR(128) NOT NULL,
    patient_id VARCHAR(64) NOT NULL,
    clinician_id VARCHAR(64) NOT NULL,
    clinician_name VARCHAR(255) NOT NULL,
    registration_number VARCHAR(128) NOT NULL,
    organization_name VARCHAR(255) NOT NULL,
    mfa_verified BOOLEAN NOT NULL DEFAULT TRUE,
    explicit_justification TEXT NOT NULL,
    legal_attestation_signed BOOLEAN NOT NULL DEFAULT TRUE,
    access_granted_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    access_expires_at TIMESTAMP NOT NULL,
    is_expired BOOLEAN NOT NULL DEFAULT FALSE,
    granted_scope JSON NOT NULL,
    ip_address VARCHAR(64) NOT NULL,
    INDEX idx_ebg_session (session_id),
    INDEX idx_ebg_pat (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- =============================================================================
-- SECTION 6: ADMINISTRATOR GOVERNANCE & AUDIT IMMUTABILITY (Phase 7)
-- =============================================================================

CREATE TABLE IF NOT EXISTS admin_users (
    id VARCHAR(64) PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    clearance_level VARCHAR(64) NOT NULL DEFAULT 'Level 1',
    assigned_roles JSON NOT NULL,
    mfa_enforced BOOLEAN NOT NULL DEFAULT TRUE,
    status VARCHAR(32) NOT NULL DEFAULT 'Active',
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
    checker_id VARCHAR(64) NULL,
    checker_name VARCHAR(255) NULL,
    checker_notes TEXT NULL,
    status ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    audit_token VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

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
    timestamp TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
