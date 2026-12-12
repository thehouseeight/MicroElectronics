import type {
  BuilderPassportProfile,
  HourlyActivityPoint,
  PassportStamp,
  StampCategory,
} from '../data/wrappedData';

export function formatCompactNumber(value: number): string {
  if (!Number.isFinite(value)) return '0';
  const rounded = Math.round(value);
  if (rounded >= 1_000_000) {
    return `${(rounded / 1_000_000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (rounded >= 10_000) {
    return `${(rounded / 1_000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return rounded.toLocaleString('en-US');
}

export function formatHourLabel(hour24: number): string {
  const normalized = ((Math.floor(hour24) % 24) + 24) % 24;
  if (normalized === 0) return '12 AM';
  if (normalized < 12) return `${normalized} AM`;
  if (normalized === 12) return '12 PM';
  return `${normalized - 12} PM`;
}

export function formatHourRange(hour24: number): string {
  const start = ((Math.floor(hour24) % 24) + 24) % 24;
  const end = (start + 1) % 24;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(start)}:00 – ${pad(end)}:00`;
}

export function filterStampsByCategory(
  stamps: PassportStamp[],
  category: StampCategory,
): PassportStamp[] {
  if (category === 'all') return stamps;
  return stamps.filter((stamp) => stamp.category === category);
}

export function clampSlideIndex(index: number, total: number): number {
  if (total <= 0) return 0;
  if (index < 0) return 0;
  if (index >= total) return total - 1;
  return Math.floor(index);
}

export function buildHourlySeriesForPeak(
  baseSeries: HourlyActivityPoint[],
  peakHour: number,
  totalPrompts: number,
): HourlyActivityPoint[] {
  const targetPeak = ((Math.floor(peakHour) % 24) + 24) % 24;
  const basePeakIndex = baseSeries.reduce(
    (bestIdx, pt, idx, arr) => (pt.prompts > arr[bestIdx].prompts ? idx : bestIdx),
    0,
  );
  const shift = (targetPeak - basePeakIndex + 24) % 24;
  const shifted = baseSeries.map((_, idx) => {
    const srcIdx = (idx - shift + 24) % 24;
    const source = baseSeries[srcIdx];
    return {
      ...source,
      hour: idx,
      highlight:
        idx === targetPeak
          ? `Peak studio hour (${formatHourLabel(idx)}) — highest shipped velocity`
          : source.highlight,
    };
  });

  const rawSum = shifted.reduce((sum, pt) => sum + pt.prompts, 0) || 1;
  const scale = Math.max(totalPrompts, 100) / rawSum;

  return shifted.map((pt) => ({
    ...pt,
    prompts: Math.max(8, Math.round(pt.prompts * scale)),
    builds: pt.hour === targetPeak ? Math.max(pt.builds, Math.round(scale * 10)) : pt.builds,
  }));
}

export function buildPassportMrzLines(profile: BuilderPassportProfile): [string, string] {
  const cleanUpper = (text: string) =>
    text
      .toUpperCase()
      .replace(/[^A-Z0-9 ]/g, '')
      .trim()
      .replace(/\s+/g, '<');

  const nameParts = profile.builderName.trim().split(/\s+/);
  const surname = cleanUpper(nameParts[nameParts.length - 1] || 'BUILDER');
  const given = cleanUpper(nameParts.slice(0, -1).join(' ') || 'STUDIO');

  const line1Raw = `P<AIST${surname}<<${given}`;
  const line1 = line1Raw.padEnd(44, '<').slice(0, 44);

  const serialClean = cleanUpper(profile.passportNumber).replace(/</g, '').slice(0, 12);
  const handleClean = cleanUpper(profile.handle).replace(/</g, '').slice(0, 10);
  const appsTag = String(Math.max(0, profile.appsShipped)).padStart(3, '0');
  const line2Raw = `${serialClean}<${profile.year}AIST${appsTag}B${handleClean}`;
  const line2 = line2Raw.padEnd(44, '<').slice(0, 44);

  return [line1, line2];
}

export interface ProfileValidationErrors {
  builderName?: string;
  handle?: string;
  appsShipped?: string;
  promptsSent?: string;
  archetype?: string;
}

export function validateProfileDraft(draft: {
  builderName: string;
  handle: string;
  appsShipped: number;
  promptsSent: number;
  archetype: string;
}): ProfileValidationErrors {
  const errors: ProfileValidationErrors = {};
  if (!draft.builderName.trim() || draft.builderName.trim().length < 2) {
    errors.builderName = 'Enter a builder name (at least 2 characters).';
  }
  if (!draft.handle.trim() || draft.handle.trim().length < 2) {
    errors.handle = 'Enter a builder handle (e.g. @alex).';
  }
  if (!Number.isFinite(draft.appsShipped) || draft.appsShipped < 1 || draft.appsShipped > 9999) {
    errors.appsShipped = 'Apps shipped must be between 1 and 9,999.';
  }
  if (!Number.isFinite(draft.promptsSent) || draft.promptsSent < 10 || draft.promptsSent > 999999) {
    errors.promptsSent = 'Prompts sent must be between 10 and 999,999.';
  }
  if (!draft.archetype.trim() || draft.archetype.trim().length < 3) {
    errors.archetype = 'Enter a builder archetype title.';
  }
  return errors;
}

export function buildShareSummary(profile: BuilderPassportProfile): string {
  return [
    `2026 Builder Passport — ${profile.builderName} (${profile.handle})`,
    `Archetype: ${profile.archetype}`,
    `Apps Shipped: ${profile.appsShipped} · Prompts Sent: ${formatCompactNumber(profile.promptsSent)}`,
    `Active Days: ${profile.activeDays} · Longest Streak: ${profile.longestStreakDays} days`,
    `Peak Hour: ${formatHourLabel(profile.peakHour)} · Top Model: ${profile.topModel}`,
    `Passport No: ${profile.passportNumber}`,
  ].join('\n');
}
