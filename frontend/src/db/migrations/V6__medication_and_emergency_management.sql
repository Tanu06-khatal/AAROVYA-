-- =====================================================================
-- AAROVYA DATABASE MIGRATION SCRIPT
-- Version: V6__medication_and_emergency_management.sql
-- Engine: MySQL 8.0 (InnoDB, utf8mb4_unicode_ci)
-- Purpose: Medication & Emergency Management Integration (Modules 1 - 4)
-- SAFETY DIRECTIVE: ZERO DROPS, ZERO TRUNCATES, STRICT MYSQL ONLY
-- Zero PostgreSQL dependencies. Preserves existing tables and records.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. PATIENT MEDICATIONS & SUPPLY PLANNING (Module 1)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patient_medications (
  id VARCHAR(36) PRIMARY KEY,
  patient_id VARCHAR(36) NOT NULL,
  name VARCHAR(150) NOT NULL,
  generic_name VARCHAR(150) NOT NULL,
  strength VARCHAR(50) NOT NULL,
  form ENUM('tablet', 'capsule', 'syrup', 'injection', 'inhaler', 'drops') DEFAULT 'tablet',
  status ENUM('active', 'completed', 'discontinued') DEFAULT 'active',
  prescribing_doctor VARCHAR(150) NOT NULL,
  prescribing_hospital VARCHAR(200) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NULL,
  total_pill_stock INT DEFAULT 30,
  pills_remaining DECIMAL(5,1) DEFAULT 30.0,
  refill_threshold INT DEFAULT 7,
  refill_alert_active BOOLEAN DEFAULT FALSE,
  reminder_preferences JSON NULL,
  educational_info JSON NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_pmed_patient (patient_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS patient_medication_schedules (
  id VARCHAR(36) PRIMARY KEY,
  medication_id VARCHAR(36) NOT NULL,
  slot_name ENUM('Morning', 'Afternoon', 'Evening', 'Night', 'Custom') NOT NULL,
  scheduled_time TIME NOT NULL,
  meal_relation ENUM('before_meal', 'after_meal', 'with_meal', 'empty_stomach') DEFAULT 'after_meal',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pmed_sch (medication_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. EXPLICIT PATIENT-REPORTED DOSE LOGS (Module 1)
-- Rule: Never automatically classify missing reports as missed doses
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS medication_dose_reporting_logs (
  id VARCHAR(36) PRIMARY KEY,
  medication_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  scheduled_time VARCHAR(50) NOT NULL,
  reported_time TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  dose_state ENUM(
    'taken',
    'skipped',
    'missed',
    'delayed',
    'partial',
    'uncertain'
  ) NOT NULL,
  patient_reason TEXT NULL,
  dose_quantity_taken VARCHAR(50) NULL,
  INDEX idx_dose_med (medication_id, reported_time),
  INDEX idx_dose_patient (patient_id, reported_time)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS medication_concerns (
  id VARCHAR(36) PRIMARY KEY,
  medication_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  severity ENUM('mild', 'moderate', 'severe') DEFAULT 'mild',
  symptom_description TEXT NOT NULL,
  clinician_notified BOOLEAN DEFAULT TRUE,
  reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_med_concern (medication_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. OPAQUE EMERGENCY TOKENS & ROTATION (Module 2)
-- Rule: Never put sensitive medical information or predictable IDs in QR
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS emergency_tokens (
  token_id VARCHAR(100) PRIMARY KEY,
  patient_id VARCHAR(36) NOT NULL,
  status ENUM('active', 'rotated', 'revoked') DEFAULT 'active',
  rotation_count INT DEFAULT 1,
  qr_payload_url VARCHAR(500) NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_at TIMESTAMP NULL,
  INDEX idx_emg_token_pat (patient_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS emergency_disclosure_preferences (
  patient_id VARCHAR(36) PRIMARY KEY,
  show_blood_group BOOLEAN DEFAULT TRUE,
  show_allergies BOOLEAN DEFAULT TRUE,
  show_chronic_conditions BOOLEAN DEFAULT TRUE,
  show_current_medications BOOLEAN DEFAULT TRUE,
  show_emergency_contacts BOOLEAN DEFAULT TRUE,
  show_organ_donor BOOLEAN DEFAULT TRUE,
  show_advance_directives BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. EMERGENCY BREAK-GLASS ACCESS PROTOCOL (Module 3)
-- Rule: Requires verified professional, MFA, explicit justification,
-- legal attestation, minimum-necessary disclosure, and limited read-only
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS emergency_break_glass_sessions (
  session_id VARCHAR(36) PRIMARY KEY,
  token_id VARCHAR(100) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  clinician_id VARCHAR(36) NOT NULL,
  clinician_name VARCHAR(150) NOT NULL,
  clinician_role ENUM('ER Physician', 'Paramedic', 'Trauma Surgeon', 'Intensivist') NOT NULL,
  registration_number VARCHAR(100) NOT NULL,
  organization_name VARCHAR(200) NOT NULL,
  mfa_verified BOOLEAN DEFAULT TRUE,
  explicit_justification TEXT NOT NULL,
  legal_attestation_signed BOOLEAN DEFAULT TRUE,
  access_granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  access_expires_at TIMESTAMP NOT NULL,
  is_expired BOOLEAN DEFAULT FALSE,
  granted_scope JSON NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  INDEX idx_ebg_pat (patient_id, access_granted_at),
  INDEX idx_ebg_token (token_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. EMERGENCY ACCESS AUDIT TRAIL (Module 4)
-- Visible to patients: who, when, why, what scope, when expired
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS emergency_access_audit_records (
  id VARCHAR(36) PRIMARY KEY,
  session_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  clinician_name VARCHAR(150) NOT NULL,
  clinician_role VARCHAR(100) NOT NULL,
  organization VARCHAR(200) NOT NULL,
  justification TEXT NOT NULL,
  scope_granted JSON NOT NULL,
  session_duration_minutes INT DEFAULT 15,
  access_granted_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  access_expired_at TIMESTAMP NOT NULL,
  status ENUM('granted', 'expired', 'revoked') DEFAULT 'granted',
  INDEX idx_eaudit_pat (patient_id, access_granted_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
