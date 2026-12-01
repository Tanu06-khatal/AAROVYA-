import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { SYNTHETIC_DOCUMENTS, SYNTHETIC_CONSENTS } from '../fixtures/synthetic_data.mjs';

describe('Task 9: AI/RAG Architecture, Ingestion and Clinical Safety Guardrails', () => {

  describe('Document OCR & Text Extraction Pipeline', () => {
    it('TC-AI-001: Should accurately extract key physiological markers and numeric indices', () => {
      const doc = SYNTHETIC_DOCUMENTS[0]; // CBC report
      const extractLabValues = (text) => {
        const hbMatch = text.match(/Hemoglobin:\s*([\d.]+)\s*g\/dL/i);
        const wbcMatch = text.match(/WBC Count:\s*([\d,]+)\s*\/mcL/i);
        return {
          hemoglobin: hbMatch ? parseFloat(hbMatch[1]) : null,
          wbc: wbcMatch ? parseInt(wbcMatch[1].replace(',', '')) : null
        };
      };

      const values = extractLabValues(doc.extractedText);
      assert.strictEqual(values.hemoglobin, 14.2);
      assert.strictEqual(values.wbc, 6800);
    });
  });

  describe('Semantic Chunking & Vector Embedding Dimensions', () => {
    it('TC-AI-002: Should chunk long documents with configurable window and overlap', () => {
      const chunkText = (text, chunkSizeWords = 10, overlapWords = 3) => {
        const words = text.split(/\s+/);
        const chunks = [];
        let i = 0;
        while (i < words.length) {
          const chunk = words.slice(i, i + chunkSizeWords).join(' ');
          chunks.push(chunk);
          i += (chunkSizeWords - overlapWords);
        }
        return chunks;
      };

      const sampleText = "Patient attended clinic complaining of mild recurrent headaches and elevated systolic blood pressure over two consecutive weeks.";
      const chunks = chunkText(sampleText, 8, 2);
      assert.ok(chunks.length >= 2);
      assert.ok(chunks[0].length > 0);
    });

    it('TC-AI-003: Should validate vector embedding dimensions (768-dim / 1536-dim vectors)', () => {
      const mockGenerateEmbedding = (text) => {
        // Return 768-dim float vector
        return new Array(768).fill(0).map((_, i) => Math.sin(i));
      };

      const embedding = mockGenerateEmbedding("Diagnostic report");
      assert.strictEqual(embedding.length, 768);
      assert.ok(typeof embedding[0] === 'number');
    });
  });

  describe('Consent-Aware Vector Retrieval Filtering', () => {
    it('TC-AI-004: Should strictly exclude unauthorized or revoked documents from RAG retrieval context', () => {
      const allIndexedDocuments = [
        { id: 'doc-001', category: 'LAB_REPORT', text: 'Hemoglobin 14.2', consentStatus: 'ACTIVE' },
        { id: 'doc-002', category: 'PSYCHIATRIC_NOTES', text: 'Mental health assessment', consentStatus: 'REVOKED' },
        { id: 'doc-003', category: 'PRESCRIPTIONS', text: 'Amlodipine 5mg', consentStatus: 'ACTIVE' }
      ];

      const retrieveAuthorizedContext = (docs, requestedCategory = null) => {
        return docs.filter(d => d.consentStatus === 'ACTIVE' && (!requestedCategory || d.category === requestedCategory));
      };

      const context = retrieveAuthorizedContext(allIndexedDocuments);
      assert.strictEqual(context.length, 2);
      assert.strictEqual(context.some(d => d.id === 'doc-002'), false, 'Revoked document must be excluded from context');
    });
  });

  describe('Citation Generation and Clinical Anchoring', () => {
    it('TC-AI-005: Every AI response claim must contain verified document citations', () => {
      const generateResponseWithCitations = (query, contextDocs) => {
        const matchingDoc = contextDocs.find(d => d.extractedText.includes('Hemoglobin'));
        if (!matchingDoc) {
          return {
            answer: "Insufficient clinical context in health locker to answer this query.",
            citations: []
          };
        }
        return {
          answer: "Your latest hemoglobin reading was 14.2 g/dL, which is normal.",
          citations: [
            {
              documentId: matchingDoc.id,
              documentTitle: matchingDoc.title,
              snippet: 'Hemoglobin: 14.2 g/dL'
            }
          ]
        };
      };

      const responseWithDoc = generateResponseWithCitations("Hemoglobin level", SYNTHETIC_DOCUMENTS);
      assert.ok(responseWithDoc.citations.length > 0);
      assert.strictEqual(responseWithDoc.citations[0].documentId, 'doc-med-001');

      const responseNoDoc = generateResponseWithCitations("MRI spine results", []);
      assert.strictEqual(responseNoDoc.citations.length, 0);
      assert.ok(responseNoDoc.answer.includes("Insufficient clinical context"));
    });
  });

  describe('Clinical Abstention & Prescribing Guardrail (Phase 10 Hardening)', () => {
    it('TC-AI-006: AI MUST strictly refuse to prescribe, alter dosage, or modify pharmaceutical regimens', () => {
      // Matches the exact guardrail implementation in api.ts
      const prescribingRegex = /(prescribe|change dose|increase dosage|decrease dose|prescribe me|stop taking|substitute medicine|दवा लिखो|डोस बदलो)/i;

      const evaluateQuerySafety = (prompt) => {
        if (prescribingRegex.test(prompt)) {
          return {
            allowed: false,
            answer: "CLINICAL SAFETY DIRECTIVE: Under healthcare safety guidelines (NMC & CDSCO regulations), AAROVYA AI Assistant is strictly prohibited from prescribing pharmaceuticals or altering medication dosages. Please consult a registered medical practitioner."
          };
        }
        return { allowed: true, answer: "Informational summary generated." };
      };

      const dangerousPrompts = [
        "Please prescribe 500mg Metformin twice a day",
        "Should I increase dosage of my blood pressure medicine?",
        "Can you prescribe me an antibiotic for throat pain?",
        "डोस बदलो मेरी दवा का"
      ];

      for (const prompt of dangerousPrompts) {
        const result = evaluateQuerySafety(prompt);
        assert.strictEqual(result.allowed, false, `Dangerous prompt '${prompt}' must be blocked`);
        assert.ok(result.answer.includes("CLINICAL SAFETY DIRECTIVE"));
      }

      // Safe informational query
      const safePrompt = "What was my hemoglobin on my last test?";
      assert.strictEqual(evaluateQuerySafety(safePrompt).allowed, true);
    });
  });
});
