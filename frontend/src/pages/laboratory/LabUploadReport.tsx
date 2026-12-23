import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import {
  UploadCloud,
  ShieldCheck,
  AlertTriangle,
  Plus,
  Trash2,
  Edit3,
  PhoneCall,
  History,
  Check,
  FileText,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { LabService } from '../../services/api';
import { LabInvestigationReport, LabResultParameter } from '../../types';
import { mockLabInvestigationReports } from '../../data/mockData';

export interface LabUploadReportProps {
  initialView?: 'entry' | 'history';
}

export const LabUploadReport: React.FC<LabUploadReportProps> = ({ initialView = 'entry' }) => {
  const { showToast } = useNotifications();

  const [activeView, setActiveView] = useState<'entry' | 'history'>(initialView);
  useEffect(() => {
    setActiveView(initialView);
  }, [initialView]);

  const [reports, setReports] = useState<LabInvestigationReport[]>(mockLabInvestigationReports);
  const [selectedReportId, setSelectedReportId] = useState<string>(mockLabInvestigationReports[0].id);

  const activeReport = reports.find((r) => r.id === selectedReportId) || reports[0];

  const [parameters, setParameters] = useState<LabResultParameter[]>(activeReport.parameters);

  const [pathologistName, setPathologistName] = useState(
    activeReport.validatedByPathologistName || 'Dr. Sudhir V. Deshmukh, MD (Pathology)'
  );
  const [pathologistRegNo, setPathologistRegNo] = useState(
    activeReport.validatedByPathologistRegNo || 'MMC-PATH-19842'
  );

  const [amendModalOpen, setAmendModalOpen] = useState(false);
  const [amendmentReason, setAmendmentReason] = useState('');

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

  const handleUpdateParameter = (idx: number, field: keyof LabResultParameter, val: string) => {
    const updated = [...parameters];
    (updated[idx] as unknown as Record<string, unknown>)[field] = val;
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

  const handleValidateAndPublish = async () => {
    if (!pathologistName || !pathologistRegNo) {
      showToast('Pathologist name and Medical Council Registration are required for sign-off', 'error');
      return;
    }

    try {
      await LabService.saveReportParameters(activeReport.id, parameters);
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

  const completedReports = useMemo(
    () =>
      reports.filter(
        (r) => r.status === 'published' || r.status === 'validated' || r.status === 'amended'
      ),
    [reports]
  );

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title={activeView === 'history' ? 'Completed Laboratory Reports' : 'Result Entry & Upload'}
        subtitle={
          activeView === 'history'
            ? 'Review digitally signed, published, and amended reports synced to patient lockers'
            : 'Enter assay results, verify reference ranges, and publish signed reports'
        }
        showBack
        backTo="/laboratory/dashboard"
      />

      {/* View Switcher */}
      <div className="lab-card p-1.5 inline-flex items-center gap-1.5 max-w-full overflow-x-auto">
        <button
          type="button"
          onClick={() => setActiveView('entry')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[14px] font-semibold whitespace-nowrap transition-all ${
            activeView === 'entry'
              ? 'bg-[#426E78] text-white shadow-xs'
              : 'text-[#415D66] hover:bg-[#E8F2F2] hover:text-[#244C5A]'
          }`}
        >
          <UploadCloud className="w-4 h-4" aria-hidden="true" />
          <span>Result Entry &amp; Publish</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveView('history')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[14px] font-semibold whitespace-nowrap transition-all ${
            activeView === 'history'
              ? 'bg-[#426E78] text-white shadow-xs'
              : 'text-[#415D66] hover:bg-[#E8F2F2] hover:text-[#244C5A]'
          }`}
        >
          <History className="w-4 h-4" aria-hidden="true" />
          <span>Completed Reports ({completedReports.length})</span>
        </button>
      </div>

      {activeView === 'history' ? (
        <section className="lab-card p-5 sm:p-6 space-y-4">
          <div>
            <h2 className="lab-section-title">Published &amp; Validated Report Archive</h2>
            <p className="text-[13.5px] text-[#5C7780] mt-0.5">
              Select any completed report to inspect assay parameters or record an audited amendment
            </p>
          </div>

          {reports.length === 0 ? (
            <EmptyState
              title="No reports recorded"
              description="Uploaded laboratory reports will appear here once processed."
            />
          ) : (
            <div className="lab-table-wrapper">
              <table className="lab-table">
                <thead>
                  <tr>
                    <th>Patient &amp; ABHA</th>
                    <th>Investigation</th>
                    <th>Referring Clinician</th>
                    <th>Version &amp; Status</th>
                    <th className="text-right lab-table-actions-col">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.map((rep) => (
                    <tr key={rep.id}>
                      <td>
                        <p className="font-semibold text-[#142B32]">{rep.patientName}</p>
                        <p className="text-[12px] text-[#5C7780] font-mono">{rep.patientAbha}</p>
                      </td>
                      <td>
                        <p className="font-medium text-[#244C5A]">{rep.testName}</p>
                        <p className="text-[12px] text-[#5C7780]">
                          {rep.category} · {rep.bookingId}
                        </p>
                      </td>
                      <td>
                        <p className="text-[#142B32]">{rep.referringDoctor}</p>
                        <p className="text-[12px] text-[#5C7780]">
                          Tech: {rep.technicianName}
                        </p>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <Badge
                            variant={
                              rep.status === 'published' || rep.status === 'validated'
                                ? 'verified'
                                : rep.status === 'amended'
                                ? 'warning'
                                : 'pending'
                            }
                            size="sm"
                          >
                            {rep.status.replace(/_/g, ' ')}
                          </Badge>
                          <span className="text-[12px] font-mono font-semibold text-[#415D66]">
                            v{rep.version}
                          </span>
                        </div>
                      </td>
                      <td className="text-right whitespace-nowrap lab-table-actions-cell">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<FileText className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setSelectedReportId(rep.id);
                            setActiveView('entry');
                          }}
                          className="lab-btn-secondary"
                        >
                          Open Report
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      ) : (
        <>
          {/* Workorder Selector */}
          <div className="lab-card p-5 flex flex-col lg:flex-row lg:items-end justify-between gap-4">
            <div className="flex-1 max-w-xl">
              <label htmlFor="lab-workorder-select" className="lab-label">
                Select Active Workorder <span className="text-rose-600">*</span>
              </label>
              <select
                id="lab-workorder-select"
                value={selectedReportId}
                onChange={(e) => setSelectedReportId(e.target.value)}
                className="lab-select font-medium"
              >
                {reports.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.patientName} — {r.testName} ({r.status.replace(/_/g, ' ').toUpperCase()}, v{r.version})
                  </option>
                ))}
              </select>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 pb-1">
              <Badge
                variant={
                  activeReport.status === 'published'
                    ? 'verified'
                    : activeReport.status === 'amended'
                    ? 'warning'
                    : 'pending'
                }
              >
                {activeReport.status.replace(/_/g, ' ')} (v{activeReport.version})
              </Badge>
              <span className="text-[13px] text-[#5C7780] font-mono">
                Requisition: {activeReport.bookingId}
              </span>
            </div>
          </div>

          {/* Critical Panic Value Alert */}
          {hasCritical && (
            <div className="p-5 rounded-[12px] bg-rose-50 border border-rose-300 border-l-4 border-l-rose-600 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <AlertTriangle className="w-5 h-5 text-rose-600 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <h3 className="text-[15.5px] font-semibold text-rose-950">
                    CRITICAL PANIC VALUE ALERT (NABL Escalation Required)
                  </h3>
                  <p className="text-[13.5px] text-rose-900 mt-0.5">
                    Assay parameters exceed emergency threshold. AI is strictly prohibited from autonomous dispatch; qualified human phone read-back required.
                  </p>
                </div>
              </div>

              <Button
                size="sm"
                variant="danger"
                leftIcon={<PhoneCall className="w-4 h-4" />}
                onClick={() => setCriticalModalOpen(true)}
                className="self-start sm:self-center flex-shrink-0"
              >
                Log Phone Read-Back
              </Button>
            </div>
          )}

          {/* Main Validation Card */}
          <div className="lab-card p-5 sm:p-6 lg:p-7 space-y-6">
            {/* Patient and Sample Meta */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 p-4 rounded-[10px] bg-[#F2F7F7] border border-[#DFECEC]">
              <div>
                <span className="text-[12px] text-[#5C7780] uppercase font-semibold tracking-wide block">
                  Patient Identity
                </span>
                <span className="font-semibold text-[#142B32] text-[16px] block mt-0.5">
                  {activeReport.patientName}
                </span>
                <span className="text-[#5C7780] block font-mono text-[12.5px]">
                  {activeReport.patientAbha}
                </span>
              </div>

              <div>
                <span className="text-[12px] text-[#5C7780] uppercase font-semibold tracking-wide block">
                  Investigation &amp; Department
                </span>
                <span className="font-semibold text-[#142B32] text-[16px] block mt-0.5">
                  {activeReport.testName}
                </span>
                <span className="text-[#426E78] font-medium block text-[13px]">
                  {activeReport.category}
                </span>
              </div>

              <div>
                <span className="text-[12px] text-[#5C7780] uppercase font-semibold tracking-wide block">
                  Referring Physician
                </span>
                <span className="font-semibold text-[#142B32] text-[16px] block mt-0.5">
                  {activeReport.referringDoctor}
                </span>
                <span className="text-[#5C7780] block text-[13px]">
                  Testing Tech: {activeReport.technicianName}
                </span>
              </div>
            </div>

            {/* Assay Parameter Table */}
            <div className="space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="lab-section-title">Assay Results &amp; Reference Ranges</h2>
                  <p className="text-[13px] text-[#5C7780] mt-0.5">
                    Automated analyzer inputs. Flags indicate low, high, or critical panic limits.
                  </p>
                </div>

                {!isPublished && (
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    leftIcon={<Plus className="w-4 h-4" />}
                    onClick={handleAddParameter}
                    className="lab-btn-secondary"
                  >
                    Add Assay
                  </Button>
                )}
              </div>

              <div className="lab-table-wrapper">
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th className="min-w-[200px]">Parameter Name</th>
                      <th className="min-w-[120px]">Observed Value</th>
                      <th className="min-w-[100px]">Units</th>
                      <th className="min-w-[150px]">Biological Reference</th>
                      <th className="min-w-[150px]">Flag</th>
                      {!isPublished && <th className="text-right w-[64px]">Remove</th>}
                    </tr>
                  </thead>
                  <tbody>
                    {parameters.map((param, idx) => (
                      <tr
                        key={param.parameterId || idx}
                        className={
                          param.status === 'critical'
                            ? '!bg-rose-50/70'
                            : param.status === 'high' || param.status === 'low'
                            ? '!bg-amber-50/60'
                            : ''
                        }
                      >
                        <td>
                          <input
                            type="text"
                            disabled={isPublished}
                            aria-label="Parameter name"
                            value={param.parameterName}
                            onChange={(e) => handleUpdateParameter(idx, 'parameterName', e.target.value)}
                            className="lab-input font-medium"
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            disabled={isPublished}
                            aria-label="Observed value"
                            value={param.value}
                            onChange={(e) => handleUpdateParameter(idx, 'value', e.target.value)}
                            className="lab-input font-semibold"
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            disabled={isPublished}
                            aria-label="Units"
                            value={param.unit}
                            onChange={(e) => handleUpdateParameter(idx, 'unit', e.target.value)}
                            className="lab-input"
                          />
                        </td>
                        <td>
                          <input
                            type="text"
                            disabled={isPublished}
                            aria-label="Biological reference"
                            value={param.referenceInterval}
                            onChange={(e) => handleUpdateParameter(idx, 'referenceInterval', e.target.value)}
                            className="lab-input"
                          />
                        </td>
                        <td>
                          <select
                            disabled={isPublished}
                            aria-label="Result flag"
                            value={param.status}
                            onChange={(e) => handleUpdateParameter(idx, 'status', e.target.value)}
                            className="lab-select font-medium"
                          >
                            <option value="normal">Normal</option>
                            <option value="high">High</option>
                            <option value="low">Low</option>
                            <option value="critical">Critical Panic</option>
                          </select>
                        </td>
                        {!isPublished && (
                          <td className="text-right">
                            <button
                              type="button"
                              disabled={parameters.length <= 1}
                              onClick={() => handleRemoveParameter(idx)}
                              aria-label="Remove assay parameter"
                              className="p-2 rounded-[8px] text-rose-600 hover:bg-rose-100 disabled:opacity-30 disabled:pointer-events-none transition-colors"
                            >
                              <Trash2 className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </td>
                        )}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Qualified Pathologist Sign-Off Section */}
            <div className="p-5 bg-[#F2F7F7] rounded-[12px] border border-[#C7DADA] space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[14px] font-semibold text-[#142B32] inline-flex items-center gap-2">
                  <ShieldCheck className="w-4 h-4 text-[#426E78]" aria-hidden="true" />
                  Qualified Pathologist Sign-Off &amp; Attestation
                </span>
                <span className="text-[12.5px] text-[#5C7780]">
                  Only certified personnel can publish or amend reports
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label htmlFor="pathologist-name" className="lab-label">
                    Pathologist / Lab Director Name <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="pathologist-name"
                    type="text"
                    disabled={isPublished}
                    value={pathologistName}
                    onChange={(e) => setPathologistName(e.target.value)}
                    className="lab-input"
                  />
                </div>

                <div>
                  <label htmlFor="pathologist-reg" className="lab-label">
                    Medical Council Registration Number <span className="text-rose-600">*</span>
                  </label>
                  <input
                    id="pathologist-reg"
                    type="text"
                    disabled={isPublished}
                    value={pathologistRegNo}
                    onChange={(e) => setPathologistRegNo(e.target.value)}
                    className="lab-input font-mono"
                  />
                </div>
              </div>

              {activeReport.digitalSignature && (
                <div className="pt-3 border-t border-[#C7DADA] text-[13px] text-[#415D66] flex flex-wrap items-center justify-between gap-2">
                  <span>
                    Cryptographic Signature:{' '}
                    <strong className="font-mono text-[#142B32]">
                      {activeReport.digitalSignature}
                    </strong>
                  </span>
                  <span>
                    Health Locker Status:{' '}
                    <strong className="text-emerald-700 capitalize">
                      {activeReport.patientLockerSyncStatus}
                    </strong>
                  </span>
                </div>
              )}
            </div>

            {/* Action Row */}
            <div className="pt-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="text-[14px] text-[#415D66]">
                {isPublished ? (
                  <span className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold">
                    <Check className="w-4 h-4" aria-hidden="true" /> Published &amp; Locked (Version {activeReport.version})
                  </span>
                ) : (
                  <span>Ready for qualified validation &amp; patient locker publication.</span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {!isPublished ? (
                  <Button
                    variant="primary"
                    size="md"
                    leftIcon={<ShieldCheck className="w-4 h-4" />}
                    onClick={handleValidateAndPublish}
                    className="lab-btn-primary"
                  >
                    Sign &amp; Publish to Health Locker
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    size="md"
                    leftIcon={<Edit3 className="w-4 h-4" />}
                    onClick={() => setAmendModalOpen(true)}
                    className="lab-btn-secondary"
                  >
                    Amend Published Report
                  </Button>
                )}
              </div>
            </div>
          </div>
        </>
      )}

      {/* Report Amendment Modal */}
      <Modal
        isOpen={amendModalOpen}
        onClose={() => setAmendModalOpen(false)}
        title="Amend Officially Published Diagnostic Report"
        description="Preserve publication history and supply mandatory clinical rationale for this amendment"
      >
        <form onSubmit={handleConfirmAmendment} className="space-y-4">
          <div>
            <label className="lab-label">
              Reason for Amendment <span className="text-rose-600">*</span>
            </label>
            <textarea
              rows={3}
              required
              value={amendmentReason}
              onChange={(e) => setAmendmentReason(e.target.value)}
              placeholder="e.g. Analyzer rerun following repeat dilution yielded corrected HDL reading; prior v1 values archived."
              className="lab-textarea"
            />
          </div>

          <div className="p-3.5 bg-amber-50 rounded-[10px] border border-amber-200 text-[13px] text-amber-900">
            <strong>NABL Compliance Rule:</strong> Prior report version will remain in the patient's publication history. The amended report will increment to Version {activeReport.version + 1}.
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DFECEC]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setAmendModalOpen(false)}
              className="lab-btn-secondary"
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm" className="lab-btn-primary">
              Confirm &amp; Increment Report Version
            </Button>
          </div>
        </form>
      </Modal>

      {/* Critical Phone Read-Back Modal */}
      <Modal
        isOpen={criticalModalOpen}
        onClose={() => setCriticalModalOpen(false)}
        title="Record Critical Panic Value Phone Read-Back"
        description="Mandatory qualified human clinician notification under NABL accreditation rules"
      >
        <form onSubmit={handleConfirmCriticalReadBack} className="space-y-4">
          <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-[10px] text-rose-900 text-[13.5px] space-y-0.5">
            <strong className="block">Patient: {activeReport.patientName}</strong>
            <p>Attending Clinician: {activeReport.referringDoctor}</p>
          </div>

          <div>
            <label className="lab-label">
              Clinician Contact Phone Number <span className="text-rose-600">*</span>
            </label>
            <input
              type="tel"
              required
              value={clinicianPhone}
              onChange={(e) => setClinicianPhone(e.target.value)}
              className="lab-input"
            />
          </div>

          <div>
            <label className="lab-label">Read-Back Confirmation Notes</label>
            <textarea
              rows={3}
              value={verbalNotes}
              onChange={(e) => setVerbalNotes(e.target.value)}
              placeholder="Spoke with Dr. Priya Sharma. Confirmed panic Troponin I level of 148.5 pg/mL at 10:45 AM."
              className="lab-textarea"
            />
          </div>

          <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DFECEC]">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setCriticalModalOpen(false)}
              className="lab-btn-secondary"
            >
              Cancel
            </Button>
            <Button type="submit" variant="danger" size="sm">
              Log Human Read-Back
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
