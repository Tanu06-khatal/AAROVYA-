import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  Users,
  Stethoscope,
  ShieldCheck,
  Activity,
  Clock,
  ArrowRight,
  UserCheck,
  UserX,
  CheckCircle2,
  XCircle,
  Check,
  Building2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Table, Column } from '../../components/common/Table';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { ErrorState } from '../../components/common/ErrorState';
import { Skeleton } from '../../components/common/Skeleton';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { useNotifications } from '../../context/NotificationContext';
import { AdminGovernanceService } from '../../services/api';
import {
  AuditLogItem,
  ProfessionalVerificationQueueItem,
} from '../../types';

interface AccountSummaryRow {
  id: string;
  name: string;
  email: string;
  role: 'Patient' | 'Doctor' | 'Laboratory';
  status: 'Active' | 'Suspended' | 'Pending';
}

const getInitials = (name: string): string => {
  const cleaned = name
    .replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'AD';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const getApplicantStyle = (applicantType: string): { avatarBg: string; badgeClass: string } => {
  const normalized = applicantType.toLowerCase();
  if (normalized.includes('doctor')) {
    return {
      avatarBg: 'bg-sky-100 text-sky-800 border-sky-200',
      badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    };
  }
  if (normalized.includes('lab')) {
    return {
      avatarBg: 'bg-amber-100 text-amber-800 border-amber-200',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  return {
    avatarBg: 'bg-violet-100 text-violet-800 border-violet-200',
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
  };
};

const getAuditStyle = (action: string): { dotColor: string; pillClass: string } => {
  const lower = action.toLowerCase();
  if (lower.includes('approv') || lower.includes('verif') || lower.includes('reactivat')) {
    return {
      dotColor: 'bg-emerald-500',
      pillClass: 'bg-emerald-50 text-emerald-800 border-emerald-200',
    };
  }
  if (lower.includes('reject') || lower.includes('suspend') || lower.includes('fail') || lower.includes('revok')) {
    return {
      dotColor: 'bg-rose-500',
      pillClass: 'bg-rose-50 text-rose-800 border-rose-200',
    };
  }
  if (lower.includes('pending') || lower.includes('request')) {
    return {
      dotColor: 'bg-amber-500',
      pillClass: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  return {
    dotColor: 'bg-violet-500',
    pillClass: 'bg-violet-50 text-violet-800 border-violet-200',
  };
};

interface RingGaugeProps {
  percentage: number;
  strokeColor: string;
  trackColor?: string;
}

const RingGauge: React.FC<RingGaugeProps> = ({
  percentage,
  strokeColor,
  trackColor = '#E2E8F0',
}) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke={trackColor}
          strokeWidth="5"
        />
        <circle
          cx="24"
          cy="24"
          r={radius}
          fill="none"
          stroke={strokeColor}
          strokeWidth="5"
          strokeLinecap="round"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
        />
      </svg>
      <span className="absolute text-[11px] font-bold text-textPrimary tabular-nums">
        {clamped}%
      </span>
    </div>
  );
};

export const AdminDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tr } = useLanguage();
  const { showToast } = useNotifications();

  const [verifications, setVerifications] = useState<ProfessionalVerificationQueueItem[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogItem[]>([]);
  const [accounts, setAccounts] = useState<AccountSummaryRow[]>([]);
  const [counts, setCounts] = useState({
    totalUsers: 0,
    patients: 0,
    doctors: 0,
    laboratories: 0,
    pendingVerifications: 0,
    activeAccounts: 0,
    suspendedAccounts: 0,
  });

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [confirmAction, setConfirmAction] = useState<{
    type: 'approve' | 'reject' | 'suspend' | 'reactivate';
    targetId: string;
    targetName: string;
  } | null>(null);

  const loadAdminOverview = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const overview = await AdminGovernanceService.getDashboardOverview();
      setVerifications(overview.verifications);
      setAuditLogs(overview.auditLogs);
      setAccounts(overview.accounts);
      setCounts(overview.counts);
    } catch (err: unknown) {
      setLoadError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to load Administrator Console overview.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAdminOverview();
  }, [loadAdminOverview]);

  const handleConfirmAction = async () => {
    if (!confirmAction) return;
    const { type, targetId, targetName } = confirmAction;

    try {
      if (type === 'approve' || type === 'reject') {
        const nextStatus = type === 'approve' ? 'Verified' : 'Rejected';
        const updated = await AdminGovernanceService.updateProfessionalVerification(targetId, {
          status: nextStatus,
          reviewedBy: user?.name || 'Administrator',
        });
        setVerifications((prev) => prev.map((v) => (v.id === updated.id ? updated : v)));
        showToast(
          `${targetName} ${type === 'approve' ? 'approved' : 'rejected'} successfully.`,
          type === 'approve' ? 'success' : 'info'
        );
      } else {
        const nextAccStatus = type === 'suspend' ? 'Suspended' : 'Active';
        setAccounts((prev) =>
          prev.map((a) => (a.id === targetId ? { ...a, status: nextAccStatus } : a))
        );
        showToast(
          `Account for ${targetName} ${type === 'suspend' ? 'suspended' : 'reactivated'}.`,
          type === 'suspend' ? 'warning' : 'success'
        );
      }
    } catch {
      showToast('Action could not be completed. Please try again.', 'error');
    } finally {
      setConfirmAction(null);
    }
  };

  const pendingQueue = useMemo(
    () => verifications.filter((v) => v.status === 'Pending' || v.status === 'Under Appeal'),
    [verifications]
  );

  const verifiedCount = useMemo(
    () => verifications.filter((v) => v.status === 'Verified').length,
    [verifications]
  );

  const activeRatePct =
    counts.totalUsers > 0 ? Math.round((counts.activeAccounts / counts.totalUsers) * 100) : 0;
  const patientSharePct =
    counts.totalUsers > 0 ? Math.round((counts.patients / counts.totalUsers) * 100) : 0;

  const donutData = useMemo(
    () => [
      { name: tr('Patients'), value: counts.patients, color: '#16A34A' },
      { name: tr('Doctors'), value: counts.doctors, color: '#2563EB' },
      { name: tr('Laboratories'), value: counts.laboratories, color: '#EA580C' },
      { name: tr('Pending Queue'), value: pendingQueue.length, color: '#7C3AED' },
    ],
    [tr, counts.patients, counts.doctors, counts.laboratories, pendingQueue.length]
  );

  const nonZeroDonut = donutData.filter((d) => d.value > 0);

  const barChartData = useMemo(
    () => [
      { label: tr('Patients'), count: counts.patients, color: '#16A34A' },
      { label: tr('Doctors'), count: counts.doctors, color: '#2563EB' },
      { label: tr('Labs'), count: counts.laboratories, color: '#EA580C' },
      { label: tr('Active'), count: counts.activeAccounts, color: '#7C3AED' },
      { label: tr('Pending'), count: pendingQueue.length, color: '#F59E0B' },
    ],
    [tr, counts.patients, counts.doctors, counts.laboratories, counts.activeAccounts, pendingQueue.length]
  );

  const spotlightItem = pendingQueue[0];

  const accountColumns: Column<AccountSummaryRow>[] = [
    {
      key: 'name',
      header: tr('Account Holder'),
      render: (row) => (
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-full bg-primary-50 border border-primary/20 text-primary font-bold text-xs flex items-center justify-center flex-shrink-0">
            {getInitials(row.name)}
          </div>
          <div className="min-w-0">
            <span className="font-semibold text-textPrimary block truncate">{row.name}</span>
            <span className="text-xs text-textSecondary block truncate">{row.email}</span>
          </div>
        </div>
      ),
    },
    {
      key: 'role',
      header: tr('Portal Role'),
      render: (row) => {
        const pillMap: Record<AccountSummaryRow['role'], string> = {
          Patient: 'bg-emerald-50 text-emerald-800 border-emerald-200',
          Doctor: 'bg-sky-50 text-sky-800 border-sky-200',
          Laboratory: 'bg-amber-50 text-amber-800 border-amber-200',
        };
        return (
          <span
            className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${pillMap[row.role]}`}
          >
            {tr(row.role)}
          </span>
        );
      },
    },
    {
      key: 'status',
      header: tr('Status'),
      render: (row) => (
        <Badge
          variant={
            row.status === 'Active' ? 'verified' : row.status === 'Pending' ? 'pending' : 'rejected'
          }
          size="sm"
        >
          {tr(row.status)}
        </Badge>
      ),
    },
    {
      key: 'actions',
      header: tr('Action'),
      align: 'right',
      render: (row) =>
        row.status === 'Suspended' ? (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<UserCheck className="w-3.5 h-3.5 text-emerald-600" />}
            onClick={() =>
              setConfirmAction({ type: 'reactivate', targetId: row.id, targetName: row.name })
            }
          >
            {tr('Reactivate')}
          </Button>
        ) : (
          <Button
            variant="outline"
            size="sm"
            leftIcon={<UserX className="w-3.5 h-3.5 text-rose-600" />}
            onClick={() =>
              setConfirmAction({ type: 'suspend', targetId: row.id, targetName: row.name })
            }
          >
            {tr('Suspend')}
          </Button>
        ),
    },
  ];

  if (loadError) {
    return (
      <ErrorState
        title={tr('Administrator Console Unavailable')}
        message={loadError}
        onRetry={loadAdminOverview}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Compact Administrator Welcome Header */}
      <section className="admin-page-heading bg-surface rounded-2xl border-[1.5px] border-border border-l-4 border-l-primary px-5 py-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-50 text-primary text-xs font-semibold border border-primary/20">
                <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('Administrator Governance Console')}
              </span>
            </div>
            <h1 className="type-dashboard-greeting text-textPrimary">
              {tr('Welcome')}, {user?.name || tr('Administrator')}
            </h1>
            <p className="text-sm text-textSecondary max-w-2xl">
              {tr('Manage platform user accounts, verify clinician and laboratory registrations, and review audit activity. Patient medical records remain consent-gated.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Activity className="w-4 h-4 text-primary" />}
              onClick={() => navigate('/admin/audit-logs')}
            >
              {tr('Audit Logs')}
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<ShieldCheck className="w-4 h-4" />}
              onClick={() => navigate('/admin/verifications')}
            >
              {tr('Review Verifications')} ({pendingQueue.length})
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Vibrant Multi-Color KPI Cards + Circular Metric Gauges */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <section
          aria-label="Platform account metrics"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch"
        >
          {/* Card 1: Gradient Royal Violet */}
          <button
            type="button"
            onClick={() => navigate('/admin/users')}
            className="relative overflow-hidden text-left rounded-2xl p-4 h-full flex flex-col justify-between text-white bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#8B5CF6] shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all"
          >
            <div className="pointer-events-none absolute -right-5 -top-5 w-20 h-20 rounded-full bg-white/15" />
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div>
                <p className="text-xs font-semibold text-violet-100">{tr('Total Registered Users')}</p>
                <p className="text-3xl font-extrabold mt-1 tabular-nums">{counts.totalUsers}</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <Users className="w-4 h-4 text-white" aria-hidden="true" />
              </div>
            </div>
            <p className="text-[11.5px] text-violet-100/95 mt-2.5 font-medium relative z-10">
              {counts.activeAccounts} {tr('active')} · {counts.suspendedAccounts} {tr('suspended')}
            </p>
          </button>

          {/* Card 2: Gradient Warm Amber / Orange */}
          <button
            type="button"
            onClick={() => navigate('/admin/verifications')}
            className="relative overflow-hidden text-left rounded-2xl p-4 h-full flex flex-col justify-between text-white bg-gradient-to-br from-[#EA580C] via-[#F97316] to-[#F59E0B] shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all"
          >
            <div className="pointer-events-none absolute -right-5 -top-5 w-20 h-20 rounded-full bg-white/15" />
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div>
                <p className="text-xs font-semibold text-amber-50">{tr('Pending Verifications')}</p>
                <p className="text-3xl font-extrabold mt-1 tabular-nums">{pendingQueue.length}</p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <Clock className="w-4 h-4 text-white" aria-hidden="true" />
              </div>
            </div>
            <p className="text-[11.5px] text-amber-50 mt-2.5 font-medium relative z-10">
              {verifiedCount} {tr('approved')} · {tr('Awaiting review')}
            </p>
          </button>

          {/* Card 3: Gradient Clinical Blue / Indigo */}
          <button
            type="button"
            onClick={() => navigate('/admin/doctors')}
            className="relative overflow-hidden text-left rounded-2xl p-4 h-full flex flex-col justify-between text-white bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#4F46E5] shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all"
          >
            <div className="pointer-events-none absolute -right-5 -top-5 w-20 h-20 rounded-full bg-white/15" />
            <div className="flex items-start justify-between gap-2 relative z-10">
              <div>
                <p className="text-xs font-semibold text-blue-100">{tr('Doctors & Labs')}</p>
                <p className="text-3xl font-extrabold mt-1 tabular-nums">
                  {counts.doctors + counts.laboratories}
                </p>
              </div>
              <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center flex-shrink-0">
                <Stethoscope className="w-4 h-4 text-white" aria-hidden="true" />
              </div>
            </div>
            <p className="text-[11.5px] text-blue-100/95 mt-2.5 font-medium relative z-10">
              {counts.doctors} {tr('doctors')} · {counts.laboratories} {tr('labs')}
            </p>
          </button>

          {/* Card 4: White Card with Active Account Ring Gauge */}
          <button
            type="button"
            onClick={() => navigate('/admin/accounts')}
            className="text-left rounded-2xl p-4 h-full bg-surface border-[1.5px] border-border shadow-xs hover:border-emerald-400 hover:shadow-card transition-all flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-textSecondary">{tr('Active Account Rate')}</p>
              <p className="text-xl font-bold text-emerald-700 mt-1 tabular-nums">
                {activeRatePct}% {tr('Active')}
              </p>
              <p className="text-[11.5px] text-textMuted mt-1">
                {counts.activeAccounts} {tr('of')} {counts.totalUsers} {tr('users')}
              </p>
            </div>
            <RingGauge percentage={activeRatePct} strokeColor="#16A34A" trackColor="#DCFCE7" />
          </button>

          {/* Card 5: White Card with Patient Share Ring Gauge */}
          <button
            type="button"
            onClick={() => navigate('/admin/patients')}
            className="text-left rounded-2xl p-4 h-full bg-surface border-[1.5px] border-border shadow-xs hover:border-cyan-400 hover:shadow-card transition-all flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <p className="text-xs font-semibold text-textSecondary">{tr('Patient Accounts')}</p>
              <p className="text-xl font-bold text-cyan-700 mt-1 tabular-nums">
                {counts.patients} {tr('Total')}
              </p>
              <p className="text-[11.5px] text-textMuted mt-1">
                {patientSharePct}% {tr('of portal users')}
              </p>
            </div>
            <RingGauge percentage={patientSharePct} strokeColor="#0891B2" trackColor="#CFFAFE" />
          </button>
        </section>
      )}

      {/* 3. Analytics & Spotlight Row: Donut Chart + Featured Spotlight + Multi-Color Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Card A: Multi-Segment Role & Queue Donut */}
        <section className="lg:col-span-4 aarovya-card p-5 flex flex-col justify-between gap-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h2 className="type-card-heading">{tr('Account Distribution')}</h2>
              <p className="type-card-desc">{tr('Accounts by portal role & queue')}</p>
            </div>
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
                      border: '1px solid #DAD2E8',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold text-textPrimary tabular-nums leading-none">
                  {counts.totalUsers}
                </span>
                <span className="text-[11px] font-medium text-textMuted mt-1">{tr('Users')}</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              {donutData.map((item) => (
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

        {/* Card B: Priority Verification Spotlight Card (Executive Royal Violet) */}
        <section className="lg:col-span-4 relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#4C1D95] via-[#6D28D9] to-[#7C3AED] shadow-card flex flex-col justify-between gap-4">
          <div className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-white/10" />
          <div className="pointer-events-none absolute -left-8 -top-8 w-28 h-28 rounded-full bg-violet-300/10" />

          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {tr('Next Provider Review')}
            </span>
            <span className="text-xs font-semibold text-violet-100 tabular-nums">
              {pendingQueue.length > 0 ? `1 ${tr('of')} ${pendingQueue.length}` : tr('Queue Clear')}
            </span>
          </div>

          {spotlightItem ? (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2.5 my-auto py-1">
              <div className="w-14 h-14 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-lg font-extrabold text-white shadow-sm">
                {getInitials(spotlightItem.name)}
              </div>
              <div className="space-y-0.5 max-w-full">
                <h3 className="text-base font-bold text-white truncate px-2">
                  {spotlightItem.name}
                </h3>
                <p className="text-xs text-violet-100 font-medium">
                  {spotlightItem.applicantType} · {spotlightItem.licenseNumber}
                </p>
                <p className="text-[11.5px] text-violet-200/90 flex items-center justify-center gap-1 truncate">
                  <Building2 className="w-3 h-3 flex-shrink-0" aria-hidden="true" />
                  <span className="truncate">{spotlightItem.institution}</span>
                </p>
              </div>
              <div className="flex items-center justify-center gap-2 pt-1 w-full">
                <button
                  type="button"
                  onClick={() =>
                    setConfirmAction({
                      type: 'approve',
                      targetId: spotlightItem.id,
                      targetName: spotlightItem.name,
                    })
                  }
                  className="flex-1 min-h-[36px] px-3 rounded-lg bg-white hover:bg-violet-50 text-[#4C1D95] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Approve')}</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setConfirmAction({
                      type: 'reject',
                      targetId: spotlightItem.id,
                      targetName: spotlightItem.name,
                    })
                  }
                  className="min-h-[36px] px-3 rounded-lg bg-white/15 hover:bg-rose-500/80 text-white border border-white/30 text-xs font-semibold inline-flex items-center justify-center gap-1 transition-colors"
                >
                  <XCircle className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Reject')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2 my-auto py-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center">
                <CheckCircle2 className="w-6 h-6 text-emerald-300" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-white">{tr('All Submissions Reviewed')}</h3>
              <p className="text-xs text-violet-100/90 max-w-xs">
                {tr('No pending doctor or laboratory verification requests require action right now.')}
              </p>
              <button
                type="button"
                onClick={() => navigate('/admin/verifications')}
                className="mt-1 px-3.5 py-1.5 rounded-lg bg-white text-[#4C1D95] text-xs font-bold hover:bg-violet-50 transition-colors"
              >
                {tr('Open Verification Log')}
              </button>
            </div>
          )}
        </section>

        {/* Card C: Multi-Color Portal Metrics Bar Chart */}
        <section className="lg:col-span-4 aarovya-card p-5 flex flex-col justify-between gap-3">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-card-heading">{tr('Portal Breakdown')}</h2>
            <p className="type-card-desc">{tr('Color-coded account & verification overview')}</p>
          </div>

          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="label"
                  stroke="#475569"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#CBD5E1' }}
                />
                <YAxis
                  stroke="#475569"
                  fontSize={11}
                  tickLine={false}
                  axisLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  cursor={{ fill: '#F5F3FA' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #DAD2E8',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Count" radius={[8, 8, 0, 0]} maxBarSize={34}>
                  {barChartData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* 4. Operational Queue & Recent Audit Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 aarovya-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div className="flex items-center gap-2.5">
              <div>
                <h2 className="type-section-heading">{tr('Provider Verification Queue')}</h2>
                <p className="type-card-desc mt-0.5">
                  {tr('Approve or reject pending doctor, hospital, and laboratory credentials')}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/verifications')}
              className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1 flex-shrink-0"
            >
              <span>{tr('Manage all')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {pendingQueue.length === 0 ? (
            <div className="p-6 text-center text-sm text-textSecondary">
              <CheckCircle2 className="w-6 h-6 text-success mx-auto mb-2" aria-hidden="true" />
              <span>{tr('All provider verification submissions have been reviewed.')}</span>
            </div>
          ) : (
            <div className="space-y-2.5">
              {pendingQueue.slice(0, 4).map((item) => {
                const style = getApplicantStyle(item.applicantType);
                return (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-border bg-inputSurface/60 hover:bg-surface hover:border-primary/35 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-10 h-10 rounded-xl border font-bold text-xs flex items-center justify-center flex-shrink-0 ${style.avatarBg}`}
                      >
                        {getInitials(item.name)}
                      </div>
                      <div className="min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <h3 className="text-[14.5px] font-semibold text-textPrimary truncate">
                            {item.name}
                          </h3>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${style.badgeClass}`}
                          >
                            {item.applicantType}
                          </span>
                        </div>
                        <p className="text-xs text-textSecondary mt-0.5 truncate">
                          Reg: {item.licenseNumber} · {item.institution}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            type: 'reject',
                            targetId: item.id,
                            targetName: item.name,
                          })
                        }
                        className="min-h-[34px] px-3 rounded-lg border border-rose-300 bg-white hover:bg-rose-50 text-rose-700 text-xs font-semibold transition-colors"
                      >
                        {tr('Reject')}
                      </button>
                      <button
                        type="button"
                        onClick={() =>
                          setConfirmAction({
                            type: 'approve',
                            targetId: item.id,
                            targetName: item.name,
                          })
                        }
                        className="min-h-[34px] px-3.5 rounded-lg bg-[#6D28D9] hover:bg-[#5B21B6] text-white text-xs font-semibold transition-colors shadow-xs"
                      >
                        {tr('Approve')}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        <section className="lg:col-span-5 aarovya-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h2 className="type-section-heading">{tr('Recent Audit Activity')}</h2>
              <p className="type-card-desc mt-0.5">{tr('Latest governance & security events')}</p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/audit-logs')}
              className="text-sm font-semibold text-primary hover:underline flex-shrink-0"
            >
              {tr('Full log')}
            </button>
          </div>

          {auditLogs.length === 0 ? (
            <p className="text-sm text-textSecondary">{tr('No recent audit events recorded.')}</p>
          ) : (
            <div className="space-y-2.5">
              {auditLogs.slice(0, 5).map((log) => {
                const auditStyle = getAuditStyle(log.action);
                return (
                  <div
                    key={log.id}
                    className="p-3 rounded-xl bg-inputSurface/60 border border-border flex items-center justify-between gap-3"
                  >
                    <div className="flex items-start gap-2.5 min-w-0">
                      <span
                        className={`w-2.5 h-2.5 rounded-full mt-1.5 flex-shrink-0 ${auditStyle.dotColor}`}
                      />
                      <div className="min-w-0">
                        <p className="text-sm font-semibold text-textPrimary truncate">
                          {log.user}{' '}
                          <span className="text-xs font-normal text-textSecondary">
                            ({log.role})
                          </span>
                        </p>
                        <p className="text-xs text-textSecondary truncate">{log.details}</p>
                      </div>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold border ${auditStyle.pillClass}`}
                      >
                        {log.action}
                      </span>
                      <span className="text-[11px] text-textMuted block mt-1">{log.timestamp}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>

      {/* 5. Account Management Directory */}
      <section className="aarovya-card p-5 sm:p-6 space-y-4">
        <div className="flex items-center justify-between pb-3 border-b border-borderLight">
          <div>
            <h2 className="type-section-heading">{tr('Account Management')}</h2>
            <p className="type-card-desc mt-0.5">
              {tr('Monitor registered portal accounts and manage account status')}
            </p>
          </div>
          <button
            type="button"
            onClick={() => navigate('/admin/accounts')}
            className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
          >
            <span>{tr('View directory')}</span>
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>

        <Table
          data={accounts.slice(0, 6)}
          columns={accountColumns}
          keyExtractor={(row) => row.id}
          emptyMessage={tr('No accounts available.')}
          caption={tr('Registered user accounts')}
        />
      </section>

      {/* Confirmation Dialog for Approve / Reject / Suspend / Reactivate */}
      <ConfirmationDialog
        isOpen={!!confirmAction}
        onClose={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
        title={tr(
          confirmAction?.type === 'approve'
            ? 'Approve Provider Verification'
            : confirmAction?.type === 'reject'
            ? 'Reject Provider Verification'
            : confirmAction?.type === 'suspend'
            ? 'Suspend Account'
            : 'Reactivate Account'
        )}
        message={
          confirmAction
            ? `${tr('Are you sure you want to proceed with')} ${confirmAction.targetName}?`
            : ''
        }
        confirmText={tr(
          confirmAction?.type === 'approve'
            ? 'Approve'
            : confirmAction?.type === 'reject'
            ? 'Reject'
            : confirmAction?.type === 'suspend'
            ? 'Suspend'
            : 'Reactivate'
        )}
        variant={
          confirmAction?.type === 'reject' || confirmAction?.type === 'suspend'
            ? 'danger'
            : 'primary'
        }
      />
    </div>
  );
};
