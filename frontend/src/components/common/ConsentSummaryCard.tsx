import React from 'react';
import { Lock, ShieldCheck, Clock, Trash2 } from 'lucide-react';
import { Button } from './Button';

export interface ConsentSummaryProps {
  id: string;
  entityName: string;
  entityRole: string;
  accessItems: string[];
  grantedDate: string;
  expiresDate: string;
  status: 'active' | 'revoked' | 'expired';
  onRevoke?: (id: string) => void;
  className?: string;
}

export const ConsentSummaryCard: React.FC<ConsentSummaryProps> = ({
  id,
  entityName,
  entityRole,
  accessItems,
  grantedDate,
  expiresDate,
  status,
  onRevoke,
  className = '',
}) => {
  const isRevoked = status === 'revoked';

  return (
    <div
      className={`bg-white rounded-2xl border border-borderLight p-4 sm:p-5 shadow-card hover:shadow-card-hover transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${className}`}
    >
      <div className="space-y-2">
        <div className="flex items-center gap-2.5 flex-wrap">
          <h4 className="font-extrabold text-navy text-sm sm:text-base">{entityName}</h4>
          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 border border-slate-200">
            {entityRole}
          </span>
          <span
            className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
              status === 'active'
                ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                : 'bg-rose-50 text-rose-700 border-rose-200'
            }`}
          >
            {status === 'active' ? '● Active Consent' : '○ Revoked'}
          </span>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap text-xs">
          <span className="text-textSecondary text-[11px] font-medium">Scope:</span>
          {accessItems.map((item, idx) => (
            <span
              key={idx}
              className="font-bold text-primary bg-primary-50 px-2 py-0.5 rounded-md border border-borderLight text-[11px]"
            >
              {item}
            </span>
          ))}
        </div>

        <div className="flex items-center gap-4 text-[11px] text-textSecondary pt-1">
          <span className="flex items-center gap-1">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
            <span>Granted: {grantedDate}</span>
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-slate-400" />
            <span>Expires: {expiresDate}</span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 self-end sm:self-center">
        {status === 'active' && onRevoke && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onRevoke(id)}
            leftIcon={<Trash2 className="w-3.5 h-3.5 text-danger" />}
            className="text-danger hover:bg-rose-50 hover:border-danger/30"
          >
            Revoke Access
          </Button>
        )}
      </div>
    </div>
  );
};
