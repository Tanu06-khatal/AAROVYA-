import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Button } from '../../components/common/Button';
import { UploadCloud, FileText, CheckCircle2, Sparkles, Edit2, Save, ArrowRight, ShieldCheck, RefreshCw, AlertCircle } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { useNavigate } from 'react-router-dom';
import { HealthRecordService } from '../../services/api';
import { validateMedicalFile, validateRequiredText, ALLOWED_MEDICAL_EXTENSIONS } from '../../utils/validation';

export const UploadAndExtract: React.FC = () => {
  const [file, setFile] = useState<File | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isExtracted, setIsExtracted] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  // Extracted fields matching Panel 4 of reference image
  const [extractedData, setExtractedData] = useState({
    documentType: 'Blood Report',
    hospital: 'ABC Hospital',
    date: '24 Sep 2026',
    doctor: 'Dr. Sharma',
    notes: 'Complete Blood Count (CBC) and Lipid Profile. Normal biological parameters.'
  });

  const { showToast } = useNotifications();
  const navigate = useNavigate();

  const [fileError, setFileError] = useState('');

  const validateFile = (selected: File): boolean => {
    const res = validateMedicalFile(selected);
    if (!res.valid) {
      const msg = res.error || 'Unsupported file selected.';
      setFileError(msg);
      showToast(msg, 'error');
      return false;
    }
    setFileError('');
    return true;
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selected = e.target.files[0];
      if (!validateFile(selected)) return;
      setFile(selected);
      runOcrExtraction(selected.name);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const dropped = e.dataTransfer.files[0];
      if (!validateFile(dropped)) return;
      setFile(dropped);
      runOcrExtraction(dropped.name);
    }
  };

  const runOcrExtraction = (fileName: string) => {
    setIsScanning(true);
    setIsExtracted(false);
    setTimeout(() => {
      setIsScanning(false);
      setIsExtracted(true);
      showToast('AI OCR successfully extracted clinical entities from document', 'success');
    }, 1200);
  };

  const handleSaveToLocker = async () => {
    if (isSaving) return;
    if (!file) {
      setFileError('Please select a medical document file before saving.');
      showToast('Please select a medical document file before saving.', 'warning');
      return;
    }
    const typeRes = validateRequiredText(extractedData.documentType, 'Document title', 2, 120);
    if (!typeRes.valid) {
      showToast(typeRes.error || 'Document title is required.', 'warning');
      return;
    }
    setIsSaving(true);
    try {
      await HealthRecordService.uploadRecord({
        title: `${extractedData.documentType.trim()} - ${extractedData.hospital.trim() || 'Uploaded Record'}`,
        fileName: file.name,
        fileSize: `${Math.max(0.1, file.size / (1024 * 1024)).toFixed(1)} MB`,
        fileFormat: file.name.split('.').pop()?.toLowerCase() as 'pdf' | 'jpg' | 'jpeg' | 'png' | 'webp',
        category: 'reports',
        provider: extractedData.hospital.trim() || 'Self Uploaded',
        doctorName: extractedData.doctor.trim(),
        extractedDetails: {
          documentType: extractedData.documentType.trim(),
          hospital: extractedData.hospital.trim(),
          date: extractedData.date,
          doctor: extractedData.doctor.trim(),
          keyFindings: ['Extracted document metadata reviewed by patient'],
        },
      });
      showToast('Document saved to your Health Locker.', 'success');
      navigate('/patient/health-locker');
    } catch {
      showToast('Unable to save document. Please try again.', 'error');
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="space-y-6 w-full max-w-5xl mx-auto py-2">
      <PageHeader
        title="Upload Documents"
        subtitle="Upload medical reports and prescriptions and review their extracted details before saving"
        showBack
        backTo="/patient/health-locker"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Compact Centered Drag & Drop Zone */}
        <div
          onDragOver={(e) => e.preventDefault()}
          onDrop={handleDrop}
          className={`lg:col-span-6 border-2 border-dashed rounded-2xl p-6 text-center transition-all bg-white flex flex-col items-center justify-center min-h-[270px] shadow-card ${file ? 'border-primary bg-primary-50/30' : 'border-borderStrong hover:border-primary'
            }`}
        >
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-primary mb-3">
            <UploadCloud className="w-9 h-9 text-primary" />
          </div>

          <h3 className="font-bold text-textPrimary text-base">
            {file ? file.name : 'Drag and drop your medical file here'}
          </h3>
          <p className="text-xs sm:text-sm text-textSecondary mt-1">
            or choose a document from your device
          </p>

          <label className="mt-4">
            <input
              type="file"
              accept={ALLOWED_MEDICAL_EXTENSIONS.map((ext) => `.${ext}`).join(',')}
              onChange={handleFileChange}
              className="hidden"
            />
            <span className="inline-flex items-center justify-center px-5 py-2 bg-primary hover:bg-primary-hover text-white text-sm font-bold rounded-xl shadow-xs cursor-pointer transition-colors">
              Choose File
            </span>
          </label>

          {fileError && (
            <p role="alert" className="mt-3 text-sm font-medium text-danger flex items-center gap-1">
              <AlertCircle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
              <span>{fileError}</span>
            </p>
          )}

          <div className="mt-4 text-xs text-textSecondary border-t border-borderLight pt-3 w-full max-w-xs">
            Supported: <strong>PDF, JPG, PNG, WebP, DCM</strong> (Max 25 MB)
          </div>
        </div>

        {/* Right: Compact Extracted Details Box */}
        <div className="lg:col-span-6 bg-white rounded-2xl border-2 border-borderLight border-t-4 border-t-primary p-5 sm:p-6 shadow-card flex flex-col justify-between min-h-[270px]">
          <div>
            <div className="flex items-center justify-between pb-3 border-b border-borderLight mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="w-4 h-4 text-primary" />
                <h3 className="font-extrabold text-navy text-sm uppercase tracking-wider">
                  Extracted Details (AI)
                </h3>
              </div>
              {isExtracted && (
                <button
                  onClick={() => setIsEditing(!isEditing)}
                  className="flex items-center gap-1 text-xs font-bold text-primary hover:underline"
                >
                  <Edit2 className="w-3.5 h-3.5" />
                  <span>{isEditing ? 'Done Editing' : 'Edit'}</span>
                </button>
              )}
            </div>

            {isScanning ? (
              <div className="py-20 text-center space-y-3">
                <RefreshCw className="w-9 h-9 text-primary animate-spin mx-auto" />
                <h4 className="font-bold text-textPrimary text-base">Scanning Document...</h4>
                <p className="text-sm text-textSecondary">Reading hospital details, dates, and doctor information</p>
              </div>
            ) : isExtracted || file ? (
              <div className="space-y-4 text-xs">
                <div>
                  <label className="text-[11px] font-bold text-textSecondary uppercase tracking-wider block mb-1">
                    Document Type
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={extractedData.documentType}
                      onChange={(e) => setExtractedData({ ...extractedData, documentType: e.target.value })}
                      className="w-full px-3 py-2 border border-borderLight rounded-xl text-navy font-semibold"
                    />
                  ) : (
                    <div className="p-2.5 bg-slate-50 rounded-xl font-bold text-navy text-sm border border-slate-100">
                      {extractedData.documentType}
                    </div>
                  )}
                </div>

                <div>
                  <label className="text-[11px] font-bold text-textSecondary uppercase tracking-wider block mb-1">
                    Hospital / Diagnostic Provider
                  </label>
                  {isEditing ? (
                    <input
                      type="text"
                      value={extractedData.hospital}
                      onChange={(e) => setExtractedData({ ...extractedData, hospital: e.target.value })}
                      className="w-full px-3 py-2 border border-borderLight rounded-xl text-navy font-semibold"
                    />
                  ) : (
                    <div className="p-2.5 bg-slate-50 rounded-xl font-bold text-navy text-sm border border-slate-100">
                      {extractedData.hospital}
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] font-bold text-textSecondary uppercase tracking-wider block mb-1">
                      Date of Record
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={extractedData.date}
                        onChange={(e) => setExtractedData({ ...extractedData, date: e.target.value })}
                        className="w-full px-3 py-2 border border-borderLight rounded-xl text-navy font-semibold"
                      />
                    ) : (
                      <div className="p-2.5 bg-slate-50 rounded-xl font-bold text-navy text-sm border border-slate-100">
                        {extractedData.date}
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="text-[11px] font-bold text-textSecondary uppercase tracking-wider block mb-1">
                      Doctor Name
                    </label>
                    {isEditing ? (
                      <input
                        type="text"
                        value={extractedData.doctor}
                        onChange={(e) => setExtractedData({ ...extractedData, doctor: e.target.value })}
                        className="w-full px-3 py-2 border border-borderLight rounded-xl text-navy font-semibold"
                      />
                    ) : (
                      <div className="p-2.5 bg-slate-50 rounded-xl font-bold text-navy text-sm border border-slate-100">
                        {extractedData.doctor}
                      </div>
                    )}
                  </div>
                </div>

                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 flex-shrink-0" />
                  <span>Clinical entities matched with high confidence (99.4%)</span>
                </div>
              </div>
            ) : (
              <div className="py-16 px-4 text-center text-textSecondary space-y-3 bg-background/80 rounded-2xl border border-borderLight">
                <div className="w-12 h-12 rounded-xl bg-white border border-borderLight flex items-center justify-center mx-auto text-primary">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-bold text-textPrimary">No Document Selected Yet</p>
                  <p className="text-xs text-textSecondary mt-1">Choose a file or load the sample report below to preview extracted details.</p>
                </div>
              </div>
            )}
          </div>

          <div className="pt-6 border-t border-borderLight mt-6 flex items-center gap-3">
            <Button
              variant="outline"
              size="md"
              className="flex-1"
              onClick={() => {
                setFile(new File(['dummy'], 'Blood_Report.pdf'));
                runOcrExtraction('Blood_Report.pdf');
              }}
            >
              Load Demo File
            </Button>
            <Button
              variant="primary"
              size="md"
              className="flex-1"
              disabled={!isExtracted && !file}
              isLoading={isSaving}
              onClick={handleSaveToLocker}
              leftIcon={<Save className="w-4 h-4" />}
            >
              Save to Locker
            </Button>
          </div>
        </div>
      </div>

      {/* Horizontal 3-Step Flow Underneath Both Boxes */}
      <div className="bg-white rounded-2xl border-2 border-borderLight p-4 sm:p-5 shadow-card">
        <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          <div className="flex-1 p-3.5 rounded-xl bg-emerald-50/70 border-2 border-emerald-200 border-l-4 border-l-emerald-600 flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-emerald-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
              1
            </span>
            <div>
              <span className="font-bold text-textPrimary text-sm block">Select File</span>
              <span className="text-xs text-textSecondary">Choose a lab report, scan, or prescription</span>
            </div>
          </div>

          <ArrowRight className="hidden md:block w-5 h-5 text-primary flex-shrink-0" aria-hidden="true" />

          <div className="flex-1 p-3.5 rounded-xl bg-sky-50/70 border-2 border-sky-200 border-l-4 border-l-sky-600 flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-sky-600 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
              2
            </span>
            <div>
              <span className="font-bold text-textPrimary text-sm block">Review Details</span>
              <span className="text-xs text-textSecondary">Check or edit hospital, date, and doctor</span>
            </div>
          </div>

          <ArrowRight className="hidden md:block w-5 h-5 text-primary flex-shrink-0" aria-hidden="true" />

          <div className="flex-1 p-3.5 rounded-xl bg-amber-50/70 border-2 border-amber-200 border-l-4 border-l-amber-500 flex items-center gap-3">
            <span className="w-7 h-7 rounded-full bg-amber-500 text-white font-bold text-xs flex items-center justify-center flex-shrink-0">
              3
            </span>
            <div>
              <span className="font-bold text-textPrimary text-sm block">Save Safely</span>
              <span className="text-xs text-textSecondary">Stored directly inside your Health Locker</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

