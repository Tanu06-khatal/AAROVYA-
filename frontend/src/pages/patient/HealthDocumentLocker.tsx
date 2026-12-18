import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { SearchBar } from '../../components/common/SearchBar';
import { Button } from '../../components/common/Button';
import { Modal } from '../../components/common/Modal';
import { Input } from '../../components/common/Input';
import { Select } from '../../components/common/Select';
import { Badge } from '../../components/common/Badge';
import { FileViewer } from '../../components/common/FileViewer';
import { DocumentCard } from '../../components/records/DocumentCard';
import { ShareRecordModal } from '../../components/records/ShareRecordModal';
import { mockHealthRecords } from '../../data/mockData';
import { HealthRecord, RecordCategory, CorrectionRequest } from '../../types';
import {
  LayoutGrid,
  List,
  UploadCloud,
  Filter,
  FileText,
  History,
  ShieldCheck,
  AlertCircle,
  Clock,
  Archive,
  Edit3,
  Download,
  Lock,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useNotifications } from '../../context/NotificationContext';
import { HealthRecordService } from '../../services/api';

export const HealthDocumentLocker: React.FC = () => {
  const [records, setRecords] = useState<HealthRecord[]>(mockHealthRecords);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  // Preview & Share states
  const [previewRecord, setPreviewRecord] = useState<HealthRecord | null>(null);
  const [shareRecordTarget, setShareRecordTarget] = useState<HealthRecord | null>(null);

  // Version History Modal
  const [versionTarget, setVersionTarget] = useState<HealthRecord | null>(null);
  const [isVersionUploadOpen, setIsVersionUploadOpen] = useState(false);
  const [newVersionFile, setNewVersionFile] = useState<File | null>(null);
  const [versionNote, setVersionNote] = useState('');

  // Medical Correction Request Modal
  const [correctionTarget, setCorrectionTarget] = useState<HealthRecord | null>(null);
  const [correctionType, setCorrectionType] = useState<CorrectionRequest['issueType']>('incorrect_value');
  const [correctionDesc, setCorrectionDesc] = useState('');

  // Upload Modal (Multi-format)
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [docTitle, setDocTitle] = useState('');
  const [docCategory, setDocCategory] = useState<RecordCategory>('reports');
  const [docProvider, setDocProvider] = useState('');
  const [docDoctor, setDocDoctor] = useState('');
  const [uploadError, setUploadError] = useState('');

  const { showToast } = useNotifications();

  const categories = [
    { id: 'all', label: 'All Records', count: records.length },
    { id: 'reports', label: 'Reports', count: records.filter(r => r.category === 'reports').length },
    { id: 'prescriptions', label: 'Prescriptions', count: records.filter(r => r.category === 'prescriptions').length },
    { id: 'consultations', label: 'Consultations', count: records.filter(r => r.category === 'consultations').length },
    { id: 'discharge', label: 'Discharge', count: records.filter(r => r.category === 'discharge').length },
    { id: 'vaccination', label: 'Vaccination', count: records.filter(r => r.category === 'vaccination').length },
    { id: 'insurance', label: 'Insurance', count: records.filter(r => r.category === 'insurance').length },
  ];

  const allowedFormats = ['.pdf', '.jpg', '.jpeg', '.png', '.webp', '.docx'];

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUploadError('');
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const ext = '.' + file.name.split('.').pop()?.toLowerCase();

      if (!allowedFormats.includes(ext)) {
        setUploadError(`Invalid format: ${ext}. Supported: PDF, JPG, PNG, WebP, DOCX.`);
        return;
      }

      if (file.size > 15 * 1024 * 1024) {
        setUploadError('File size exceeds the 15 MB threshold.');
        return;
      }

      setUploadedFile(file);
      if (!docTitle) setDocTitle(file.name.replace(/\.[^/.]+$/, ''));
    }
  };

  const handleUploadSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadedFile) {
      setUploadError('Please select a valid document.');
      return;
    }

    const ext = uploadedFile.name.split('.').pop()?.toLowerCase() as any;
    const newRecord = await HealthRecordService.uploadRecord({
      title: docTitle.trim() || uploadedFile.name,
      fileName: uploadedFile.name,
      fileSize: `${(uploadedFile.size / (1024 * 1024)).toFixed(1)} MB`,
      fileFormat: ext || 'pdf',
      category: docCategory,
      provider: docProvider.trim() || 'Self Uploaded',
      doctorName: docDoctor.trim() || undefined,
      fileUrl: '/mock/document.pdf',
    });

    setRecords([newRecord, ...records]);
    setIsUploadModalOpen(false);
    setUploadedFile(null);
    setDocTitle('');
    setDocProvider('');
    setDocDoctor('');
    showToast(`"${newRecord.title}" successfully encrypted & stored in Health Locker.`, 'success');
  };

  const handleUploadVersionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!versionTarget || !newVersionFile) return;

    const updated = await HealthRecordService.uploadNewVersion(
      versionTarget.id,
      {
        fileName: newVersionFile.name,
        fileSize: `${(newVersionFile.size / (1024 * 1024)).toFixed(1)} MB`,
        fileUrl: '/mock/document.pdf',
      },
      versionNote.trim() || 'New revised edition'
    );

    if (updated) {
      setRecords(records.map(r => r.id === updated.id ? updated : r));
      setVersionTarget(updated);
      setIsVersionUploadOpen(false);
      setNewVersionFile(null);
      setVersionNote('');
      showToast(`Version ${updated.version} created for "${updated.title}".`, 'success');
    }
  };

  const handleCorrectionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!correctionTarget || !correctionDesc.trim()) return;

    await HealthRecordService.submitCorrectionRequest({
      recordId: correctionTarget.id,
      recordTitle: correctionTarget.title,
      issueType: correctionType,
      description: correctionDesc.trim(),
    });

    setCorrectionTarget(null);
    setCorrectionDesc('');
    showToast('Correction request submitted to the issuing clinical provider.', 'success');
  };

  const handleArchiveRecord = async (record: HealthRecord) => {
    const res = await HealthRecordService.requestLifecycleAction(record.id, 'archive');
    if (res.status === 'rejected_legal_hold') {
      showToast('Action blocked: Record is protected under active statutory medical legal-hold.', 'error');
    } else {
      showToast(`Record "${record.title}" archived successfully.`, 'info');
    }
  };

  const filteredRecords = records.filter(rec => {
    const matchesSearch =
      rec.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.fileName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rec.provider.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || rec.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || rec.verificationStatus === selectedStatus;
    return matchesSearch && matchesCategory && matchesStatus;
  });

  return (
    <div className="space-y-6 w-full">
      <PageHeader
        title="Health Document Locker"
        subtitle="Keep your lab reports, prescriptions, and medical documents organized in one place"
        action={
          <div className="flex items-center gap-2">
            <Link to="/patient/upload-record">
              <Button variant="outline" size="sm" leftIcon={<UploadCloud className="w-4 h-4 text-primary" />}>
                Scan &amp; Extract
              </Button>
            </Link>
            <Button
              variant="primary"
              size="sm"
              onClick={() => setIsUploadModalOpen(true)}
              leftIcon={<UploadCloud className="w-4 h-4" />}
            >
              Upload Document
            </Button>
          </div>
        }
      />

      {/* Category Tabs */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 hide-scrollbar">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCategory(cat.id)}
            className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold whitespace-nowrap transition-all border ${selectedCategory === cat.id
              ? 'bg-primary text-white border-primary shadow-xs'
              : 'bg-surface text-navy border-borderLight hover:bg-primary-50'
              }`}
          >
            <span>{cat.label}</span>
            <span
              className={`text-[10px] px-1.5 py-0.2 rounded-full ${selectedCategory === cat.id ? 'bg-white/20 text-white' : 'bg-background text-textSecondary border border-borderLight'
                }`}
            >
              {cat.count}
            </span>
          </button>
        ))}
      </div>

      {/* Search, Status Filter & Layout Toggle Controls */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-surface p-3.5 rounded-2xl border-2 border-borderLight shadow-sm">
        <SearchBar
          value={searchTerm}
          onChange={setSearchTerm}
          placeholder="Search by report name, provider or doctor..."
          className="w-full sm:w-80"
        />

        <div className="flex items-center gap-2 w-full sm:w-auto justify-between sm:justify-end">
          <select
            value={selectedStatus}
            onChange={(e) => setSelectedStatus(e.target.value)}
            className="px-3 py-2 text-xs bg-background border border-borderLight rounded-xl text-navy font-semibold focus:ring-1 focus:ring-primary"
          >
            <option value="all">All Verification Statuses</option>
            <option value="provider_verified">Provider Verified</option>
            <option value="verified">Verified</option>
            <option value="pending">Pending</option>
            <option value="rejected">Rejected</option>
          </select>

          {/* View Mode Toggle */}
          <div className="flex items-center p-1 bg-background rounded-xl border border-borderLight">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${viewMode === 'grid' ? 'bg-surface text-primary shadow-xs border border-borderLight' : 'text-textSecondary hover:text-navy'
                }`}
              title="Grid View"
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-1.5 rounded-lg text-xs transition-colors ${viewMode === 'list' ? 'bg-surface text-primary shadow-xs border border-borderLight' : 'text-textSecondary hover:text-navy'
                }`}
              title="List View"
            >
              <List className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Records Display */}
      {filteredRecords.length > 0 ? (
        viewMode === 'grid' ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 items-stretch">
            {filteredRecords.map((record) => (
              <DocumentCard
                key={record.id}
                record={record}
                onView={setPreviewRecord}
                onShare={setShareRecordTarget}
                footerActions={
                  <>
                    <button
                      type="button"
                      onClick={() => setVersionTarget(record)}
                      className="flex items-center gap-1 hover:text-primary font-medium transition-colors"
                    >
                      <History className="w-3.5 h-3.5" />
                      <span>v{record.version || 1} History</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setCorrectionTarget(record)}
                      className="flex items-center gap-1 hover:text-amber-600 font-medium transition-colors"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      <span>Correction</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleArchiveRecord(record)}
                      className="flex items-center gap-1 hover:text-rose-600 font-medium transition-colors"
                      title="Archive record"
                    >
                      <Archive className="w-3.5 h-3.5" />
                      <span>Archive</span>
                    </button>
                  </>
                }
              />
            ))}
          </div>
        ) : (
          <div className="bg-surface rounded-3xl border border-borderLight overflow-hidden shadow-card">
            <div className="divide-y divide-borderLight">
              {filteredRecords.map((record) => (
                <div
                  key={record.id}
                  className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-background/70 transition-colors"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <span
                        className="font-bold text-navy text-sm hover:text-primary cursor-pointer truncate"
                        onClick={() => setPreviewRecord(record)}
                      >
                        {record.title}
                      </span>
                      <span className="text-[10px] font-bold px-1.5 py-0.2 bg-background border border-borderLight rounded text-textSecondary uppercase">
                        {record.fileFormat || 'PDF'}
                      </span>
                      <span className="text-[10px] text-primary bg-primary-50 px-1.5 py-0.2 rounded font-bold">
                        v{record.version || 1}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 text-xs text-textSecondary mt-1">
                      <span>{record.provider}</span>
                      <span>·</span>
                      <span>{record.uploadDate}</span>
                      <span>·</span>
                      <span>{record.fileSize}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 self-end sm:self-center">
                    <Button variant="outline" size="sm" onClick={() => setVersionTarget(record)} leftIcon={<History className="w-3.5 h-3.5" />}>
                      Versions
                    </Button>
                    <Button variant="outline" size="sm" onClick={() => setShareRecordTarget(record)}>
                      Share
                    </Button>
                    <Button variant="primary" size="sm" onClick={() => setPreviewRecord(record)}>
                      Preview
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )
      ) : (
        <div className="bg-surface rounded-3xl border-2 border-dashed border-borderLight p-12 text-center text-textSecondary">
          <p className="text-sm font-semibold">No medical records found matching your filters.</p>
        </div>
      )}

      {/* Multi-Format Upload Modal */}
      <Modal isOpen={isUploadModalOpen} onClose={() => setIsUploadModalOpen(false)} title="Upload Medical Document">
        <form onSubmit={handleUploadSubmit} className="space-y-4 text-xs">
          {uploadError && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-danger flex items-center gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
              <span>{uploadError}</span>
            </div>
          )}

          <div className="border-2 border-dashed border-borderLight rounded-2xl p-6 text-center bg-background hover:bg-primary-50/50 transition-colors">
            <UploadCloud className="w-8 h-8 text-primary mx-auto mb-2" />
            <p className="font-bold text-navy">Click to browse or drop document</p>
            <p className="text-[11px] text-textSecondary mt-0.5">
              Supported: <strong>PDF, JPG, PNG, WebP, DOCX</strong> (Max 15 MB)
            </p>
            <input
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.webp,.docx"
              onChange={handleFileSelect}
              className="mt-3 block w-full text-xs text-textSecondary file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-primary file:text-white hover:file:bg-primary-dark cursor-pointer"
            />
          </div>

          <Input label="Document Title" isRequired value={docTitle} onChange={(e) => setDocTitle(e.target.value)} placeholder="e.g. Lipid Profile Lab Test" />

          <Select
            label="Category"
            value={docCategory}
            onChange={(e) => setDocCategory(e.target.value as any)}
            options={[
              { value: 'reports', label: 'Diagnostic Lab Reports' },
              { value: 'prescriptions', label: 'Prescriptions' },
              { value: 'consultations', label: 'Consultation Notes' },
              { value: 'discharge', label: 'Discharge Summaries' },
              { value: 'vaccination', label: 'Vaccination Records' },
              { value: 'insurance', label: 'Insurance & Claims' },
            ]}
          />

          <div className="grid grid-cols-2 gap-3">
            <Input label="Hospital / Facility" value={docProvider} onChange={(e) => setDocProvider(e.target.value)} placeholder="e.g. City Hospital" />
            <Input label="Doctor / Specialist" value={docDoctor} onChange={(e) => setDocDoctor(e.target.value)} placeholder="e.g. Dr. Priya Sharma" />
          </div>

          <div className="pt-4 flex justify-end gap-2 border-t border-borderLight">
            <Button variant="outline" size="sm" type="button" onClick={() => setIsUploadModalOpen(false)}>Cancel</Button>
            <Button variant="primary" size="sm" type="submit" leftIcon={<UploadCloud className="w-4 h-4" />}>
              Encrypt & Store
            </Button>
          </div>
        </form>
      </Modal>

      {/* Document Version History Modal */}
      {versionTarget && (
        <Modal isOpen={!!versionTarget} onClose={() => setVersionTarget(null)} title={`Version History: ${versionTarget.title}`}>
          <div className="space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-borderLight">
              <div>
                <span className="font-extrabold text-navy text-sm">Active Revision: v{versionTarget.version || 1}</span>
                <p className="text-[11px] text-textSecondary">Stored with SHA-256 provenance chain</p>
              </div>
              <Button variant="primary" size="sm" onClick={() => setIsVersionUploadOpen(true)} leftIcon={<UploadCloud className="w-3.5 h-3.5" />}>
                Upload Revision
              </Button>
            </div>

            {/* In-Modal Upload New Version Form */}
            {isVersionUploadOpen && (
              <form onSubmit={handleUploadVersionSubmit} className="p-3 bg-primary-50/50 rounded-xl border border-primary/20 space-y-3">
                <h4 className="font-bold text-navy text-xs">Upload New Document Version</h4>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.webp,.docx"
                  onChange={(e) => e.target.files && setNewVersionFile(e.target.files[0])}
                  className="block w-full text-xs"
                />
                <Input
                  label="Changelog / Revision Note"
                  value={versionNote}
                  onChange={(e) => setVersionNote(e.target.value)}
                  placeholder="e.g. Added corrected lab values from pathologist"
                />
                <div className="flex justify-end gap-2">
                  <Button variant="outline" size="sm" type="button" onClick={() => setIsVersionUploadOpen(false)}>Cancel</Button>
                  <Button variant="primary" size="sm" type="submit" disabled={!newVersionFile}>Save Revision</Button>
                </div>
              </form>
            )}

            {/* Version List */}
            <div className="space-y-2">
              {(versionTarget.versionHistory && versionTarget.versionHistory.length > 0 ? versionTarget.versionHistory : [
                {
                  versionNumber: 1,
                  uploadDate: versionTarget.uploadDate,
                  uploadedBy: 'Patient Sovereign Locker',
                  changeNote: 'Initial Ingestion & Provenance Stamp',
                  fileSize: versionTarget.fileSize,
                  fileUrl: versionTarget.fileUrl,
                }
              ]).map((v, i) => (
                <div key={i} className="p-3 rounded-xl bg-background border border-borderLight flex items-center justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-extrabold text-navy">Version {v.versionNumber}</span>
                      {v.versionNumber === versionTarget.version && (
                        <span className="text-[10px] bg-emerald-100 text-emerald-800 font-bold px-1.5 py-0.2 rounded">Current</span>
                      )}
                    </div>
                    <p className="text-textSecondary text-[11px] mt-0.5">{v.changeNote}</p>
                    <span className="text-[10px] text-textMuted block mt-0.5">{v.uploadDate} · {v.fileSize}</span>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setPreviewRecord({
                        ...versionTarget,
                        fileUrl: v.fileUrl,
                        fileName: `${versionTarget.fileName} (v${v.versionNumber})`,
                      });
                    }}
                  >
                    View
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </Modal>
      )}

      {/* Medical Correction Request Modal */}
      {correctionTarget && (
        <Modal isOpen={!!correctionTarget} onClose={() => setCorrectionTarget(null)} title="Request Clinical Correction">
          <form onSubmit={handleCorrectionSubmit} className="space-y-4 text-xs">
            <p className="text-textSecondary">
              Under patient rights and ABDM guidelines, you have the right to request a formal correction for inaccurate diagnostic data directly from the issuing clinical provider.
            </p>

            <div className="p-3 rounded-xl bg-background border border-borderLight">
              <span className="text-[11px] font-bold text-textSecondary block uppercase">Target Document:</span>
              <strong className="text-navy">{correctionTarget.title}</strong>
              <p className="text-[11px] text-textSecondary mt-0.5">Issuing Provider: {correctionTarget.provider}</p>
            </div>

            <Select
              label="Correction Category"
              value={correctionType}
              onChange={(e) => setCorrectionType(e.target.value as any)}
              options={[
                { value: 'incorrect_value', label: 'Incorrect diagnostic test parameter / value' },
                { value: 'wrong_patient', label: 'Wrong patient name or ID recorded' },
                { value: 'missing_page', label: 'Missing report page or clinical addendum' },
                { value: 'signature_missing', label: 'Missing physician signature or digital stamp' },
                { value: 'other', label: 'Other clinical discrepancy' },
              ]}
            />

            <div className="space-y-1">
              <label className="text-xs font-bold text-navy uppercase tracking-wider block">Description of Discrepancy</label>
              <textarea
                required
                rows={3}
                value={correctionDesc}
                onChange={(e) => setCorrectionDesc(e.target.value)}
                placeholder="Explain the required correction and provide reference details..."
                className="w-full px-3 py-2 text-xs border border-borderLight rounded-xl focus:ring-2 focus:ring-primary/20"
              />
            </div>

            <div className="pt-4 flex justify-end gap-2 border-t border-borderLight">
              <Button variant="outline" size="sm" type="button" onClick={() => setCorrectionTarget(null)}>Cancel</Button>
              <Button variant="primary" size="sm" type="submit">Submit Correction Request</Button>
            </div>
          </form>
        </Modal>
      )}

      {/* Preview Modal using Shared FileViewer */}
      {previewRecord && (
        <FileViewer
          isOpen={!!previewRecord}
          onClose={() => setPreviewRecord(null)}
          fileName={previewRecord.fileName}
          fileUrl={previewRecord.fileUrl}
          fileType={previewRecord.fileFormat === 'jpg' || previewRecord.fileFormat === 'png' || previewRecord.fileFormat === 'webp' ? 'image' : 'pdf'}
          fileSize={previewRecord.fileSize}
          verifiedStatus={previewRecord.verificationStatus === 'provider_verified' ? 'Provider Verified' : 'Standard Health Record'}
        />
      )}

      {/* Share Record Modal */}
      {shareRecordTarget && (
        <ShareRecordModal
          availableRecords={records}
          preselectedRecord={shareRecordTarget}
          isOpen={!!shareRecordTarget}
          onClose={() => setShareRecordTarget(null)}
        />
      )}
    </div>
  );
};
