/**
 * AAROVYA PHASE 11 — SYNTHETIC TEST DATA FIXTURES
 * Strictly synthetic, de-identified testing data. Contains no real personal or medical information.
 */

export const SYNTHETIC_USERS = {
  patient1: {
    id: "usr-p-9001",
    fullName: "Aarav Sharma",
    email: "aarav.sharma.test@aarovya.internal",
    phone: "+919876543210",
    role: "PATIENT",
    abhaAddress: "aarav9001@abdm",
    abhaNumber: "91-9001-4321-0987",
    dateOfBirth: "1988-06-15",
    gender: "MALE",
    bloodGroup: "O+",
    status: "ACTIVE"
  },
  patient2: {
    id: "usr-p-9002",
    fullName: "Priya Patel",
    email: "priya.patel.test@aarovya.internal",
    phone: "+919876543211",
    role: "PATIENT",
    abhaAddress: "priya9002@abdm",
    abhaNumber: "91-9002-4321-0988",
    dateOfBirth: "1994-11-20",
    gender: "FEMALE",
    bloodGroup: "B+",
    status: "ACTIVE"
  },
  doctor1: {
    id: "usr-d-4001",
    fullName: "Dr. Rajesh Rao",
    email: "dr.rajesh.rao@aarovya.internal",
    phone: "+919876543220",
    role: "DOCTOR",
    specialty: "Cardiology",
    regNumber: "MCI-MH-2012-7890",
    council: "Maharashtra Medical Council",
    verificationStatus: "VERIFIED",
    consultationModes: ["IN_PERSON", "VIDEO"],
    consultationFee: 800
  },
  doctor2: {
    id: "usr-d-4002",
    fullName: "Dr. Ananya Sen",
    email: "dr.ananya.sen@aarovya.internal",
    phone: "+919876543221",
    role: "DOCTOR",
    specialty: "General Medicine",
    regNumber: "MCI-DL-2018-4567",
    council: "Delhi Medical Council",
    verificationStatus: "PENDING_VERIFICATION",
    consultationModes: ["IN_PERSON"],
    consultationFee: 500
  },
  laboratory1: {
    id: "usr-l-8001",
    fullName: "Vikram Malhotra (Lab Director)",
    email: "lab.director@aarovya.internal",
    phone: "+919876543230",
    role: "LABORATORY",
    organizationName: "Aarogya Clinical Diagnostics Lab",
    nablAccreditationNo: "NABL-MC-2022-9988",
    verificationStatus: "VERIFIED",
    serviceScope: ["HEMATOLOGY", "BIOCHEMISTRY", "PATHOLOGY", "MICROBIOLOGY"]
  },
  admin1: {
    id: "usr-a-1001",
    fullName: "Meera Nair",
    email: "meera.nair.admin@aarovya.internal",
    phone: "+919876543240",
    role: "ADMINISTRATOR",
    adminLevel: "SUPER_ADMIN",
    mfaEnabled: true
  }
};

export const SYNTHETIC_DOCUMENTS = [
  {
    id: "doc-med-001",
    patientId: "usr-p-9001",
    title: "Complete Blood Count (CBC) Panel",
    category: "LAB_REPORT",
    fileType: "application/pdf",
    fileName: "synthetic_cbc_2026.pdf",
    fileSizeBytes: 145020,
    sha256Hash: "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855",
    merkleRoot: "7d793037a0760186574b0282f2f435e70d73a4e28b717aa39be4cb833b591dd0",
    uploadDate: "2026-10-14T10:30:00Z",
    extractedText: "Hemoglobin: 14.2 g/dL (Normal: 13.0-17.0). WBC Count: 6,800 /mcL (Normal: 4,000-11,000). Platelet Count: 245,000 /mcL. Fasting Glucose: 92 mg/dL. Impression: Normal hematological indices.",
    isProcessed: true,
    isIndexed: true,
    ocrConfidence: 0.98
  },
  {
    id: "doc-med-002",
    patientId: "usr-p-9001",
    title: "Chest X-Ray PA View",
    category: "RADIOLOGY",
    fileType: "application/dicom",
    fileName: "chest_xray_synthetic.dcm",
    fileSizeBytes: 2048500,
    sha256Hash: "ca978112ca1bbdcafac231b39a23dc4da786eff8147c4e72b9807785afee48bb",
    merkleRoot: "5e884898da28047151d0e56f8dc6292773603d0d6aabbdd62a11ef721d1542d8",
    uploadDate: "2026-10-20T14:15:00Z",
    extractedText: "Chest PA View: Lung fields clear. Cardiac shadow normal. Costophrenic angles sharp. Bony thoracic cage intact. Impression: Normal chest radiograph.",
    isProcessed: true,
    isIndexed: true,
    ocrConfidence: 0.95
  }
];

export const SYNTHETIC_CONSENTS = [
  {
    id: "cst-grt-001",
    patientId: "usr-p-9001",
    doctorOrFacilityId: "usr-d-4001",
    scope: ["VIEW_PRESCRIPTIONS", "VIEW_LAB_REPORTS", "VIEW_VITALS"],
    purpose: "Cardiological consultation and longitudinal treatment evaluation",
    status: "ACTIVE",
    grantedAt: "2026-10-01T09:00:00Z",
    expiresAt: "2026-12-31T23:59:59Z",
    revokedAt: null
  },
  {
    id: "cst-grt-002",
    patientId: "usr-p-9001",
    doctorOrFacilityId: "usr-d-4002",
    scope: ["VIEW_ALL_RECORDS"],
    purpose: "Second opinion",
    status: "REVOKED",
    grantedAt: "2026-09-01T09:00:00Z",
    expiresAt: "2026-09-30T23:59:59Z",
    revokedAt: "2026-09-15T11:20:00Z"
  }
];

export const SYNTHETIC_APPOINTMENTS = [
  {
    id: "apt-slot-101",
    patientId: "usr-p-9001",
    doctorId: "usr-d-4001",
    appointmentDate: "2026-12-05",
    timeSlot: "10:00 AM - 10:30 AM",
    mode: "IN_PERSON",
    status: "CONFIRMED",
    reason: "Routine cardiovascular annual follow-up",
    feeAmount: 800,
    paymentStatus: "PAID"
  }
];

export const SYNTHETIC_SPECIMEN_EVENTS = [
  {
    specimenId: "spc-bar-7701",
    bookingId: "bk-lab-5001",
    patientId: "usr-p-9001",
    testName: "Lipid Profile Comprehensive",
    status: "COLLECTED",
    timestamp: "2026-11-20T08:00:00Z",
    operator: "Technician Sunil K.",
    notes: "Fasting 12 hours verified. Specimen collected into EDTA/gel tube."
  },
  {
    specimenId: "spc-bar-7701",
    bookingId: "bk-lab-5001",
    patientId: "usr-p-9001",
    testName: "Lipid Profile Comprehensive",
    status: "RECEIVED_IN_LAB",
    timestamp: "2026-11-20T09:30:00Z",
    operator: "Lab Receiver Deepa R.",
    notes: "Temperature 4°C verified. Barcode scanned successfully."
  },
  {
    specimenId: "spc-bar-7701",
    bookingId: "bk-lab-5001",
    patientId: "usr-p-9001",
    testName: "Lipid Profile Comprehensive",
    status: "REPORT_PUBLISHED",
    timestamp: "2026-11-20T16:00:00Z",
    operator: "Vikram Malhotra (Pathologist)",
    notes: "Automated analysis completed. Total Cholesterol 185 mg/dL. Report signed and published to Locker."
  }
];

export const SYNTHETIC_MEDICATIONS = [
  {
    id: "med-rx-001",
    patientId: "usr-p-9001",
    medicineName: "Amlodipine Besylate",
    dosage: "5 mg",
    frequency: "Once daily, morning",
    route: "Oral",
    startDate: "2026-08-01",
    prescribedBy: "Dr. Rajesh Rao",
    scheduleTimes: ["08:00 AM"],
    adherenceHistory: [
      { date: "2026-11-20", state: "Taken", recordedAt: "2026-11-20T08:15:00Z" },
      { date: "2026-11-21", state: "Taken", recordedAt: "2026-11-21T08:05:00Z" },
      { date: "2026-11-22", state: "Delayed", recordedAt: "2026-11-22T10:30:00Z" }
    ]
  }
];

export const SYNTHETIC_EMERGENCY_PROFILE = {
  patientId: "usr-p-9001",
  fullName: "Aarav Sharma",
  bloodGroup: "O+",
  allergies: ["Penicillin", "Sulfa drugs"],
  chronicConditions: ["Mild Essential Hypertension"],
  currentEmergencyMedications: ["Amlodipine 5mg"],
  emergencyContacts: [
    { name: "Sunita Sharma", relationship: "Spouse", phone: "+919876543299" },
    { name: "Rohit Sharma", relationship: "Brother", phone: "+919876543298" }
  ],
  qrTokens: [
    {
      tokenId: "emg-tok-9911-alpha",
      createdAt: "2026-11-22T08:00:00Z",
      expiresAt: "2026-12-22T08:00:00Z",
      status: "ACTIVE"
    }
  ]
};
