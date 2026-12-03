import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SearchBar } from '../../components/common/SearchBar';
import {
  ShieldCheck,
  Check,
  X,
  FileText,
  User,
  Building2,
  Microscope,
  Eye,
  CheckCircle2,
  Clock,
  XCircle,
  Download,
  ExternalLink,
  ShieldAlert,
  AlertTriangle,
  Scale,
  Lock,
  UserCheck,
  FileCheck,
  RefreshCw,
  HelpCircle,
  Stethoscope,
  Key,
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

export const AdminUserVerification: React.FC = () => {
  const { showToast } = useNotifications();

  // Primary Workspace Mode: Professional Verification vs Patient Support
  const [workspaceMode, setWorkspaceMode] = useState<'verification' | 'support'>('verification');

  // Module 3 State: Professional Verification
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [applicantTypeFilter, setApplicantTypeFilter] = useState<string>('All');
  const [applicants, setApplicants] = useState<ProfessionalVerificationQueueItem[]>(mockProfessionalVerifications);
  const [inspectingApplicant, setInspectingApplicant] = useState<ProfessionalVerificationQueueItem | null>(null);
  const [rejectionNotes, setRejectionNotes] = useState('');
  const [restrictionInput, setRestrictionInput] = useState('');
  const [appealNotesInput, setAppealNotesInput] = useState('');
  const [isActionModalOpen, setIsActionModalOpen] = useState<'none' | 'restrict' | 'appeal' | 'reject'>('none');

  // Module 4 State: Patient Support & Identity Disputes
  const [supportCases, setSupportCases] = useState<PatientSupportCaseItem[]>(mockPatientSupportCases);
  const [supportSearchTerm, setSupportSearchTerm] = useState('');
  const [supportTypeFilter, setSupportTypeFilter] = useState<string>('All');
  const [inspectingSupportCase, setInspectingSupportCase] = useState<PatientSupportCaseItem | null>(null);
  const [supportResolutionNotes, setSupportResolutionNotes] = useState('');

  // Module 3 Handlers
  const handleApprove = async (id: string, name: string) => {
    try {
      const updated = await AdminGovernanceService.updateProfessionalVerification(id, {
        status: 'Verified',
        reviewedBy: 'Dr. Rajesh Varma (Clearance Level 5)',
      });
      setApplicants((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (inspectingApplicant?.id === id) setInspectingApplicant(updated);
      showToast(`Approved medical credentials & granted digital healthcare keys for ${name}`, 'success');
    } catch {
      showToast('Failed to approve verification.', 'error');
    }
  };

  const handleReject = async (id: string, name: string) => {
    if (!rejectionNotes.trim()) {
      showToast('Mandatory rejection grounds required for council audit records.', 'error');
      return;
    }
    try {
      const updated = await AdminGovernanceService.updateProfessionalVerification(id, {
        status: 'Rejected',
        reviewedBy: 'Dr. Rajesh Varma (Clearance Level 5)',
      });
      setApplicants((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (inspectingApplicant?.id === id) setInspectingApplicant(updated);
      setIsActionModalOpen('none');
      setRejectionNotes('');
      showToast(`Rejected verification application for ${name}. Regulatory notice dispatched.`, 'info');
    } catch {
      showToast('Failed to reject verification.', 'error');
    }
  };

  const handleImposeRestriction = async (id: string, name: string) => {
    if (!restrictionInput.trim()) {
      showToast('Please state specific clinical restriction parameters.', 'error');
      return;
    }
    try {
      const updated = await AdminGovernanceService.updateProfessionalVerification(id, {
        status: 'Restricted',
        restrictionReason: restrictionInput,
        reviewedBy: 'Dr. Rajesh Varma (Clearance Level 5)',
      });
      setApplicants((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (inspectingApplicant?.id === id) setInspectingApplicant(updated);
      setIsActionModalOpen('none');
      setRestrictionInput('');
      showToast(`Restricted scope of practice enforced for ${name}`, 'info');
    } catch {
      showToast('Failed to update restrictions.', 'error');
    }
  };

  const handleAdjudicateAppeal = async (id: string, approveAppeal: boolean) => {
    try {
      const updated = await AdminGovernanceService.adjudicateAppeal(
        id,
        approveAppeal,
        appealNotesInput || 'Appellate review conducted by National Health Governance Board.'
      );
      setApplicants((prev) => prev.map((a) => (a.id === id ? updated : a)));
      if (inspectingApplicant?.id === id) setInspectingApplicant(updated);
      setIsActionModalOpen('none');
      setAppealNotesInput('');
      showToast(`Appeal adjudication completed: ${approveAppeal ? 'Appeal Upheld (Verified)' : 'Appeal Dismissed'}`, 'success');
    } catch {
      showToast('Failed to adjudicate appeal.', 'error');
    }
  };

  // Module 4 Handlers: Patient Support
  const handleResolveSupportCase = async (id: string) => {
    try {
      const updated = await AdminGovernanceService.updatePatientSupportCase(id, {
        status: 'Resolved',
        resolutionNotes: supportResolutionNotes || 'Identity resolution executed under sovereign DPDP guidelines.',
      });
      setSupportCases((prev) => prev.map((c) => (c.id === id ? updated : c)));
      if (inspectingSupportCase?.id === id) setInspectingSupportCase(updated);
      showToast(`Patient support dispute marked resolved: ${updated.id}`, 'success');
      setInspectingSupportCase(null);
      setSupportResolutionNotes('');
    } catch {
      showToast('Failed to resolve support case.', 'error');
    }
  };

  // Filtered lists
  const filteredApplicants = applicants.filter((item) => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.institution.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'All' ? true : item.status === statusFilter;
    const matchesType = applicantTypeFilter === 'All' ? true : item.applicantType === applicantTypeFilter;
    return matchesSearch && matchesStatus && matchesType;
  });

  const filteredSupportCases = supportCases.filter((item) => {
    const matchesSearch =
      item.title.toLowerCase().includes(supportSearchTerm.toLowerCase()) ||
      item.maskedPatientIdentifier.toLowerCase().includes(supportSearchTerm.toLowerCase()) ||
      item.description.toLowerCase().includes(supportSearchTerm.toLowerCase());
    const matchesType = supportTypeFilter === 'All' ? true : item.caseType === supportTypeFilter;
    return matchesSearch && matchesType;
  });

  const pendingVerificationCount = applicants.filter((a) => a.status === 'Pending').length;
  const verifiedCount = applicants.filter((a) => a.status === 'Verified').length;
  const restrictedCount = applicants.filter((a) => a.status === 'Restricted').length;
  const appealCount = applicants.filter((a) => a.status === 'Under Appeal').length;
  const openSupportCasesCount = supportCases.filter((c) => c.status !== 'Resolved' && c.status !== 'Closed').length;

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Institutional Verification & Patient Support"
        subtitle="National registry licensing, NABL diagnostic accreditations, practitioner appeals, and zero-clinical-access support resolution"
        badge={
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
            Clearance Level 5 Active
          </span>
        }
      />

      {/* Primary Workspace Mode Selector */}
      <div className="flex items-center gap-2 p-1.5 rounded-2xl bg-slate-100 border border-slate-200 w-fit">
        <button
          onClick={() => setWorkspaceMode('verification')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${workspaceMode === 'verification'
              ? 'bg-navy text-white shadow-sm'
              : 'text-slate-600 hover:text-navy'
            }`}
        >
          <ShieldCheck className="w-4 h-4" />
          <span>Professional Verification Hub (Module 3)</span>
          <span className="px-2 py-0.2 rounded-full text-[10px] bg-white/20 text-white font-black">
            {pendingVerificationCount} Pending
          </span>
        </button>

        <button
          onClick={() => setWorkspaceMode('support')}
          className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${workspaceMode === 'support'
              ? 'bg-navy text-white shadow-sm'
              : 'text-slate-600 hover:text-navy'
            }`}
        >
          <HelpCircle className="w-4 h-4" />
          <span>Patient Support & Identity Disputes (Module 4)</span>
          <span className="px-2 py-0.2 rounded-full text-[10px] bg-amber-500/20 text-amber-800 font-black">
            {openSupportCasesCount} Open Cases
          </span>
        </button>
      </div>

      {/* ======================================================== */}
      {/* WORKSPACE 1: MODULE 3 — PROFESSIONAL VERIFICATION HUB    */}
      {/* ======================================================== */}
      {workspaceMode === 'verification' && (
        <div className="space-y-6">
          {/* Top Status Metric Cards */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className="p-4 rounded-2xl bg-white border border-borderLight shadow-sm space-y-1">
              <span className="text-xs font-semibold text-textSecondary">Total Applicants</span>
              <p className="text-2xl font-black text-navy">{applicants.length}</p>
              <span className="text-[11px] text-slate-500">Registry submissions</span>
            </div>
            <div className="p-4 rounded-2xl bg-amber-50/60 border border-amber-200/80 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-amber-800">Pending Review</span>
                <Clock className="w-4 h-4 text-amber-600" />
              </div>
              <p className="text-2xl font-black text-amber-900">{pendingVerificationCount}</p>
              <span className="text-[11px] text-amber-700">Requires credential audit</span>
            </div>
            <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-emerald-800">Verified & Active</span>
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
              </div>
              <p className="text-2xl font-black text-emerald-900">{verifiedCount}</p>
              <span className="text-[11px] text-emerald-700">Cryptographic keys issued</span>
            </div>
            <div className="p-4 rounded-2xl bg-purple-50/60 border border-purple-200/80 shadow-sm space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-purple-800">Restricted / Appeals</span>
                <Scale className="w-4 h-4 text-purple-600" />
              </div>
              <p className="text-2xl font-black text-purple-900">{restrictedCount + appealCount}</p>
              <span className="text-[11px] text-purple-700">{appealCount} under appeal review</span>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-borderLight shadow-sm">
            <SearchBar
              value={searchTerm}
              onChange={setSearchTerm}
              placeholder="Search clinician name, council registration, NABL license, hospital..."
              className="w-full sm:w-96"
            />

            <div className="flex items-center gap-2 w-full sm:w-auto flex-wrap">
              {/* Applicant Type Filter */}
              <select
                value={applicantTypeFilter}
                onChange={(e) => setApplicantTypeFilter(e.target.value)}
                className="px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 border border-borderLight text-navy focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="All">All Applicant Types</option>
                <option value="Doctor">Doctors & Specialists</option>
                <option value="Laboratory">Pathology & Molecular Labs</option>
                <option value="Hospital">Hospitals & Centers</option>
              </select>

              {/* Status Tabs */}
              <div className="flex items-center bg-slate-100 p-1 rounded-xl">
                {(['All', 'Pending', 'Verified', 'Restricted', 'Under Appeal', 'Rejected'] as const).map((tab) => (
                  <button
                    key={tab}
                    onClick={() => setStatusFilter(tab)}
                    className={`px-2.5 py-1 text-xs font-bold rounded-lg transition-all ${statusFilter === tab
                        ? 'bg-white text-navy shadow-xs'
                        : 'text-textSecondary hover:text-navy'
                      }`}
                  >
                    {tab}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Verification Table */}
          <div className="bg-white rounded-3xl border border-borderLight p-6 shadow-card space-y-4">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 text-textSecondary uppercase tracking-wider font-bold border-b border-borderLight">
                  <tr>
                    <th className="px-4 py-3 rounded-l-xl">Applicant & Role</th>
                    <th className="px-4 py-3">License & Governing Council</th>
                    <th className="px-4 py-3">Institution & Location</th>
                    <th className="px-4 py-3">Evidence Docs</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right rounded-r-xl">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderLight font-medium">
                  {filteredApplicants.map((app) => (
                    <tr key={app.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="px-4 py-3.5">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-700 flex items-center justify-center font-bold">
                            {app.applicantType === 'Doctor' ? <Stethoscope className="w-4 h-4" /> : app.applicantType === 'Laboratory' ? <Microscope className="w-4 h-4 text-orange-600" /> : <Building2 className="w-4 h-4 text-indigo-600" />}
                          </div>
                          <div>
                            <span className="font-extrabold text-navy block text-xs">{app.name}</span>
                            <span className="text-[10px] text-textSecondary">{app.applicantType} · Submitted {app.submittedDate}</span>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="font-mono font-bold text-navy block">{app.licenseNumber}</span>
                        <span className="text-[10px] text-textSecondary">{app.councilOrAccreditationBody}</span>
                      </td>
                      <td className="px-4 py-3.5 text-navy">
                        <span>{app.institution}</span>
                        <span className="text-[10px] text-textSecondary block">Renew Due: {app.renewalDueDate}</span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span className="px-2 py-0.5 rounded-lg text-[10px] font-bold bg-slate-100 text-slate-700 border border-slate-200">
                          {app.documents.length} Files Attached
                        </span>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-black ${app.status === 'Verified'
                              ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                              : app.status === 'Restricted'
                                ? 'bg-amber-50 text-amber-800 border border-amber-200'
                                : app.status === 'Under Appeal'
                                  ? 'bg-purple-50 text-purple-800 border border-purple-200'
                                  : app.status === 'Rejected'
                                    ? 'bg-rose-50 text-rose-800 border border-rose-200'
                                    : 'bg-blue-50 text-blue-800 border border-blue-200 animate-pulse'
                            }`}
                        >
                          {app.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-right whitespace-nowrap">
                        <Button
                          variant="outline"
                          size="sm"
                          leftIcon={<Eye className="w-3.5 h-3.5" />}
                          onClick={() => {
                            setInspectingApplicant(app);
                            setIsActionModalOpen('none');
                          }}
                        >
                          Review Credentials
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* WORKSPACE 2: MODULE 4 — PATIENT SUPPORT (ZERO CLINICAL)  */}
      {/* ======================================================== */}
      {workspaceMode === 'support' && (
        <div className="space-y-6">
          {/* Strict Privacy Wall Banner (Mandatory Rule) */}
          <div className="p-5 rounded-2xl bg-gradient-to-r from-blue-900 via-navy to-slate-900 text-white shadow-card space-y-2 border border-blue-400/30">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-blue-500/20 text-blue-300 flex items-center justify-center font-bold">
                <Lock className="w-5 h-5" />
              </div>
              <div>
                <h4 className="text-sm font-black text-white flex items-center gap-2">
                  PATIENT CLINICAL PRIVACY WALL ACTIVE
                  <span className="text-[10px] font-black px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                    DPDP ACT LEAST-PRIVILEGE COMPLIANT
                  </span>
                </h4>
                <p className="text-xs text-blue-200 mt-0.5">
                  Support administrators have strictly zero access to patient medical records, lab findings, or clinical consultations. Operations are limited to identity verification and account credential recovery.
                </p>
              </div>
            </div>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-borderLight shadow-sm">
            <SearchBar
              value={supportSearchTerm}
              onChange={setSupportSearchTerm}
              placeholder="Search case ID, masked identifier, grievance issue..."
              className="w-full sm:w-96"
            />

            <div className="flex items-center gap-2">
              <select
                value={supportTypeFilter}
                onChange={(e) => setSupportTypeFilter(e.target.value)}
                className="px-3 py-2 text-xs font-bold rounded-xl bg-slate-50 border border-borderLight text-navy focus:outline-none focus:ring-2 focus:ring-primary"
              >
                <option value="All">All Dispute Types</option>
                <option value="account_recovery">Account & Authenticator Recovery</option>
                <option value="identity_conflict">ABHA / Aadhaar Identity Conflicts</option>
                <option value="delegated_access_dispute">Delegated Access / Guardian Disputes</option>
                <option value="complaint_history">Service Complaints</option>
              </select>
            </div>
          </div>

          {/* Support Cases Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {filteredSupportCases.map((c) => (
              <div key={c.id} className="p-5 rounded-2xl bg-white border border-borderLight shadow-card space-y-3 flex flex-col justify-between">
                <div className="space-y-2">
                  <div className="flex items-start justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-mono font-bold text-textSecondary">{c.id}</span>
                        <span
                          className={`text-[10px] font-black px-2 py-0.5 rounded-full ${c.priority === 'critical'
                              ? 'bg-rose-100 text-rose-800 border border-rose-200'
                              : c.priority === 'high'
                                ? 'bg-amber-100 text-amber-800 border border-amber-200'
                                : 'bg-blue-100 text-blue-800 border border-blue-200'
                            }`}
                        >
                          {c.priority.toUpperCase()} PRIORITY
                        </span>
                      </div>
                      <h5 className="text-sm font-black text-navy mt-1">{c.title}</h5>
                    </div>

                    <span
                      className={`text-[10px] font-black px-2.5 py-0.5 rounded-full ${c.status === 'Resolved'
                          ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                          : c.status === 'Awaiting Dual Approval'
                            ? 'bg-purple-50 text-purple-800 border border-purple-200'
                            : 'bg-amber-50 text-amber-800 border border-amber-200'
                        }`}
                    >
                      {c.status.toUpperCase()}
                    </span>
                  </div>

                  <p className="text-xs text-textSecondary leading-relaxed">{c.description}</p>

                  <div className="bg-slate-50 p-2.5 rounded-xl border border-slate-200 text-xs space-y-1">
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Masked Identity:</span>
                      <span className="font-mono font-bold text-navy">{c.maskedPatientIdentifier}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Registered Phone:</span>
                      <span className="font-mono text-textSecondary">{c.patientPhoneMasked}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-textSecondary">Clinical Access State:</span>
                      <span className="font-bold text-rose-700 flex items-center gap-1">
                        <Lock className="w-3 h-3" /> Locked & Shielded
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-borderLight flex items-center justify-between">
                  <span className="text-[11px] text-textSecondary">Assigned: <strong>{c.assignedTo}</strong></span>
                  <Button
                    variant="primary"
                    size="sm"
                    leftIcon={<HelpCircle className="w-3.5 h-3.5" />}
                    onClick={() => {
                      setInspectingSupportCase(c);
                      setSupportResolutionNotes('');
                    }}
                  >
                    Adjudicate Dispute
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ======================================================== */}
      {/* MODULE 3: CREDENTIAL INSPECTION & ACTION MODAL           */}
      {/* ======================================================== */}
      {inspectingApplicant && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-borderLight animate-in fade-in zoom-in-95 duration-150 max-h-[90vh] overflow-y-auto">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {inspectingApplicant.applicantType} Credential Verification
                  </span>
                  <span className="text-xs text-textSecondary">ID: {inspectingApplicant.id}</span>
                </div>
                <h3 className="text-lg font-black text-navy mt-1.5">{inspectingApplicant.name}</h3>
                <p className="text-xs text-textSecondary mt-0.5">{inspectingApplicant.institution}</p>
              </div>
              <button
                onClick={() => setInspectingApplicant(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-navy hover:bg-slate-200 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50 p-4 rounded-2xl border border-slate-100">
              <div>
                <span className="text-slate-500 font-medium">Council Registration / NABL ID:</span>
                <p className="font-mono font-bold text-navy text-sm mt-0.5">{inspectingApplicant.licenseNumber}</p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Governing Authority:</span>
                <p className="font-semibold text-navy mt-0.5">{inspectingApplicant.councilOrAccreditationBody}</p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Renewal Due Date:</span>
                <p className="font-semibold text-navy mt-0.5">{inspectingApplicant.renewalDueDate}</p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Verification Status:</span>
                <p className="font-extrabold text-navy mt-0.5">{inspectingApplicant.status}</p>
              </div>
            </div>

            {inspectingApplicant.restrictionReason && (
              <div className="p-3.5 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs">
                <span className="font-bold block">Current Practice Restriction:</span>
                <p className="mt-0.5">{inspectingApplicant.restrictionReason}</p>
              </div>
            )}

            {inspectingApplicant.appealNotes && (
              <div className="p-3.5 rounded-xl bg-purple-50 border border-purple-200 text-purple-900 text-xs">
                <span className="font-bold block">Appellate Adjudication Record:</span>
                <p className="mt-0.5">{inspectingApplicant.appealNotes}</p>
              </div>
            )}

            {/* Evidence Documents List */}
            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-textSecondary">
                Official Evidence & Credentials ({inspectingApplicant.documents.length})
              </h4>
              <div className="space-y-2">
                {inspectingApplicant.documents.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-borderLight flex items-center justify-between text-xs bg-white hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileCheck className="w-4 h-4 text-blue-600" />
                      <div>
                        <span className="font-bold text-navy block">{doc.name}</span>
                        <span className="text-[10px] text-textSecondary">{doc.type}</span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded ${doc.verified ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'}`}>
                        {doc.verified ? 'Hash Verified' : 'Pending Direct Check'}
                      </span>
                      <button
                        onClick={() => showToast(`Opening verified file: ${doc.name}`, 'info')}
                        className="text-primary font-bold hover:underline flex items-center gap-1 text-[11px]"
                      >
                        <ExternalLink className="w-3.5 h-3.5" /> View
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Action Sub-Panels */}
            {isActionModalOpen === 'reject' && (
              <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-2 text-xs">
                <label className="font-bold text-rose-900 block">Mandatory Rejection Grounds:</label>
                <textarea
                  value={rejectionNotes}
                  onChange={(e) => setRejectionNotes(e.target.value)}
                  rows={2}
                  placeholder="State non-compliance with state medical council, forged documents, etc."
                  className="w-full p-2.5 rounded-xl border border-rose-300 text-xs"
                />
                <Button
                  variant="danger"
                  size="sm"
                  onClick={() => handleReject(inspectingApplicant.id, inspectingApplicant.name)}
                >
                  Confirm Rejection & Send Formal Notice
                </Button>
              </div>
            )}

            {isActionModalOpen === 'restrict' && (
              <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-xs">
                <label className="font-bold text-amber-900 block">Practice Scope Restriction Parameters:</label>
                <textarea
                  value={restrictionInput}
                  onChange={(e) => setRestrictionInput(e.target.value)}
                  rows={2}
                  placeholder="e.g. Outpatient consultations only; tele-prescribing suspended pending verification."
                  className="w-full p-2.5 rounded-xl border border-amber-300 text-xs"
                />
                <Button
                  variant="primary"
                  size="sm"
                  onClick={() => handleImposeRestriction(inspectingApplicant.id, inspectingApplicant.name)}
                >
                  Apply Practice Restriction
                </Button>
              </div>
            )}

            {isActionModalOpen === 'appeal' && (
              <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200 space-y-2 text-xs">
                <label className="font-bold text-purple-900 block">Appellate Board Adjudication Rationale:</label>
                <textarea
                  value={appealNotesInput}
                  onChange={(e) => setAppealNotesInput(e.target.value)}
                  rows={2}
                  placeholder="Record findings of council renewal affidavits, court stays, or board hearings."
                  className="w-full p-2.5 rounded-xl border border-purple-300 text-xs"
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
                    className="bg-emerald-600"
                    onClick={() => handleAdjudicateAppeal(inspectingApplicant.id, true)}
                  >
                    Uphold Appeal & Issue Verified Keys
                  </Button>
                </div>
              </div>
            )}

            {/* Action Bar */}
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
                      className="text-amber-800 border-amber-200 hover:bg-amber-50"
                      onClick={() => setIsActionModalOpen(isActionModalOpen === 'restrict' ? 'none' : 'restrict')}
                    >
                      Impose Restrictions
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-danger border-rose-200 hover:bg-rose-50"
                      onClick={() => setIsActionModalOpen(isActionModalOpen === 'reject' ? 'none' : 'reject')}
                    >
                      Reject
                    </Button>
                    <Button
                      variant="primary"
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      leftIcon={<Check className="w-4 h-4" />}
                      onClick={() => handleApprove(inspectingApplicant.id, inspectingApplicant.name)}
                    >
                      Approve & Grant National Health Keys
                    </Button>
                  </>
                )}

                {inspectingApplicant.status === 'Under Appeal' && (
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-purple-600 hover:bg-purple-700 text-white"
                    leftIcon={<Scale className="w-4 h-4" />}
                    onClick={() => setIsActionModalOpen(isActionModalOpen === 'appeal' ? 'none' : 'appeal')}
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
      {/* MODULE 4: PATIENT SUPPORT CASE RESOLUTION MODAL          */}
      {/* ======================================================== */}
      {inspectingSupportCase && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-borderLight animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div>
                <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                  {inspectingSupportCase.caseType.replace(/_/g, ' ').toUpperCase()}
                </span>
                <h3 className="text-lg font-black text-navy mt-1.5">{inspectingSupportCase.title}</h3>
                <p className="text-xs text-textSecondary font-mono mt-0.5">
                  Masked Identity: {inspectingSupportCase.maskedPatientIdentifier}
                </p>
              </div>
              <button
                onClick={() => setInspectingSupportCase(null)}
                className="w-8 h-8 rounded-full bg-slate-100 text-slate-500 hover:text-navy hover:bg-slate-200 flex items-center justify-center font-bold"
              >
                ✕
              </button>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
              <span className="font-bold text-navy block">Dispute Narrative:</span>
              <p className="text-textSecondary leading-relaxed">{inspectingSupportCase.description}</p>
              <div className="pt-2 border-t border-slate-200 flex justify-between text-[11px] text-slate-500">
                <span>Opened: {inspectingSupportCase.openedDate}</span>
                <span>Assigned: {inspectingSupportCase.assignedTo}</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-blue-900 text-xs space-y-1">
              <span className="font-bold flex items-center gap-1">
                <Lock className="w-3.5 h-3.5" /> Clinical Isolation Attestation
              </span>
              <p>
                As a Support Administrator, you can verify phone numbers, SIM loss affidavits, and Aadhaar demographic tokens. Clinical records remain completely inaccessible to safeguard patient confidentiality.
              </p>
            </div>

            <div className="space-y-2">
              <label className="text-xs font-black text-navy uppercase tracking-wider block">
                Official Identity Resolution Notes:
              </label>
              <textarea
                value={supportResolutionNotes}
                onChange={(e) => setSupportResolutionNotes(e.target.value)}
                rows={3}
                placeholder="Enter UIDAI demographic token match confirmation, dual-custody re-binding notes, etc."
                className="w-full p-3 rounded-xl border border-borderLight text-xs text-navy focus:outline-none focus:ring-2 focus:ring-primary"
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
                Resolve & Inscribe Dispute Ledger
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
