import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Microscope,
  UploadCloud,
  CheckCircle2,
  Activity,
  AlertTriangle,
  ShieldCheck,
  Building,
  PhoneCall,
  ArrowRight,
  XCircle,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { useNavigate, Link } from 'react-router-dom';
import { LabKpiCard, LabRingGaugeCard } from '../../components/laboratory/LabKpiCard';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Skeleton } from '../../components/common/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNotifications } from '../../context/NotificationContext';
import { LabService } from '../../services/api';
import {
  LabOrganizationProfile,
  LabBookingItem,
  CriticalEscalationTask,
  LabInvestigationReport,
  LabEvidenceDocument,
} from '../../types';
import { validateFullName, validatePhone } from '../../utils/validation';

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export interface LabDashboardProps {
  openCredentialsOnMount?: boolean;
}

export const LabDashboard: React.FC<LabDashboardProps> = ({ openCredentialsOnMount = false }) => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tr } = useLanguage();
  const { showToast } = useNotifications();

  const [profile, setProfile] = useState<LabOrganizationProfile | null>(null);
  const [bookings, setBookings] = useState<LabBookingItem[]>([]);
  const [reports, setReports] = useState<LabInvestigationReport[]>([]);
  const [criticalTasks, setCriticalTasks] = useState<CriticalEscalationTask[]>([]);
  const [evidenceDocs, setEvidenceDocs] = useState<LabEvidenceDocument[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [orgModalOpen, setOrgModalOpen] = useState(openCredentialsOnMount);
  const [criticalModalTask, setCriticalModalTask] = useState<CriticalEscalationTask | null>(null);
  const [clinicianName, setClinicianName] = useState('');
  const [clinicianPhone, setClinicianPhone] = useState('');
  const [readBackNotes, setReadBackNotes] = useState('');
  const [qualifiedStaffName, setQualifiedStaffName] = useState(user?.name || '');
  const [modalError, setModalError] = useState('');

  useEffect(() => {
    if (openCredentialsOnMount) {
      setOrgModalOpen(true);
    }
  }, [openCredentialsOnMount]);

  const loadLabWorkspace = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [prof, bkList, repList, panicList, docs] = await Promise.all([
        LabService.getOrganizationProfile(),
        LabService.getBookings(),
        LabService.getReports(),
        LabService.getCriticalEscalationTasks(),
        LabService.getEvidenceDocuments(),
      ]);
      setProfile(prof);
      setBookings(Array.isArray(bkList) ? bkList : []);
      setReports(Array.isArray(repList) ? repList : []);
      setCriticalTasks(Array.isArray(panicList) ? panicList : []);
      setEvidenceDocs(Array.isArray(docs) ? docs : []);
    } catch (err: unknown) {
      setLoadError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to load the Laboratory Portal.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadLabWorkspace();
  }, [loadLabWorkspace]);

  const handleOpenAcknowledgeCritical = (task: CriticalEscalationTask) => {
    setCriticalModalTask(task);
    setClinicianName(task.referringDoctor);
    setClinicianPhone(task.referringDoctorPhone);
    setReadBackNotes('');
    setModalError('');
  };

  const handleConfirmCriticalAcknowledgment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!criticalModalTask) return;

    const nameRes = validateFullName(clinicianName, true);
    if (!nameRes.valid) {
      setModalError(nameRes.error || 'Clinician name is required.');
      return;
    }
    const phoneRes = validatePhone(clinicianPhone, true);
    if (!phoneRes.valid) {
      setModalError(phoneRes.error || 'Valid clinician phone number is required.');
      return;
    }
    if (!qualifiedStaffName.trim()) {
      setModalError('Lab personnel name is required.');
      return;
    }

    try {
      const updated = await LabService.acknowledgeCriticalResult(
        criticalModalTask.id,
        clinicianName.trim(),
        clinicianPhone.trim(),
        readBackNotes.trim() || 'Verbal read-back confirmed with attending clinician.',
        qualifiedStaffName.trim()
      );
      setCriticalTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      setCriticalModalTask(null);
      showToast('Critical result acknowledgment recorded.', 'success');
    } catch {
      showToast('Failed to record critical result acknowledgment.', 'error');
    }
  };

  const pendingTestsCount = useMemo(
    () =>
      bookings.filter(
        (b) =>
          b.bookingStatus === 'booked' ||
          b.bookingStatus === 'rescheduled' ||
          b.bookingStatus === 'specimen_collected'
      ).length,
    [bookings]
  );
  const inProgressCount = useMemo(
    () => bookings.filter((b) => b.bookingStatus === 'processing').length,
    [bookings]
  );
  const awaitingVerificationCount = useMemo(
    () =>
      reports.filter(
        (r) =>
          r.status === 'preliminary_result' ||
          r.status === 'testing_in_progress' ||
          r.status === 'sample_accessioned'
      ).length,
    [reports]
  );
  const completedReports = useMemo(
    () => reports.filter((r) => r.status === 'published' || r.status === 'validated'),
    [reports]
  );
  const pendingPanic = useMemo(
    () => criticalTasks.filter((t) => t.escalationStatus === 'escalated_pending_human_call'),
    [criticalTasks]
  );

  const reportCompletionPct =
    reports.length > 0 ? (completedReports.length / reports.length) * 100 : 0;
  const totalQueueCount =
    pendingTestsCount + inProgressCount + awaitingVerificationCount + completedReports.length;

  const diagnosticDonutData = useMemo(
    () => [
      { name: tr('Pending Tests'), value: pendingTestsCount, color: '#638F95' },
      { name: tr('In Progress'), value: inProgressCount, color: '#426E78' },
      { name: tr('To Verify'), value: awaitingVerificationCount, color: '#244C5A' },
      { name: tr('Published'), value: completedReports.length, color: '#15803D' },
    ],
    [tr, pendingTestsCount, inProgressCount, awaitingVerificationCount, completedReports.length]
  );

  const nonZeroDonut = diagnosticDonutData.filter((d) => d.value > 0);

  const throughputBarData = useMemo(
    () => [
      { label: tr('Pending'), count: pendingTestsCount, color: '#638F95' },
      { label: tr('Testing'), count: inProgressCount, color: '#426E78' },
      { label: tr('Verify'), count: awaitingVerificationCount, color: '#32606B' },
      { label: tr('Published'), count: completedReports.length, color: '#15803D' },
      { label: tr('Alerts'), count: pendingPanic.length, color: '#DC2626' },
    ],
    [
      tr,
      pendingTestsCount,
      inProgressCount,
      awaitingVerificationCount,
      completedReports.length,
      pendingPanic.length,
    ]
  );

  const nextRequisition =
    bookings.find((b) => b.bookingStatus !== 'completed') || bookings[0];

  const labName =
    user?.facilityName || profile?.organizationName || user?.name || tr('Diagnostic Laboratory');
  const verificationStatus = profile?.verificationStatus || 'pending';

  if (loadError) {
    return (
      <ErrorState
        title={tr('Laboratory Portal Unavailable')}
        message={loadError}
        onRetry={loadLabWorkspace}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Executive Laboratory Header */}
      <section className="lab-page-heading lab-card border-l-4 border-l-[#426E78] px-6 py-5">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-2 min-w-0">
            <div className="flex flex-wrap items-center gap-2 text-[12px] font-semibold">
              {verificationStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{tr('Verified Diagnostic Laboratory')}</span>
                </span>
              ) : verificationStatus === 'under_review' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  <span>{tr('Verification Under Review')}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                  <XCircle className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                  <span>{tr('Verification Pending')}</span>
                </span>
              )}
              {profile?.nablAccreditationNumber && (
                <span className="px-2.5 py-1 rounded-full bg-[#E8F2F2] text-[#244C5A] border border-[#B7D2D5] font-mono">
                  {tr('Reg')}: {profile.nablAccreditationNumber}
                </span>
              )}
            </div>

            <h1 className="lab-title truncate">{labName}</h1>

            <p className="text-[14.5px] text-[#415D66] leading-[1.5]">
              {profile?.chiefPathologistName
                ? `${tr('Pathologist')}: ${profile.chiefPathologistName} · ${profile.location.city}`
                : tr('Manage diagnostic orders, specimen processing, report verification, and uploads.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 flex-shrink-0">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Building className="w-4 h-4 text-[#426E78]" />}
              onClick={() => setOrgModalOpen(true)}
              className="lab-btn-secondary"
            >
              {tr('Lab Credentials')}
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<UploadCloud className="w-4 h-4" />}
              onClick={() => navigate('/laboratory/upload-report')}
              className="lab-btn-primary"
            >
              {tr('Upload Report')}
            </Button>
          </div>
        </div>
      </section>

      {/* 2. KPI Summary Row */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 xl:gap-5 items-stretch">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-[124px] rounded-[12px]" />
          ))}
        </div>
      ) : (
        <section
          aria-label="Laboratory summary"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 xl:gap-5 items-stretch"
        >
          <LabKpiCard
            variant="deep"
            title={tr('Pending Tests')}
            value={pendingTestsCount}
            subtitle={tr('Awaiting specimen intake')}
            icon={<Clock className="w-5 h-5" aria-hidden="true" />}
            onClick={() => navigate('/laboratory/pending-tests')}
          />
          <LabKpiCard
            variant="primary"
            title={tr('Tests in Progress')}
            value={inProgressCount}
            subtitle={tr('Currently processing')}
            icon={<Activity className="w-5 h-5" aria-hidden="true" />}
            onClick={() => navigate('/laboratory/in-progress')}
          />
          <LabKpiCard
            variant="hover"
            title={tr('Awaiting Verification')}
            value={awaitingVerificationCount}
            subtitle={tr('Ready for pathologist sign-off')}
            icon={<Microscope className="w-5 h-5" aria-hidden="true" />}
            onClick={() => navigate('/laboratory/report-verification')}
          />
          <LabKpiCard
            variant="soft"
            title={tr('Completed Reports')}
            value={completedReports.length}
            subtitle={tr('Published results')}
            icon={<CheckCircle2 className="w-5 h-5" aria-hidden="true" />}
            onClick={() => navigate('/laboratory/report-history')}
          />
          <LabRingGaugeCard
            title={tr('Publish Rate')}
            valueText={`${Math.round(reportCompletionPct)}% ${tr('Done')}`}
            subtitle={`${completedReports.length} ${tr('of')} ${reports.length} ${tr('reports')}`}
            percentage={reportCompletionPct}
            onClick={() => navigate('/laboratory/report-history')}
          />
        </section>
      )}

      {/* Critical Panic Escalation Banner (semantic alert preserved) */}
      {pendingPanic.length > 0 && (
        <section className="p-5 rounded-[12px] bg-rose-50 border border-rose-300 border-l-4 border-l-rose-600 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-[10px] bg-rose-600 text-white flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-[16px] font-semibold text-rose-950">
                  {tr('Critical Value Notification Required')} ({pendingPanic.length})
                </h2>
                <p className="text-[14px] text-rose-900 mt-0.5">
                  {pendingPanic[0].patientName} · {pendingPanic[0].testName} ·{' '}
                  <strong>{pendingPanic[0].observedValue}</strong>
                </p>
              </div>
            </div>
            <Button
              variant="danger"
              size="sm"
              leftIcon={<PhoneCall className="w-4 h-4" />}
              onClick={() => handleOpenAcknowledgeCritical(pendingPanic[0])}
            >
              {tr('Document Call Read-Back')}
            </Button>
          </div>
        </section>
      )}

      {/* 3. Visual Operations Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Workload Donut */}
        <section className="lg:col-span-4 lab-card p-5 sm:p-6 flex flex-col justify-between gap-4">
          <div className="pb-3 border-b border-[#DFECEC]">
            <h2 className="lab-card-title">{tr('Diagnostic Workload Mix')}</h2>
            <p className="text-[13px] text-[#5C7780] mt-0.5">
              {tr('Orders and reports by workflow stage')}
            </p>
          </div>

          <div className="flex items-center gap-5 my-auto">
            <div className="relative w-36 h-36 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      nonZeroDonut.length > 0
                        ? nonZeroDonut
                        : [{ name: 'No Data', value: 1, color: '#DCEAEA' }]
                    }
                    cx="50%"
                    cy="50%"
                    innerRadius={44}
                    outerRadius={64}
                    paddingAngle={nonZeroDonut.length > 1 ? 3 : 0}
                    dataKey="value"
                    stroke="none"
                  >
                    {(nonZeroDonut.length > 0
                      ? nonZeroDonut
                      : [{ name: 'No Data', value: 1, color: '#DCEAEA' }]
                    ).map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '10px',
                      border: '1px solid #C7DADA',
                      fontSize: '13px',
                      color: '#142B32',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-[22px] font-bold text-[#142B32] tabular-nums leading-none">
                  {totalQueueCount}
                </span>
                <span className="text-[12px] font-medium text-[#5C7780] mt-1">{tr('Tasks')}</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              {diagnosticDonutData.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-2 text-[13px]">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-[#415D66] truncate">{item.name}</span>
                  </div>
                  <span className="font-semibold text-[#142B32] tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Next Requisition Spotlight (Deep Teal Card) */}
        <section className="lg:col-span-4 relative overflow-hidden rounded-[12px] p-5 sm:p-6 text-white bg-[#244C5A] border border-[#1C3D49] shadow-sm flex flex-col justify-between gap-4">
          <div className="pointer-events-none absolute -right-12 -bottom-12 w-40 h-40 rounded-full bg-[#426E78]/40" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium">
              <Microscope className="w-3.5 h-3.5" aria-hidden="true" />
              {tr('Next Requisition')}
            </span>
            <span className="text-[12.5px] font-medium text-[#CFE3E6] tabular-nums">
              {bookings.length} {tr('Assigned')}
            </span>
          </div>

          {nextRequisition ? (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2.5 my-auto py-1">
              <div className="w-14 h-14 rounded-[14px] bg-[#638F95] border border-white/30 flex items-center justify-center text-[18px] font-bold text-white shadow-sm">
                {getInitials(nextRequisition.patientName)}
              </div>
              <div className="space-y-1 max-w-full">
                <h3 className="text-[17px] font-semibold text-white truncate px-2">
                  {nextRequisition.patientName}
                </h3>
                <p className="text-[13px] text-[#DCEBED] font-medium truncate px-2">
                  {nextRequisition.testNames.join(', ')}
                </p>
                <p className="text-[12px] font-medium text-white bg-white/12 border border-white/20 rounded-full px-3 py-1 inline-block mt-1">
                  {tr('Ref')}: {nextRequisition.referringDoctor} · {nextRequisition.timeSlot}
                </p>
              </div>
              <div className="flex items-center gap-2.5 pt-2 w-full">
                <button
                  type="button"
                  onClick={() => navigate('/laboratory/test-requests')}
                  className="flex-1 min-h-[40px] px-3 rounded-[8px] bg-[#32606B] hover:bg-[#638F95] text-white border border-white/25 text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <span>{tr('Track Sample')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/laboratory/upload-report')}
                  className="flex-1 min-h-[40px] px-3 rounded-[8px] bg-white hover:bg-[#E8F2F2] text-[#244C5A] text-[13.5px] font-semibold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                >
                  <UploadCloud className="w-4 h-4" aria-hidden="true" />
                  <span>{tr('Enter Results')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2.5 my-auto py-3">
              <div className="w-12 h-12 rounded-[12px] bg-white/15 border border-white/25 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-[#B7D2D5]" aria-hidden="true" />
              </div>
              <h3 className="text-[17px] font-semibold text-white">{tr('No Pending Requisitions')}</h3>
              <p className="text-[13px] text-[#CFE3E6] max-w-xs">
                {tr('Review completed laboratory reports or upload new assay results.')}
              </p>
              <button
                type="button"
                onClick={() => navigate('/laboratory/upload-report')}
                className="mt-1 px-4 py-2 rounded-[8px] bg-white text-[#244C5A] text-[13.5px] font-semibold hover:bg-[#E8F2F2] transition-colors"
              >
                {tr('Upload Report')}
              </button>
            </div>
          )}
        </section>

        {/* Operations Breakdown Bar Chart */}
        <section className="lg:col-span-4 lab-card p-5 sm:p-6 flex flex-col justify-between gap-3">
          <div className="pb-3 border-b border-[#DFECEC]">
            <h2 className="lab-card-title">{tr('Operations Breakdown')}</h2>
            <p className="text-[13px] text-[#5C7780] mt-0.5">
              {tr('Color-coded counts by laboratory status')}
            </p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={throughputBarData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#DFECEC" vertical={false} />
                <XAxis dataKey="label" stroke="#415D66" fontSize={12} tickLine={false} />
                <YAxis stroke="#415D66" fontSize={12} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: '#E8F2F2' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #C7DADA',
                    fontSize: '13px',
                    color: '#142B32',
                  }}
                />
                <Bar dataKey="count" name="Count" radius={[6, 6, 0, 0]} maxBarSize={36}>
                  {throughputBarData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* 4. Focused Diagnostic Order Queue Table & Recent Reports Table */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-stretch">
        <section className="xl:col-span-7 lab-card h-full p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="lab-section-title">{tr('Diagnostic Order Queue')}</h2>
              <p className="text-[13.5px] text-[#5C7780] mt-0.5">
                {tr('Assigned diagnostic requisitions and testing status')}
              </p>
            </div>
            <Link
              to="/laboratory/test-requests"
              className="text-[14px] font-semibold text-[#426E78] hover:text-[#244C5A] inline-flex items-center gap-1 transition-colors"
            >
              <span>{tr('View all')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 rounded-[10px]" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              title={tr('No diagnostic orders')}
              description={tr('Assigned laboratory test orders will appear here.')}
            />
          ) : (
            <div className="lab-table-wrapper">
              <table className="lab-table">
                <thead>
                  <tr>
                    <th>{tr('Patient')}</th>
                    <th>{tr('Requested Tests')}</th>
                    <th>{tr('Status')}</th>
                    <th className="text-right lab-table-actions-col">{tr('Action')}</th>
                  </tr>
                </thead>
                <tbody>
                  {bookings.map((bk) => (
                    <tr key={bk.id}>
                      <td>
                        <div className="flex items-center gap-3 min-w-[160px]">
                          <div className="w-9 h-9 rounded-[8px] bg-[#E8F2F2] text-[#244C5A] border border-[#C7DADA] font-semibold text-[12px] flex items-center justify-center flex-shrink-0">
                            {getInitials(bk.patientName)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-[#142B32] truncate">
                              {bk.patientName}
                            </p>
                            <p className="text-[12px] text-[#5C7780] truncate">
                              {bk.age} yrs · {bk.gender}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div className="max-w-[240px]">
                          <p className="font-medium text-[#244C5A] truncate">
                            {bk.testNames.join(', ')}
                          </p>
                          <p className="text-[12px] text-[#5C7780] truncate">
                            Ref: {bk.referringDoctor} · {bk.scheduledDate}
                          </p>
                        </div>
                      </td>
                      <td>
                        <Badge
                          variant={
                            bk.bookingStatus === 'completed'
                              ? 'verified'
                              : bk.bookingStatus === 'processing'
                              ? 'info'
                              : 'pending'
                          }
                          size="sm"
                        >
                          {bk.bookingStatus.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                      <td className="text-right whitespace-nowrap lab-table-actions-cell">
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => navigate('/laboratory/upload-report')}
                          className="lab-btn-primary"
                        >
                          {tr('Enter Results')}
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <section className="xl:col-span-5 lab-card h-full p-5 sm:p-6 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="lab-section-title">{tr('Recent Laboratory Reports')}</h2>
              <p className="text-[13.5px] text-[#5C7780] mt-0.5">
                {tr('Latest submitted and verified results')}
              </p>
            </div>
            <Link
              to="/laboratory/report-history"
              className="text-[14px] font-semibold text-[#426E78] hover:text-[#244C5A] transition-colors"
            >
              {tr('History')}
            </Link>
          </div>

          {reports.length === 0 ? (
            <EmptyState
              title={tr('No reports uploaded yet')}
              description={tr('Upload and verify diagnostic test results to publish them.')}
              action={
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => navigate('/laboratory/upload-report')}
                  className="lab-btn-primary"
                >
                  {tr('Upload Report')}
                </Button>
              }
            />
          ) : (
            <div className="lab-table-wrapper">
              <table className="lab-table">
                <thead>
                  <tr>
                    <th>{tr('Test & Patient')}</th>
                    <th className="text-right">{tr('Status')}</th>
                  </tr>
                </thead>
                <tbody>
                  {reports.slice(0, 5).map((rep) => (
                    <tr
                      key={rep.id}
                      onClick={() => navigate('/laboratory/report-verification')}
                      className="cursor-pointer"
                    >
                      <td>
                        <p className="font-semibold text-[#142B32] truncate max-w-[220px]">
                          {rep.testName}
                        </p>
                        <p className="text-[12px] text-[#5C7780] truncate">
                          {rep.patientName} · {rep.bookingId}
                        </p>
                      </td>
                      <td className="text-right whitespace-nowrap">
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
                          {rep.status === 'published' || rep.status === 'validated'
                            ? 'Published'
                            : rep.status === 'preliminary_result'
                            ? 'Awaiting Review'
                            : rep.status.replace(/_/g, ' ')}
                        </Badge>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {/* Organization Profile Modal */}
      <Modal
        isOpen={orgModalOpen}
        onClose={() => setOrgModalOpen(false)}
        title="Laboratory Registration & Credentials"
        description="Facility registration details and submitted accreditation documents."
      >
        {profile ? (
          <div className="space-y-4 text-[14px]">
            <div className="p-4 bg-[#F2F7F7] rounded-[10px] border border-[#C7DADA] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-[#142B32]">{profile.organizationName}</span>
                <Badge variant={profile.verificationStatus === 'verified' ? 'verified' : 'pending'}>
                  {profile.verificationStatus}
                </Badge>
              </div>
              <p className="text-[#415D66] text-[13.5px]">
                Registration ID: <strong className="text-[#142B32]">{profile.nablAccreditationNumber}</strong>
              </p>
              <p className="text-[#415D66] text-[13.5px]">
                Address: {profile.location.address}, {profile.location.city}
              </p>
            </div>

            <div>
              <h4 className="text-[15px] font-semibold text-[#142B32] mb-2.5">Submitted Documents</h4>
              {evidenceDocs.length === 0 ? (
                <p className="text-[13.5px] text-[#5C7780]">No documents uploaded.</p>
              ) : (
                <div className="space-y-2">
                  {evidenceDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3.5 bg-white rounded-[10px] border border-[#C7DADA] flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-[#142B32] block truncate text-[13.5px]">
                          {doc.name}
                        </span>
                        <span className="text-[12.5px] text-[#5C7780]">{doc.documentType}</span>
                      </div>
                      <Badge
                        variant={doc.verificationStatus === 'verified' ? 'verified' : 'pending'}
                        size="sm"
                      >
                        {doc.verificationStatus}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        ) : (
          <p className="text-[14px] text-[#5C7780]">Laboratory profile details are unavailable.</p>
        )}
      </Modal>

      {/* Critical Result Acknowledgment Modal */}
      <Modal
        isOpen={!!criticalModalTask}
        onClose={() => setCriticalModalTask(null)}
        title="Document Critical Result Notification"
        description="Record verbal confirmation with the referring clinician."
      >
        {criticalModalTask && (
          <form onSubmit={handleConfirmCriticalAcknowledgment} noValidate className="space-y-4">
            {modalError && (
              <p
                role="alert"
                className="text-[13px] font-medium text-rose-800 p-3 rounded-[8px] bg-rose-50 border border-rose-200"
              >
                {modalError}
              </p>
            )}
            <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-[10px] text-[13.5px]">
              <p className="font-semibold text-rose-950">{criticalModalTask.observedValue}</p>
              <p className="text-[12.5px] text-rose-800 mt-0.5">
                Patient: {criticalModalTask.patientName} · Reference:{' '}
                {criticalModalTask.referenceInterval}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="crit-doc-name" className="lab-label">
                  Clinician Contacted <span className="text-rose-600">*</span>
                </label>
                <input
                  id="crit-doc-name"
                  type="text"
                  required
                  value={clinicianName}
                  onChange={(e) => setClinicianName(e.target.value)}
                  className="lab-input"
                />
              </div>
              <div>
                <label htmlFor="crit-doc-phone" className="lab-label">
                  Phone Number <span className="text-rose-600">*</span>
                </label>
                <input
                  id="crit-doc-phone"
                  type="tel"
                  required
                  value={clinicianPhone}
                  onChange={(e) => setClinicianPhone(e.target.value)}
                  className="lab-input"
                />
              </div>
            </div>

            <div>
              <label htmlFor="crit-staff" className="lab-label">
                Laboratory Staff Member <span className="text-rose-600">*</span>
              </label>
              <input
                id="crit-staff"
                type="text"
                required
                value={qualifiedStaffName}
                onChange={(e) => setQualifiedStaffName(e.target.value)}
                className="lab-input"
              />
            </div>

            <div>
              <label htmlFor="crit-notes" className="lab-label">
                Confirmation Notes
              </label>
              <textarea
                id="crit-notes"
                rows={3}
                value={readBackNotes}
                onChange={(e) => setReadBackNotes(e.target.value)}
                placeholder="Enter verbal read-back details"
                className="lab-textarea"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DFECEC]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCriticalModalTask(null)}
                className="lab-btn-secondary"
              >
                Cancel
              </Button>
              <Button type="submit" variant="danger" size="sm">
                Confirm Notification
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
