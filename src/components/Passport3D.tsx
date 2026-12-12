import React, { useMemo, useState } from 'react';
import { BookOpen, Check, Copy, RotateCw, SlidersHorizontal } from 'lucide-react';
import {
  GENERATED_ASSETS,
  PASSPORT_STAMPS,
  type BuilderPassportProfile,
  type PassportStamp,
} from '../data/wrappedData';
import {
  buildPassportMrzLines,
  buildShareSummary,
  formatCompactNumber,
  formatHourLabel,
} from '../utils/presentation';
import { playSound } from '../utils/soundscape';

interface Passport3DProps {
  profile: BuilderPassportProfile;
  soundEnabled: boolean;
  onInspectStamp: (stamp: PassportStamp) => void;
  onOpenCustomize: () => void;
}

export const Passport3D: React.FC<Passport3DProps> = ({
  profile,
  soundEnabled,
  onInspectStamp,
  onOpenCustomize,
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [tilt, setTilt] = useState({ rx: 4, ry: -8 });
  const [copied, setCopied] = useState(false);
  const [coverImgFailed, setCoverImgFailed] = useState(false);

  const [mrz1, mrz2] = useMemo(() => buildPassportMrzLines(profile), [profile]);

  const handleToggleOpen = () => {
    playSound('pageTurn', soundEnabled);
    setIsOpen((prev) => !prev);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width - 0.5;
    const py = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({
      rx: Number((-py * 12).toFixed(2)),
      ry: Number((px * 16).toFixed(2)),
    });
  };

  const handlePointerLeave = () => {
    setTilt({ rx: 4, ry: isOpen ? 0 : -8 });
  };

  const handleCopySummary = async () => {
    playSound('click', soundEnabled);
    const text = buildShareSummary(profile);
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    } catch {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2400);
    }
  };

  return (
    <section id="passport" className="max-w-[1200px] mx-auto px-6 py-20">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b border-white/[0.08]">
        <div>
          <p className="text-xs font-mono-tabular text-zinc-400">05. Interactive 3D Builder Passport</p>
          <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
            Tilt, open, and customize your 2026 passport.
          </h2>
        </div>

        <div className="flex flex-wrap md:flex-nowrap items-center gap-2.5 shrink-0">
          <button
            type="button"
            onClick={handleToggleOpen}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-white rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <BookOpen className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{isOpen ? 'Close Passport' : 'Open Passport'}</span>
          </button>

          <button
            type="button"
            onClick={onOpenCustomize}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-white bg-white/[0.07] border border-white/[0.12] rounded-lg hover:bg-white/[0.13] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Customize Stats</span>
          </button>

          <button
            type="button"
            onClick={handleCopySummary}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-medium text-zinc-200 bg-white/[0.04] border border-white/[0.1] rounded-lg hover:bg-white/[0.1] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-[#34D399]" aria-hidden="true" />
                <span>Summary Copied</span>
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Copy Summary</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* 3D Interactive Booklet Viewport */}
      <div
        className="mt-12 rounded-2xl border border-white/[0.08] bg-[#0a0b10] p-6 sm:p-12 overflow-hidden relative"
        onPointerMove={handlePointerMove}
        onPointerLeave={handlePointerLeave}
      >
        <div className="flex flex-col items-center justify-center perspective-1600 min-h-[420px]">
          <div
            className="relative transition-transform duration-300 ease-out preserve-3d"
            style={{
              transform: `rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
            }}
          >
            {!isOpen ? (
              /* Closed Obsidian 3D Cover */
              <div className="w-[290px] sm:w-[340px] aspect-[3/4] rounded-r-2xl rounded-l-md border border-white/15 bg-[#0f1118] shadow-[0_28px_70px_rgba(0,0,0,0.8)] overflow-hidden relative flex flex-col justify-between p-6">
                {!coverImgFailed && (
                  <img
                    src={GENERATED_ASSETS.passportCover}
                    alt="Obsidian embossed Builder Passport cover"
                    referrerPolicy="no-referrer"
                    onError={() => setCoverImgFailed(true)}
                    className="absolute inset-0 w-full h-full object-cover opacity-80"
                  />
                )}
                <div
                  className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-black/60"
                  aria-hidden="true"
                />

                <div className="relative z-10 flex items-center justify-between text-[11px] font-mono-tabular text-zinc-300">
                  <span>GOOGLE AI STUDIO</span>
                  <span>{profile.year}</span>
                </div>

                <div className="relative z-10 text-center my-auto py-8">
                  <div className="text-[11px] font-mono-tabular tracking-[0.2em] text-[#60A5FA] uppercase">
                    Builder Passport
                  </div>
                  <div className="mt-2 font-display text-2xl font-semibold text-white">
                    {profile.builderName}
                  </div>
                  <div className="mt-1 text-xs font-mono-tabular text-zinc-400">
                    {profile.passportNumber}
                  </div>
                </div>

                <div className="relative z-10 flex items-center justify-between pt-4 border-t border-white/15">
                  <span className="text-xs text-zinc-300">{profile.archetype}</span>
                  <button
                    type="button"
                    onClick={handleToggleOpen}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-white hover:text-[#60A5FA] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
                  >
                    <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Flip Open</span>
                  </button>
                </div>
              </div>
            ) : (
              /* Open Two-Page Passport Spread */
              <div className="w-full max-w-[780px] grid grid-cols-1 md:grid-cols-2 rounded-2xl border border-white/15 bg-[#11131b] shadow-[0_28px_70px_rgba(0,0,0,0.8)] overflow-hidden">
                {/* Left Page: Builder Identity & MRZ */}
                <div className="p-6 sm:p-8 border-b md:border-b-0 md:border-r border-white/10 flex flex-col justify-between bg-[#0e1017]">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular text-zinc-400">
                      <span>PASSPORT · IDENT</span>
                      <span>{profile.homeRegion}</span>
                    </div>

                    <div className="mt-6 flex items-start gap-4">
                      <div className="w-16 h-20 rounded-lg border border-white/15 bg-[#161925] overflow-hidden shrink-0 flex items-center justify-center">
                        {!coverImgFailed ? (
                          <img
                            src={GENERATED_ASSETS.passportCover}
                            alt="Passport emblem"
                            referrerPolicy="no-referrer"
                            onError={() => setCoverImgFailed(true)}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <span className="font-mono-tabular text-xs text-zinc-400">2026</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="font-display text-xl font-semibold text-white truncate">
                          {profile.builderName}
                        </div>
                        <div className="text-xs font-mono-tabular text-[#60A5FA] mt-0.5">
                          {profile.handle}
                        </div>
                        <div className="text-xs text-zinc-400 mt-2">
                          {profile.archetype}
                        </div>
                      </div>
                    </div>

                    <dl className="mt-6 grid grid-cols-2 gap-y-4 gap-x-3 text-xs border-t border-white/10 pt-5">
                      <div>
                        <dt className="text-zinc-500">Apps Shipped</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-white font-mono-tabular">
                          {profile.appsShipped}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-zinc-500">Prompts Sent</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-white font-mono-tabular">
                          {formatCompactNumber(profile.promptsSent)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-zinc-500">Peak Hour</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-white font-mono-tabular">
                          {formatHourLabel(profile.peakHour)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-zinc-500">Anchor Model</dt>
                        <dd className="mt-0.5 text-sm font-semibold text-white truncate">
                          {profile.topModel}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  {/* Authentic 2-line MRZ code */}
                  <div className="mt-8 pt-4 border-t border-white/10 font-mono-tabular text-[9px] sm:text-[10.5px] leading-relaxed text-zinc-400 tracking-[0.04em] whitespace-nowrap overflow-hidden select-all">
                    <div>{mrz1}</div>
                    <div>{mrz2}</div>
                  </div>
                </div>

                {/* Right Page: Interactive Visa Stamps Spread */}
                <div className="p-6 sm:p-8 flex flex-col justify-between bg-[#12141e]">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono-tabular text-zinc-400">
                      <span>VISA &amp; MILESTONE STAMPS</span>
                      <span>CLICK TO INSPECT</span>
                    </div>

                    <div className="mt-5 grid grid-cols-2 gap-3">
                      {PASSPORT_STAMPS.slice(0, 4).map((stamp, idx) => (
                        <button
                          key={stamp.id}
                          type="button"
                          onClick={() => {
                            playSound('stamp', soundEnabled);
                            onInspectStamp(stamp);
                          }}
                          className="group rounded-lg border border-dashed border-white/20 p-3 text-left hover:border-[#60A5FA] hover:bg-white/[0.04] transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
                          style={{
                            transform: `rotate(${idx % 2 === 0 ? '-1.5deg' : '1.5deg'})`,
                          }}
                        >
                          <div className="text-[10px] font-mono-tabular text-zinc-400">
                            {stamp.issuedDate}
                          </div>
                          <div className="mt-1 font-display text-sm font-semibold text-white group-hover:text-[#60A5FA] transition-colors">
                            {stamp.title}
                          </div>
                          <div className="mt-1 text-[11px] font-mono-tabular text-zinc-400">
                            {stamp.metricValue} · {stamp.postmarkCity.split('·')[0].trim()}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-white/10 flex items-center justify-between text-xs text-zinc-400">
                    <span>Longest Streak: {profile.longestStreakDays} days</span>
                    <button
                      type="button"
                      onClick={handleToggleOpen}
                      className="text-white hover:text-[#60A5FA] font-medium cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
                    >
                      Close Cover
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="mt-6 text-xs text-zinc-500 text-center">
            Move pointer across the stage to tilt in 3D space · Click any visa stamp inside the open spread to inspect its full record.
          </p>
        </div>
      </div>
    </section>
  );
};
