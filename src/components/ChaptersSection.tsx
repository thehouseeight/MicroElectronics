import React, { useMemo, useState } from 'react';
import {
  DEFAULT_HOURLY_ACTIVITY,
  MODEL_MASTERY_STATS,
  type BuilderPassportProfile,
} from '../data/wrappedData';
import {
  buildHourlySeriesForPeak,
  formatCompactNumber,
  formatHourLabel,
  formatHourRange,
} from '../utils/presentation';
import { playSound } from '../utils/soundscape';

interface ChaptersSectionProps {
  profile: BuilderPassportProfile;
  soundEnabled: boolean;
}

export const ChaptersSection: React.FC<ChaptersSectionProps> = ({
  profile,
  soundEnabled,
}) => {
  const hourlySeries = useMemo(
    () => buildHourlySeriesForPeak(DEFAULT_HOURLY_ACTIVITY, profile.peakHour, profile.promptsSent),
    [profile.peakHour, profile.promptsSent],
  );

  const [selectedHour, setSelectedHour] = useState<number>(profile.peakHour);
  const [selectedModelId, setSelectedModelId] = useState<string>(MODEL_MASTERY_STATS[0].id);

  const activeHourPoint =
    hourlySeries.find((pt) => pt.hour === selectedHour) ||
    hourlySeries[profile.peakHour] ||
    hourlySeries[2];

  const maxHourPrompts = Math.max(...hourlySeries.map((pt) => pt.prompts), 1);
  const activeModel =
    MODEL_MASTERY_STATS.find((m) => m.id === selectedModelId) || MODEL_MASTERY_STATS[0];

  const summaryMetrics = [
    {
      label: 'Apps Shipped',
      value: String(profile.appsShipped),
      detail: 'Working builds deployed across 2026',
    },
    {
      label: 'Prompts Crafted',
      value: formatCompactNumber(profile.promptsSent),
      detail: `${profile.tokensProcessedMillions.toFixed(1)}M tokens iterated`,
    },
    {
      label: 'Active Studio Days',
      value: String(profile.activeDays),
      detail: `${Math.round((profile.activeDays / 365) * 100)}% of calendar days`,
    },
    {
      label: 'Longest Streak',
      value: `${profile.longestStreakDays} days`,
      detail: `Peak hour at ${formatHourLabel(profile.peakHour)}`,
    },
  ];

  return (
    <section id="chapters" className="max-w-[1200px] mx-auto px-6 py-20 space-y-24">
      {/* Chapter 01: Remember Everything */}
      <div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-white/[0.08]">
          <div>
            <p className="text-xs font-mono-tabular text-zinc-400">01. Remember Everything</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
              One year of shipping, measured in real output.
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md">
            {profile.archetypeNote}
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {summaryMetrics.map((metric) => (
            <div
              key={metric.label}
              className="rounded-xl border border-white/[0.08] bg-[#0e0f14] p-6"
            >
              <div className="text-xs font-medium text-zinc-400">{metric.label}</div>
              <div className="mt-3 font-display text-3xl sm:text-4xl font-semibold text-white font-mono-tabular">
                {metric.value}
              </div>
              <div className="mt-2 text-xs text-zinc-400">{metric.detail}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Chapter 02: The 2am Ideas — Interactive 24-Hour Clock */}
      <div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-white/[0.08]">
          <div>
            <p className="text-xs font-mono-tabular text-zinc-400">02. The Late-Night Cadence</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
              When your 24-hour creative clock peaked.
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md">
            Select any hour bar below to inspect prompt volume and builds shipped during that window.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-8 rounded-xl border border-white/[0.08] bg-[#0e0f14] p-6 flex flex-col justify-between">
            <div className="flex items-center justify-between gap-4 mb-6">
              <div className="text-sm font-medium text-zinc-200">
                24-Hour Studio Activity Distribution
              </div>
              <div className="text-xs font-mono-tabular text-zinc-400">
                Peak: {formatHourLabel(profile.peakHour)}
              </div>
            </div>

            <div
              role="group"
              aria-label="Hourly prompt activity chart"
              className="grid grid-cols-24 gap-1 sm:gap-1.5 items-end h-52 pt-4"
            >
              {hourlySeries.map((pt) => {
                const heightPct = Math.max(10, Math.round((pt.prompts / maxHourPrompts) * 100));
                const isSelected = pt.hour === activeHourPoint.hour;
                const isPeak = pt.hour === profile.peakHour;

                return (
                  <button
                    key={pt.hour}
                    type="button"
                    onClick={() => {
                      playSound('click', soundEnabled);
                      setSelectedHour(pt.hour);
                    }}
                    aria-label={`${formatHourLabel(pt.hour)}: ${pt.prompts} prompts, ${pt.builds} builds`}
                    aria-pressed={isSelected}
                    className="group h-full flex flex-col items-center justify-end gap-2 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
                  >
                    <div className="w-full flex-1 flex items-end">
                      <div
                        className={`w-full rounded-t transition-all duration-200 ${
                          isSelected
                            ? 'bg-[#60A5FA]'
                            : isPeak
                            ? 'bg-[#F59E0B]/85 group-hover:bg-[#F59E0B]'
                            : 'bg-zinc-700/70 group-hover:bg-zinc-500'
                        }`}
                        style={{ height: `${heightPct}%` }}
                      />
                    </div>
                    <span className="text-[10px] font-mono-tabular text-zinc-500 group-hover:text-zinc-200">
                      {pt.hour % 3 === 0 ? String(pt.hour).padStart(2, '0') : '·'}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-4 rounded-xl border border-white/[0.08] bg-[#0e0f14] p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono-tabular text-zinc-400">
                Selected Window · {formatHourRange(activeHourPoint.hour)}
              </div>
              <div className="mt-3 font-display text-3xl font-semibold text-white font-mono-tabular">
                {formatHourLabel(activeHourPoint.hour)}
              </div>
              <p className="mt-2 text-sm text-zinc-300 leading-relaxed">
                {activeHourPoint.highlight}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.08] grid grid-cols-2 gap-4">
              <div>
                <div className="text-xs text-zinc-400">Prompts</div>
                <div className="mt-1 text-xl font-semibold text-white font-mono-tabular">
                  {formatCompactNumber(activeHourPoint.prompts)}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-400">Builds Shipped</div>
                <div className="mt-1 text-xl font-semibold text-white font-mono-tabular">
                  {activeHourPoint.builds}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Chapter 03: Every Prompt & Model Mastery */}
      <div>
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-8 border-b border-white/[0.08]">
          <div>
            <p className="text-xs font-mono-tabular text-zinc-400">03. Every Prompt</p>
            <h2 className="mt-2 font-display text-3xl sm:text-4xl font-semibold tracking-tight text-white text-balance">
              Model mastery across reasoning, speed, and media.
            </h2>
          </div>
          <p className="text-sm text-zinc-400 max-w-md">
            Your primary anchor was <span className="text-white font-medium">{profile.topModel}</span>, supported by specialized flash and multimodal models.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          <div className="lg:col-span-7 space-y-3">
            {MODEL_MASTERY_STATS.map((model) => {
              const selected = model.id === activeModel.id;
              return (
                <button
                  key={model.id}
                  type="button"
                  onClick={() => {
                    playSound('click', soundEnabled);
                    setSelectedModelId(model.id);
                  }}
                  aria-pressed={selected}
                  className={`w-full text-left rounded-xl border p-4 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
                    selected
                      ? 'border-[#4285F4]/60 bg-[#121624]'
                      : 'border-white/[0.08] bg-[#0e0f14] hover:border-white/20'
                  }`}
                >
                  <div className="flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="font-display text-base font-semibold text-white truncate">
                        {model.name}
                      </span>
                      <span className="text-xs text-zinc-400 whitespace-nowrap">
                        {model.family}
                      </span>
                    </div>
                    <span className="font-mono-tabular text-sm font-semibold text-white shrink-0">
                      {model.sharePercent}%
                    </span>
                  </div>
                  <div className="mt-3 h-1.5 w-full rounded-full bg-white/[0.06] overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-300"
                      style={{
                        width: `${model.sharePercent}%`,
                        backgroundColor: model.accentHex,
                      }}
                    />
                  </div>
                </button>
              );
            })}
          </div>

          <div className="lg:col-span-5 rounded-xl border border-white/[0.08] bg-[#0e0f14] p-6 flex flex-col justify-between">
            <div>
              <div className="text-xs font-mono-tabular text-zinc-400">
                Model Spotlight · {activeModel.family}
              </div>
              <h3 className="mt-2 font-display text-2xl font-semibold text-white">
                {activeModel.name}
              </h3>
              <p className="mt-3 text-sm text-zinc-300 leading-relaxed">
                {activeModel.signatureUse}
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-white/[0.08] grid grid-cols-3 gap-4">
              <div>
                <div className="text-xs text-zinc-400">Prompts</div>
                <div className="mt-1 text-lg font-semibold text-white font-mono-tabular">
                  {formatCompactNumber(activeModel.prompts)}
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-400">Share</div>
                <div className="mt-1 text-lg font-semibold text-white font-mono-tabular">
                  {activeModel.sharePercent}%
                </div>
              </div>
              <div>
                <div className="text-xs text-zinc-400">Median TTFT</div>
                <div className="mt-1 text-lg font-semibold text-white font-mono-tabular">
                  {activeModel.avgLatencyMs} ms
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
