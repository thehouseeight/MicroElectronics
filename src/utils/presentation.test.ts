import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BUILDER_PRESETS,
  DEFAULT_HOURLY_ACTIVITY,
  PASSPORT_STAMPS,
} from '../data/wrappedData';
import {
  buildHourlySeriesForPeak,
  buildPassportMrzLines,
  buildShareSummary,
  clampSlideIndex,
  filterStampsByCategory,
  formatCompactNumber,
  formatHourLabel,
  validateProfileDraft,
} from './presentation';

test('formatCompactNumber formats thousands and millions cleanly', () => {
  assert.equal(formatCompactNumber(57), '57');
  assert.equal(formatCompactNumber(4280), '4,280');
  assert.equal(formatCompactNumber(18400), '18.4K');
  assert.equal(formatCompactNumber(2000000), '2M');
});

test('formatHourLabel handles midnight, noon, AM and PM', () => {
  assert.equal(formatHourLabel(0), '12 AM');
  assert.equal(formatHourLabel(2), '2 AM');
  assert.equal(formatHourLabel(12), '12 PM');
  assert.equal(formatHourLabel(22), '10 PM');
  assert.equal(formatHourLabel(-1), '11 PM');
});

test('filterStampsByCategory filters stamps deterministically', () => {
  assert.equal(filterStampsByCategory(PASSPORT_STAMPS, 'all').length, PASSPORT_STAMPS.length);
  const lateNight = filterStampsByCategory(PASSPORT_STAMPS, 'late-night');
  assert.ok(lateNight.length >= 2);
  assert.ok(lateNight.every((s) => s.category === 'late-night'));
});

test('clampSlideIndex stays within bounds', () => {
  assert.equal(clampSlideIndex(-3, 5), 0);
  assert.equal(clampSlideIndex(2, 5), 2);
  assert.equal(clampSlideIndex(12, 5), 4);
  assert.equal(clampSlideIndex(1, 0), 0);
});

test('buildHourlySeriesForPeak aligns peak hour to requested hour', () => {
  const shifted = buildHourlySeriesForPeak(DEFAULT_HOURLY_ACTIVITY, 22, 4280);
  assert.equal(shifted.length, 24);
  const peakPoint = shifted.reduce((best, cur) => (cur.prompts > best.prompts ? cur : best));
  assert.equal(peakPoint.hour, 22);
});

test('buildPassportMrzLines emits two 44-char ICAO-style strings', () => {
  const [line1, line2] = buildPassportMrzLines(BUILDER_PRESETS[0]);
  assert.equal(line1.length, 44);
  assert.equal(line2.length, 44);
  assert.ok(line1.startsWith('P<AISTVANCE<<ELENA'));
  assert.ok(line2.includes('2026AIST057B'));
});

test('validateProfileDraft rejects invalid inputs and accepts valid draft', () => {
  const invalid = validateProfileDraft({
    builderName: ' ',
    handle: '',
    appsShipped: 0,
    promptsSent: 2,
    archetype: 'AI',
  });
  assert.ok(invalid.builderName);
  assert.ok(invalid.handle);
  assert.ok(invalid.appsShipped);
  assert.ok(invalid.promptsSent);
  assert.ok(invalid.archetype);

  const valid = validateProfileDraft(BUILDER_PRESETS[0]);
  assert.deepEqual(valid, {});
});

test('buildShareSummary includes builder metrics', () => {
  const summary = buildShareSummary(BUILDER_PRESETS[0]);
  assert.ok(summary.includes('Elena Vance'));
  assert.ok(summary.includes('Apps Shipped: 57'));
  assert.ok(summary.includes('Peak Hour: 2 AM'));
});
