import React, { useState } from 'react';
import { HealthRecord } from '../../types';
import { Modal } from '../common/Modal';
import { Badge } from '../common/Badge';
import { Button } from '../common/Button';
import { FileText, Download, ShieldCheck, Calendar, User, Building, CheckCircle2, Share2, History } from 'lucide-react';

interface DocumentPreviewModalProps {
  record: HealthRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onShare?: (record: HealthRecord) => void;
}

export const DocumentPreviewModal: React.FC<DocumentPreviewModalProps> = ({
  record,
  isOpen,
  onClose,
  onShare,
}) => {
  const [activeTab, setActiveTab] = useState<'preview' | 'timeline' | 'extracted'>('preview');

  if (!record) return null;

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={record.title}
      description={`${record.fileName} • ${record.fileSize}`}
      maxWidth="2xl"
    >
      <div className="space-y-4">
        {/* Verification Status Header Banner */}
        <div className="p-4 rounded-xl bg-primary-50/70 border-2 border-primary/25 border-l-4 border-l-primary flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-white border border-primary/20 text-primary shadow-2xs">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2 flex-wrap">
                <span className="font-bold text-textPrimary text-[15px]">{record.fileName}</span>
                <Badge variant={record.verificationStatus} size="sm">
                  {record.verificationStatus === 'provider_verified'
                    ? 'Provider Verified'
                    : record.verificationStatus === 'verified'
                    ? 'Verified'
                    : 'Pending Verification'}
                </Badge>
              </div>
              <p className="text-[13px] text-textSecondary mt-0.5">
                {record.provider} {record.verificationDate && `• Verified on ${record.verificationDate}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onShare && (
              <Button
                variant="outline"
                size="sm"
                leftIcon={<Share2 className="w-3.5 h-3.5" />}
                onClick={() => {
                  onClose();
                  onShare(record);
                }}
              >
                Share
              </Button>
            )}
            <Button
              variant="primary"
              size="sm"
              leftIcon={<Download className="w-3.5 h-3.5" />}
              onClick={() => alert(`Simulating secure download of ${record.fileName}`)}
            >
              Download
            </Button>
          </div>
        </div>

        {/* Tab Switcher */}
        <div className="flex border-b border-borderLight text-[13.5px] font-semibold gap-5">
          <button
            onClick={() => setActiveTab('preview')}
            className={`pb-2.5 transition-colors relative ${
              activeTab === 'preview' ? 'text-primary border-b-2 border-primary font-bold' : 'text-textSecondary hover:text-textPrimary'
            }`}
          >
            Clinical Preview
          </button>
          {record.extractedDetails && (
            <button
              onClick={() => setActiveTab('extracted')}
              className={`pb-2.5 transition-colors relative ${
                activeTab === 'extracted' ? 'text-primary border-b-2 border-primary font-bold' : 'text-textSecondary hover:text-textPrimary'
              }`}
            >
              Extracted Details
            </button>
          )}
          <button
            onClick={() => setActiveTab('timeline')}
            className={`pb-2.5 transition-colors relative ${
              activeTab === 'timeline' ? 'text-primary border-b-2 border-primary font-bold' : 'text-textSecondary hover:text-textPrimary'
            }`}
          >
            Verification History
          </button>
        </div>

        {/* Tab 1: Clinical Preview Content */}
        {activeTab === 'preview' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13.5px]">
              <div className="p-3 rounded-xl bg-emerald-50/60 border border-emerald-200">
                <span className="text-xs font-semibold text-emerald-800 block">Category</span>
                <p className="font-bold text-textPrimary capitalize mt-0.5">{record.category}</p>
              </div>
              <div className="p-3 rounded-xl bg-sky-50/60 border border-sky-200">
                <span className="text-xs font-semibold text-sky-800 block">Uploaded Date</span>
                <p className="font-bold text-textPrimary mt-0.5">{record.uploadDate}</p>
              </div>
              <div className="p-3 rounded-xl bg-amber-50/60 border border-amber-200">
                <span className="text-xs font-semibold text-amber-800 block">Hospital / Provider</span>
                <p className="font-bold text-textPrimary mt-0.5">{record.provider}</p>
              </div>
              <div className="p-3 rounded-xl bg-violet-50/60 border border-violet-200">
                <span className="text-xs font-semibold text-violet-800 block">Doctor Name</span>
                <p className="font-bold text-textPrimary mt-0.5">{record.doctorName || 'Not specified'}</p>
              </div>
            </div>

            {/* Clinical Report Sheet View */}
            <div className="bg-white border-2 border-borderLight border-t-4 border-t-emerald-600 rounded-2xl p-5 text-[13px] text-slate-800 space-y-3.5 shadow-xs">
              <div className="border-b border-borderLight pb-3 flex justify-between items-center gap-3">
                <div>
                  <span className="font-bold text-textPrimary text-base block">{record.provider}</span>
                  <span className="text-xs text-textSecondary">Verified Medical Report Summary</span>
                </div>
                <div className="text-right flex-shrink-0">
                  <span className="text-xs font-bold text-emerald-800 bg-emerald-50 border border-emerald-200 px-3 py-1 rounded-full">
                    Verified Record
                  </span>
                  <p className="text-xs text-textSecondary mt-1">{record.uploadDate}</p>
                </div>
              </div>

              {record.extractedDetails?.testResults ? (
                <div className="space-y-1.5">
                  <div className="grid grid-cols-4 font-bold text-xs uppercase tracking-wide bg-background px-3 py-2 rounded-lg border border-borderLight text-textPrimary">
                    <span>Test Parameter</span>
                    <span className="text-center">Result</span>
                    <span className="text-center">Unit</span>
                    <span className="text-right">Normal Range</span>
                  </div>
                  {record.extractedDetails.testResults.map((t, idx) => (
                    <div
                      key={idx}
                      className={`grid grid-cols-4 text-[13px] items-center px-3 py-2 rounded-lg ${
                        idx % 2 === 1 ? 'bg-background/70' : 'bg-white'
                      }`}
                    >
                      <span className="font-semibold text-textPrimary">{t.parameter}</span>
                      <span className="text-center">
                        <span className="inline-block px-2.5 py-0.5 rounded-full bg-emerald-50 border border-emerald-200 font-bold text-emerald-800">
                          {t.value}
                        </span>
                      </span>
                      <span className="text-center text-textSecondary font-medium">{t.unit}</span>
                      <span className="text-right text-textSecondary font-medium">{t.range}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-8 text-center text-textSecondary">
                  <FileText className="w-10 h-10 mx-auto text-slate-300 mb-2" />
                  <p className="font-medium">Document stored safely in your Health Locker.</p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Tab 2: OCR Extracted Fields */}
        {activeTab === 'extracted' && record.extractedDetails && (
          <div className="space-y-3 text-xs">
            <div className="grid grid-cols-2 gap-3 bg-primary-50 p-4 rounded-xl border border-primary-100">
              <div>
                <span className="text-textSecondary">Extracted Type</span>
                <p className="font-bold text-navy text-sm">{record.extractedDetails.documentType}</p>
              </div>
              <div>
                <span className="text-textSecondary">Issuing Hospital</span>
                <p className="font-bold text-navy text-sm">{record.extractedDetails.hospital}</p>
              </div>
              <div>
                <span className="text-textSecondary">Document Date</span>
                <p className="font-bold text-navy text-sm">{record.extractedDetails.date}</p>
              </div>
              <div>
                <span className="text-textSecondary">Doctor</span>
                <p className="font-bold text-navy text-sm">{record.extractedDetails.doctor}</p>
              </div>
            </div>

            {record.extractedDetails.keyFindings && (
              <div className="bg-white p-4 rounded-xl border border-borderLight">
                <span className="font-bold text-navy block mb-2">Key Diagnostic Findings:</span>
                <ul className="list-disc pl-5 space-y-1 text-textSecondary">
                  {record.extractedDetails.keyFindings.map((finding, i) => (
                    <li key={i}>{finding}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        )}

        {/* Tab 3: Verification Audit History */}
        {activeTab === 'timeline' && (
          <div className="p-4 bg-white rounded-xl border border-borderLight">
            <h4 className="text-xs font-bold uppercase tracking-wider text-textSecondary mb-4">
              Verification History
            </h4>
            <div className="space-y-4">
              {(record.verificationTimeline || [
                { title: 'Uploaded by Patient', timestamp: `${record.uploadDate}, 09:10 AM`, actor: 'Patient Portal', completed: true },
                { title: 'Verification Requested', timestamp: `${record.uploadDate}, 09:36 AM`, actor: 'Automated Provider Dispatch', completed: true },
                { title: 'Verified by Provider', timestamp: record.verificationDate || 'Pending Provider Review', actor: record.provider, completed: record.verificationStatus !== 'pending' },
              ]).map((step, idx) => (
                <div key={idx} className="flex items-start gap-3 relative">
                  <div className="relative z-10 flex items-center justify-center w-6 h-6 rounded-full bg-primary-100 text-primary">
                    <CheckCircle2 className="w-4 h-4 text-primary" />
                  </div>
                  <div>
                    <h5 className="font-bold text-xs text-navy">{step.title}</h5>
                    <p className="text-[11px] text-textSecondary mt-0.5">{step.actor} • {step.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};

