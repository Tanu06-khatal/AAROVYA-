import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { Skeleton } from '../../components/common/Skeleton';
import { LabKpiCard, LabRingGaugeCard } from '../../components/laboratory/LabKpiCard';
import {
  ShieldCheck,
  Microscope,
  AlertTriangle,
  CheckCircle2,
  Edit3,
  Clock,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { LabService } from '../../services/api';
import { LabInvestigationReport, LabReportStatus } from '../../types';

export const LabReportVerification: React.FC = () => {
  const { showToast } = useNotifications();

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
  }, [showToast]);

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
    if (!rejectReason.trim()) {
      showToast('Please provide correction notes before returning the report.', 'error');
      return;
    }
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
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 xl:gap-5 items-stretch">
        <LabKpiCard
          variant="deep"
          title="Awaiting Review"
          value={awaitingReports.length}
          subtitle="Pending sign-off"
          icon={<Clock className="w-5 h-5" aria-hidden="true" />}
        />
        <LabKpiCard
          variant="critical"
          title="Critical Flagged"
          value={criticalCount}
          subtitle="Priority verification"
          icon={<AlertTriangle className="w-5 h-5" aria-hidden="true" />}
        />
        <LabKpiCard
          variant="soft"
          title="Published Reports"
          value={publishedTodayCount}
          subtitle="Delivered to locker"
          icon={<CheckCircle2 className="w-5 h-5" aria-hidden="true" />}
        />
        <LabRingGaugeCard
          title="Verification Progress"
          valueText={`${Math.round(publishRatePct)}%`}
          subtitle={`${publishedTodayCount} of ${reports.length} published`}
          percentage={publishRatePct}
        />
      </div>

      {/* Report Verification Table */}
      <section className="lab-card p-5 sm:p-6 space-y-4">
        <div>
          <h2 className="lab-section-title">Pending Sign-Off Reports</h2>
          <p className="text-[13.5px] text-[#5C7780] mt-0.5">
            Inspect assay results and digitally sign reports before patient locker publication
          </p>
        </div>

        {isLoading ? (
          <div className="space-y-3">
            <Skeleton className="h-16 rounded-[10px]" />
            <Skeleton className="h-16 rounded-[10px]" />
            <Skeleton className="h-16 rounded-[10px]" />
          </div>
        ) : awaitingReports.length === 0 ? (
          <EmptyState
            title="No reports awaiting verification"
            description="All pending results have been reviewed and published."
          />
        ) : (
          <div className="lab-table-wrapper">
            <table className="lab-table">
              <thead>
                <tr>
                  <th>Patient</th>
                  <th>Investigation</th>
                  <th>Clinician &amp; Tech</th>
                  <th>Status</th>
                  <th className="text-right lab-table-actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {awaitingReports.map((report) => (
                  <tr
                    key={report.id}
                    className={report.criticalAlertRaised ? '!bg-rose-50/50' : ''}
                  >
                    <td>
                      <div className="space-y-0.5">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-semibold text-[#142B32]">
                            {report.patientName}
                          </span>
                          {report.criticalAlertRaised && (
                            <span className="inline-flex items-center gap-1 text-[12px] font-semibold text-rose-700 bg-rose-100 border border-rose-200 px-2 py-0.5 rounded-full">
                              <AlertTriangle className="w-3 h-3" aria-hidden="true" /> Critical
                            </span>
                          )}
                        </div>
                        <p className="text-[12px] font-mono text-[#5C7780]">
                          {report.patientAbha}
                        </p>
                      </div>
                    </td>
                    <td>
                      <div className="flex items-start gap-2">
                        <Microscope className="w-4 h-4 text-[#426E78] flex-shrink-0 mt-0.5" aria-hidden="true" />
                        <div>
                          <p className="font-medium text-[#244C5A]">{report.testName}</p>
                          <p className="text-[12px] text-[#5C7780]">{report.category}</p>
                        </div>
                      </div>
                    </td>
                    <td>
                      <p className="text-[#142B32]">Ref: {report.referringDoctor}</p>
                      <p className="text-[12px] text-[#5C7780]">Tech: {report.technicianName}</p>
                    </td>
                    <td className="whitespace-nowrap">
                      <Badge variant={getStatusBadgeVariant(report.status)} size="sm">
                        {report.status.replace(/_/g, ' ')}
                      </Badge>
                    </td>
                    <td className="text-right lab-table-actions-cell">
                      <div className="lab-table-actions">
                        <Button
                          variant="primary"
                          size="sm"
                          leftIcon={<ShieldCheck className="w-3.5 h-3.5" />}
                          onClick={() => handleOpenVerify(report)}
                          className="lab-btn-primary"
                        >
                          Review &amp; Publish
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          className="text-rose-700 border-rose-300 bg-white hover:bg-rose-50"
                          leftIcon={<Edit3 className="w-3.5 h-3.5" />}
                          onClick={() => handleOpenReject(report)}
                        >
                          Return to Technician
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Verify & Publish Modal */}
      <Modal
        isOpen={verifyModalOpen}
        onClose={() => setVerifyModalOpen(false)}
        title="Verify & Publish Report"
      >
        {selectedReport && (
          <div className="space-y-4">
            <div className="p-4 bg-[#F2F7F7] rounded-[10px] border border-[#C7DADA] grid grid-cols-1 sm:grid-cols-3 gap-3 text-[13.5px]">
              <div>
                <span className="text-[12px] text-[#5C7780] uppercase font-semibold block">
                  Patient
                </span>
                <span className="font-semibold text-[#142B32] block mt-0.5">
                  {selectedReport.patientName}
                </span>
                <span className="font-mono text-[#5C7780] block text-[12px]">
                  {selectedReport.patientAbha}
                </span>
              </div>
              <div>
                <span className="text-[12px] text-[#5C7780] uppercase font-semibold block">
                  Investigation
                </span>
                <span className="font-semibold text-[#244C5A] block mt-0.5">
                  {selectedReport.testName}
                </span>
                <span className="text-[#5C7780] block text-[12px]">
                  {selectedReport.category}
                </span>
              </div>
              <div>
                <span className="text-[12px] text-[#5C7780] uppercase font-semibold block">
                  Referring Doctor
                </span>
                <span className="font-semibold text-[#142B32] block mt-0.5">
                  {selectedReport.referringDoctor}
                </span>
                <span className="text-[#5C7780] block text-[12px]">
                  Tech: {selectedReport.technicianName}
                </span>
              </div>
            </div>

            <div>
              <h4 className="text-[13px] font-semibold text-[#142B32] mb-2 uppercase tracking-wider">
                Assay Parameters (Read-Only)
              </h4>
              <div className="lab-table-wrapper">
                <table className="lab-table">
                  <thead>
                    <tr>
                      <th>Parameter</th>
                      <th>Value / Unit</th>
                      <th>Reference</th>
                      <th>Flag</th>
                    </tr>
                  </thead>
                  <tbody>
                    {selectedReport.parameters.map((param) => (
                      <tr
                        key={param.parameterId}
                        className={
                          param.status === 'critical'
                            ? '!bg-rose-50'
                            : param.status === 'high' || param.status === 'low'
                            ? '!bg-amber-50'
                            : ''
                        }
                      >
                        <td className="font-medium text-[#142B32]">{param.parameterName}</td>
                        <td className="font-semibold text-[#142B32]">
                          {param.value}{' '}
                          <span className="font-normal text-[#5C7780]">{param.unit}</span>
                        </td>
                        <td className="text-[#415D66]">{param.referenceInterval}</td>
                        <td>
                          <Badge
                            variant={
                              param.status === 'critical'
                                ? 'rejected'
                                : param.status === 'high' || param.status === 'low'
                                ? 'warning'
                                : 'success'
                            }
                            size="sm"
                          >
                            {param.status}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="lab-label">
                  Pathologist / Lab Director Name <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={pathologistName}
                  onChange={(e) => setPathologistName(e.target.value)}
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">
                  Medical Council Registration No. <span className="text-rose-600">*</span>
                </label>
                <input
                  type="text"
                  value={pathologistRegNo}
                  onChange={(e) => setPathologistRegNo(e.target.value)}
                  className="lab-input font-mono"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DFECEC]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setVerifyModalOpen(false)}
                className="lab-btn-secondary"
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<ShieldCheck className="w-4 h-4" />}
                onClick={handleConfirmPublish}
                className="lab-btn-primary"
              >
                Confirm &amp; Publish to Health Locker
              </Button>
            </div>
          </div>
        )}
      </Modal>

      {/* Return to Technician Modal */}
      <Modal
        isOpen={rejectModalOpen}
        onClose={() => setRejectModalOpen(false)}
        title="Return Report for Correction"
      >
        {selectedReport && (
          <div className="space-y-4">
            <div className="p-3.5 bg-[#F2F7F7] rounded-[10px] border border-[#C7DADA] text-[14px]">
              <span className="font-semibold text-[#142B32] block">
                {selectedReport.patientName}
              </span>
              <span className="text-[#415D66] text-[13.5px]">{selectedReport.testName}</span>
            </div>

            <div>
              <label className="lab-label">
                Correction Notes <span className="text-rose-600">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={rejectReason}
                onChange={(e) => setRejectReason(e.target.value)}
                placeholder="Describe the correction needed for the technician"
                className="lab-textarea"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DFECEC]">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setRejectModalOpen(false)}
                className="lab-btn-secondary"
              >
                Cancel
              </Button>
              <Button variant="danger" size="sm" onClick={handleConfirmReject}>
                Return to Technician
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
