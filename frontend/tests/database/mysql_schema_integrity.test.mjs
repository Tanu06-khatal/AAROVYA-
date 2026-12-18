import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

describe('Task 5: MySQL Database Schema Integrity and Non-Destructive Testing', () => {

  const migrationsDir = path.resolve(__dirname, '../../src/db/migrations');
  const masterSchemaPath = path.join(migrationsDir, 'V1_to_V7_unified_master_schema.sql');

  const getCleanSql = (filePath) => {
    const raw = fs.readFileSync(filePath, 'utf8');
    // Strip single-line and multi-line comments
    return raw.replace(/--.*$/gm, '').replace(/\/\*[\s\S]*?\*\//g, '');
  };

  it('TC-DB-001: Schema files and unified master schema must exist and be accessible', () => {
    assert.ok(fs.existsSync(masterSchemaPath), `Master schema file must exist at ${masterSchemaPath}`);
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql'));
    assert.ok(files.length >= 7, `Expected at least 7 migration files (V2..V7 + master), found ${files.length}`);
  });

  it('TC-DB-002: Strict Non-Destructive Guarantee — ZERO DROP/TRUNCATE statements across all migrations', () => {
    const files = fs.readdirSync(migrationsDir).filter(f => f.endsWith('.sql'));
    const dropTableRegex = /\bDROP\s+TABLE\b/i;
    const dropDbRegex = /\bDROP\s+DATABASE\b/i;
    const truncateRegex = /\bTRUNCATE\s+TABLE\b/i;

    for (const file of files) {
      const cleanContent = getCleanSql(path.join(migrationsDir, file));
      assert.strictEqual(dropTableRegex.test(cleanContent), false, `${file} must NOT contain DROP TABLE`);
      assert.strictEqual(dropDbRegex.test(cleanContent), false, `${file} must NOT contain DROP DATABASE`);
      assert.strictEqual(truncateRegex.test(cleanContent), false, `${file} must NOT contain TRUNCATE TABLE`);
    }
  });

  it('TC-DB-003: Engine & Collation Standards — 100% InnoDB and utf8mb4 encoding', () => {
    const cleanContent = getCleanSql(masterSchemaPath);
    // Match each CREATE TABLE statement
    const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?([a-zA-Z0-9_]+)`?[\s\S]*?;/gi;

    let match;
    let tablesFound = 0;
    while ((match = tableRegex.exec(cleanContent)) !== null) {
      tablesFound++;
      const statement = match[0];
      const tableName = match[1];
      assert.ok(
        /ENGINE\s*=\s*InnoDB/i.test(statement),
        `Table ${tableName} must specify ENGINE=InnoDB`
      );
      assert.ok(
        /CHARSET\s*=\s*utf8mb4/i.test(statement) || /COLLATE\s*=\s*utf8mb4/i.test(statement),
        `Table ${tableName} must specify utf8mb4 charset/collation`
      );
    }
    assert.ok(tablesFound >= 20, `Expected at least 20 unified master tables, found ${tablesFound}`);
  });

  it('TC-DB-004: Primary Key Constraints on Every Table', () => {
    const cleanContent = getCleanSql(masterSchemaPath);
    const tableRegex = /CREATE\s+TABLE\s+(?:IF\s+NOT\s+EXISTS\s+)?`?([a-zA-Z0-9_]+)`?[\s\S]*?;/gi;

    let match;
    let tablesChecked = 0;
    while ((match = tableRegex.exec(cleanContent)) !== null) {
      tablesChecked++;
      const tableName = match[1];
      const statement = match[0];
      const hasPk = /PRIMARY\s+KEY/i.test(statement);
      assert.strictEqual(hasPk, true, `Table ${tableName} must have a declared PRIMARY KEY`);
    }
    assert.ok(tablesChecked >= 20, `Checked primary keys on ${tablesChecked} tables`);
  });

  it('TC-DB-005: Core Clinical Relational Integrity (Indexes on Foreign Entity Keys)', () => {
    const cleanContent = getCleanSql(masterSchemaPath);

    // Key foreign keys & parent reference indexes across clinical modules
    const expectedIndexes = [
      'idx_guardians_patient',
      'idx_dependents_guardian',
      'idx_caregiver_patient',
      'idx_ingest_patient',
      'idx_chunk_job',
      'idx_specimen_barcode'
    ];

    for (const idx of expectedIndexes) {
      assert.ok(cleanContent.includes(idx), `Expected index ${idx} must be defined in master schema`);
    }
  });

  it('TC-DB-006: Unique Constraints and Status Enums on Critical Healthcare Entities', () => {
    const cleanContent = getCleanSql(masterSchemaPath);

    // Status enums and verified states
    assert.ok(cleanContent.includes("ENUM('pending', 'verified', 'rejected')"), 'Guardian verification ENUM must be defined');
    assert.ok(cleanContent.includes("current_stage ENUM('Collected'"), 'Specimen status ENUM must be defined');
    assert.ok(cleanContent.includes("UNIQUE"), 'Master schema must define UNIQUE key constraints');
  });

  it('TC-DB-007: Timestamp Auditing Columns (created_at & updated_at)', () => {
    const cleanContent = getCleanSql(masterSchemaPath);
    const hasCreatedAt = /created_at\s+TIMESTAMP/i.test(cleanContent);
    const hasUpdatedAt = /updated_at\s+TIMESTAMP/i.test(cleanContent);

    assert.strictEqual(hasCreatedAt, true, 'Tables must maintain created_at timestamp');
    assert.strictEqual(hasUpdatedAt, true, 'Tables must maintain updated_at timestamp');
  });
});
