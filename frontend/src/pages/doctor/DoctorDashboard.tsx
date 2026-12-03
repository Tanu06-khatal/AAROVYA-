import React, { useState, useEffect } from 'react';
import { StatCard } from '../../components/common/StatCard';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  CalendarDays,
  Stethoscope,
  Clock,
  Eye,
  Plus,
  UserCheck,
  CheckCircle2,
  XCircle,
  Activity,
  FolderLock,
  ArrowRight,
  ShieldCheck,
  AlertTriangle,
  Calendar,
  MessageSquare,
  FileText,
  User,
  Sparkles,
  Lock,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import {
  mockHealthRecords,
  mockDoctorAccessRequests,
  mockDoctorProfiles,
  mockDoctorAppointmentsList,
  mockAsyncConsultations,
  mockDoctorScheduleExceptions,
  mockDoctorAvailabilitySlots,
} from '../../data/mockData';
import { DocumentPreviewModal } from '../../components/records/DocumentPreviewModal';
import { BrandLogo } from '../../components/common/BrandLogo';
import { DoctorService } from '../../services/api';
import { DoctorProfile, DoctorScheduleException, DoctorAvailabilitySlot } from '../../types';
import { useNotifications } from '../../context/NotificationContext';

export const DoctorDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useNotifications();
  const [profile, setProfile] = useState<DoctorProfile>(mockDoctorProfiles[0]);
  const [scheduleModalOpen, setScheduleModalOpen] = useState(false);
  const [selectedRecord, setSelectedRecord] = useState<any | null>(null);
  const [exceptions, setExceptions] = useState<DoctorScheduleException[]>(mockDoctorScheduleExceptions);
  const [newExceptionDate, setNewExceptionDate] = useState('');
  const [newExceptionReason, setNewExceptionReason] = useState('');
  const [isAvailableException, setIsAvailableException] = useState(false);

  useEffect(() => {
    DoctorService.getDoctorProfile('doc-001').then(setProfile);
  }, []);

  const handleAddException = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newExceptionDate || !newExceptionReason) return;
    try {
      const saved = await DoctorService.saveScheduleException({
        date: newExceptionDate,
        reason: newExceptionReason,
        isAvailable: isAvailableException,
      });
      setExceptions([...exceptions, saved]);
      setNewExceptionDate('');
      setNewExceptionReason('');
      showToast('Schedule exception successfully saved!', 'success');
    } catch {
      showToast('Failed to save schedule exception', 'error');
    }
  };

  const handleDeleteException = async (id: string) => {
    await DoctorService.deleteScheduleException(id);
    setExceptions(exceptions.filter((e) => e.id !== id));
    showToast('Schedule exception removed', 'info');
  };

  // Pending Patient Requests
  const pendingRequests = mockDoctorAccessRequests.filter((r) => r.status === 'pending').slice(0, 3);

  return (
    <div className="space-y-6">
      {/* 1. Welcome and Clinical Overview Banner with Professional Verification Status */}
      <div className="bg-gradient-to-r from-banner-from to-banner-to rounded-3xl p-6 sm:p-8 text-white shadow-elevated relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {profile.verificationStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold backdrop-blur-xs border border-emerald-400/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Verified Medical Practitioner • NMC Registered</span>
                </span>
              ) : profile.verificationStatus === 'under_review' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 text-xs font-semibold backdrop-blur-xs border border-amber-400/30">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                  <span>Credentials Under Administrative Review</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 text-xs font-semibold backdrop-blur-xs border border-rose-400/30">
                  <XCircle className="w-3.5 h-3.5 text-rose-300" />
                  <span>Unverified Practitioner • Actions Restricted</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/10 text-sky-100 text-[11px] font-medium">
                <Lock className="w-3 h-3 text-sky-300" />
                <span>MFA Active</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {profile.fullName}, {profile.qualifications[1] || 'MD'}
            </h1>
            <p className="text-xs sm:text-sm text-sky-100 mt-1 max-w-xl">
              {profile.specialties.join(' • ')} • Reg: {profile.registrationNumber} ({profile.stateMedicalCouncil})
            </p>
            <p className="text-[11px] text-sky-200/80 mt-0.5">
              Service Base: {profile.serviceLocation}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Calendar className="w-4 h-4" />}
              onClick={() => setScheduleModalOpen(true)}
              className="bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur"
            >
              Availability & Exceptions
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Plus className="w-4 h-4" />}
              onClick={() => navigate('/doctor/prescriptions')}
              className="bg-white text-navy hover:bg-sky-50 font-bold border-0"
            >
              Clinical Console
            </Button>
          </div>
        </div>

        {/* Decorative Brand Logo Mark in Header */}
        <div className="absolute right-4 bottom-2 opacity-15 pointer-events-none hidden md:block">
          <BrandLogo size="lg" linkTo="" />
        </div>
      </div>

      {/* 2. Patient and Consultation Statistics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Today's Appointments"
          value={mockDoctorAppointmentsList.filter((a) => a.date === '2026-11-23').length}
          subtitle="OPD In-Person & Scheduled"
          icon={<CalendarDays className="w-5 h-5 text-primary" />}
          variant="primary"
          onClick={() => navigate('/doctor/appointments')}
        />
        <StatCard
          title="Async Consultations"
          value={mockAsyncConsultations.length}
          subtitle="Awaiting clinical review"
          icon={<MessageSquare className="w-5 h-5 text-sky-600" />}
          variant="default"
          onClick={() => navigate('/doctor/consultations')}
        />
        <StatCard
          title="Pending Requests"
          value={pendingRequests.length || 2}
          subtitle="Consent review queue"
          icon={<UserCheck className="w-5 h-5 text-amber-600" />}
          variant="warning"
          onClick={() => navigate('/doctor/access-requests')}
        />
        <StatCard
          title="Diagnostic Orders"
          value={2}
          subtitle="Active investigations"
          icon={<Activity className="w-5 h-5 text-emerald-600" />}
          variant="success"
          onClick={() => navigate('/doctor/prescriptions')}
        />
      </div>

      {/* 3 & 4. Grid: Upcoming Appointments & Async Consultations / Actionable Queue */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Today's OPD Appointment Queue */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h3 className="font-extrabold text-navy text-base">Today's Appointment Queue</h3>
              <p className="text-xs text-textSecondary mt-0.5">
                Resource-level consent verified. Access strictly governed under ABDM.
              </p>
            </div>
            <Link
              to="/doctor/appointments"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              Full Schedule <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {mockDoctorAppointmentsList.slice(0, 4).map((apt) => (
              <div
                key={apt.id}
                className="p-4 rounded-2xl border border-borderLight hover:border-primary transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/40"
              >
                <div className="flex items-center gap-3.5">
                  <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-800 font-bold flex items-center justify-center text-xs flex-shrink-0 border border-sky-200">
                    {apt.patientName.split(' ').map((n) => n[0]).join('')}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <h4 className="font-bold text-navy text-sm">{apt.patientName}</h4>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-danger border border-rose-200">
                        {apt.bloodGroup}
                      </span>
                      <span
                        className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                          apt.mode === 'in_person'
                            ? 'bg-blue-50 text-blue-700 border border-blue-200'
                            : 'bg-purple-50 text-purple-700 border border-purple-200'
                        }`}
                      >
                        {apt.mode === 'in_person' ? 'In-Person OPD' : 'Async Telemedicine'}
                      </span>
                    </div>
                    <p className="text-xs text-textSecondary mt-0.5 line-clamp-1">{apt.chiefComplaint}</p>
                  </div>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-center">
                  <span className="text-xs font-bold text-navy px-2.5 py-1 rounded-lg bg-white border border-slate-200">
                    {apt.timeSlot}
                  </span>

                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Eye className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setSelectedRecord(mockHealthRecords[0]);
                    }}
                  >
                    Records
                  </Button>

                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Stethoscope className="w-3.5 h-3.5" />}
                    onClick={() => navigate('/doctor/prescriptions')}
                  >
                    Consult
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Asynchronous Consultations & Actionable Task Queue */}
        <div className="lg:col-span-5 space-y-6">
          {/* Asynchronous Consultations Queue */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <div>
                <h3 className="font-extrabold text-navy text-sm sm:text-base">Async Telemedicine Queue</h3>
                <p className="text-xs text-textSecondary mt-0.5">Asynchronous intake & patient messages</p>
              </div>
              <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-sky-100 text-sky-800">
                {mockAsyncConsultations.length} Active
              </span>
            </div>

            <div className="space-y-3">
              {mockAsyncConsultations.map((con) => (
                <div
                  key={con.id}
                  onClick={() => navigate('/doctor/prescriptions')}
                  className="p-3.5 rounded-2xl border border-borderLight hover:border-sky-400 bg-slate-50/60 cursor-pointer transition-all space-y-2"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-navy">{con.patientName}</span>
                    <Badge variant={con.status === 'under_clinical_review' ? 'pending' : 'info'} size="sm">
                      {con.status === 'under_clinical_review' ? 'Needs Review' : 'Awaiting Reply'}
                    </Badge>
                  </div>
                  <p className="text-[11px] text-textSecondary font-medium">{con.chiefComplaint}</p>
                  <div className="flex items-center justify-between text-[10px] text-textSecondary pt-1 border-t border-slate-200">
                    <span className="text-sky-700 font-semibold">{con.messages.length} message(s)</span>
                    <span>Updated {con.updatedAt}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Actionable Clinical Task Queue */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-3">
            <div className="flex items-center justify-between pb-2 border-b border-borderLight">
              <h3 className="font-extrabold text-navy text-sm">Actionable Clinical Tasks</h3>
              <Activity className="w-4 h-4 text-primary" />
            </div>
            <div className="space-y-2.5 text-xs text-textSecondary">
              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-navy font-semibold">Diagnostic Lab Report Available</p>
                  <p className="text-[10px] text-textSecondary">
                    Patient1's Complete Blood Count is processed & verified.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate('/doctor/patient-records')}
                  className="text-[10px] py-1 px-2 h-auto"
                >
                  Review
                </Button>
              </div>

              <div className="flex items-start gap-2.5 p-2.5 rounded-xl bg-slate-50 border border-slate-200">
                <Sparkles className="w-4 h-4 text-sky-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-navy font-semibold">AI Clinical Findings Ready</p>
                  <p className="text-[10px] text-textSecondary">
                    3 source-linked diagnostic markers require clinician review.
                  </p>
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => navigate('/doctor/prescriptions')}
                  className="text-[10px] py-1 px-2 h-auto"
                >
                  Review AI
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Patient Record Preview Modal */}
      <DocumentPreviewModal
        record={selectedRecord}
        isOpen={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />

      {/* Doctor Availability & Schedule Exceptions Modal */}
      <Modal
        isOpen={scheduleModalOpen}
        onClose={() => setScheduleModalOpen(false)}
        title="Clinician Availability & Schedule Management"
        description="Manage standard clinical OPD hours and register temporary schedule exceptions"
      >
        <div className="space-y-5 text-xs">
          <div>
            <h4 className="font-bold text-navy mb-2">Standard Weekly Availability Slots</h4>
            <div className="max-h-40 overflow-y-auto space-y-1.5 p-2 bg-slate-50 rounded-xl border border-slate-200">
              {mockDoctorAvailabilitySlots.slice(0, 5).map((slot, idx) => (
                <div key={idx} className="flex items-center justify-between p-1.5 bg-white rounded-lg border border-slate-100 text-[11px]">
                  <span className="font-bold text-navy">{slot.dayOfWeek}</span>
                  <span className="text-textSecondary">{slot.startTime} – {slot.endTime}</span>
                  <span className="text-[10px] font-semibold px-2 py-0.5 rounded bg-sky-50 text-sky-700">
                    {slot.consultationMode === 'in_person' ? 'In-Person' : slot.consultationMode === 'async_telemedicine' ? 'Async' : 'Hybrid'}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div>
            <h4 className="font-bold text-navy mb-2">Schedule Exceptions & Leaves</h4>
            <div className="space-y-2 mb-3">
              {exceptions.map((exc) => (
                <div key={exc.id} className="flex items-center justify-between p-2 rounded-xl bg-slate-50 border border-slate-200">
                  <div>
                    <span className="font-bold text-navy block">{exc.date}</span>
                    <span className="text-textSecondary text-[11px]">{exc.reason}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${exc.isAvailable ? 'bg-amber-100 text-amber-800' : 'bg-rose-100 text-rose-800'}`}>
                      {exc.isAvailable ? 'Modified Hours' : 'Unavailable / Leave'}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleDeleteException(exc.id)}
                      className="text-danger hover:underline text-[11px]"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))}
            </div>

            <form onSubmit={handleAddException} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2.5">
              <span className="font-bold text-navy block text-xs">Add Schedule Exception</span>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="date"
                  required
                  value={newExceptionDate}
                  onChange={(e) => setNewExceptionDate(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-borderLight rounded-lg text-xs"
                />
                <input
                  type="text"
                  placeholder="Reason (e.g. Conference, Leave)"
                  required
                  value={newExceptionReason}
                  onChange={(e) => setNewExceptionReason(e.target.value)}
                  className="px-2.5 py-1.5 bg-white border border-borderLight rounded-lg text-xs"
                />
              </div>
              <div className="flex items-center justify-between pt-1">
                <label className="flex items-center gap-2 text-[11px] text-textSecondary cursor-pointer">
                  <input
                    type="checkbox"
                    checked={isAvailableException}
                    onChange={(e) => setIsAvailableException(e.target.checked)}
                    className="rounded text-primary"
                  />
                  <span>Partial Availability (Override Hours)</span>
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
