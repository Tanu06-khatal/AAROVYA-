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
import { GradientKpiCard, GaugeKpiCard } from '../../components/common/ExecutiveStats';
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

export const LabDashboard: React.FC = () => {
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

  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [criticalModalTask, setCriticalModalTask] = useState<CriticalEscalationTask | null>(null);
  const [clinicianName, setClinicianName] = useState('');
  const [clinicianPhone, setClinicianPhone] = useState('');
  const [readBackNotes, setReadBackNotes] = useState('');
  const [qualifiedStaffName, setQualifiedStaffName] = useState(user?.name || '');
  const [modalError, setModalError] = useState('');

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
      { name: tr('Pending Tests'), value: pendingTestsCount, color: '#F59E0B' },
      { name: tr('In Progress'), value: inProgressCount, color: '#C2410C' },
      { name: tr('To Verify'), value: awaitingVerificationCount, color: '#2563EB' },
      { name: tr('Published'), value: completedReports.length, color: '#16A34A' },
    ],
    [tr, pendingTestsCount, inProgressCount, awaitingVerificationCount, completedReports.length]
  );

  const nonZeroDonut = diagnosticDonutData.filter((d) => d.value > 0);

  const throughputBarData = useMemo(
    () => [
      { label: tr('Pending'), count: pendingTestsCount, color: '#F59E0B' },
      { label: tr('Testing'), count: inProgressCount, color: '#C2410C' },
      { label: tr('Verify'), count: awaitingVerificationCount, color: '#2563EB' },
      { label: tr('Published'), count: completedReports.length, color: '#16A34A' },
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
    <div className="space-y-5">
      {/* 1. Compact Laboratory Welcome Header */}
      <section className="bg-surface rounded-2xl border-[1.5px] border-border border-l-4 border-l-primary px-5 py-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {verificationStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{tr('Verified Diagnostic Laboratory')}</span>
                </span>
              ) : verificationStatus === 'under_review' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" aria-hidden="true" />
                  <span>{tr('Verification Under Review')}</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                  <XCircle className="w-3.5 h-3.5 text-rose-600" aria-hidden="true" />
                  <span>{tr('Verification Pending')}</span>
                </span>
              )}
              {profile?.nablAccreditationNumber && (
                <span className="px-2.5 py-0.5 rounded-full bg-primary-50 text-primary border border-primary/20 font-mono">
                  {tr('Reg')}: {profile.nablAccreditationNumber}
                </span>
              )}
            </div>

            <h1 className="type-dashboard-greeting text-textPrimary">{labName}</h1>

            <p className="text-sm text-textSecondary">
              {profile?.chiefPathologistName
                ? `${tr('Pathologist')}: ${profile.chiefPathologistName} · ${profile.location.city}`
                : tr('Manage diagnostic orders, specimen processing, report verification, and uploads.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Building className="w-4 h-4 text-primary" />}
              onClick={() => setOrgModalOpen(true)}
            >
              {tr('Lab Credentials')}
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<UploadCloud className="w-4 h-4" />}
              onClick={() => navigate('/laboratory/upload-report')}
            >
              {tr('Upload Report')}
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Vibrant Multi-Color Diagnostic KPI + Ring Gauge Row */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <section
          aria-label="Laboratory summary"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4"
        >
          <GradientKpiCard
            tone="orange"
            title={tr('Pending Tests')}
            value={pendingTestsCount}
            subtitle={tr('Awaiting specimen intake')}
            icon={<Clock className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/laboratory/pending-tests')}
          />
          <GradientKpiCard
            tone="amber"
            title={tr('Tests in Progress')}
            value={inProgressCount}
            subtitle={tr('Currently processing')}
            icon={<Activity className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/laboratory/in-progress')}
          />
          <GradientKpiCard
            tone="blue"
            title={tr('Awaiting Verification')}
            value={awaitingVerificationCount}
            subtitle={tr('Ready for pathologist sign-off')}
            icon={<Microscope className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/laboratory/report-verification')}
          />
          <GradientKpiCard
            tone="emerald"
            title={tr('Completed Reports')}
            value={completedReports.length}
            subtitle={tr('Published results')}
            icon={<CheckCircle2 className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/laboratory/report-history')}
          />
          <GaugeKpiCard
            title={tr('Publish Rate')}
            valueText={`${Math.round(reportCompletionPct)}% ${tr('Done')}`}
            subtitle={`${completedReports.length} ${tr('of')} ${reports.length} ${tr('reports')}`}
            percentage={reportCompletionPct}
            strokeColor="#C2410C"
            trackColor="#FFEDD5"
            valueColorClass="text-primary"
            onClick={() => navigate('/laboratory/report-history')}
          />
        </section>
      )}

      {/* Critical Panic Escalation (only if pending items exist) */}
      {pendingPanic.length > 0 && (
        <section className="p-4 sm:p-5 rounded-2xl bg-rose-50 border-2 border-rose-300 shadow-xs">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-xl bg-emergency text-white flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="type-card-heading text-rose-950">
                  {tr('Critical Value Notification Required')} ({pendingPanic.length})
                </h2>
                <p className="text-sm text-rose-900 mt-0.5">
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

      {/* 3. Visual Operations Row: Workload Donut + Priority Requisition Spotlight + Throughput Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-4 aarovya-card p-5 flex flex-col justify-between gap-4">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-card-heading">{tr('Diagnostic Workload Mix')}</h2>
            <p className="type-card-desc">{tr('Orders and reports by workflow stage')}</p>
          </div>

          <div className="flex items-center gap-4 my-auto">
            <div className="relative w-36 h-36 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      nonZeroDonut.length > 0
                        ? nonZeroDonut
                        : [{ name: 'No Data', value: 1, color: '#E2E8F0' }]
                    }
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={62}
                    paddingAngle={nonZeroDonut.length > 1 ? 4 : 0}
                    dataKey="value"
                    stroke="none"
                  >
                    {(nonZeroDonut.length > 0
                      ? nonZeroDonut
                      : [{ name: 'No Data', value: 1, color: '#E2E8F0' }]
                    ).map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '10px',
                      border: '1px solid #E7D5C4',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold text-textPrimary tabular-nums leading-none">
                  {totalQueueCount}
                </span>
                <span className="text-[11px] font-medium text-textMuted mt-1">{tr('Tasks')}</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              {diagnosticDonutData.map((item) => (
                <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
                  <div className="flex items-center gap-2 min-w-0">
                    <span
                      className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                      style={{ backgroundColor: item.color }}
                    />
                    <span className="font-medium text-textSecondary truncate">{item.name}</span>
                  </div>
                  <span className="font-bold text-textPrimary tabular-nums">{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Next Requisition Spotlight Card (Diagnostic Orange Gradient) */}
        <section className="lg:col-span-4 relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#482B18] via-[#C2410C] to-[#EA580C] shadow-card flex flex-col justify-between gap-4">
          <div className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-white/10" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold">
              <Microscope className="w-3.5 h-3.5" aria-hidden="true" />
              {tr('Next Requisition')}
            </span>
            <span className="text-xs font-semibold text-orange-100 tabular-nums">
              {bookings.length} {tr('Assigned')}
            </span>
          </div>

          {nextRequisition ? (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2 my-auto py-1">
              <div className="w-14 h-14 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-lg font-extrabold text-white">
                {getInitials(nextRequisition.patientName)}
              </div>
              <div className="space-y-0.5 max-w-full">
                <h3 className="text-base font-bold text-white truncate px-2">
                  {nextRequisition.patientName}
                </h3>
                <p className="text-xs text-orange-100 font-medium truncate px-2">
                  {nextRequisition.testNames.join(', ')}
                </p>
                <p className="text-xs font-bold text-white bg-white/15 border border-white/25 rounded-full px-3 py-0.5 inline-block mt-1">
                  {tr('Ref')}: {nextRequisition.referringDoctor} · {nextRequisition.timeSlot}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-1 w-full">
                <button
                  type="button"
                  onClick={() => navigate('/laboratory/test-requests')}
                  className="flex-1 min-h-[36px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <span>{tr('Track Sample')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/laboratory/upload-report')}
                  className="flex-1 min-h-[36px] px-3 rounded-lg bg-white hover:bg-orange-50 text-[#482B18] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <UploadCloud className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Enter Results')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2 my-auto py-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-200" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-white">{tr('No Pending Requisitions')}</h3>
              <p className="text-xs text-orange-100 max-w-xs">
                {tr('Review completed laboratory reports or upload new assay results.')}
              </p>
              <button
                type="button"
                onClick={() => navigate('/laboratory/upload-report')}
                className="mt-1 px-4 py-1.5 rounded-lg bg-white text-[#482B18] text-xs font-bold hover:bg-orange-50 transition-colors"
              >
                {tr('Upload Report')}
              </button>
            </div>
          )}
        </section>

        {/* Multi-Color Throughput Bar Chart */}
        <section className="lg:col-span-4 aarovya-card p-5 flex flex-col justify-between gap-3">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-card-heading">{tr('Operations Breakdown')}</h2>
            <p className="type-card-desc">{tr('Color-coded counts by laboratory status')}</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={throughputBarData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" stroke="#475569" fontSize={11} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: '#FFEDD5' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #E7D5C4',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Count" radius={[8, 8, 0, 0]} maxBarSize={34}>
                  {throughputBarData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* 4. Assigned Diagnostic Order Queue & Recently Uploaded Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <section className="lg:col-span-7 aarovya-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h2 className="type-section-heading">{tr('Diagnostic Order Queue')}</h2>
              <p className="type-card-desc mt-0.5">
                {tr('Assigned diagnostic requisitions and testing status')}
              </p>
            </div>
            <Link
              to="/laboratory/test-requests"
              className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>{tr('View all')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : bookings.length === 0 ? (
            <EmptyState
              title={tr('No diagnostic orders')}
              description={tr('Assigned laboratory test orders will appear here.')}
            />
          ) : (
            <div className="space-y-2.5">
              {bookings.map((bk) => (
                <div
                  key={bk.id}
                  className="p-3.5 rounded-xl border border-border border-l-4 border-l-primary bg-inputSurface/60 hover:bg-surface hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-orange-100 text-orange-800 border border-orange-200 font-bold text-xs flex items-center justify-center flex-shrink-0">
                      {getInitials(bk.patientName)}
                    </div>
                    <div className="space-y-0.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[14.5px] font-bold text-textPrimary truncate">
                          {bk.patientName}
                        </h3>
                        <span className="text-xs text-textSecondary">
                          {bk.age} yrs · {bk.gender}
                        </span>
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
                          {bk.bookingStatus}
                        </Badge>
                      </div>
                      <p className="text-xs font-semibold text-primary truncate">
                        {bk.testNames.join(', ')}
                      </p>
                      <p className="text-xs text-textSecondary truncate">
                        Ref: {bk.referringDoctor} · {bk.scheduledDate} ({bk.timeSlot})
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => navigate('/laboratory/upload-report')}
                    className="self-start sm:self-center flex-shrink-0"
                  >
                    {tr('Enter Results')}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 aarovya-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <h2 className="type-section-heading">{tr('Recent Laboratory Reports')}</h2>
            <Link
              to="/laboratory/report-history"
              className="text-sm font-semibold text-primary hover:underline"
            >
              {tr('History')}
            </Link>
          </div>

          {reports.length === 0 ? (
            <EmptyState
              title={tr('No reports uploaded yet')}
              description={tr('Upload and verify diagnostic test results to publish them.')}
              action={
                <Button variant="primary" size="sm" onClick={() => navigate('/laboratory/upload-report')}>
                  {tr('Upload Report')}
                </Button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {reports.slice(0, 4).map((rep) => (
                <div
                  key={rep.id}
                  className={`p-3.5 rounded-xl border border-border bg-inputSurface/60 flex items-center justify-between gap-3 border-l-4 ${
                    rep.status === 'published' || rep.status === 'validated'
                      ? 'border-l-emerald-500'
                      : rep.status === 'amended'
                      ? 'border-l-amber-500'
                      : 'border-l-primary'
                  }`}
                >
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-textPrimary truncate">{rep.testName}</p>
                    <p className="text-xs text-textSecondary truncate">
                      {rep.patientName} · {rep.bookingId}
                    </p>
                  </div>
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
                </div>
              ))}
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
          <div className="space-y-4 text-sm">
            <div className="p-4 bg-inputSurface rounded-xl border border-border space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="font-semibold text-textPrimary">{profile.organizationName}</span>
                <Badge variant={profile.verificationStatus === 'verified' ? 'verified' : 'pending'}>
                  {profile.verificationStatus}
                </Badge>
              </div>
              <p className="text-textSecondary">
                Registration ID: <strong>{profile.nablAccreditationNumber}</strong>
              </p>
              <p className="text-textSecondary">
                Address: {profile.location.address}, {profile.location.city}
              </p>
            </div>

            <div>
              <h4 className="type-subsection-heading mb-2">Submitted Documents</h4>
              {evidenceDocs.length === 0 ? (
                <p className="text-sm text-textSecondary">No documents uploaded.</p>
              ) : (
                <div className="space-y-2">
                  {evidenceDocs.map((doc) => (
                    <div
                      key={doc.id}
                      className="p-3 bg-surface rounded-lg border border-border flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <span className="font-semibold text-textPrimary block truncate">
                          {doc.name}
                        </span>
                        <span className="text-xs text-textSecondary">{doc.documentType}</span>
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
          <p className="text-sm text-textSecondary">Laboratory profile details are unavailable.</p>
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
              <p role="alert" className="type-form-error p-2.5 rounded-lg bg-rose-50 border border-rose-200">
                {modalError}
              </p>
            )}
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-lg text-sm">
              <p className="font-semibold text-rose-950">{criticalModalTask.observedValue}</p>
              <p className="text-xs text-rose-800 mt-0.5">
                Patient: {criticalModalTask.patientName} · Reference:{' '}
                {criticalModalTask.referenceInterval}
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="crit-doc-name" className="type-form-label block mb-1">
                  Clinician Contacted <span className="text-danger">*</span>
                </label>
                <input
                  id="crit-doc-name"
                  type="text"
                  required
                  value={clinicianName}
                  onChange={(e) => setClinicianName(e.target.value)}
                  className="aarovya-input px-3"
                />
              </div>
              <div>
                <label htmlFor="crit-doc-phone" className="type-form-label block mb-1">
                  Phone Number <span className="text-danger">*</span>
                </label>
                <input
                  id="crit-doc-phone"
                  type="tel"
                  required
                  value={clinicianPhone}
                  onChange={(e) => setClinicianPhone(e.target.value)}
                  className="aarovya-input px-3"
                />
              </div>
            </div>

            <div>
              <label htmlFor="crit-staff" className="type-form-label block mb-1">
                Laboratory Staff Member <span className="text-danger">*</span>
              </label>
              <input
                id="crit-staff"
                type="text"
                required
                value={qualifiedStaffName}
                onChange={(e) => setQualifiedStaffName(e.target.value)}
                className="aarovya-input px-3"
              />
            </div>

            <div>
              <label htmlFor="crit-notes" className="type-form-label block mb-1">
                Confirmation Notes
              </label>
              <textarea
                id="crit-notes"
                rows={2}
                value={readBackNotes}
                onChange={(e) => setReadBackNotes(e.target.value)}
                placeholder="Enter verbal read-back details"
                className="w-full p-3 bg-inputSurface focus:bg-white border-[1.5px] border-borderStrong/80 rounded-xl text-sm text-textPrimary focus:outline-none focus:border-primary focus:ring-2 focus:ring-focusRing"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button type="button" variant="outline" size="sm" onClick={() => setCriticalModalTask(null)}>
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
