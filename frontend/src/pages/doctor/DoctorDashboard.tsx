import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  CalendarDays,
  Stethoscope,
  Eye,
  Plus,
  UserCheck,
  Activity,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  MessageSquare,
  XCircle,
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
import { DoctorService, AccessRequestService } from '../../services/api';
import {
  DoctorProfile,
  DoctorScheduleException,
  DoctorAvailabilitySlot,
  DoctorAppointmentItem,
  AsyncConsultation,
  DiagnosticInvestigationOrder,
  DoctorAccessRequest,
} from '../../types';
import { useNotifications } from '../../context/NotificationContext';
import { validateFutureDate, validateRequiredText } from '../../utils/validation';

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PT';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

export const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { tr } = useLanguage();
  const { showToast } = useNotifications();

  const [profile, setProfile] = useState<DoctorProfile | null>(null);
  const [appointments, setAppointments] = useState<DoctorAppointmentItem[]>([]);
  const [consultations, setConsultations] = useState<AsyncConsultation[]>([]);
  const [orders, setOrders] = useState<DiagnosticInvestigationOrder[]>([]);
  const [accessRequests, setAccessRequests] = useState<DoctorAccessRequest[]>([]);
  const [slots, setSlots] = useState<DoctorAvailabilitySlot[]>([]);
  const [exceptions, setExceptions] = useState<DoctorScheduleException[]>([]);

  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [newExceptionDate, setNewExceptionDate] = useState('');
  const [newExceptionReason, setNewExceptionReason] = useState('');
  const [isAvailableException, setIsAvailableException] = useState(false);
  const [exceptionError, setExceptionError] = useState('');

  const loadDoctorWorkspace = useCallback(async () => {
    setIsLoading(true);
    setLoadError(null);
    try {
      const doctorId = user?.id || 'doc-001';
      const [prof, apts, cons, diagOrders, reqs, availSlots, schedExceptions] =
        await Promise.all([
          DoctorService.getDoctorProfile(doctorId),
          DoctorService.getAppointments(),
          DoctorService.getAsyncConsultations(),
          DoctorService.getDiagnosticOrders(),
          AccessRequestService.getAll(),
          DoctorService.getAvailabilitySlots(),
          DoctorService.getScheduleExceptions(),
        ]);
      setProfile(prof);
      setAppointments(Array.isArray(apts) ? apts : []);
      setConsultations(Array.isArray(cons) ? cons : []);
      setOrders(Array.isArray(diagOrders) ? diagOrders : []);
      setAccessRequests(Array.isArray(reqs) ? reqs : []);
      setSlots(Array.isArray(availSlots) ? availSlots : []);
      setExceptions(Array.isArray(schedExceptions) ? schedExceptions : []);
    } catch (err: unknown) {
      setLoadError(
        err instanceof Error && err.message
          ? err.message
          : 'Unable to load the Doctor Workspace.'
      );
    } finally {
      setIsLoading(false);
    }
  }, [user?.id]);

  useEffect(() => {
    loadDoctorWorkspace();
  }, [loadDoctorWorkspace]);

  const handleAddException = async (e: React.FormEvent) => {
    e.preventDefault();
    setExceptionError('');

    const dateRes = validateFutureDate(newExceptionDate, 'Exception date', true);
    if (!dateRes.valid) {
      setExceptionError(dateRes.error || 'Enter a valid date.');
      return;
    }
    const reasonRes = validateRequiredText(newExceptionReason, 'Reason', 2, 120);
    if (!reasonRes.valid) {
      setExceptionError(reasonRes.error || 'Reason is required.');
      return;
    }

    try {
      const saved = await DoctorService.saveScheduleException({
        date: newExceptionDate,
        reason: newExceptionReason.trim(),
        isAvailable: isAvailableException,
      });
      setExceptions((prev) => [...prev, saved]);
      setNewExceptionDate('');
      setNewExceptionReason('');
      showToast('Schedule exception saved.', 'success');
    } catch {
      showToast('Failed to save schedule exception.', 'error');
    }
  };

  const handleDeleteException = async (id: string) => {
    await DoctorService.deleteScheduleException(id);
    setExceptions((prev) => prev.filter((e) => e.id !== id));
    showToast('Schedule exception removed.', 'info');
  };

  const pendingConsentRequests = useMemo(
    () => accessRequests.filter((r) => r.status === 'pending'),
    [accessRequests]
  );
  const completedOrdersCount = useMemo(
    () => orders.filter((o) => o.status === 'completed').length,
    [orders]
  );
  const completedOrderRatePct =
    orders.length > 0 ? (completedOrdersCount / orders.length) * 100 : 0;

  const totalClinicalItems =
    appointments.length + consultations.length + orders.length + pendingConsentRequests.length;

  const workloadDonutData = useMemo(
    () => [
      { name: tr('Appointments'), value: appointments.length, color: '#0369A1' },
      { name: tr('Consultations'), value: consultations.length, color: '#0891B2' },
      { name: tr('Diagnostic Orders'), value: orders.length, color: '#4F46E5' },
      { name: tr('Consent Requests'), value: pendingConsentRequests.length, color: '#F59E0B' },
    ],
    [tr, appointments.length, consultations.length, orders.length, pendingConsentRequests.length]
  );

  const nonZeroDonut = workloadDonutData.filter((d) => d.value > 0);

  const barChartData = useMemo(
    () => [
      { label: tr('Visits'), count: appointments.length, color: '#0369A1' },
      { label: tr('Consults'), count: consultations.length, color: '#0891B2' },
      { label: tr('Orders'), count: orders.length, color: '#4F46E5' },
      { label: tr('Consents'), count: pendingConsentRequests.length, color: '#F59E0B' },
      { label: tr('Slots'), count: slots.length, color: '#16A34A' },
    ],
    [
      tr,
      appointments.length,
      consultations.length,
      orders.length,
      pendingConsentRequests.length,
      slots.length,
    ]
  );

  const nextPatient = appointments.find((a) => a.status !== 'completed') || appointments[0];

  const displayDoctorName = user?.name || profile?.fullName || tr('Doctor');
  const specialtiesText =
    profile?.specialties?.join(' · ') || user?.specialty || tr('Clinical Practice');
  const regNumber = profile?.registrationNumber || user?.licenseNumber || tr('Pending verification');
  const verificationStatus = profile?.verificationStatus || 'pending';

  const hour = new Date().getHours();
  const greeting = tr(hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening');

  if (loadError) {
    return (
      <ErrorState
        title={tr('Workspace Unavailable')}
        message={loadError}
        onRetry={loadDoctorWorkspace}
      />
    );
  }

  return (
    <div className="space-y-6">
      {/* 1. Compact Clinical Welcome Header */}
      <section className="doctor-page-heading bg-surface rounded-2xl border-[1.5px] border-border border-l-4 border-l-primary px-5 py-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
              {verificationStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-800 border border-emerald-200">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  <span>{tr('Verified Clinician')}</span>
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
              <span className="px-2.5 py-0.5 rounded-full bg-primary-50 text-primary border border-primary/20 font-mono">
                {tr('Reg')}: {regNumber}
              </span>
            </div>

            <h1 className="type-dashboard-greeting text-textPrimary">
              {greeting}, {displayDoctorName}
            </h1>

            <p className="text-sm text-textSecondary">
              {specialtiesText}
              {profile?.serviceLocation ? ` · ${profile.serviceLocation}` : ''}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 flex-shrink-0">
            <Button
              variant="outline"
              size="md"
              leftIcon={<Calendar className="w-4 h-4 text-primary" />}
              onClick={() => setScheduleModalOpen(true)}
            >
              {tr('Manage Availability')}
            </Button>
            <Button
              variant="primary"
              size="md"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => navigate('/doctor/prescriptions')}
            >
              {tr('New Prescription')}
            </Button>
          </div>
        </div>
      </section>

      {/* 2. Vibrant Multi-Color Clinical KPI + Ring Gauge Row */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch">
          {[1, 2, 3, 4, 5].map((i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : (
        <section
          aria-label="Clinical summary"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 items-stretch"
        >
          <GradientKpiCard
            tone="blue"
            title={tr('Appointments')}
            value={appointments.length}
            subtitle={tr('Scheduled consultations')}
            icon={<CalendarDays className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/doctor/appointments')}
          />
          <GradientKpiCard
            tone="teal"
            title={tr('Consultations')}
            value={consultations.length}
            subtitle={tr('Active threads')}
            icon={<MessageSquare className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/doctor/consultations')}
          />
          <GradientKpiCard
            tone="amber"
            title={tr('Consent Requests')}
            value={pendingConsentRequests.length}
            subtitle={tr('Awaiting patient approval')}
            icon={<UserCheck className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/doctor/access-requests')}
          />
          <GradientKpiCard
            tone="indigo"
            title={tr('Diagnostic Orders')}
            value={orders.length}
            subtitle={tr('Ordered tests')}
            icon={<Activity className="w-4 h-4 text-white" aria-hidden="true" />}
            onClick={() => navigate('/doctor/diagnostic-orders')}
          />
          <GaugeKpiCard
            title={tr('Completed Orders')}
            valueText={`${completedOrdersCount} ${tr('of')} ${orders.length}`}
            subtitle={tr('Diagnostic fulfillment')}
            percentage={completedOrderRatePct}
            strokeColor="#0369A1"
            trackColor="#E0F2FE"
            valueColorClass="text-sky-700"
            onClick={() => navigate('/doctor/diagnostic-orders')}
          />
        </section>
      )}

      {/* 3. Visual Overview Row: Workload Donut + Next Consultation Spotlight + Multi-Color Bar Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-4 aarovya-card p-5 flex flex-col justify-between gap-4">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-card-heading">{tr('Clinical Queue Mix')}</h2>
            <p className="type-card-desc">{tr('Active visits, messages & diagnostic orders')}</p>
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
                      border: '1px solid #C8DCE8',
                      fontSize: '12px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
                <span className="text-xl font-extrabold text-textPrimary tabular-nums leading-none">
                  {totalClinicalItems}
                </span>
                <span className="text-[11px] font-medium text-textMuted mt-1">{tr('Items')}</span>
              </div>
            </div>

            <div className="flex-1 space-y-2.5 min-w-0">
              {workloadDonutData.map((item) => (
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

        {/* Next Consultation Spotlight Card (Clinical Blue Gradient) */}
        <section className="lg:col-span-4 relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#102D49] via-[#0369A1] to-[#0284C7] shadow-card flex flex-col justify-between gap-4">
          <div className="pointer-events-none absolute -right-10 -bottom-10 w-36 h-36 rounded-full bg-white/10" />
          <div className="relative z-10 flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/15 border border-white/25 text-[11px] font-semibold">
              <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
              {tr('Next Patient Consultation')}
            </span>
            <span className="text-xs font-semibold text-sky-100 tabular-nums">
              {appointments.length} {tr('Scheduled')}
            </span>
          </div>

          {nextPatient ? (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2 my-auto py-1">
              <div className="w-14 h-14 rounded-2xl bg-white/20 border-2 border-white/40 flex items-center justify-center text-lg font-extrabold text-white">
                {getInitials(nextPatient.patientName)}
              </div>
              <div className="space-y-0.5 max-w-full">
                <h3 className="text-base font-bold text-white truncate px-2">
                  {nextPatient.patientName}
                </h3>
                <p className="text-xs text-sky-100 font-medium truncate">
                  {nextPatient.chiefComplaint}
                </p>
                <p className="text-xs font-bold text-white bg-white/15 border border-white/25 rounded-full px-3 py-0.5 inline-block mt-1">
                  {nextPatient.date} · {nextPatient.timeSlot} ·{' '}
                  {tr(nextPatient.mode === 'in_person' ? 'In-Person' : 'Telemedicine')}
                </p>
              </div>
              <div className="flex items-center gap-2 pt-1 w-full">
                <button
                  type="button"
                  onClick={() => navigate('/doctor/patient-records')}
                  className="flex-1 min-h-[36px] px-3 rounded-lg bg-white/15 hover:bg-white/25 text-white border border-white/30 text-xs font-semibold inline-flex items-center justify-center gap-1.5 transition-colors"
                >
                  <Eye className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Records')}</span>
                </button>
                <button
                  type="button"
                  onClick={() => navigate('/doctor/clinical-notes')}
                  className="flex-1 min-h-[36px] px-3 rounded-lg bg-white hover:bg-sky-50 text-[#102D49] text-xs font-bold inline-flex items-center justify-center gap-1.5 transition-colors shadow-xs"
                >
                  <Stethoscope className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{tr('Consult')}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="relative z-10 flex flex-col items-center text-center space-y-2 my-auto py-3">
              <div className="w-12 h-12 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center">
                <CalendarDays className="w-6 h-6 text-sky-100" aria-hidden="true" />
              </div>
              <h3 className="text-base font-bold text-white">{tr('No Pending Consultations')}</h3>
              <p className="text-xs text-sky-100 max-w-xs">
                {tr('Open your appointments schedule to inspect upcoming consultation hours.')}
              </p>
              <button
                type="button"
                onClick={() => navigate('/doctor/appointments')}
                className="mt-1 px-4 py-1.5 rounded-lg bg-white text-[#102D49] text-xs font-bold hover:bg-sky-50 transition-colors"
              >
                {tr('Open Appointments')}
              </button>
            </div>
          )}
        </section>

        {/* Multi-Color Bar Chart */}
        <section className="lg:col-span-4 aarovya-card p-5 flex flex-col justify-between gap-3">
          <div className="pb-3 border-b border-borderLight">
            <h2 className="type-card-heading">{tr('Workspace Overview')}</h2>
            <p className="type-card-desc">{tr('Color-coded counts across clinical tools')}</p>
          </div>
          <div className="h-44 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={barChartData} margin={{ top: 8, right: 8, left: -22, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis dataKey="label" stroke="#475569" fontSize={11} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} allowDecimals={false} />
                <Tooltip
                  cursor={{ fill: '#E0F2FE' }}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '10px',
                    border: '1px solid #C8DCE8',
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

      {/* 4. Appointments & Consultations / Orders */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        <section className="lg:col-span-7 aarovya-card p-5 sm:p-6 space-y-4 h-full flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h2 className="type-section-heading">{tr('Appointment Queue')}</h2>
              <p className="type-card-desc mt-0.5">
                {tr('Patient record access requires active consent authorization')}
              </p>
            </div>
            <Link
              to="/doctor/appointments"
              className="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1"
            >
              <span>{tr('All appointments')}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {isLoading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-20 rounded-xl" />
              ))}
            </div>
          ) : appointments.length === 0 ? (
            <EmptyState
              title={tr('No appointments scheduled')}
              description={tr('Your upcoming patient appointments will appear here.')}
            />
          ) : (
            <div className="space-y-2.5">
              {appointments.slice(0, 4).map((apt) => (
                <div
                  key={apt.id}
                  className="p-3.5 rounded-xl border border-border border-l-4 border-l-primary bg-inputSurface/60 hover:bg-surface hover:border-primary/40 transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 font-bold flex items-center justify-center text-xs flex-shrink-0 border border-sky-200">
                      {getInitials(apt.patientName)}
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-[14.5px] font-bold text-textPrimary truncate">
                          {apt.patientName}
                        </h3>
                        <Badge
                          variant={apt.status === 'completed' ? 'verified' : 'info'}
                          size="sm"
                          icon={false}
                        >
                          {apt.status.replace('_', ' ')}
                        </Badge>
                      </div>
                      <p className="text-xs text-textSecondary mt-0.5 truncate">
                        {apt.chiefComplaint}
                      </p>
                      <p className="text-xs text-textMuted mt-0.5">
                        {apt.date} · {apt.timeSlot} ·{' '}
                        {tr(apt.mode === 'in_person' ? 'In-Person' : 'Telemedicine')}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Button
                      variant="outline"
                      size="sm"
                      leftIcon={<Eye className="w-3.5 h-3.5 text-primary" />}
                      onClick={() => navigate('/doctor/patient-records')}
                    >
                      {tr('Records')}
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<Stethoscope className="w-3.5 h-3.5" />}
                      onClick={() => navigate('/doctor/clinical-notes')}
                    >
                      {tr('Consult')}
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="lg:col-span-5 flex flex-col gap-5 h-full">
          <section className="aarovya-card p-5 sm:p-6 space-y-3.5 flex flex-col flex-1">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <h2 className="type-section-heading">{tr('Consultation Queue')}</h2>
              <Link
                to="/doctor/consultations"
                className="text-sm font-semibold text-primary hover:underline"
              >
                {tr('Open queue')}
              </Link>
            </div>

            {consultations.length === 0 ? (
              <p className="text-sm text-textSecondary">{tr('No pending consultation messages.')}</p>
            ) : (
              <div className="space-y-2.5">
                {consultations.slice(0, 3).map((con) => (
                  <button
                    key={con.id}
                    type="button"
                    onClick={() => navigate('/doctor/consultations')}
                    className="w-full text-left p-3.5 rounded-xl border border-border border-l-4 border-l-amber-500 bg-inputSurface/60 hover:bg-surface hover:border-primary/40 transition-all space-y-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-sm font-bold text-textPrimary truncate">
                        {con.patientName}
                      </span>
                      <Badge
                        variant={con.status === 'under_clinical_review' ? 'pending' : 'info'}
                        size="sm"
                      >
                        {tr(con.status === 'under_clinical_review' ? 'Needs Review' : 'Awaiting Reply')}
                      </Badge>
                    </div>
                    <p className="text-xs text-textSecondary truncate">{con.chiefComplaint}</p>
                    <p className="text-xs text-textMuted">
                      {con.messages.length} {tr('message(s)')} · {tr('Updated')} {con.updatedAt}
                    </p>
                  </button>
                ))}
              </div>
            )}
          </section>

          <section className="aarovya-card p-5 sm:p-6 space-y-3.5 flex flex-col flex-1">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <h2 className="type-section-heading">{tr('Recent Diagnostic Orders')}</h2>
              <Link
                to="/doctor/diagnostic-orders"
                className="text-sm font-semibold text-primary hover:underline"
              >
                {tr('View all')}
              </Link>
            </div>

            {orders.length === 0 ? (
              <p className="text-sm text-textSecondary">{tr('No active diagnostic investigation orders.')}</p>
            ) : (
              <div className="space-y-2.5">
                {orders.slice(0, 3).map((ord) => (
                  <div
                    key={ord.id}
                    className="p-3 rounded-xl border border-border border-l-4 border-l-emerald-500 bg-inputSurface/60 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-textPrimary truncate">
                        {ord.testName}
                      </p>
                      <p className="text-xs text-textSecondary truncate">
                        {ord.patientName} · {ord.category}
                      </p>
                    </div>
                    <Badge variant={ord.status === 'completed' ? 'verified' : 'pending'} size="sm">
                      {ord.status.replace('_', ' ')}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Doctor Availability & Exceptions Modal */}
      <Modal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title="Schedule & Availability"
        description="Review weekly consultation hours and add schedule exceptions."
      >
        <div className="space-y-6">
          <div>
            <h4 className="type-subsection-heading mb-2">Weekly Availability</h4>
            {slots.length === 0 ? (
              <p className="text-sm text-textSecondary">No weekly slots configured yet.</p>
            ) : (
              <div className="max-h-44 overflow-y-auto space-y-1.5">
                {slots.map((slot, idx) => (
                  <div
                    key={`${slot.dayOfWeek}-${idx}`}
                    className="flex items-center justify-between p-2.5 bg-inputSurface rounded-lg border border-border text-sm"
                  >
                    <span className="font-semibold text-textPrimary">{slot.dayOfWeek}</span>
                    <span className="text-textSecondary">
                      {slot.startTime} – {slot.endTime}
                    </span>
                    <Badge variant="info" size="sm" icon={false}>
                      {slot.consultationMode === 'in_person'
                        ? 'In-Person'
                        : slot.consultationMode === 'async_telemedicine'
                        ? 'Telemedicine'
                        : 'Hybrid'}
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            <h4 className="type-subsection-heading mb-2">Schedule Exceptions</h4>
            <div className="space-y-2 mb-3">
              {exceptions.length === 0 ? (
                <p className="text-sm text-textSecondary">No schedule exceptions added.</p>
              ) : (
                exceptions.map((exc) => (
                  <div
                    key={exc.id}
                    className="flex items-center justify-between p-2.5 rounded-lg bg-inputSurface border border-border text-sm"
                  >
                    <div>
                      <span className="font-semibold text-textPrimary block">{exc.date}</span>
                      <span className="text-xs text-textSecondary">{exc.reason}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDeleteException(exc.id)}
                      className="text-xs font-semibold text-danger hover:underline"
                    >
                      Remove
                    </button>
                  </div>
                ))
              )}
            </div>

            <form
              onSubmit={handleAddException}
              noValidate
              className="p-3.5 rounded-xl bg-inputSurface border border-border space-y-3"
            >
              <span className="type-form-label block">Add Schedule Exception</span>
              {exceptionError && (
                <p role="alert" className="type-form-error">
                  {exceptionError}
                </p>
              )}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <input
                  type="date"
                  min={new Date().toISOString().split('T')[0]}
                  value={newExceptionDate}
                  onChange={(e) => setNewExceptionDate(e.target.value)}
                  aria-label="Exception date"
                  className="aarovya-input px-3 text-sm"
                />
                <input
                  type="text"
                  placeholder="Reason (e.g. Conference)"
                  value={newExceptionReason}
                  onChange={(e) => setNewExceptionReason(e.target.value)}
                  aria-label="Exception reason"
                  className="aarovya-input px-3 text-sm"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-sm text-textSecondary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailableException}
                    onChange={(e) => setIsAvailableException(e.target.checked)}
                    className="rounded text-primary"
                  />
                  <span>Modified hours</span>
                </label>
                <Button type="submit" size="sm" variant="primary">
                  Save Exception
                </Button>
              </div>
            </form>
          </div>
        </div>
      </Modal>
    </div>
  );
};
