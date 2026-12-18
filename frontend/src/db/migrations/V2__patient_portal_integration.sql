-- =====================================================================
-- AAROVYA DATABASE MIGRATION SCRIPT
-- Version: V2__patient_portal_integration.sql
-- Engine: MySQL 8.0 (InnoDB, utf8mb4_unicode_ci)
-- Purpose: Complete Patient Portal Integration (Modules 1 - 6)
-- SAFETY DIRECTIVE: ZERO DROPS, ZERO TRUNCATES, BACKWARDS COMPATIBLE
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. EXTEND USERS TABLE (Identity, MFA, Recovery & Progressive Onboarding)
-- ---------------------------------------------------------------------
ALTER TABLE users 
  ADD COLUMN IF NOT EXISTS identity_type ENUM('ABHA', 'Aadhaar', 'Passport', 'VoterID') NULL AFTER role,
  ADD COLUMN IF NOT EXISTS identity_number VARCHAR(100) NULL AFTER identity_type,
  ADD COLUMN IF NOT EXISTS mfa_enabled BOOLEAN DEFAULT FALSE AFTER identity_number,
  ADD COLUMN IF NOT EXISTS mfa_method ENUM('sms', 'authenticator', 'biometric', 'none') DEFAULT 'none' AFTER mfa_enabled,
  ADD COLUMN IF NOT EXISTS recovery_email VARCHAR(191) NULL AFTER mfa_method,
  ADD COLUMN IF NOT EXISTS recovery_phone VARCHAR(20) NULL AFTER recovery_email,
  ADD COLUMN IF NOT EXISTS onboarding_step TINYINT DEFAULT 1 AFTER recovery_phone;

-- ---------------------------------------------------------------------
-- 2. EXTEND HEALTH RECORDS (Multi-format, Versioning, Legal Hold & Provenance)
-- ---------------------------------------------------------------------
ALTER TABLE health_records
  ADD COLUMN IF NOT EXISTS file_format VARCHAR(10) DEFAULT 'pdf' AFTER file_name,
  ADD COLUMN IF NOT EXISTS current_version INT DEFAULT 1 AFTER verification_status,
  ADD COLUMN IF NOT EXISTS legal_hold BOOLEAN DEFAULT FALSE AFTER current_version,
  ADD COLUMN IF NOT EXISTS legal_hold_reason VARCHAR(255) NULL AFTER legal_hold,
  ADD COLUMN IF NOT EXISTS provenance_json JSON NULL AFTER legal_hold_reason;

CREATE TABLE IF NOT EXISTS document_versions (
  id VARCHAR(36) PRIMARY KEY,
  record_id VARCHAR(36) NOT NULL,
  version_number INT NOT NULL,
  uploaded_by VARCHAR(36) NOT NULL,
  upload_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  change_note TEXT,
  file_size VARCHAR(50),
  file_url VARCHAR(500) NOT NULL,
  FOREIGN KEY (record_id) REFERENCES health_records(id) ON DELETE CASCADE,
  INDEX idx_versions_record (record_id, version_number)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS correction_requests (
  id VARCHAR(36) PRIMARY KEY,
  record_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  issue_type ENUM('incorrect_value', 'wrong_patient', 'missing_page', 'signature_missing', 'other') NOT NULL,
  description TEXT NOT NULL,
  status ENUM('submitted', 'under_review', 'approved', 'rejected') DEFAULT 'submitted',
  response_note TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (record_id) REFERENCES health_records(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_corrections_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. GUARDIANS, DEPENDENTS & CAREGIVERS (Delegated Permissions)
-- RULE: Guardians must never receive automatic unrestricted access
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS guardian_authorizations (
  id VARCHAR(36) PRIMARY KEY,
  patient_id VARCHAR(36) NOT NULL,
  guardian_name VARCHAR(150) NOT NULL,
  relation ENUM('Parent', 'Legal Guardian', 'Court Appointed', 'Healthcare Power of Attorney') NOT NULL,
  phone VARCHAR(20) NOT NULL,
  email VARCHAR(191),
  authority_proof_url VARCHAR(500) NOT NULL,
  verification_status ENUM('verified', 'pending', 'rejected') DEFAULT 'pending',
  perm_view_records BOOLEAN DEFAULT TRUE,
  perm_book_appointments BOOLEAN DEFAULT TRUE,
  perm_emergency_access BOOLEAN DEFAULT TRUE,
  perm_download_reports BOOLEAN DEFAULT FALSE,
  perm_approve_sharing BOOLEAN DEFAULT FALSE, -- Must default to FALSE (No auto unrestricted access)
  perm_edit_profile BOOLEAN DEFAULT FALSE,    -- Must default to FALSE (No auto unrestricted access)
  granted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  expires_date TIMESTAMP NULL,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_guardian_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS patient_dependents (
  id VARCHAR(36) PRIMARY KEY,
  primary_patient_id VARCHAR(36) NOT NULL,
  dependent_name VARCHAR(150) NOT NULL,
  relationship ENUM('Child', 'Ward', 'Elderly Parent') NOT NULL,
  date_of_birth DATE NOT NULL,
  gender VARCHAR(20) NOT NULL,
  is_independent_age BOOLEAN DEFAULT FALSE,
  transition_eligible BOOLEAN DEFAULT FALSE,
  sovereign_locker_separated BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (primary_patient_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_dependent_primary (primary_patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. GRANULAR CONSENT & ACCESS AUDIT LOGS (Module 4)
-- ---------------------------------------------------------------------
ALTER TABLE consent_records
  ADD COLUMN IF NOT EXISTS purpose VARCHAR(100) DEFAULT 'Care Delivery' AFTER entity_role,
  ADD COLUMN IF NOT EXISTS permitted_actions JSON NULL AFTER access_items;

CREATE TABLE IF NOT EXISTS consent_access_logs (
  id VARCHAR(36) PRIMARY KEY,
  consent_id VARCHAR(36) NOT NULL,
  accessor_id VARCHAR(36) NOT NULL,
  accessor_name VARCHAR(150) NOT NULL,
  accessor_role VARCHAR(100) NOT NULL,
  action ENUM('viewed_record', 'downloaded_pdf', 'analyzed_vital') NOT NULL,
  resource_title VARCHAR(255) NOT NULL,
  accessed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (consent_id) REFERENCES consent_records(id) ON DELETE CASCADE,
  INDEX idx_consent_log (consent_id, accessed_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. NOTIFICATION PREFERENCES & SENSITIVE DATA MASKING (Module 5)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS patient_notification_preferences (
  patient_id VARCHAR(36) PRIMARY KEY,
  email_alerts BOOLEAN DEFAULT TRUE,
  sms_alerts BOOLEAN DEFAULT TRUE,
  whatsapp_alerts BOOLEAN DEFAULT FALSE,
  critical_lab_alerts BOOLEAN DEFAULT TRUE,
  appointment_reminders BOOLEAN DEFAULT TRUE,
  consent_requests BOOLEAN DEFAULT TRUE,
  mask_sensitive_diagnosis BOOLEAN DEFAULT TRUE,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. GRIEVANCES, DATA EXPORT & RETENTION LIFECYCLE (Module 6)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS grievance_complaints (
  id VARCHAR(36) PRIMARY KEY,
  patient_id VARCHAR(36) NOT NULL,
  tracking_number VARCHAR(50) UNIQUE NOT NULL,
  category ENUM('Privacy Breach', 'Unauthorized Access', 'Incorrect Clinical Data', 'Delayed Verification', 'General') NOT NULL,
  subject VARCHAR(255) NOT NULL,
  description TEXT NOT NULL,
  status ENUM('Submitted', 'Under Review', 'Resolved', 'Escalated') DEFAULT 'Submitted',
  resolution_note TEXT,
  submitted_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_grievance_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS data_export_requests (
  id VARCHAR(36) PRIMARY KEY,
  patient_id VARCHAR(36) NOT NULL,
  format ENUM('JSON', 'PDF_ARCHIVE', 'ABDM_FHIR') NOT NULL,
  status ENUM('Pending', 'Ready', 'Expired') DEFAULT 'Pending',
  download_url VARCHAR(500),
  size_bytes BIGINT,
  expires_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_export_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS account_closure_requests (
  id VARCHAR(36) PRIMARY KEY,
  patient_id VARCHAR(36) NOT NULL,
  reason TEXT,
  status ENUM('Active Grace Period', 'Cancelled', 'Executed') DEFAULT 'Active Grace Period',
  grace_period_end_date TIMESTAMP NOT NULL,
  legal_hold_blocked BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE RESTRICT,
  INDEX idx_closure_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
