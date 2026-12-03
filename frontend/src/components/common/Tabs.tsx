import React from 'react';

export interface TabItem {
  id: string;
  label: string;
  count?: number;
  icon?: React.ReactNode;
}

export interface TabsProps {
  tabs: TabItem[];
  activeTab: string;
  onChange: (tabId: string) => void;
  className?: string;
}

export const Tabs: React.FC<TabsProps> = ({
  tabs,
  activeTab,
  onChange,
  className = '',
}) => {
  return (
    <div className={`border-b border-borderLight overflow-x-auto hide-scrollbar ${className}`}>
      <div role="tablist" aria-orientation="horizontal" className="flex items-center gap-6 min-w-max">
        {tabs.map((tab) => {
          const isActive = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              role="tab"
              id={`tab-${tab.id}`}
              aria-selected={isActive}
              aria-controls={`tabpanel-${tab.id}`}
              tabIndex={isActive ? 0 : -1}
              onClick={() => onChange(tab.id)}
              className={`
                group pb-3 text-xs sm:text-sm font-bold flex items-center gap-2 border-b-2 transition-all duration-150 select-none
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary rounded-t
                ${
                  isActive
                    ? 'border-primary text-primary font-extrabold'
                    : 'border-transparent text-textSecondary hover:text-navy hover:border-slate-300'
                }
              `}
            >
              {tab.icon && (
                <span className={`w-4 h-4 transition-colors ${isActive ? 'text-primary' : 'text-slate-400 group-hover:text-navy'}`}>
                  {tab.icon}
                </span>
              )}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[10px] px-2 py-0.5 rounded-full font-bold ${
                    isActive ? 'bg-primary-50 text-primary border border-primary/20' : 'bg-slate-100 text-textSecondary'
                  }`}
                >
                  {tab.count}
                </span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
};
