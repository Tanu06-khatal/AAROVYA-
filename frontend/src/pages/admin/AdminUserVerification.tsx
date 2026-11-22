import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { SearchBar } from '../../components/common/SearchBar';
import { ShieldCheck, Check, X, FileText, User, Building2, Microscope, Eye, CheckCircle2, Clock, XCircle, Download, ExternalLink } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';

interface VerificationApplicant {
  id: string;
  name: string;
  type: 'Doctor' | 'Hospital' | 'Diagnostic Lab';
  licenseNumber: string;
  institution: string;
  submittedDate: string;
  status: 'Pending' | 'Verified' | 'Rejected';
  council: string;
  documents: string[];
}

export const AdminUserVerification: React.FC = () => {
  const { showToast } = useNotifications();
  const [searchTerm, setSearchTerm] = useState('');
  const [activeTab, setActiveTab] = useState<'All' | 'Pending' | 'Verified' | 'Rejected'>('All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [inspectingApplicant, setInspectingApplicant] = useState<VerificationApplicant | null>(null);

  const [applicants, setApplicants] = useState<VerificationApplicant[]>([
    {
      id: 'ver-1',
      name: 'Dr. Suresh Rao',
      type: 'Doctor',
      licenseNumber: 'MCI-NEURO-94812',
      institution: 'Apollo Scan Center, Pune',
      submittedDate: '24 Sep 2026',
      status: 'Pending',
      council: 'Maharashtra Medical Council (MMC)',
      documents: ['Medical_Degree_MBBS.pdf', 'Super_Specialty_MCh_Neuro.pdf', 'State_Medical_Council_ID.pdf'],
    },
    {
      id: 'ver-2',
      name: 'Sahyadri Specialty Hospital',
      type: 'Hospital',
      licenseNumber: 'NABH-HOSP-2041',
      institution: 'Deccan Gymkhana, Pune',
      submittedDate: '23 Sep 2026',
      status: 'Pending',
      council: 'National Accreditation Board for Hospitals (NABH)',
      documents: ['NABH_Accreditation_Certificate.pdf', 'Fire_Safety_Clearance.pdf', 'Hospital_Establishment_License.pdf'],
    },
    {
      id: 'ver-3',
      name: 'Metropolis Molecular Lab',
      type: 'Diagnostic Lab',
      licenseNumber: 'NABL-LAB-8812',
      institution: 'Camp Branch, Pune',
      submittedDate: '22 Sep 2026',
      status: 'Pending',
      council: 'National Accreditation Board for Testing Labs (NABL)',
      documents: ['NABL_ISO_15189_Accreditation.pdf', 'Pathologist_Council_Cert.pdf'],
    },
    {
      id: 'ver-4',
      name: 'Dr. Priya Sharma',
      type: 'Doctor',
      licenseNumber: 'MCI-CARD-49210',
      institution: 'ABC Hospital / City Hospital',
      submittedDate: '15 Sep 2026',
      status: 'Verified',
      council: 'National Medical Commission (NMC)',
      documents: ['NMC_Permanent_Registration.pdf', 'MD_Cardiology_Degree.pdf'],
    },
  ]);

  const handleApprove = (id: string, name: string) => {
    setApplicants(prev => prev.map(a => a.id === id ? { ...a, status: 'Verified' } : a));
    if (inspectingApplicant?.id === id) {
      setInspectingApplicant(prev => prev ? { ...prev, status: 'Verified' } : null);
    }
    showToast(`Approved medical credentials and activated digital health keys for ${name}`, 'success');
  };

  const handleReject = (id: string, name: string) => {
    setApplicants(prev => prev.map(a => a.id === id ? { ...a, status: 'Rejected' } : a));
    if (inspectingApplicant?.id === id) {
      setInspectingApplicant(prev => prev ? { ...prev, status: 'Rejected' } : null);
    }
    showToast(`Rejected verification application for ${name}. Notification dispatched.`, 'info');
  };

  const filteredApplicants = applicants.filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.licenseNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.institution.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesTab = activeTab === 'All' ? true : item.status === activeTab;
    const matchesType = typeFilter === 'All' ? true : item.type === typeFilter;
    return matchesSearch && matchesTab && matchesType;
  });

  const pendingCount = applicants.filter(a => a.status === 'Pending').length;
  const verifiedCount = applicants.filter(a => a.status === 'Verified').length;
  const rejectedCount = applicants.filter(a => a.status === 'Rejected').length;

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Practitioner & Facility Verifications"
        subtitle="Review official medical council registrations, state health licenses, and NABL/NABH institutional accreditations"
        badge={
          <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-800 border border-blue-200">
            {pendingCount} Pending Action
          </span>
        }
      />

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
          <p className="text-2xl font-black text-amber-900">{pendingCount}</p>
          <span className="text-[11px] text-amber-700">Requires credential audit</span>
        </div>
        <div className="p-4 rounded-2xl bg-emerald-50/60 border border-emerald-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-emerald-800">Verified & Active</span>
            <CheckCircle2 className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-900">{verifiedCount}</p>
          <span className="text-[11px] text-emerald-700">Keys issued on grid</span>
        </div>
        <div className="p-4 rounded-2xl bg-rose-50/60 border border-rose-200/80 shadow-sm space-y-1">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-rose-800">Rejected / Suspended</span>
            <XCircle className="w-4 h-4 text-rose-600" />
          </div>
          <p className="text-2xl font-black text-rose-900">{rejectedCount}</p>
          <span className="text-[11px] text-rose-700">License validation failed</span>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-borderLight shadow-sm">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search practitioner name, council license, hospital..."
          className="w-full sm:w-88"
        />

        <div className="flex items-center gap-2 w-full sm:w-auto">
          {/* Status Tabs */}
          <div className="flex items-center bg-slate-100 p-1 rounded-xl text-xs font-bold text-navy">
            {(['All', 'Pending', 'Verified', 'Rejected'] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-3 py-1.5 rounded-lg transition-all ${
                  activeTab === tab
                    ? 'bg-white text-navy shadow-sm'
                    : 'text-textSecondary hover:text-navy'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-xs bg-slate-50 border border-borderLight rounded-xl text-navy font-semibold focus:outline-none"
          >
            <option value="All">All Types</option>
            <option value="Doctor">Doctors</option>
            <option value="Hospital">Hospitals</option>
            <option value="Diagnostic Lab">Diagnostic Labs</option>
          </select>
        </div>
      </div>

      {/* Verification Applicants List */}
      <div className="space-y-3.5">
        {filteredApplicants.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-3xl border border-borderLight shadow-card space-y-3">
            <ShieldCheck className="w-10 h-10 text-slate-300 mx-auto" />
            <h4 className="font-bold text-navy text-sm">No verification applicants match your criteria</h4>
            <p className="text-xs text-textSecondary">Try clearing your filters or search keywords.</p>
          </div>
        ) : (
          filteredApplicants.map((item) => (
            <div
              key={item.id}
              className="p-5 sm:p-6 bg-white rounded-3xl border border-borderLight shadow-card hover:border-blue-300 transition-all flex flex-col lg:flex-row lg:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-4">
                <div className="p-3.5 rounded-2xl bg-blue-50 text-primary border border-blue-100 flex-shrink-0">
                  {item.type === 'Doctor' ? (
                    <User className="w-6 h-6 text-blue-600" />
                  ) : item.type === 'Diagnostic Lab' ? (
                    <Microscope className="w-6 h-6 text-orange-500" />
                  ) : (
                    <Building2 className="w-6 h-6 text-indigo-600" />
                  )}
                </div>

                <div className="space-y-1.5">
                  <div className="flex items-center gap-2.5 flex-wrap">
                    <h4 className="font-extrabold text-navy text-base">{item.name}</h4>
                    <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-800">
                      {item.type}
                    </span>
                    <Badge
                      variant={item.status === 'Verified' ? 'verified' : item.status === 'Rejected' ? 'rejected' : 'pending'}
                      size="sm"
                    >
                      {item.status}
                    </Badge>
                  </div>

                  <p className="text-xs sm:text-sm text-textSecondary">
                    Accreditation / License: <strong className="font-mono text-navy font-bold">{item.licenseNumber}</strong> • {item.institution}
                  </p>
                  <p className="text-xs text-slate-500">
                    Regulating Council: <span className="font-semibold text-slate-700">{item.council}</span> • Submitted on {item.submittedDate}
                  </p>

                  <div className="flex items-center gap-2 pt-1">
                    {item.documents.map((doc, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 text-[11px] font-medium px-2 py-0.5 rounded-lg bg-slate-50 border border-slate-200 text-slate-600"
                      >
                        <FileText className="w-3 h-3 text-slate-400" />
                        {doc}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center gap-2.5 self-end lg:self-center flex-shrink-0 pt-2 lg:pt-0">
                <Button
                  variant="outline"
                  size="sm"
                  leftIcon={<Eye className="w-4 h-4" />}
                  onClick={() => setInspectingApplicant(item)}
                >
                  Inspect Documents
                </Button>

                {item.status === 'Pending' && (
                  <>
                    <Button
                      variant="primary"
                      size="sm"
                      className="bg-emerald-600 hover:bg-emerald-700 text-white"
                      leftIcon={<Check className="w-4 h-4" />}
                      onClick={() => handleApprove(item.id, item.name)}
                    >
                      Approve
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      className="text-danger border-rose-200 hover:bg-rose-50"
                      leftIcon={<X className="w-4 h-4" />}
                      onClick={() => handleReject(item.id, item.name)}
                    >
                      Reject
                    </Button>
                  </>
                )}
              </div>
            </div>
          ))
        )}
      </div>

      {/* Document Inspection Modal */}
      {inspectingApplicant && (
        <div className="fixed inset-0 z-50 bg-navy/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 sm:p-8 space-y-5 shadow-2xl border border-borderLight animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between border-b border-borderLight pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold px-2.5 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200">
                    {inspectingApplicant.type}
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
                <span className="text-slate-500 font-medium">License / Accreditation:</span>
                <p className="font-mono font-bold text-navy text-sm mt-0.5">{inspectingApplicant.licenseNumber}</p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Governing Authority:</span>
                <p className="font-semibold text-navy mt-0.5">{inspectingApplicant.council}</p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Submission Timestamp:</span>
                <p className="font-semibold text-navy mt-0.5">{inspectingApplicant.submittedDate}</p>
              </div>
              <div>
                <span className="text-slate-500 font-medium">Verification Status:</span>
                <p className="font-extrabold text-navy mt-0.5">{inspectingApplicant.status}</p>
              </div>
            </div>

            <div className="space-y-2">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-textSecondary">
                Submitted Verification Documents ({inspectingApplicant.documents.length})
              </h4>
              <div className="space-y-2">
                {inspectingApplicant.documents.map((doc, idx) => (
                  <div
                    key={idx}
                    className="p-3 rounded-xl border border-borderLight flex items-center justify-between text-xs bg-white hover:bg-slate-50 transition-colors"
                  >
                    <div className="flex items-center gap-2.5">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <span className="font-bold text-navy">{doc}</span>
                      <span className="text-[10px] text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">
                        Digitally Signed
                      </span>
                    </div>
                    <button
                      onClick={() => showToast(`Opened digital proof for ${doc}`, 'info')}
                      className="text-primary font-bold hover:underline flex items-center gap-1 text-[11px]"
                    >
                      <Download className="w-3.5 h-3.5" /> Download
                    </button>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-borderLight">
              <Button
                variant="outline"
                size="sm"
                onClick={() => setInspectingApplicant(null)}
              >
                Close
              </Button>

              {inspectingApplicant.status === 'Pending' && (
                <>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-danger border-rose-200 hover:bg-rose-50"
                    leftIcon={<X className="w-4 h-4" />}
                    onClick={() => handleReject(inspectingApplicant.id, inspectingApplicant.name)}
                  >
                    Reject Application
                  </Button>
                  <Button
                    variant="primary"
                    size="sm"
                    className="bg-emerald-600 hover:bg-emerald-700 text-white"
                    leftIcon={<Check className="w-4 h-4" />}
                    onClick={() => handleApprove(inspectingApplicant.id, inspectingApplicant.name)}
                  >
                    Verify & Issue Keys
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
