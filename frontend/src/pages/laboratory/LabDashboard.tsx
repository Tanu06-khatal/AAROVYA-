import React, { useState, useEffect } from 'react';
import { StatCard } from '../../components/common/StatCard';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import {
  Microscope,
  UploadCloud,
  Clock,
  CheckCircle2,
  FileText,
  Activity,
  AlertTriangle,
  AlertCircle,
  ShieldCheck,
  Building,
  PhoneCall,
  UserCheck,
  Calendar,
  Layers,
  ArrowRight,
  Settings,
  XCircle,
  Send,
} from 'lucide-react';
import { useNavigate, Link } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { LabService } from '../../services/api';
import { BrandLogo } from '../../components/common/BrandLogo';
import {
  LabOrganizationProfile,
  LabBookingItem,
  CriticalEscalationTask,
  LabServiceIssue,
  LabEvidenceDocument,
} from '../../types';
import {
  mockLabOrganizationProfile,
  mockLabBookingItems,
  mockCriticalEscalationTasks,
  mockLabServiceIssues,
  mockLabEvidenceDocuments,
} from '../../data/mockData';

export const LabDashboard: React.FC = () => {
  const navigate = useNavigate();
  const { showToast } = useNotifications();

  const [profile, setProfile] = useState<LabOrganizationProfile>(mockLabOrganizationProfile);
  const [bookings, setBookings] = useState<LabBookingItem[]>(mockLabBookingItems);
  const [criticalTasks, setCriticalTasks] = useState<CriticalEscalationTask[]>(mockCriticalEscalationTasks);
  const [serviceIssues, setServiceIssues] = useState<LabServiceIssue[]>(mockLabServiceIssues);
  const [evidenceDocs, setEvidenceDocs] = useState<LabEvidenceDocument[]>(mockLabEvidenceDocuments);

  // Modals
  const [orgModalOpen, setOrgModalOpen] = useState(false);
  const [criticalModalTask, setCriticalModalTask] = useState<CriticalEscalationTask | null>(null);
  const [clinicianName, setClinicianName] = useState('');
  const [clinicianPhone, setClinicianPhone] = useState('');
  const [readBackNotes, setReadBackNotes] = useState('');
  const [qualifiedStaffName, setQualifiedStaffName] = useState('Dr. Sudhir V. Deshmukh (Consultant Pathologist)');

  useEffect(() => {
    LabService.getOrganizationProfile().then(setProfile);
    LabService.getBookings().then(setBookings);
    LabService.getCriticalEscalationTasks().then(setCriticalTasks);
    LabService.getServiceIssues().then(setServiceIssues);
  }, []);

  const handleOpenAcknowledgeCritical = (task: CriticalEscalationTask) => {
    setCriticalModalTask(task);
    setClinicianName(task.referringDoctor);
    setClinicianPhone(task.referringDoctorPhone);
    setReadBackNotes('');
  };

  const handleConfirmCriticalAcknowledgment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!criticalModalTask || !clinicianName || !clinicianPhone) return;

    try {
      const updated = await LabService.acknowledgeCriticalResult(
        criticalModalTask.id,
        clinicianName,
        clinicianPhone,
        readBackNotes || 'Immediate verbal confirmation received from treating clinician with value read-back.',
        qualifiedStaffName
      );
      setCriticalTasks(criticalTasks.map((t) => (t.id === updated.id ? updated : t)));
      setCriticalModalTask(null);
      showToast('Critical Panic Value escalated and verified with attending clinician!', 'success');
    } catch {
      showToast('Failed to acknowledge critical result', 'error');
    }
  };

  const pendingPanicCount = criticalTasks.filter((t) => t.escalationStatus === 'escalated_pending_human_call').length;

  return (
    <div className="space-y-6">
      {/* 1. Laboratory Overview Banner with NABL Accreditation Badge */}
      <div className="bg-gradient-to-r from-banner-from to-banner-to rounded-3xl p-6 sm:p-8 text-white shadow-elevated relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="flex flex-wrap items-center gap-2 mb-3">
              {profile.verificationStatus === 'verified' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-500/20 text-emerald-200 text-xs font-semibold backdrop-blur-xs border border-emerald-400/30">
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-300" />
                  <span>NABL & ICMR Accredited Central Lab • Verified Node</span>
                </span>
              ) : profile.verificationStatus === 'under_review' ? (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-amber-500/20 text-amber-200 text-xs font-semibold backdrop-blur-xs border border-amber-400/30">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-300" />
                  <span>Accreditation Documents Under Review</span>
                </span>
              ) : (
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-rose-500/20 text-rose-200 text-xs font-semibold backdrop-blur-xs border border-rose-400/30">
                  <XCircle className="w-3.5 h-3.5 text-rose-300" />
                  <span>Unverified Laboratory • Processing Restricted</span>
                </span>
              )}

              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/10 text-amber-100 text-[11px] font-medium">
                <Microscope className="w-3 h-3 text-amber-300" />
                <span>{profile.activeAnalyzersCount} Analyzers Online</span>
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
              {profile.organizationName}
            </h1>
            <p className="text-xs sm:text-sm text-amber-100 mt-1 max-w-xl">
              NABL ID: <strong>{profile.nablAccreditationNumber}</strong> • {profile.nablScopeValidity}
            </p>
            <p className="text-[11px] text-amber-200/80 mt-0.5">
              Laboratory Director: {profile.chiefPathologistName} ({profile.chiefPathologistRegNo}) • {profile.location.city}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Button
              variant="outline"
              size="sm"
              leftIcon={<Building className="w-4 h-4" />}
              onClick={() => setOrgModalOpen(true)}
              className="bg-white/10 hover:bg-white/20 text-white border-white/30 backdrop-blur"
            >
              Accreditation & Scope
            </Button>
            <Button
              variant="primary"
              size="sm"
              leftIcon={<UploadCloud className="w-4 h-4" />}
              onClick={() => navigate('/laboratory/upload-report')}
              className="bg-white text-navy hover:bg-amber-50 font-bold border-0"
            >
              Validate & Publish Report
            </Button>
          </div>
        </div>

        {/* Decorative Brand Logo Mark in Header */}
        <div className="absolute right-4 bottom-2 opacity-15 pointer-events-none hidden md:block">
          <BrandLogo size="lg" linkTo="" />
        </div>
      </div>

      {/* 2. Key Diagnostic Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <StatCard
          title="Active Requisitions"
          value={bookings.length}
          subtitle="Inbound test bookings"
          icon={<Microscope className="w-5 h-5 text-primary" />}
          variant="primary"
          onClick={() => navigate('/laboratory/test-requests')}
        />
        <StatCard
          title="Specimen Accessions"
          value={bookings.filter((b) => b.bookingStatus === 'processing').length}
          subtitle="Analyzers currently running"
          icon={<Activity className="w-5 h-5 text-sky-600" />}
          variant="default"
          onClick={() => navigate('/laboratory/test-requests')}
        />
        <StatCard
          title="Critical Panic Alerts"
          value={pendingPanicCount}
          subtitle={pendingPanicCount > 0 ? 'Requires clinician phone read-back' : 'Zero unacknowledged panic values'}
          icon={<AlertCircle className="w-5 h-5 text-rose-600" />}
          variant={pendingPanicCount > 0 ? 'warning' : 'success'}
          onClick={() => navigate('/laboratory/upload-report')}
        />
        <StatCard
          title="Reports Published"
          value={12}
          subtitle="Synced to patient lockers"
          icon={<CheckCircle2 className="w-5 h-5 text-emerald-600" />}
          variant="success"
          onClick={() => navigate('/laboratory/upload-report')}
        />
      </div>

      {/* 3. CRITICAL PANIC VALUE ESCALATION CALLOUT (Module 7) */}
      {pendingPanicCount > 0 && (
        <div className="p-5 rounded-3xl bg-rose-50 border-2 border-rose-300 shadow-md space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-rose-600 text-white flex items-center justify-center flex-shrink-0 animate-pulse">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-extrabold text-navy text-sm sm:text-base flex items-center gap-2">
                  <span>Urgent: Clinical Critical Value Escalation Required</span>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-600 text-white">
                    {pendingPanicCount} Pending Phone Call
                  </span>
                </h4>
                <p className="text-xs text-rose-800 mt-0.5">
                  High-risk panic value detected. NABL regulations require qualified human notification to attending clinician with verbal read-back confirmation.
                </p>
              </div>
            </div>

            <Button
              variant="primary"
              size="sm"
              leftIcon={<PhoneCall className="w-4 h-4" />}
              onClick={() => handleOpenAcknowledgeCritical(criticalTasks[0])}
              className="bg-rose-600 hover:bg-rose-700 text-white border-0 self-start sm:self-auto"
            >
              Document Phone Read-Back
            </Button>
          </div>

          <div className="p-3 bg-white rounded-2xl border border-rose-200 text-xs text-navy flex flex-col sm:flex-row sm:items-center justify-between gap-2">
            <div>
              <strong>Patient:</strong> {criticalTasks[0].patientName} • <strong>Test:</strong> {criticalTasks[0].testName} •{' '}
              <strong className="text-rose-700">Panic Value: {criticalTasks[0].observedValue}</strong>
            </div>
            <div className="text-[11px] text-textSecondary font-mono">
              Attending Clinician: {criticalTasks[0].referringDoctor} ({criticalTasks[0].referringDoctorPhone})
            </div>
          </div>
        </div>
      )}

      {/* 4. Main Two Columns: Active Booking Queue & Specimen/Operations Overview */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Active Diagnostic Booking & Requisition Queue */}
        <div className="lg:col-span-8 bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <div>
              <h3 className="font-extrabold text-navy text-base">Inbound Diagnostic Requisition Queue</h3>
              <p className="text-xs text-textSecondary mt-0.5">
                Privacy-preserving accessioning queue with minimum-necessary patient identity
              </p>
            </div>
            <Link
              to="/laboratory/test-requests"
              className="text-xs font-bold text-primary hover:underline flex items-center gap-1"
            >
              View Full Queue <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="space-y-3">
            {bookings.map((bk) => (
              <div
                key={bk.id}
                className="p-4 rounded-2xl border border-borderLight hover:border-primary transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-slate-50/40"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className="font-bold text-navy text-sm sm:text-base">{bk.patientName}</h4>
                    <span className="text-[10px] font-mono text-textSecondary bg-white px-2 py-0.5 rounded border border-borderLight">
                      {bk.patientAbhaMasked}
                    </span>
                    <span className="text-[10px] font-semibold text-textSecondary">
                      {bk.age} Yrs • {bk.gender}
                    </span>
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        bk.bookingType === 'in_lab'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-purple-100 text-purple-800'
                      }`}
                    >
                      {bk.bookingType === 'in_lab' ? 'In-Lab Walk-in' : 'Home Collection'}
                    </span>
                  </div>

                  <p className="text-xs font-semibold text-primary">{bk.testNames.join(', ')}</p>
                  <p className="text-[11px] text-textSecondary">
                    Ref: <strong>{bk.referringDoctor}</strong> • Scheduled: <strong>{bk.scheduledDate} ({bk.timeSlot})</strong>
                  </p>
                </div>

                <div className="flex items-center gap-2.5 self-end sm:self-center">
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
                    {bk.bookingStatus.toUpperCase()}
                  </Badge>

                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => navigate('/laboratory/upload-report')}
                    className="text-xs"
                  >
                    Enter Results
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right Column: Specimen Stages & Service Operations */}
        <div className="lg:col-span-4 space-y-6">
          {/* Specimen Lifecycle Stages Overview (Module 4) */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="flex items-center justify-between pb-2 border-b border-borderLight">
              <h3 className="font-extrabold text-navy text-sm">Specimen Status Flow</h3>
              <Activity className="w-4 h-4 text-primary" />
            </div>

            <div className="space-y-2.5 text-xs">
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-semibold text-navy">1. Phlebotomy Collection</span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Active</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-semibold text-navy">2. Barcode Labeling</span>
                <span className="font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded">Verified</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-semibold text-navy">3. Cold-Chain Transport (2-8°C)</span>
                <span className="font-bold text-sky-700 bg-sky-50 px-2 py-0.5 rounded">Compliant</span>
              </div>
              <div className="flex items-center justify-between p-2.5 bg-slate-50 rounded-xl border border-slate-200">
                <span className="font-semibold text-navy">4. Accession & Quality Check</span>
                <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded">0 Rejections</span>
              </div>
            </div>

            <Link to="/laboratory/test-requests" className="block pt-1">
              <Button variant="outline" size="sm" fullWidth leftIcon={<Layers className="w-4 h-4" />}>
                Specimen Tracking Console
              </Button>
            </Link>
          </div>

          {/* Service Issues & Equipment Operations (Module 8) */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-3 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-borderLight">
              <h3 className="font-extrabold text-navy text-sm">Active Service Issues</h3>
              <AlertCircle className="w-4 h-4 text-amber-500" />
            </div>

            <div className="space-y-2.5">
              {serviceIssues.map((issue) => (
                <div key={issue.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-navy">{issue.issueType}</span>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-amber-100 text-amber-800">
                      {issue.severity.toUpperCase()}
                    </span>
                  </div>
                  <p className="text-textSecondary text-[11px]">{issue.description}</p>
                  <span className="text-[10px] text-textSecondary block">Dept: {issue.affectedDepartment}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Organization Verification & Service Scope Modal (Module 1) */}
      <Modal
        isOpen={orgModalOpen}
        onClose={() => setOrgModalOpen(false)}
        title="Laboratory Organization Verification & Service Scope"
        description="NABL ISO 15189 accreditation credentials and statutory authority documents"
      >
        <div className="space-y-4 text-xs">
          <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="font-bold text-navy text-sm">{profile.organizationName}</span>
              <Badge variant="verified">NABL Accredited</Badge>
            </div>
            <p className="text-textSecondary">
              Accreditation Certificate: <strong>{profile.nablAccreditationNumber}</strong>
            </p>
            <p className="text-textSecondary">
              Validity: <strong>{profile.nablScopeValidity}</strong>
            </p>
            <p className="text-textSecondary">
              Facility Address: {profile.location.address}, {profile.location.city} - {profile.location.pinCode}
            </p>
          </div>

          <div>
            <h5 className="font-bold text-navy mb-1.5 uppercase tracking-wider text-[11px]">Approved Service Scope</h5>
            <div className="flex flex-wrap gap-1.5">
              {profile.approvedServiceScope.map((scope, idx) => (
                <span key={idx} className="px-2.5 py-1 rounded-lg bg-sky-50 text-sky-800 border border-sky-200 text-[11px] font-semibold">
                  {scope}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h5 className="font-bold text-navy mb-1.5 uppercase tracking-wider text-[11px]">Submitted Statutory Evidence Documents</h5>
            <div className="space-y-2">
              {evidenceDocs.map((doc) => (
                <div key={doc.id} className="p-2.5 bg-white rounded-xl border border-slate-200 flex items-center justify-between text-[11px]">
                  <div>
                    <span className="font-bold text-navy block">{doc.name}</span>
                    <span className="text-textSecondary text-[10px]">{doc.documentType} • Uploaded {doc.uploadedAt}</span>
                  </div>
                  <Badge variant="verified" size="sm">Valid</Badge>
                </div>
              ))}
            </div>
          </div>

          <div className="flex justify-end pt-2 border-t border-borderLight">
            <Button variant="outline" size="sm" onClick={() => setOrgModalOpen(false)}>
              Close Verification Profile
            </Button>
          </div>
        </div>
      </Modal>

      {/* Critical Panic Value Human Acknowledgment Modal (Module 7) */}
      <Modal
        isOpen={!!criticalModalTask}
        onClose={() => setCriticalModalTask(null)}
        title="Document Critical Result Phone Read-Back"
        description="Mandatory qualified human clinician notification under NABL accreditation rules"
      >
        {criticalModalTask && (
          <form onSubmit={handleConfirmCriticalAcknowledgment} className="space-y-4 text-xs">
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
              <span className="font-bold text-rose-900 block">Identified Panic Parameter</span>
              <p className="text-rose-800 font-extrabold text-sm">{criticalModalTask.observedValue}</p>
              <p className="text-[11px] text-rose-700">Patient: {criticalModalTask.patientName} • Normal Ref: {criticalModalTask.referenceInterval}</p>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="font-bold text-navy block mb-1">Attending Clinician Contacted</label>
                <input
                  type="text"
                  required
                  value={clinicianName}
                  onChange={(e) => setClinicianName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
                />
              </div>

              <div>
                <label className="font-bold text-navy block mb-1">Phone Number Dialed</label>
                <input
                  type="tel"
                  required
                  value={clinicianPhone}
                  onChange={(e) => setClinicianPhone(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
                />
              </div>
            </div>

            <div>
              <label className="font-bold text-navy block mb-1">Qualified Lab Personnel Performing Call</label>
              <input
                type="text"
                required
                value={qualifiedStaffName}
                onChange={(e) => setQualifiedStaffName(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold"
              />
            </div>

            <div>
              <label className="font-bold text-navy block mb-1">Verbal Read-Back Confirmation Notes</label>
              <textarea
                rows={2}
                value={readBackNotes}
                onChange={(e) => setReadBackNotes(e.target.value)}
                placeholder="Spoke with Dr. Priya Sharma at 10:45 AM. Confirmed acute Troponin I reading of 148.5 pg/mL. Clinician ordered STAT repeat in 3 hours."
                className="w-full px-3 py-2 bg-slate-50 border border-borderLight rounded-xl text-navy font-medium"
              />
            </div>

            <div className="flex justify-end gap-2 pt-2 border-t border-borderLight">
              <Button type="button" variant="ghost" size="sm" onClick={() => setCriticalModalTask(null)}>
                Cancel
              </Button>
              <Button type="submit" variant="primary" size="sm" className="bg-rose-600 hover:bg-rose-700 text-white">
                Confirm Human Read-Back Verification
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
