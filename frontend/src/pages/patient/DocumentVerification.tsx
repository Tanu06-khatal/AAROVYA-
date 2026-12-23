import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { Badge } from '../../components/common/Badge';
import { Button } from '../../components/common/Button';
import { mockHealthRecords } from '../../data/mockData';
import { HealthRecord } from '../../types';
import { ShieldCheck, CheckCircle2, Clock, Building2, Send, History, FileText, ArrowRight } from 'lucide-react';
import { useNotifications } from '../../context/NotificationContext';
import { HealthRecordService } from '../../services/api';

export const DocumentVerification: React.FC = () => {
  const [records, setRecords] = useState<HealthRecord[]>(mockHealthRecords);
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord>(mockHealthRecords[0]);
  const [requestingId, setRequestingId] = useState<string | null>(null);
  const { showToast } = useNotifications();

  const handleRequestVerification = async (recordId: string) => {
    setRequestingId(recordId);
    await HealthRecordService.requestVerification(recordId);
    setRecords(prev =>
      prev.map(r => r.id === recordId ? { ...r, verificationStatus: 'pending' } : r)
    );
    setRequestingId(null);
    showToast('Verification request dispatched to provider lab queue', 'success');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Lab Reports & Document Verification"
        subtitle="Track verification status of your uploaded medical reports and diagnostic records"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
        {/* Left: Featured Verification Showcase */}
        <div className="lg:col-span-6 aarovya-card h-full p-6 space-y-5 border-2 border-borderStrong/60 border-t-4 border-t-primary">
          <div className="border-b border-borderLight pb-4 flex items-center justify-between">
            <h2 className="type-section-heading">Document Details</h2>
            <Badge variant={selectedRecord.verificationStatus} size="sm">
              {selectedRecord.verificationStatus === 'provider_verified'
                ? 'Provider Verified'
                : selectedRecord.verificationStatus === 'verified'
                ? 'Verified'
                : 'Pending Verification'}
            </Badge>
          </div>

          <div className="flex items-start gap-4 p-4 rounded-xl bg-sky-50/50 border-2 border-sky-200 border-l-4 border-l-sky-600">
            <div className="p-3 rounded-xl bg-white text-sky-700 border border-sky-200 flex-shrink-0">
              <FileText className="w-7 h-7" />
            </div>
            <div className="min-w-0">
              <h3 className="type-card-heading truncate">{selectedRecord.fileName}</h3>
              <p className="text-sm text-textSecondary mt-0.5">
                {selectedRecord.category.charAt(0).toUpperCase() + selectedRecord.category.slice(1)} · {selectedRecord.fileSize}
              </p>
            </div>
          </div>

          {/* Provider Verification Banner */}
          <div
            className={`p-4 rounded-xl border-2 border-l-4 flex items-start gap-3 ${
              selectedRecord.verificationStatus === 'pending'
                ? 'bg-amber-50/70 border-amber-200 border-l-amber-500'
                : 'bg-emerald-50/70 border-emerald-200 border-l-emerald-600'
            }`}
          >
            <ShieldCheck
              className={`w-5 h-5 flex-shrink-0 mt-0.5 ${
                selectedRecord.verificationStatus === 'pending' ? 'text-warning' : 'text-primary'
              }`}
            />
            <div>
              <h4 className="font-semibold text-textPrimary text-sm">
                {selectedRecord.verificationStatus === 'pending' ? 'Awaiting Provider Review' : 'Provider Verified'}
              </h4>
              <p className="text-sm text-textSecondary mt-0.5 leading-relaxed">
                {selectedRecord.verificationStatus === 'pending' ? (
                  <>Submitted to <strong>{selectedRecord.provider}</strong>.</>
                ) : (
                  <>
                    Verified by <strong>{selectedRecord.provider}</strong>
                    {selectedRecord.verificationDate ? ` on ${selectedRecord.verificationDate}` : ''}.
                  </>
                )}
              </p>
            </div>
          </div>

          {/* Verification Timeline */}
          <div className="space-y-4 pt-1">
            <h4 className="text-xs font-semibold uppercase tracking-wider text-textSecondary">
              Verification Audit Timeline
            </h4>

            <div className="relative pl-6 space-y-5 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-borderLight">
              <div className="relative">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center ring-4 ring-white">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h5 className="text-sm font-semibold text-textPrimary">Uploaded by Patient</h5>
                  <p className="text-xs text-textSecondary">{selectedRecord.uploadDate} · Document uploaded</p>
                </div>
              </div>

              <div className="relative">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-primary text-white flex items-center justify-center ring-4 ring-white">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h5 className="text-sm font-semibold text-textPrimary">Verification Requested</h5>
                  <p className="text-xs text-textSecondary">Sent to {selectedRecord.provider}</p>
                </div>
              </div>

              <div className="relative">
                <div
                  className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full text-white flex items-center justify-center ring-4 ring-white ${
                    selectedRecord.verificationStatus === 'pending' ? 'bg-amber-500' : 'bg-success'
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" />
                </div>
                <div>
                  <h5 className="text-sm font-semibold text-textPrimary">
                    {selectedRecord.verificationStatus === 'pending' ? 'Pending Provider Verification' : 'Verified by Provider'}
                  </h5>
                  <p className="text-xs text-textSecondary">
                    {selectedRecord.verificationDate || 'Awaiting review'}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: All Records Verification Queue */}
        <div className="lg:col-span-6 aarovya-card p-6 space-y-4 border-2 border-borderStrong/60 border-t-4 border-t-sky-600">
          <div className="flex items-center justify-between pb-3 border-b border-borderLight">
            <h2 className="type-section-heading">All Health Records</h2>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-sky-50 border border-sky-200 text-sky-800">{records.length} documents</span>
          </div>

          <div className="space-y-3 max-h-[520px] overflow-y-auto pr-1">
            {records.map((rec) => {
              const isSelected = selectedRecord.id === rec.id;
              const leftColor =
                rec.verificationStatus === 'pending'
                  ? 'border-l-amber-500'
                  : rec.verificationStatus === 'rejected'
                  ? 'border-l-rose-600'
                  : rec.verificationStatus === 'provider_verified'
                  ? 'border-l-sky-600'
                  : 'border-l-emerald-600';
              return (
                <div
                  key={rec.id}
                  onClick={() => setSelectedRecord(rec)}
                  className={`p-4 rounded-xl border-2 border-l-4 ${leftColor} transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                    isSelected
                      ? 'border-primary bg-primary-50/60 ring-2 ring-primary/25 shadow-card'
                      : 'border-borderLight bg-white hover:border-borderStrong hover:bg-background/60'
                  }`}
                >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-navy text-xs sm:text-sm truncate">{rec.title}</span>
                  </div>
                  <p className="text-[11px] text-textSecondary mt-0.5">
                    {rec.provider} • {rec.uploadDate}
                  </p>
                </div>

                <div className="flex items-center gap-2 self-end sm:self-auto flex-shrink-0">
                  <Badge variant={rec.verificationStatus} size="sm">
                    {rec.verificationStatus === 'provider_verified'
                      ? 'Provider Verified'
                      : rec.verificationStatus === 'verified'
                      ? 'Verified'
                      : 'Pending'}
                  </Badge>

                  {rec.verificationStatus === 'pending' && (
                    <Button
                      variant="primary"
                      size="sm"
                      isLoading={requestingId === rec.id}
                      onClick={(e) => {
                        e.stopPropagation();
                        handleRequestVerification(rec.id);
                      }}
                    >
                      Request Provider Stamp
                    </Button>
                  )}
                </div>
              </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};

