import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Clock,
  Check,
  Plus,
  AlertCircle,
  AlertTriangle,
  Pill,
  History,
  BookOpen,
  Info,
  Calendar,
  Layers,
  HelpCircle,
  Bell,
  MessageSquare,
  ShieldCheck,
  Package,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { MedicationService } from '../../services/api';
import {
  PatientMedicationItem,
  DoseReportingState,
  MedicationConcern,
} from '../../types';
import { mockPatientMedications } from '../../data/mockData';

export const MedicineReminder: React.FC = () => {
  const { showToast } = useNotifications();

  // Active Tab: 'active' | 'history' | 'supply' | 'concerns'
  const [activeTab, setActiveTab] = useState<'active' | 'history' | 'supply' | 'concerns'>('active');

  const [medications, setMedications] = useState<PatientMedicationItem[]>(mockPatientMedications);

  // Dose reporting state modal
  const [selectedMedForDose, setSelectedMedForDose] = useState<PatientMedicationItem | null>(null);
  const [selectedSlotTime, setSelectedSlotTime] = useState('08:00 AM');
  const [selectedDoseState, setSelectedDoseState] = useState<DoseReportingState>('taken');
  const [patientDoseReason, setPatientDoseReason] = useState('');
  const [doseQuantity, setDoseQuantity] = useState('1 tablet');

  // Education info modal
  const [educationMed, setEducationMed] = useState<PatientMedicationItem | null>(null);

  // Concern reporting modal
  const [concernMed, setConcernMed] = useState<PatientMedicationItem | null>(null);
  const [concernSeverity, setConcernSeverity] = useState<'mild' | 'moderate' | 'severe'>('mild');
  const [concernDescription, setConcernDescription] = useState('');

  // Add medication modal
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [newMedName, setNewMedName] = useState('');
  const [newStrength, setNewStrength] = useState('10 mg');
  const [newForm, setNewForm] = useState<'tablet' | 'capsule' | 'syrup' | 'inhaler'>('tablet');
  const [newSlotTime, setNewSlotTime] = useState('08:00 AM');
  const [newMealRelation, setNewMealRelation] = useState<'before_meal' | 'after_meal' | 'with_meal' | 'empty_stomach'>('after_meal');
  const [newStock, setNewStock] = useState(30);

  useEffect(() => {
    MedicationService.getMedications('usr-001').then(setMedications);
  }, []);

  const activeMeds = medications.filter((m) => m.status === 'active');
  const historyMeds = medications.filter((m) => m.status !== 'active');

  // Handle Dose Reporting (Module 1)
  const handleOpenDoseReport = (med: PatientMedicationItem, time: string) => {
    setSelectedMedForDose(med);
    setSelectedSlotTime(time);
    setSelectedDoseState('taken');
    setPatientDoseReason('');
    setDoseQuantity('1 tablet');
  };

  const handleConfirmDoseState = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMedForDose) return;

    try {
      const updated = await MedicationService.logDoseState(
        selectedMedForDose.id,
        selectedDoseState,
        selectedSlotTime,
        patientDoseReason || undefined,
        doseQuantity
      );

      setMedications(medications.map((m) => (m.id === updated.id ? updated : m)));
      setSelectedMedForDose(null);

      const stateLabels: Record<DoseReportingState, string> = {
        taken: 'Dose recorded as Taken',
        skipped: 'Dose marked as Skipped with patient reason',
        missed: 'Dose logged as Missed',
        delayed: 'Dose recorded as Delayed',
        partial: 'Dose logged as Partial quantity',
        uncertain: 'Dose logged as Uncertain',
        unreported: 'Unreported',
      };

      showToast(stateLabels[selectedDoseState], 'success');
    } catch {
      showToast('Failed to record dose state', 'error');
    }
  };

  // Handle Side Effect / Concern Reporting
  const handleReportConcern = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!concernMed || !concernDescription) return;

    try {
      const updated = await MedicationService.reportConcern(concernMed.id, {
        medicationId: concernMed.id,
        severity: concernSeverity,
        symptomDescription: concernDescription,
      });

      setMedications(medications.map((m) => (m.id === updated.id ? updated : m)));
      setConcernMed(null);
      setConcernDescription('');
      showToast('Medication concern logged and transmitted to attending clinician', 'info');
    } catch {
      showToast('Failed to report medication concern', 'error');
    }
  };

  // Add Medication
  const handleAddMedication = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMedName) return;

    try {
      const created = await MedicationService.addMedication({
        name: newMedName,
        strength: newStrength,
        form: newForm,
        schedules: [
          {
            slotName: 'Morning',
            time: newSlotTime,
            mealRelation: newMealRelation,
          },
        ],
        totalPillStock: newStock,
        pillsRemaining: newStock,
      });

      setMedications([created, ...medications]);
      setIsAddModalOpen(false);
      setNewMedName('');
      showToast(`Added schedule for ${newMedName}`, 'success');
    } catch {
      showToast('Failed to add medication', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Medication & Dose Management"
          subtitle="Patient-confirmed schedules, explicit intake reporting states, refill supply planning, and educational guidance"
        />

        <Button
          variant="primary"
          size="sm"
          onClick={() => setIsAddModalOpen(true)}
          leftIcon={<Plus className="w-4 h-4" />}
          className="self-start sm:self-auto"
        >
          Add Prescribed Medicine
        </Button>
      </div>

      {/* Primary Navigation Tabs */}
      <div className="bg-surface border-[1.5px] border-borderLight rounded-2xl p-1.5 shadow-card flex items-center gap-1.5 overflow-x-auto hide-scrollbar text-xs sm:text-sm">
        {[
          { id: 'active', label: `Active Regimen (${activeMeds.length})`, icon: Pill },
          { id: 'history', label: `Medication History (${historyMeds.length})`, icon: History },
          { id: 'supply', label: 'Supply Planning & Refills', icon: Package },
          { id: 'concerns', label: 'Reported Concerns & Side Effects', icon: AlertTriangle },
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
                  : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-primary'}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Safety Notice regarding AI Prescriptions */}
      <div className="p-4 rounded-2xl bg-sky-50/90 border-2 border-sky-200 border-l-4 border-l-sky-600 text-[13px] text-textPrimary flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <ShieldCheck className="w-5 h-5 text-sky-700 flex-shrink-0" />
          <span>
            <strong>Doctor-Authorized Prescriptions:</strong> All medicine schedules come from your doctor. Always check with your doctor before changing a dose.
          </span>
        </div>
        <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-white border border-sky-200 text-sky-800 hidden md:inline flex-shrink-0">
          Dose Tracking Active
        </span>
      </div>

      {/* ========================================================
          TAB 1: ACTIVE MEDICATION SCHEDULE (MODULE 1)
      ======================================================== */}
      {activeTab === 'active' && (
        <div className="space-y-4">
          {activeMeds.map((med) => (
            <div
              key={med.id}
              className={`bg-white rounded-2xl border-2 border-borderLight border-l-4 ${
                med.refillAlertActive ? 'border-l-amber-500' : 'border-l-emerald-600'
              } p-6 shadow-card hover:shadow-elevated transition-all space-y-4`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3.5 border-b border-borderLight gap-3">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-2xl bg-sky-50 border-2 border-sky-200 text-sky-700 flex items-center justify-center font-bold flex-shrink-0">
                    <Pill className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-bold text-textPrimary text-base">{med.name}</h4>
                      <span className="text-xs font-bold px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-800">
                        {med.strength}
                      </span>
                      {med.refillAlertActive && (
                        <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-300">
                          Low Stock: Refill Soon
                        </span>
                      )}
                    </div>
                    <p className="text-[13px] text-textSecondary mt-0.5">
                      Generic: <strong className="text-textPrimary">{med.genericName}</strong> • Prescribed by {med.prescribingDoctor} ({med.prescribingHospital})
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-center">
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<BookOpen className="w-3.5 h-3.5 text-sky-700" />}
                    onClick={() => setEducationMed(med)}
                    className="text-xs bg-sky-50 border-sky-200 text-sky-900 hover:bg-sky-100 font-semibold"
                  >
                    Drug Info
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<AlertCircle className="w-3.5 h-3.5 text-amber-700" />}
                    onClick={() => setConcernMed(med)}
                    className="text-xs bg-amber-50 border-amber-300 text-amber-900 hover:bg-amber-100 font-semibold"
                  >
                    Log Concern
                  </Button>
                </div>
              </div>

              {/* Schedules & Dose Reporting Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5 items-stretch">
                {med.schedules.map((sch, idx) => {
                  const isNight = sch.slotName.toLowerCase().includes('night') || sch.slotName.toLowerCase().includes('evening');
                  return (
                  <div
                    key={idx}
                    className={`p-4 rounded-2xl border-2 border-l-4 flex flex-col justify-between space-y-3 ${
                      isNight
                        ? 'bg-indigo-50/45 border-indigo-200 border-l-indigo-600'
                        : 'bg-amber-50/45 border-amber-200 border-l-amber-500'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-bold text-textPrimary">{sch.slotName} Dose</span>
                        <span
                          className={`text-xs font-bold px-2.5 py-0.5 rounded-full border flex items-center gap-1 ${
                            isNight
                              ? 'bg-white border-indigo-200 text-indigo-800'
                              : 'bg-white border-amber-200 text-amber-800'
                          }`}
                        >
                          <Clock className="w-3.5 h-3.5" /> {sch.time}
                        </span>
                      </div>
                      <p className="text-xs text-textSecondary mt-1.5 capitalize">
                        Instructions: <strong className="text-textPrimary">{sch.mealRelation.replace('_', ' ')}</strong>
                      </p>
                    </div>

                    <Button
                      variant="primary"
                      size="sm"
                      fullWidth
                      onClick={() => handleOpenDoseReport(med, sch.time)}
                      className="text-xs font-bold"
                    >
                      Report Dose State
                    </Button>
                  </div>
                  );
                })}
              </div>

              {/* Recent Patient-Reported Logs for this medicine */}
              {med.doseLogs.length > 0 && (
                <div className="pt-2 border-t border-slate-100 text-xs">
                  <span className="font-bold text-navy text-[11px] uppercase tracking-wider block mb-2">
                    Recent Patient-Reported Dose Logs:
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {med.doseLogs.slice(0, 3).map((dl) => (
                      <span
                        key={dl.id}
                        className={`px-3 py-1 rounded-xl text-[11px] font-semibold border flex items-center gap-1.5 ${
                          dl.state === 'taken'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : dl.state === 'delayed'
                            ? 'bg-purple-50 text-purple-800 border-purple-200'
                            : dl.state === 'skipped'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : dl.state === 'partial'
                            ? 'bg-blue-50 text-blue-800 border-blue-200'
                            : 'bg-rose-50 text-rose-800 border-rose-200'
                        }`}
                      >
                        <strong className="uppercase">{dl.state}</strong>: {dl.scheduledTime}
                        {dl.patientReason && ` ("${dl.patientReason}")`}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* ========================================================
          TAB 2: MEDICATION HISTORY (MODULE 1)
      ======================================================== */}
      {activeTab === 'history' && (
        <div className="space-y-4">
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4 text-xs">
            <h4 className="font-extrabold text-navy text-base">Completed & Discontinued Courses</h4>
            <p className="text-textSecondary">
              Preserved historical audit trail of prior pharmaceutical regimens.
            </p>

            <div className="space-y-3">
              {historyMeds.map((hm) => (
                <div
                  key={hm.id}
                  className="p-4 rounded-2xl bg-slate-50 border border-borderLight flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <h5 className="font-bold text-navy text-sm">{hm.name} ({hm.strength})</h5>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-200 text-slate-800 uppercase">
                        {hm.status}
                      </span>
                    </div>
                    <p className="text-textSecondary mt-0.5">
                      Course: {hm.startDate} to {hm.endDate || 'Completed'} • Prescribed by {hm.prescribingDoctor}
                    </p>
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setEducationMed(hm)}
                  >
                    View Details
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: SUPPLY PLANNING & REFILLS (MODULE 1)
      ======================================================== */}
      {activeTab === 'supply' && (
        <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-5 text-xs">
          <div>
            <h4 className="font-extrabold text-navy text-base">Pharmaceutical Supply Planning & Refill Thresholds</h4>
            <p className="text-textSecondary mt-0.5">
              Tracks actual pill inventory based on patient-confirmed doses and triggers automated refill notices.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {activeMeds.map((med) => {
              const stockPercent = Math.round((med.pillsRemaining / med.totalPillStock) * 100);
              return (
                <div
                  key={med.id}
                  className="p-5 rounded-2xl bg-slate-50 border border-slate-200 h-full flex flex-col justify-between gap-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h5 className="font-extrabold text-navy text-sm">{med.name}</h5>
                      <span className="text-[11px] text-textSecondary">{med.strength}</span>
                    </div>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${
                        med.pillsRemaining <= med.refillThreshold
                          ? 'bg-rose-100 text-danger border border-rose-200'
                          : 'bg-emerald-100 text-emerald-800 border border-emerald-200'
                      }`}
                    >
                      {med.pillsRemaining} doses remaining
                    </span>
                  </div>

                  {/* Stock Bar */}
                  <div className="space-y-1">
                    <div className="w-full h-2 bg-slate-200 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          med.pillsRemaining <= med.refillThreshold ? 'bg-danger' : 'bg-primary'
                        }`}
                        style={{ width: `${stockPercent}%` }}
                      />
                    </div>
                    <div className="flex justify-between text-[10px] text-textSecondary">
                      <span>Threshold: {med.refillThreshold} doses</span>
                      <span>Total Pack: {med.totalPillStock} doses</span>
                    </div>
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-slate-200">
                    <span className="text-[11px] text-textSecondary">
                      Estimated days left: <strong>{med.pillsRemaining} days</strong>
                    </span>
                    <Button
                      size="sm"
                      variant={med.pillsRemaining <= med.refillThreshold ? 'primary' : 'outline'}
                      onClick={() => showToast(`Dispatched refill request to pharmacy for ${med.name}`, 'success')}
                    >
                      Order Refill
                    </Button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 4: REPORTED CONCERNS & SIDE EFFECTS (MODULE 1)
      ======================================================== */}
      {activeTab === 'concerns' && (
        <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4 text-xs">
          <div>
            <h4 className="font-extrabold text-navy text-base">Patient-Reported Medication Concerns</h4>
            <p className="text-textSecondary mt-0.5">
              Side effects and adverse reaction alerts transmitted directly to prescribing clinicians.
            </p>
          </div>

          <div className="space-y-3">
            {activeMeds.flatMap((m) => m.concerns.map((c) => ({ ...c, medName: m.name }))).map((con) => (
              <div
                key={con.id}
                className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className="font-bold text-navy text-sm">{con.medName}</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-200 text-amber-900 uppercase">
                    Severity: {con.severity}
                  </span>
                </div>
                <p className="text-navy">{con.symptomDescription}</p>
                <div className="flex items-center justify-between text-[11px] text-textSecondary pt-1 border-t border-amber-200/60">
                  <span>Reported on {con.reportedDate}</span>
                  <span className="text-emerald-700 font-semibold">Clinician Transmitted ✓</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ========================================================
          DOSE REPORTING MODAL (ALL 6 PATIENT-REPORTED STATES)
      ======================================================== */}
      <Modal
        isOpen={!!selectedMedForDose}
        onClose={() => setSelectedMedForDose(null)}
        title={`Report Dose — ${selectedMedForDose?.name} (${selectedSlotTime})`}
        description="Select your explicit dose intake status. Missing reports are never automatically assumed as missed."
      >
        {selectedMedForDose && (
          <form onSubmit={handleConfirmDoseState} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-navy block mb-2">Select Explicit Dose State</label>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                {[
                  { state: 'taken', label: 'Taken', color: 'border-emerald-500 bg-emerald-50 text-emerald-800' },
                  { state: 'skipped', label: 'Skipped', color: 'border-amber-500 bg-amber-50 text-amber-800' },
                  { state: 'missed', label: 'Missed', color: 'border-rose-500 bg-rose-50 text-rose-800' },
                  { state: 'delayed', label: 'Delayed', color: 'border-purple-500 bg-purple-50 text-purple-800' },
                  { state: 'partial', label: 'Partial', color: 'border-blue-500 bg-blue-50 text-blue-800' },
                  { state: 'uncertain', label: 'Uncertain', color: 'border-slate-500 bg-slate-50 text-slate-800' },
                ].map((item) => (
                  <button
                    key={item.state}
                    type="button"
                    onClick={() => setSelectedDoseState(item.state as any)}
                    className={`p-3 rounded-xl border-2 font-bold text-center transition-all ${
                      selectedDoseState === item.state
                        ? item.color + ' ring-2 ring-primary/20 shadow-xs'
                        : 'border-slate-200 bg-white text-navy hover:bg-slate-50'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Dose quantity if partial */}
            {selectedDoseState === 'partial' && (
              <div>
                <label className="font-bold text-navy block mb-1">Quantity Taken</label>
                <input
                  type="text"
                  value={doseQuantity}
                  onChange={(e) => setDoseQuantity(e.target.value)}
                  placeholder="e.g. 0.5 tablet"
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
                />
              </div>
            )}

            {/* Patient Reason if skipped or delayed */}
            {(selectedDoseState === 'skipped' || selectedDoseState === 'delayed' || selectedDoseState === 'uncertain') && (
              <div>
                <label className="font-bold text-navy block mb-1">Patient Reason or Note</label>
                <input
                  type="text"
                  value={patientDoseReason}
                  onChange={(e) => setPatientDoseReason(e.target.value)}
                  placeholder="e.g. Felt nausea, fasting for lab tests, doctor advised hold..."
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
                />
              </div>
            )}

            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedMedForDose(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Confirm Dose Report
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Educational Information Modal */}
      <Modal
        isOpen={!!educationMed}
        onClose={() => setEducationMed(null)}
        title={`Educational Information — ${educationMed?.name} (${educationMed?.strength})`}
        description="Comprehensive clinical details and patient safety instructions"
      >
        {educationMed && (
          <div className="space-y-4 text-xs">
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 space-y-1">
              <span className="font-bold text-navy block text-[11px] uppercase tracking-wider">Clinical Purpose</span>
              <p className="text-navy">{educationMed.educationalInfo.purpose}</p>
            </div>

            <div>
              <span className="font-bold text-navy block text-[11px] uppercase tracking-wider mb-1">Mechanism of Action</span>
              <p className="text-textSecondary">{educationMed.educationalInfo.mechanism}</p>
            </div>

            <div>
              <span className="font-bold text-navy block text-[11px] uppercase tracking-wider mb-1">Food & Dietary Interactions</span>
              <ul className="list-disc list-inside text-textSecondary space-y-0.5">
                {educationMed.educationalInfo.foodInteractions.map((f, i) => (
                  <li key={i}>{f}</li>
                ))}
              </ul>
            </div>

            <div>
              <span className="font-bold text-navy block text-[11px] uppercase tracking-wider mb-1">Storage Instructions</span>
              <p className="text-textSecondary">{educationMed.educationalInfo.storageInstructions}</p>
            </div>

            <div>
              <span className="font-bold text-navy block text-[11px] uppercase tracking-wider mb-1">Common Side Effects</span>
              <div className="flex flex-wrap gap-1.5">
                {educationMed.educationalInfo.commonSideEffects.map((se, i) => (
                  <span key={i} className="px-2 py-0.5 rounded bg-slate-100 text-slate-800 text-[10px]">
                    {se}
                  </span>
                ))}
              </div>
            </div>

            <div className="flex justify-end pt-2 border-t border-borderLight">
              <Button variant="outline" size="sm" onClick={() => setEducationMed(null)}>
                Close
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Report Concern Modal */}
      <Modal
        isOpen={!!concernMed}
        onClose={() => setConcernMed(null)}
        title={`Log Medication Concern — ${concernMed?.name}`}
        description="Transmits adverse reaction notes directly to your attending physician"
      >
        {concernMed && (
          <form onSubmit={handleReportConcern} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-navy block mb-1">Concern Severity</label>
              <select
                value={concernSeverity}
                onChange={(e) => setConcernSeverity(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              >
                <option value="mild">Mild (minor discomfort)</option>
                <option value="moderate">Moderate (affects daily activities)</option>
                <option value="severe">Severe (urgent attention needed)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-navy block mb-1">Symptom Description</label>
              <textarea
                rows={3}
                required
                value={concernDescription}
                onChange={(e) => setConcernDescription(e.target.value)}
                placeholder="Describe your symptoms, when they started, and if they occur after taking this medicine..."
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button type="button" variant="ghost" size="sm" onClick={() => setConcernMed(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Transmit Concern to Clinician
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Add Medication Modal */}
      <Modal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        title="Add Prescribed Medication Schedule"
        description="Configure dosing times and meal relations for verified clinical prescriptions"
      >
        <form onSubmit={handleAddMedication} className="space-y-4 text-xs">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-navy block mb-1">Medication Name</label>
              <input
                type="text"
                required
                value={newMedName}
                onChange={(e) => setNewMedName(e.target.value)}
                placeholder="e.g. Amlodipine"
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-navy block mb-1">Strength</label>
              <input
                type="text"
                required
                value={newStrength}
                onChange={(e) => setNewStrength(e.target.value)}
                placeholder="e.g. 5 mg"
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-navy block mb-1">Scheduled Time</label>
              <select
                value={newSlotTime}
                onChange={(e) => setNewSlotTime(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              >
                <option value="08:00 AM">08:00 AM (Morning)</option>
                <option value="01:00 PM">01:00 PM (Afternoon)</option>
                <option value="08:00 PM">08:00 PM (Evening)</option>
                <option value="10:00 PM">10:00 PM (Night)</option>
              </select>
            </div>
            <div>
              <label className="font-bold text-navy block mb-1">Relation to Meal</label>
              <select
                value={newMealRelation}
                onChange={(e) => setNewMealRelation(e.target.value as any)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              >
                <option value="after_meal">After Meal</option>
                <option value="before_meal">Before Meal</option>
                <option value="with_meal">With Meal</option>
                <option value="empty_stomach">Empty Stomach</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-navy block mb-1">Total Pill Stock</label>
            <input
              type="number"
              value={newStock}
              onChange={(e) => setNewStock(parseInt(e.target.value) || 30)}
              className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
            <Button type="button" variant="ghost" size="sm" onClick={() => setIsAddModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Save Medication Schedule
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
