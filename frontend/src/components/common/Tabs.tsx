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
    <div
      className={`bg-surface border-[1.5px] border-borderLight rounded-2xl p-1.5 shadow-card overflow-x-auto hide-scrollbar ${className}`}
    >
      <div role="tablist" aria-orientation="horizontal" className="flex items-center gap-1.5 min-w-max">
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
                group px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold flex items-center gap-2 border transition-all duration-150 select-none
                focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary
                ${
                  isActive
                    ? 'bg-primary text-white border-primary shadow-xs font-bold'
                    : 'bg-surfaceElevated text-textPrimary border-borderLight/90 hover:bg-primary-50 hover:border-primary/40 hover:text-primary'
                }
              `}
            >
              {tab.icon && (
                <span
                  className={`w-4 h-4 flex items-center justify-center transition-colors ${
                    isActive ? 'text-white' : 'text-primary group-hover:text-primary'
                  }`}
                >
                  {tab.icon}
                </span>
              )}
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold tabular-nums ${
                    isActive
                      ? 'bg-white/20 text-white border border-white/25'
                      : 'bg-white text-primary border border-borderLight'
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
