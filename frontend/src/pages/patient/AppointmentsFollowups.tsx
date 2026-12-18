import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { mockAppointments, mockDoctors } from '../../data/mockData';
import { Appointment } from '../../types';
import { CalendarDays, Clock, MapPin, Plus, Calendar, AlertCircle } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { AppointmentService } from '../../services/api';
import { validateFutureDate, validateRequiredText } from '../../utils/validation';

export const AppointmentsFollowups: React.FC = () => {
  const [appointments, setAppointments] = useState<Appointment[]>(mockAppointments);
  const [activeTab, setActiveTab] = useState<'appointment' | 'followup'>('appointment');
  const [isBookModalOpen, setIsBookModalOpen] = useState(false);
  const [isBooking, setIsBooking] = useState(false);

  // New Booking form state
  const [doctorName, setDoctorName] = useState(mockDoctors[0].name);
  const [date, setDate] = useState(() => new Date(Date.now() + 86400000).toISOString().split('T')[0]);
  const [slot, setSlot] = useState('11:00 AM');
  const [reason, setReason] = useState('');
  const [bookingError, setBookingError] = useState('');

  const { showToast } = useNotifications();

  const handleBook = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isBooking) return;
    setBookingError('');

    const dateRes = validateFutureDate(date, 'Appointment date', true);
    if (!dateRes.valid) {
      setBookingError(dateRes.error || 'Please choose a valid appointment date.');
      return;
    }
    const reasonRes = validateRequiredText(reason, 'Consultation reason', 3, 200);
    if (!reasonRes.valid) {
      setBookingError(reasonRes.error || 'Please enter the reason for your visit.');
      return;
    }

    setIsBooking(true);
    try {
      const doctorObj = mockDoctors.find(d => d.name === doctorName) || mockDoctors[0];

      const newApt = await AppointmentService.bookAppointment({
        doctorName,
        doctorAvatar: doctorObj.avatar,
        specialty: doctorObj.specialty || 'General Medicine',
        hospital: doctorObj.facilityName || 'City Hospital',
        date: new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' }),
        time: slot,
        status: 'upcoming',
        type: activeTab,
        reason: reason.trim(),
      });

      setAppointments([newApt, ...appointments]);
      setIsBookModalOpen(false);
      setReason('');
      showToast(`Appointment confirmed with ${doctorName}.`, 'success');
    } catch {
      setBookingError('Unable to book appointment. Please try again.');
    } finally {
      setIsBooking(false);
    }
  };

  const handleCancel = async (id: string) => {
    await AppointmentService.cancelAppointment(id);
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status: 'cancelled' } : a));
    showToast('Appointment successfully cancelled', 'info');
  };

  const filtered = appointments.filter(a => a.type === activeTab);

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Appointments & Follow-ups"
        subtitle="Manage upcoming clinical consultations, diagnostic visits, and post-discharge follow-ups"
        action={
          <Button
            variant="primary"
            size="sm"
            onClick={() => setIsBookModalOpen(true)}
            leftIcon={<Plus className="w-4 h-4" />}
          >
            Book New Appointment
          </Button>
        }
      />

      {/* Tabs: Appointments vs Follow-ups */}
      <div className="bg-surface border-[1.5px] border-borderLight rounded-2xl p-1.5 shadow-card inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold">
        <button
          type="button"
          onClick={() => setActiveTab('appointment')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 border transition-all ${
            activeTab === 'appointment'
              ? 'bg-primary text-white border-primary shadow-xs font-bold'
              : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
          }`}
        >
          <span>Appointments</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
              activeTab === 'appointment'
                ? 'bg-white/20 text-white border border-white/25'
                : 'bg-white text-primary border border-borderLight'
            }`}
          >
            {appointments.filter(a => a.type === 'appointment' && a.status === 'upcoming').length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('followup')}
          className={`px-4 py-2 rounded-xl flex items-center gap-2 border transition-all ${
            activeTab === 'followup'
              ? 'bg-primary text-white border-primary shadow-xs font-bold'
              : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
          }`}
        >
          <span>Follow-ups</span>
          <span
            className={`px-2 py-0.5 rounded-full text-[11px] font-bold tabular-nums ${
              activeTab === 'followup'
                ? 'bg-white/20 text-white border border-white/25'
                : 'bg-white text-sky-700 border border-sky-200'
            }`}
          >
            {appointments.filter(a => a.type === 'followup' && a.status === 'upcoming').length}
          </span>
        </button>
      </div>

      {/* Appointment Cards — Crisp Contrasted Badges & Color-Coded Borders */}
      <div className="space-y-4">
        {filtered.map((apt) => (
          <div
            key={apt.id}
            className={`bg-white rounded-2xl border-2 border-l-4 p-5 sm:p-6 shadow-card hover:shadow-elevated transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
              apt.status === 'cancelled'
                ? 'opacity-65 border-slate-200 border-l-slate-400'
                : apt.type === 'followup'
                ? 'border-borderLight border-l-sky-600'
                : 'border-borderLight border-l-emerald-600'
            }`}
          >
            <div className="flex items-start gap-4 min-w-0">
              <img
                src={apt.doctorAvatar || 'https://images.unsplash.com/photo-1559839734-2b71ea197ec2?auto=format&fit=crop&q=80&w=200'}
                alt={apt.doctorName}
                className="w-14 h-14 rounded-2xl object-cover ring-2 ring-borderStrong/40 flex-shrink-0"
              />
              <div className="space-y-2 min-w-0">
                <div className="flex items-center gap-2.5 flex-wrap">
                  <h4 className="font-bold text-textPrimary text-base">{apt.doctorName}</h4>
                  <Badge variant={apt.status === 'upcoming' ? 'verified' : apt.status === 'cancelled' ? 'rejected' : 'neutral'} size="sm">
                    {apt.status.toUpperCase()}
                  </Badge>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-[13px]">
                  <span className="px-2.5 py-0.5 rounded-lg bg-slate-100 border border-slate-200 text-textPrimary font-semibold">
                    {apt.specialty}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-lg bg-indigo-50 border border-indigo-200 text-indigo-900 font-semibold flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-indigo-600" />
                    {apt.hospital}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5 text-[13px] font-semibold pt-0.5">
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-sky-50 border border-sky-200 text-sky-900">
                    <Calendar className="w-3.5 h-3.5 text-sky-600" />
                    {apt.date}
                  </span>
                  <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg bg-amber-50 border border-amber-200 text-amber-900">
                    <Clock className="w-3.5 h-3.5 text-amber-600" />
                    {apt.time}
                  </span>
                </div>

                {apt.reason && (
                  <p className="text-[13px] text-textPrimary bg-background px-3 py-1.5 rounded-lg border border-borderLight w-fit">
                    Note: {apt.reason}
                  </p>
                )}
              </div>
            </div>

            {/* Actions: Reschedule / Cancel */}
            {apt.status === 'upcoming' && (
              <div className="flex items-center gap-2.5 self-end sm:self-center flex-shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-sky-50 border-sky-300 text-sky-800 hover:bg-sky-100 hover:border-sky-400 font-bold"
                  onClick={() => showToast('Select a new slot to reschedule', 'info')}
                >
                  Reschedule
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  className="bg-rose-50 border-rose-300 text-rose-700 hover:bg-rose-100 hover:border-rose-400 font-bold"
                  onClick={() => handleCancel(apt.id)}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Book Appointment Modal */}
      <Modal
        isOpen={isBookModalOpen}
        onClose={() => setIsBookModalOpen(false)}
        title="Book New Healthcare Consultation"
        description="Select clinician, hospital facility, and preferred appointment time"
      >
        <form onSubmit={handleBook} className="space-y-4 text-xs">
          <div>
            <label className="font-bold text-navy block mb-1">Select Specialist Doctor</label>
            <select
              value={doctorName}
              onChange={(e) => setDoctorName(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold text-xs"
            >
              {mockDoctors.map(doc => (
                <option key={doc.id} value={doc.name}>
                  {doc.name} — {doc.specialty} ({doc.facilityName})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="font-bold text-navy block mb-1">Preferred Date</label>
              <input
                type="date"
                required
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold text-xs"
              />
            </div>
            <div>
              <label className="font-bold text-navy block mb-1">Available Time Slot</label>
              <select
                value={slot}
                onChange={(e) => setSlot(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold text-xs"
              >
                <option value="09:30 AM">09:30 AM</option>
                <option value="11:00 AM">11:00 AM (Recommended)</option>
                <option value="02:30 PM">02:30 PM</option>
                <option value="04:00 PM">04:00 PM</option>
                <option value="06:30 PM">06:30 PM</option>
              </select>
            </div>
          </div>

          <div>
            <label className="font-bold text-navy block mb-1">Consultation Purpose / Symptoms</label>
            <textarea
              rows={2}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. Follow-up on recent lipid report, mild chest palpitations"
              className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy text-xs"
            />
          </div>

          <div className="pt-2">
            <Button type="submit" variant="primary" size="md" fullWidth isLoading={isBooking}>
              Confirm Appointment Booking
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
};

