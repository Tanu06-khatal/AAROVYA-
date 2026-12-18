import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { GradientKpiCard, GaugeKpiCard } from '../../components/common/ExecutiveStats';
import {
  ShieldCheck,
  Microscope,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  FileText,
  User,
  Clock,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { LabService } from '../../services/api';
import {
  LabInvestigationReport,
  LabResultParameter,
  LabReportStatus,
  CriticalEscalationTask,
} from '../../types';
import { mockLabInvestigationReports } from '../../data/mockData';

export const LabReportVerification: React.FC = () => {
  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const [reports, setReports] = useState<LabInvestigationReport[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [selectedReport, setSelectedReport] = useState<LabInvestigationReport | null>(null);
  const [pathologistName, setPathologistName] = useState<string>(
    'Dr. Sudhir V. Deshmukh, MD (Pathology)'
  );
  const [pathologistRegNo, setPathologistRegNo] = useState<string>('MMC-PATH-19842');
  const [verifyModalOpen, setVerifyModalOpen] = useState<boolean>(false);
  const [rejectModalOpen, setRejectModalOpen] = useState<boolean>(false);
  const [rejectReason, setRejectReason] = useState<string>('');

  useEffect(() => {
    LabService.getReports()
      .then((reps) => {
        setReports(reps);
        setIsLoading(false);
      })
      .catch(() => {
        showToast('Failed to load reports', 'error');
        setIsLoading(false);
      });
  }, []);

  const awaitingReports = reports.filter((r) =>
    (
      ['preliminary_result', 'testing_in_progress', 'sample_accessioned', 'validated'] as LabReportStatus[]
    ).includes(r.status)
  );

  const criticalCount = awaitingReports.filter((r) => r.criticalAlertRaised).length;
  const publishedTodayCount = reports.filter(
    (r) => r.status === 'published' || r.status === 'amended'
  ).length;
  const publishRatePct = reports.length > 0 ? (publishedTodayCount / reports.length) * 100 : 0;

  const handleOpenVerify = (report: LabInvestigationReport) => {
    setSelectedReport(report);
    if (report.validatedByPathologistName) {
      setPathologistName(report.validatedByPathologistName);
    }
    setVerifyModalOpen(true);
  };

  const handleOpenReject = (report: LabInvestigationReport) => {
    setSelectedReport(report);
    setRejectReason('');
    setRejectModalOpen(true);
  };

  const handleConfirmPublish = async () => {
    if (!selectedReport) return;
    try {
      const published = await LabService.validateAndPublishReport(
        selectedReport.id,
        pathologistName,
        pathologistRegNo
      );
      setReports((prev) => prev.map((r) => (r.id === published.id ? published : r)));
      setVerifyModalOpen(false);
      setSelectedReport(null);
      showToast(
        `Report for ${selectedReport.patientName} validated and published to Health Locker!`,
        'success'
      );
    } catch {
      showToast('Failed to publish report', 'error');
    }
  };

  const handleConfirmReject = () => {
    if (!selectedReport) return;
    setReports((prev) =>
      prev.map((r) =>
        r.id === selectedReport.id ? { ...r, status: 'testing_in_progress' as LabReportStatus } : r
      )
    );
    setRejectModalOpen(false);
    setSelectedReport(null);
    showToast('Report returned to technician for correction.', 'info');
  };

  const getStatusBadgeVariant = (
    status: LabReportStatus
  ): 'verified' | 'provider_verified' | 'pending' | 'rejected' | 'info' | 'neutral' | 'success' | 'warning' => {
    switch (status) {
      case 'preliminary_result':
        return 'warning';
      case 'testing_in_progress':
        return 'info';
      case 'sample_accessioned':
        return 'neutral';
      case 'validated':
        return 'success';
      default:
        return 'neutral';
    }
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Report Verification Queue"
        subtitle="Review preliminary results and issue qualified pathologist sign-off for Health Locker publication"
        showBack
        backTo="/laboratory/dashboard"
      />

      {/* Summary Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GradientKpiCard
          tone="amber"
          title="Awaiting Review"
          value={awaitingReports.length}
          subtitle="Pending sign-off"
          icon={<Clock className="w-4 h-4 text-white" aria-hidden="true" />}
        />
        <GradientKpiCard
          tone="rose"
          title="Critical Flagged"
          value={criticalCount}
          subtitle="Priority verification"
          icon={<AlertTriangle className="w-4 h-4 text-white" aria-hidden="true" />}
        />
        <GradientKpiCard
          tone="emerald"
          title="Published Reports"
          value={publishedTodayCount}
          subtitle="Delivered to locker"
          icon={<CheckCircle2 className="w-4 h-4 text-white" aria-hidden="true" />}
        />
        <GaugeKpiCard
          title="Verification Progress"
          valueText={`${Math.round(publishRatePct)}%`}
          subtitle={`${publishedTodayCount} of ${reports.length} published`}
          percentage={publishRatePct}
          strokeColor="#C2410C"
          trackColor="#FFEDD5"
          valueColorClass="text-primary"
        />
      </div>

      {/* Report List */}
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
          <Skeleton className="h-24 rounded-xl" />
        </div>
      ) : awaitingReports.length === 0 ? (
        <EmptyState
          title="No reports awaiting verification"
          description="All pending results have been reviewed and published."
        />
      ) : (
        <div className="space-y-3">
          {awaitingReports.map((report) => (
            <div
              key={report.id}
              className={`p-5 rounded-2xl border-2 border-borderLight bg-surface border-l-4 ${
                report.criticalAlertRaised ? 'border-l-rose-500' : 'border-l-amber-500'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-textSecondary flex-shrink-0" />
                    <span className="text-base font-bold text-textPrimary">
                      {report.patientName}
                    </span>
                    {report.criticalAlertRaised && (
                      <span className="flex items-center gap-1 text-xs font-bold text-rose-700 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-full">
                        <AlertTriangle className="w-3 h-3" /> Critical
                      </span>
                    )}
                  </div>
                  <span className="text-xs font-mono text-textSecondary block">
                    {report.patientAbha}
                  </span>
                  <div className="flex items-center gap-1.5 mt-1">
                    <Microscope className="w-3.5 h-3.5 text-primary flex-shrink-0" />
                    <span className="text-sm font-semibold text-primary">{report.testName}</span>
                    <span className="text-xs text-textSecondary">— {report.category}</span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-textSecondary">
                    <FileText className="w-3 h-3" />
                    <span>Ref: {report.referringDoctor}</span>
                    <span>•</span>
                    <span>Tech: {report.technicianName}</span>
                  </div>
                </div>

                <div className="flex flex-col sm:items-end gap-2">
                  <Badge variant={getStatusBadgeVariant(report.status)}>
                    {report.status.replace(/_/g, ' ')}
                  </Badge>
                  <div className="flex items-center gap-2">
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                      onClick={() => handleOpenVerify(report)}
                    >
                      Review &amp; Publish
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-danger border-danger hover:bg-rose-50"
                      leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                      onClick={() => handleOpenReject(report)}
                    >
                      Return to Technician
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Verify & Publish Modal */}
      <Modal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        title="Verify & Publish Report"
      >
        {selectedReport && (
          <div className="space-y-4 text-xs">
            {/* Patient / Test Meta */}
            <div className="p-3 bg-surface rounded-xl border border-borderLight space-y-2">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <div>
                  <span className="text-[10px] text-textSecondary uppercase font-bold block">
                    Patient
                  </span>
                  <span className="font-bold text-textPrimary text-sm">
                    {selectedReport.patientName}
                  </span>
                  <span className="font-mono text-textSecondary block text-[11px]">
                    {selectedReport.patientAbha}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-textSecondary uppercase font-bold block">
                    Investigation
                  </span>
                  <span className="font-bold text-primary text-sm">
                    {selectedReport.testName}
                  </span>
                  <span className="text-textSecondary block text-[11px]">
                    {selectedReport.category}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] text-textSecondary uppercase font-bold block">
                    Referring Doctor
                  </span>
                  <span className="font-bold text-textPrimary text-sm">
                    {selectedReport.referringDoctor}
                  </span>
                  <span className="text-textSecondary block text-[11px]">
                    Tech: {selectedReport.technicianName}
                  </span>
                </div>
              </div>
            </div>

            {/* Read-only Parameter Table */}
            <div>
              <h4 className="font-bold text-textPrimary mb-2 uppercase tracking-wider text-[11px]">
                Assay Parameters (Read-Only)
              </h4>
              <div className="rounded-xl border border-borderLight overflow-hidden divide-y divide-borderLight">
                <div className="grid grid-cols-5 gap-2 px-3 py-2 bg-surface text-[10px] font-bold text-textSecondary uppercase">
                  <span className="col-span-2">Parameter</span>
                  <span>Value / Unit</span>
                  <span>Reference</span>
                  <span>Flag</span>
                </div>
                {selectedReport.parameters.map((param) => (
                  <div
                    key={param.parameterId}
                    className={`grid grid-cols-5 gap-2 px-3 py-2 text-xs ${
                      param.status === 'critical'
                        ? 'bg-rose-50'
                        : param.status === 'high' || param.status === 'low'
                        ? 'bg-amber-50'
                        : ''
                    }`}
                  >
                    <span className="col-span-2 font-semibold text-textPrimary">
                      {param.parameterName}
                    </span>
                    <span className="font-bold text-textPrimary">
                      {param.value}{' '}
                      <span className="font-normal text-textSecondary">{param.unit}</span>
                    </span>
                    <span className="text-textSecondary">{param.referenceInterval}</span>
                    <span>
                      <Badge
                        variant={
                          param.status === 'critical'
                            ? 'rejected'
                            : param.status === 'high' || param.status === 'low'
                            ? 'warning'
                            : 'success'
                        }
                      >
                        {param.status}
                      </Badge>
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Pathologist Sign-Off Inputs */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="text-[10px] font-bold text-textPrimary block mb-1">
                  Pathologist / Lab Director Name
                </label>
                <input
                  type="text"
                  value={pathologistName}
                  onChange={(e) => setPathologistName(e.target.value)}
                  className="aarovya-input px-3 w-full"
                />
              </div>
              <div>
                <label className="text-[10px] font-bold text-textPrimary block mb-1">
                  Medical Council Registration No.
                </label>
                <input
                  type="text"
                  value={pathologistRegNo}
                  onChange={(e) => setPathologistRegNo(e.target.value)}
                  className="aarovya-input px-3 w-full font-mono"
                />
              </div>
            </div>

            {/* Action Row */}
            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setVerifyModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                onClick={handleConfirmPublish}
              >
                Confirm &amp; Publish to Health Locker
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Return to Technician (Reject) Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Return Report for Correction"
      >
        {selectedReport && (
          <div className="space-y-4 text-xs">
            <div className="p-3 bg-surface rounded-xl border border-borderLight">
              <span className="font-bold text-textPrimary block">
                {selectedReport.patientName}
              </span>
              <span className="text-textSecondary">{selectedReport.testName}</span>
            </div>

            <div>
              <label className="font-bold text-textPrimary block mb-1">
                Correction Notes (Required)
              </label>
              <textarea
                rows={3}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Describe the correction needed for the technician"
                className="w-full px-3 py-2 bg-surface border border-borderLight rounded-xl text-textPrimary"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRejectModalOpen(false)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                className="bg-rose-600 hover:bg-rose-700 text-white border-0"
                onClick={handleConfirmReject}
              >
                Return to Technician
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
