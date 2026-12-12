import React, { useEffect, useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Pause,
  Play,
  Volume2,
  VolumeX,
} from 'lucide-react';
import {
  KINETIC_BEATS,
  type BuilderPassportProfile,
  type PassportStamp,
} from '../data/wrappedData';
import { formatCompactNumber, formatHourLabel } from '../utils/presentation';
import { playSound } from '../utils/soundscape';
import { findStampById, StampCard } from './StampCard';

interface KineticStageProps {
  profile: BuilderPassportProfile;
  soundEnabled: boolean;
  onToggleSound: () => void;
  onInspectStamp: (stamp: PassportStamp) => void;
  onOpenPresentation: () => void;
}

export const KineticStage: React.FC<KineticStageProps> = ({
  profile,
  soundEnabled,
  onToggleSound,
  onInspectStamp,
  onOpenPresentation,
}) => {
  const [beatIndex, setBeatIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(true);

  const personalizedBeats = useMemo(() => {
    const peakLabel = formatHourLabel(profile.peakHour).toLowerCase().replace(' ', '');
    return KINETIC_BEATS.map((beat) => {
      if (beat.id === 'beat-2am') {
        return {
          ...beat,
          headline: `the ${peakLabel} ideas.`,
          highlightWord: peakLabel,
          caption: `Your sharpest breakthroughs landed around ${formatHourLabel(profile.peakHour)} when the noise faded.`,
        };
      }
      if (beat.id === 'beat-prompt') {
        return {
          ...beat,
          caption: `${formatCompactNumber(profile.promptsSent)} prompts refined with ${profile.topModel} and friends.`,
        };
      }
      if (beat.id === 'beat-build') {
        return {
          ...beat,
          caption: `${profile.appsShipped} working applications shipped — each stamped with its own postmark.`,
        };
      }
      return beat;
    });
  }, [profile]);

  const currentBeat = personalizedBeats[beatIndex] || personalizedBeats[0];
  const rawStamp = currentBeat.stampId ? findStampById(currentBeat.stampId) : null;
  const activeStamp =
    rawStamp && rawStamp.id === 'stamp-03'
      ? {
          ...rawStamp,
          serial: `${profile.appsShipped} APPS · 26`,
          metricValue: String(profile.appsShipped),
        }
      : rawStamp;

  useEffect(() => {
    if (!isPlaying) return;
    const timer = window.setTimeout(() => {
      setBeatIndex((prev) => {
        const next = (prev + 1) % personalizedBeats.length;
        playSound('beat', soundEnabled, { requireUnlocked: true });
        return next;
      });
    }, currentBeat.durationMs);
    return () => window.clearTimeout(timer);
  }, [isPlaying, beatIndex, currentBeat.durationMs, personalizedBeats.length, soundEnabled]);

  const handleSelectBeat = (idx: number) => {
    setBeatIndex(idx);
    playSound('click', soundEnabled);
  };

  const handleStep = (delta: number) => {
    setBeatIndex((prev) => (prev + delta + personalizedBeats.length) % personalizedBeats.length);
    playSound('pageTurn', soundEnabled);
  };

  const renderHeadline = () => {
    if (currentBeat.leftWord && currentBeat.rightWord && activeStamp) {
      return (
        <div className="flex flex-col sm:flex-row items-center justify-center gap-6 sm:gap-12 w-full px-6">
          <span className="animate-stage-left font-display text-3xl sm:text-5xl font-medium tracking-tight text-white">
            {currentBeat.leftWord}
          </span>

          <div className="animate-stage-stamp w-36 sm:w-40 shrink-0">
            <StampCard
              stamp={activeStamp}
              compact
              onSelect={(stamp) => {
                setIsPlaying(false);
                playSound('stamp', soundEnabled);
                onInspectStamp(stamp);
              }}
            />
          </div>

          <span className="animate-stage-right font-display text-3xl sm:text-5xl font-medium tracking-tight text-white">
            {currentBeat.rightWord}
          </span>
        </div>
      );
    }

    const words = currentBeat.headline.split(' ');
    return (
      <div className="px-6 text-center max-w-3xl">
        <div className="font-display text-4xl sm:text-6xl md:text-7xl font-medium tracking-tight leading-[1.08] flex flex-wrap items-center justify-center gap-x-4 gap-y-2 text-balance">
          {words.map((word, idx) => {
            const isHighlighted =
              currentBeat.highlightWord &&
              word.toLowerCase().includes(currentBeat.highlightWord.toLowerCase());
            return (
              <span
                key={`${currentBeat.id}-${idx}`}
                style={{ animationDelay: `${idx * 80}ms` }}
                className={`animate-stage-up ${
                  isHighlighted
                    ? 'text-[#60A5FA] font-semibold'
                    : idx === 0 && words.length === 2
                    ? 'text-zinc-400 font-normal'
                    : 'text-white'
                }`}
              >
                {word}
              </span>
            );
          })}
        </div>
      </div>
    );
  };

  const ambientGradient =
    currentBeat.ambientTone === 'amber'
      ? 'radial-gradient(65% 70% at 85% 15%, rgba(180, 83, 9, 0.24) 0%, rgba(15, 23, 42, 0.0) 65%), radial-gradient(60% 60% at 15% 85%, rgba(30, 64, 175, 0.14) 0%, transparent 70%)'
      : 'radial-gradient(65% 70% at 20% 20%, rgba(37, 99, 235, 0.26) 0%, rgba(9, 9, 11, 0) 65%), radial-gradient(55% 60% at 85% 80%, rgba(180, 83, 9, 0.16) 0%, transparent 70%)';

  return (
    <div
      aria-label="Interactive 2026 Builder Passport Presentation Stage"
      className="relative w-full rounded-2xl border border-white/[0.08] bg-[#040406] overflow-hidden shadow-2xl"
    >
      {/* Ambient subtle stage glow matching the reference frame */}
      <div
        className="absolute inset-0 transition-opacity duration-700 pointer-events-none"
        style={{ background: ambientGradient }}
        aria-hidden="true"
      />

      {/* Stage Viewport (16:9 desktop presence) */}
      <div className="relative z-10 min-h-[340px] sm:min-h-[410px] lg:min-h-[455px] flex flex-col justify-between p-5 sm:p-7">
        {/* Top stage bar: unboxed metadata + quick jump */}
        <div className="flex items-center justify-between gap-4 text-xs text-zinc-400">
          <div className="flex items-center gap-2 font-mono-tabular min-w-0 truncate">
            <span className="truncate">{profile.builderName}</span>
            <span aria-hidden="true" className="shrink-0">·</span>
            <span className="truncate">{currentBeat.kicker}</span>
          </div>
          <button
            type="button"
            onClick={onOpenPresentation}
            className="text-xs font-medium text-zinc-300 hover:text-white underline underline-offset-4 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
          >
            <span className="hidden sm:inline">Open Fullscreen Deck</span>
            <span className="sm:hidden">Fullscreen</span>
          </button>
        </div>

        {/* Kinetic center sequence */}
        <div className="my-auto py-6 flex flex-col items-center justify-center">
          <div key={currentBeat.id} className="w-full flex flex-col items-center">
            {renderHeadline()}
            <p className="animate-stage-up mt-5 text-sm sm:text-base text-zinc-400 text-center max-w-lg px-4">
              {currentBeat.caption}
            </p>
          </div>
        </div>

        {/* Bottom interactive stage scrubber and media controls */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-4 border-t border-white/[0.07]">
          <div
            role="tablist"
            aria-label="Presentation story beats"
            className="flex items-center gap-1.5 flex-wrap"
          >
            {personalizedBeats.map((beat, idx) => {
              const active = idx === beatIndex;
              return (
                <button
                  key={beat.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`Jump to scene ${idx + 1}: ${beat.headline}`}
                  onClick={() => handleSelectBeat(idx)}
                  className={`h-8 px-2.5 rounded-md text-xs font-mono-tabular transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
                    active
                      ? 'bg-white text-zinc-950 font-semibold'
                      : 'bg-white/[0.06] text-zinc-400 hover:bg-white/[0.12] hover:text-white'
                  }`}
                >
                  {String(idx + 1).padStart(2, '0')}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => handleStep(-1)}
              aria-label="Previous scene"
              className="w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                setIsPlaying((prev) => !prev);
              }}
              aria-label={isPlaying ? 'Pause presentation preview' : 'Play presentation preview'}
              className="w-10 h-10 rounded-full bg-white text-zinc-950 hover:bg-zinc-200 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4 fill-current" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 fill-current ml-0.5" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleStep(1)}
              aria-label="Next scene"
              className="w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <ChevronRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={onToggleSound}
              aria-label={soundEnabled ? 'Mute sound chimes' : 'Unmute sound chimes'}
              className="w-10 h-10 rounded-full bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-[#60A5FA]" aria-hidden="true" />
              ) : (
                <VolumeX className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
