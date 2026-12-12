import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  FileText,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import {
  DEFAULT_HOURLY_ACTIVITY,
  MODEL_MASTERY_STATS,
  PASSPORT_STAMPS,
  PRESENTATION_SLIDES,
  type BuilderPassportProfile,
  type PassportStamp,
} from '../data/wrappedData';
import {
  buildHourlySeriesForPeak,
  buildPassportMrzLines,
  clampSlideIndex,
  formatCompactNumber,
  formatHourLabel,
} from '../utils/presentation';
import { playSound } from '../utils/soundscape';
import { StampCard } from './StampCard';

interface PresentationDeckModalProps {
  isOpen: boolean;
  profile: BuilderPassportProfile;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onClose: () => void;
  onInspectStamp: (stamp: PassportStamp) => void;
}

export const PresentationDeckModal: React.FC<PresentationDeckModalProps> = ({
  isOpen,
  profile,
  soundEnabled,
  onToggleSound,
  onClose,
  onInspectStamp,
}) => {
  const [slideIndex, setSlideIndex] = useState(0);
  const [showNotes, setShowNotes] = useState(false);

  const totalSlides = PRESENTATION_SLIDES.length;
  const activeSlide = PRESENTATION_SLIDES[slideIndex] || PRESENTATION_SLIDES[0];

  const hourlySeries = useMemo(
    () => buildHourlySeriesForPeak(DEFAULT_HOURLY_ACTIVITY, profile.peakHour, profile.promptsSent),
    [profile.peakHour, profile.promptsSent],
  );
  const [mrz1, mrz2] = useMemo(() => buildPassportMrzLines(profile), [profile]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        playSound('click', soundEnabled);
        onClose();
      } else if (e.key === 'ArrowRight' || e.key === ' ') {
        e.preventDefault();
        setSlideIndex((prev) => {
          const next = clampSlideIndex(prev + 1, totalSlides);
          if (next !== prev) playSound('pageTurn', soundEnabled);
          return next;
        });
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        setSlideIndex((prev) => {
          const next = clampSlideIndex(prev - 1, totalSlides);
          if (next !== prev) playSound('pageTurn', soundEnabled);
          return next;
        });
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [isOpen, onClose, soundEnabled, totalSlides]);

  if (!isOpen) return null;

  const goTo = (index: number) => {
    const next = clampSlideIndex(index, totalSlides);
    setSlideIndex(next);
    playSound('pageTurn', soundEnabled);
  };

  const maxPrompts = Math.max(...hourlySeries.map((pt) => pt.prompts), 1);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Interactive Presentation Deck"
      className="fixed inset-0 z-50 bg-[#050507] text-white flex flex-col justify-between"
    >
      {/* Top presenter toolbar */}
      <div className="border-b border-white/[0.08] px-6 h-14 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-3 text-xs font-mono-tabular text-zinc-400">
          <span className="text-white font-semibold">{profile.builderName}</span>
          <span aria-hidden="true">·</span>
          <span>
            Slide {String(slideIndex + 1).padStart(2, '0')} / {String(totalSlides).padStart(2, '0')}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? 'Mute sound effects' : 'Unmute sound effects'}
            aria-pressed={soundEnabled}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            {soundEnabled ? (
              <Volume2 className="w-3.5 h-3.5 text-[#60A5FA]" aria-hidden="true" />
            ) : (
              <VolumeX className="w-3.5 h-3.5 text-zinc-400" aria-hidden="true" />
            )}
            <span>{soundEnabled ? 'Sound On' : 'Muted'}</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('click', soundEnabled);
              setShowNotes((prev) => !prev);
            }}
            aria-pressed={showNotes}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
              showNotes
                ? 'bg-[#4285F4]/20 text-[#60A5FA] border border-[#4285F4]/40'
                : 'bg-white/[0.06] text-zinc-300 hover:bg-white/[0.12]'
            }`}
          >
            <FileText className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Notes</span>
          </button>

          <button
            type="button"
            onClick={() => {
              playSound('click', soundEnabled);
              onClose();
            }}
            aria-label="Exit presentation mode"
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <X className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Exit</span>
          </button>
        </div>
      </div>

      {/* Main Slide Canvas */}
      <div className="flex-1 overflow-y-auto px-6 py-8 sm:py-12 flex items-center justify-center">
        <div className="w-full max-w-5xl">
          <div className="text-xs font-mono-tabular text-[#60A5FA]">
            Chapter {activeSlide.chapterNumber}
          </div>
          <h2 className="mt-2 font-display text-3xl sm:text-5xl font-semibold tracking-tight text-white">
            {activeSlide.title}
          </h2>
          <p className="mt-3 text-base text-zinc-400 max-w-2xl">
            {activeSlide.subtitle}
          </p>

          <div className="mt-8">
            {slideIndex === 0 && (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="rounded-xl border border-white/[0.08] bg-[#0d0e14] p-6">
                  <div className="text-xs text-zinc-400">Apps Shipped</div>
                  <div className="mt-2 font-display text-4xl font-semibold font-mono-tabular">
                    {profile.appsShipped}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#0d0e14] p-6">
                  <div className="text-xs text-zinc-400">Prompts Sent</div>
                  <div className="mt-2 font-display text-4xl font-semibold font-mono-tabular">
                    {formatCompactNumber(profile.promptsSent)}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#0d0e14] p-6">
                  <div className="text-xs text-zinc-400">Active Days</div>
                  <div className="mt-2 font-display text-4xl font-semibold font-mono-tabular">
                    {profile.activeDays}
                  </div>
                </div>
                <div className="rounded-xl border border-white/[0.08] bg-[#0d0e14] p-6">
                  <div className="text-xs text-zinc-400">Longest Streak</div>
                  <div className="mt-2 font-display text-4xl font-semibold font-mono-tabular">
                    {profile.longestStreakDays}d
                  </div>
                </div>
              </div>
            )}

            {slideIndex === 1 && (
              <div className="rounded-xl border border-white/[0.08] bg-[#0d0e14] p-6">
                <div className="flex items-center justify-between text-xs font-mono-tabular text-zinc-400 mb-6">
                  <span>24-HOUR PROMPT CADENCE</span>
                  <span>PEAK: {formatHourLabel(profile.peakHour)}</span>
                </div>
                <div className="grid grid-cols-12 sm:grid-cols-24 gap-1.5 items-end h-44">
                  {hourlySeries.map((pt) => {
                    const pct = Math.max(12, Math.round((pt.prompts / maxPrompts) * 100));
                    const isPeak = pt.hour === profile.peakHour;
                    return (
                      <div key={pt.hour} className="h-full flex flex-col items-center justify-end gap-1.5">
                        <div className="w-full flex-1 flex items-end">
                          <div
                            className={`w-full rounded-t ${
                              isPeak ? 'bg-[#F59E0B]' : 'bg-[#4285F4]/60'
                            }`}
                            style={{ height: `${pct}%` }}
                          />
                        </div>
                        <span className="text-[10px] font-mono-tabular text-zinc-500">
                          {pt.hour % 4 === 0 ? pt.hour : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {slideIndex === 2 && (
              <div className="space-y-3">
                {MODEL_MASTERY_STATS.map((model) => (
                  <div
                    key={model.id}
                    className="rounded-xl border border-white/[0.08] bg-[#0d0e14] p-4"
                  >
                    <div className="flex items-center justify-between text-sm">
                      <span className="font-semibold text-white">{model.name}</span>
                      <span className="font-mono-tabular text-zinc-300">
                        {model.sharePercent}% · {formatCompactNumber(model.prompts)} prompts
                      </span>
                    </div>
                    <div className="mt-2.5 h-2 rounded-full bg-white/[0.06] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${model.sharePercent}%`,
                          backgroundColor: model.accentHex,
                        }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            )}

            {slideIndex === 3 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6">
                {PASSPORT_STAMPS.slice(0, 3).map((stamp) => (
                  <StampCard
                    key={stamp.id}
                    stamp={stamp}
                    onSelect={(selected) => {
                      playSound('stamp', soundEnabled);
                      onInspectStamp(selected);
                    }}
                  />
                ))}
              </div>
            )}

            {slideIndex === 4 && (
              <div className="rounded-2xl border border-white/[0.12] bg-[#0e1017] p-6 sm:p-8 grid grid-cols-1 md:grid-cols-2 gap-8">
                <div>
                  <div className="text-xs font-mono-tabular text-zinc-400">
                    OFFICIAL RECORD · {profile.passportNumber}
                  </div>
                  <div className="mt-3 font-display text-3xl font-semibold text-white">
                    {profile.builderName}
                  </div>
                  <div className="mt-1 text-sm font-mono-tabular text-[#60A5FA]">
                    {profile.handle} · {profile.archetype}
                  </div>
                  <p className="mt-4 text-sm text-zinc-300 leading-relaxed">
                    {profile.archetypeNote}
                  </p>
                </div>
                <div className="flex flex-col justify-between border-t md:border-t-0 md:border-l border-white/10 pt-6 md:pt-0 md:pl-8">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div>
                      <div className="text-xs text-zinc-400">Peak Velocity</div>
                      <div className="mt-1 font-mono-tabular font-semibold text-white">
                        {formatHourLabel(profile.peakHour)}
                      </div>
                    </div>
                    <div>
                      <div className="text-xs text-zinc-400">Anchor Model</div>
                      <div className="mt-1 font-semibold text-white">{profile.topModel}</div>
                    </div>
                  </div>
                  <div className="mt-6 pt-4 border-t border-white/10 font-mono-tabular text-[11px] text-zinc-400 break-all">
                    <div>{mrz1}</div>
                    <div>{mrz2}</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {showNotes && (
            <div className="mt-6 rounded-xl border border-white/[0.08] bg-[#0b0c10] p-4 text-sm text-zinc-300">
              <span className="text-xs font-mono-tabular text-zinc-400 mr-2">Presenter Note:</span>
              {activeSlide.speakerNotes}
            </div>
          )}
        </div>
      </div>

      {/* Bottom deck controls */}
      <div className="border-t border-white/[0.08] px-6 py-4 flex items-center justify-between gap-4 shrink-0">
        <div className="flex items-center gap-1.5">
          {PRESENTATION_SLIDES.map((s, idx) => (
            <button
              key={s.id}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Go to slide ${idx + 1}: ${s.title}`}
              className={`h-2 rounded-full transition-all cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
                idx === slideIndex ? 'w-8 bg-white' : 'w-2 bg-white/25 hover:bg-white/50'
              }`}
            />
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => goTo(slideIndex - 1)}
            disabled={slideIndex === 0}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium bg-white/[0.06] hover:bg-white/[0.12] disabled:opacity-35 text-white transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            <span>Previous</span>
          </button>

          <button
            type="button"
            onClick={() => goTo(slideIndex + 1)}
            disabled={slideIndex === totalSlides - 1}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-semibold bg-white text-zinc-950 hover:bg-zinc-200 disabled:opacity-35 transition-colors cursor-pointer disabled:cursor-not-allowed focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <span>Next Slide</span>
            <ChevronRight className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
};
