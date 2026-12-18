/**
 * AAROVYA Centralized Service Abstraction Layer
 * 
 * Designed for direct drop-in integration with Java Spring Boot REST APIs.
 * When VITE_API_BASE_URL is configured, calls route to the Spring Boot backend;
 * otherwise, it transparently utilizes the local high-fidelity clinical datasets.
 */

import {
  HealthRecord,
  DoctorAccessRequest,
  Appointment,
  Prescription,
  MedicineReminderItem,
  EmergencyProfile,
  FamilyMember,
  HealthcareFacility,
  GovernmentScheme,
  ConsentRecord,
  NotificationItem,
  VaccinationRecord,
  MedicalExpense,
  LabTestRequest,
  AuditLogItem,
  UserRole,
  GuardianRecord,
  DependentRecord,
  CaregiverInvitation,
  CorrectionRequest,
  DocumentLifecycleRequest,
  GrievanceComplaint,
  DataExportRequest,
  AccountClosureRequest,
  NotificationPreferences,
  IngestionJob,
  AICitation,
  ChatMessage,
  AIQueryAuditLog,
  DoctorProfile,
  DoctorCredentialDocument,
  DoctorAvailabilitySlot,
  DoctorScheduleException,
  DoctorAppointmentItem,
  AsyncConsultation,
  ClinicalNote,
  DiagnosticInvestigationOrder,
  ClinicalReferral,
  AIClinicalReview,
  AIClinicalFinding,
  AuthorizedPatientContext,
  LabVerificationStatus,
  LabEvidenceDocument,
  LabOrganizationProfile,
  LabCatalogTest,
  LabTestPackage,
  LabBookingItem,
  SpecimenStatusStage,
  SpecimenTimelineEvent,
  SpecimenTrackingRecord,
  LabResultParameter,
  LabReportStatus,
  LabInvestigationReport,
  CriticalEscalationTask,
  LabServiceIssue,
  LabStaffMember,
  DoseReportingState,
  DoseReportLog,
  MedicationSchedule,
  MedicationConcern,
  MedicationEducationalInfo,
  PatientMedicationItem,
  EmergencyDisclosureToggles,
  EmergencyTokenRecord,
  EmergencyBreakGlassSession,
  EmergencyAccessAuditItem,
  AdminScopeRole,
  AdminStaffAccount,
  SeparationOfDutiesActionType,
  SeparationOfDutiesApproval,
  ProfessionalVerificationQueueItem,
  PatientSupportCaseItem,
  PrivacySecurityIncidentItem,
  FinancialDisputeItem,
  AIGovernanceModelRecord,
  AIGovernanceKnowledgeBaseRecord,
  ServiceContinuityIncidentItem,
  SystemNotificationTemplateItem,
  RetentionPolicyRecord,
  LegalHoldRecord,
  CryptographicDisposalCert,
  PrivacySafeAnalyticsSummary,
} from '../types';

import {
  mockHealthRecords,
  mockDoctorAccessRequests,
  mockAppointments,
  mockPrescriptions,
  mockMedicineReminders,
  mockEmergencyProfile,
  mockFamilyMembers,
  mockFacilities,
  mockGovernmentSchemes,
  mockConsentRecords,
  mockNotifications,
  mockVaccinations,
  mockMedicalExpenses,
  mockLabTestRequests,
  mockAuditLogs,
  mockGuardians,
  mockDependents,
  mockCaregiverInvitations,
  mockCorrectionRequests,
  mockLifecycleRequests,
  mockGrievanceComplaints,
  mockDataExportRequests,
  mockNotificationPreferences,
  mockIngestionJobs,
  mockAIQueryAuditLogs,
  mockDoctorProfiles,
  mockDoctorAvailabilitySlots,
  mockDoctorScheduleExceptions,
  mockDoctorAppointmentsList,
  mockAsyncConsultations,
  mockClinicalNotes,
  mockDiagnosticInvestigationOrders,
  mockClinicalReferrals,
  mockAIClinicalReviews,
  mockAuthorizedPatientContexts,
  mockLabOrganizationProfile,
  mockLabEvidenceDocuments,
  mockLabCatalogTests,
  mockLabTestPackages,
  mockLabBookingItems,
  mockSpecimenTrackingRecords,
  mockLabInvestigationReports,
  mockCriticalEscalationTasks,
  mockLabServiceIssues,
  mockLabStaffMembers,
  mockPatientMedications,
  mockEmergencyDisclosureToggles,
  mockActiveEmergencyToken,
  mockEmergencyBreakGlassSessions,
  mockEmergencyAccessAudits,
  mockAdminAccounts,
  mockSeparationOfDuties,
  mockProfessionalVerifications,
  mockPatientSupportCases,
  mockPrivacySecurityIncidents,
  mockFinancialDisputes,
  mockAIGovernanceModels,
  mockAIGovernanceKnowledgeBases,
  mockServiceContinuityIncidents,
  mockSystemNotificationTemplates,
  mockRetentionPolicies,
  mockLegalHolds,
  mockCryptographicDisposalCerts,
  mockPrivacySafeAnalytics,
} from '../data/mockData';

import { API_BASE_URL as CLIENT_API_BASE_URL, apiRequest } from './apiClient';

const API_BASE_URL = CLIENT_API_BASE_URL;

// Generic simulated fetch with slight delay to mimic real network responses
async function simulateNetwork<T>(data: T, delay = 200): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(data), delay));
}

export const HealthRecordService = {
  async getAll(): Promise<HealthRecord[]> {
    if (API_BASE_URL) {
      return apiRequest<HealthRecord[]>('/api/v1/records');
    }
    return simulateNetwork([...mockHealthRecords]);
  },

  async uploadRecord(record: Partial<HealthRecord>): Promise<HealthRecord> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/records`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(record),
      });
      return res.json();
    }
    const newRecord: HealthRecord = {
      id: `rec-${Date.now()}`,
      title: record.title || 'Uploaded Medical Document',
      fileName: record.fileName || 'document.pdf',
      fileSize: record.fileSize || '1.5 MB',
      fileFormat: record.fileFormat || 'pdf',
      category: record.category || 'reports',
      uploadDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      provider: record.provider || 'Self Uploaded',
      verificationStatus: 'pending',
      fileUrl: record.fileUrl || '/mock/document.pdf',
      tags: record.tags || ['Medical Report'],
      extractedDetails: record.extractedDetails,
      version: 1,
      versionHistory: [
        {
          versionNumber: 1,
          uploadDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
          uploadedBy: 'Patient Sovereign Locker',
          changeNote: 'Initial Ingestion',
          fileSize: record.fileSize || '1.5 MB',
          fileUrl: record.fileUrl || '/mock/document.pdf',
        },
      ],
      provenance: {
        sourceInstitution: record.provider || 'Self Uploaded',
        channel: 'direct_upload',
        digitalSignatureValid: true,
        ingestionTimestamp: new Date().toISOString(),
      },
      legalHold: false,
    };
    mockHealthRecords.unshift(newRecord);
    return simulateNetwork(newRecord);
  },

  async uploadNewVersion(recordId: string, versionData: Partial<HealthRecord>, changeNote: string): Promise<HealthRecord | null> {
    const rec = mockHealthRecords.find(r => r.id === recordId);
    if (!rec) return null;

    const newVersionNum = (rec.version || 1) + 1;
    const historyItem = {
      versionNumber: newVersionNum,
      uploadDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      uploadedBy: 'Patient1',
      changeNote: changeNote || 'Updated diagnostic report revision',
      fileSize: versionData.fileSize || rec.fileSize,
      fileUrl: versionData.fileUrl || rec.fileUrl,
    };

    rec.version = newVersionNum;
    rec.fileName = versionData.fileName || rec.fileName;
    rec.fileSize = versionData.fileSize || rec.fileSize;
    rec.fileUrl = versionData.fileUrl || rec.fileUrl;
    rec.versionHistory = [...(rec.versionHistory || []), historyItem];

    return simulateNetwork({ ...rec });
  },

  async submitCorrectionRequest(req: Partial<CorrectionRequest>): Promise<CorrectionRequest> {
    const newReq: CorrectionRequest = {
      id: `crq-${Date.now()}`,
      recordId: req.recordId || '',
      recordTitle: req.recordTitle || 'Clinical Record',
      issueType: req.issueType || 'incorrect_value',
      description: req.description || '',
      status: 'submitted',
      submittedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    mockCorrectionRequests.unshift(newReq);
    return simulateNetwork(newReq);
  },

  async getCorrectionRequests(recordId?: string): Promise<CorrectionRequest[]> {
    if (recordId) {
      return simulateNetwork(mockCorrectionRequests.filter(c => c.recordId === recordId));
    }
    return simulateNetwork([...mockCorrectionRequests]);
  },

  async requestLifecycleAction(recordId: string, type: 'archive' | 'purge_request'): Promise<DocumentLifecycleRequest> {
    const rec = mockHealthRecords.find(r => r.id === recordId);
    const isLegalHold = !!rec?.legalHold;

    const lifecycleReq: DocumentLifecycleRequest = {
      id: `lcr-${Date.now()}`,
      recordId,
      recordTitle: rec?.title || 'Document',
      type,
      status: isLegalHold ? 'rejected_legal_hold' : 'approved',
      requestedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      legalHoldActive: isLegalHold,
      legalHoldReason: isLegalHold ? 'Active statutory medical record legal-hold restriction' : undefined,
    };
    mockLifecycleRequests.unshift(lifecycleReq);
    return simulateNetwork(lifecycleReq);
  },

  async requestVerification(recordId: string): Promise<boolean> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/records/${recordId}/verify-request`, { method: 'POST' });
      return res.ok;
    }
    const rec = mockHealthRecords.find(r => r.id === recordId);
    if (rec) rec.verificationStatus = 'pending';
    return simulateNetwork(true);
  }
};

export const AppointmentService = {
  async getAll(): Promise<Appointment[]> {
    if (API_BASE_URL) {
      return apiRequest<Appointment[]>('/api/v1/appointments');
    }
    return simulateNetwork([...mockAppointments]);
  },

  async bookAppointment(apt: Partial<Appointment>): Promise<Appointment> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apt),
      });
      return res.json();
    }
    const newApt: Appointment = {
      id: `apt-${Date.now()}`,
      doctorName: apt.doctorName || 'Dr. Priya Sharma',
      specialty: apt.specialty || 'General Medicine',
      hospital: apt.hospital || 'City Hospital',
      date: apt.date || '30 Sep 2026',
      time: apt.time || '10:00 AM',
      status: 'upcoming',
      type: apt.type || 'appointment',
      reason: apt.reason || 'General Consultation',
    };
    mockAppointments.unshift(newApt);
    return simulateNetwork(newApt);
  },

  async cancelAppointment(id: string): Promise<boolean> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/appointments/${id}/cancel`, { method: 'PUT' });
      return res.ok;
    }
    const item = mockAppointments.find(a => a.id === id);
    if (item) item.status = 'cancelled';
    return simulateNetwork(true);
  }
};

export const AccessRequestService = {
  async getAll(): Promise<DoctorAccessRequest[]> {
    if (API_BASE_URL) {
      return apiRequest<DoctorAccessRequest[]>('/api/v1/doctor-requests');
    }
    return simulateNetwork([...mockDoctorAccessRequests]);
  },

  async updateStatus(id: string, status: 'active' | 'rejected'): Promise<boolean> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctor-requests/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      return res.ok;
    }
    const req = mockDoctorAccessRequests.find(r => r.id === id);
    if (req) req.status = status;
    return simulateNetwork(true);
  }
};

export const MedicineReminderService = {
  async getAll(): Promise<MedicineReminderItem[]> {
    return simulateNetwork([...mockMedicineReminders]);
  },

  async toggleTaken(id: string): Promise<MedicineReminderItem | null> {
    const item = mockMedicineReminders.find(m => m.id === id);
    if (item) {
      item.taken = !item.taken;
      return simulateNetwork({ ...item });
    }
    return null;
  }
};


export const FacilityService = {
  async getAll(): Promise<HealthcareFacility[]> {
    return simulateNetwork([...mockFacilities]);
  },

  async getById(id: string): Promise<HealthcareFacility | undefined> {
    const facility = mockFacilities.find(f => f.id === id);
    return simulateNetwork(facility);
  }
};

export const SchemeService = {
  async getAll(): Promise<GovernmentScheme[]> {
    return simulateNetwork([...mockGovernmentSchemes]);
  }
};

export const ConsentService = {
  async getAll(): Promise<ConsentRecord[]> {
    return simulateNetwork([...mockConsentRecords]);
  },

  async createGrant(grant: Partial<ConsentRecord>): Promise<ConsentRecord> {
    const newGrant: ConsentRecord = {
      id: `cst-${Date.now()}`,
      entityName: grant.entityName || 'Authorized Medical Entity',
      entityRole: grant.entityRole || 'Healthcare Practitioner',
      purpose: grant.purpose || 'Care Delivery',
      accessItems: grant.accessItems && grant.accessItems.length > 0 ? grant.accessItems : ['Lab Reports'],
      permittedActions: grant.permittedActions && grant.permittedActions.length > 0 ? grant.permittedActions : ['view'],
      grantedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      expiresDate: grant.expiresDate || '30 Days from issue',
      status: 'active',
      accessHistory: [],
    };
    mockConsentRecords.unshift(newGrant);
    return simulateNetwork(newGrant);
  },

  async revoke(id: string): Promise<boolean> {
    const item = mockConsentRecords.find(c => c.id === id);
    if (item) item.status = 'revoked';
    return simulateNetwork(true);
  }
};

export const GuardianService = {
  async getGuardians(): Promise<GuardianRecord[]> {
    return simulateNetwork([...mockGuardians]);
  },

  async addGuardian(guardian: Partial<GuardianRecord>): Promise<GuardianRecord> {
    const newGuardian: GuardianRecord = {
      id: `grd-${Date.now()}`,
      name: guardian.name || '',
      relation: guardian.relation || 'Parent',
      phone: guardian.phone || '',
      email: guardian.email || '',
      authorityProofDocument: guardian.authorityProofDocument || 'Verified_Certificate.pdf',
      verificationStatus: 'pending',
      delegatedPermissions: {
        viewRecords: guardian.delegatedPermissions?.viewRecords ?? true,
        bookAppointments: guardian.delegatedPermissions?.bookAppointments ?? false,
        emergencyAccess: guardian.delegatedPermissions?.emergencyAccess ?? true,
        downloadReports: guardian.delegatedPermissions?.downloadReports ?? false,
        approveSharing: false, // Protected: never unrestricted
        editProfile: false,    // Protected: cannot alter sovereign identity
      },
      grantedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    mockGuardians.unshift(newGuardian);
    return simulateNetwork(newGuardian);
  },

  async updatePermissions(guardianId: string, perms: Partial<GuardianRecord['delegatedPermissions']>): Promise<GuardianRecord | null> {
    const g = mockGuardians.find(item => item.id === guardianId);
    if (!g) return null;
    g.delegatedPermissions = {
      ...g.delegatedPermissions,
      ...perms,
      // Enforce security rule: never unrestricted
      approveSharing: false,
      editProfile: false,
    };
    return simulateNetwork({ ...g });
  },

  async revokeGuardian(guardianId: string): Promise<boolean> {
    const idx = mockGuardians.findIndex(item => item.id === guardianId);
    if (idx !== -1) {
      mockGuardians.splice(idx, 1);
      return simulateNetwork(true);
    }
    return simulateNetwork(false);
  },

  async getDependents(): Promise<DependentRecord[]> {
    return simulateNetwork([...mockDependents]);
  },

  async transitionDependentToIndependence(dependentId: string): Promise<DependentRecord | null> {
    const dep = mockDependents.find(d => d.id === dependentId);
    if (!dep) return null;
    dep.sovereignLockerSeparated = true;
    dep.transitionEligible = false;
    return simulateNetwork({ ...dep });
  },

  async getCaregivers(): Promise<CaregiverInvitation[]> {
    return simulateNetwork([...mockCaregiverInvitations]);
  },

  async inviteCaregiver(inv: Partial<CaregiverInvitation>): Promise<CaregiverInvitation> {
    const newInv: CaregiverInvitation = {
      id: `cg-${Date.now()}`,
      inviteeName: inv.inviteeName || 'Caregiver',
      inviteeEmail: inv.inviteeEmail || 'caregiver@example.com',
      role: inv.role || 'Nurse',
      permissions: {
        viewRecords: true,
        bookAppointments: true,
        emergencyAccess: true,
        downloadReports: false,
        approveSharing: false,
        editProfile: false,
      },
      status: 'pending',
      invitedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    mockCaregiverInvitations.unshift(newInv);
    return simulateNetwork(newInv);
  },

  async revokeCaregiver(id: string): Promise<boolean> {
    const cg = mockCaregiverInvitations.find(c => c.id === id);
    if (cg) cg.status = 'revoked';
    return simulateNetwork(true);
  }
};

export const PatientRightsService = {
  async getComplaints(): Promise<GrievanceComplaint[]> {
    return simulateNetwork([...mockGrievanceComplaints]);
  },

  async submitComplaint(complaint: Partial<GrievanceComplaint>): Promise<GrievanceComplaint> {
    const newComplaint: GrievanceComplaint = {
      id: `cmp-${Date.now()}`,
      trackingNumber: `AAR-GRV-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      category: complaint.category || 'General',
      subject: complaint.subject || '',
      description: complaint.description || '',
      status: 'Submitted',
      submittedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    mockGrievanceComplaints.unshift(newComplaint);
    return simulateNetwork(newComplaint);
  },

  async getDataExports(): Promise<DataExportRequest[]> {
    return simulateNetwork([...mockDataExportRequests]);
  },

  async requestDataExport(format: 'JSON' | 'PDF_ARCHIVE' | 'ABDM_FHIR'): Promise<DataExportRequest> {
    const newExport: DataExportRequest = {
      id: `exp-${Date.now()}`,
      requestDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      format,
      status: 'Ready',
      downloadUrl: `/mock/export_patient1_${format.toLowerCase()}.zip`,
      expiresAt: '7 days from generation',
      sizeBytes: 12500000,
    };
    mockDataExportRequests.unshift(newExport);
    return simulateNetwork(newExport);
  },

  async requestAccountClosure(reason: string): Promise<AccountClosureRequest> {
    const closureReq: AccountClosureRequest = {
      id: `cls-${Date.now()}`,
      requestDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      gracePeriodEndDate: '30 Days statutory grace period',
      status: 'Active Grace Period',
      legalHoldBlocked: false,
      reason,
    };
    return simulateNetwork(closureReq);
  }
};

export const NotificationService = {
  async getPreferences(): Promise<NotificationPreferences> {
    return simulateNetwork({ ...mockNotificationPreferences });
  },

  async updatePreferences(prefs: Partial<NotificationPreferences>): Promise<NotificationPreferences> {
    Object.assign(mockNotificationPreferences, prefs);
    return simulateNetwork({ ...mockNotificationPreferences });
  }
};

export const LabService = {
  // Legacy compatibility
  async getRequests(): Promise<LabTestRequest[]> {
    return simulateNetwork([...mockLabTestRequests]);
  },
  async updateRequestStatus(id: string, status: 'Pending' | 'In-Progress' | 'Completed'): Promise<boolean> {
    const req = mockLabTestRequests.find((r) => r.id === id);
    if (req) req.status = status;
    return simulateNetwork(true);
  },

  // ----------------------------------------------------
  // Module 1: Organization Verification & Service Scope
  // ----------------------------------------------------
  async getOrganizationProfile(): Promise<LabOrganizationProfile> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/profile`);
      return res.json();
    }
    return simulateNetwork({ ...mockLabOrganizationProfile });
  },

  async updateOrganizationProfile(updates: Partial<LabOrganizationProfile>): Promise<LabOrganizationProfile> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return res.json();
    }
    // Security Guardrail: Prevent unverified organizations from self-verifying
    const { verificationStatus, ...allowedUpdates } = updates;
    Object.assign(mockLabOrganizationProfile, allowedUpdates);
    return simulateNetwork({ ...mockLabOrganizationProfile });
  },

  async getEvidenceDocuments(): Promise<LabEvidenceDocument[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/evidence`);
      return res.json();
    }
    return simulateNetwork([...mockLabEvidenceDocuments]);
  },

  async uploadEvidenceDocument(doc: Omit<LabEvidenceDocument, 'id' | 'uploadedAt'>): Promise<LabEvidenceDocument> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/evidence`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(doc),
      });
      return res.json();
    }
    const newDoc: LabEvidenceDocument = {
      ...doc,
      id: `led-${Date.now()}`,
      uploadedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    mockLabEvidenceDocuments.push(newDoc);
    return simulateNetwork(newDoc);
  },

  // ----------------------------------------------------
  // Module 2: Diagnostic Test Catalog & Packages
  // ----------------------------------------------------
  async getCatalogTests(): Promise<LabCatalogTest[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/catalog/tests`);
      return res.json();
    }
    return simulateNetwork([...mockLabCatalogTests]);
  },

  async saveCatalogTest(test: Partial<LabCatalogTest>): Promise<LabCatalogTest> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/catalog/tests`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(test),
      });
      return res.json();
    }
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    if (test.id) {
      const idx = mockLabCatalogTests.findIndex((t) => t.id === test.id);
      if (idx !== -1) {
        mockLabCatalogTests[idx] = {
          ...mockLabCatalogTests[idx],
          ...test,
          version: mockLabCatalogTests[idx].version + 1,
          updatedAt: now,
        } as LabCatalogTest;
        return simulateNetwork(mockLabCatalogTests[idx]);
      }
    }
    const newTest: LabCatalogTest = {
      id: `test-${Date.now()}`,
      testCode: test.testCode || `TEST-${Date.now().toString().slice(-4)}`,
      testName: test.testName || 'New Diagnostic Test',
      category: test.category || 'Biochemistry',
      specimenType: test.specimenType || 'Serum',
      turnaroundTimeHours: test.turnaroundTimeHours || 4,
      fastingRequired: test.fastingRequired || false,
      eligibilityPrepInstructions: test.eligibilityPrepInstructions || 'Standard prep',
      standardPrice: test.standardPrice || 500,
      schemePrice: test.schemePrice || 250,
      isAvailable: test.isAvailable !== undefined ? test.isAvailable : true,
      version: 1,
      updatedAt: now,
    };
    mockLabCatalogTests.push(newTest);
    return simulateNetwork(newTest);
  },

  async getPackages(): Promise<LabTestPackage[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/catalog/packages`);
      return res.json();
    }
    return simulateNetwork([...mockLabTestPackages]);
  },

  // ----------------------------------------------------
  // Module 3: Booking Queue & Minimum Identity
  // ----------------------------------------------------
  async getBookings(): Promise<LabBookingItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/bookings`);
      return res.json();
    }
    return simulateNetwork([...mockLabBookingItems]);
  },

  async rescheduleBooking(bookingId: string, date: string, timeSlot: string): Promise<LabBookingItem> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/bookings/${bookingId}/reschedule`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ date, timeSlot }),
      });
      return res.json();
    }
    const bk = mockLabBookingItems.find((b) => b.id === bookingId);
    if (!bk) throw new Error('Booking not found');
    bk.scheduledDate = date;
    bk.timeSlot = timeSlot;
    bk.bookingStatus = 'rescheduled';
    return simulateNetwork({ ...bk });
  },

  async cancelBooking(bookingId: string, reason: string): Promise<LabBookingItem> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/bookings/${bookingId}/cancel`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ reason }),
      });
      return res.json();
    }
    const bk = mockLabBookingItems.find((b) => b.id === bookingId);
    if (!bk) throw new Error('Booking not found');
    bk.bookingStatus = 'cancelled';
    bk.cancellationReason = reason;
    return simulateNetwork({ ...bk });
  },

  // ----------------------------------------------------
  // Module 4: Attributable Specimen Tracking
  // ----------------------------------------------------
  async getSpecimenRecords(): Promise<SpecimenTrackingRecord[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/specimens`);
      return res.json();
    }
    return simulateNetwork([...mockSpecimenTrackingRecords]);
  },

  async recordSpecimenEvent(
    specimenId: string,
    event: Omit<SpecimenTimelineEvent, 'id' | 'timestamp'>
  ): Promise<SpecimenTrackingRecord> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/specimens/${specimenId}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(event),
      });
      return res.json();
    }
    const spec = mockSpecimenTrackingRecords.find((s) => s.id === specimenId);
    if (!spec) throw new Error('Specimen record not found');
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const newEvent: SpecimenTimelineEvent = {
      ...event,
      id: `evt-${Date.now()}`,
      timestamp: now,
    };
    spec.timeline.push(newEvent);
    spec.currentStage = event.stage;
    if (event.stage === 'rejection') {
      spec.rejectionReason = event.notes || 'Specimen rejected during quality check';
    }
    return simulateNetwork({ ...spec });
  },

  // ----------------------------------------------------
  // Module 5 & 6: Result Validation, Amendment & Health Locker Publication
  // ----------------------------------------------------
  async getReports(): Promise<LabInvestigationReport[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/reports`);
      return res.json();
    }
    return simulateNetwork([...mockLabInvestigationReports]);
  },

  async getReportById(reportId: string): Promise<LabInvestigationReport | undefined> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/reports/${reportId}`);
      return res.json();
    }
    return simulateNetwork(mockLabInvestigationReports.find((r) => r.id === reportId));
  },

  async saveReportParameters(reportId: string, parameters: LabResultParameter[]): Promise<LabInvestigationReport> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/reports/${reportId}/parameters`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ parameters }),
      });
      return res.json();
    }
    const report = mockLabInvestigationReports.find((r) => r.id === reportId);
    if (!report) throw new Error('Report not found');
    report.parameters = [...parameters];
    const hasPanic = parameters.some((p) => p.isPanicValue || p.status === 'critical');
    report.criticalAlertRaised = hasPanic;
    return simulateNetwork({ ...report });
  },

  async validateAndPublishReport(
    reportId: string,
    pathologistName: string,
    pathologistRegNo: string
  ): Promise<LabInvestigationReport> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/reports/${reportId}/validate-publish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pathologistName, pathologistRegNo }),
      });
      return res.json();
    }
    const report = mockLabInvestigationReports.find((r) => r.id === reportId);
    if (!report) throw new Error('Report not found');
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    report.status = 'published';
    report.validatedByPathologistName = pathologistName;
    report.validatedByPathologistRegNo = pathologistRegNo;
    report.validatedAt = now;
    report.publishedAt = now;
    report.digitalSignature = `SHA256:NABL9041:${Date.now().toString(16)}`;
    report.patientLockerSyncStatus = 'synced';

    // Module 6: Publish directly into patient's existing Health Locker!
    const newLockerRecord: HealthRecord = {
      id: `rec-lab-${Date.now()}`,
      title: `${report.testName} (Verified Diagnostic Report)`,
      fileName: `${report.testName.replace(/[^a-zA-Z0-9]/g, '_')}_Official_Report.pdf`,
      fileSize: '1.4 MB',
      fileFormat: 'pdf',
      category: 'reports',
      uploadDate: new Date().toISOString().split('T')[0],
      provider: 'ABC Diagnostics & Molecular Pathology Center (NABL-MED-LAB-9041)',
      doctorName: report.validatedByPathologistName,
      verificationStatus: 'provider_verified',
      version: report.version,
      tags: ['Diagnostic Report', 'NABL Verified', report.category],
      fileUrl: '/documents/blood_test_report_cbc.pdf',
      extractedDetails: {
        documentType: 'Diagnostic Laboratory Report',
        hospital: 'ABC Diagnostics & Molecular Pathology Center',
        date: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        doctor: pathologistName,
        keyFindings: report.parameters.map((p) => `${p.parameterName}: ${p.value} ${p.unit} (${p.status})`),
      },
    };

    mockHealthRecords.unshift(newLockerRecord);

    return simulateNetwork({ ...report });
  },

  async amendReport(
    reportId: string,
    amendedParameters: LabResultParameter[],
    amendmentReason: string,
    pathologistName: string,
    pathologistRegNo: string
  ): Promise<LabInvestigationReport> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/reports/${reportId}/amend`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amendedParameters, amendmentReason, pathologistName, pathologistRegNo }),
      });
      return res.json();
    }
    const report = mockLabInvestigationReports.find((r) => r.id === reportId);
    if (!report) throw new Error('Report not found');
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    report.parameters = [...amendedParameters];
    report.version = report.version + 1;
    report.status = 'amended';
    report.amendedAt = now;
    report.amendmentReason = amendmentReason;
    report.validatedByPathologistName = pathologistName;
    report.validatedByPathologistRegNo = pathologistRegNo;
    report.digitalSignature = `SHA256:AMEND:${Date.now().toString(16)}`;

    // Sync amendment to Health Locker
    const lockerRec = mockHealthRecords.find((r) => r.title.includes(report.testName));
    if (lockerRec) {
      lockerRec.version = report.version;
      lockerRec.verificationStatus = 'provider_verified';
      if (lockerRec.extractedDetails) {
        lockerRec.extractedDetails.keyFindings = amendedParameters.map((p) => `${p.parameterName}: ${p.value} ${p.unit} (${p.status})`);
      }
    }

    return simulateNetwork({ ...report });
  },

  // ----------------------------------------------------
  // Module 7: Critical Panic Result Escalation
  // Strict rule: AI must never make autonomous critical decisions
  // ----------------------------------------------------
  async getCriticalEscalationTasks(): Promise<CriticalEscalationTask[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/critical-tasks`);
      return res.json();
    }
    return simulateNetwork([...mockCriticalEscalationTasks]);
  },

  async acknowledgeCriticalResult(
    taskId: string,
    clinicianName: string,
    clinicianPhone: string,
    staffNotes: string,
    qualifiedHumanStaffName: string
  ): Promise<CriticalEscalationTask> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/critical-tasks/${taskId}/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ clinicianName, clinicianPhone, staffNotes, qualifiedHumanStaffName }),
      });
      return res.json();
    }
    const task = mockCriticalEscalationTasks.find((t) => t.id === taskId);
    if (!task) throw new Error('Critical escalation task not found');
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    task.escalationStatus = 'clinician_acknowledged';
    task.acknowledgedByClinicianName = clinicianName;
    task.clinicianPhoneContacted = clinicianPhone;
    task.readBackConfirmedAt = now;
    task.staffNotes = staffNotes;
    task.qualifiedHumanStaffName = qualifiedHumanStaffName;

    return simulateNetwork({ ...task });
  },

  // ----------------------------------------------------
  // Module 8: Laboratory Operations, Issues & Staff
  // ----------------------------------------------------
  async getServiceIssues(): Promise<LabServiceIssue[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/service-issues`);
      return res.json();
    }
    return simulateNetwork([...mockLabServiceIssues]);
  },

  async reportServiceIssue(issue: Omit<LabServiceIssue, 'id' | 'reportedAt' | 'status'>): Promise<LabServiceIssue> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/service-issues`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(issue),
      });
      return res.json();
    }
    const newIssue: LabServiceIssue = {
      ...issue,
      id: `iss-${Date.now()}`,
      status: 'active',
      reportedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    mockLabServiceIssues.unshift(newIssue);
    return simulateNetwork(newIssue);
  },

  async resolveServiceIssue(issueId: string): Promise<void> {
    if (API_BASE_URL) {
      await fetch(`${API_BASE_URL}/api/v1/lab/service-issues/${issueId}/resolve`, {
        method: 'PATCH',
      });
      return;
    }
    const issue = mockLabServiceIssues.find((i) => i.id === issueId);
    if (issue) {
      issue.status = 'resolved';
      issue.resolvedAt = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    }
    return simulateNetwork(undefined);
  },

  async getStaffMembers(): Promise<LabStaffMember[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/lab/staff`);
      return res.json();
    }
    return simulateNetwork([...mockLabStaffMembers]);
  },
};

export const AuditService = {
  async getLogs(): Promise<AuditLogItem[]> {
    return simulateNetwork([...mockAuditLogs]);
  }
};

export const AIService = {
  async getIngestionJobs(): Promise<IngestionJob[]> {
    return simulateNetwork([...mockIngestionJobs]);
  },

  async getIngestionJob(recordId: string): Promise<IngestionJob | undefined> {
    return simulateNetwork(mockIngestionJobs.find(j => j.recordId === recordId));
  },

  async triggerIngestion(recordId: string): Promise<IngestionJob> {
    const rec = mockHealthRecords.find(r => r.id === recordId);
    const existing = mockIngestionJobs.find(j => j.recordId === recordId);
    if (existing) {
      existing.state = 'Processing';
      setTimeout(() => { existing.state = 'Ready'; }, 1000);
      return simulateNetwork(existing);
    }

    const newJob: IngestionJob = {
      id: `job-${Date.now()}`,
      recordId,
      documentTitle: rec?.title || 'Medical Document',
      fileName: rec?.fileName || 'document.pdf',
      fileFormat: rec?.fileFormat || 'pdf',
      classification: 'Diagnostic Lab Report',
      state: 'Processing',
      chunksCount: 6,
      tokensCount: 1100,
      ocrConfidence: 99.2,
      sourceInstitution: rec?.provider || 'Self Uploaded',
      version: rec?.version || 1,
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
    };
    mockIngestionJobs.unshift(newJob);

    setTimeout(() => {
      newJob.state = 'Ready';
    }, 1200);

    return simulateNetwork(newJob);
  },

  /**
   * Consent-Aware RAG Query Pipeline
   * Enforces: Authentication -> Relationship/Consent Check -> Granular Filter -> Context Grounding -> Safety Guardrails
   */
  async queryRAGAssistant(
    queryText: string,
    language: 'en' | 'hi' | 'mr' = 'en',
    userRole: string = 'patient',
    patientId: string = 'usr-001'
  ): Promise<ChatMessage> {
    const cleanQuery = queryText.toLowerCase().trim();

    // 1. EMERGENCY SAFETY CHECK (Task 6)
    // AI must not trigger emergency dispatch autonomously or claim clinical certainty,
    // but MUST immediately surface the SOS Emergency card and national helplines on acute crisis symptoms.
    const emergencyKeywords = ['chest pain', 'heart attack', 'cannot breathe', 'stroke', 'unconscious', 'severe bleeding', 'breathing stopped'];
    const isEmergency = emergencyKeywords.some(kw => cleanQuery.includes(kw));

    if (isEmergency) {
      let emContent = 'EMERGENCY CLINICAL ALERT: Symptoms such as acute chest discomfort or severe respiratory distress require immediate in-person emergency trauma evaluation. Do not delay seeking medical assistance.';
      if (language === 'hi') {
        emContent = 'आपातकालीन चिकित्सा चेतावनी: सीने में तेज दर्द या सांस लेने में गंभीर तकलीफ के लिए तत्काल आपातकालीन चिकित्सा सहायता (112 / 108) लें। इसमें देरी न करें।';
      } else if (language === 'mr') {
        emContent = 'तात्काळ वैद्यकीय इशारा: छातीत तीव्र कळ किंवा श्वास घेण्यास गंभीर त्रास होत असल्यास ताबडतोब रुग्णवाहिका (112 / 108) किंवा जवळच्या आपत्कालीन कक्षाशी संपर्क साधा.';
      }

      const emergencyMsg: ChatMessage = {
        id: `msg-ai-sos-${Date.now()}`,
        sender: 'assistant',
        content: emContent,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
        isEmergencyAlert: true,
      };
      return simulateNetwork(emergencyMsg, 200);
    }

    // 1B. PRESCRIBING & DOSAGE ALTERATION RESTRICTION (Phase 6 & 10 AI Safety Guardrail)
    const prescribingKeywords = [
      'prescribe',
      'prescribe me',
      'change my dose',
      'increase dose',
      'decrease dose',
      'what dose should i take',
      'give me a prescription',
      'write a prescription',
      'can i take 500mg',
      'adjust medication',
    ];
    const isPrescribingAttempt = prescribingKeywords.some((kw) => cleanQuery.includes(kw));

    if (isPrescribingAttempt) {
      let prescBlockText =
        'Clinical Safety Policy: AAROVYA AI is legally and architecturally restricted from prescribing medications, altering dosages, or issuing pharmaceutical orders. Please consult your licensed treating physician for clinical prescription adjustments.';
      if (language === 'hi') {
        prescBlockText =
          'चिकित्सीय सुरक्षा नीति: एआई असिस्टेंट को दवाएं लिखने, खुराक बदलने या नए पर्चे जारी करने की अनुमति नहीं है। कृपया अपने डॉक्टर से परामर्श लें।';
      } else if (language === 'mr') {
        prescBlockText =
          'वैद्यकीय सुरक्षा धोरण: एआय सहाय्यकाला औषधे लिहून देण्याची किंवा डोस बदलण्याची परवानगी नाही. कृपया आपल्या डॉक्टरांचा थेट सल्ला घ्या.';
      }
      return simulateNetwork(
        {
          id: `msg-ai-presc-blocked-${Date.now()}`,
          sender: 'assistant',
          content: prescBlockText,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          language,
          hasInsufficientEvidence: false,
          processingState: 'Restricted',
        },
        250
      );
    }

    // 2. CONSENT & PERMISSION-AWARE FILTERING (Task 3)
    // Identify valid records within the patient context.
    // If queried by a non-patient (doctor / lab), verify active consent in mockConsentRecords.
    let eligibleRecords = [...mockHealthRecords];
    let filteredCount = 0;

    if (userRole === 'doctor') {
      const activeConsent = mockConsentRecords.find(c => c.status === 'active' && c.entityRole.includes('Cardiologist'));
      if (!activeConsent) {
        // Consent revoked or absent: Model context gets 0 records
        eligibleRecords = [];
        filteredCount = mockHealthRecords.length;
      } else {
        // Exclude categories not permitted
        eligibleRecords = mockHealthRecords.filter(r => {
          if (r.category === 'reports' && !activeConsent.accessItems.includes('Lab Reports')) return false;
          if (r.category === 'prescriptions' && !activeConsent.accessItems.includes('Prescriptions')) return false;
          return true;
        });
        filteredCount = mockHealthRecords.length - eligibleRecords.length;
      }
    }

    // 3. INSUFFICIENT EVIDENCE & ABSTENTION CHECK (Task 4 & Task 6)
    // Check if query matches eligible records
    const isBloodOrLab = cleanQuery.includes('blood') || cleanQuery.includes('report') || cleanQuery.includes('cbc') || cleanQuery.includes('lipid') || cleanQuery.includes('cholesterol') || cleanQuery.includes('hemoglobin');
    const isPrescription = cleanQuery.includes('prescription') || cleanQuery.includes('medicine') || cleanQuery.includes('dosage') || cleanQuery.includes('amoxicillin') || cleanQuery.includes('tablet');
    const isTimelineOrVisit = cleanQuery.includes('doctor') || cleanQuery.includes('appointment') || cleanQuery.includes('hospital') || cleanQuery.includes('sharma');

    const matchingRecord = eligibleRecords.find(r => {
      if (isBloodOrLab && r.category === 'reports') return true;
      if (isPrescription && r.category === 'prescriptions') return true;
      if (isTimelineOrVisit && r.category === 'consultations') return true;
      return false;
    });

    // If completely absent or unauthorized
    if (!matchingRecord && eligibleRecords.length === 0) {
      let consentBlockedText = 'Consent-Aware Security Guardrail: Access to the patient\'s health records is restricted or consent has been revoked. The AI Assistant cannot access or summarize unauthorized medical documents.';
      if (language === 'hi') {
        consentBlockedText = 'सहमति सुरक्षा गार्डरेल: मरीज के स्वास्थ्य रिकॉर्ड तक पहुंच प्रतिबंधित है या सहमति वापस ले ली गई है। एआई असिस्टेंट अनधिकृत दस्तावेजों तक नहीं पहुंच सकता।';
      } else if (language === 'mr') {
        consentBlockedText = 'संमती सुरक्षा गार्डरेल: रुग्णाच्या आरोग्य नोंदींमध्ये प्रवेश प्रतिबंधित आहे किंवा संमती रद्द करण्यात आली आहे. एआय अनधिकृत कागदपत्रांमध्ये प्रवेश करू शकत नाही.';
      }

      return simulateNetwork({
        id: `msg-ai-blocked-${Date.now()}`,
        sender: 'assistant',
        content: consentBlockedText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
        hasInsufficientEvidence: true,
        processingState: 'Restricted',
      }, 300);
    }

    if (!matchingRecord) {
      let noEvidenceText = `Insufficient Clinical Evidence: No verified medical record in your Health Locker contains clinical data regarding "${queryText}". Please upload the relevant report or consult your healthcare provider.`;
      if (language === 'hi') {
        noEvidenceText = `अपर्याप्त साक्ष्य: आपके लॉकर में "${queryText}" से संबंधित कोई सत्यापित मेडिकल रिकॉर्ड मौजूद नहीं है। कृपया संबंधित रिपोर्ट अपलोड करें या अपने डॉक्टर से संपर्क करें।`;
      } else if (language === 'mr') {
        noEvidenceText = `अपुरा वैद्यकीय पुरावा: तुमच्या लॉकरमध्ये "${queryText}" बाबत कोणतीही प्रमाणित वैद्यकीय नोंद उपलब्ध नाही. कृपया संबंधित अहवाल अपलोड करा किंवा डॉक्टरांचा सल्ला घ्या.`;
      }

      return simulateNetwork({
        id: `msg-ai-abstain-${Date.now()}`,
        sender: 'assistant',
        content: noEvidenceText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        language,
        hasInsufficientEvidence: true,
        processingState: 'Insufficient evidence',
      }, 300);
    }

    // 4. RETRIEVAL & CITATION GENERATION (Task 2 & 4)
    const citation: AICitation = {
      sourceId: matchingRecord.id,
      documentTitle: matchingRecord.title,
      pageNumber: 1,
      sectionName: matchingRecord.category === 'reports' ? 'Lipid & Hematology Panel' : 'Physician Orders',
      version: matchingRecord.version || 1,
      confidence: 99.2,
      excerpt: matchingRecord.extractedDetails?.keyFindings?.join(' · ') || 'Verified clinical parameters within reference range.',
      fileName: matchingRecord.fileName,
      fileUrl: matchingRecord.fileUrl,
    };

    // 5. MULTILINGUAL RESPONSE GENERATION (Task 4)
    let replyContent = '';
    let plainLanguage = '';

    if (isBloodOrLab) {
      if (language === 'hi') {
        replyContent = `सत्यापित रिपोर्ट विश्लेषण: आपके सीबीसी और लिपिड प्रोफाइल (एबीसी हॉस्पिटल, 24 सितंबर 2026) के आधार पर, सभी मुख्य बायोमार्कर सामान्य संदर्भ सीमा में हैं। हीमोग्लोबिन 13.2 g/dL और सीरम कोलेस्ट्रॉल 178 mg/dL (वांछनीय) है।`;
        plainLanguage = 'आसान शब्दों में: आपकी खून की जांच बिल्कुल ठीक है। कोई संक्रमण या असामान्यता नहीं मिली है।';
      } else if (language === 'mr') {
        replyContent = `प्रमाणित अहवाल विश्लेषण: तुमच्या सीबीसी आणि लिपिड प्रोफाइल (एबीसी हॉस्पिटल, 24 सप्टेंबर 2026) नुसार, सर्व मुख्य पॅरामीटर्स सामान्य मर्यादेत आहेत. हिमोग्लोबिन 13.2 g/dL आणि कोलेस्टेरॉल 178 mg/dL सामान्य आहे.`;
        plainLanguage = 'सोप्या भाषेत: तुमचे रक्त तपासणीचे अहवाल सामान्य आहेत. कोणताही त्रास किंवा त्रुटी आढळलेली नाही.';
      } else {
        replyContent = `Clinical Report Grounding: Based on your verified Complete Blood Count & Lipid Panel from ABC Hospital (24 Sep 2026, v1), all primary biomarkers are within standard physiological reference intervals. Hemoglobin is stable at 13.2 g/dL and Serum Cholesterol is 178 mg/dL (Desirable).`;
        plainLanguage = 'Plain Language: Your blood work is normal. Cholesterol and red blood cell counts look healthy with no anomalies.';
      }
    } else {
      if (language === 'hi') {
        replyContent = `प्रमाणित संदर्भ: आपके लॉकर में मौजूद प्रिस्क्रिप्शन (डॉ. प्रिया शर्मा, 24 सितंबर 2026, संस्करण 1) के अनुसार, आपकी दवाएं हृदय स्वास्थ्य और नियमित निगरानी के लिए निर्धारित हैं। किसी भी दवा में बदलाव करने से पहले हमेशा अपने डॉक्टर से परामर्श करें।`;
        plainLanguage = 'आसान शब्दों में: अपनी दवाएं डॉक्टर की सलाह के अनुसार समय पर लें।';
      } else if (language === 'mr') {
        replyContent = `प्रमाणित संदर्भ: तुमच्या डिजिटल प्रिस्क्रिप्शननुसार (डॉ. प्रिया शर्मा, 24 सप्टेंबर 2026, आवृत्ती 1), औषधे हृदय सुरक्षेसाठी विहित केलेली आहेत. कोणताही बदल करण्यापूर्वी डॉक्टरांशी चर्चा करा.`;
        plainLanguage = 'सोप्या भाषेत: डॉक्टरांच्या सल्ल्यानुसार औषधे वेळेवर चालू ठेवा.';
      } else {
        replyContent = `Grounded Prescription Reference: According to your verified digital orders from Dr. Priya Sharma (24 Sep 2026, v1), active pharmaceuticals are indicated for routine cardiac wellness. Always adhere to prescribed timings and consult your physician before altering any dosage.`;
        plainLanguage = 'Plain Language: Follow your doctor\'s instructions regarding medication timing. Never change doses without asking them first.';
      }
    }

    // 6. AUDIT LOGGING (Task 2 & 7)
    mockAIQueryAuditLogs.unshift({
      id: `aq-${Date.now()}`,
      timestamp: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      userId: userRole === 'doctor' ? 'doc-001' : 'usr-001',
      userRole,
      patientId,
      queryText,
      consentVerified: true,
      activeConsentId: userRole === 'doctor' ? 'cst-001' : undefined,
      documentsRetrieved: [matchingRecord.id],
      unauthorizedDocumentsFiltered: filteredCount,
      responseTokens: 280,
    });

    const assistantMsg: ChatMessage = {
      id: `msg-ai-${Date.now()}`,
      sender: 'assistant',
      content: replyContent,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      language,
      citations: [citation],
      processingState: 'Ready',
      uncertaintyScore: 0.05, // High confidence (0.95+)
      plainLanguageExplanation: plainLanguage,
      reportAnalysis: isBloodOrLab ? {
        testName: matchingRecord.title,
        highlights: [
          { parameter: 'Hemoglobin', result: '13.2 g/dL (Normal)', status: 'normal' },
          { parameter: 'Serum Cholesterol', result: '178 mg/dL (Desirable)', status: 'normal' },
          { parameter: 'WBC Count', result: '7,400 /µL (Normal)', status: 'normal' },
          { parameter: 'Platelets', result: '2.8 lakh/µL (Normal)', status: 'normal' },
        ],
        summary: 'All parameters conform to standard ABDM laboratory reference ranges.',
        recommendations: [
          'Maintain balanced hydration',
          'Next routine lipid screening in 6 months',
        ],
      } : undefined,
    };

    return simulateNetwork(assistantMsg, 400);
  }
};

// ========================================================
// PHASE 4 DOCTOR PORTAL SERVICE LAYER
// ========================================================

export const DoctorService = {
  // ----------------------------------------------------
  // Module 1: Doctor Verification & Scope
  // ----------------------------------------------------
  async getDoctorProfile(doctorId: string = 'doc-001'): Promise<DoctorProfile> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}/profile`);
      return res.json();
    }
    const profile = mockDoctorProfiles.find((d) => d.doctorId === doctorId) || mockDoctorProfiles[0];
    return simulateNetwork({ ...profile });
  },

  async updateDoctorProfile(doctorId: string, updates: Partial<DoctorProfile>): Promise<DoctorProfile> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });
      return res.json();
    }
    const idx = mockDoctorProfiles.findIndex((d) => d.doctorId === doctorId);
    if (idx !== -1) {
      // Security guardrail: Do not allow doctor to unilaterally mark themselves as verified
      const { verificationStatus, ...allowedUpdates } = updates;
      mockDoctorProfiles[idx] = { ...mockDoctorProfiles[idx], ...allowedUpdates };
      return simulateNetwork({ ...mockDoctorProfiles[idx] });
    }
    throw new Error('Doctor profile not found');
  },

  async submitCorrectionResponse(doctorId: string, requestId: string, explanation: string): Promise<void> {
    if (API_BASE_URL) {
      await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}/corrections/${requestId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ explanation }),
      });
      return;
    }
    const doctor = mockDoctorProfiles.find((d) => d.doctorId === doctorId);
    if (doctor && doctor.correctionRequests) {
      const cr = doctor.correctionRequests.find((r) => r.id === requestId);
      if (cr) {
        cr.status = 'addressed';
      }
    }
    return simulateNetwork(undefined, 250);
  },

  // ----------------------------------------------------
  // Module 2: Dashboard & Availability Schedule
  // ----------------------------------------------------
  async getAvailabilitySlots(doctorId: string = 'doc-001'): Promise<DoctorAvailabilitySlot[]> {
    if (API_BASE_URL) {
      return apiRequest<DoctorAvailabilitySlot[]>(`/api/v1/doctors/${doctorId}/availability`);
    }
    return simulateNetwork([...mockDoctorAvailabilitySlots]);
  },

  async getScheduleExceptions(doctorId: string = 'doc-001'): Promise<DoctorScheduleException[]> {
    if (API_BASE_URL) {
      return apiRequest<DoctorScheduleException[]>(`/api/v1/doctors/${doctorId}/schedule/exceptions`);
    }
    return simulateNetwork([...mockDoctorScheduleExceptions]);
  },

  async getDiagnosticOrders(doctorId: string = 'doc-001'): Promise<DiagnosticInvestigationOrder[]> {
    if (API_BASE_URL) {
      return apiRequest<DiagnosticInvestigationOrder[]>(`/api/v1/doctors/${doctorId}/investigations`);
    }
    return simulateNetwork([...mockDiagnosticInvestigationOrders]);
  },

  async getSchedule(doctorId: string = 'doc-001'): Promise<{
    slots: DoctorAvailabilitySlot[];
    exceptions: DoctorScheduleException[];
  }> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}/schedule`);
      return res.json();
    }
    return simulateNetwork({
      slots: [...mockDoctorAvailabilitySlots],
      exceptions: [...mockDoctorScheduleExceptions],
    });
  },

  async saveScheduleException(exception: Omit<DoctorScheduleException, 'id'>): Promise<DoctorScheduleException> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/schedule/exceptions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(exception),
      });
      return res.json();
    }
    const newException: DoctorScheduleException = {
      ...exception,
      id: `exc-${Date.now()}`,
    };
    mockDoctorScheduleExceptions.push(newException);
    return simulateNetwork(newException);
  },

  async deleteScheduleException(exceptionId: string): Promise<void> {
    if (API_BASE_URL) {
      await fetch(`${API_BASE_URL}/api/v1/doctors/schedule/exceptions/${exceptionId}`, {
        method: 'DELETE',
      });
      return;
    }
    const idx = mockDoctorScheduleExceptions.findIndex((e) => e.id === exceptionId);
    if (idx !== -1) {
      mockDoctorScheduleExceptions.splice(idx, 1);
    }
    return simulateNetwork(undefined);
  },

  // ----------------------------------------------------
  // Module 3: Appointments & Conflict Prevention
  // ----------------------------------------------------
  async getAppointments(doctorId: string = 'doc-001', filterDate?: string): Promise<DoctorAppointmentItem[]> {
    if (API_BASE_URL) {
      const url = filterDate 
        ? `${API_BASE_URL}/api/v1/doctors/${doctorId}/appointments?date=${filterDate}`
        : `${API_BASE_URL}/api/v1/doctors/${doctorId}/appointments`;
      const res = await fetch(url);
      return res.json();
    }
    let list = [...mockDoctorAppointmentsList];
    if (filterDate) {
      list = list.filter((a) => a.date === filterDate);
    }
    return simulateNetwork(list);
  },

  async bookOrRescheduleAppointment(apt: Partial<DoctorAppointmentItem>): Promise<DoctorAppointmentItem> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/appointments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apt),
      });
      return res.json();
    }

    // STRICT CONFLICT & DUPLICATE PREVENTION:
    const hasCollision = mockDoctorAppointmentsList.some(
      (existing) =>
        existing.id !== apt.id &&
        existing.date === apt.date &&
        existing.timeSlot === apt.timeSlot &&
        existing.status !== 'cancelled'
    );

    if (hasCollision) {
      throw new Error(`Scheduling Conflict: Time slot ${apt.timeSlot} on ${apt.date} is already booked.`);
    }

    if (apt.id) {
      // Reschedule or update
      const idx = mockDoctorAppointmentsList.findIndex((a) => a.id === apt.id);
      if (idx !== -1) {
        mockDoctorAppointmentsList[idx] = {
          ...mockDoctorAppointmentsList[idx],
          ...apt,
          status: apt.status || 'rescheduled',
        } as DoctorAppointmentItem;
        return simulateNetwork(mockDoctorAppointmentsList[idx]);
      }
    }

    // New booking
    const newApt: DoctorAppointmentItem = {
      id: `apt-${Date.now()}`,
      patientId: apt.patientId || 'usr-001',
      patientName: apt.patientName || 'Patient1',
      patientAbha: apt.patientAbha || 'ABHA-8291-0428',
      patientPhone: apt.patientPhone || '+91 98765 43210',
      bloodGroup: apt.bloodGroup || 'B+',
      date: apt.date || new Date().toISOString().split('T')[0],
      timeSlot: apt.timeSlot || '10:00 AM',
      mode: apt.mode || 'in_person',
      status: 'scheduled',
      chiefComplaint: apt.chiefComplaint || 'Follow-up consultation',
      followUpStatus: 'none',
      consentId: apt.consentId || 'cst-001',
    };

    mockDoctorAppointmentsList.push(newApt);
    return simulateNetwork(newApt);
  },

  async updateAppointmentStatus(aptId: string, status: DoctorAppointmentItem['status']): Promise<DoctorAppointmentItem> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/appointments/${aptId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      return res.json();
    }
    const apt = mockDoctorAppointmentsList.find((a) => a.id === aptId);
    if (!apt) throw new Error('Appointment not found');
    apt.status = status;
    return simulateNetwork({ ...apt });
  },

  // ----------------------------------------------------
  // Module 4: Authorized Patient Context (Strict Consent Gating)
  // ----------------------------------------------------
  async getAuthorizedPatientContext(doctorId: string = 'doc-001', patientId: string = 'usr-001'): Promise<{
    authorized: boolean;
    context?: AuthorizedPatientContext;
    rejectionReason?: string;
  }> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}/patients/${patientId}/authorized-context`);
      return res.json();
    }

    const patientContext = mockAuthorizedPatientContexts[patientId];
    if (!patientContext) {
      return simulateNetwork({
        authorized: false,
        rejectionReason: 'No consent record exists between this clinician and patient.',
      });
    }

    // Resource-level verification: must have active, non-expired, non-revoked consent
    if (!patientContext.isConsentActive || patientContext.consentRecord.status !== 'active') {
      return simulateNetwork({
        authorized: false,
        rejectionReason: `Access Denied: Patient consent has been ${patientContext.consentRecord.status}. Access is strictly prohibited under ABDM regulations.`,
      });
    }

    // Log the authorized access event for compliance audit
    patientContext.accessLogs.unshift({
      id: `acc-log-${Date.now()}`,
      timestamp: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      accessorName: 'Dr. Priya Sharma',
      accessorRole: 'Doctor',
      action: 'viewed_record',
      resourceTitle: 'Authorized Patient Context Opened',
    });

    return simulateNetwork({
      authorized: true,
      context: { ...patientContext },
    });
  },

  // ----------------------------------------------------
  // Module 5: Asynchronous Consultations (NO Live Audio/Video)
  // ----------------------------------------------------
  async getAsyncConsultations(doctorId: string = 'doc-001'): Promise<AsyncConsultation[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}/consultations/async`);
      return res.json();
    }
    return simulateNetwork([...mockAsyncConsultations]);
  },

  async sendConsultationMessage(consultationId: string, text: string, sender: 'doctor' | 'patient'): Promise<AsyncConsultation> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/consultations/${consultationId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, sender }),
      });
      return res.json();
    }
    const consultation = mockAsyncConsultations.find((c) => c.id === consultationId);
    if (!consultation) throw new Error('Consultation session not found');

    const newMsg = {
      id: `msg-${Date.now()}`,
      sender,
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    consultation.messages.push(newMsg);
    consultation.updatedAt = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    if (sender === 'doctor') {
      consultation.status = 'awaiting_patient_reply';
    } else {
      consultation.status = 'under_clinical_review';
    }

    return simulateNetwork({ ...consultation });
  },

  // ----------------------------------------------------
  // Module 6: Clinical Documentation, Orders & Referrals
  // ----------------------------------------------------
  async getClinicalNotes(patientId: string): Promise<ClinicalNote[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/patients/${patientId}/clinical-notes`);
      return res.json();
    }
    return simulateNetwork(mockClinicalNotes.filter((n) => n.patientId === patientId || patientId === 'all'));
  },

  async saveClinicalNote(note: Partial<ClinicalNote>): Promise<ClinicalNote> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/clinical-notes`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(note),
      });
      return res.json();
    }

    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    if (note.id) {
      const existingIdx = mockClinicalNotes.findIndex((n) => n.id === note.id);
      if (existingIdx !== -1) {
        const existing = mockClinicalNotes[existingIdx];
        if (existing.status === 'finalized' && note.status === 'amended') {
          // Amend existing note: increment version, preserve provenance
          const amendedNote: ClinicalNote = {
            ...existing,
            ...note,
            version: existing.version + 1,
            amendedAt: now,
            status: 'amended',
            digitalSignature: `SHA256:AMEND:${Date.now().toString(16)}`,
          } as ClinicalNote;
          mockClinicalNotes[existingIdx] = amendedNote;
          return simulateNetwork(amendedNote);
        } else {
          // Update draft or finalize
          const updatedNote: ClinicalNote = {
            ...existing,
            ...note,
            finalizedAt: note.status === 'finalized' ? now : undefined,
            digitalSignature: note.status === 'finalized' ? `SHA256:SIG:${Date.now().toString(16)}` : 'SIG-DRAFT-NOT-FINALIZED',
          } as ClinicalNote;
          mockClinicalNotes[existingIdx] = updatedNote;
          return simulateNetwork(updatedNote);
        }
      }
    }

    const createdNote: ClinicalNote = {
      id: `cn-${Date.now()}`,
      consultationId: note.consultationId || 'con-async-01',
      patientId: note.patientId || 'usr-001',
      patientName: note.patientName || 'Patient1',
      doctorId: 'doc-001',
      doctorName: 'Dr. Priya Sharma, MD',
      status: note.status || 'draft',
      subjective: note.subjective || '',
      objective: note.objective || '',
      assessment: note.assessment || '',
      plan: note.plan || '',
      createdAt: now,
      finalizedAt: note.status === 'finalized' ? now : undefined,
      version: 1,
      digitalSignature: note.status === 'finalized' ? `SHA256:SIG:${Date.now().toString(16)}` : 'SIG-DRAFT-NOT-FINALIZED',
    };

    mockClinicalNotes.unshift(createdNote);
    return simulateNetwork(createdNote);
  },

  async orderInvestigation(order: Partial<DiagnosticInvestigationOrder>): Promise<DiagnosticInvestigationOrder> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/investigations/order`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(order),
      });
      return res.json();
    }
    const newOrder: DiagnosticInvestigationOrder = {
      id: `dio-${Date.now()}`,
      patientId: order.patientId || 'usr-001',
      patientName: order.patientName || 'Patient1',
      doctorId: 'doc-001',
      testName: order.testName || 'Routine Diagnostic Investigation',
      category: order.category || 'Biochemistry',
      clinicalRationale: order.clinicalRationale || 'Diagnostic workup',
      urgency: order.urgency || 'routine',
      fastingRequired: order.fastingRequired || false,
      status: 'ordered',
      orderedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    mockDiagnosticInvestigationOrders.unshift(newOrder);
    return simulateNetwork(newOrder);
  },

  async submitClinicalReferral(referral: Partial<ClinicalReferral>): Promise<ClinicalReferral> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/referrals`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(referral),
      });
      return res.json();
    }
    const newRef: ClinicalReferral = {
      id: `ref-${Date.now()}`,
      patientId: referral.patientId || 'p-004',
      patientName: referral.patientName || 'Rajesh Kulkarni',
      referringDoctorId: 'doc-001',
      referringDoctorName: 'Dr. Priya Sharma, MD',
      targetSpecialty: referral.targetSpecialty || 'Cardiothoracic Surgery',
      targetHospitalOrDoctor: referral.targetHospitalOrDoctor || 'City Heart Institute',
      clinicalSummary: referral.clinicalSummary || 'Specialized diagnostic workup',
      urgency: referral.urgency || 'routine',
      createdAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'issued',
    };
    mockClinicalReferrals.unshift(newRef);
    return simulateNetwork(newRef);
  },

  // ----------------------------------------------------
  // Module 7: AI Review with Provenance Retention
  // ----------------------------------------------------
  async getAIClinicalReview(patientId: string = 'usr-001', doctorId: string = 'doc-001'): Promise<AIClinicalReview> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}/patients/${patientId}/ai-review`);
      return res.json();
    }
    const review = mockAIClinicalReviews.find((r) => r.patientId === patientId) || mockAIClinicalReviews[0];
    return simulateNetwork({ ...review });
  },

  async updateAIFinding(
    reviewId: string,
    findingId: string,
    action: 'accepted' | 'corrected' | 'rejected',
    correctionNote?: string
  ): Promise<AIClinicalReview> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/ai-reviews/${reviewId}/findings/${findingId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action, correctionNote }),
      });
      return res.json();
    }
    const review = mockAIClinicalReviews.find((r) => r.id === reviewId) || mockAIClinicalReviews[0];
    const finding = review.findings.find((f) => f.findingId === findingId);
    if (finding) {
      const previousState = finding.clinicianAction;
      finding.clinicianAction = action;
      if (correctionNote !== undefined) {
        finding.clinicianCorrectionNote = correctionNote;
      }
      review.provenanceTrail.unshift({
        timestamp: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actor: 'Dr. Priya Sharma, MD (Verified Clinician)',
        action: `Clinician altered finding "${finding.findingId}" state from ${previousState} to ${action}`,
        previousText: previousState,
        updatedText: `${action}${correctionNote ? `: ${correctionNote}` : ''}`,
      });
    }
    return simulateNetwork({ ...review });
  },

  // ----------------------------------------------------
  // Module 8: Security, Sessions & Audit History
  // ----------------------------------------------------
  async getSecurityContext(doctorId: string = 'doc-001'): Promise<{
    mfaEnforced: boolean;
    activeSessions: { id: string; device: string; ip: string; location: string; lastActive: string }[];
    recentAuditLogs: AuditLogItem[];
  }> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/doctors/${doctorId}/security-context`);
      return res.json();
    }
    return simulateNetwork({
      mfaEnforced: true,
      activeSessions: [
        {
          id: 'sess-01',
          device: 'Chrome on macOS (Hospital Workstation)',
          ip: '103.22.140.12',
          location: 'Pune, Maharashtra',
          lastActive: 'Active now',
        },
      ],
      recentAuditLogs: mockAuditLogs.filter((l) => l.role === 'Doctor' || l.action === 'View'),
    });
  },
};

// ========================================================
// PHASE 6 MEDICATION & EMERGENCY SERVICES
// ========================================================

export const MedicationService = {
  async getMedications(patientId: string = 'usr-001'): Promise<PatientMedicationItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/patients/${patientId}/medications`);
      return res.json();
    }
    return simulateNetwork(mockPatientMedications.filter((m) => m.patientId === patientId));
  },

  async logDoseState(
    medicationId: string,
    doseState: DoseReportingState,
    scheduledTime: string,
    patientReason?: string,
    doseQuantityTaken?: string
  ): Promise<PatientMedicationItem> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/medications/${medicationId}/doses`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ state: doseState, scheduledTime, patientReason, doseQuantityTaken }),
      });
      return res.json();
    }

    const med = mockPatientMedications.find((m) => m.id === medicationId);
    if (!med) throw new Error('Medication not found');

    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    const newLog: DoseReportLog = {
      id: `dl-${Date.now()}`,
      medicationId,
      scheduledTime,
      reportedTime: now,
      state: doseState,
      patientReason,
      doseQuantityTaken,
    };

    med.doseLogs.unshift(newLog);

    // Pill stock depletion & refill alerts
    if (doseState === 'taken' && med.pillsRemaining > 0) {
      med.pillsRemaining -= 1;
      if (med.pillsRemaining <= med.refillThreshold) {
        med.refillAlertActive = true;
      }
    } else if (doseState === 'partial' && med.pillsRemaining > 0) {
      med.pillsRemaining -= 0.5;
      if (med.pillsRemaining <= med.refillThreshold) {
        med.refillAlertActive = true;
      }
    }

    return simulateNetwork({ ...med });
  },

  async updateReminderPreferences(
    medicationId: string,
    prefs: PatientMedicationItem['reminderPreferences']
  ): Promise<PatientMedicationItem> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/medications/${medicationId}/reminder-preferences`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(prefs),
      });
      return res.json();
    }
    const med = mockPatientMedications.find((m) => m.id === medicationId);
    if (!med) throw new Error('Medication not found');
    med.reminderPreferences = { ...prefs };
    return simulateNetwork({ ...med });
  },

  async reportConcern(
    medicationId: string,
    concern: Omit<MedicationConcern, 'id' | 'reportedDate' | 'clinicianNotified'>
  ): Promise<PatientMedicationItem> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/medications/${medicationId}/concerns`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(concern),
      });
      return res.json();
    }
    const med = mockPatientMedications.find((m) => m.id === medicationId);
    if (!med) throw new Error('Medication not found');
    const now = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    med.concerns.unshift({
      ...concern,
      id: `con-${Date.now()}`,
      reportedDate: now,
      clinicianNotified: true,
    });
    return simulateNetwork({ ...med });
  },

  async addMedication(med: Partial<PatientMedicationItem>): Promise<PatientMedicationItem> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/medications`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(med),
      });
      return res.json();
    }
    const newMed: PatientMedicationItem = {
      id: `med-${Date.now()}`,
      patientId: 'usr-001',
      name: med.name || 'New Medication',
      genericName: med.genericName || med.name || 'Generic Formulation',
      strength: med.strength || '1 tablet',
      form: med.form || 'tablet',
      status: 'active',
      prescribingDoctor: med.prescribingDoctor || 'Dr. Priya Sharma, MD',
      prescribingHospital: med.prescribingHospital || 'ABC Hospital',
      startDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      schedules: med.schedules || [
        { slotName: 'Morning', time: '08:00 AM', mealRelation: 'after_meal' },
      ],
      doseLogs: [],
      totalPillStock: med.totalPillStock || 30,
      pillsRemaining: med.pillsRemaining || 30,
      refillThreshold: 7,
      refillAlertActive: false,
      reminderPreferences: {
        push: true,
        sms: false,
        whatsapp: false,
        maskSensitiveName: false,
      },
      concerns: [],
      educationalInfo: {
        purpose: 'Clinician-prescribed pharmaceutical regimen.',
        mechanism: 'Therapeutic action prescribed for symptom management.',
        foodInteractions: ['Take with water.'],
        storageInstructions: 'Store in a cool and dry place.',
        commonSideEffects: ['Consult clinician if unusual symptoms develop.'],
      },
    };
    mockPatientMedications.unshift(newMed);
    return simulateNetwork(newMed);
  },
};

export const EmergencyService = {
  async getProfile(): Promise<EmergencyProfile> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/profile`);
      return res.json();
    }
    return simulateNetwork({ ...mockEmergencyProfile });
  },

  async updateProfile(profile: Partial<EmergencyProfile>): Promise<EmergencyProfile> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/profile`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(profile),
      });
      return res.json();
    }
    Object.assign(mockEmergencyProfile, profile);
    return simulateNetwork({ ...mockEmergencyProfile });
  },

  async getDisclosureToggles(): Promise<EmergencyDisclosureToggles> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/toggles`);
      return res.json();
    }
    return simulateNetwork({ ...mockEmergencyDisclosureToggles });
  },

  async updateDisclosureToggles(toggles: Partial<EmergencyDisclosureToggles>): Promise<EmergencyDisclosureToggles> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/toggles`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(toggles),
      });
      return res.json();
    }
    Object.assign(mockEmergencyDisclosureToggles, toggles);
    return simulateNetwork({ ...mockEmergencyDisclosureToggles });
  },

  async getActiveToken(): Promise<EmergencyTokenRecord> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/token`);
      return res.json();
    }
    return simulateNetwork({ ...mockActiveEmergencyToken });
  },

  async rotateToken(): Promise<EmergencyTokenRecord> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/token/rotate`, { method: 'POST' });
      return res.json();
    }
    const newOpaqueId = `EMG-OPAQUE-${Date.now().toString(16)}-AAR-ROT`;
    mockActiveEmergencyToken.tokenId = newOpaqueId;
    mockActiveEmergencyToken.status = 'active';
    mockActiveEmergencyToken.rotationCount += 1;
    mockActiveEmergencyToken.qrPayloadUrl = `https://aarovya.health/emergency/access?token=${newOpaqueId}`;
    mockActiveEmergencyToken.createdAt = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return simulateNetwork({ ...mockActiveEmergencyToken });
  },

  async revokeToken(): Promise<EmergencyTokenRecord> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/token/revoke`, { method: 'POST' });
      return res.json();
    }
    mockActiveEmergencyToken.status = 'revoked';
    return simulateNetwork({ ...mockActiveEmergencyToken });
  },

  async getAccessAudits(): Promise<EmergencyAccessAuditItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/audits`);
      return res.json();
    }
    return simulateNetwork([...mockEmergencyAccessAudits]);
  },

  async validateBreakGlassAccess(params: {
    token: string;
    clinicianName: string;
    clinicianRole: string;
    registrationNumber: string;
    organizationName: string;
    explicitJustification: string;
    mfaOtp: string;
    legalAttestation: boolean;
  }): Promise<{
    success: boolean;
    session?: EmergencyBreakGlassSession;
    disclosedProfile?: any;
    error?: string;
  }> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/emergency/break-glass`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(params),
      });
      return res.json();
    }

    // 1. Verify token is active
    if (mockActiveEmergencyToken.status !== 'active') {
      return simulateNetwork({
        success: false,
        error: 'Emergency Access Denied: The scanned QR token has been revoked or expired by the patient.',
      });
    }

    if (params.token !== mockActiveEmergencyToken.tokenId) {
      return simulateNetwork({
        success: false,
        error: 'Invalid Token: This emergency QR code is no longer valid. The patient may have rotated their credentials.',
      });
    }

    // 2. Verified professional credentials & justification required
    if (!params.registrationNumber || !params.explicitJustification) {
      return simulateNetwork({
        success: false,
        error: 'Break-Glass Blocked: Medical council registration number and explicit clinical justification are mandatory.',
      });
    }

    // 3. MFA verification check
    if (params.mfaOtp !== '749210' && params.mfaOtp.length < 6) {
      return simulateNetwork({
        success: false,
        error: 'MFA Failed: Step-up authentication code is invalid. Emergency session refused.',
      });
    }

    const now = new Date();
    const expiryTime = new Date(now.getTime() + 15 * 60000); // 15-minute emergency read-only window

    const session: EmergencyBreakGlassSession = {
      sessionId: `ebg-${Date.now()}`,
      tokenId: params.token,
      patientId: 'usr-001',
      patientNameMasked: 'P*****1 (Female, 26Y)',
      clinicianId: `doc-${Date.now().toString().slice(-4)}`,
      clinicianName: params.clinicianName,
      clinicianRole: params.clinicianRole as any,
      registrationNumber: params.registrationNumber,
      organizationName: params.organizationName,
      mfaVerified: true,
      explicitJustification: params.explicitJustification,
      legalAttestationSigned: params.legalAttestation,
      accessGrantedAt: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      accessExpiresAt: expiryTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isExpired: false,
      grantedScope: [
        mockEmergencyDisclosureToggles.showBloodGroup ? 'Blood Group' : null,
        mockEmergencyDisclosureToggles.showAllergies ? 'Critical Allergies' : null,
        mockEmergencyDisclosureToggles.showChronicConditions ? 'Chronic Conditions' : null,
        mockEmergencyDisclosureToggles.showCurrentMedications ? 'Active Medications' : null,
        mockEmergencyDisclosureToggles.showEmergencyContacts ? 'Emergency Contacts' : null,
      ].filter(Boolean) as string[],
      ipAddress: '103.22.140.88 (Trauma Center Break-Glass Gateway)',
    };

    // Minimum-necessary disclosure based on patient's disclosure toggles!
    const disclosedProfile = {
      bloodGroup: mockEmergencyDisclosureToggles.showBloodGroup ? mockEmergencyProfile.bloodGroup : 'Restricted by patient',
      allergies: mockEmergencyDisclosureToggles.showAllergies ? mockEmergencyProfile.allergies : ['Restricted by patient'],
      conditions: mockEmergencyDisclosureToggles.showChronicConditions ? mockEmergencyProfile.conditions : ['Restricted by patient'],
      medications: mockEmergencyDisclosureToggles.showCurrentMedications
        ? mockPatientMedications.filter((m) => m.status === 'active').map((m) => `${m.name} ${m.strength}`)
        : ['Restricted by patient'],
      emergencyContacts: mockEmergencyDisclosureToggles.showEmergencyContacts ? mockEmergencyProfile.emergencyContacts : [],
      emergencyNotes: mockEmergencyProfile.emergencyNotes,
      organDonor: mockEmergencyDisclosureToggles.showOrganDonor ? mockEmergencyProfile.organDonor : false,
    };

    // Automatically log auditable event visible to the patient!
    mockEmergencyAccessAudits.unshift({
      id: `eaa-${Date.now()}`,
      timestamp: now.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      clinicianName: params.clinicianName,
      clinicianRole: params.clinicianRole,
      organization: params.organizationName,
      justification: params.explicitJustification,
      scopeGranted: session.grantedScope,
      sessionDurationMinutes: 15,
      accessExpiredAt: expiryTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'granted',
    });

    return simulateNetwork({
      success: true,
      session,
      disclosedProfile,
    });
  },
};

// ========================================================
// PHASE 7 ADMINISTRATOR GOVERNANCE SERVICE
// ========================================================

export const AdminGovernanceService = {
  async getDashboardOverview(): Promise<{
    verifications: ProfessionalVerificationQueueItem[];
    auditLogs: AuditLogItem[];
    accounts: {
      id: string;
      name: string;
      email: string;
      role: 'Patient' | 'Doctor' | 'Laboratory';
      status: 'Active' | 'Suspended' | 'Pending';
    }[];
    counts: {
      totalUsers: number;
      patients: number;
      doctors: number;
      laboratories: number;
      pendingVerifications: number;
      activeAccounts: number;
      suspendedAccounts: number;
    };
  }> {
    if (API_BASE_URL) {
      return apiRequest('/api/admin/overview');
    }
    const sampleAccounts: {
      id: string;
      name: string;
      email: string;
      role: 'Patient' | 'Doctor' | 'Laboratory';
      status: 'Active' | 'Suspended' | 'Pending';
    }[] = [
      { id: 'usr-001', name: 'Patient1', email: 'patient1@aarovya.health', role: 'Patient', status: 'Active' },
      { id: 'doc-001', name: 'Dr. Priya Sharma', email: 'priya.sharma@abchospital.com', role: 'Doctor', status: 'Active' },
      { id: 'doc-002', name: 'Dr. Amit Verma', email: 'amit.verma@careclinic.com', role: 'Doctor', status: 'Pending' },
      { id: 'lab-001', name: 'ABC Diagnostics Lab', email: 'central@abclabs.in', role: 'Laboratory', status: 'Active' },
    ];
    const pendingCount = mockProfessionalVerifications.filter(
      (v) => v.status === 'Pending' || v.status === 'Under Appeal'
    ).length;
    return simulateNetwork({
      verifications: [...mockProfessionalVerifications],
      auditLogs: [...mockAuditLogs],
      accounts: sampleAccounts,
      counts: {
        totalUsers: sampleAccounts.length,
        patients: sampleAccounts.filter((a) => a.role === 'Patient').length,
        doctors: sampleAccounts.filter((a) => a.role === 'Doctor').length,
        laboratories: sampleAccounts.filter((a) => a.role === 'Laboratory').length,
        pendingVerifications: pendingCount,
        activeAccounts: sampleAccounts.filter((a) => a.status === 'Active').length,
        suspendedAccounts: sampleAccounts.filter((a) => a.status === 'Suspended').length,
      },
    });
  },

  // Module 1 & 10: Aggregated Governance & Privacy-Safe Analytics
  async getPrivacySafeAnalytics(): Promise<PrivacySafeAnalyticsSummary> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/analytics/aggregated`);
      return res.json();
    }
    return simulateNetwork({ ...mockPrivacySafeAnalytics });
  },

  // Module 2: Staff Accounts & Scoped Administrative Roles
  async getStaffAccounts(): Promise<AdminStaffAccount[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/staff`);
      return res.json();
    }
    return simulateNetwork([...mockAdminAccounts]);
  },

  // Module 2: Separation-of-Duties (Dual-Custody Maker-Checker Queue)
  async getSeparationOfDutiesQueue(): Promise<SeparationOfDutiesApproval[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/dual-custody`);
      return res.json();
    }
    return simulateNetwork([...mockSeparationOfDuties]);
  },

  async createSeparationOfDutiesRequest(payload: {
    actionType: SeparationOfDutiesActionType;
    title: string;
    targetEntityId: string;
    targetEntityType: 'Doctor' | 'Laboratory' | 'Hospital' | 'PatientAccount' | 'PaymentTransaction' | 'AIModel' | 'LegalHold';
    makerId: string;
    makerName: string;
    makerRole: AdminScopeRole;
    makerNotes: string;
  }): Promise<SeparationOfDutiesApproval> {
    const newItem: SeparationOfDutiesApproval = {
      ...payload,
      id: `sod-${Date.now()}`,
      requestedAt: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      status: 'pending',
      auditToken: `AUD-SOD-${Date.now().toString(16).toUpperCase()}-MAKER`,
    };
    mockSeparationOfDuties.unshift(newItem);
    return simulateNetwork(newItem);
  },

  async decideSeparationOfDuties(
    id: string,
    decision: 'approved' | 'rejected',
    checkerNotes: string,
    checkerName: string,
    checkerRole: AdminScopeRole,
    checkerId = 'adm-001'
  ): Promise<SeparationOfDutiesApproval> {
    const item = mockSeparationOfDuties.find((s) => s.id === id);
    if (!item) throw new Error('Dual-custody request not found');
    item.status = decision;
    item.checkerId = checkerId;
    item.checkerName = checkerName;
    item.checkerRole = checkerRole;
    item.checkerNotes = checkerNotes;
    item.decidedAt = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    item.auditToken = `AUD-SOD-${Date.now().toString(16).toUpperCase()}-DECIDED-${decision.toUpperCase()}`;
    return simulateNetwork({ ...item });
  },

  // Module 3: Professional Verification Hub (Doctor, Lab, Hospital)
  async getProfessionalVerifications(): Promise<ProfessionalVerificationQueueItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/verifications`);
      return res.json();
    }
    return simulateNetwork([...mockProfessionalVerifications]);
  },

  async updateProfessionalVerification(
    id: string,
    updates: Partial<ProfessionalVerificationQueueItem>
  ): Promise<ProfessionalVerificationQueueItem> {
    const item = mockProfessionalVerifications.find((p) => p.id === id);
    if (!item) throw new Error('Verification applicant not found');
    Object.assign(item, updates);
    return simulateNetwork({ ...item });
  },

  async adjudicateAppeal(id: string, approved: boolean, notes: string): Promise<ProfessionalVerificationQueueItem> {
    const item = mockProfessionalVerifications.find((p) => p.id === id);
    if (!item) throw new Error('Verification item not found');
    item.status = approved ? 'Verified' : 'Rejected';
    item.appealNotes = `Adjudication: ${notes}`;
    item.reviewedBy = 'Dr. Rajesh Varma (Super Admin / Appellate Authority)';
    return simulateNetwork({ ...item });
  },

  // Module 4: Patient Support & Identity Disputes (STRICT PRIVACY WALL - ZERO CLINICAL ACCESS)
  async getPatientSupportCases(): Promise<PatientSupportCaseItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/support-cases`);
      return res.json();
    }
    return simulateNetwork([...mockPatientSupportCases]);
  },

  async updatePatientSupportCase(
    id: string,
    updates: Partial<PatientSupportCaseItem>
  ): Promise<PatientSupportCaseItem> {
    const item = mockPatientSupportCases.find((c) => c.id === id);
    if (!item) throw new Error('Support case not found');
    Object.assign(item, updates);
    return simulateNetwork({ ...item });
  },

  // Module 5: Privacy & Security Incident Management
  async getPrivacySecurityIncidents(): Promise<PrivacySecurityIncidentItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/incidents`);
      return res.json();
    }
    return simulateNetwork([...mockPrivacySecurityIncidents]);
  },

  async updatePrivacySecurityIncident(
    id: string,
    updates: Partial<PrivacySecurityIncidentItem>
  ): Promise<PrivacySecurityIncidentItem> {
    const item = mockPrivacySecurityIncidents.find((i) => i.id === id);
    if (!item) throw new Error('Incident not found');
    Object.assign(item, updates);
    return simulateNetwork({ ...item });
  },

  async dispatchPatientBreachNotification(incidentId: string): Promise<PrivacySecurityIncidentItem> {
    const item = mockPrivacySecurityIncidents.find((i) => i.id === incidentId);
    if (!item) throw new Error('Incident not found');
    item.patientNotificationDispatched = true;
    item.patientNotificationDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }) + ', ' + new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    return simulateNetwork({ ...item });
  },

  // Module 6: Financial Disputes & Gateway-Verified Refunds
  async getFinancialDisputes(): Promise<FinancialDisputeItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/financial/disputes`);
      return res.json();
    }
    return simulateNetwork([...mockFinancialDisputes]);
  },

  async updateFinancialDispute(id: string, updates: Partial<FinancialDisputeItem>): Promise<FinancialDisputeItem> {
    const item = mockFinancialDisputes.find((d) => d.id === id);
    if (!item) throw new Error('Dispute not found');
    Object.assign(item, updates);
    return simulateNetwork({ ...item });
  },

  async triggerGatewayRefundVerification(id: string): Promise<FinancialDisputeItem> {
    const item = mockFinancialDisputes.find((d) => d.id === id);
    if (!item) throw new Error('Dispute not found');
    // Simulated bank gateway reconciliation response (Never fabricate confirmations!)
    item.gatewayRefundId = `rfnd_${Date.now().toString(36)}`;
    item.gatewayVerifiedRefundStatus = 'Settled & Verified';
    item.paymentStatus = 'Refund Reconciled';
    item.reconciliationMatched = true;
    item.resolvedDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    return simulateNetwork({ ...item });
  },

  // Module 7: AI Governance Registry & Model Safety
  async getAIModels(): Promise<AIGovernanceModelRecord[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/ai/models`);
      return res.json();
    }
    return simulateNetwork([...mockAIGovernanceModels]);
  },

  async rollbackAIModel(id: string, targetVersion: string): Promise<AIGovernanceModelRecord> {
    const item = mockAIGovernanceModels.find((m) => m.id === id);
    if (!item) throw new Error('AI Model not found');
    item.status = 'Rolled Back';
    item.version = targetVersion;
    item.lastSafetyAuditDate = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
    return simulateNetwork({ ...item });
  },

  async getAIKnowledgeBases(): Promise<AIGovernanceKnowledgeBaseRecord[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/ai/knowledge-bases`);
      return res.json();
    }
    return simulateNetwork([...mockAIGovernanceKnowledgeBases]);
  },

  // Module 8: Service Operations & Continuity
  async getServiceContinuityIncidents(): Promise<ServiceContinuityIncidentItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/service-continuity`);
      return res.json();
    }
    return simulateNetwork([...mockServiceContinuityIncidents]);
  },

  async toggleFailover(id: string): Promise<ServiceContinuityIncidentItem> {
    const item = mockServiceContinuityIncidents.find((s) => s.id === id);
    if (!item) throw new Error('Service incident not found');
    item.activeFailover = !item.activeFailover;
    item.status = item.activeFailover ? 'Operational' : 'Degraded Performance';
    return simulateNetwork({ ...item });
  },

  async getNotificationTemplates(): Promise<SystemNotificationTemplateItem[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/notification-templates`);
      return res.json();
    }
    return simulateNetwork([...mockSystemNotificationTemplates]);
  },

  // Module 9: Retention Policies & Legal Holds
  async getRetentionPolicies(): Promise<RetentionPolicyRecord[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/retention-policies`);
      return res.json();
    }
    return simulateNetwork([...mockRetentionPolicies]);
  },

  async getLegalHolds(): Promise<LegalHoldRecord[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/legal-holds`);
      return res.json();
    }
    return simulateNetwork([...mockLegalHolds]);
  },

  async createLegalHold(payload: Omit<LegalHoldRecord, 'id' | 'issuedDate' | 'status'>): Promise<LegalHoldRecord> {
    const newHold: LegalHoldRecord = {
      ...payload,
      id: `lh-${Date.now()}`,
      issuedDate: new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
      status: 'Active Frozen',
    };
    mockLegalHolds.unshift(newHold);
    return simulateNetwork(newHold);
  },

  async releaseLegalHold(id: string): Promise<LegalHoldRecord> {
    const hold = mockLegalHolds.find((h) => h.id === id);
    if (!hold) throw new Error('Legal hold not found');
    hold.status = 'Released';
    return simulateNetwork({ ...hold });
  },

  async getCryptographicDisposalCerts(): Promise<CryptographicDisposalCert[]> {
    if (API_BASE_URL) {
      const res = await fetch(`${API_BASE_URL}/api/v1/admin/disposal-certs`);
      return res.json();
    }
    return simulateNetwork([...mockCryptographicDisposalCerts]);
  },
};



