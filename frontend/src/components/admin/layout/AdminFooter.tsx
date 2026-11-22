import React from 'react';
import { ShieldCheck, Activity, Lock } from 'lucide-react';

export const AdminFooter: React.FC = () => {
  return (
    <footer className="h-10 sm:h-11 flex-shrink-0 z-30 w-full border-t border-slate-200/80 bg-white/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 flex items-center justify-between text-[11px] sm:text-xs text-textSecondary select-none transition-colors">
      {/* Left: Platform Identity */}
      <div className="flex items-center gap-2 truncate">
        <span className="font-bold text-navy truncate">
          AAROVYA
        </span>
        <span className="hidden sm:inline text-slate-400">·</span>
        <span className="hidden sm:inline truncate text-slate-500">
          National Unified Digital Health Locker & Healthcare Coordination Platform
        </span>
      </div>

      {/* Center: Compliance Badges (Desktop) */}
      <div className="hidden lg:flex items-center gap-3 text-slate-500">
        <span className="flex items-center gap-1 font-medium">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" />
          ABDM Certified
        </span>
        <span className="text-slate-300">•</span>
        <span className="flex items-center gap-1 font-medium">
          <Lock className="w-3.5 h-3.5 text-blue-600" />
          AES-256-GCM Vault
        </span>
        <span className="text-slate-300">•</span>
        <span className="font-medium">
          HIPAA & DPDP Compliant
        </span>
      </div>

      {/* Right: Telemetry & Version */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
          <span>Uptime: 99.98%</span>
        </div>
        <span className="hidden md:inline font-mono text-[10px] text-slate-400">
          v2.4.0 (Enterprise)
        </span>
      </div>
    </footer>
  );
};
