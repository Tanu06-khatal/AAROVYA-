import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Pill,
  Plus,
  Trash2,
  Save,
  FileText,
  CheckCircle2,
  AlertCircle,
  Stethoscope,
  Send,
  MessageSquare,
  Sparkles,
  ClipboardList,
  Activity,
  Share2,
  History,
  Lock,
  ArrowRight,
  ShieldCheck,
  Check,
  Edit3,
  X,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { DoctorService } from '../../services/api';
import {
  mockClinicalNotes,
  mockAsyncConsultations,
  mockAIClinicalReviews,
  mockDiagnosticInvestigationOrders,
  mockClinicalReferrals,
} from '../../data/mockData';
import {
  ClinicalNote,
  AsyncConsultation,
  AIClinicalReview,
  DiagnosticInvestigationOrder,
  ClinicalReferral,
} from '../../types';

interface MedicineRow {
  name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}

type DoctorConsoleTab = 'soap' | 'rx' | 'labs' | 'referrals' | 'ai_review' | 'async_messages';

export const DoctorPrescriptions: React.FC<{ initialTab?: DoctorConsoleTab }> = ({ initialTab = 'soap' }) => {
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  // Active Tab
  const [activeTab, setActiveTab] = useState<DoctorConsoleTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Patient Context
  const [patientName, setPatientName] = useState('Patient1');
  const [patientId, setPatientId] = useState('usr-001');

  // ========================================================
  // 1. SOAP Clinical Note State (Module 6)
  // ========================================================
  const [clinicalNote, setClinicalNote] = useState<ClinicalNote>(mockClinicalNotes[0]);
  const [subjective, setSubjective] = useState(mockClinicalNotes[0].subjective);
  const [objective, setObjective] = useState(mockClinicalNotes[0].objective);
  const [assessment, setAssessment] = useState(mockClinicalNotes[0].assessment);
  const [plan, setPlan] = useState(mockClinicalNotes[0].plan);
  const [amendmentReason, setAmendmentReason] = useState('');
  const [amendModalOpen, setAmendModalOpen] = useState(false);

  // ========================================================
  // 2. Prescription State
  // ========================================================
  const [rxDiagnosis, setRxDiagnosis] = useState('Mild Seasonal Bronchial Inflammation / Post-Viral Recovery');
  const [rxNotes, setRxNotes] = useState('Drink warm water. Moderate 30 min daily walking. Follow up in 2 weeks.');
  const [medicines, setMedicines] = useState<MedicineRow[]>([
    { name: 'Paracetamol 500 mg', dosage: '1 tablet', frequency: 'Twice daily', duration: '5 days', instructions: 'Post meals' },
    { name: 'Atorvastatin 10 mg', dosage: '1 tablet', frequency: 'Once daily at bedtime', duration: '30 days', instructions: 'Lipid stabilization' },
  ]);

  // ========================================================
  // 3. Diagnostic Investigation Orders State
  // ========================================================
  const [orders, setOrders] = useState<DiagnosticInvestigationOrder[]>(mockDiagnosticInvestigationOrders);
  const [testName, setTestName] = useState('');
  const [category, setCategory] = useState<DiagnosticInvestigationOrder['category']>('Biochemistry');
  const [urgency, setUrgency] = useState<DiagnosticInvestigationOrder['urgency']>('routine');
  const [clinicalRationale, setClinicalRationale] = useState('');
  const [fastingRequired, setFastingRequired] = useState(false);

  // ========================================================
  // 4. Clinical Referrals State
  // ========================================================
  const [referrals, setReferrals] = useState<ClinicalReferral[]>(mockClinicalReferrals);
  const [targetSpecialty, setTargetSpecialty] = useState('');
  const [targetHospital, setTargetHospital] = useState('');
  const [referralSummary, setReferralSummary] = useState('');
  const [referralUrgency, setReferralUrgency] = useState<ClinicalReferral['urgency']>('routine');

  // ========================================================
  // 5. AI Review & Provenance State (Module 7)
  // ========================================================
  const [aiReview, setAiReview] = useState<AIClinicalReview>(mockAIClinicalReviews[0]);
  const [correctionNoteMap, setCorrectionNoteMap] = useState<Record<string, string>>({});

  // ========================================================
  // 6. Async Messages State (Module 5)
  // ========================================================
  const [consultation, setConsultation] = useState<AsyncConsultation>(mockAsyncConsultations[0]);
  const [newDoctorMsg, setNewDoctorMsg] = useState('');

  // Handle SOAP Draft Save
  const handleSaveDraft = async () => {
    try {
      const saved = await DoctorService.saveClinicalNote({
        id: clinicalNote.id,
        patientId,
        patientName,
        subjective,
        objective,
        assessment,
        plan,
        status: 'draft',
      });
      setClinicalNote(saved);
      showToast('Clinical note draft saved successfully', 'success');
    } catch {
      showToast('Failed to save draft note', 'error');
    }
  };

  // Handle SOAP Finalize (Strict: Clinician-led, AI cannot finalize)
  const handleFinalizeNote = async () => {
    try {
      const finalized = await DoctorService.saveClinicalNote({
        id: clinicalNote.id,
        patientId,
        patientName,
        subjective,
        objective,
        assessment,
        plan,
        status: 'finalized',
      });
      setClinicalNote(finalized);
      showToast('Clinical note finalized and cryptographically signed!', 'success');
    } catch {
      showToast('Failed to finalize note', 'error');
    }
  };

  // Handle SOAP Amendment
  const handleConfirmAmendment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amendmentReason) return;
    try {
      const amended = await DoctorService.saveClinicalNote({
        id: clinicalNote.id,
        patientId,
        patientName,
        subjective,
        objective,
        assessment,
        plan,
        status: 'amended',
        amendmentReason,
      });
      setClinicalNote(amended);
      setAmendModalOpen(false);
      showToast(`Clinical note amended to Version ${amended.version}`, 'success');
    } catch {
      showToast('Failed to amend clinical note', 'error');
    }
  };

  // Prescription Handlers
  const addMedicineRow = () => {
    setMedicines([...medicines, { name: '', dosage: '1 tablet', frequency: 'Once daily', duration: '5 days', instructions: 'After food' }]);
  };

  const removeMedicineRow = (index: number) => {
    setMedicines(medicines.filter((_, i) => i !== index));
  };

  const handleIssuePrescription = (e: React.FormEvent) => {
    e.preventDefault();
    showToast(`Prescription digitally signed and dispatched to ${patientName}'s AAROVYA Locker!`, 'success');
  };

  // Order Lab Test Handler
  const handleOrderInvestigation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!testName) return;
    try {
      const newOrder = await DoctorService.orderInvestigation({
        patientId,
        patientName,
        testName,
        category,
        urgency,
        clinicalRationale: clinicalRationale || 'Routine clinical workup',
        fastingRequired,
      });
      setOrders([newOrder, ...orders]);
      setTestName('');
      setClinicalRationale('');
      showToast(`Investigation "${testName}" ordered successfully!`, 'success');
    } catch {
      showToast('Failed to order diagnostic investigation', 'error');
    }
  };

  // Specialist Referral Handler
  const handleSubmitReferral = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetSpecialty || !targetHospital) return;
    try {
      const newRef = await DoctorService.submitClinicalReferral({
        patientId,
        patientName,
        targetSpecialty,
        targetHospitalOrDoctor: targetHospital,
        clinicalSummary: referralSummary || 'Specialist consultation requested',
        urgency: referralUrgency,
      });
      setReferrals([newRef, ...referrals]);
      setTargetSpecialty('');
      setTargetHospital('');
      setReferralSummary('');
      showToast('Clinical referral generated and transmitted!', 'success');
    } catch {
      showToast('Failed to submit clinical referral', 'error');
    }
  };

  // AI Review Handler (Provenance & Clinician override)
  const handleAIFindingAction = async (findingId: string, action: 'accepted' | 'corrected' | 'rejected') => {
    const note = correctionNoteMap[findingId] || undefined;
    try {
      const updated = await DoctorService.updateAIFinding(aiReview.id, findingId, action, note);
      setAiReview({ ...updated });
      showToast(`Finding marked as ${action}. Provenance log updated.`, 'info');
    } catch {
      showToast('Failed to update AI finding', 'error');
    }
  };

  // Async Message Handler
  const handleSendAsyncMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDoctorMsg.trim()) return;
    try {
      const updated = await DoctorService.sendConsultationMessage(consultation.id, newDoctorMsg.trim(), 'doctor');
      setConsultation({ ...updated });
      setNewDoctorMsg('');
      showToast('Message dispatched to patient', 'success');
    } catch {
      showToast('Failed to send consultation message', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Clinical Consultation & Documentation Console"
        subtitle="Manage SOAP notes, prescriptions, laboratory diagnostic orders, referrals, and AI findings review"
        showBack
        backTo="/doctor/dashboard"
      />

      {/* Patient Clinical Header Bar */}
      <div className="p-4 sm:p-5 rounded-2xl !bg-white border-[1.5px] border-borderLight border-l-4 border-l-primary shadow-card flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-[#0369A1] to-[#0284C7] text-white font-black flex items-center justify-center text-sm shadow-xs">
            {patientName.split(' ').map((n) => n[0]).join('')}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="font-extrabold text-navy text-base">{patientName}</h3>
              <span className="text-[10.5px] font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-danger border border-rose-200">
                B+
              </span>
              <span className="text-[10.5px] font-semibold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                Active Consent
              </span>
            </div>
            <p className="text-[13px] text-textSecondary mt-1">
              ABHA ID: <strong className="font-mono text-navy bg-sky-50 px-2 py-0.5 rounded border border-sky-200">ABHA-8291-0428</strong> • Session Mode: <strong className="text-primary">Asynchronous Telemedicine & OPD</strong>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 self-end sm:self-center">
          <Button
            size="sm"
            variant="outline"
            onClick={() => navigate('/doctor/patient-records')}
            className="text-xs"
          >
            Open Diagnostic Vault
          </Button>
        </div>
      </div>

      {/* Console Navigation Tabs */}
      <div className="bg-surface border-[1.5px] border-borderLight rounded-2xl p-1.5 shadow-card flex items-center gap-1.5 overflow-x-auto hide-scrollbar text-xs sm:text-sm">
        {[
          { id: 'soap', label: 'SOAP Clinical Notes', icon: FileText },
          { id: 'rx', label: 'Prescription Writer', icon: Pill },
          { id: 'labs', label: 'Diagnostic Lab Orders', icon: Activity },
          { id: 'referrals', label: 'Specialist Referrals', icon: Share2 },
          { id: 'ai_review', label: 'AI Review & Provenance', icon: Sparkles },
          { id: 'async_messages', label: 'Async Intake & Messaging', icon: MessageSquare },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl font-semibold border transition-all whitespace-nowrap ${
                isActive
                  ? 'bg-primary text-white border-primary shadow-xs font-bold'
                  : 'bg-surfaceElevated border-borderLight/90 text-textPrimary hover:text-primary hover:bg-primary-50 hover:border-primary/40'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-primary'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ========================================================
          TAB 1: SOAP CLINICAL NOTES (MODULE 6)
      ======================================================== */}
      {activeTab === 'soap' && (
        <div className="bg-surface rounded-2xl border-2 border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-borderLight gap-3">
            <div>
              <div className="flex items-center gap-2">
                <h4 className="font-extrabold text-navy text-base">SOAP Clinical Documentation</h4>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full uppercase ${
                    clinicalNote.status === 'finalized'
                      ? 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      : clinicalNote.status === 'amended'
                      ? 'bg-purple-100 text-purple-800 border border-purple-200'
                      : 'bg-amber-100 text-amber-800 border border-amber-200'
                  }`}
                >
                  {clinicalNote.status} (v{clinicalNote.version})
                </span>
              </div>
              <p className="text-[13px] text-textSecondary mt-0.5">
                Authored by {clinicalNote.doctorName} • Created: {clinicalNote.createdAt}
                {clinicalNote.finalizedAt && ` • Finalized: ${clinicalNote.finalizedAt}`}
              </p>
            </div>

            <div className="flex items-center gap-2">
              {clinicalNote.status === 'draft' ? (
                <>
                  <Button variant="outline" size="sm" leftIcon={<Save className="w-3.5 h-3.5" />} onClick={handleSaveDraft}>
                    Save Draft
                  </Button>
                  <Button variant="primary" size="sm" leftIcon={<Check className="w-3.5 h-3.5" />} onClick={handleFinalizeNote}>
                    Finalize & Sign Note
                  </Button>
                </>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                  onClick={() => setAmendModalOpen(true)}
                >
                  Amend Finalized Note
                </Button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-sm items-stretch">
            {/* Subjective */}
            <div className="p-4 rounded-2xl bg-sky-50/65 border-[1.5px] border-sky-200 border-l-4 border-l-sky-600 space-y-2">
              <label className="font-bold text-sky-950 flex items-center gap-1.5 uppercase tracking-wider text-[12.5px]">
                <FileText className="w-4 h-4 text-sky-600" />
                S — Subjective (Patient Narrative & Complaints)
              </label>
              <textarea
                rows={4}
                disabled={clinicalNote.status === 'finalized'}
                value={subjective}
                onChange={(e) => setSubjective(e.target.value)}
                className="w-full p-3 !bg-white border-[1.5px] border-sky-300 rounded-xl text-textPrimary font-medium focus:border-sky-600 transition-all disabled:opacity-70 text-[14px] leading-relaxed"
              />
            </div>

            {/* Objective */}
            <div className="p-4 rounded-2xl bg-emerald-50/65 border-[1.5px] border-emerald-200 border-l-4 border-l-emerald-600 space-y-2">
              <label className="font-bold text-emerald-950 flex items-center gap-1.5 uppercase tracking-wider text-[12.5px]">
                <Activity className="w-4 h-4 text-emerald-600" />
                O — Objective (Vitals, Physical Exam & Verified Labs)
              </label>
              <textarea
                rows={4}
                disabled={clinicalNote.status === 'finalized'}
                value={objective}
                onChange={(e) => setObjective(e.target.value)}
                className="w-full p-3 !bg-white border-[1.5px] border-emerald-300 rounded-xl text-textPrimary font-medium focus:border-emerald-600 transition-all disabled:opacity-70 text-[14px] leading-relaxed"
              />
            </div>

            {/* Assessment */}
            <div className="p-4 rounded-2xl bg-indigo-50/65 border-[1.5px] border-indigo-200 border-l-4 border-l-indigo-600 space-y-2">
              <label className="font-bold text-indigo-950 flex items-center gap-1.5 uppercase tracking-wider text-[12.5px]">
                <Stethoscope className="w-4 h-4 text-indigo-600" />
                A — Assessment (Differential / Definitive Clinical Synthesis)
              </label>
              <textarea
                rows={4}
                disabled={clinicalNote.status === 'finalized'}
                value={assessment}
                onChange={(e) => setAssessment(e.target.value)}
                className="w-full p-3 !bg-white border-[1.5px] border-indigo-300 rounded-xl text-textPrimary font-medium focus:border-indigo-600 transition-all disabled:opacity-70 text-[14px] leading-relaxed"
              />
            </div>

            {/* Plan */}
            <div className="p-4 rounded-2xl bg-violet-50/65 border-[1.5px] border-violet-200 border-l-4 border-l-violet-600 space-y-2">
              <label className="font-bold text-violet-950 flex items-center gap-1.5 uppercase tracking-wider text-[12.5px]">
                <ClipboardList className="w-4 h-4 text-violet-600" />
                P — Plan (Therapeutic, Investigations & Patient Education)
              </label>
              <textarea
                rows={4}
                disabled={clinicalNote.status === 'finalized'}
                value={plan}
                onChange={(e) => setPlan(e.target.value)}
                className="w-full p-3 !bg-white border-[1.5px] border-violet-300 rounded-xl text-textPrimary font-medium focus:border-violet-600 transition-all disabled:opacity-70 text-[14px] leading-relaxed"
              />
            </div>
          </div>

          {/* Cryptographic Digital Signature Footer */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-emerald-950 bg-emerald-50/75 p-4 rounded-2xl border-[1.5px] border-emerald-200">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600 flex-shrink-0" />
              <span>
                Digital Provenance Signature: <strong className="font-mono text-navy">{clinicalNote.digitalSignature}</strong>
              </span>
            </div>
            <div className="text-right font-semibold text-emerald-800">
              <span>Clinician-Led Clinical Decision • AI Assisted Only</span>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: DIGITAL PRESCRIPTION WRITER (MODULE 6)
      ======================================================== */}
      {activeTab === 'rx' && (
        <form onSubmit={handleIssuePrescription} className="!bg-white rounded-2xl border-[1.5px] border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 rounded-2xl bg-sky-50/65 border-[1.5px] border-sky-200 text-xs">
            <div>
              <label className="font-bold text-navy block mb-1.5">Clinical Diagnosis</label>
              <input
                type="text"
                required
                value={rxDiagnosis}
                onChange={(e) => setRxDiagnosis(e.target.value)}
                className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-sky-300 rounded-xl text-navy font-semibold text-xs sm:text-sm"
              />
            </div>

            <div>
              <label className="font-bold text-navy block mb-1.5">General Dietary & Lifestyle Notes</label>
              <input
                type="text"
                value={rxNotes}
                onChange={(e) => setRxNotes(e.target.value)}
                className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-sky-300 rounded-xl text-navy font-semibold text-xs sm:text-sm"
              />
            </div>
          </div>

          {/* Medicines Section */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-extrabold text-navy text-sm uppercase tracking-wider flex items-center gap-2">
                <Pill className="w-4 h-4 text-emerald-600" />
                Prescribed Medications ({medicines.length})
              </h4>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addMedicineRow}
                leftIcon={<Plus className="w-3.5 h-3.5" />}
              >
                Add Medicine
              </Button>
            </div>

            <div className="space-y-3">
              {medicines.map((med, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-2xl bg-emerald-50/45 border-[1.5px] border-emerald-200 border-l-4 border-l-emerald-600 grid grid-cols-1 sm:grid-cols-12 gap-3 text-sm items-end"
                >
                  <div className="sm:col-span-4">
                    <label className="text-[13.5px] font-semibold text-emerald-950 block mb-1.5">
                      Rx #{idx + 1} · Medicine Name & Strength
                    </label>
                    <input
                      type="text"
                      required
                      value={med.name}
                      onChange={(e) => {
                        const updated = [...medicines];
                        updated[idx].name = e.target.value;
                        setMedicines(updated);
                      }}
                      placeholder="e.g. Atorvastatin 20 mg"
                      className="w-full min-h-[42px] px-3 py-2 text-[14px] !bg-white border-[1.5px] border-emerald-300 rounded-xl text-navy font-semibold"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[13.5px] font-semibold text-emerald-950 block mb-1.5">Dosage</label>
                    <input
                      type="text"
                      required
                      value={med.dosage}
                      onChange={(e) => {
                        const updated = [...medicines];
                        updated[idx].dosage = e.target.value;
                        setMedicines(updated);
                      }}
                      className="w-full min-h-[42px] px-3 py-2 text-[14px] !bg-white border-[1.5px] border-emerald-300 rounded-xl text-navy"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[13.5px] font-semibold text-emerald-950 block mb-1.5">Frequency</label>
                    <select
                      value={med.frequency}
                      onChange={(e) => {
                        const updated = [...medicines];
                        updated[idx].frequency = e.target.value;
                        setMedicines(updated);
                      }}
                      className="w-full min-h-[42px] px-3 py-2 text-[14px] !bg-white border-[1.5px] border-emerald-300 rounded-xl text-navy"
                    >
                      <option value="Once daily">Once daily</option>
                      <option value="Twice daily">Twice daily</option>
                      <option value="Thrice daily">Thrice daily</option>
                      <option value="Once at bedtime">Once at bedtime</option>
                      <option value="SOS / As needed">SOS / As needed</option>
                    </select>
                  </div>

                  <div className="sm:col-span-2">
                    <label className="text-[13.5px] font-semibold text-emerald-950 block mb-1.5">Duration</label>
                    <input
                      type="text"
                      required
                      value={med.duration}
                      onChange={(e) => {
                        const updated = [...medicines];
                        updated[idx].duration = e.target.value;
                        setMedicines(updated);
                      }}
                      className="w-full min-h-[42px] px-3 py-2 text-[14px] !bg-white border-[1.5px] border-emerald-300 rounded-xl text-navy"
                    />
                  </div>

                  <div className="sm:col-span-2 flex items-center justify-end gap-2">
                    <button
                      type="button"
                      disabled={medicines.length <= 1}
                      onClick={() => removeMedicineRow(idx)}
                      className="min-h-[42px] min-w-[42px] px-2.5 flex items-center justify-center rounded-xl bg-white border border-rose-200 text-danger hover:bg-rose-50 disabled:opacity-30"
                      aria-label={`Remove medicine ${idx + 1}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-4 border-t border-borderLight flex items-center justify-end gap-3">
            <Button type="submit" variant="primary" size="md" leftIcon={<Send className="w-4 h-4" />}>
              Sign & Dispatch Prescription to Patient Locker
            </Button>
          </div>
        </form>
      )}

      {/* ========================================================
          TAB 3: DIAGNOSTIC LAB ORDERS (MODULE 6)
      ======================================================== */}
      {activeTab === 'labs' && (
        <div className="space-y-6">
          <form onSubmit={handleOrderInvestigation} className="!bg-white rounded-2xl border-[1.5px] border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-4 text-sm">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <h4 className="font-extrabold text-navy text-sm uppercase tracking-wider flex items-center gap-2">
                <Activity className="w-4 h-4 text-primary" />
                Order Diagnostic Laboratory Investigation
              </h4>
              <Badge variant="info">NABL Accredited Protocol</Badge>
            </div>

            <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/55 border-[1.5px] border-sky-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="type-form-label block mb-1.5">Test Name</label>
                  <input
                    type="text"
                    required
                    value={testName}
                    onChange={(e) => setTestName(e.target.value)}
                    placeholder="e.g. High Sensitivity C-Reactive Protein (hs-CRP)"
                    className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-sky-300 rounded-xl text-navy font-semibold"
                  />
                </div>

                <div>
                  <label className="type-form-label block mb-1.5">Diagnostic Category</label>
                  <select
                    value={category}
                    onChange={(e) => setCategory(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-sky-300 rounded-xl text-navy font-semibold"
                  >
                    <option value="Biochemistry">Biochemistry</option>
                    <option value="Hematology">Hematology</option>
                    <option value="Cardiology">Cardiology</option>
                    <option value="Radiology">Radiology</option>
                    <option value="Microbiology">Microbiology</option>
                  </select>
                </div>

                <div>
                  <label className="type-form-label block mb-1.5">Urgency Level</label>
                  <select
                    value={urgency}
                    onChange={(e) => setUrgency(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-sky-300 rounded-xl text-navy font-semibold"
                  >
                    <option value="routine">Routine</option>
                    <option value="urgent">Urgent</option>
                    <option value="stat">STAT / Immediate</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="type-form-label block mb-1.5">Clinical Rationale & Specimen Notes</label>
                <textarea
                  rows={2}
                  value={clinicalRationale}
                  onChange={(e) => setClinicalRationale(e.target.value)}
                  placeholder="Diagnostic hypothesis or monitoring indication..."
                  className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-sky-300 rounded-xl text-navy"
                />
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
              <label className="flex items-center gap-2 cursor-pointer text-textPrimary font-semibold text-xs sm:text-sm px-3 py-2 rounded-xl bg-amber-50/70 border border-amber-200">
                <input
                  type="checkbox"
                  checked={fastingRequired}
                  onChange={(e) => setFastingRequired(e.target.checked)}
                  className="rounded text-primary"
                />
                <span>12-Hour Overnight Fasting Required</span>
              </label>

              <Button type="submit" variant="primary" size="md" leftIcon={<Plus className="w-4 h-4" />}>
                Submit Investigation Order
              </Button>
            </div>
          </form>

          {/* Active Orders List */}
          <div className="!bg-white rounded-2xl border-[1.5px] border-borderLight border-t-4 border-t-primary p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <h4 className="font-extrabold text-navy text-sm uppercase tracking-wider">
                Diagnostic Orders History for this Patient ({orders.length})
              </h4>
              <div className="flex items-center gap-3 text-[11px] font-semibold">
                <span className="inline-flex items-center gap-1 text-emerald-700"><span className="w-2 h-2 rounded-full bg-emerald-500" /> Routine</span>
                <span className="inline-flex items-center gap-1 text-amber-700"><span className="w-2 h-2 rounded-full bg-amber-500" /> Urgent</span>
                <span className="inline-flex items-center gap-1 text-rose-700"><span className="w-2 h-2 rounded-full bg-rose-600" /> STAT</span>
              </div>
            </div>
            <div className="space-y-3">
              {orders.map((ord) => {
                const urgencyCard =
                  ord.urgency === 'stat'
                    ? 'bg-rose-50/85 border-rose-300 border-l-4 border-l-rose-600'
                    : ord.urgency === 'urgent'
                    ? 'bg-amber-50/80 border-amber-300 border-l-4 border-l-amber-500'
                    : 'bg-emerald-50/65 border-emerald-200 border-l-4 border-l-emerald-600';
                const urgencyBadge =
                  ord.urgency === 'stat'
                    ? 'bg-rose-600 text-white'
                    : ord.urgency === 'urgent'
                    ? 'bg-amber-500 text-white'
                    : 'bg-emerald-600 text-white';
                const statusBadge =
                  ord.status === 'completed'
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : ord.status === 'sample_collected' || ord.status === 'analyzed'
                    ? 'bg-sky-100 text-sky-800 border-sky-300'
                    : 'bg-white text-amber-900 border-amber-300';
                return (
                  <div
                    key={ord.id}
                    className={`p-4 rounded-2xl border-[1.5px] ${urgencyCard} flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs shadow-2xs`}
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-navy text-sm">{ord.testName}</span>
                        <span className="px-2.5 py-0.5 rounded-full text-[10.5px] font-bold bg-white text-sky-800 border border-sky-200">
                          {ord.category}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10.5px] font-bold ${urgencyBadge}`}>
                          {ord.urgency.toUpperCase()}
                        </span>
                      </div>
                      <p className="text-textPrimary/85 mt-1.5 font-medium">{ord.clinicalRationale}</p>
                      <span className="text-[11px] text-textSecondary mt-1 block">Ordered: {ord.orderedAt}</span>
                    </div>

                    <span className={`px-3 py-1 rounded-xl border font-bold self-start sm:self-center capitalize ${statusBadge}`}>
                      {ord.status.replace('_', ' ')}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: CLINICAL REFERRALS (MODULE 6)
      ======================================================== */}
      {activeTab === 'referrals' && (
        <div className="space-y-6">
          <form onSubmit={handleSubmitReferral} className="!bg-white rounded-2xl border-[1.5px] border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-4 text-sm">
            <h4 className="font-extrabold text-navy text-sm uppercase tracking-wider pb-3 border-b border-borderLight flex items-center gap-2">
              <Share2 className="w-4 h-4 text-indigo-600" />
              Generate Specialist Clinical Referral
            </h4>

            <div className="p-4 sm:p-5 rounded-2xl bg-indigo-50/55 border-[1.5px] border-indigo-200 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                <div>
                  <label className="type-form-label block mb-1.5">Target Medical Specialty</label>
                  <input
                    type="text"
                    required
                    value={targetSpecialty}
                    onChange={(e) => setTargetSpecialty(e.target.value)}
                    placeholder="e.g. Cardiothoracic Surgery"
                    className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-indigo-300 rounded-xl text-navy font-semibold"
                  />
                </div>

                <div>
                  <label className="type-form-label block mb-1.5">Target Facility / Consultant</label>
                  <input
                    type="text"
                    required
                    value={targetHospital}
                    onChange={(e) => setTargetHospital(e.target.value)}
                    placeholder="e.g. City Heart Institute"
                    className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-indigo-300 rounded-xl text-navy font-semibold"
                  />
                </div>

                <div>
                  <label className="type-form-label block mb-1.5">Referral Urgency</label>
                  <select
                    value={referralUrgency}
                    onChange={(e) => setReferralUrgency(e.target.value as any)}
                    className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-indigo-300 rounded-xl text-navy font-semibold"
                  >
                    <option value="routine">Routine Specialist Review</option>
                    <option value="priority">Priority Evaluation</option>
                    <option value="emergency">Emergency Trauma / ICU Transfer</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="type-form-label block mb-1.5">Clinical Summary & Rationale for Referral</label>
                <textarea
                  rows={3}
                  required
                  value={referralSummary}
                  onChange={(e) => setReferralSummary(e.target.value)}
                  placeholder="Comprehensive summary of clinical findings and requested intervention..."
                  className="w-full px-3.5 py-2.5 !bg-white border-[1.5px] border-indigo-300 rounded-xl text-navy font-medium"
                />
              </div>
            </div>

            <div className="flex justify-end pt-2">
              <Button type="submit" variant="primary" size="md" leftIcon={<Share2 className="w-4 h-4" />}>
                Issue Clinical Referral
              </Button>
            </div>
          </form>

          {/* Existing Referrals */}
          <div className="!bg-white rounded-2xl border-[1.5px] border-borderLight border-t-4 border-t-primary p-6 shadow-card space-y-3 text-sm">
            <h4 className="font-extrabold text-navy text-sm uppercase tracking-wider">
              Issued Referrals ({referrals.length})
            </h4>
            {referrals.map((ref) => {
              const refStyle =
                ref.urgency === 'emergency'
                  ? 'bg-rose-50/85 border-rose-300 border-l-4 border-l-rose-600'
                  : ref.urgency === 'priority'
                  ? 'bg-amber-50/80 border-amber-300 border-l-4 border-l-amber-500'
                  : 'bg-sky-50/75 border-sky-200 border-l-4 border-l-sky-600';
              return (
                <div key={ref.id} className={`p-4 rounded-2xl border-[1.5px] ${refStyle} space-y-1.5`}>
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-navy text-sm">{ref.targetSpecialty}</span>
                    <Badge
                      variant={
                        ref.urgency === 'emergency' ? 'rejected' : ref.urgency === 'priority' ? 'pending' : 'info'
                      }
                    >
                      {ref.urgency.toUpperCase()}
                    </Badge>
                  </div>
                  <p className="text-textPrimary/85 text-xs sm:text-sm">{ref.clinicalSummary}</p>
                  <div className="flex items-center justify-between text-[11.5px] text-textSecondary pt-1.5 border-t border-slate-200/80">
                    <span>Referred to: <strong className="text-navy">{ref.targetHospitalOrDoctor}</strong></span>
                    <span>Issued on {ref.createdAt}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 5: AI REVIEW & PROVENANCE (MODULE 7)
      ======================================================== */}
      {activeTab === 'ai_review' && (
        <div className="space-y-6">
          {/* AI Clinical Summary Banner */}
          <div className="p-6 rounded-3xl bg-gradient-to-r from-sky-50 to-blue-50 border border-sky-200 shadow-xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-sky-800 bg-sky-100 px-3 py-1 rounded-full border border-sky-300">
                <Sparkles className="w-3.5 h-3.5 text-sky-600" />
                Consent-Aware Clinical AI Summary
              </span>
              <span className="text-[11px] text-sky-700 font-medium">
                ABDM Locker Grounding • Zero Autonomous Diagnosis
              </span>
            </div>
            <p className="text-xs sm:text-sm text-navy font-medium leading-relaxed">
              {aiReview.summaryGenerated}
            </p>
          </div>

          {/* Source-Linked Findings with Clinician Override */}
          <div className="bg-surface rounded-2xl border-2 border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-5">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <div>
                <h4 className="font-extrabold text-navy text-base">Source-Linked Clinical Findings</h4>
                <p className="text-[13px] text-textSecondary mt-0.5">
                  Clinician must review and confirm or correct each AI observation. Provenance is preserved.
                </p>
              </div>
            </div>

            <div className="space-y-4">
              {aiReview.findings.map((finding) => {
                const actionBoxStyle =
                  finding.clinicianAction === 'accepted'
                    ? 'bg-emerald-50/75 border-emerald-300 border-l-4 border-l-emerald-600'
                    : finding.clinicianAction === 'corrected'
                    ? 'bg-violet-50/75 border-violet-300 border-l-4 border-l-violet-600'
                    : finding.clinicianAction === 'rejected'
                    ? 'bg-rose-50/75 border-rose-300 border-l-4 border-l-rose-600'
                    : 'bg-sky-50/65 border-sky-200 border-l-4 border-l-sky-600';
                return (
                <div
                  key={finding.findingId}
                  className={`p-5 rounded-2xl border-[1.5px] ${actionBoxStyle} space-y-3 text-xs`}
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-navy text-sm">{finding.category}</span>
                      <span className="text-[10px] font-mono text-sky-700 bg-sky-100 px-2 py-0.5 rounded">
                        Confidence: {(finding.confidence * 100).toFixed(0)}%
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleAIFindingAction(finding.findingId, 'accepted')}
                        className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                          finding.clinicianAction === 'accepted'
                            ? 'bg-emerald-600 text-white'
                            : 'bg-white border border-slate-200 text-emerald-700 hover:bg-emerald-50'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" /> Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAIFindingAction(finding.findingId, 'corrected')}
                        className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                          finding.clinicianAction === 'corrected'
                            ? 'bg-purple-600 text-white'
                            : 'bg-white border border-slate-200 text-purple-700 hover:bg-purple-50'
                        }`}
                      >
                        <Edit3 className="w-3.5 h-3.5" /> Correct
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAIFindingAction(finding.findingId, 'rejected')}
                        className={`px-3 py-1 rounded-lg font-bold flex items-center gap-1 transition-all ${
                          finding.clinicianAction === 'rejected'
                            ? 'bg-rose-600 text-white'
                            : 'bg-white border border-slate-200 text-rose-700 hover:bg-rose-50'
                        }`}
                      >
                        <X className="w-3.5 h-3.5" /> Reject
                      </button>
                    </div>
                  </div>

                  <p className="text-navy font-medium text-xs leading-relaxed">
                    {finding.observation}
                  </p>

                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 text-[11px] text-textSecondary flex items-center justify-between">
                    <span>Citation: <strong className="text-navy">{finding.sourceCitation}</strong></span>
                    <span className="font-mono text-sky-700">Record: {finding.sourceRecordId}</span>
                  </div>

                  {finding.clinicianAction === 'corrected' && (
                    <div className="p-3 bg-purple-50 border border-purple-200 rounded-xl space-y-1.5">
                      <label className="font-bold text-purple-900 block">Clinician Diagnostic Correction Note</label>
                      <input
                        type="text"
                        placeholder="Add clinical clarification or corrected parameter..."
                        value={correctionNoteMap[finding.findingId] || finding.clinicianCorrectionNote || ''}
                        onChange={(e) =>
                          setCorrectionNoteMap({ ...correctionNoteMap, [finding.findingId]: e.target.value })
                        }
                        onBlur={() => handleAIFindingAction(finding.findingId, 'corrected')}
                        className="w-full px-3 py-1.5 bg-white border border-purple-300 rounded-lg text-purple-900 font-medium text-xs"
                      />
                    </div>
                  )}
                </div>
                );
              })}
            </div>

            {/* Provenance Trail Display */}
            <div className="pt-4 border-t border-borderLight space-y-3">
              <h5 className="font-bold text-navy text-xs flex items-center gap-1.5 uppercase tracking-wider">
                <History className="w-3.5 h-3.5 text-primary" />
                Immutable Provenance Trail
              </h5>
              <div className="space-y-2 text-xs">
                {aiReview.provenanceTrail.map((item, idx) => (
                  <div key={idx} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-start justify-between gap-3">
                    <div>
                      <span className="font-bold text-navy block">{item.actor}</span>
                      <p className="text-textSecondary mt-0.5">{item.action}</p>
                    </div>
                    <span className="text-[10px] font-mono text-textSecondary px-2 py-0.5 bg-white rounded border border-slate-200">
                      {item.timestamp}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 6: ASYNCHRONOUS INTAKE & MESSAGING (MODULE 5)
      ======================================================== */}
      {activeTab === 'async_messages' && (
        <div className="bg-surface rounded-2xl border-2 border-borderLight border-t-4 border-t-primary p-6 sm:p-8 shadow-card space-y-6">
          <div className="pb-4 border-b border-borderLight">
            <h4 className="font-extrabold text-navy text-base">Asynchronous Clinical Consultation Room</h4>
            <p className="text-[13px] text-textSecondary mt-0.5">
              Secure store-and-forward intake & messaging. (WebRTC / live video intentionally disabled per clinical spec).
            </p>
          </div>

          {/* Patient Intake Summary */}
          <div className="p-4 sm:p-5 rounded-2xl bg-sky-50/85 border-[1.5px] border-sky-200 border-l-4 border-l-sky-600 space-y-3 text-sm">
            <h5 className="font-bold text-navy text-xs uppercase tracking-wider">Patient Intake & Baseline Vitals</h5>
            <p className="text-navy font-medium leading-relaxed">{consultation.intakeHistory}</p>
            {consultation.vitals && (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 pt-2.5 border-t border-sky-200/80 font-semibold text-textSecondary">
                <div className="px-3 py-1.5 rounded-lg bg-white border border-sky-200">BP: <strong className="text-navy">{consultation.vitals.bp}</strong></div>
                <div className="px-3 py-1.5 rounded-lg bg-white border border-sky-200">Pulse: <strong className="text-navy">{consultation.vitals.pulse}</strong></div>
                <div className="px-3 py-1.5 rounded-lg bg-white border border-sky-200">Temp: <strong className="text-navy">{consultation.vitals.temp}</strong></div>
                <div className="px-3 py-1.5 rounded-lg bg-white border border-sky-200">SpO2: <strong className="text-navy">{consultation.vitals.spo2}</strong></div>
              </div>
            )}
          </div>

          {/* Secure Asynchronous Message Thread */}
          <div className="rounded-2xl border-2 border-slate-200 !bg-white shadow-card overflow-hidden">
            {/* Chat Thread Header Legend */}
            <div className="px-4 sm:px-5 py-2.5 bg-slate-50/80 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs font-semibold">
              <span className="text-textSecondary">Encrypted Consultation Thread</span>
              <div className="flex items-center gap-3">
                <span className="inline-flex items-center gap-1.5 text-[#15803D]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#16A34A]" />
                  Patient
                </span>
                <span className="inline-flex items-center gap-1.5 text-[#0369A1]">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#0EA5E9]" />
                  Doctor
                </span>
              </div>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto p-4 sm:p-5 !bg-white">
              {consultation.messages.map((msg) => {
                const isDoctor = msg.sender === 'doctor';
                return (
                  <div
                    key={msg.id}
                    className={`px-5 py-3.5 max-w-[85%] sm:max-w-lg space-y-1.5 shadow-sm break-words ${
                      isDoctor
                        ? 'ml-auto rounded-[22px] rounded-br-[4px] bg-gradient-to-r from-[#0EA5E9] to-[#0284C7] border-2 border-[#0369A1] text-white'
                        : 'mr-auto rounded-[22px] rounded-bl-[4px] bg-gradient-to-br from-[#DCFCE7] via-[#D1FAE5] to-[#A7F3D0] border-2 border-[#16A34A] text-[#052E16]'
                    }`}
                  >
                    <div
                      className={`flex flex-wrap items-center justify-between gap-2 pb-1 border-b ${
                        isDoctor ? 'border-white/25' : 'border-[#16A34A]/25'
                      }`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <span
                          className={`text-[10.5px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wide flex-shrink-0 ${
                            isDoctor
                              ? 'bg-white/20 text-white border border-white/35'
                              : 'bg-[#16A34A] text-white shadow-2xs'
                          }`}
                        >
                          {isDoctor ? 'Doctor' : 'Patient'}
                        </span>
                        <span
                          className={`text-[13px] font-bold truncate ${
                            isDoctor ? 'text-white' : 'text-[#14532D]'
                          }`}
                        >
                          {isDoctor ? 'Dr. Priya Sharma, MD' : consultation.patientName}
                        </span>
                      </div>
                      <span
                        className={`text-[11px] font-semibold flex-shrink-0 ${
                          isDoctor ? 'text-sky-100' : 'text-[#15803D]'
                        }`}
                      >
                        {msg.timestamp}
                      </span>
                    </div>
                    <p
                      className={`text-[14px] leading-relaxed ${
                        isDoctor ? 'text-white' : 'text-[#052E16] font-medium'
                      }`}
                    >
                      {msg.text}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Dispatch Message Input */}
          <form
            onSubmit={handleSendAsyncMessage}
            className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5 p-2 rounded-2xl border-2 border-[#38BDF8] bg-gradient-to-r from-[#EFF6FF] via-white to-[#ECFDF5] shadow-xs min-w-0"
          >
            <input
              type="text"
              value={newDoctorMsg}
              onChange={(e) => setNewDoctorMsg(e.target.value)}
              placeholder="Type clinical guidance, review findings, or medication advice..."
              className="flex-1 min-w-0 px-4 py-2.5 !bg-white border border-slate-200 rounded-xl text-navy text-[14px] font-medium focus:border-[#0284C7] transition-all min-h-[46px]"
            />
            <button
              type="submit"
              className="flex-shrink-0 whitespace-nowrap min-h-[46px] px-5 py-2.5 rounded-xl bg-gradient-to-r from-[#0EA5E9] to-[#0369A1] hover:from-[#0284C7] hover:to-[#075985] text-white font-bold text-sm inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>Send Guidance</span>
            </button>
          </form>
        </div>
      )}

      {/* Note Amendment Modal */}
      <Modal
        isOpen={amendModalOpen}
        onClose={() => setAmendModalOpen(false)}
        title="Amend Finalized Clinical Note"
        description="Preserve the previous version and supply a mandatory clinical rationale for this amendment"
      >
        <form onSubmit={handleConfirmAmendment} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-navy block mb-1">Reason for Amendment (Mandatory)</label>
            <textarea
              rows={3}
              required
              value={amendmentReason}
              onChange={(e) => setAmendmentReason(e.target.value)}
              placeholder="e.g. Added secondary lipid biomarker findings following review of repeat lab draw..."
              className="w-full px-3 py-2 bg-background border-2 border-borderStrong rounded-xl text-navy font-medium"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAmendModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Confirm & Increment Note Version
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
