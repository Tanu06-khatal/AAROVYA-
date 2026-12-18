-- =====================================================================
-- AAROVYA DATABASE MIGRATION SCRIPT
-- Version: V3__ai_rag_integration.sql
-- Engine: MySQL 8.0 (InnoDB, utf8mb4_unicode_ci)
-- Purpose: Consent-Aware AI Assistant & Neural RAG Ingestion Pipeline
-- SAFETY DIRECTIVE: ZERO DROPS, ZERO TRUNCATES, STRICT MYSQL ONLY
-- NO POSTGRESQL / NO PGVECTOR DEPENDENCY (Vectors stored as native JSON)
-- =====================================================================

-- ---------------------------------------------------------------------
-- 1. DOCUMENT INGESTION & PROCESSING STATES (Tasks 1 & 5)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS rag_ingestion_jobs (
  id VARCHAR(36) PRIMARY KEY,
  record_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  document_classification VARCHAR(100) NOT NULL,
  processing_state ENUM(
    'Queued',
    'Processing',
    'Ready',
    'Needs review',
    'Insufficient evidence',
    'Restricted',
    'Failed',
    'Corrected',
    'Superseded'
  ) DEFAULT 'Queued',
  ocr_confidence DECIMAL(5,2) DEFAULT 0.00,
  chunks_count INT DEFAULT 0,
  tokens_count INT DEFAULT 0,
  error_message TEXT,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  FOREIGN KEY (record_id) REFERENCES health_records(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ingestion_patient_state (patient_id, processing_state),
  INDEX idx_ingestion_record (record_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 2. SEMANTIC CHUNKS & EMBEDDINGS STORE (Task 2)
-- Vectors stored strictly in MySQL JSON format without external DB dependencies
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS document_chunks (
  id VARCHAR(36) PRIMARY KEY,
  job_id VARCHAR(36) NOT NULL,
  record_id VARCHAR(36) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  chunk_index INT NOT NULL,
  section_name VARCHAR(150),
  page_number INT DEFAULT 1,
  chunk_text TEXT NOT NULL,
  embedding_vector JSON NOT NULL, -- 1536-dimensional or 768-dimensional normalized float array
  tokens_count INT DEFAULT 0,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (job_id) REFERENCES rag_ingestion_jobs(id) ON DELETE CASCADE,
  FOREIGN KEY (record_id) REFERENCES health_records(id) ON DELETE CASCADE,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_chunk_record (record_id, chunk_index),
  INDEX idx_chunk_patient (patient_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ---------------------------------------------------------------------
-- 3. CONSENT-AWARE AI QUERY AUDIT LOGS (Tasks 3 & 7)
-- Tamper-evident audit logging of all RAG invocations and consent evaluations
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS ai_query_audit_logs (
  id VARCHAR(36) PRIMARY KEY,
  user_id VARCHAR(36) NOT NULL,
  user_role VARCHAR(50) NOT NULL,
  patient_id VARCHAR(36) NOT NULL,
  query_text TEXT NOT NULL,
  language_code VARCHAR(10) DEFAULT 'en',
  consent_verified BOOLEAN DEFAULT TRUE,
  active_consent_id VARCHAR(36),
  retrieved_record_ids JSON NOT NULL,
  unauthorized_filtered_count INT DEFAULT 0,
  response_tokens INT DEFAULT 0,
  uncertainty_score DECIMAL(4,3) DEFAULT 0.050,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (patient_id) REFERENCES users(id) ON DELETE CASCADE,
  INDEX idx_ai_audit_patient (patient_id, created_at),
  INDEX idx_ai_audit_user (user_id, created_at)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
