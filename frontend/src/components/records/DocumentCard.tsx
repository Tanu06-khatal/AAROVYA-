import React from 'react';
import { FileText, Eye, Share2, Calendar } from 'lucide-react';
import { HealthRecord } from '../../types';
import { Badge } from '../common/Badge';

interface DocumentCardProps {
  record: HealthRecord;
  onView: (record: HealthRecord) => void;
  onShare?: (record: HealthRecord) => void;
  onVerify?: (record: HealthRecord) => void;
  footerActions?: React.ReactNode;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  record,
  onView,
  onShare,
  footerActions,
}) => {
  const categoryColors: Record<
    string,
    { badge: string; topBorder: string; iconBg: string; metaBg: string }
  > = {
    reports: {
      badge: 'text-emerald-900 bg-emerald-100 border-emerald-300',
      topBorder: 'border-t-emerald-600',
      iconBg: 'bg-emerald-100 text-emerald-700 border-emerald-300',
      metaBg: 'bg-emerald-50/85 border-emerald-200',
    },
    prescriptions: {
      badge: 'text-sky-900 bg-sky-100 border-sky-300',
      topBorder: 'border-t-sky-600',
      iconBg: 'bg-sky-100 text-sky-700 border-sky-300',
      metaBg: 'bg-sky-50/85 border-sky-200',
    },
    consultations: {
      badge: 'text-indigo-900 bg-indigo-100 border-indigo-300',
      topBorder: 'border-t-indigo-600',
      iconBg: 'bg-indigo-100 text-indigo-700 border-indigo-300',
      metaBg: 'bg-indigo-50/85 border-indigo-200',
    },
    discharge: {
      badge: 'text-purple-900 bg-purple-100 border-purple-300',
      topBorder: 'border-t-purple-600',
      iconBg: 'bg-purple-100 text-purple-700 border-purple-300',
      metaBg: 'bg-purple-50/85 border-purple-200',
    },
    vaccination: {
      badge: 'text-teal-900 bg-teal-100 border-teal-300',
      topBorder: 'border-t-teal-600',
      iconBg: 'bg-teal-100 text-teal-700 border-teal-300',
      metaBg: 'bg-teal-50/85 border-teal-200',
    },
    insurance: {
      badge: 'text-amber-900 bg-amber-100 border-amber-300',
      topBorder: 'border-t-amber-500',
      iconBg: 'bg-amber-100 text-amber-700 border-amber-300',
      metaBg: 'bg-amber-50/85 border-amber-200',
    },
  };

  const catStyle = categoryColors[record.category] || {
    badge: 'text-slate-800 bg-slate-100 border-slate-300',
    topBorder: 'border-t-primary',
    iconBg: 'bg-primary-50 text-primary border-borderLight',
    metaBg: 'bg-surfaceElevated border-borderLight',
  };

  return (
    <div
      className={`!bg-white rounded-2xl border-[1.5px] border-borderLight border-t-4 ${catStyle.topBorder} p-4 shadow-card hover:shadow-elevated hover:border-primary/50 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between h-full group`}
    >
      <div>
        {/* Top Badges */}
        <div className="flex items-center justify-between gap-2 mb-2.5">
          <span
            className={`text-[11.5px] font-bold px-2 py-0.5 rounded-full border capitalize ${catStyle.badge}`}
          >
            {record.category}
          </span>

          <Badge variant={record.verificationStatus} size="sm">
            {record.verificationStatus === 'provider_verified'
              ? 'Provider Verified'
              : record.verificationStatus === 'verified'
              ? 'Verified'
              : 'Pending'}
          </Badge>
        </div>

        {/* Title and Icon */}
        <div className="flex items-start gap-2.5">
          <div className={`p-2 rounded-lg border flex-shrink-0 ${catStyle.iconBg}`}>
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0 flex-1">
            <h4
              onClick={() => onView(record)}
              className="text-sm font-bold text-textPrimary hover:text-primary cursor-pointer line-clamp-1 leading-snug transition-colors"
              title={record.title}
            >
              {record.title}
            </h4>
            <p className="text-xs text-textSecondary truncate mt-0.5">
              {record.fileName} • {record.fileSize}
            </p>
          </div>
        </div>

        {/* Metadata Details */}
        <div className={`mt-3 p-2.5 rounded-xl border ${catStyle.metaBg} space-y-1 text-xs`}>
          <p className="truncate text-textPrimary font-semibold">{record.provider}</p>
          <div className="flex items-center justify-between text-[11.5px] text-textSecondary">
            <span className="flex items-center gap-1">
              <Calendar className="w-3 h-3" />
              {record.uploadDate}
            </span>
            {record.doctorName && <span className="truncate font-medium">{record.doctorName}</span>}
          </div>
        </div>
      </div>

      {/* Card Action Buttons */}
      <div className="mt-3 pt-2.5 border-t border-borderLight space-y-2">
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => onView(record)}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold text-white bg-primary hover:bg-primary-hover transition-colors"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>View</span>
          </button>

          {onShare && (
            <button
              type="button"
              onClick={() => onShare(record)}
              className="flex-1 flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg text-xs font-bold text-textPrimary hover:text-primary bg-surfaceElevated hover:bg-primary-50 border border-borderStrong/60 transition-colors"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Share</span>
            </button>
          )}
        </div>

        {footerActions && (
          <div className="flex items-center justify-between pt-2 border-t border-borderLight/70 text-[11.5px] text-textSecondary">
            {footerActions}
          </div>
        )}
      </div>
    </div>
  );
};

