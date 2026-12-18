import React from 'react';
import { useAuth } from '../../context/AuthContext';
import { useLanguage } from '../../context/LanguageContext';

export const Footer: React.FC = () => {
  const { role } = useAuth();
  const { tr } = useLanguage();

  const portalLabel =
    role === 'doctor'
      ? 'Doctor Workspace'
      : role === 'laboratory'
      ? 'Laboratory Portal'
      : role === 'admin'
      ? 'Administrator Console'
      : 'Patient Portal';

  return (
    <footer className="h-10 flex-shrink-0 z-20 w-full border-t border-borderLight bg-surface px-4 sm:px-6 flex items-center justify-between text-[12px] leading-[1.5] text-textSecondary select-none">
      <div className="flex items-center gap-2 truncate">
        <span className="font-semibold text-textPrimary">AAROVYA</span>
        <span className="hidden sm:inline text-textMuted">·</span>
        <span className="hidden sm:inline truncate">
          {tr('Unified Digital Health Locker & Healthcare Coordination Platform')}
        </span>
      </div>

      <div className="flex items-center gap-3 flex-shrink-0">
        <span className="text-textMuted">{tr(portalLabel)}</span>
      </div>
    </footer>
  );
};
