import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Calendar,
  Clock,
  User,
  Stethoscope,
  CheckCircle2,
  AlertCircle,
  Filter,
  Plus,
  RefreshCw,
  Phone,
  ShieldCheck,
  VideoOff,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { DoctorService } from '../../services/api';
import { mockDoctorAppointmentsList } from '../../data/mockData';
import { DoctorAppointmentItem } from '../../types';

export const DoctorAppointments: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  const [appointments, setAppointments] = useState<DoctorAppointmentItem[]>(mockDoctorAppointmentsList);
  const [filterMode, setFilterMode] = useState<'all' | 'in_person' | 'async_telemedicine'>('all');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [bookingModalOpen, setBookingModalOpen] = useState(false);
  const [rescheduleItem, setRescheduleItem] = useState<DoctorAppointmentItem | null>(null);

  // Form states
  const [patientName, setPatientName] = useState('');
  const [patientAbha, setPatientAbha] = useState('');
  const [patientPhone, setPatientPhone] = useState('');
  const [date, setDate] = useState('2026-11-23');
  const [timeSlot, setTimeSlot] = useState('03:30 PM');
  const [consultationMode, setConsultationMode] = useState<'in_person' | 'async_telemedicine'>('in_person');
  const [chiefComplaint, setChiefComplaint] = useState('');
  const [errorMessage, setErrorMessage] = useState('');

  const filteredAppointments = appointments.filter((apt) => {
    const matchMode = filterMode === 'all' || apt.mode === filterMode;
    const matchStatus = filterStatus === 'all' || apt.status === filterStatus;
    return matchMode && matchStatus;
  });

  const handleOpenReschedule = (apt: DoctorAppointmentItem) => {
    setRescheduleItem(apt);
    setDate(apt.date);
    setTimeSlot(apt.timeSlot);
    setConsultationMode(apt.mode);
    setErrorMessage('');
    setBookingModalOpen(true);
  };

  const handleOpenNewBooking = () => {
    setRescheduleItem(null);
    setPatientName('');
    setPatientAbha('');
    setPatientPhone('');
    setDate('2026-11-24');
    setTimeSlot('11:30 AM');
    setConsultationMode('in_person');
    setChiefComplaint('');
    setErrorMessage('');
    setBookingModalOpen(true);
  };

  const handleSubmitBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage('');

    try {
      if (rescheduleItem) {
        // Reschedule
        const updated = await DoctorService.bookOrRescheduleAppointment({
          id: rescheduleItem.id,
          date,
          timeSlot,
          mode: consultationMode,
          status: 'rescheduled',
        });
        setAppointments(appointments.map((a) => (a.id === updated.id ? updated : a)));
        showToast(`Appointment successfully rescheduled to ${date} at ${timeSlot}`, 'success');
      } else {
        // New appointment
        const created = await DoctorService.bookOrRescheduleAppointment({
          patientName,
          patientAbha: patientAbha || 'ABHA-NEW-USER',
          patientPhone: patientPhone || '+91 98765 00000',
          bloodGroup: 'Unknown',
          date,
          timeSlot,
          mode: consultationMode,
          chiefComplaint: chiefComplaint || 'Routine clinical consultation',
          status: 'scheduled',
          consentId: 'cst-001',
        });
        setAppointments([...appointments, created]);
        showToast('New clinical slot booked successfully!', 'success');
      }
      setBookingModalOpen(false);
    } catch (err: any) {
      setErrorMessage(err.message || 'Slot collision detected. Please choose another time slot.');
    }
  };

  const handleStartConsultation = (apt: DoctorAppointmentItem) => {
    showToast(`Initiating clinical consultation for ${apt.patientName}`, 'info');
    navigate('/doctor/prescriptions');
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <PageHeader
          title="Clinical Appointment Schedule"
          subtitle="Manage OPD in-person visits and asynchronous telemedicine consultations with collision guardrails"
        />
        <Button
          variant="primary"
          size="sm"
          leftIcon={<Plus className="w-4 h-4" />}
          onClick={handleOpenNewBooking}
          className="self-start sm:self-auto"
        >
          Book Clinical Slot
        </Button>
      </div>

      {/* Filter and Mode Control Bar */}
      <div className="bg-white rounded-2xl border border-borderLight p-4 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-navy flex items-center gap-1.5 mr-2">
            <Filter className="w-3.5 h-3.5 text-primary" /> Filter Mode:
          </span>
          <button
            type="button"
            onClick={() => setFilterMode('all')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              filterMode === 'all' ? 'bg-primary text-white shadow-xs' : 'bg-slate-100 text-textSecondary hover:bg-slate-200'
            }`}
          >
            All Modes ({appointments.length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('in_person')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              filterMode === 'in_person' ? 'bg-primary text-white shadow-xs' : 'bg-slate-100 text-textSecondary hover:bg-slate-200'
            }`}
          >
            In-Person OPD ({appointments.filter((a) => a.mode === 'in_person').length})
          </button>
          <button
            type="button"
            onClick={() => setFilterMode('async_telemedicine')}
            className={`px-3 py-1.5 rounded-xl font-bold transition-all ${
              filterMode === 'async_telemedicine' ? 'bg-primary text-white shadow-xs' : 'bg-slate-100 text-textSecondary hover:bg-slate-200'
            }`}
          >
            Async Telemedicine ({appointments.filter((a) => a.mode === 'async_telemedicine').length})
          </button>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-textSecondary font-medium">Status:</span>
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-2.5 py-1.5 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
          >
            <option value="all">All Statuses</option>
            <option value="scheduled">Scheduled</option>
            <option value="in_waiting">In Waiting Room</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Appointment Cards List */}
      <div className="space-y-3.5">
        {filteredAppointments.length === 0 ? (
          <div className="p-8 text-center bg-white rounded-3xl border border-borderLight text-textSecondary text-sm">
            No appointments match the selected filter criteria.
          </div>
        ) : (
          filteredAppointments.map((apt) => (
            <div
              key={apt.id}
              className="bg-white rounded-3xl border border-borderLight p-5 sm:p-6 shadow-card hover:shadow-card-hover transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start sm:items-center gap-4">
                <div className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-800 font-bold flex items-center justify-center text-sm flex-shrink-0 border border-sky-200">
                  <User className="w-5 h-5" />
                </div>
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-bold text-navy text-base">{apt.patientName}</h4>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-danger border border-rose-200">
                      {apt.bloodGroup}
                    </span>
                    <span className="text-[11px] font-mono text-textSecondary bg-slate-100 px-2 py-0.5 rounded-md">
                      {apt.patientAbha}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full ${
                        apt.mode === 'in_person'
                          ? 'bg-blue-50 text-blue-700 border border-blue-200'
                          : 'bg-purple-50 text-purple-700 border border-purple-200'
                      }`}
                    >
                      {apt.mode === 'in_person' ? 'In-Person OPD' : 'Async Telemedicine'}
                    </span>
                  </div>

                  <p className="text-xs text-textSecondary max-w-2xl">{apt.chiefComplaint}</p>

                  <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-primary pt-1">
                    <span className="flex items-center gap-1 text-navy font-bold">
                      <Calendar className="w-3.5 h-3.5 text-primary" /> {apt.date}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-navy font-bold">
                      <Clock className="w-3.5 h-3.5 text-primary" /> {apt.timeSlot}
                    </span>
                    <span>•</span>
                    <span className="flex items-center gap-1 text-slate-500 font-normal">
                      <Phone className="w-3.5 h-3.5" /> {apt.patientPhone}
                    </span>
                    <span>•</span>
                    <span className="text-emerald-700 font-bold capitalize">{apt.status.replace('_', ' ')}</span>
                  </div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2.5 self-end lg:self-center">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                  onClick={() => handleOpenReschedule(apt)}
                >
                  Reschedule
                </Button>

                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<Stethoscope className="w-4 h-4" />}
                  onClick={() => handleStartConsultation(apt)}
                >
                  Open Clinical Session
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Booking / Rescheduling Modal */}
      <Modal
        isOpen={bookingModalOpen}
        onClose={() => setBookingModalOpen(false)}
        title={rescheduleItem ? `Reschedule Slot — ${rescheduleItem.patientName}` : 'Book New Clinical Slot'}
        description="Select date, verified slot, and consultation mode. Slot conflicts are automatically prevented."
      >
        <form onSubmit={handleSubmitBooking} className="space-y-4 text-xs">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 flex items-center gap-2 font-semibold">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{errorMessage}</span>
            </div>
          )}

          {!rescheduleItem && (
            <>
              <div>
                <label className="font-bold text-navy block mb-1">Patient Full Name</label>
                <input
                  type="text"
                  required
                  value={patientName}
                  onChange={(e) => setPatientName(e.target.value)}
                  placeholder="e.g. Rahul Sharma"
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-navy block mb-1">ABHA ID (Optional)</label>
                  <input
                    type="text"
                    value={patientAbha}
                    onChange={(e) => setPatientAbha(e.target.value)}
                    placeholder="ABHA-1234-5678"
                    className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
                  />
                </div>
                <div>
                  <label className="font-bold text-navy block mb-1">Contact Phone</label>
                  <input
                    type="tel"
                    value={patientPhone}
                    onChange={(e) => setPatientPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-navy block mb-1">Chief Clinical Complaint / Reason</label>
                <textarea
                  rows={2}
                  value={chiefComplaint}
                  onChange={(e) => setChiefComplaint(e.target.value)}
                  placeholder="Symptoms or clinical follow-up reason..."
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
                />
              </div>
            </>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-navy block mb-1">Consultation Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              />
            </div>
            <div>
              <label className="font-bold text-navy block mb-1">OPD Time Slot</label>
              <select
                value={timeSlot}
                onChange={(e) => setTimeSlot(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              >
                <option value="09:00 AM">09:00 AM</option>
                <option value="09:30 AM">09:30 AM</option>
                <option value="10:00 AM">10:00 AM</option>
                <option value="10:30 AM">10:30 AM</option>
                <option value="11:00 AM">11:00 AM</option>
                <option value="11:30 AM">11:30 AM</option>
                <option value="12:00 PM">12:00 PM</option>
                <option value="02:30 PM">02:30 PM</option>
                <option value="03:00 PM">03:00 PM</option>
                <option value="03:30 PM">03:30 PM</option>
                <option value="04:00 PM">04:00 PM</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-navy block mb-1">Consultation Mode</label>
            <div className="grid grid-cols-2 gap-3">
              <label
                className={`p-3 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                  consultationMode === 'in_person'
                    ? 'border-primary bg-sky-50/60 font-bold text-primary'
                    : 'border-borderLight bg-slate-50 text-textSecondary'
                }`}
              >
                <input
                  type="radio"
                  name="consultationMode"
                  value="in_person"
                  checked={consultationMode === 'in_person'}
                  onChange={() => setConsultationMode('in_person')}
                  className="text-primary"
                />
                <span>In-Person OPD</span>
              </label>

              <label
                className={`p-3 rounded-xl border flex items-center gap-2 cursor-pointer transition-all ${
                  consultationMode === 'async_telemedicine'
                    ? 'border-primary bg-sky-50/60 font-bold text-primary'
                    : 'border-borderLight bg-slate-50 text-textSecondary'
                }`}
              >
                <input
                  type="radio"
                  name="consultationMode"
                  value="async_telemedicine"
                  checked={consultationMode === 'async_telemedicine'}
                  onChange={() => setConsultationMode('async_telemedicine')}
                  className="text-primary"
                />
                <span>Async Telemedicine</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-borderLight">
            <Button type="button" variant="ghost" size="sm" onClick={() => setBookingModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary" size="sm">
              {rescheduleItem ? 'Confirm Reschedule' : 'Confirm Slot Booking'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
