import React, { useState } from 'react';
import { PageHeader } from '../../components/layout/PageHeader';
import { mockTimelineEvents, mockHealthRecords } from '../../data/mockData';
import { TimelineEvent, HealthRecord } from '../../types';
import { DocumentPreviewModal } from '../../components/records/DocumentPreviewModal';
import { Activity, Stethoscope, Pill, Image, Syringe, FileText, Calendar, ChevronRight } from 'lucide-react';

export const UnifiedHealthTimeline: React.FC = () => {
  const [selectedYear, setSelectedYear] = useState<number>(2026);
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(null);

  const icons: Record<string, React.ReactNode> = {
    blood_test: <Activity className="w-4 h-4 text-rose-600" />,
    consultation: <Stethoscope className="w-4 h-4 text-sky-600" />,
    prescription: <Pill className="w-4 h-4 text-amber-600" />,
    xray: <Image className="w-4 h-4 text-purple-600" />,
    vaccination: <Syringe className="w-4 h-4 text-emerald-600" />,
    discharge: <FileText className="w-4 h-4 text-indigo-600" />,
  };

  const bgColors: Record<string, { node: string; cardLeft: string; pill: string; summary: string }> = {
    blood_test: {
      node: 'bg-rose-50 border-rose-500',
      cardLeft: 'border-l-rose-500',
      pill: 'bg-rose-50 text-rose-800 border-rose-200',
      summary: 'bg-rose-50/50 border-rose-200/80 text-textPrimary',
    },
    consultation: {
      node: 'bg-sky-50 border-sky-600',
      cardLeft: 'border-l-sky-600',
      pill: 'bg-sky-50 text-sky-800 border-sky-200',
      summary: 'bg-sky-50/50 border-sky-200/80 text-textPrimary',
    },
    prescription: {
      node: 'bg-amber-50 border-amber-500',
      cardLeft: 'border-l-amber-500',
      pill: 'bg-amber-50 text-amber-800 border-amber-200',
      summary: 'bg-amber-50/50 border-amber-200/80 text-textPrimary',
    },
    xray: {
      node: 'bg-purple-50 border-purple-600',
      cardLeft: 'border-l-purple-600',
      pill: 'bg-purple-50 text-purple-800 border-purple-200',
      summary: 'bg-purple-50/50 border-purple-200/80 text-textPrimary',
    },
    vaccination: {
      node: 'bg-emerald-50 border-emerald-600',
      cardLeft: 'border-l-emerald-600',
      pill: 'bg-emerald-50 text-emerald-800 border-emerald-200',
      summary: 'bg-emerald-50/50 border-emerald-200/80 text-textPrimary',
    },
    discharge: {
      node: 'bg-indigo-50 border-indigo-600',
      cardLeft: 'border-l-indigo-600',
      pill: 'bg-indigo-50 text-indigo-800 border-indigo-200',
      summary: 'bg-indigo-50/50 border-indigo-200/80 text-textPrimary',
    },
  };

  const filteredEvents = mockTimelineEvents.filter(e => e.year === selectedYear);

  const handleOpenRecord = (recordId?: string) => {
    if (recordId) {
      const rec = mockHealthRecords.find(r => r.id === recordId);
      if (rec) setSelectedRecord(rec);
    }
  };

  return (
    <div className="space-y-6 w-full">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <PageHeader
          title="Medical Timeline"
          subtitle="Track your lab tests, doctor consultations, and prescriptions in chronological order"
        />

        {/* Year Selector */}
        <div className="flex items-center gap-1.5 p-1.5 bg-surface border-2 border-borderLight rounded-2xl shadow-xs self-start sm:self-auto">
          {[2026, 2025, 2024].map((year) => (
            <button
              key={year}
              onClick={() => setSelectedYear(year)}
              className={`px-3.5 py-1.5 text-sm font-bold rounded-xl transition-all ${
                selectedYear === year
                  ? 'bg-primary text-white shadow-xs'
                  : 'text-textSecondary hover:text-textPrimary hover:bg-background'
              }`}
            >
              {year}
            </button>
          ))}
        </div>
      </div>

      {/* Chronological Spine — Clearly Visible Primary Vertical Line */}
      <div className="relative pl-7 sm:pl-9 space-y-6 before:absolute before:left-3.5 sm:before:left-4 before:top-3 before:bottom-3 before:w-[3px] before:rounded-full before:bg-primary/40">
        {filteredEvents.map((evt) => {
          const style = bgColors[evt.type] || {
            node: 'bg-background border-borderStrong',
            cardLeft: 'border-l-primary',
            pill: 'bg-background text-textSecondary border-borderLight',
            summary: 'bg-background border-borderLight text-textPrimary',
          };
          return (
          <div key={evt.id} className="relative group">
            {/* Timeline Node Point */}
            <div
              className={`absolute -left-7 sm:-left-9 top-2 w-7 sm:w-8 h-7 sm:h-8 rounded-full border-2 flex items-center justify-center shadow-xs transition-transform group-hover:scale-110 ${style.node}`}
            >
              {icons[evt.type] || <Activity className="w-4 h-4" />}
            </div>

            {/* Event Card */}
            <div
              onClick={() => handleOpenRecord(evt.recordId)}
              className={`bg-surface rounded-2xl border-2 border-borderLight border-l-4 ${style.cardLeft} p-5 sm:p-6 shadow-card hover:shadow-elevated hover:-translate-y-0.5 transition-all cursor-pointer space-y-3 ml-2`}
            >
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[13px] font-bold text-primary flex items-center gap-1.5">
                  <Calendar className="w-4 h-4" />
                  {evt.date}
                </span>
                <span className={`text-xs uppercase font-bold tracking-wider px-3 py-0.5 rounded-full border ${style.pill}`}>
                  {evt.type.replace('_', ' ')}
                </span>
              </div>

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h4 className="text-base sm:text-lg font-bold text-textPrimary group-hover:text-primary transition-colors">
                    {evt.title}
                  </h4>
                  <p className="text-[13.5px] font-medium text-textSecondary mt-0.5">
                    {evt.provider} {evt.doctor && `• Attending: ${evt.doctor}`}
                  </p>
                </div>
                {evt.recordId && (
                  <span className="p-1.5 rounded-lg text-primary bg-primary-50/70 border border-primary/20">
                    <ChevronRight className="w-4 h-4" />
                  </span>
                )}
              </div>

              <p className={`text-[13.5px] p-3.5 rounded-xl border leading-relaxed font-medium ${style.summary}`}>
                {evt.summary}
              </p>
            </div>
          </div>
          );
        })}
      </div>

      {/* Record Preview Modal if clicked */}
      <DocumentPreviewModal
        record={selectedRecord}
        isOpen={!!selectedRecord}
        onClose={() => setSelectedRecord(null)}
      />
    </div>
  );
};

