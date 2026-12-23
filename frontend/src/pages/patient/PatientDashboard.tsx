import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  FolderLock,
  UploadCloud,
  CalendarDays,
  Share2,
  Bot,
  FileCheck2,
  Clock,
  Shield,
  Activity,
  Calendar,
  Eye,
  Lock,
  ArrowRight,
  UserCheck,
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
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';
import { GradientKpiCard, GaugeKpiCard } from '../../components/common/ExecutiveStats';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { EmptyState } from '../../components/common/EmptyState';
import { ErrorState } from '../../components/common/ErrorState';
import { Skeleton } from '../../components/common/Skeleton';
import { DocumentPreviewModal } from '../../components/records/DocumentPreviewModal';
import { ShareRecordModal } from '../../components/records/ShareRecordModal';
import {
  HealthRecordService,
  AppointmentService,
  ConsentService,
} from '../../services/api';
import { HealthRecord, Appointment, ConsentRecord } from '../../types';

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'DR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export const PatientDashboard: React.FC = () => {
  const { user } = useAuth();
  const { tr } = useLanguage();
  const navigate = useNavigate();

  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [consents, setConsents] = useState<ConsentRecord[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);
  const [isShareModalOpen, setIsShareModalOpen] = useState(false);

  const loadDashboardData = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const [recs, apts, csts] = await Promise.all([
        HealthRecordService.getAll(),
        AppointmentService.getAll(),
        ConsentService.getAll(),
      ]);
      setRecords(Array.isArray(recs) ? recs : []);
      setAppointments(Array.isArray(apts) ? apts : []);
      setConsents(Array.isArray(csts) ? csts : []);
    } catch (err: unknown) {
      setLoadError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to load your health dashboard right now.'
      );
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboardData();
  }, [loadDashboardData]);

  const verifiedCount = useMemo(
    () =>
      records.filter(
        (r) => r.verificationStatus === 'verified' || r.verificationStatus === 'provider_verified'
      ).length,
    [records]
  );
  const pendingCount = useMemo(
    () => records.filter((r) => r.verificationStatus === 'pending').length,
    [records]
  );
  const upcomingAppointments = useMemo(
    () => appointments.filter((a) => a.status === 'upcoming'),
    [appointments]
  );
  const activeConsents = useMemo(
    () => consents.filter((c) => c.status === 'active'),
    [consents]
  );
  const recentRecords = records.slice(0, 4);
  const nextAppointment = upcomingAppointments[0];
  const verificationRatePct = records.length > 0 ? (verifiedCount / records.length) * 100 : 0;

  const categoryDonutData = useMemo(() => {
    const palette = ['#16734F', '#0891B2', '#2563EB', '#EA580C', '#7C3AED'];
    const map: Record<string, number> = {};
    records.forEach((rec) => {
      const key = rec.category || 'Other';
      map[key] = (map[key] || 0) + 1;
    });
    return Object.entries(map)
      .slice(0, 5)
      .map(([name, value], idx) => ({
        name,
        value,
        color: palette[idx % palette.length],
      }));
  }, [records]);

  const activityBarData = useMemo(
    () => [
      { label: tr('Records'), count: records.length, color: '#16734F' },
      { label: tr('Verified'), count: verifiedCount, color: '#10B981' },
      { label: tr('Pending'), count: pendingCount, color: '#F59E0B' },
      { label: tr('Visits'), count: upcomingAppointments.length, color: '#2563EB' },
      { label: tr('Consents'), count: activeConsents.length, color: '#7C3AED' },
    ],
    [
      tr,
      records.length,
      verifiedCount,
      pendingCount,
      upcomingAppointments.length,
      activeConsents.length,
    ]
  );

  const hour = new Date().getHours();
  const greeting = tr(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');
  const patientName = user?.name || tr('Patient');
  const patientIdentifier = user?.identityNumber || user?.id || tr('Pending ID');

  if (loadError) {
    return (
      <ErrorState title={tr('Dashboard Unavailable')} message={loadError} onRetry={loadDashboardData} />
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Compact Patient Welcome Header */}
      <section className="patient-page-heading bg-surface rounded-2xl border-[1.5px] border-border border-l-4 border-l-primary px-5 py-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-50 text-primary border border-primary/20">
                <FolderLock className="w-3.5 h-3.5" aria-hidden="true" />
                {tr('Patient ID')}: {patientIdentifier}
              </span>
              {user?.bloodGroup && (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-50 text-rose-800 border border-rose-200">
                  {tr('Blood Group')}: {user.bloodGroup}
                </span>
              )}
            </div>

            <h1 className="type-dashboard-greeting text-textPrimary">
              {greeting}, {patientName}
            </h1>

            <p className="text-sm text-textSecondary max-w-2xl">
              {tr('Manage your personal health documents, appointments, and consent permissions from your Health Locker.')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <Link to="/patient/emergency-profile">
              <button
                type="button"
                className="min-h-[40px] px-4 py-2 bg-emergency hover:bg-red-800 text-white rounded-xl text-sm font-semibold inline-flex items-center gap-2 transition-colors shadow-xs"
              >
                <Shield className="w-4 h-4" aria-hidden="true" />
                <span>{tr('Emergency QR & SOS')}</span>
              </button>
            </Link>
            <Link to="/patient/timeline">
              <Button variant="primary" size="md" leftIcon={<Activity className="w-4 h-4" />}>
                {tr('Medical Timeline')}
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* 2. Vibrant Multi-Color KPI Cards + Verification Gauge */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <section
          aria-label="Health locker summary"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch"
        >
          <GradientKpiCard
            tone="emerald"
            title={tr('Total Documents')}
            value={records.length}
            subtitle={tr('Stored in Health Locker')}
            icon={<FolderLock className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/patient/health-locker')}
          />
          <GradientKpiCard
            tone="teal"
            title={tr('Verified Records')}
            value={verifiedCount}
            subtitle={tr('Confirmed by providers')}
            icon={<FileCheck2 className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/patient/lab-reports')}
          />
          <GradientKpiCard
            tone="amber"
            title={tr('Pending Verification')}
            value={pendingCount}
            subtitle={tr('Awaiting confirmation')}
            icon={<Clock className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/patient/lab-reports')}
          />
          <GradientKpiCard
            tone="blue"
            title={tr('Upcoming Visits')}
            value={upcomingAppointments.length}
            subtitle={tr('Scheduled appointments')}
            icon={<CalendarDays className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/patient/appointments')}
          />
          <GaugeKpiCard
            title={tr('Verified Share')}
            valueText={`${Math.round(verificationRatePct)}% ${tr('Ready')}`}
            subtitle={`${verifiedCount} ${tr('of')} ${records.length} ${tr('verified')}`}
            percentage={verificationRatePct}
            strokeColor="#16734F"
            trackColor="#D1FAE5"
            valueColorClass="text-emerald-700"
            onClick={() => navigate('/patient/health-locker')}
          />
        </section>
      )}

      {/* 3. Visual Overview Row: Locker Categories + Next Visit Spotlight + Activity Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Donut Chart: Document Categories */}
        <section className="lg:col-span-4 aarovya-card p-5 flex flex-col justify-between gap-4">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-card-heading">{tr('Records by Category')}</h2>
            <p className="type-card-desc">{tr('Saved files grouped by document type')}</p>
          </div>

          <div className="flex items-center gap-4 my-auto">
            <div className="relative w-36 h-36 flex-shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={
                      categoryDonutData.length > 0
                        ? categoryDonutData
                        : [{ name: 'No Files', value: 1, color: '#E2E8F0' }]
                    }
                    cx="50%"
                    cy="50%"
                    innerRadius={42}
                    outerRadius={62}
                    paddingAngle={categoryDonutData.length > 1 ? 4 : 0}
                    dataKey="value"
                    stroke="none"
                  >
                    {(categoryDonutData.length > 0
                      ? categoryDonutData
                      : [{ name: 'No Files', value: 1, color: '#E2E8F0' }]
                    ).map((entry) => (
                      <Cell key={entry.name} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#FFFFFF',
                      borderRadius: '10px',
                      border: '1px solid #C8DDD1',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold text-textPrimary tabular-nums leading-none">
                  {records.length}
                </span>
                <span className="text-[11px] font-medium text-textMuted mt-1">{tr('Files')}</span>
              </div>
            </div>

            <div className="flex-1 space-y-2 min-w-0">
              {categoryDonutData.length === 0 ? (
                <p className="text-xs text-textSecondary">{tr('No uploaded categories yet.')}</p>
              ) : (
                categoryDonutData.map((item) => (
                  <div key={item.name} className="flex items-center justify-between gap-2 text-xs">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-full flex-shrink-0"
                        style={{ backgroundColor: item.color }}
                      />
                      <span className="font-medium text-textSecondary truncate">{tr(item.name)}</span>
                    </div>
                    <span className="font-bold text-textPrimary tabular-nums">{item.value}</span>
                  </div>
                ))
              )}
            </div>
          </div>
        </section>

        {/* Next Appointment Spotlight Card (Healthcare Green Gradient) */}
        <section className="lg:col-span-4 relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#123D2D] via-[#16734F] to-[#2D926B] shadow-card flex flex-col justify-between gap-4">
          <div className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-white/10" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold">
              <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
              {tr('Next Appointment')}
            </span>
            <span className="text-xs font-semibold text-emerald-100 tabular-nums">
              {upcomingAppointments.length} {tr('Scheduled')}
            </span>
          </div>

          {nextAppointment ? (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2 my-auto py-1">
              <div className="w-14 h-14 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-lg font-extrabold text-white">
                {getInitials(nextAppointment.doctorName)}
              </div>
              <div className="space-y-0.5 max-w-full">
                <h3 className="text-base font-bold text-white truncate px-2">
                  {nextAppointment.doctorName}
                </h3>
                <p className="text-xs text-emerald-100 font-medium truncate">
                  {nextAppointment.specialty} · {nextAppointment.hospital}
                </p>
                <p className="text-xs font-bold text-white bg-white/15 border border-white/25 rounded-full px-3 py-0.5 inline-block mt-1">
                  {nextAppointment.date} · {nextAppointment.time}
                </p>
              </div>
              <div className="pt-1 w-full">
                <button
                  type="button"
                  onClick={() => navigate('/patient/appointments')}
                  className="w-full min-h-[36px] px-4 rounded-lg bg-white hover:bg-emerald-50 text-[#123D2D] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <span>{tr('Manage Appointment')}</span>
                  <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2 my-auto py-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center">
                <CalendarDays className="w-6 h-6 text-emerald-100" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-white">{tr('No Upcoming Visits')}</h3>
              <p className="text-xs text-emerald-100 max-w-xs">
                {tr('Book an appointment with a verified specialist whenever you need care.')}
              </p>
              <button
                type="button"
                onClick={() => navigate('/patient/appointments')}
                className="mt-1 px-4 py-1.5 rounded-lg bg-white text-[#123D2D] text-xs font-bold hover:bg-emerald-50 transition-colors"
              >
                {tr('Book Appointment')}
              </button>
            </div>
          )}
        </section>

        {/* Multi-Color Locker Overview Bar Chart */}
        <section className="lg:col-span-4 aarovya-card p-5 flex flex-col justify-between gap-3">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-card-heading">{tr('Locker Activity Overview')}</h2>
            <p className="type-card-desc">{tr('Color-coded summary of records, visits & consents')}</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={activityBarData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" stroke="#475569" fontSize={11} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: '#E8F5EE' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #C8DDD1',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="count" name="Count" radius={[8, 8, 0, 0]} maxBarSize={34}>
                  {activityBarData.map((entry) => (
                    <Cell key={entry.label} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>

      {/* 4. Quick Actions */}
      <section className="aarovya-card p-5">
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="type-section-heading">{tr('Quick Actions')}</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5 items-stretch">
          <Link
            to="/patient/upload-record"
            className="flex items-center gap-3.5 p-3.5 rounded-xl border-[1.5px] border-emerald-200 border-l-4 border-l-emerald-600 bg-emerald-50/40 hover:bg-emerald-50 hover:-translate-y-0.5 transition-all group"
          >
            <div className="p-2.5 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-200 flex-shrink-0">
              <UploadCloud className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-bold text-textPrimary block group-hover:text-emerald-800">
                {tr('Upload Document')}
              </span>
              <span className="text-xs text-textSecondary">{tr('Add report or prescription')}</span>
            </div>
          </Link>

          <Link
            to="/patient/appointments"
            className="flex items-center gap-3.5 p-3.5 rounded-xl border-[1.5px] border-sky-200 border-l-4 border-l-sky-600 bg-sky-50/40 hover:bg-sky-50 hover:-translate-y-0.5 transition-all group"
          >
            <div className="p-2.5 rounded-xl bg-sky-100 text-sky-700 border border-sky-200 flex-shrink-0">
              <CalendarDays className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-bold text-textPrimary block group-hover:text-sky-800">
                {tr('Book Appointment')}
              </span>
              <span className="text-xs text-textSecondary">{tr('Schedule a doctor visit')}</span>
            </div>
          </Link>

          <button
            type="button"
            onClick={() => setIsShareModalOpen(true)}
            className="flex items-center gap-3.5 p-3.5 rounded-xl border-[1.5px] border-amber-200 border-l-4 border-l-amber-500 bg-amber-50/40 hover:bg-amber-50 hover:-translate-y-0.5 transition-all text-left group"
          >
            <div className="p-2.5 rounded-xl bg-amber-100 text-amber-700 border border-amber-200 flex-shrink-0">
              <Share2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-bold text-textPrimary block group-hover:text-amber-800">
                {tr('Share Records')}
              </span>
              <span className="text-xs text-textSecondary">{tr('Set temporary access')}</span>
            </div>
          </button>

          <Link
            to="/patient/ai-assistant"
            className="flex items-center gap-3.5 p-3.5 rounded-xl border-[1.5px] border-violet-200 border-l-4 border-l-violet-600 bg-violet-50/40 hover:bg-violet-50 hover:-translate-y-0.5 transition-all group"
          >
            <div className="p-2.5 rounded-xl bg-violet-100 text-violet-700 border border-violet-200 flex-shrink-0">
              <Bot className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="text-sm font-bold text-textPrimary block group-hover:text-violet-800">
                {tr('AI Assistant')}
              </span>
              <span className="text-xs text-textSecondary">{tr('Ask about your reports')}</span>
            </div>
          </Link>
        </div>
      </section>

      {/* 5. Recent Documents & Active Consents */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 aarovya-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div className="flex items-center gap-2">
              <h2 className="type-section-heading">{tr('Recent Documents')}</h2>
              <span className="text-xs font-semibold px-2 py-0.5 rounded-full bg-primary-50 text-primary">
                {records.length}
              </span>
            </div>
            <Link
              to="/patient/health-locker"
              className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>{tr('Open Health Locker')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-16 rounded-xl" />
              ))}
            </div>
          ) : recentRecords.length === 0 ? (
            <EmptyState
              title={tr('No documents uploaded yet')}
              description={tr('Upload your prescriptions, lab reports, or discharge summaries to start building your locker.')}
              action={
                <Button variant="primary" size="sm" onClick={() => navigate('/patient/upload-record')}>
                  {tr('Upload Document')}
                </Button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {recentRecords.map((rec) => {
                const statusLeftBorder =
                  rec.verificationStatus === 'pending'
                    ? 'border-l-amber-500'
                    : rec.verificationStatus === 'rejected'
                    ? 'border-l-rose-600'
                    : 'border-l-primary';
                return (
                  <div
                    key={rec.id}
                    className={`p-3.5 rounded-xl border border-border border-l-4 ${statusLeftBorder} bg-inputSurface/60 hover:bg-surface hover:border-primary/40 transition-all flex items-center justify-between gap-3`}
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="p-2.5 rounded-xl bg-primary-50 text-primary border border-primary/20 flex-shrink-0">
                        <FolderLock className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => setSelectedRecord(rec)}
                          title={rec.title || rec.fileName}
                          className="font-semibold text-textPrimary text-sm hover:text-primary text-left truncate block max-w-full"
                        >
                          {rec.title || rec.fileName}
                        </button>
                        <p className="text-xs text-textSecondary truncate">
                          {rec.provider} · {rec.uploadDate}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 flex-shrink-0">
                      <Badge variant={rec.verificationStatus} size="sm">
                        {tr(
                          rec.verificationStatus === 'provider_verified'
                            ? 'Provider Verified'
                            : rec.verificationStatus === 'verified'
                            ? 'Verified'
                            : rec.verificationStatus === 'rejected'
                            ? 'Rejected'
                            : 'Pending'
                        )}
                      </Badge>
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(rec)}
                        className="p-2 rounded-lg text-textSecondary hover:text-primary hover:bg-primary-50 transition-colors"
                        aria-label={`View ${rec.title || rec.fileName}`}
                      >
                        <Eye className="w-4 h-4" aria-hidden="true" />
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
            <h2 className="type-section-heading">{tr('Active Sharing Consents')}</h2>
            <Link to="/patient/consent" className="text-sm font-semibold text-primary hover:underline">
              {tr('Manage')}
            </Link>
          </div>

          {activeConsents.length === 0 ? (
            <EmptyState
              title={tr('No active sharing permissions')}
              description={tr('Grant time-limited document access to doctors or diagnostic labs when needed.')}
              action={
                <Button variant="outline" size="sm" onClick={() => setIsShareModalOpen(true)}>
                  {tr('Share Records')}
                </Button>
              }
            />
          ) : (
            <div className="space-y-2.5">
              {activeConsents.slice(0, 4).map((c) => (
                <div
                  key={c.id}
                  className="p-3.5 rounded-xl bg-inputSurface/60 border border-border border-l-4 border-l-amber-500 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-amber-100 border border-amber-200 text-amber-800 flex items-center justify-center flex-shrink-0">
                      <UserCheck className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-textPrimary truncate">{c.entityName}</p>
                      <p className="text-xs text-textSecondary truncate">
                        {c.purpose} · {tr('Expires')} {c.expiresDate}
                      </p>
                    </div>
                  </div>
                  <div className="w-8 h-8 rounded-lg bg-surface border border-border text-primary flex items-center justify-center flex-shrink-0">
                    <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      <DocumentPreviewModal
        record={selectedRecord}
        isOpen={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
        onShare={() => {
          setSelectedRecord(null);
          setIsShareModalOpen(true);
        }}
      />

      <ShareRecordModal
        isOpen={isShareModalOpen}
        onClose={() => setIsShareModalOpen(false)}
        availableRecords={records}
      />
    </div>
  );
};
