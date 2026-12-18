export type RegularUserRole = 'patient' | 'doctor' | 'laboratory';
export type UserRole = RegularUserRole | 'admin';

export interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: UserRole;
  avatar?: string;
  bloodGroup?: string;
  specialty?: string; // For doctors
  licenseNumber?: string; // For doctors / labs
  facilityName?: string; // For lab / doctor
  emergencyContact?: string;
  emergencyContactName?: string;
  emergencyRelation?: string;
  isProfileComplete?: boolean;
  dateOfBirth?: string;
  gender?: string;
  allergies?: string;
  conditions?: string;
  address?: string;
  city?: string;
  qualifications?: string;
  experience?: string;
  department?: string;
  clearanceLevel?: string;
  
  // Phase 2 Identity, MFA & Onboarding
  identityType?: 'ABHA' | 'Aadhaar' | 'Passport' | 'VoterID';
  identityNumber?: string; // Masked representation
  mfaEnabled?: boolean;
  mfaMethod?: 'sms' | 'authenticator' | 'biometric' | 'none';
  recoveryEmail?: string;
  recoveryPhone?: string;
  onboardingStep?: number;
}

export type RecordCategory = 
  | 'reports' 
  | 'prescriptions' 
  | 'consultations' 
  | 'discharge' 
  | 'vaccination' 
  | 'insurance';

export type VerificationStatus = 
  | 'verified' 
  | 'provider_verified' 
  | 'pending' 
  | 'rejected';

export interface ExtractedDetails {
  documentType: string;
  hospital: string;
  date: string;
  doctor: string;
  keyFindings?: string[];
  testResults?: { parameter: string; value: string; unit: string; range: string; status: 'normal' | 'high' | 'low' }[];
}

export interface VerificationTimelineStep {
  title: string;
  timestamp: string;
  actor: string;
  completed: boolean;
}

export interface DocumentVersion {
  versionNumber: number;
  uploadDate: string;
  uploadedBy: string;
  changeNote: string;
  fileSize: string;
  fileUrl: string;
}

export interface DocumentProvenance {
  sourceInstitution: string;
  department?: string;
  clinicianName?: string;
  channel: 'direct_upload' | 'hl7_fhir' | 'nabl_diagnostic' | 'abdm_link';
  digitalSignatureValid: boolean;
  ingestionTimestamp: string;
}

export interface CorrectionRequest {
  id: string;
  recordId: string;
  recordTitle: string;
  issueType: 'incorrect_value' | 'wrong_patient' | 'missing_page' | 'signature_missing' | 'other';
  description: string;
  status: 'submitted' | 'under_review' | 'approved' | 'rejected';
  submittedDate: string;
  responseNote?: string;
}

export interface DocumentLifecycleRequest {
  id: string;
  recordId: string;
  recordTitle: string;
  type: 'archive' | 'purge_request';
  status: 'pending_legal_check' | 'approved' | 'rejected_legal_hold';
  requestedDate: string;
  legalHoldActive: boolean;
  legalHoldReason?: string;
}

export interface HealthRecord {
  id: string;
  title: string;
  fileName: string;
  fileSize: string;
  fileFormat?: 'pdf' | 'jpg' | 'jpeg' | 'png' | 'webp' | 'docx';
  category: RecordCategory;
  uploadDate: string;
  provider: string;
  doctorName?: string;
  verificationStatus: VerificationStatus;
  verificationDate?: string;
  extractedDetails?: ExtractedDetails;
  fileUrl: string;
  tags: string[];
  verificationTimeline?: VerificationTimelineStep[];
  
  // Phase 2 Multi-format, Provenance & Versioning
  version?: number;
  versionHistory?: DocumentVersion[];
  provenance?: DocumentProvenance;
  legalHold?: boolean;
}

export interface SharedRecord {
  id: string;
  recordIds: string[];
  recipientName: string;
  recipientRole: string;
  recipientHospital?: string;
  permissions: {
    viewOnly: boolean;
    download: boolean;
  };
  expiryDuration: string;
  expiryDate: string;
  shareLink: string;
  status: 'active' | 'revoked' | 'expired';
  createdAt: string;
}

export interface DoctorAccessRequest {
  id: string;
  doctorName: string;
  doctorAvatar?: string;
  specialty: string;
  hospital: string;
  requestedDate: string;
  reason: string;
  status: 'pending' | 'active' | 'rejected' | 'history';
  validUntil?: string;
}

export interface TimelineEvent {
  id: string;
  date: string;
  year: number;
  type: 'blood_test' | 'consultation' | 'prescription' | 'xray' | 'vaccination' | 'discharge';
  title: string;
  provider: string;
  doctor?: string;
  summary: string;
  recordId?: string;
}

export interface Appointment {
  id: string;
  patientId?: string;
  patientName?: string;
  doctorName: string;
  doctorAvatar?: string;
  specialty: string;
  hospital: string;
  date: string;
  time: string;
  status: 'upcoming' | 'completed' | 'cancelled';
  type: 'appointment' | 'followup';
  reason?: string;
}

export interface Medicine {
  id: string;
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
  timing: string[];
}

export interface Prescription {
  id: string;
  patientName: string;
  doctorName: string;
  specialty: string;
  hospital: string;
  date: string;
  medicines: Medicine[];
  diagnosis: string;
  notes: string;
  pdfUrl: string;
}

export interface MedicineReminderItem {
  id: string;
  time: string;
  medicineName: string;
  dosage: string;
  instructions: string;
  taken: boolean;
  scheduledTime: string;
}

export interface EmergencyContact {
  id?: string;
  name: string;
  relationship: string;
  phone: string;
  isPrimary?: boolean;
}

export interface EmergencyProfile {
  bloodGroup: string;
  allergies: string[];
  conditions: string[];
  emergencyContacts: EmergencyContact[];
  qrCodeUrl: string;
  organDonor: boolean;
  emergencyNotes: string;
}

// Phase 2 Delegated Permissions for Guardians & Caregivers
// Rule: Guardians must never receive automatic unrestricted access
export interface DelegatedPermissions {
  viewRecords: boolean;
  bookAppointments: boolean;
  emergencyAccess: boolean;
  downloadReports: boolean;
  approveSharing: boolean; // defaults to false
  editProfile: boolean;    // defaults to false
}

export interface GuardianRecord {
  id: string;
  name: string;
  relation: 'Parent' | 'Legal Guardian' | 'Court Appointed' | 'Healthcare Power of Attorney';
  phone: string;
  email: string;
  authorityProofDocument: string;
  verificationStatus: 'verified' | 'pending' | 'rejected';
  delegatedPermissions: DelegatedPermissions;
  grantedDate: string;
  expiryDate?: string;
}

export interface DependentRecord {
  id: string;
  name: string;
  relationship: 'Child' | 'Ward' | 'Elderly Parent';
  dateOfBirth: string;
  gender: string;
  isIndependentAge: boolean; // e.g. >= 18
  transitionEligible: boolean;
  sovereignLockerSeparated: boolean;
  recordCount: number;
}

export interface CaregiverInvitation {
  id: string;
  inviteeName: string;
  inviteeEmail: string;
  role: 'Nurse' | 'Family Caregiver' | 'Home Health Aide';
  permissions: DelegatedPermissions;
  status: 'pending' | 'accepted' | 'declined' | 'revoked';
  invitedAt: string;
}

export interface FamilyMember {
  id: string;
  name: string;
  relationship: 'Self' | 'Father' | 'Mother' | 'Brother' | 'Sister' | 'Spouse' | 'Child';
  bloodGroup: string;
  age: number;
  gender: string;
  avatar?: string;
  recordCount: number;
  authorizedAccess: boolean;
}

export interface HealthcareFacility {
  id: string;
  name: string;
  type: 'Hospital' | 'Lab' | 'Pharmacy';
  rating: number;
  reviewsCount: number;
  distanceKm: number;
  address: string;
  phone: string;
  emergency24x7: boolean;
  hospitalType: 'Private' | 'Government' | 'Trust';
  departments: string[];
  facilities: string[];
  doctors: { name: string; specialty: string; available: boolean }[];
  latitude: number;
  longitude: number;
}

export interface GovernmentScheme {
  id: string;
  name: string;
  officialShortName: string;
  type: 'Central' | 'State';
  stateName?: string;
  coverage: string;
  description: string;
  eligibility: string[];
  benefits: string[];
  officialUrl: string;
  documentsRequired: string[];
}

export type AIProcessingState =
  | 'Queued'
  | 'Processing'
  | 'Ready'
  | 'Needs review'
  | 'Insufficient evidence'
  | 'Restricted'
  | 'Failed'
  | 'Corrected'
  | 'Superseded';

export interface IngestionJob {
  id: string;
  recordId: string;
  documentTitle: string;
  fileName: string;
  fileFormat: string;
  classification:
    | 'Diagnostic Lab Report'
    | 'Digital Prescription'
    | 'Discharge Summary'
    | 'Consultation Note'
    | 'Vaccination Record'
    | 'Insurance Claim';
  state: AIProcessingState;
  chunksCount: number;
  tokensCount: number;
  ocrConfidence: number; // 0 to 100
  sourceInstitution: string;
  version: number;
  createdAt: string;
  errorMessage?: string;
}

export interface AICitation {
  sourceId: string;
  documentTitle: string;
  pageNumber?: number;
  sectionName?: string;
  version: number;
  confidence: number;
  excerpt: string;
  fileName: string;
  fileUrl: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'assistant';
  content: string;
  timestamp: string;
  language?: 'en' | 'hi' | 'mr';
  reportAnalysis?: {
    testName: string;
    highlights: { parameter: string; result: string; status: 'normal' | 'attention' | 'critical' }[];
    summary: string;
    recommendations: string[];
  };
  citations?: AICitation[];
  processingState?: AIProcessingState;
  uncertaintyScore?: number;
  isEmergencyAlert?: boolean;
  hasInsufficientEvidence?: boolean;
  plainLanguageExplanation?: string;
}

export interface AIQueryAuditLog {
  id: string;
  timestamp: string;
  userId: string;
  userRole: string;
  patientId: string;
  queryText: string;
  consentVerified: boolean;
  activeConsentId?: string;
  documentsRetrieved: string[];
  unauthorizedDocumentsFiltered: number;
  responseTokens: number;
}

export interface ConsentAccessLog {
  id: string;
  timestamp: string;
  accessorName: string;
  accessorRole: string;
  action: 'viewed_record' | 'downloaded_pdf' | 'analyzed_vital';
  resourceTitle: string;
}

export interface ConsentRecord {
  id: string;
  entityName: string;
  entityRole: string;
  purpose: 'Care Delivery' | 'Second Opinion' | 'Diagnostic Evaluation' | 'Emergency Trauma' | 'Insurance Verification';
  accessItems: string[];
  permittedActions: ('view' | 'download' | 'share' | 'extract_ai')[];
  grantedDate: string;
  expiresDate: string;
  status: 'active' | 'expired' | 'revoked';
  accessHistory?: ConsentAccessLog[];
}

export interface NotificationPreferences {
  emailAlerts: boolean;
  smsAlerts: boolean;
  whatsappAlerts: boolean;
  criticalLabAlerts: boolean;
  appointmentReminders: boolean;
  consentRequests: boolean;
  maskSensitiveDiagnosis: boolean; // Masks sensitive test names in push/SMS
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  timestamp: string;
  category: 'appointment' | 'record' | 'access' | 'system' | 'security';
  read: boolean;
  link?: string;
  deliveryState?: 'delivered' | 'read' | 'pending';
  isSensitive?: boolean;
  maskedContent?: string;
}

export interface VaccinationRecord {
  id: string;
  vaccineName: string;
  dateAdministered: string;
  nextDoseDate?: string;
  hospital: string;
  status: 'Completed' | 'Scheduled' | 'Upcoming';
  batchNumber?: string;
  certificateUrl?: string;
}

export interface InsurancePolicy {
  providerName: string;
  policyNumber: string;
  validUntil: string;
  coverageAmount: number;
  status: 'Active' | 'Pending Renewal' | 'Expired';
  cashlessHospitalsCount: number;
  totalExpensesYear: number;
}

export interface MedicalExpense {
  id: string;
  date: string;
  category: 'Consultation' | 'Lab Test' | 'Medicines' | 'Procedures' | 'Emergency';
  amount: number;
  hospitalOrVendor: string;
  receiptNumber?: string;
}

export interface HealthMetricPoint {
  month: string;
  weight: number;
  systolic: number;
  diastolic: number;
  bloodSugar: number;
  heartRate: number;
}

export interface LabTestRequest {
  id: string;
  patientName: string;
  patientPhone: string;
  testName: string;
  requestedDate: string;
  referringDoctor: string;
  status: 'Pending' | 'In-Progress' | 'Completed';
  reportUrl?: string;
}

export interface AuditLogItem {
  id: string;
  timestamp: string;
  user: string;
  role: 'Patient' | 'Doctor' | 'Lab Staff' | 'Admin';
  action: 'View' | 'Share' | 'Upload' | 'Verify' | 'Revoke' | 'Login' | 'Update';
  details: string;
  ipAddress?: string;
}

export interface GrievanceComplaint {
  id: string;
  trackingNumber: string;
  category: 'Privacy Breach' | 'Unauthorized Access' | 'Incorrect Clinical Data' | 'Delayed Verification' | 'General';
  subject: string;
  description: string;
  status: 'Submitted' | 'Under Review' | 'Resolved' | 'Escalated';
  submittedDate: string;
  resolutionNote?: string;
}

export interface DataExportRequest {
  id: string;
  requestDate: string;
  format: 'JSON' | 'PDF_ARCHIVE' | 'ABDM_FHIR';
  status: 'Pending' | 'Ready' | 'Expired';
  downloadUrl?: string;
  expiresAt?: string;
  sizeBytes?: number;
}

export interface AccountClosureRequest {
  id: string;
  requestDate: string;
  gracePeriodEndDate: string;
  status: 'Active Grace Period' | 'Cancelled' | 'Executed';
  legalHoldBlocked: boolean;
  reason?: string;
}

// ========================================================
// PHASE 4 DOCTOR PORTAL INTEGRATION TYPES
// ========================================================

export type DoctorVerificationStatus = 'verified' | 'pending' | 'under_review' | 'rejected';

export interface DoctorCredentialDocument {
  id: string;
  name: string;
  documentType: 'Medical Council Registration' | 'Postgraduate Degree' | 'Fellowship Certificate' | 'Government ID';
  fileUrl: string;
  uploadedAt: string;
  verificationStatus: DoctorVerificationStatus;
  remarks?: string;
}

export interface DoctorProfile {
  doctorId: string;
  fullName: string;
  registrationNumber: string;
  stateMedicalCouncil: string;
  qualifications: string[];
  specialties: string[];
  serviceLocation: string;
  hospitalAffiliations: string[];
  verificationStatus: DoctorVerificationStatus;
  verificationRemarks?: string;
  correctionRequests?: { id: string; field: string; issueDescription: string; status: 'open' | 'addressed' }[];
  mfaEnforced: boolean;
  activeSessionsCount: number;
  lastLoginTimestamp: string;
}

export interface DoctorAvailabilitySlot {
  dayOfWeek: 'Monday' | 'Tuesday' | 'Wednesday' | 'Thursday' | 'Friday' | 'Saturday' | 'Sunday';
  startTime: string;
  endTime: string;
  slotDurationMinutes: number;
  consultationMode: 'in_person' | 'async_telemedicine' | 'both';
  isActive: boolean;
}

export interface DoctorScheduleException {
  id: string;
  date: string;
  reason: string;
  isAvailable: boolean;
  overrideHours?: { startTime: string; endTime: string };
}

export interface DoctorAppointmentItem {
  id: string;
  patientId: string;
  patientName: string;
  patientAbha: string;
  patientPhone: string;
  bloodGroup: string;
  date: string;
  timeSlot: string;
  mode: 'in_person' | 'async_telemedicine';
  status: 'scheduled' | 'in_waiting' | 'in_consultation' | 'completed' | 'cancelled' | 'rescheduled';
  chiefComplaint: string;
  followUpStatus: 'none' | 'pending' | 'completed';
  consentId: string;
  notes?: string;
}

export interface AsyncConsultationMessage {
  id: string;
  sender: 'doctor' | 'patient';
  text: string;
  timestamp: string;
  attachments?: { name: string; url: string; fileType: string }[];
}

export interface AsyncConsultation {
  id: string;
  patientId: string;
  patientName: string;
  patientAbha: string;
  doctorId: string;
  chiefComplaint: string;
  intakeHistory: string;
  vitals?: { bp?: string; pulse?: string; temp?: string; spo2?: string };
  status: 'intake_submitted' | 'under_clinical_review' | 'awaiting_patient_reply' | 'completed';
  createdAt: string;
  updatedAt: string;
  messages: AsyncConsultationMessage[];
  consentActive: boolean;
  consentId: string;
}

export type ClinicalNoteStatus = 'draft' | 'finalized' | 'amended';

export interface ClinicalNote {
  id: string;
  consultationId: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  doctorName: string;
  status: ClinicalNoteStatus;
  subjective: string; // Patient complaints & symptom history
  objective: string;   // Physical findings, vital signs, lab observations
  assessment: string;  // Working clinical diagnosis, differential diagnosis
  plan: string;        // Medication therapy, dietary advice, follow-up
  createdAt: string;
  finalizedAt?: string;
  amendedAt?: string;
  amendmentReason?: string;
  version: number;
  digitalSignature: string;
}

export interface DiagnosticInvestigationOrder {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  testName: string;
  category: 'Hematology' | 'Biochemistry' | 'Radiology' | 'Microbiology' | 'Cardiology';
  clinicalRationale: string;
  urgency: 'routine' | 'urgent' | 'stat';
  fastingRequired: boolean;
  status: 'ordered' | 'sample_collected' | 'analyzed' | 'completed';
  orderedAt: string;
  labReportId?: string;
}

export interface ClinicalReferral {
  id: string;
  patientId: string;
  patientName: string;
  referringDoctorId: string;
  referringDoctorName: string;
  targetSpecialty: string;
  targetHospitalOrDoctor: string;
  clinicalSummary: string;
  urgency: 'routine' | 'priority' | 'emergency';
  createdAt: string;
  status: 'issued' | 'acknowledged' | 'completed';
}

export interface AIClinicalFinding {
  findingId: string;
  category: string;
  observation: string;
  confidence: number;
  sourceRecordId: string;
  sourceCitation: string;
  clinicianAction: 'pending' | 'accepted' | 'corrected' | 'rejected';
  clinicianCorrectionNote?: string;
}

export interface AIClinicalReview {
  id: string;
  patientId: string;
  patientName: string;
  doctorId: string;
  summaryGenerated: string;
  findings: AIClinicalFinding[];
  clinicianReviewed: boolean;
  clinicianReviewedAt?: string;
  provenanceTrail: {
    timestamp: string;
    actor: string;
    action: string;
    previousText?: string;
    updatedText?: string;
  }[];
}

export interface AuthorizedPatientContext {
  patientId: string;
  patientName: string;
  abhaId: string;
  age: number;
  gender: string;
  bloodGroup: string;
  consentRecord: ConsentRecord;
  isConsentActive: boolean;
  authorizedItems: string[];
  permittedActions: ('view' | 'download' | 'share' | 'extract_ai')[];
  records: HealthRecord[];
  accessLogs: ConsentAccessLog[];
}

// ========================================================
// PHASE 5 LABORATORY PORTAL INTEGRATION TYPES
// ========================================================

export type LabVerificationStatus = 'verified' | 'pending' | 'under_review' | 'rejected';

export interface LabEvidenceDocument {
  id: string;
  name: string;
  documentType: 'NABL Certificate' | 'ICMR Registration' | 'ISO 15189' | 'Bio-Medical Waste Authorization' | 'Director Medical Registration';
  fileUrl: string;
  uploadedAt: string;
  verificationStatus: LabVerificationStatus;
  remarks?: string;
}

export interface LabOrganizationProfile {
  organizationId: string;
  organizationName: string;
  nablAccreditationNumber: string;
  nablScopeValidity: string;
  approvedServiceScope: string[];
  location: {
    address: string;
    city: string;
    pinCode: string;
    state: string;
    phone: string;
    emergencyHotline: string;
  };
  verificationStatus: LabVerificationStatus;
  verificationRemarks?: string;
  correctionRequests?: { id: string; field: string; issueDescription: string; status: 'open' | 'addressed' }[];
  chiefPathologistName: string;
  chiefPathologistRegNo: string;
  activeAnalyzersCount: number;
}

export interface LabCatalogTest {
  id: string;
  testCode: string;
  testName: string;
  category: 'Hematology' | 'Biochemistry' | 'Microbiology' | 'Molecular Diagnostics' | 'Immunology' | 'Histopathology';
  specimenType: 'Whole Blood (EDTA)' | 'Serum' | 'Plasma (Fluoride)' | 'Urine' | 'Swab' | 'CSF';
  turnaroundTimeHours: number;
  fastingRequired: boolean;
  eligibilityPrepInstructions: string;
  standardPrice: number;
  schemePrice?: number;
  isAvailable: boolean;
  version: number;
  updatedAt: string;
}

export interface LabTestPackage {
  id: string;
  packageName: string;
  description: string;
  includedTestIds: string[];
  includedTestNames: string[];
  standardPrice: number;
  discountedPrice: number;
  isAvailable: boolean;
}

export interface LabBookingItem {
  id: string;
  requisitionId: string;
  patientId: string;
  patientName: string;
  patientAbhaMasked: string;
  age: number;
  gender: string;
  patientPhone: string;
  referringDoctor: string;
  testIds: string[];
  testNames: string[];
  scheduledDate: string;
  timeSlot: string;
  bookingType: 'in_lab' | 'home_collection';
  paymentStatus: 'paid' | 'pending_at_counter' | 'scheme_preauthorized';
  bookingStatus: 'booked' | 'specimen_collected' | 'processing' | 'completed' | 'rescheduled' | 'cancelled';
  cancellationReason?: string;
  clinicalNotes?: string;
}

export type SpecimenStatusStage =
  | 'collection'
  | 'labeling'
  | 'transfer'
  | 'acceptance'
  | 'rejection'
  | 'recollection';

export interface SpecimenTimelineEvent {
  id: string;
  stage: SpecimenStatusStage;
  timestamp: string;
  responsibleStaffName: string;
  staffRole: 'Phlebotomist' | 'Accessioning Technician' | 'Lab Technologist' | 'Pathologist';
  barcodeId: string;
  temperatureCelsius?: number;
  tubeType: string;
  notes?: string;
}

export interface SpecimenTrackingRecord {
  id: string;
  bookingId: string;
  barcodeId: string;
  patientName: string;
  testNames: string[];
  currentStage: SpecimenStatusStage;
  timeline: SpecimenTimelineEvent[];
  rejectionReason?: string;
}

export interface LabResultParameter {
  parameterId: string;
  parameterName: string;
  value: string;
  unit: string;
  referenceInterval: string;
  status: 'normal' | 'low' | 'high' | 'critical';
  isPanicValue?: boolean;
}

export type LabReportStatus =
  | 'sample_accessioned'
  | 'testing_in_progress'
  | 'preliminary_result'
  | 'validated'
  | 'published'
  | 'amended';

export interface LabInvestigationReport {
  id: string;
  bookingId: string;
  patientId: string;
  patientName: string;
  patientAbha: string;
  referringDoctor: string;
  testName: string;
  category: string;
  parameters: LabResultParameter[];
  status: LabReportStatus;
  version: number;
  technicianName: string;
  validatedByPathologistName?: string;
  validatedByPathologistRegNo?: string;
  validatedAt?: string;
  publishedAt?: string;
  amendedAt?: string;
  amendmentReason?: string;
  digitalSignature: string;
  criticalAlertRaised: boolean;
  patientLockerSyncStatus: 'synced' | 'pending';
}

export interface CriticalEscalationTask {
  id: string;
  reportId: string;
  patientName: string;
  patientPhone: string;
  referringDoctor: string;
  referringDoctorPhone: string;
  testName: string;
  criticalParameter: string;
  observedValue: string;
  referenceInterval: string;
  identifiedAt: string;
  escalationStatus: 'escalated_pending_human_call' | 'clinician_acknowledged';
  acknowledgedByClinicianName?: string;
  clinicianPhoneContacted?: string;
  readBackConfirmedAt?: string;
  staffNotes?: string;
  qualifiedHumanStaffName?: string;
}

export interface LabServiceIssue {
  id: string;
  issueType: 'Analyzer Maintenance' | 'Reagent Stockout' | 'Cold-Chain Alert' | 'TAT Breach Warning';
  affectedDepartment: string;
  severity: 'low' | 'medium' | 'high' | 'critical';
  description: string;
  status: 'active' | 'investigating' | 'resolved';
  reportedAt: string;
  resolvedAt?: string;
}

export interface LabStaffMember {
  id: string;
  name: string;
  role: 'Phlebotomist' | 'Accessioning Technician' | 'Medical Lab Technologist' | 'Consultant Pathologist' | 'Lab Director';
  registrationNumber?: string;
  permissions: ('book_test' | 'collect_specimen' | 'enter_results' | 'validate_report' | 'manage_catalog' | 'acknowledge_critical')[];
  isActive: boolean;
}

// ========================================================
// PHASE 6 MEDICATION & EMERGENCY MANAGEMENT TYPES
// ========================================================

export type DoseReportingState =
  | 'taken'
  | 'skipped'
  | 'missed'
  | 'delayed'
  | 'partial'
  | 'uncertain'
  | 'unreported';

export interface DoseReportLog {
  id: string;
  medicationId: string;
  scheduledTime: string;
  reportedTime: string;
  state: DoseReportingState;
  patientReason?: string;
  doseQuantityTaken?: string;
}

export interface MedicationSchedule {
  slotName: 'Morning' | 'Afternoon' | 'Evening' | 'Night' | 'Custom';
  time: string;
  mealRelation: 'before_meal' | 'after_meal' | 'with_meal' | 'empty_stomach';
}

export interface MedicationConcern {
  id: string;
  medicationId: string;
  reportedDate: string;
  severity: 'mild' | 'moderate' | 'severe';
  symptomDescription: string;
  clinicianNotified: boolean;
}

export interface MedicationEducationalInfo {
  purpose: string;
  mechanism: string;
  foodInteractions: string[];
  storageInstructions: string;
  commonSideEffects: string[];
}

export interface PatientMedicationItem {
  id: string;
  patientId: string;
  name: string;
  genericName: string;
  strength: string;
  form: 'tablet' | 'capsule' | 'syrup' | 'injection' | 'inhaler' | 'drops';
  status: 'active' | 'completed' | 'discontinued';
  prescribingDoctor: string;
  prescribingHospital: string;
  startDate: string;
  endDate?: string;
  schedules: MedicationSchedule[];
  doseLogs: DoseReportLog[];
  totalPillStock: number;
  pillsRemaining: number;
  refillThreshold: number;
  refillAlertActive: boolean;
  reminderPreferences: {
    push: boolean;
    sms: boolean;
    whatsapp: boolean;
    maskSensitiveName: boolean;
  };
  concerns: MedicationConcern[];
  educationalInfo: MedicationEducationalInfo;
}

export interface EmergencyDisclosureToggles {
  showBloodGroup: boolean;
  showAllergies: boolean;
  showChronicConditions: boolean;
  showCurrentMedications: boolean;
  showEmergencyContacts: boolean;
  showOrganDonor: boolean;
  showAdvanceDirectives: boolean;
}

export interface EmergencyTokenRecord {
  tokenId: string;
  patientId: string;
  createdAt: string;
  expiresAt: string;
  status: 'active' | 'rotated' | 'revoked';
  rotationCount: number;
  qrPayloadUrl: string;
}

export interface EmergencyBreakGlassSession {
  sessionId: string;
  tokenId: string;
  patientId: string;
  patientNameMasked: string;
  clinicianId: string;
  clinicianName: string;
  clinicianRole: 'ER Physician' | 'Paramedic' | 'Trauma Surgeon' | 'Intensivist';
  registrationNumber: string;
  organizationName: string;
  mfaVerified: boolean;
  explicitJustification: string;
  legalAttestationSigned: boolean;
  accessGrantedAt: string;
  accessExpiresAt: string;
  isExpired: boolean;
  grantedScope: string[];
  ipAddress: string;
}

export interface EmergencyAccessAuditItem {
  id: string;
  timestamp: string;
  clinicianName: string;
  clinicianRole: string;
  organization: string;
  justification: string;
  scopeGranted: string[];
  sessionDurationMinutes: number;
  accessExpiredAt: string;
  status: 'granted' | 'expired' | 'revoked';
}

// ========================================================
// PHASE 7 ADMINISTRATOR GOVERNANCE PORTAL TYPES
// ========================================================

export type AdminScopeRole =
  | 'SUPER_ADMIN'
  | 'CLINICAL_VERIFIER'
  | 'SECURITY_OFFICER'
  | 'SUPPORT_LEAD'
  | 'FINANCE_AUDITOR'
  | 'AI_GOVERNANCE_REVIEWER';

export interface AdminStaffAccount {
  id: string;
  name: string;
  email: string;
  clearanceLevel: 'Level 1' | 'Level 2' | 'Level 3' | 'Level 4' | 'Level 5 (National Super Admin)';
  assignedRoles: AdminScopeRole[];
  mfaEnforced: boolean;
  activeSessions: number;
  lastLogin: string;
  status: 'Active' | 'Suspended' | 'Offboarded';
}

export type SeparationOfDutiesActionType =
  | 'PERMANENT_REVOCATION'
  | 'FINANCIAL_REFUND_RELEASE'
  | 'LEGAL_HOLD_ATTACH'
  | 'LEGAL_HOLD_RELEASE'
  | 'MODEL_PROD_DEPLOY'
  | 'MODEL_ROLLBACK'
  | 'MANUAL_IDENTITY_REBIND'
  | 'EMERGENCY_CONTAINMENT';

export interface SeparationOfDutiesApproval {
  id: string;
  actionType: SeparationOfDutiesActionType;
  title: string;
  targetEntityId: string;
  targetEntityType: 'Doctor' | 'Laboratory' | 'Hospital' | 'PatientAccount' | 'PaymentTransaction' | 'AIModel' | 'LegalHold';
  makerId: string;
  makerName: string;
  makerRole: AdminScopeRole;
  makerNotes: string;
  requestedAt: string;
  checkerId?: string;
  checkerName?: string;
  checkerRole?: AdminScopeRole;
  checkerNotes?: string;
  decidedAt?: string;
  status: 'pending' | 'approved' | 'rejected';
  auditToken: string;
}

export interface ProfessionalVerificationQueueItem {
  id: string;
  applicantType: 'Doctor' | 'Laboratory' | 'Hospital';
  name: string;
  licenseNumber: string;
  councilOrAccreditationBody: string;
  institution: string;
  contactEmail: string;
  contactPhone: string;
  submittedDate: string;
  status: 'Pending' | 'Verified' | 'Rejected' | 'Restricted' | 'Under Appeal';
  documents: {
    name: string;
    type: string;
    url: string;
    verified: boolean;
  }[];
  restrictionReason?: string;
  appealNotes?: string;
  appealSubmittedDate?: string;
  renewalDueDate: string;
  reviewedBy?: string;
}

export interface PatientSupportCaseItem {
  id: string;
  caseType: 'account_recovery' | 'identity_conflict' | 'delegated_access_dispute' | 'complaint_history';
  maskedPatientIdentifier: string;
  patientPhoneMasked: string;
  priority: 'low' | 'medium' | 'high' | 'critical';
  title: string;
  description: string;
  openedDate: string;
  status: 'Open' | 'In Investigation' | 'Awaiting Dual Approval' | 'Resolved' | 'Closed';
  assignedTo: string;
  restrictedClinicalAccess: boolean; // MUST ALWAYS BE TRUE - support staff never see health records
  resolutionNotes?: string;
}

export interface PrivacySecurityIncidentItem {
  id: string;
  category: 'Security Incident' | 'Privacy Rights Request' | 'Access Breach Investigation' | 'Anomalous Break-Glass';
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  title: string;
  details: string;
  detectedAt: string;
  affectedEntityIdMasked: string;
  containmentStatus: 'Quarantine Active' | 'Investigating' | 'Contained' | 'Resolved';
  containmentActionsTaken: string[];
  patientNotificationDispatched: boolean;
  patientNotificationDate?: string;
  investigatorName: string;
}

export interface FinancialDisputeItem {
  id: string;
  transactionRef: string;
  gateway: 'Razorpay' | 'UPI' | 'Stripe' | 'National Health Payment Gateway';
  gatewayRefundId?: string;
  amount: number;
  currency: string;
  patientNameMasked: string;
  providerName: string;
  disputeReason: string;
  paymentStatus: 'Captured' | 'Disputed' | 'Refund Pending' | 'Refund Reconciled' | 'Chargeback Rejected';
  gatewayVerifiedRefundStatus: 'None' | 'Pending Gateway Confirmation' | 'Settled & Verified' | 'Failed at Gateway';
  reconciliationMatched: boolean;
  dateLogged: string;
  resolvedDate?: string;
}

export interface AIGovernanceModelRecord {
  id: string;
  modelName: string;
  version: string;
  baseArchitecture: string;
  clinicalDomain: 'General Triage' | 'Lab Ingestion OCR' | 'Radiology Summarization' | 'Pharmacovigilance';
  status: 'Active Production' | 'Staging Evaluation' | 'Deprecated' | 'Rolled Back';
  safetyScorePercent: number;
  hallucinationRatePercent: number;
  citationFaithfulnessPercent: number;
  toxicityScore: number;
  lastSafetyAuditDate: string;
  releasedByMaker: string;
  approvedByChecker: string;
  rollbackTargetVersion?: string;
}

export interface AIGovernanceKnowledgeBaseRecord {
  id: string;
  name: string;
  version: string;
  sourceStandard: 'ICD-11 (WHO)' | 'SNOMED-CT India' | 'LOINC Lab Standards' | 'CDSCO National Drug Register';
  totalEmbeddingsChunks: number;
  lastSyncedDate: string;
  checksumSha256: string;
  status: 'Active Synchronized' | 'Re-indexing' | 'Stale Review';
}

export interface ServiceContinuityIncidentItem {
  id: string;
  serviceName: string;
  serviceLayer: 'ABDM M1/M2 Gateway' | 'SMS OTP Delivery' | 'Health Locker Storage' | 'AI Inference Node' | 'Database Cluster';
  status: 'Operational' | 'Degraded Performance' | 'Partial Outage' | 'Under Maintenance';
  uptimeLast30DaysPercent: number;
  currentLatencyMs: number;
  activeFailover: boolean;
  incidentSummary?: string;
}

export interface SystemNotificationTemplateItem {
  id: string;
  channel: 'SMS' | 'WhatsApp' | 'In-App Push' | 'Email';
  templateName: string;
  category: 'Critical Safety Alert' | 'Consent Expiry Notice' | 'Vaccine Reminder' | 'System Maintenance';
  contentMasked: string;
  dltRegistered: boolean;
  approvedByAdmin: boolean;
  lastUpdated: string;
}

export interface RetentionPolicyRecord {
  id: string;
  dataCategory: 'Diagnostic Reports' | 'Inpatient Clinical Notes' | 'Access & Audit Trails' | 'Financial & Billing' | 'Temporary Session Telemetry';
  retentionPeriodYears: number;
  legalBasis: string;
  autoPurgeMode: 'Cryptographic Shredding' | 'Anonymized Archival' | 'Regulatory Escrow';
  activeLegalHoldsCount: number;
  lastExecutionDate: string;
}

export interface LegalHoldRecord {
  id: string;
  courtOrAgencyReference: string;
  custodianEntityId: string;
  custodianEntityType: 'Patient' | 'Doctor' | 'Laboratory' | 'Hospital Facility';
  reason: string;
  recordsFrozenCount: number;
  issuedByOfficer: string;
  issuedDate: string;
  status: 'Active Frozen' | 'Released';
}

export interface CryptographicDisposalCert {
  disposalId: string;
  disposalDate: string;
  method: 'NIST SP 800-88 Rev. 1 Cryptographic Wipe';
  recordsDisposedCount: number;
  sha256VerificationHash: string;
  disposalOfficer1: string;
  disposalOfficer2: string;
  certificatePdfUrl: string;
}

export interface PrivacySafeAnalyticsSummary {
  period: string;
  activePatientsAggregated: number;
  verifiedDoctorsCount: number;
  verifiedLaboratoriesCount: number;
  accreditedHospitalsCount: number;
  activeConsentGrants: number;
  totalEmergencyQRsIssued: number;
  emergencyBreakGlassIncidents: number;
  abdmLinkedAccounts: number;
  dailyConsultationsCompleted: number;
  totalFinancialVolumeRupees: number;
}



