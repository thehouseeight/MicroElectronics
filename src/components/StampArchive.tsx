import React, { useMemo, useState } from 'react';
import { X } from 'lucide-react';
import {
  PASSPORT_STAMPS,
  type BuilderPassportProfile,
  type PassportStamp,
  type StampCategory,
} from '../data/wrappedData';
import { filterStampsByCategory } from '../utils/presentation';
import { playSound } from '../utils/soundscape';
import { StampCard } from './StampCard';

interface StampArchiveProps {
  profile: BuilderPassportProfile;
  selectedStamp: PassportStamp | null;
  onSelectStamp: (stamp: PassportStamp | null) => void;
  soundEnabled: boolean;
}

const FILTER_OPTIONS: { id: StampCategory; label: string }[] = [
  { id: 'all', label: 'All Stamps' },
  { id: 'milestones', label: 'Milestones' },
  { id: 'late-night', label: 'Late Night' },
  { id: 'multimodal', label: 'Multimodal' },
];

export const StampArchive: React.FC<StampArchiveProps> = ({
  profile,
  selectedStamp,
  onSelectStamp,
  soundEnabled,
}) => {
  const [activeFilter, setActiveFilter] = useState<StampCategory>('all');

  const syncedStamps = useMemo(
    () =>
      PASSPORT_STAMPS.map((stamp) =>
        stamp.id === 'stamp-03'
          ? {
              ...stamp,
              serial: `${profile.appsShipped} APPS · 26`,
              metricValue: String(profile.appsShipped),
            }
          : stamp,
      ),
    [profile.appsShipped],
  );

  const visibleStamps = useMemo(
    () => filterStampsByCategory(syncedStamps, activeFilter),
    [syncedStamps, activeFilter],
  );

  const handleSelect = (stamp: PassportStamp) => {
    playSound('stamp', soundEnabled);
    onSelectStamp(stamp);
  };

  return (
    <section id="stamps" className="max-w-[1200px] mx-auto px-6 py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-mono-tabular text-zinc-400">04. Every Build, Stamped</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
            Collector stamps issued across your 2026 milestones.
          </h2>
        </div>

        <div
          role="group"
          aria-label="Filter stamps by category"
          className="inline-flex items-center gap-1 p-1 rounded-lg bg-[#0e0f14] border border-white/[0.08] self-start md:self-auto"
        >
          {FILTER_OPTIONS.map((opt) => {
            const active = opt.id === activeFilter;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => {
                  playSound('click', soundEnabled);
                  setActiveFilter(opt.id);
                }}
                aria-pressed={active}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
                  active
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {visibleStamps.map((stamp) => (
          <StampCard
            key={stamp.id}
            stamp={stamp}
            isActive={selectedStamp?.id === stamp.id}
            onSelect={handleSelect}
          />
        ))}
      </div>

      {/* Stamp Detail Inspection Panel */}
      {selectedStamp && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Stamp details for ${selectedStamp.title}`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
          onClick={() => onSelectStamp(null)}
        >
          <div
            className="w-full max-w-2xl rounded-2xl border border-white/[0.1] bg-[#0e0f14] p-6 sm:p-8 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="flex items-center gap-2 text-xs font-mono-tabular text-zinc-400">
                  <span>{selectedStamp.serial}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedStamp.issuedDate}</span>
                  <span aria-hidden="true">·</span>
                  <span>{selectedStamp.postmarkCity}</span>
                </div>
                <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                  {selectedStamp.title}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => {
                  playSound('click', soundEnabled);
                  onSelectStamp(null);
                }}
                aria-label="Close stamp details"
                className="w-10 h-10 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 flex items-center justify-center transition-colors shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>

            <div className="mt-6 grid grid-cols-1 sm:grid-cols-12 gap-6 items-center">
              <div className="sm:col-span-5 max-w-[220px] mx-auto w-full">
                <StampCard stamp={selectedStamp} compact />
              </div>

              <div className="sm:col-span-7 space-y-5">
                <p className="text-sm sm:text-base text-zinc-300 leading-relaxed">
                  {selectedStamp.story}
                </p>

                <div className="grid grid-cols-2 gap-4 pt-4 border-t border-white/[0.08]">
                  <div>
                    <div className="text-xs text-zinc-400">{selectedStamp.metricLabel}</div>
                    <div className="mt-1 font-display text-2xl font-semibold text-white font-mono-tabular">
                      {selectedStamp.metricValue}
                    </div>
                  </div>
                  <div>
                    <div className="text-xs text-zinc-400">Primary Model</div>
                    <div className="mt-1 text-sm font-medium text-white">
                      {selectedStamp.modelUsed}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
