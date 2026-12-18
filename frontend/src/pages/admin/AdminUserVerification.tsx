import React, { useState, useEffect, useMemo } from 'react';
import { useLocation } from 'react-router-dom';
import { Button } from '../../components/common/Button';
import { SearchBar } from '../../components/common/SearchBar';
import {
  ShieldCheck,
  Check,
  Building2,
  Microscope,
  Eye,
  CheckCircle2,
  Clock,
  ExternalLink,
  Scale,
  Lock,
  FileCheck,
  HelpCircle,
  Stethoscope,
  Users,
  XCircle,
} from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import {
  mockProfessionalVerifications,
  mockPatientSupportCases,
} from '../../data/mockData';
import {
  ProfessionalVerificationQueueItem,
  PatientSupportCaseItem,
} from '../../types';
import { AdminGovernanceService } from '../../services/api';

const getInitials = (name: string): string => {
  const cleaned = name.replace(/^(Dr\.|Mr\.|Ms\.|Mrs\.)\s+/i, '').trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'PR';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
};

const getApplicantStyle = (type: string) => {
  const lower = type.toLowerCase();
  if (lower.includes('doctor')) {
    return {
      iconBg: 'bg-sky-100 text-sky-700 border-sky-200',
      badgeClass: 'bg-sky-50 text-sky-800 border-sky-200',
    };
  }
  if (lower.includes('lab')) {
    return {
      iconBg: 'bg-amber-100 text-amber-700 border-amber-200',
      badgeClass: 'bg-amber-50 text-amber-800 border-amber-200',
    };
  }
  return {
    iconBg: 'bg-violet-100 text-violet-700 border-violet-200',
    badgeClass: 'bg-violet-50 text-violet-800 border-violet-200',
  };
};

interface RingGaugeProps {
  percentage: number;
  strokeColor: string;
  trackColor: string;
}

const RingGauge: React.FC<RingGaugeProps> = ({ percentage, strokeColor, trackColor }) => {
  const clamped = Math.max(0, Math.min(100, Math.round(percentage)));
  const radius = 20;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="relative w-12 h-12 flex items-center justify-center flex-shrink-0">
      <svg className="w-12 h-12 -rotate-90" viewBox="0 0 48 48" aria-hidden="true">
        <circle cx="24" cy="24" r={radius} fill="none" stroke={trackColor} strokeWidth="5" />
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

const PAGE_COPY_BY_PATH: Record<string, { title: string; subtitle: string; badge: string }> = {
  '/admin/users': {
    title: 'User Management & Directory',
    subtitle: 'Review registered provider submissions, licensing records, and account support requests.',
    badge: 'User Directory',
  },
  '/admin/patients': {
    title: 'Patient Accounts & Support Disputes',
    subtitle: 'Manage identity verification requests and account recovery cases without viewing clinical records.',
    badge: 'Patient Support',
  },
  '/admin/doctors': {
    title: 'Doctor Accounts & Licensing',
    subtitle: 'Inspect clinician credentials, medical council registrations, and practice verification status.',
    badge: 'Doctor Directory',
  },
  '/admin/laboratories': {
    title: 'Laboratory Accounts & Accreditation',
    subtitle: 'Monitor diagnostic facility registrations, accreditation certificates, and verification status.',
    badge: 'Laboratory Directory',
  },
  '/admin/verifications': {
    title: 'Doctor Verification Queue',
    subtitle: 'Approve, restrict, or adjudicate appeals for pending physician registrations.',
    badge: 'Provider Verification',
  },
  '/admin/lab-verifications': {
    title: 'Laboratory Verification Queue',
    subtitle: 'Review diagnostic laboratory registrations, facility licenses, and compliance documents.',
    badge: 'Lab Verification',
  },
  '/admin/accounts': {
    title: 'Account Management & Appeals',
    subtitle: 'Track active, restricted, and under-appeal provider accounts across the AAROVYA network.',
    badge: 'Account Governance',
  },
};

export const AdminUserVerification: React.FC<{
  initialMode?: 'verification' | 'support';
  initialTypeFilter?: string;
}> = ({ initialMode = 'verification', initialTypeFilter = 'All' }) => {
  const { showToast } = useNotifications();
  const location = useLocation();

  const [workspaceMode, setWorkspaceMode] = useState<'verification' | 'support'>(initialMode);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [applicantTypeFilter, setApplicantTypeFilter] = useState<string>(initialTypeFilter);

  useEffect(() => {
    setWorkspaceMode(initialMode);
  }, [initialMode]);

  useEffect(() => {
    setApplicantTypeFilter(initialTypeFilter);
  }, [initialTypeFilter]);

  const [applicants, setApplicants] = useState<ProfessionalVerificationQueueItem[]>(
    mockProfessionalVerifications
  );
  const [inspectingApplicant, setInspectingApplicant] =
    useState<ProfessionalVerificationQueueItem | null>(null);
  const [rejectionNotes, setRejectionNotes] = useState('');
  const [restrictionInput, setRestrictionInput] = useState('');
  const [appealNotesInput, setAppealNotesInput] = useState('');
  const [isActionModalOpen, setIsActionModalOpen] = useState<
    'none' | 'restrict' | 'appeal' | 'reject'
  >('none');

  const [supportCases, setSupportCases] =
    useState<PatientSupportCaseItem[]>(mockPatientSupportCases);
  const [supportSearchTerm, setSupportSearchTerm] = useState('');
  const [supportTypeFilter, setSupportTypeFilter] = useState<string>('All');
  const [inspectingSupportCase, setInspectingSupportCase] =
    useState<PatientSupportCaseItem | null>(null);
  const [supportResolutionNotes, setSupportResolutionNotes] = useState('');

  const pageCopy = PAGE_COPY_BY_PATH[location.pathname] || {
    title: 'Provider Verification & Account Support',
    subtitle: 'Review medical and laboratory registrations, account appeals, and support cases.',
    badge: 'Administrator Governance',
  };

  const handleApprove = async (id: string, name: string) => {
    try {
      const updated = await AdminGovernanceService.updateProfessionalVerification(id, {
        status: 'Verified',
        reviewedBy: 'Administrator',
      });
      setApplicants((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (inspectingApplicant?.id === id) setInspectingApplicant(updated);
      showToast(`Approved credentials for ${name}`, 'success');
    } catch {
      showToast('Failed to approve verification.', 'error');
    }
  };

  const handleReject = async (id: string, name: string) => {
    if (!rejectionNotes.trim()) {
      showToast('Please enter rejection grounds for audit records.', 'error');
      return;
    }
    try {
      const updated = await AdminGovernanceService.updateProfessionalVerification(id, {
        status: 'Rejected',
        reviewedBy: 'Administrator',
      });
      setApplicants((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (inspectingApplicant?.id === id) setInspectingApplicant(updated);
      setIsActionModalOpen('none');
      setRejectionNotes('');
      showToast(`Rejected verification application for ${name}.`, 'info');
    } catch {
      showToast('Failed to reject verification.', 'error');
    }
  };

  const handleImposeRestriction = async (id: string, name: string) => {
    if (!restrictionInput.trim()) {
      showToast('Please state specific practice restriction parameters.', 'error');
      return;
    }
    try {
      const updated = await AdminGovernanceService.updateProfessionalVerification(id, {
        status: 'Restricted',
        restrictionReason: restrictionInput,
        reviewedBy: 'Administrator',
      });
      setApplicants((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (inspectingApplicant?.id === id) setInspectingApplicant(updated);
      setIsActionModalOpen('none');
      setRestrictionInput('');
      showToast(`Practice restriction applied for ${name}`, 'info');
    } catch {
      showToast('Failed to update restrictions.', 'error');
    }
  };

  const handleAdjudicateAppeal = async (id: string, approveAppeal: boolean) => {
    try {
      const updated = await AdminGovernanceService.adjudicateAppeal(
        id,
        approveAppeal,
        appealNotesInput || 'Appellate review completed by Platform Governance.'
      );
      setApplicants((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (inspectingApplicant?.id === id) setInspectingApplicant(updated);
      setIsActionModalOpen('none');
      setAppealNotesInput('');
      showToast(
        `Appeal ${approveAppeal ? 'approved (Verified)' : 'dismissed'}.`,
        'success'
      );
    } catch {
      showToast('Failed to adjudicate appeal.', 'error');
    }
  };

  const handleResolveSupportCase = async (id: string) => {
    try {
      const updated = await AdminGovernanceService.updatePatientSupportCase(id, {
        status: 'Resolved',
        resolutionNotes: supportResolutionNotes || 'Identity resolution recorded cleanly.',
      });
      setSupportCases((prev) => prev.map((c) => (c.id === id ? updated : c)));
      if (inspectingSupportCase?.id === id) setInspectingSupportCase(updated);
      showToast(`Support case marked resolved: ${updated.id}`, 'success');
      setInspectingSupportCase(null);
      setSupportResolutionNotes('');
    } catch {
      showToast('Failed to resolve support case.', 'error');
    }
  };

  const filteredApplicants = useMemo(
    () =>
      applicants.filter((item) => {
        const matchesSearch =
          item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
          item.institution.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesStatus = statusFilter === 'All' ? true : item.status === statusFilter;
        const matchesType =
          applicantTypeFilter === 'All' ? true : item.applicantType === applicantTypeFilter;
        return matchesSearch && matchesStatus && matchesType;
      }),
    [applicants, searchTerm, statusFilter, applicantTypeFilter]
  );

  const filteredSupportCases = useMemo(
    () =>
      supportCases.filter((item) => {
        const matchesSearch =
          item.title.toLowerCase().includes(supportSearchTerm.toLowerCase()) ||
          item.maskedPatientIdentifier.toLowerCase().includes(supportSearchTerm.toLowerCase()) ||
          item.description.toLowerCase().includes(supportSearchTerm.toLowerCase());
        const matchesType =
          supportTypeFilter === 'All' ? true : item.caseType === supportTypeFilter;
        return matchesSearch && matchesType;
      }),
    [supportCases, supportSearchTerm, supportTypeFilter]
  );

  const pendingVerificationCount = applicants.filter((a) => a.status === 'Pending').length;
  const verifiedCount = applicants.filter((a) => a.status === 'Verified').length;
  const restrictedCount = applicants.filter((a) => a.status === 'Restricted').length;
  const appealCount = applicants.filter((a) => a.status === 'Under Appeal').length;
  const verificationRatePct =
    applicants.length > 0 ? (verifiedCount / applicants.length) * 100 : 0;

  const openSupportCasesCount = supportCases.filter(
    (c) => c.status !== 'Resolved' && c.status !== 'Closed'
  ).length;
  const resolvedSupportCount = supportCases.length - openSupportCasesCount;
  const supportResolutionPct =
    supportCases.length > 0 ? (resolvedSupportCount / supportCases.length) * 100 : 0;

  return (
    <div className="space-y-5 w-full">
      {/* 1. Executive Header Card */}
      <section className="bg-surface rounded-2xl border-[1.5px] border-border border-l-4 border-l-primary px-5 py-4 shadow-xs">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-primary-50 text-primary text-xs font-semibold border border-primary/20">
              <ShieldCheck className="w-3.5 h-3.5" aria-hidden="true" />
              {pageCopy.badge}
            </span>
            <h1 className="type-main-title text-textPrimary">{pageCopy.title}</h1>
            <p className="text-sm text-textSecondary max-w-2xl">{pageCopy.subtitle}</p>
          </div>

          {/* Primary Workspace Switcher */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 rounded-2xl bg-inputSurface border-[1.5px] border-border flex-shrink-0">
            <button
              type="button"
              onClick={() => setWorkspaceMode('verification')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                workspaceMode === 'verification'
                  ? 'bg-[#6D28D9] text-white shadow-xs'
                  : 'text-textSecondary hover:text-textPrimary hover:bg-white'
              }`}
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Provider Verifications</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  workspaceMode === 'verification'
                    ? 'bg-white/20 text-white'
                    : 'bg-amber-100 text-amber-800'
                }`}
              >
                {pendingVerificationCount}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setWorkspaceMode('support')}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
                workspaceMode === 'support'
                  ? 'bg-[#6D28D9] text-white shadow-xs'
                  : 'text-textSecondary hover:text-textPrimary hover:bg-white'
              }`}
            >
              <HelpCircle className="w-4 h-4" aria-hidden="true" />
              <span>Patient Support</span>
              <span
                className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                  workspaceMode === 'support'
                    ? 'bg-white/20 text-white'
                    : 'bg-violet-100 text-violet-800'
                }`}
              >
                {openSupportCasesCount}
              </span>
            </button>
          </div>
        </div>
      </section>

      {/* ======================================================== */}
      {/* WORKSPACE 1: PROVIDER VERIFICATION HUB                   */}
      {/* ======================================================== */}
      {workspaceMode === 'verification' && (
        <div className="space-y-5">
          {/* Top Multi-Color KPI + Gauge Row */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#6D28D9] via-[#7C3AED] to-[#8B5CF6] shadow-card">
              <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-violet-100">Total Applicants</p>
                  <p className="text-3xl font-extrabold mt-1 tabular-nums">{applicants.length}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Users className="w-4 h-4 text-white" aria-hidden="true" />
                </div>
              </div>
              <p className="text-[11.5px] text-violet-100 mt-2">Registry submissions</p>
            </div>

            <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#EA580C] via-[#F97316] to-[#F59E0B] shadow-card">
              <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-amber-50">Pending Review</p>
                  <p className="text-3xl font-extrabold mt-1 tabular-nums">
                    {pendingVerificationCount}
                  </p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <Clock className="w-4 h-4 text-white" aria-hidden="true" />
                </div>
              </div>
              <p className="text-[11.5px] text-amber-50 mt-2">Requires credential audit</p>
            </div>

            <div className="relative overflow-hidden rounded-2xl p-4 text-white bg-gradient-to-br from-[#1D4ED8] via-[#2563EB] to-[#4F46E5] shadow-card">
              <div className="pointer-events-none absolute -right-4 -top-4 w-16 h-16 rounded-full bg-white/15" />
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-blue-100">Verified &amp; Active</p>
                  <p className="text-3xl font-extrabold mt-1 tabular-nums">{verifiedCount}</p>
                </div>
                <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center">
                  <CheckCircle2 className="w-4 h-4 text-white" aria-hidden="true" />
                </div>
              </div>
              <p className="text-[11.5px] text-blue-100 mt-2">Authorized providers</p>
            </div>

            <div className="rounded-2xl p-4 bg-surface border-[1.5px] border-border shadow-xs flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-textSecondary">Approval Rate</p>
                <p className="text-xl font-bold text-emerald-700 mt-1 tabular-nums">
                  {Math.round(verificationRatePct)}%
                </p>
                <p className="text-[11.5px] text-textMuted mt-0.5">
                  {verifiedCount} of {applicants.length} verified
                </p>
              </div>
              <RingGauge
                percentage={verificationRatePct}
                strokeColor="#16A34A"
                trackColor="#DCFCE7"
              />
            </div>

            <div className="rounded-2xl p-4 bg-surface border-[1.5px] border-border shadow-xs flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-semibold text-textSecondary">Restricted / Appeals</p>
                <p className="text-xl font-bold text-primary mt-1 tabular-nums">
                  {restrictedCount + appealCount}
                </p>
                <p className="text-[11.5px] text-textMuted mt-0.5">
                  {appealCount} under appeal
                </p>
              </div>
              <div className="w-11 h-11 rounded-xl bg-violet-50 border border-violet-200 flex items-center justify-center text-primary">
                <Scale className="w-5 h-5" aria-hidden="true" />
              </div>
            </div>
          </div>

          {/* Search and Filter Controls */}
          <div className="aarovya-card p-4 flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search clinician name, council ID, NABL license, or institution..."
              className="w-full lg:w-96"
            />

            <div className="flex items-center gap-2.5 flex-wrap">
              <select
                value={applicantTypeFilter}
                onChange={(e) => setApplicantTypeFilter(e.target.value)}
                aria-label="Filter by applicant type"
                className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl bg-inputSurface border-[1.5px] border-borderStrong/80 text-textPrimary focus:bg-white focus:border-primary focus:outline-none"
              >
                <option value="All">All Applicant Types</option>
                <option value="Doctor">Doctors &amp; Specialists</option>
                <option value="Laboratory">Pathology &amp; Molecular Labs</option>
                <option value="Hospital">Hospitals &amp; Centers</option>
              </select>

              <div className="flex items-center bg-inputSurface border-[1.5px] border-border p-1 rounded-xl overflow-x-auto">
                {(
                  ['All', 'Pending', 'Verified', 'Restricted', 'Under Appeal', 'Rejected'] as const
                ).map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setStatusFilter(tab)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition-all ${
                      statusFilter === tab
                        ? 'bg-[#6D28D9] text-white shadow-xs'
                        : 'text-textSecondary hover:text-textPrimary'
                    }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Verification Queue Table */}
          <div className="aarovya-card p-5 sm:p-6 space-y-4">
            <div className="flex items-center justify-between pb-3 border-b border-borderLight">
              <div>
                <h2 className="type-section-heading">Verification Directory</h2>
                <p className="type-card-desc">
                  Showing {filteredApplicants.length} of {applicants.length} submissions
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="bg-inputSurface text-textSecondary text-xs font-semibold border-y border-border">
                  <tr>
                    <th className="px-4 py-3">Applicant &amp; Role</th>
                    <th className="px-4 py-3">License &amp; Governing Council</th>
                    <th className="px-4 py-3">Institution &amp; Renewal</th>
                    <th className="px-4 py-3">Documents</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight">
                  {filteredApplicants.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="py-8 text-center text-sm text-textSecondary">
                        No verification records match your current search or filter criteria.
                      </td>
                    </tr>
                  ) : (
                    filteredApplicants.map((app) => {
                      const style = getApplicantStyle(app.applicantType);
                      return (
                        <tr
                          key={app.id}
                          className="hover:bg-primary-50/40 transition-colors"
                        >
                          <td className="px-4 py-3.5">
                            <div className="flex items-center gap-3">
                              <div
                                className={`w-9 h-9 rounded-xl border flex items-center justify-center font-bold flex-shrink-0 ${style.iconBg}`}
                              >
                                {app.applicantType === 'Doctor' ? (
                                  <Stethoscope className="w-4 h-4" />
                                ) : app.applicantType === 'Laboratory' ? (
                                  <Microscope className="w-4 h-4" />
                                ) : (
                                  <Building2 className="w-4 h-4" />
                                )}
                              </div>
                              <div>
                                <span className="font-semibold text-textPrimary block text-sm">
                                  {app.name}
                                </span>
                                <span className="text-xs text-textSecondary">
                                  {app.applicantType} · Submitted {app.submittedDate}
                                </span>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="font-mono text-xs font-bold text-textPrimary block">
                              {app.licenseNumber}
                            </span>
                            <span className="text-xs text-textSecondary">
                              {app.councilOrAccreditationBody}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="text-sm font-medium text-textPrimary block">
                              {app.institution}
                            </span>
                            <span className="text-xs text-textSecondary">
                              Renew Due: {app.renewalDueDate}
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-inputSurface text-textPrimary border border-border">
                              {app.documents.length} Files
                            </span>
                          </td>
                          <td className="px-4 py-3.5">
                            <span
                              className={`px-2.5 py-1 rounded-full text-xs font-semibold border ${
                                app.status === 'Verified'
                                  ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                                  : app.status === 'Restricted'
                                  ? 'bg-amber-50 text-amber-800 border-amber-200'
                                  : app.status === 'Under Appeal'
                                  ? 'bg-violet-50 text-violet-800 border-violet-200'
                                  : app.status === 'Rejected'
                                  ? 'bg-rose-50 text-rose-800 border-rose-200'
                                  : 'bg-sky-50 text-sky-800 border-sky-200'
                              }`}
                            >
                              {app.status}
                            </span>
                          </td>
                          <td className="px-4 py-3.5 text-right whitespace-nowrap">
                            <Button
                              variant="outline"
                              size="sm"
                              leftIcon={<Eye className="w-3.5 h-3.5 text-primary" />}
                              onClick={() => {
                                setInspectingApplicant(app);
                                setIsActionModalOpen('none');
                              }}
                            >
                              Review
                            </Button>
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* WORKSPACE 2: PATIENT SUPPORT & DISPUTES                  */}
      {/* ======================================================== */}
      {workspaceMode === 'support' && (
        <div className="space-y-5">
          {/* Top Summary Cards + Royal Violet Privacy Notice */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            <div className="lg:col-span-7 relative overflow-hidden rounded-2xl p-5 text-white bg-gradient-to-br from-[#4C1D95] via-[#6D28D9] to-[#7C3AED] shadow-card flex items-center gap-4">
              <div className="pointer-events-none absolute -right-6 -bottom-6 w-28 h-28 rounded-full bg-white/10" />
              <div className="w-11 h-11 rounded-2xl bg-white/20 border border-white/30 flex items-center justify-center flex-shrink-0">
                <Lock className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <div className="relative z-10 space-y-1">
                <h2 className="text-base font-bold text-white">
                  Clinical Privacy Isolation Active
                </h2>
                <p className="text-xs sm:text-sm text-violet-100 leading-relaxed">
                  Support administrators handle only identity verification and account recovery. Patient medical documents, lab findings, and consultations remain inaccessible.
                </p>
              </div>
            </div>

            <div className="lg:col-span-5 grid grid-cols-2 gap-4">
              <div className="rounded-2xl p-4 bg-gradient-to-br from-[#EA580C] to-[#F59E0B] text-white shadow-card flex flex-col justify-between">
                <p className="text-xs font-semibold text-amber-50">Open Disputes</p>
                <p className="text-3xl font-extrabold tabular-nums">{openSupportCasesCount}</p>
                <p className="text-[11.5px] text-amber-50">Awaiting adjudication</p>
              </div>

              <div className="rounded-2xl p-4 bg-surface border-[1.5px] border-border shadow-xs flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-semibold text-textSecondary">Resolved</p>
                  <p className="text-xl font-bold text-emerald-700 tabular-nums mt-0.5">
                    {resolvedSupportCount}/{supportCases.length}
                  </p>
                </div>
                <RingGauge
                  percentage={supportResolutionPct}
                  strokeColor="#16A34A"
                  trackColor="#DCFCE7"
                />
              </div>
            </div>
          </div>

          {/* Search & Filter */}
          <div className="aarovya-card p-4 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <SearchBar
              value={supportSearchTerm}
              onChange={setSupportSearchTerm}
              placeholder="Search case ID, masked identifier, or issue..."
              className="w-full sm:w-96"
            />
            <select
              value={supportTypeFilter}
              onChange={(e) => setSupportTypeFilter(e.target.value)}
              aria-label="Filter by support dispute type"
              className="min-h-[40px] px-3.5 py-2 text-xs font-semibold rounded-xl bg-inputSurface border-[1.5px] border-borderStrong/80 text-textPrimary focus:bg-white focus:border-primary focus:outline-none"
            >
              <option value="All">All Dispute Types</option>
              <option value="account_recovery">Account &amp; Authenticator Recovery</option>
              <option value="identity_conflict">Identity Verification Conflicts</option>
              <option value="delegated_access_dispute">Delegated Access / Guardian Disputes</option>
              <option value="complaint_history">Service Complaints</option>
            </select>
          </div>

          {/* Support Cases Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSupportCases.map((c) => (
              <div
                key={c.id}
                className="aarovya-card p-5 space-y-3.5 flex flex-col justify-between"
              >
                <div className="space-y-2.5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-mono font-bold text-primary">{c.id}</span>
                        <span
                          className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border ${
                            c.priority === 'critical'
                              ? 'bg-rose-50 text-rose-800 border-rose-200'
                              : c.priority === 'high'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-sky-50 text-sky-800 border-sky-200'
                          }`}
                        >
                          {c.priority.toUpperCase()}
                        </span>
                      </div>
                      <h3 className="text-base font-bold text-textPrimary mt-1">{c.title}</h3>
                    </div>

                    <span
                      className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full border flex-shrink-0 ${
                        c.status === 'Resolved'
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : c.status === 'Awaiting Dual Approval'
                          ? 'bg-violet-50 text-violet-800 border-violet-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}
                    >
                      {c.status}
                    </span>
                  </div>

                  <p className="text-sm text-textSecondary leading-relaxed">{c.description}</p>

                  <div className="bg-inputSurface p-3 rounded-xl border border-border text-xs space-y-1.5">
                    <div className="flex justify-between gap-2">
                      <span className="text-textSecondary">Masked Identity:</span>
                      <span className="font-mono font-bold text-textPrimary">
                        {c.maskedPatientIdentifier}
                      </span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-textSecondary">Registered Contact:</span>
                      <span className="font-mono text-textSecondary">{c.patientPhoneMasked}</span>
                    </div>
                    <div className="flex justify-between gap-2">
                      <span className="text-textSecondary">Clinical Access:</span>
                      <span className="font-semibold text-rose-700 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Restricted (Zero Clinical View)
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-borderLight flex items-center justify-between gap-2">
                  <span className="text-xs text-textSecondary">
                    Assigned: <strong className="text-textPrimary">{c.assignedTo}</strong>
                  </span>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<HelpCircle className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setInspectingSupportCase(c);
                      setSupportResolutionNotes('');
                    }}
                  >
                    Review Case
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* CREDENTIAL INSPECTION MODAL                              */}
      {/* ======================================================== */}
      {inspectingApplicant && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border-2 border-primary/40 max-w-2xl w-full p-6 sm:p-7 space-y-5 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-primary-50 border border-primary/20 text-primary font-bold text-sm flex items-center justify-center">
                  {getInitials(inspectingApplicant.name)}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary border border-primary/20">
                      {inspectingApplicant.applicantType} Verification
                    </span>
                    <span className="text-xs text-textSecondary font-mono">
                      {inspectingApplicant.id}
                    </span>
                  </div>
                  <h3 className="type-modal-heading mt-1">{inspectingApplicant.name}</h3>
                  <p className="text-xs text-textSecondary">{inspectingApplicant.institution}</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInspectingApplicant(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-inputSurface text-textSecondary hover:text-textPrimary border border-border flex items-center justify-center"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-inputSurface p-4 rounded-xl border border-border">
              <div>
                <span className="text-textSecondary font-medium">Registration / License ID:</span>
                <p className="font-mono font-bold text-textPrimary text-sm mt-0.5">
                  {inspectingApplicant.licenseNumber}
                </p>
              </div>
              <div>
                <span className="text-textSecondary font-medium">Governing Body:</span>
                <p className="font-semibold text-textPrimary mt-0.5">
                  {inspectingApplicant.councilOrAccreditationBody}
                </p>
              </div>
              <div>
                <span className="text-textSecondary font-medium">Renewal Due Date:</span>
                <p className="font-semibold text-textPrimary mt-0.5">
                  {inspectingApplicant.renewalDueDate}
                </p>
              </div>
              <div>
                <span className="text-textSecondary font-medium">Verification Status:</span>
                <p className="font-bold text-primary mt-0.5">{inspectingApplicant.status}</p>
              </div>
            </div>

            {inspectingApplicant.restrictionReason && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <span className="font-bold block">Practice Restriction:</span>
                <p className="mt-0.5">{inspectingApplicant.restrictionReason}</p>
              </div>
            )}

            {inspectingApplicant.appealNotes && (
              <div className="p-3.5 rounded-xl bg-violet-50 border border-violet-200 text-violet-900 text-xs">
                <span className="font-bold block">Appeal Notes:</span>
                <p className="mt-0.5">{inspectingApplicant.appealNotes}</p>
              </div>
            )}

            <div className="space-y-2">
              <h4 className="text-xs font-bold uppercase tracking-wider text-textSecondary">
                Submitted Evidence ({inspectingApplicant.documents.length})
              </h4>
              <div className="space-y-2">
                {inspectingApplicant.documents.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-border flex items-center justify-between text-xs bg-surface"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileCheck className="w-4 h-4 text-primary" />
                      <div>
                        <span className="font-semibold text-textPrimary block">{doc.name}</span>
                        <span className="text-[11px] text-textSecondary">{doc.type}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                          doc.verified
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border border-amber-200'
                        }`}
                      >
                        {doc.verified ? 'Verified File' : 'Pending Check'}
                      </span>
                      <button
                        type="button"
                        onClick={() => showToast(`Opening file preview: ${doc.name}`, 'info')}
                        className="text-primary font-semibold hover:underline flex items-center gap-1 text-xs"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {isActionModalOpen === 'reject' && (
              <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 space-y-2.5 text-xs">
                <label className="font-bold text-rose-900 block">Rejection Grounds:</label>
                <textarea
                  value={rejectionNotes}
                  onChange={(e) => setRejectionNotes(e.target.value)}
                  rows={2}
                  placeholder="Enter reason for rejection..."
                  className="w-full p-3 rounded-xl border border-rose-300 bg-white text-sm text-textPrimary"
                />
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleReject(inspectingApplicant.id, inspectingApplicant.name)}
                >
                  Confirm Rejection
                </Button>
              </div>
            )}

            {isActionModalOpen === 'restrict' && (
              <div className="p-4 rounded-xl bg-amber-50 border border-amber-200 space-y-2.5 text-xs">
                <label className="font-bold text-amber-900 block">Restriction Parameters:</label>
                <textarea
                  value={restrictionInput}
                  onChange={(e) => setRestrictionInput(e.target.value)}
                  rows={2}
                  placeholder="Describe temporary practice restriction..."
                  className="w-full p-3 rounded-xl border border-amber-300 bg-white text-sm text-textPrimary"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() =>
                    handleImposeRestriction(inspectingApplicant.id, inspectingApplicant.name)
                  }
                >
                  Apply Restriction
                </Button>
              </div>
            )}

            {isActionModalOpen === 'appeal' && (
              <div className="p-4 rounded-xl bg-violet-50 border border-violet-200 space-y-2.5 text-xs">
                <label className="font-bold text-violet-900 block">
                  Appellate Adjudication Notes:
                </label>
                <textarea
                  value={appealNotesInput}
                  onChange={(e) => setAppealNotesInput(e.target.value)}
                  rows={2}
                  placeholder="Record findings from appeal review..."
                  className="w-full p-3 rounded-xl border border-violet-300 bg-white text-sm text-textPrimary"
                />
                <div className="flex gap-2">
                  <Button
                    variant="danger"
                    size="sm"
                    onClick={() => handleAdjudicateAppeal(inspectingApplicant.id, false)}
                  >
                    Dismiss Appeal
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    onClick={() => handleAdjudicateAppeal(inspectingApplicant.id, true)}
                  >
                    Approve Appeal
                  </Button>
                </div>
              </div>
            )}

            <div className="flex items-center justify-between gap-2.5 pt-4 border-t border-borderLight flex-wrap">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInspectingApplicant(null)}
              >
                Close
              </Button>

              <div className="flex items-center gap-2 flex-wrap">
                {inspectingApplicant.status === 'Pending' && (
                  <>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() =>
                        setIsActionModalOpen(
                          isActionModalOpen === 'restrict' ? 'none' : 'restrict'
                        )
                      }
                    >
                      Restrict
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-danger border-rose-200 hover:bg-rose-50"
                      onClick={() =>
                        setIsActionModalOpen(isActionModalOpen === 'reject' ? 'none' : 'reject')
                      }
                    >
                      Reject
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      leftIcon={<Check className="w-4 h-4" />}
                      onClick={() =>
                        handleApprove(inspectingApplicant.id, inspectingApplicant.name)
                      }
                    >
                      Approve Credentials
                    </Button>
                  </>
                )}

                {inspectingApplicant.status === 'Under Appeal' && (
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<Scale className="w-4 h-4" />}
                    onClick={() =>
                      setIsActionModalOpen(isActionModalOpen === 'appeal' ? 'none' : 'appeal')
                    }
                  >
                    Adjudicate Appeal
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* SUPPORT CASE RESOLUTION MODAL                            */}
      {/* ======================================================== */}
      {inspectingSupportCase && (
        <div className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-surface rounded-2xl border-2 border-primary/40 max-w-lg w-full p-6 sm:p-7 space-y-5 shadow-2xl">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div>
                <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-primary-50 text-primary border border-primary/20">
                  {inspectingSupportCase.caseType.replace(/_/g, ' ').toUpperCase()}
                </span>
                <h3 className="type-modal-heading mt-1.5">{inspectingSupportCase.title}</h3>
                <p className="text-xs text-textSecondary font-mono mt-0.5">
                  Masked ID: {inspectingSupportCase.maskedPatientIdentifier}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectingSupportCase(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full bg-inputSurface text-textSecondary hover:text-textPrimary border border-border flex items-center justify-center"
              >
                <XCircle className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3.5 rounded-xl bg-inputSurface border border-border text-xs space-y-2">
              <span className="font-bold text-textPrimary block">Dispute Summary:</span>
              <p className="text-textSecondary leading-relaxed">
                {inspectingSupportCase.description}
              </p>
              <div className="pt-2 border-t border-border flex justify-between text-textMuted">
                <span>Opened: {inspectingSupportCase.openedDate}</span>
                <span>Assigned: {inspectingSupportCase.assignedTo}</span>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="type-form-label block">Resolution Notes</label>
              <textarea
                value={supportResolutionNotes}
                onChange={(e) => setSupportResolutionNotes(e.target.value)}
                rows={3}
                placeholder="Enter identity verification and resolution notes..."
                className="w-full p-3 rounded-xl border-[1.5px] border-borderStrong/80 bg-inputSurface focus:bg-white text-sm text-textPrimary"
              />
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-borderLight">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInspectingSupportCase(null)}
              >
                Cancel
              </Button>
              <Button
                variant="primary"
                size="sm"
                leftIcon={<CheckCircle2 className="w-3.5 h-3.5" />}
                onClick={() => handleResolveSupportCase(inspectingSupportCase.id)}
              >
                Mark Case Resolved
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
