-- =====================================================================
-- AAROVYA DATABASE MIGRATION SCRIPT
-- Version: V5__laboratory_portal_integration.sql
-- Engine: MySQL 8.0 (InnoDB, utf8mb4_unicode_ci)
-- Purpose: Complete Laboratory Portal Integration (Modules 1 - 8)
-- SAFETY DIRECTIVE: ZERO DROPS, ZERO TRUNCATES, STRICT MYSQL ONLY
-- Zero PostgreSQL dependencies. Preserves existing tables and records.
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. LABORATORY ORGANIZATION VERIFICATION & SCOPE (Module 1)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laboratory_organizations (
  id VARCHAR(36) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  nabl_accreditation_number VARCHAR(100) NOT NULL,
  nabl_scope_validity VARCHAR(150) NOT NULL,
  verification_status ENUM('verified', 'pending', 'under_review', 'rejected') DEFAULT 'pending',
  verification_remarks TEXT,
  approved_service_scope JSON,
  address VARCHAR(255),
  city VARCHAR(100),
  pin_code VARCHAR(20),
  state VARCHAR(100),
  phone VARCHAR(50),
  emergency_hotline VARCHAR(100),
  chief_pathologist_name VARCHAR(150),
  chief_pathologist_reg_no VARCHAR(100),
  active_analyzers_count INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_lab_nabl (nabl_accreditation_number),
  INDEX idx_lab_ver_status (verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS laboratory_evidence_documents (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  name VARCHAR(255) NOT NULL,
  document_type ENUM(
    'NABL Certificate',
    'ICMR Registration',
    'ISO 15189',
    'Bio-Medical Waste Authorization',
    'Director Medical Registration'
  ) NOT NULL,
  file_url VARCHAR(500) NOT NULL,
  verification_status ENUM('verified', 'pending', 'under_review', 'rejected') DEFAULT 'pending',
  remarks TEXT,
  uploaded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_lab_doc (organization_id, verification_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. TEST CATALOG & BUNDLED PACKAGES (Module 2)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laboratory_catalog_tests (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  test_code VARCHAR(50) NOT NULL,
  test_name VARCHAR(255) NOT NULL,
  category ENUM(
    'Hematology',
    'Biochemistry',
    'Microbiology',
    'Molecular Diagnostics',
    'Immunology',
    'Histopathology'
  ) NOT NULL,
  specimen_type VARCHAR(100) NOT NULL,
  turnaround_time_hours INT NOT NULL,
  fasting_required BOOLEAN DEFAULT FALSE,
  eligibility_prep_instructions TEXT,
  standard_price DECIMAL(10,2) NOT NULL,
  scheme_price DECIMAL(10,2) NULL,
  is_available BOOLEAN DEFAULT TRUE,
  version INT DEFAULT 1,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uq_lab_test_code (organization_id, test_code),
  INDEX idx_cat_avail (category, is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS laboratory_test_packages (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  package_name VARCHAR(255) NOT NULL,
  description TEXT,
  included_test_ids JSON NOT NULL,
  standard_price DECIMAL(10,2) NOT NULL,
  discounted_price DECIMAL(10,2) NOT NULL,
  is_available BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_pkg_avail (organization_id, is_available)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. BOOKING QUEUE & REQUISITIONS (Module 3)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laboratory_bookings (
  id VARCHAR(36) PRIMARY KEY,
  requisition_id VARCHAR(100) NOT NULL,
  organization_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  patient_name VARCHAR(150) NOT NULL,
  patient_abha_masked VARCHAR(50) NOT NULL,
  age INT NOT NULL,
  gender VARCHAR(20) NOT NULL,
  patient_phone VARCHAR(50) NOT NULL,
  referring_doctor VARCHAR(150) NOT NULL,
  test_ids JSON NOT NULL,
  scheduled_date DATE NOT NULL,
  time_slot VARCHAR(50) NOT NULL,
  booking_type ENUM('in_lab', 'home_collection') DEFAULT 'in_lab',
  payment_status ENUM('paid', 'pending_at_counter', 'scheme_preauthorized') DEFAULT 'paid',
  booking_status ENUM('booked', 'specimen_collected', 'processing', 'completed', 'rescheduled', 'cancelled') DEFAULT 'booked',
  cancellation_reason TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_lb_patient (patient_id),
  INDEX idx_lb_date (scheduled_date, booking_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 4. SPECIMEN TRACKING & ATTRIBUTABLE TIMELINE (Module 4)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laboratory_specimens (
  id VARCHAR(36) PRIMARY KEY,
  booking_id VARCHAR(36) NOT NULL,
  barcode_id VARCHAR(100) NOT NULL,
  patient_name VARCHAR(150) NOT NULL,
  current_stage ENUM(
    'collection',
    'labeling',
    'transfer',
    'acceptance',
    'rejection',
    'recollection'
  ) DEFAULT 'collection',
  rejection_reason TEXT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_spec_barcode (barcode_id),
  INDEX idx_spec_booking (booking_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS laboratory_specimen_events (
  id VARCHAR(36) PRIMARY KEY,
  specimen_id VARCHAR(36) NOT NULL,
  stage ENUM(
    'collection',
    'labeling',
    'transfer',
    'acceptance',
    'rejection',
    'recollection'
  ) NOT NULL,
  responsible_staff_name VARCHAR(150) NOT NULL,
  staff_role VARCHAR(100) NOT NULL,
  temperature_celsius DECIMAL(4,1) NULL,
  tube_type VARCHAR(100) NOT NULL,
  notes TEXT NULL,
  timestamp TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_evt_specimen (specimen_id, timestamp)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 5 & 6. RESULT VALIDATION, AMENDMENTS & LOCKER PUBLICATION (Modules 5 & 6)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laboratory_investigation_reports (
  id VARCHAR(36) PRIMARY KEY,
  booking_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  test_name VARCHAR(255) NOT NULL,
  category VARCHAR(100) NOT NULL,
  status ENUM(
    'sample_accessioned',
    'testing_in_progress',
    'preliminary_result',
    'validated',
    'published',
    'amended'
  ) DEFAULT 'sample_accessioned',
  version INT DEFAULT 1,
  technician_name VARCHAR(150) NOT NULL,
  validated_by_pathologist_name VARCHAR(150) NULL,
  validated_by_pathologist_reg_no VARCHAR(100) NULL,
  validated_at TIMESTAMP NULL,
  published_at TIMESTAMP NULL,
  amended_at TIMESTAMP NULL,
  amendment_reason TEXT NULL,
  digital_signature VARCHAR(255) NOT NULL,
  critical_alert_raised BOOLEAN DEFAULT FALSE,
  patient_locker_sync_status ENUM('synced', 'pending') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_lir_patient (patient_id),
  INDEX idx_lir_booking (booking_id),
  INDEX idx_lir_status (status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS laboratory_report_parameters (
  id VARCHAR(36) PRIMARY KEY,
  report_id VARCHAR(36) NOT NULL,
  parameter_name VARCHAR(150) NOT NULL,
  observed_value VARCHAR(100) NOT NULL,
  unit VARCHAR(50) NOT NULL,
  reference_interval VARCHAR(100) NOT NULL,
  flag ENUM('normal', 'low', 'high', 'critical') DEFAULT 'normal',
  is_panic_value BOOLEAN DEFAULT FALSE,
  INDEX idx_param_rep (report_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 7. CRITICAL RESULT HANDLING (Module 7)
-- Rule: Qualified human acknowledgment mandatory. AI cannot auto-escalate.
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laboratory_critical_escalations (
  id VARCHAR(36) PRIMARY KEY,
  report_id VARCHAR(36) NOT NULL,
  patient_name VARCHAR(150) NOT NULL,
  referring_doctor VARCHAR(150) NOT NULL,
  referring_doctor_phone VARCHAR(50) NOT NULL,
  critical_parameter VARCHAR(150) NOT NULL,
  observed_value VARCHAR(100) NOT NULL,
  escalation_status ENUM('escalated_pending_human_call', 'clinician_acknowledged') DEFAULT 'escalated_pending_human_call',
  acknowledged_by_clinician_name VARCHAR(150) NULL,
  clinician_phone_contacted VARCHAR(50) NULL,
  read_back_confirmed_at TIMESTAMP NULL,
  staff_notes TEXT NULL,
  qualified_human_staff_name VARCHAR(150) NULL,
  identified_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_crit_report (report_id),
  INDEX idx_crit_status (escalation_status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 8. OPERATIONS & SERVICE ISSUES (Module 8)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS laboratory_service_issues (
  id VARCHAR(36) PRIMARY KEY,
  organization_id VARCHAR(36) NOT NULL,
  issue_type ENUM(
    'Analyzer Maintenance',
    'Reagent Stockout',
    'Cold-Chain Alert',
    'TAT Breach Warning'
  ) NOT NULL,
  affected_department VARCHAR(100) NOT NULL,
  severity ENUM('low', 'medium', 'high', 'critical') DEFAULT 'medium',
  description TEXT NOT NULL,
  status ENUM('active', 'investigating', 'resolved') DEFAULT 'active',
  reported_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  resolved_at TIMESTAMP NULL,
  INDEX idx_iss_org (organization_id, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
