import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  UploadCloud,
  CheckCircle2,
  FileText,
  User,
  ShieldCheck,
  AlertTriangle,
  Activity,
  Plus,
  Trash2,
  Lock,
  Edit3,
  Share2,
  PhoneCall,
  History,
  Check,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { LabService } from '../../services/api';
import {
  LabInvestigationReport,
  LabResultParameter,
  CriticalEscalationTask,
} from '../../types';
import {
  mockLabInvestigationReports,
  mockCriticalEscalationTasks,
} from '../../data/mockData';

export const LabUploadReport: React.FC = () => {
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  // Selected Report
  const [reports, setReports] = useState<LabInvestigationReport[]>(mockLabInvestigationReports);
  const [selectedReportId, setSelectedReportId] = useState<string>(mockLabInvestigationReports[0].id);

  const activeReport = reports.find((r) => r.id === selectedReportId) || reports[0];

  // Parameters editable state
  const [parameters, setParameters] = useState<LabResultParameter[]>(activeReport.parameters);

  // Qualified Pathologist Sign-Off credentials
  const [pathologistName, setPathologistName] = useState(
    activeReport.validatedByPathologistName || 'Dr. Sudhir V. Deshmukh, MD (Pathology)'
  );
  const [pathologistRegNo, setPathologistRegNo] = useState(
    activeReport.validatedByPathologistRegNo || 'MMC-PATH-19842'
  );

  // Report Amendment Modal
  const [amendModalOpen, setAmendModalOpen] = useState(false);
  const [amendmentReason, setAmendmentReason] = useState('');

  // Human Phone Read-Back for Critical Values (Module 7)
  const [criticalModalOpen, setCriticalModalOpen] = useState(false);
  const [clinicianPhone, setClinicianPhone] = useState('+91 98900 12345');
  const [verbalNotes, setVerbalNotes] = useState('');

  useEffect(() => {
    LabService.getReports().then((reps) => {
      setReports(reps);
    });
  }, []);

  useEffect(() => {
    const r = reports.find((rep) => rep.id === selectedReportId);
    if (r) {
      setParameters([...r.parameters]);
      if (r.validatedByPathologistName) setPathologistName(r.validatedByPathologistName);
      if (r.validatedByPathologistRegNo) setPathologistRegNo(r.validatedByPathologistRegNo);
    }
  }, [selectedReportId, reports]);

  // Parameter editing
  const handleUpdateParameter = (idx: number, field: keyof LabResultParameter, val: string) => {
    const updated = [...parameters];
    (updated[idx] as any)[field] = val;

    // Auto-check for critical values
    if (field === 'status') {
      updated[idx].isPanicValue = val === 'critical';
    }
    setParameters(updated);
  };

  const handleAddParameter = () => {
    setParameters([
      ...parameters,
      {
        parameterId: `p-${Date.now()}`,
        parameterName: 'New Assay Parameter',
        value: '',
        unit: 'mg/dL',
        referenceInterval: '0 - 100',
        status: 'normal',
      },
    ]);
  };

  const handleRemoveParameter = (idx: number) => {
    setParameters(parameters.filter((_, i) => i !== idx));
  };

  // Qualified Pathologist Sign-off & Health Locker Publication (Module 5 & 6)
  const handleValidateAndPublish = async () => {
    if (!pathologistName || !pathologistRegNo) {
      showToast('Pathologist name and Medical Council Registration are required for sign-off', 'error');
      return;
    }

    try {
      // First save parameters
      await LabService.saveReportParameters(activeReport.id, parameters);
      // Then publish
      const published = await LabService.validateAndPublishReport(
        activeReport.id,
        pathologistName,
        pathologistRegNo
      );

      setReports(reports.map((r) => (r.id === published.id ? published : r)));
      showToast(
        `Report validated, digitally signed, and published directly to ${activeReport.patientName}'s Health Locker!`,
        'success'
      );
    } catch {
      showToast('Failed to publish report', 'error');
    }
  };

  // Report Amendment (Module 5)
  const handleConfirmAmendment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amendmentReason.trim()) return;

    try {
      const amended = await LabService.amendReport(
        activeReport.id,
        parameters,
        amendmentReason,
        pathologistName,
        pathologistRegNo
      );

      setReports(reports.map((r) => (r.id === amended.id ? amended : r)));
      setAmendModalOpen(false);
      setAmendmentReason('');
      showToast(`Report amended to Version ${amended.version} and synced to Health Locker`, 'success');
    } catch {
      showToast('Failed to amend report', 'error');
    }
  };

  // Critical Value Human Read-Back Confirmation (Module 7)
  const handleConfirmCriticalReadBack = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await LabService.acknowledgeCriticalResult(
        'crit-001',
        activeReport.referringDoctor,
        clinicianPhone,
        verbalNotes || 'Verbal read-back completed with treating physician.',
        pathologistName
      );
      setCriticalModalOpen(false);
      showToast('Human clinician read-back logged for NABL audit compliance', 'success');
    } catch {
      showToast('Failed to log critical result read-back', 'error');
    }
  };

  const isPublished = activeReport.status === 'published' || activeReport.status === 'amended';
  const hasCritical = parameters.some((p) => p.status === 'critical' || p.isPanicValue);

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Diagnostic Result Entry, Validation & Publication"
        subtitle="Qualified sign-off, Health Locker publication, report amendments, and mandatory critical value handling"
        showBack
        backTo="/laboratory/dashboard"
      />

      {/* Select Report to Validate */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-borderLight shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
        <div className="flex items-center gap-3">
          <span className="font-bold text-navy uppercase tracking-wider text-[11px]">Select Active Workorder:</span>
          <select
            value={selectedReportId}
            onChange={(e) => setSelectedReportId(e.target.value)}
            className="px-3 py-1.5 bg-slate-50 border border-borderLight rounded-xl text-navy font-bold text-xs"
          >
            {reports.map((r) => (
              <option key={r.id} value={r.id}>
                {r.patientName} — {r.testName} (Status: {r.status.toUpperCase()}, v{r.version})
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-center gap-2">
          <span
            className={`text-[10px] font-bold px-2.5 py-1 rounded-full uppercase ${
              activeReport.status === 'published'
                ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                : activeReport.status === 'amended'
                ? 'bg-purple-100 text-purple-800 border border-purple-300'
                : 'bg-amber-100 text-amber-800 border border-amber-300'
            }`}
          >
            {activeReport.status} (v{activeReport.version})
          </span>
          <span className="text-textSecondary">• Requisition: {activeReport.bookingId}</span>
        </div>
      </div>

      {/* Critical Panic Value Alert Header if triggered (Module 7) */}
      {hasCritical && (
        <div className="p-4 rounded-2xl bg-rose-50 border-2 border-rose-300 text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 animate-pulse" />
            <div>
              <span className="font-extrabold text-rose-900 text-sm block">
                CRITICAL PANIC VALUE ALERT (NABL Escalation Required)
              </span>
              <p className="text-rose-800">
                Assay parameters exceed emergency threshold. AI is strictly prohibited from autonomous dispatch; qualified human phone read-back required.
              </p>
            </div>
          </div>

          <Button
            size="sm"
            variant="primary"
            leftIcon={<PhoneCall className="w-3.5 h-3.5" />}
            onClick={() => setCriticalModalOpen(true)}
            className="bg-rose-600 hover:bg-rose-700 text-white border-0 self-start sm:self-auto"
          >
            Log Phone Read-Back
          </Button>
        </div>
      )}

      {/* Main Validation Card */}
      <div className="bg-white rounded-3xl border border-borderLight p-6 sm:p-8 shadow-card space-y-6">
        {/* Patient and Sample Meta */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pb-4 border-b border-borderLight text-xs">
          <div>
            <span className="text-[10px] text-textSecondary uppercase font-bold block">Patient Identity</span>
            <span className="font-bold text-navy text-sm">{activeReport.patientName}</span>
            <span className="text-textSecondary block font-mono text-[11px]">{activeReport.patientAbha}</span>
          </div>

          <div>
            <span className="text-[10px] text-textSecondary uppercase font-bold block">Investigation & Department</span>
            <span className="font-bold text-navy text-sm">{activeReport.testName}</span>
            <span className="text-primary font-semibold block text-[11px]">{activeReport.category}</span>
          </div>

          <div>
            <span className="text-[10px] text-textSecondary uppercase font-bold block">Referring Physician</span>
            <span className="font-bold text-navy text-sm">{activeReport.referringDoctor}</span>
            <span className="text-textSecondary block text-[11px]">Testing Tech: {activeReport.technicianName}</span>
          </div>
        </div>

        {/* Assay Parameter Entry Grid (Module 5) */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-extrabold text-navy text-sm uppercase tracking-wider">
                Assay Results & Reference Ranges
              </h4>
              <p className="text-[11px] text-textSecondary">
                Automated analyzer inputs. Flags indicate low, high, or critical panic limits.
              </p>
            </div>

            {!isPublished && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                leftIcon={<Plus className="w-3.5 h-3.5" />}
                onClick={handleAddParameter}
              >
                Add Assay
              </Button>
            )}
          </div>

          <div className="space-y-2.5">
            {parameters.map((param, idx) => (
              <div
                key={param.parameterId || idx}
                className={`p-3.5 rounded-2xl border grid grid-cols-1 sm:grid-cols-12 gap-3 text-xs items-center ${
                  param.status === 'critical'
                    ? 'bg-rose-50/70 border-rose-300'
                    : param.status === 'high' || param.status === 'low'
                    ? 'bg-amber-50/50 border-amber-200'
                    : 'bg-slate-50/50 border-slate-200'
                }`}
              >
                <div className="sm:col-span-4">
                  <label className="text-[10px] font-bold text-navy block">Parameter Name</label>
                  <input
                    type="text"
                    disabled={isPublished}
                    value={param.parameterName}
                    onChange={(e) => handleUpdateParameter(idx, 'parameterName', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-borderLight rounded-xl font-bold text-navy disabled:opacity-80"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-navy block">Observed Value</label>
                  <input
                    type="text"
                    disabled={isPublished}
                    value={param.value}
                    onChange={(e) => handleUpdateParameter(idx, 'value', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-borderLight rounded-xl font-extrabold text-navy disabled:opacity-80"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-navy block">Units</label>
                  <input
                    type="text"
                    disabled={isPublished}
                    value={param.unit}
                    onChange={(e) => handleUpdateParameter(idx, 'unit', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-borderLight rounded-xl text-textSecondary disabled:opacity-80"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="text-[10px] font-bold text-navy block">Biological Reference</label>
                  <input
                    type="text"
                    disabled={isPublished}
                    value={param.referenceInterval}
                    onChange={(e) => handleUpdateParameter(idx, 'referenceInterval', e.target.value)}
                    className="w-full px-2.5 py-1.5 bg-white border border-borderLight rounded-xl text-textSecondary disabled:opacity-80"
                  />
                </div>

                <div className="sm:col-span-2 flex items-center justify-between gap-1">
                  <div>
                    <label className="text-[10px] font-bold text-navy block">Flag</label>
                    <select
                      disabled={isPublished}
                      value={param.status}
                      onChange={(e) => handleUpdateParameter(idx, 'status', e.target.value)}
                      className="px-2 py-1.5 bg-white border border-borderLight rounded-xl text-xs font-bold"
                    >
                      <option value="normal">Normal</option>
                      <option value="high">High</option>
                      <option value="low">Low</option>
                      <option value="critical">Critical Panic</option>
                    </select>
                  </div>

                  {!isPublished && (
                    <button
                      type="button"
                      disabled={parameters.length <= 1}
                      onClick={() => handleRemoveParameter(idx)}
                      className="text-danger hover:bg-rose-100 p-1.5 rounded-lg disabled:opacity-30 mt-3"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Qualified Pathologist Sign-Off Section (Module 5) */}
        <div className="p-4 bg-slate-50 rounded-2xl border border-borderLight space-y-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-bold text-navy uppercase tracking-wider text-[11px] flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Qualified Pathologist Sign-Off & Attestation
            </span>
            <span className="text-[11px] text-textSecondary">
              Only certified personnel can publish or amend reports
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-[10px] font-bold text-navy block mb-1">Pathologist / Lab Director Name</label>
              <input
                type="text"
                disabled={isPublished}
                value={pathologistName}
                onChange={(e) => setPathologistName(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-borderLight rounded-xl font-bold text-navy disabled:opacity-80"
              />
            </div>

            <div>
              <label className="text-[10px] font-bold text-navy block mb-1">Medical Council Registration Number</label>
              <input
                type="text"
                disabled={isPublished}
                value={pathologistRegNo}
                onChange={(e) => setPathologistRegNo(e.target.value)}
                className="w-full px-3 py-1.5 bg-white border border-borderLight rounded-xl font-mono text-navy disabled:opacity-80"
              />
            </div>
          </div>

          {activeReport.digitalSignature && (
            <div className="pt-2 border-t border-slate-200 text-[11px] text-textSecondary flex items-center justify-between">
              <span>
                Cryptographic Signature: <strong className="font-mono text-navy">{activeReport.digitalSignature}</strong>
              </span>
              <span>Health Locker Status: <strong className="text-emerald-700 capitalize">{activeReport.patientLockerSyncStatus}</strong></span>
            </div>
          )}
        </div>

        {/* Action Buttons: Sign & Publish vs Amend */}
        <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-textSecondary">
            {isPublished ? (
              <span className="flex items-center gap-1 text-emerald-700 font-bold">
                <Check className="w-4 h-4" /> Published & Locked (Version {activeReport.version})
              </span>
            ) : (
              <span>Ready for qualified validation & patient locker publication.</span>
            )}
          </div>

          <div className="flex items-center gap-2">
            {!isPublished ? (
              <Button
                variant="primary"
                size="md"
                leftIcon={<ShieldCheck className="w-4 h-4" />}
                onClick={handleValidateAndPublish}
              >
                Sign & Publish to Health Locker
              </Button>
            ) : (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                onClick={() => setAmendModalOpen(true)}
              >
                Amend Published Report
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Report Amendment Modal (Module 5) */}
      <Modal
        isOpen={amendModalOpen}
        onClose={() => setAmendModalOpen(false)}
        title="Amend Officially Published Diagnostic Report"
        description="Preserve publication history and supply mandatory clinical rationale for this amendment"
      >
        <form onSubmit={handleConfirmAmendment} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-navy block mb-1">Reason for Amendment (Mandatory)</label>
            <textarea
              rows={3}
              required
              value={amendmentReason}
              onChange={(e) => setAmendmentReason(e.target.value)}
              placeholder="e.g. Analyzer rerun following repeat dilution yielded corrected HDL reading; prior v1 values archived."
              className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
            />
          </div>

          <div className="p-3 bg-amber-50 rounded-xl border border-amber-200 text-[11px] text-amber-900">
            <strong>NABL Compliance Rule:</strong> Prior report version will remain in the patient's publication history. The amended report will increment to Version {activeReport.version + 1}.
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
            <Button type="button" variant="ghost" size="sm" onClick={() => setAmendModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              Confirm & Increment Report Version
            </Button>
          </div>
        </form>
      </Modal>

      {/* Critical Phone Read-Back Modal (Module 7) */}
      <Modal
        isOpen={criticalModalOpen}
        onClose={() => setCriticalModalOpen(false)}
        title="Record Critical Panic Value Phone Read-Back"
        description="Mandatory qualified human clinician notification under NABL accreditation rules"
      >
        <form onSubmit={handleConfirmCriticalReadBack} className="space-y-4 text-xs">
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 space-y-1">
            <strong>Patient: {activeReport.patientName}</strong>
            <p>Attending Clinician: {activeReport.referringDoctor}</p>
          </div>

          <div>
            <label className="font-bold text-navy block mb-1">Clinician Contact Phone Number</label>
            <input
              type="tel"
              required
              value={clinicianPhone}
              onChange={(e) => setClinicianPhone(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
            />
          </div>

          <div>
            <label className="font-bold text-navy block mb-1">Read-Back Confirmation Notes</label>
            <textarea
              rows={2}
              value={verbalNotes}
              onChange={(e) => setVerbalNotes(e.target.value)}
              placeholder="Spoke with Dr. Priya Sharma. Confirmed panic Troponin I level of 148.5 pg/mL at 10:45 AM. Action: Stat patient transfer to ICCU."
              className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-medium"
            />
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
            <Button type="button" variant="ghost" size="sm" onClick={() => setCriticalModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" className="bg-rose-600 hover:bg-rose-700 text-white">
              Log Human Read-Back
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
