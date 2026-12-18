-- =====================================================================
-- AAROVYA DATABASE MIGRATION SCRIPT
-- Version: V4__doctor_portal_integration.sql
-- Engine: MySQL 8.0 (InnoDB, utf8mb4_unicode_ci)
-- Purpose: Complete Doctor Portal Integration (Modules 1 - 8)
-- SAFETY DIRECTIVE: ZERO DROPS, ZERO TRUNCATES, STRICT MYSQL ONLY
-- Zero PostgreSQL dependencies. Preserves existing tables and records.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. DOCTOR VERIFICATION & PROFESSIONAL SCOPE (Module 1)
-- Rule: Unverified doctors must never be marked as verified
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_verifications (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  registration_number VARCHAR(100) NOT NULL,
  state_medical_council VARCHAR(150) NOT NULL,
  verification_status ENUM('verified', 'pending', 'under_review', 'rejected') DEFAULT 'pending',
  verification_remarks TEXT,
  service_location VARCHAR(255),
  hospital_affiliations JSON,
  specialties JSON,
  qualifications JSON,
  mfa_enforced BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_doctor_reg (registration_number, state_medical_council),
  INDEX idx_doc_ver_status (verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doctor_credential_documents (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  document_type ENUM(
    'Medical Council Registration',
    'Postgraduate Degree',
    'Fellowship Certificate',
    'Government ID'
  ) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  verification_status ENUM('verified', 'pending', 'under_review', 'rejected') DEFAULT 'pending',
  remarks TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_cred_doc (doctor_id, verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doctor_correction_requests (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  field VARCHAR(150) NOT NULL,
  issue_description TEXT NOT NULL,
  status ENUM('open', 'addressed') DEFAULT 'open',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  INDEX idx_corr_doc (doctor_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. DOCTOR AVAILABILITY & SCHEDULE EXCEPTIONS (Module 2)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_availability_slots (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  day_of_week ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
  start_time TIME NOT NULL,
  end_time TIME NOT NULL,
  slot_duration_minutes INT DEFAULT 30,
  consultation_mode ENUM('in_person', 'async_telemedicine', 'both') DEFAULT 'in_person',
  is_active BOOLEAN DEFAULT TRUE,
  INDEX idx_avail_doc_day (doctor_id, day_of_week, is_active)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS doctor_schedule_exceptions (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  exception_date DATE NOT NULL,
  reason VARCHAR(255) NOT NULL,
  is_available BOOLEAN DEFAULT FALSE,
  override_start_time TIME NULL,
  override_end_time TIME NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_exc_doc_date (doctor_id, exception_date)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. APPOINTMENTS & SLOT COLLISION GUARDRAILS (Module 3)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_appointments (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  consent_id VARCHAR(36) NOT NULL,
  appointment_date DATE NOT NULL,
  time_slot VARCHAR(50) NOT NULL,
  mode ENUM('in_person', 'async_telemedicine') DEFAULT 'in_person',
  status ENUM('scheduled', 'in_waiting', 'in_consultation', 'completed', 'cancelled', 'rescheduled') DEFAULT 'scheduled',
  chief_complaint TEXT,
  follow_up_status ENUM('none', 'pending', 'completed') DEFAULT 'none',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_doc_slot_collision (doctor_id, appointment_date, time_slot),
  INDEX idx_apt_doc_date (doctor_id, appointment_date),
  INDEX idx_apt_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. ASYNCHRONOUS CONSULTATIONS & MESSAGING (Module 5)
-- Directive: Strictly NO live audio/video. Store-and-forward intake.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS async_consultations (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  consent_id VARCHAR(36) NOT NULL,
  chief_complaint VARCHAR(255) NOT NULL,
  intake_history TEXT NOT NULL,
  vitals_json JSON NULL,
  status ENUM('intake_submitted', 'under_clinical_review', 'awaiting_patient_reply', 'completed') DEFAULT 'intake_submitted',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_async_doc_status (doctor_id, status),
  INDEX idx_async_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS async_consultation_messages (
  id VARCHAR(36) PRIMARY KEY,
  consultation_id VARCHAR(36) NOT NULL,
  sender ENUM('doctor', 'patient') NOT NULL,
  message_text TEXT NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_async_msg_con (consultation_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5. CLINICAL NOTES (SOAP) WITH PROVENANCE (Module 6)
-- Rule: AI must NOT finalize clinical decisions. Clinician signs.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS clinical_notes (
  id VARCHAR(36) PRIMARY KEY,
  consultation_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  doctor_id VARCHAR(36) NOT NULL,
  version INT DEFAULT 1,
  status ENUM('draft', 'finalized', 'amended') DEFAULT 'draft',
  subjective TEXT NOT NULL,
  objective TEXT NOT NULL,
  assessment TEXT NOT NULL,
  plan TEXT NOT NULL,
  digital_signature VARCHAR(255) NOT NULL,
  amendment_reason TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  finalized_at TIMESTAMP NULL,
  amended_at TIMESTAMP NULL,
  INDEX idx_cn_patient (patient_id),
  INDEX idx_cn_doc (doctor_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 6. DIAGNOSTIC INVESTIGATION ORDERS & REFERRALS (Module 6)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS diagnostic_investigation_orders (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  test_name VARCHAR(200) NOT NULL,
  category ENUM('Hematology', 'Biochemistry', 'Radiology', 'Microbiology', 'Cardiology') NOT NULL,
  clinical_rationale TEXT,
  urgency ENUM('routine', 'urgent', 'stat') DEFAULT 'routine',
  fasting_required BOOLEAN DEFAULT FALSE,
  status ENUM('ordered', 'sample_collected', 'analyzed', 'completed') DEFAULT 'ordered',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_diag_patient (patient_id),
  INDEX idx_diag_doc_status (doctor_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS clinical_referrals (
  id VARCHAR(36) PRIMARY KEY,
  referring_doctor_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  target_specialty VARCHAR(150) NOT NULL,
  target_hospital_or_doctor VARCHAR(200) NOT NULL,
  clinical_summary TEXT NOT NULL,
  urgency ENUM('routine', 'priority', 'emergency') DEFAULT 'routine',
  status ENUM('issued', 'acknowledged', 'completed') DEFAULT 'issued',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_ref_doc (referring_doctor_id),
  INDEX idx_ref_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 7. AI CLINICAL REVIEWS & PROVENANCE TRAIL (Module 7)
-- Retains source citations, confidence scores, and clinician corrections
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_clinical_reviews (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  summary_generated TEXT NOT NULL,
  findings_json JSON NOT NULL,
  provenance_trail_json JSON NOT NULL,
  clinician_reviewed BOOLEAN DEFAULT FALSE,
  reviewed_at TIMESTAMP NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_aicr_doc_patient (doctor_id, patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 8. CLINICIAN ACCESS SECURITY AUDIT LOGS (Module 8)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS doctor_security_audit_events (
  id VARCHAR(36) PRIMARY KEY,
  doctor_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  consent_id VARCHAR(36) NOT NULL,
  action ENUM('viewed_record', 'downloaded_pdf', 'ordered_test', 'issued_prescription', 'signed_note', 'session_login') NOT NULL,
  resource_identifier VARCHAR(255) NOT NULL,
  ip_address VARCHAR(45) NOT NULL,
  user_agent VARCHAR(255),
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_dsec_audit (doctor_id, timestamp),
  INDEX idx_dsec_patient (patient_id, timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
