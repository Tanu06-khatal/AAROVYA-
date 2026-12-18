import React, { useState, useEffect } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SearchBar } from '../../components/common/SearchBar';
import { Modal } from '../../components/common/Modal';
import { GradientKpiCard, GaugeKpiCard } from '../../components/common/ExecutiveStats';
import {
  Microscope,
  Search,
  Filter,
  Layers,
  TestTube,
  Activity,
  Calendar,
  Clock,
  User,
  Plus,
  RefreshCw,
  XCircle,
  CheckCircle2,
  AlertTriangle,
  FileText,
  ShieldCheck,
  Tag,
  DollarSign,
  Truck,
  QrCode,
  Thermometer,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { LabService } from '../../services/api';
import {
  LabBookingItem,
  LabCatalogTest,
  LabTestPackage,
  SpecimenTrackingRecord,
  SpecimenStatusStage,
} from '../../types';
import {
  mockLabBookingItems,
  mockLabCatalogTests,
  mockLabTestPackages,
  mockSpecimenTrackingRecords,
} from '../../data/mockData';

type LabRequestsTab = 'bookings' | 'catalog' | 'specimens';

export const LabTestRequests: React.FC<{ initialTab?: LabRequestsTab }> = ({ initialTab = 'bookings' }) => {
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  // Active View Tab: 'bookings' | 'catalog' | 'specimens'
  const [activeTab, setActiveTab] = useState<LabRequestsTab>(initialTab);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  // Search & Filter
  const [searchTerm, setSearchTerm] = useState('');

  // Datasets
  const [bookings, setBookings] = useState<LabBookingItem[]>(mockLabBookingItems);
  const [catalog, setCatalog] = useState<LabCatalogTest[]>(mockLabCatalogTests);
  const [packages, setPackages] = useState<LabTestPackage[]>(mockLabTestPackages);
  const [specimens, setSpecimens] = useState<SpecimenTrackingRecord[]>(mockSpecimenTrackingRecords);

  // Reschedule & Cancel Modals
  const [rescheduleBooking, setRescheduleBooking] = useState<LabBookingItem | null>(null);
  const [newDate, setNewDate] = useState('2026-11-24');
  const [newSlot, setNewSlot] = useState('10:00 AM');

  const [cancelBooking, setCancelBooking] = useState<LabBookingItem | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  // Specimen Advance Event Modal
  const [selectedSpecimen, setSelectedSpecimen] = useState<SpecimenTrackingRecord | null>(null);
  const [specimenStage, setSpecimenStage] = useState<SpecimenStatusStage>('acceptance');
  const [staffName, setStaffName] = useState('Anjali Nair (Medical Technologist)');
  const [tubeType, setTubeType] = useState('EDTA Lavender Top');
  const [tempCelsius, setTempCelsius] = useState<number>(4.0);
  const [eventNotes, setEventNotes] = useState('');

  useEffect(() => {
    LabService.getBookings().then(setBookings);
    LabService.getCatalogTests().then(setCatalog);
    LabService.getPackages().then(setPackages);
    LabService.getSpecimenRecords().then(setSpecimens);
  }, []);

  // Booking Reschedule Handlers
  const handleConfirmReschedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rescheduleBooking) return;
    try {
      const updated = await LabService.rescheduleBooking(rescheduleBooking.id, newDate, newSlot);
      setBookings(bookings.map((b) => (b.id === updated.id ? updated : b)));
      setRescheduleBooking(null);
      showToast(`Booking rescheduled to ${newDate} at ${newSlot}`, 'success');
    } catch {
      showToast('Failed to reschedule booking', 'error');
    }
  };

  const handleConfirmCancel = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!cancelBooking || !cancelReason) return;
    try {
      const updated = await LabService.cancelBooking(cancelBooking.id, cancelReason);
      setBookings(bookings.map((b) => (b.id === updated.id ? updated : b)));
      setCancelBooking(null);
      setCancelReason('');
      showToast('Booking cancelled with documented exception reason', 'info');
    } catch {
      showToast('Failed to cancel booking', 'error');
    }
  };

  // Specimen Stage Handler (Attributable Timeline)
  const handleRecordSpecimenStep = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedSpecimen) return;
    try {
      const updated = await LabService.recordSpecimenEvent(selectedSpecimen.id, {
        stage: specimenStage,
        responsibleStaffName: staffName,
        staffRole: 'Lab Technologist',
        barcodeId: selectedSpecimen.barcodeId,
        tubeType,
        temperatureCelsius: tempCelsius,
        notes: eventNotes || `Sample progressed to ${specimenStage}`,
      });
      setSpecimens(specimens.map((s) => (s.id === updated.id ? updated : s)));
      setSelectedSpecimen(null);
      setEventNotes('');
      showToast(`Specimen step "${specimenStage}" recorded in immutable timeline`, 'success');
    } catch {
      showToast('Failed to record specimen event', 'error');
    }
  };

  // Toggle Catalog Availability
  const handleToggleCatalogAvailability = async (test: LabCatalogTest) => {
    try {
      const updated = await LabService.saveCatalogTest({
        id: test.id,
        isAvailable: !test.isAvailable,
      });
      setCatalog(catalog.map((t) => (t.id === updated.id ? updated : t)));
      showToast(`${test.testName} is now ${!test.isAvailable ? 'Active' : 'Suspended'}`, 'info');
    } catch {
      showToast('Failed to update catalog test', 'error');
    }
  };

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Diagnostic Operations Hub"
        subtitle="Manage booking queues, test catalogs, and specimen tracking records"
      />

      {/* Diagnostic Operations KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <GradientKpiCard
          tone="orange"
          title="Inbound Bookings"
          value={bookings.length}
          subtitle="Diagnostic requisitions"
          icon={<Microscope className="w-4 h-4 text-white" aria-hidden="true" />}
          onClick={() => setActiveTab('bookings')}
        />
        <GradientKpiCard
          tone="amber"
          title="Catalog Assays"
          value={catalog.length}
          subtitle="Configured test panels"
          icon={<TestTube className="w-4 h-4 text-white" aria-hidden="true" />}
          onClick={() => setActiveTab('catalog')}
        />
        <GradientKpiCard
          tone="blue"
          title="Active Specimens"
          value={specimens.length}
          subtitle="Tracked samples"
          icon={<Activity className="w-4 h-4 text-white" aria-hidden="true" />}
          onClick={() => setActiveTab('specimens')}
        />
        <GaugeKpiCard
          title="Completed Queue"
          valueText={`${bookings.filter((b) => b.bookingStatus === 'completed').length} Done`}
          subtitle={`${bookings.length} total bookings`}
          percentage={
            bookings.length > 0
              ? (bookings.filter((b) => b.bookingStatus === 'completed').length / bookings.length) *
                100
              : 0
          }
          strokeColor="#C2410C"
          trackColor="#FFEDD5"
          valueColorClass="text-primary"
          onClick={() => setActiveTab('bookings')}
        />
      </div>

      {/* Tabs Control */}
      <div className="bg-surface border-[1.5px] border-borderLight rounded-2xl p-1.5 shadow-card inline-flex items-center gap-1.5 overflow-x-auto hide-scrollbar max-w-full text-xs sm:text-sm">
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold border whitespace-nowrap transition-all ${
            activeTab === 'bookings'
              ? 'bg-[#C2410C] text-white border-[#C2410C] shadow-xs font-bold'
              : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
          }`}
        >
          <Microscope className={`w-4 h-4 ${activeTab === 'bookings' ? 'text-white' : 'text-primary'}`} />
          <span>Inbound Bookings Queue ({bookings.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold border whitespace-nowrap transition-all ${
            activeTab === 'catalog'
              ? 'bg-[#C2410C] text-white border-[#C2410C] shadow-xs font-bold'
              : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
          }`}
        >
          <TestTube className={`w-4 h-4 ${activeTab === 'catalog' ? 'text-white' : 'text-primary'}`} />
          <span>Diagnostic Test Catalog ({catalog.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('specimens')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl font-semibold border whitespace-nowrap transition-all ${
            activeTab === 'specimens'
              ? 'bg-[#C2410C] text-white border-[#C2410C] shadow-xs font-bold'
              : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
          }`}
        >
          <Activity className={`w-4 h-4 ${activeTab === 'specimens' ? 'text-white' : 'text-primary'}`} />
          <span>Specimen Tracking &amp; Timeline ({specimens.length})</span>
        </button>
      </div>

      {/* ========================================================
          TAB 1: INBOUND BOOKINGS QUEUE (MODULE 3)
      ======================================================== */}
      {activeTab === 'bookings' && (
        <div className="space-y-4">
          <div className="bg-surface p-4 rounded-2xl border-[1.5px] border-borderLight shadow-card">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search bookings by patient name, masked ABHA, or test name..."
            />
          </div>

          <div className="space-y-3">
            {bookings
              .filter(
                (b) =>
                  b.patientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                  b.testNames.some((t) => t.toLowerCase().includes(searchTerm.toLowerCase())) ||
                  b.patientAbhaMasked.toLowerCase().includes(searchTerm.toLowerCase())
              )
              .map((bk) => (
                <div
                  key={bk.id}
                  className={`p-5 bg-surface rounded-3xl border border-borderLight shadow-card flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-l-4 ${
                    bk.bookingStatus === 'booked' || bk.bookingStatus === 'rescheduled'
                      ? 'border-l-amber-500'
                      : bk.bookingStatus === 'completed'
                      ? 'border-l-emerald-500'
                      : bk.bookingStatus === 'cancelled'
                      ? 'border-l-rose-500'
                      : bk.bookingStatus === 'processing'
                      ? 'border-l-sky-500'
                      : 'border-l-slate-300'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="font-bold text-navy text-base">{bk.patientName}</h4>
                      <span className="text-[10px] font-mono text-textSecondary bg-slate-100 px-2 py-0.5 rounded border border-borderLight">
                        {bk.patientAbhaMasked}
                      </span>
                      <span className="text-[10px] font-semibold text-textSecondary">
                        {bk.age} Yrs • {bk.gender}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          bk.paymentStatus === 'paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : bk.paymentStatus === 'scheme_preauthorized'
                            ? 'bg-blue-100 text-blue-800'
                            : 'bg-amber-100 text-amber-800'
                        }`}
                      >
                        Payment: {bk.paymentStatus.replace('_', ' ').toUpperCase()}
                      </span>
                    </div>

                    <p className="text-xs font-semibold text-primary">{bk.testNames.join(', ')}</p>
                    <p className="text-xs text-textSecondary">
                      Referred by: <strong>{bk.referringDoctor}</strong> • Requisition: <span className="font-mono">{bk.requisitionId}</span>
                    </p>
                    <div className="flex items-center gap-3 text-xs text-textSecondary pt-0.5">
                      <span className="flex items-center gap-1 text-navy font-semibold">
                        <Calendar className="w-3.5 h-3.5 text-primary" /> {bk.scheduledDate} ({bk.timeSlot})
                      </span>
                      <span>•</span>
                      <span className="capitalize font-semibold text-amber-800">Mode: {bk.bookingType.replace('_', ' ')}</span>
                      {bk.cancellationReason && (
                        <span className="text-danger font-bold">• Reason: {bk.cancellationReason}</span>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 self-end lg:self-center">
                    {bk.bookingStatus !== 'cancelled' && (
                      <>
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<RefreshCw className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setRescheduleBooking(bk);
                            setNewDate(bk.scheduledDate);
                            setNewSlot(bk.timeSlot);
                          }}
                        >
                          Reschedule
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-danger hover:bg-rose-50"
                          leftIcon={<XCircle className="w-3.5 h-3.5" />}
                          onClick={() => setCancelBooking(bk)}
                        >
                          Cancel Exception
                        </Button>
                      </>
                    )}

                    <Button
                      variant="primary"
                      size="sm"
                      onClick={() => navigate('/laboratory/upload-report')}
                    >
                      Process & Validate
                    </Button>
                  </div>
                </div>
              ))}
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 2: TEST CATALOG & PACKAGES (MODULE 2)
      ======================================================== */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h4 className="font-extrabold text-navy text-base">Diagnostic Test Master Listing</h4>
              <p className="text-xs text-textSecondary mt-0.5">
                Manage eligibility rules, patient preparation instructions, and dual price structures
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {catalog.map((t) => (
              <div
                key={t.id}
                className="p-5 bg-surface rounded-3xl border-2 border-borderLight hover:border-primary transition-colors shadow-card space-y-3 text-xs"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="p-2 bg-primary/5 rounded-lg border border-primary/10 inline-flex flex-wrap gap-2">
                      <span className="font-mono text-[10px] font-bold bg-amber-50 text-amber-900 border border-amber-200 px-2 py-0.5 rounded">
                        {t.testCode}
                      </span>
                      <span className="text-[10px] font-bold text-textSecondary uppercase">{t.category}</span>
                      <span className="text-[10px] font-mono text-textSecondary">v{t.version}</span>
                    </div>
                    <h5 className="font-extrabold text-navy text-sm mt-1">{t.testName}</h5>
                  </div>

                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                      t.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {t.isAvailable ? 'ACTIVE' : 'SUSPENDED'}
                  </span>
                </div>

                <div className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1 text-xs">
                  <p className="text-textSecondary">
                    Specimen: <strong>{t.specimenType}</strong> • Turnaround Time: <strong>{t.turnaroundTimeHours} hrs</strong>
                  </p>
                  <p className="text-textSecondary">
                    Prep: <span className="text-navy font-medium">{t.eligibilityPrepInstructions}</span>
                  </p>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-borderLight">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-navy text-sm">₹{t.standardPrice}</span>
                    {t.schemePrice && (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                        Scheme: ₹{t.schemePrice}
                      </span>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleCatalogAvailability(t)}
                    className="text-xs"
                  >
                    {t.isAvailable ? 'Suspend Test' : 'Activate Test'}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          {/* Test Packages Section */}
          <div className="pt-4 border-t border-borderLight space-y-3">
            <h4 className="font-extrabold text-navy text-base">Bundled Diagnostic Packages</h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {packages.map((pkg) => (
                <div key={pkg.id} className="p-5 bg-surface rounded-3xl border border-borderLight shadow-card space-y-3 text-xs">
                  <div className="flex items-center justify-between">
                    <h5 className="font-extrabold text-navy text-base">{pkg.packageName}</h5>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-emerald-100 text-emerald-800">
                      SAVINGS PACKAGE
                    </span>
                  </div>
                  <p className="text-textSecondary text-xs">{pkg.description}</p>
                  <div className="p-2 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                    <strong>Included Tests:</strong> {pkg.includedTestNames.join(', ')}
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <div className="flex items-center gap-2">
                      <span className="line-through text-textSecondary">₹{pkg.standardPrice}</span>
                      <span className="font-extrabold text-navy text-base text-primary">₹{pkg.discountedPrice}</span>
                    </div>
                    <Badge variant="verified" size="sm">Available Online</Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          TAB 3: SPECIMEN TRACKING ATTRIBUTABLE TIMELINE (MODULE 4)
      ======================================================== */}
      {activeTab === 'specimens' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="font-extrabold text-navy text-base">Attributable Specimen Chain-of-Custody</h4>
              <p className="text-xs text-textSecondary mt-0.5">
                Every event (Collection, Labeling, Cold-Chain Transfer, Acceptance) records staff identity and timestamp
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {specimens.map((spec) => (
              <div key={spec.id} className="bg-surface rounded-3xl border border-borderLight p-6 shadow-card space-y-5 text-xs">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-3 border-b border-borderLight gap-3">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-amber-100 text-amber-900 flex items-center justify-center font-bold">
                      <QrCode className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-sm font-black text-navy">{spec.barcodeId}</span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 uppercase">
                          Stage: {spec.currentStage}
                        </span>
                      </div>
                      <p className="text-textSecondary mt-0.5">
                        Patient: <strong>{spec.patientName}</strong> • Tests: {spec.testNames.join(', ')}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="outline"
                    size="sm"
                    leftIcon={<Plus className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setSelectedSpecimen(spec);
                      setSpecimenStage('acceptance');
                      setEventNotes('');
                    }}
                  >
                    Log Next Specimen Step
                  </Button>
                </div>

                {/* Timeline display */}
                <div className="space-y-2.5">
                  <span className="text-xs font-bold uppercase tracking-wider text-textSecondary block">
                    Chain-of-Custody Audit Trail ({spec.timeline.length} Steps Logged)
                  </span>
                  <div className="divide-y divide-slate-100 border border-borderLight rounded-2xl overflow-hidden">
                    {spec.timeline.map((step, stepIdx) => (
                      <div key={step.id} className={`p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${stepIdx % 2 === 0 ? 'bg-slate-50/60' : 'bg-background'}`}>
                        <div className="space-y-0.5">
                          <div className="flex items-center gap-2">
                            <span className={`font-extrabold capitalize ${
                              step.stage === 'collection' ? 'text-sky-700'
                              : step.stage === 'labeling' ? 'text-indigo-700'
                              : step.stage === 'transfer' ? 'text-amber-700'
                              : step.stage === 'acceptance' ? 'text-emerald-700'
                              : step.stage === 'rejection' ? 'text-rose-700'
                              : step.stage === 'recollection' ? 'text-violet-700'
                              : 'text-navy'
                            }`}>{step.stage}</span>
                            <span className="text-[10px] font-mono text-textSecondary bg-white px-2 py-0.5 rounded border border-slate-200">
                              {step.tubeType}
                            </span>
                            {step.temperatureCelsius !== undefined && (
                              <span className="text-[10px] font-semibold text-sky-800 bg-sky-50 px-2 py-0.5 rounded">
                                Temp: {step.temperatureCelsius}°C
                              </span>
                            )}
                          </div>
                          {step.notes && <p className="text-textSecondary text-xs">{step.notes}</p>}
                        </div>

                        <div className="text-right text-xs text-textSecondary">
                          <span className="font-bold text-navy block">{step.responsibleStaffName}</span>
                          <span className="font-mono text-[11px]">{step.timestamp}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Reschedule Modal */}
      <Modal
        isOpen={!!rescheduleBooking}
        onClose={() => setRescheduleBooking(null)}
        title="Reschedule Diagnostic Booking"
        description="Select revised collection date and time slot"
      >
        {rescheduleBooking && (
          <form onSubmit={handleConfirmReschedule} className="space-y-4 text-xs">
            <p className="text-navy font-semibold">Patient: {rescheduleBooking.patientName}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-navy block mb-1">New Date</label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
                />
              </div>
              <div>
                <label className="font-bold text-navy block mb-1">Time Slot</label>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
                >
                  <option value="08:30 AM">08:30 AM</option>
                  <option value="09:30 AM">09:30 AM</option>
                  <option value="10:30 AM">10:30 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:30 PM">02:30 PM</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button type="button" variant="ghost" size="sm" onClick={() => setRescheduleBooking(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Confirm Reschedule
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Cancel Modal with Mandatory Reason */}
      <Modal
        isOpen={!!cancelBooking}
        onClose={() => setCancelBooking(null)}
        title="Cancel Booking & Document Exception"
        description="Provide mandatory clinical or operational justification for cancellation"
      >
        {cancelBooking && (
          <form onSubmit={handleConfirmCancel} className="space-y-4 text-xs">
            <div>
              <label className="font-bold text-navy block mb-1">Reason for Cancellation (Mandatory)</label>
              <textarea
                rows={3}
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Patient failed overnight fasting criteria; rebooked for next morning."
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button type="button" variant="ghost" size="sm" onClick={() => setCancelBooking(null)}>
                Close
              </Button>
              <Button type="submit" variant="primary" size="sm" className="bg-rose-600 hover:bg-rose-700 text-white">
                Confirm Cancellation
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Specimen Event Modal */}
      <Modal
        isOpen={!!selectedSpecimen}
        onClose={() => setSelectedSpecimen(null)}
        title="Record Attributable Specimen Step"
        description="Append verified chain-of-custody event with staff identity and temperature"
      >
        {selectedSpecimen && (
          <form onSubmit={handleRecordSpecimenStep} className="space-y-4 text-xs">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-navy block mb-1">Stage Progression</label>
                <select
                  value={specimenStage}
                  onChange={(e) => setSpecimenStage(e.target.value as any)}
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
                >
                  <option value="collection">Collection</option>
                  <option value="labeling">Labeling</option>
                  <option value="transfer">Transfer</option>
                  <option value="acceptance">Acceptance</option>
                  <option value="rejection">Rejection</option>
                  <option value="recollection">Recollection</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-navy block mb-1">Cold-Chain Temperature (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  value={tempCelsius}
                  onChange={(e) => setTempCelsius(parseFloat(e.target.value))}
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-navy block mb-1">Responsible Staff Member</label>
              <input
                type="text"
                required
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              />
            </div>

            <div>
              <label className="font-bold text-navy block mb-1">Verification Notes / Quality Observations</label>
              <input
                type="text"
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                placeholder="e.g. Volume checked, no clots, transferred to biochemistry analyzer."
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button type="button" variant="ghost" size="sm" onClick={() => setSelectedSpecimen(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm">
                Record Event
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
