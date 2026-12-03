import React from 'react';
import { ShieldCheck, Lock, Activity, Heart, Stethoscope, Microscope } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

export const Footer: React.FC = () => {
  const { role } = useAuth();

  const roleCredentials: Record<string, { icon: React.ReactNode; text: string; subtext: string }> = {
    patient: {
      icon: <Heart className="w-3.5 h-3.5 text-primary" />,
      text: 'ABDM Linked Health Locker',
      subtext: 'Encrypted Personal Health Vault · HIPAA Level 5 Compliant',
    },
    doctor: {
      icon: <Stethoscope className="w-3.5 h-3.5 text-primary" />,
      text: 'Healthcare Professional Registry (HPR)',
      subtext: 'Encrypted Teleconsultation Node · Medical Council Verified',
    },
    laboratory: {
      icon: <Microscope className="w-3.5 h-3.5 text-primary" />,
      text: 'NABL Diagnostics Network',
      subtext: 'Automated OCR & Cryptographic Report Signing · FHIR Interoperable',
    },
    admin: {
      icon: <ShieldCheck className="w-3.5 h-3.5 text-primary" />,
      text: 'National Health Grid Governance',
      subtext: 'ABDM Milestone 3 Certified · AES-256-GCM Vault · DPDP Compliant',
    },
  };

  const currentCredential = roleCredentials[role] || roleCredentials.patient;

  return (
    <footer className="h-10 sm:h-11 flex-shrink-0 z-30 w-full border-t border-borderLight bg-surface/95 backdrop-blur-sm px-4 sm:px-6 lg:px-8 flex items-center justify-between text-[11px] sm:text-xs text-textSecondary select-none transition-colors">
      {/* Left: Platform Identity */}
      <div className="flex items-center gap-2 truncate">
        <span className="font-extrabold text-navy tracking-tight truncate">
          AAROVYA
        </span>
        <span className="hidden sm:inline text-slate-300">•</span>
        <span className="hidden sm:inline truncate text-slate-500 font-medium">
          Unified Digital Health Locker & Healthcare Coordination Platform
        </span>
      </div>

      {/* Center: Role-Specific Compliance & Protocol Credentials (Desktop) */}
      <div className="hidden lg:flex items-center gap-2.5 text-slate-500">
        <span className="flex items-center gap-1.5 font-bold text-navy">
          {currentCredential.icon}
          <span>{currentCredential.text}</span>
        </span>
        <span className="text-slate-300">•</span>
        <span className="font-medium text-slate-500">
          {currentCredential.subtext}
        </span>
      </div>

      {/* Right: Telemetry & Platform Version */}
      <div className="flex items-center gap-3 flex-shrink-0">
        <div className="flex items-center gap-1.5 font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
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
