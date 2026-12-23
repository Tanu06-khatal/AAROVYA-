import React, { useState, useEffect, useMemo } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SearchBar } from '../../components/common/SearchBar';
import { Modal } from '../../components/common/Modal';
import { EmptyState } from '../../components/common/EmptyState';
import { LabKpiCard, LabRingGaugeCard } from '../../components/laboratory/LabKpiCard';
import {
  Microscope,
  TestTube,
  Activity,
  Calendar,
  Plus,
  RefreshCw,
  XCircle,
  QrCode,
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

export interface LabTestRequestsProps {
  initialTab?: LabRequestsTab;
  statusFilter?: 'all' | 'pending';
}

export const LabTestRequests: React.FC<LabTestRequestsProps> = ({
  initialTab = 'bookings',
  statusFilter = 'all',
}) => {
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  const [activeTab, setActiveTab] = useState<LabRequestsTab>(initialTab);
  const [searchTerm, setSearchTerm] = useState('');
  const [showPendingOnly, setShowPendingOnly] = useState(statusFilter === 'pending');

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    setShowPendingOnly(statusFilter === 'pending');
  }, [statusFilter]);

  const [bookings, setBookings] = useState<LabBookingItem[]>(mockLabBookingItems);
  const [catalog, setCatalog] = useState<LabCatalogTest[]>(mockLabCatalogTests);
  const [packages, setPackages] = useState<LabTestPackage[]>(mockLabTestPackages);
  const [specimens, setSpecimens] = useState<SpecimenTrackingRecord[]>(mockSpecimenTrackingRecords);

  const [rescheduleBooking, setRescheduleBooking] = useState<LabBookingItem | null>(null);
  const [newDate, setNewDate] = useState('2026-11-24');
  const [newSlot, setNewSlot] = useState('10:00 AM');

  const [cancelBooking, setCancelBooking] = useState<LabBookingItem | null>(null);
  const [cancelReason, setCancelReason] = useState('');

  const [selectedSpecimen, setSelectedSpecimen] = useState<SpecimenTrackingRecord | null>(null);
  const [specimenStage, setSpecimenStage] = useState<SpecimenStatusStage>('acceptance');
  const [staffName, setStaffName] = useState('Anjali Nair (Medical Technologist)');
  const [tubeType] = useState('EDTA Lavender Top');
  const [tempCelsius, setTempCelsius] = useState<number>(4.0);
  const [eventNotes, setEventNotes] = useState('');

  useEffect(() => {
    LabService.getBookings().then(setBookings);
    LabService.getCatalogTests().then(setCatalog);
    LabService.getPackages().then(setPackages);
    LabService.getSpecimenRecords().then(setSpecimens);
  }, []);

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

  const filteredBookings = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    return bookings.filter((b) => {
      const matchesStatus =
        !showPendingOnly ||
        b.bookingStatus === 'booked' ||
        b.bookingStatus === 'rescheduled' ||
        b.bookingStatus === 'specimen_collected';
      const matchesQuery =
        !q ||
        b.patientName.toLowerCase().includes(q) ||
        b.testNames.some((t) => t.toLowerCase().includes(q)) ||
        b.patientAbhaMasked.toLowerCase().includes(q) ||
        b.requisitionId.toLowerCase().includes(q);
      return matchesStatus && matchesQuery;
    });
  }, [bookings, searchTerm, showPendingOnly]);

  const completedCount = bookings.filter((b) => b.bookingStatus === 'completed').length;
  const completionPct = bookings.length > 0 ? (completedCount / bookings.length) * 100 : 0;

  const pageTitle =
    activeTab === 'specimens'
      ? 'Tests in Progress & Specimens'
      : showPendingOnly
      ? 'Pending Diagnostic Tests'
      : 'Diagnostic Operations Hub';

  const pageSubtitle =
    activeTab === 'specimens'
      ? 'Monitor active specimens and record attributable chain-of-custody events'
      : showPendingOnly
      ? 'Review bookings awaiting specimen collection, scheduling, or intake'
      : 'Manage booking queues, test catalogs, and specimen tracking records';

  return (
    <div className="space-y-6 w-full">
      <PageHeader title={pageTitle} subtitle={pageSubtitle} />

      {/* KPI Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 xl:gap-5 items-stretch">
        <LabKpiCard
          variant="deep"
          title="Inbound Bookings"
          value={bookings.length}
          subtitle="Diagnostic requisitions"
          icon={<Microscope className="w-5 h-5" aria-hidden="true" />}
          onClick={() => {
            setShowPendingOnly(false);
            setActiveTab('bookings');
          }}
        />
        <LabKpiCard
          variant="primary"
          title="Catalog Assays"
          value={catalog.length}
          subtitle="Configured test panels"
          icon={<TestTube className="w-5 h-5" aria-hidden="true" />}
          onClick={() => setActiveTab('catalog')}
        />
        <LabKpiCard
          variant="soft"
          title="Active Specimens"
          value={specimens.length}
          subtitle="Tracked samples"
          icon={<Activity className="w-5 h-5" aria-hidden="true" />}
          onClick={() => setActiveTab('specimens')}
        />
        <LabRingGaugeCard
          title="Completed Queue"
          valueText={`${completedCount} Done`}
          subtitle={`${bookings.length} total bookings`}
          percentage={completionPct}
          onClick={() => {
            setShowPendingOnly(false);
            setActiveTab('bookings');
          }}
        />
      </div>

      {/* Tabs Control */}
      <div className="lab-card p-1.5 inline-flex items-center gap-1.5 overflow-x-auto hide-scrollbar max-w-full">
        <button
          type="button"
          onClick={() => setActiveTab('bookings')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[14px] font-semibold whitespace-nowrap transition-all ${
            activeTab === 'bookings'
              ? 'bg-[#426E78] text-white shadow-xs'
              : 'text-[#415D66] hover:bg-[#E8F2F2] hover:text-[#244C5A]'
          }`}
        >
          <Microscope className="w-4 h-4" aria-hidden="true" />
          <span>Inbound Bookings Queue ({bookings.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('catalog')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[14px] font-semibold whitespace-nowrap transition-all ${
            activeTab === 'catalog'
              ? 'bg-[#426E78] text-white shadow-xs'
              : 'text-[#415D66] hover:bg-[#E8F2F2] hover:text-[#244C5A]'
          }`}
        >
          <TestTube className="w-4 h-4" aria-hidden="true" />
          <span>Diagnostic Test Catalog ({catalog.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('specimens')}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-[9px] text-[14px] font-semibold whitespace-nowrap transition-all ${
            activeTab === 'specimens'
              ? 'bg-[#426E78] text-white shadow-xs'
              : 'text-[#415D66] hover:bg-[#E8F2F2] hover:text-[#244C5A]'
          }`}
        >
          <Activity className="w-4 h-4" aria-hidden="true" />
          <span>Specimen Tracking &amp; Timeline ({specimens.length})</span>
        </button>
      </div>

      {/* TAB 1: INBOUND BOOKINGS QUEUE */}
      {activeTab === 'bookings' && (
        <section className="lab-card p-5 sm:p-6 space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
            <div className="flex-1 max-w-lg">
              <SearchBar
                value={searchTerm}
                onChange={setSearchTerm}
                placeholder="Search by patient name, ABHA, requisition, or test..."
              />
            </div>

            <div className="inline-flex items-center gap-2">
              <button
                type="button"
                onClick={() => setShowPendingOnly(false)}
                className={`px-3.5 py-2 rounded-[8px] text-[13px] font-semibold border transition-colors ${
                  !showPendingOnly
                    ? 'bg-[#244C5A] text-white border-[#244C5A]'
                    : 'bg-[#F4F8F8] text-[#415D66] border-[#C7DADA] hover:bg-[#E8F2F2]'
                }`}
              >
                All Orders ({bookings.length})
              </button>
              <button
                type="button"
                onClick={() => setShowPendingOnly(true)}
                className={`px-3.5 py-2 rounded-[8px] text-[13px] font-semibold border transition-colors ${
                  showPendingOnly
                    ? 'bg-[#244C5A] text-white border-[#244C5A]'
                    : 'bg-[#F4F8F8] text-[#415D66] border-[#C7DADA] hover:bg-[#E8F2F2]'
                }`}
              >
                Pending Only
              </button>
            </div>
          </div>

          {filteredBookings.length === 0 ? (
            <EmptyState
              title="No matching bookings"
              description="Try clearing your search term or switching the status filter."
              action={
                (searchTerm || showPendingOnly) && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setSearchTerm('');
                      setShowPendingOnly(false);
                    }}
                    className="lab-btn-secondary"
                  >
                    Reset Filters
                  </Button>
                )
              }
            />
          ) : (
            <div className="lab-table-wrapper">
              <table className="lab-table">
                <thead>
                  <tr>
                    <th>Patient &amp; Requisition</th>
                    <th>Diagnostic Tests</th>
                    <th>Schedule &amp; Mode</th>
                    <th>Payment &amp; Status</th>
                    <th className="text-right lab-table-actions-col">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredBookings.map((bk) => (
                    <tr key={bk.id}>
                      <td>
                        <div className="space-y-0.5 min-w-[180px]">
                          <p className="font-semibold text-[#142B32]">{bk.patientName}</p>
                          <p className="text-[12px] text-[#5C7780] font-mono">
                            {bk.patientAbhaMasked} · {bk.age} Yrs · {bk.gender}
                          </p>
                          <p className="text-[12px] text-[#5C7780] font-mono">
                            Req: {bk.requisitionId}
                          </p>
                        </div>
                      </td>
                      <td>
                        <div className="space-y-0.5 max-w-[240px]">
                          <p className="font-medium text-[#244C5A]">{bk.testNames.join(', ')}</p>
                          <p className="text-[12px] text-[#5C7780]">
                            Ref: {bk.referringDoctor}
                          </p>
                          {bk.cancellationReason && (
                            <p className="text-[12px] text-rose-700 font-medium">
                              Reason: {bk.cancellationReason}
                            </p>
                          )}
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="space-y-0.5">
                          <p className="font-medium text-[#142B32] inline-flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5 text-[#426E78]" aria-hidden="true" />
                            <span>{bk.scheduledDate}</span>
                          </p>
                          <p className="text-[12px] text-[#5C7780]">
                            {bk.timeSlot} · <span className="capitalize">{bk.bookingType.replace('_', ' ')}</span>
                          </p>
                        </div>
                      </td>
                      <td className="whitespace-nowrap">
                        <div className="flex flex-col items-start gap-1.5">
                          <Badge
                            variant={
                              bk.bookingStatus === 'completed'
                                ? 'verified'
                                : bk.bookingStatus === 'cancelled'
                                ? 'rejected'
                                : bk.bookingStatus === 'processing'
                                ? 'info'
                                : 'pending'
                            }
                            size="sm"
                          >
                            {bk.bookingStatus.replace(/_/g, ' ')}
                          </Badge>
                          <span
                            className={`text-[12px] font-semibold px-2.5 py-0.5 rounded-full ${
                              bk.paymentStatus === 'paid'
                                ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                : bk.paymentStatus === 'scheme_preauthorized'
                                ? 'bg-[#E8F2F2] text-[#244C5A] border border-[#B7D2D5]'
                                : 'bg-amber-50 text-amber-800 border border-amber-200'
                            }`}
                          >
                            {bk.paymentStatus.replace('_', ' ').toUpperCase()}
                          </span>
                        </div>
                      </td>
                      <td className="text-right lab-table-actions-cell">
                        <div className="lab-table-actions">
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
                                className="lab-btn-secondary"
                              >
                                Reschedule
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                className="text-rose-700 hover:bg-rose-50 hover:text-rose-800"
                                leftIcon={<XCircle className="w-3.5 h-3.5" />}
                                onClick={() => setCancelBooking(bk)}
                              >
                                Cancel
                              </Button>
                            </>
                          )}
                          <Button
                            variant="primary"
                            size="sm"
                            onClick={() => navigate('/laboratory/upload-report')}
                            className="lab-btn-primary"
                          >
                            Process &amp; Validate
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
      )}

      {/* TAB 2: TEST CATALOG & PACKAGES */}
      {activeTab === 'catalog' && (
        <div className="space-y-6">
          <div>
            <h2 className="lab-section-title">Diagnostic Test Master Listing</h2>
            <p className="text-[14px] text-[#5C7780] mt-0.5">
              Manage eligibility rules, patient preparation instructions, and dual price structures
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:gap-5 items-stretch">
            {catalog.map((t) => (
              <div
                key={t.id}
                className="lab-card lab-card-interactive h-full p-5 flex flex-col justify-between gap-4"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[12px] font-semibold bg-[#E8F2F2] text-[#244C5A] border border-[#B7D2D5] px-2.5 py-0.5 rounded-[6px]">
                        {t.testCode}
                      </span>
                      <span className="text-[12px] font-medium text-[#5C7780] uppercase">
                        {t.category}
                      </span>
                      <span className="text-[12px] font-mono text-[#5C7780]">v{t.version}</span>
                    </div>

                    <Badge variant={t.isAvailable ? 'verified' : 'rejected'} size="sm">
                      {t.isAvailable ? 'ACTIVE' : 'SUSPENDED'}
                    </Badge>
                  </div>

                  <h3 className="lab-card-title">{t.testName}</h3>

                  <div className="p-3.5 bg-[#F2F7F7] rounded-[10px] border border-[#DFECEC] space-y-1 text-[13.5px]">
                    <p className="text-[#415D66]">
                      Specimen: <strong className="text-[#142B32]">{t.specimenType}</strong> · Turnaround:{' '}
                      <strong className="text-[#142B32]">{t.turnaroundTimeHours} hrs</strong>
                    </p>
                    <p className="text-[#415D66]">
                      Prep: <span className="text-[#142B32]">{t.eligibilityPrepInstructions}</span>
                    </p>
                  </div>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-[#DFECEC]">
                  <div className="flex items-center gap-2.5">
                    <span className="font-bold text-[#142B32] text-[16px] tabular-nums">
                      ₹{t.standardPrice}
                    </span>
                    {t.schemePrice && (
                      <span className="text-[12px] font-semibold text-emerald-800 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                        Scheme: ₹{t.schemePrice}
                      </span>
                    )}
                  </div>

                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => handleToggleCatalogAvailability(t)}
                    className="lab-btn-secondary"
                  >
                    {t.isAvailable ? 'Suspend Test' : 'Activate Test'}
                  </Button>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-4 border-t border-[#C7DADA] space-y-4">
            <h2 className="lab-section-title">Bundled Diagnostic Packages</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 xl:gap-5 items-stretch">
              {packages.map((pkg) => (
                <div key={pkg.id} className="lab-card h-full p-5 flex flex-col justify-between gap-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="lab-card-title">{pkg.packageName}</h3>
                    <span className="text-[12px] font-semibold px-2.5 py-1 rounded-full bg-[#E8F2F2] text-[#244C5A] border border-[#B7D2D5]">
                      SAVINGS PACKAGE
                    </span>
                  </div>
                  <p className="text-[14px] text-[#415D66]">{pkg.description}</p>
                  <div className="p-3 bg-[#F2F7F7] rounded-[10px] border border-[#DFECEC] text-[13.5px] text-[#415D66]">
                    <strong className="text-[#142B32]">Included Tests:</strong>{' '}
                    {pkg.includedTestNames.join(', ')}
                  </div>
                  <div className="flex items-center justify-between pt-2 border-t border-[#DFECEC]">
                    <div className="flex items-center gap-2.5">
                      <span className="line-through text-[#5C7780] text-[14px]">
                        ₹{pkg.standardPrice}
                      </span>
                      <span className="font-bold text-[#244C5A] text-[18px] tabular-nums">
                        ₹{pkg.discountedPrice}
                      </span>
                    </div>
                    <Badge variant="verified" size="sm">
                      Available Online
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* TAB 3: SPECIMEN TRACKING & TIMELINE */}
      {activeTab === 'specimens' && (
        <div className="space-y-5">
          <div>
            <h2 className="lab-section-title">Attributable Specimen Chain-of-Custody</h2>
            <p className="text-[14px] text-[#5C7780] mt-0.5">
              Every event (Collection, Labeling, Cold-Chain Transfer, Acceptance) records staff identity and timestamp
            </p>
          </div>

          <div className="space-y-4">
            {specimens.map((spec) => (
              <div key={spec.id} className="lab-card p-5 sm:p-6 space-y-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between pb-4 border-b border-[#DFECEC] gap-3">
                  <div className="flex items-center gap-3.5">
                    <div className="w-11 h-11 rounded-[10px] bg-[#244C5A] text-white flex items-center justify-center flex-shrink-0">
                      <QrCode className="w-5 h-5" aria-hidden="true" />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono text-[15px] font-bold text-[#142B32]">
                          {spec.barcodeId}
                        </span>
                        <span className="text-[12px] font-semibold px-2.5 py-0.5 rounded-full bg-[#E8F2F2] text-[#244C5A] border border-[#B7D2D5] uppercase">
                          Stage: {spec.currentStage}
                        </span>
                      </div>
                      <p className="text-[13.5px] text-[#415D66] mt-0.5">
                        Patient: <strong className="text-[#142B32]">{spec.patientName}</strong> · Tests:{' '}
                        {spec.testNames.join(', ')}
                      </p>
                    </div>
                  </div>

                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Plus className="w-4 h-4" />}
                    onClick={() => {
                      setSelectedSpecimen(spec);
                      setSpecimenStage('acceptance');
                      setEventNotes('');
                    }}
                    className="lab-btn-primary self-start sm:self-center whitespace-nowrap flex-shrink-0"
                  >
                    Log Next Specimen Step
                  </Button>
                </div>

                <div className="space-y-2.5">
                  <p className="text-[12.5px] font-semibold uppercase tracking-[0.06em] text-[#5C7780]">
                    Chain-of-Custody Audit Trail ({spec.timeline.length} Steps Logged)
                  </p>
                  <div className="lab-table-wrapper">
                    <table className="lab-table lab-specimen-table">
                      <colgroup>
                        <col style={{ width: '12%' }} />
                        <col style={{ width: '21%' }} />
                        <col style={{ width: '28%' }} />
                        <col style={{ width: '22%' }} />
                        <col style={{ width: '17%' }} />
                      </colgroup>
                      <thead>
                        <tr>
                          <th>Stage</th>
                          <th>Tube &amp; Temperature</th>
                          <th>Notes</th>
                          <th>Staff Member</th>
                          <th className="lab-specimen-col-timestamp">Timestamp</th>
                        </tr>
                      </thead>
                      <tbody>
                        {spec.timeline.map((step) => (
                          <tr key={step.id}>
                            <td className="lab-specimen-col-stage font-semibold capitalize text-[#244C5A]">
                              {step.stage}
                            </td>
                            <td>
                              <div className="lab-specimen-tube-cell">
                                <span className="font-mono text-[12px] text-[#244C5A] bg-[#E8F2F2] px-2 py-0.5 rounded border border-[#B7D2D5]">
                                  {step.tubeType}
                                </span>
                                {step.temperatureCelsius !== undefined && (
                                  <span className="text-[12px] font-medium text-[#415D66] tabular-nums">
                                    {step.temperatureCelsius}°C
                                  </span>
                                )}
                              </div>
                            </td>
                            <td className="lab-specimen-col-notes text-[#415D66]">
                              {step.notes || '—'}
                            </td>
                            <td
                              className="lab-specimen-col-staff font-medium text-[#142B32]"
                              title={step.responsibleStaffName}
                            >
                              {step.responsibleStaffName}
                            </td>
                            <td className="lab-specimen-col-timestamp font-mono text-[12.5px] text-[#5C7780]">
                              {step.timestamp}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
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
          <form onSubmit={handleConfirmReschedule} className="space-y-4">
            <p className="text-[14px] text-[#142B32] font-medium">
              Patient: <strong>{rescheduleBooking.patientName}</strong>
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="lab-label">
                  New Date <span className="text-rose-600">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={newDate}
                  onChange={(e) => setNewDate(e.target.value)}
                  className="lab-input"
                />
              </div>
              <div>
                <label className="lab-label">Time Slot</label>
                <select
                  value={newSlot}
                  onChange={(e) => setNewSlot(e.target.value)}
                  className="lab-select"
                >
                  <option value="08:30 AM">08:30 AM</option>
                  <option value="09:30 AM">09:30 AM</option>
                  <option value="10:30 AM">10:30 AM</option>
                  <option value="11:30 AM">11:30 AM</option>
                  <option value="02:30 PM">02:30 PM</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DFECEC]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setRescheduleBooking(null)}
                className="lab-btn-secondary"
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" className="lab-btn-primary">
                Confirm Reschedule
              </Button>
            </div>
          </form>
        )}
      </Modal>

      {/* Cancel Modal */}
      <Modal
        isOpen={!!cancelBooking}
        onClose={() => setCancelBooking(null)}
        title="Cancel Booking & Document Exception"
        description="Provide mandatory clinical or operational justification for cancellation"
      >
        {cancelBooking && (
          <form onSubmit={handleConfirmCancel} className="space-y-4">
            <div>
              <label className="lab-label">
                Reason for Cancellation <span className="text-rose-600">*</span>
              </label>
              <textarea
                rows={3}
                required
                value={cancelReason}
                onChange={(e) => setCancelReason(e.target.value)}
                placeholder="e.g. Patient failed overnight fasting criteria; rebooked for next morning."
                className="lab-textarea"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DFECEC]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setCancelBooking(null)}
                className="lab-btn-secondary"
              >
                Close
              </Button>
              <Button type="submit" variant="danger" size="sm">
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
          <form onSubmit={handleRecordSpecimenStep} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="lab-label">Stage Progression</label>
                <select
                  value={specimenStage}
                  onChange={(e) => setSpecimenStage(e.target.value as SpecimenStatusStage)}
                  className="lab-select"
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
                <label className="lab-label">Cold-Chain Temperature (°C)</label>
                <input
                  type="number"
                  step="0.1"
                  value={tempCelsius}
                  onChange={(e) => setTempCelsius(parseFloat(e.target.value))}
                  className="lab-input"
                />
              </div>
            </div>

            <div>
              <label className="lab-label">
                Responsible Staff Member <span className="text-rose-600">*</span>
              </label>
              <input
                type="text"
                required
                value={staffName}
                onChange={(e) => setStaffName(e.target.value)}
                className="lab-input"
              />
            </div>

            <div>
              <label className="lab-label">Verification Notes / Quality Observations</label>
              <input
                type="text"
                value={eventNotes}
                onChange={(e) => setEventNotes(e.target.value)}
                placeholder="e.g. Volume checked, no clots, transferred to biochemistry analyzer."
                className="lab-input"
              />
            </div>

            <div className="flex justify-end gap-2.5 pt-3 border-t border-[#DFECEC]">
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => setSelectedSpecimen(null)}
                className="lab-btn-secondary"
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" className="lab-btn-primary">
                Record Event
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
