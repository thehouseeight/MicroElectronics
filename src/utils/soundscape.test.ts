import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getSoundRecipe,
  SOUND_RECIPES,
  synthesizeSoundOnContext,
  type SoundEffectKind,
} from './soundscape';

function createMockAudioContext() {
  const createdOscillators: Array<{ type: string; started: number[]; stopped: number[] }> = [];
  const createdFilters: Array<{ type: string }> = [];
  const createdBufferSources: Array<{ started: number[]; stopped: number[] }> = [];

  const createParam = (initial = 0) => ({
    value: initial,
    setValueAtTime() {},
    linearRampToValueAtTime() {},
    exponentialRampToValueAtTime() {},
  });

  const mockCtx = {
    currentTime: 1.0,
    sampleRate: 44100,
    state: 'running',
    destination: {},
    createBuffer(_channels: number, length: number, sampleRate: number) {
      const data = new Float32Array(length);
      return {
        sampleRate,
        length,
        getChannelData() {
          return data;
        },
      };
    },
    createOscillator() {
      const osc = {
        type: 'sine',
        frequency: createParam(440),
        started: [] as number[],
        stopped: [] as number[],
        connect() {},
        start(t = 0) {
          this.started.push(t);
        },
        stop(t = 0) {
          this.stopped.push(t);
        },
      };
      createdOscillators.push(osc);
      return osc;
    },
    createGain() {
      return {
        gain: createParam(1),
        connect() {},
      };
    },
    createBiquadFilter() {
      const filter = {
        type: 'lowpass',
        frequency: createParam(1000),
        Q: createParam(1),
        connect() {},
      };
      createdFilters.push(filter);
      return filter;
    },
    createBufferSource() {
      const src = {
        buffer: null as unknown,
        started: [] as number[],
        stopped: [] as number[],
        connect() {},
        start(t = 0) {
          this.started.push(t);
        },
        stop(t = 0) {
          this.stopped.push(t);
        },
      };
      createdBufferSources.push(src);
      return src;
    },
  };

  return {
    ctx: mockCtx as unknown as AudioContext,
    createdOscillators,
    createdFilters,
    createdBufferSources,
  };
}

test('every sound effect kind has bounded safe recipe parameters', () => {
  const kinds: SoundEffectKind[] = ['click', 'stamp', 'pageTurn', 'beat'];
  for (const kind of kinds) {
    const recipe = getSoundRecipe(kind);
    assert.equal(recipe.kind, kind);
    assert.ok(recipe.durationSec > 0 && recipe.durationSec <= 0.5);
    assert.ok(recipe.gainPeak > 0 && recipe.gainPeak <= 0.3);
    assert.ok(recipe.baseFreqHz > 20 && recipe.endFreqHz > 20);
  }
  assert.equal(Object.keys(SOUND_RECIPES).length, 4);
});

test('synthesizeSoundOnContext builds expected DSP graph for click, stamp, pageTurn, and beat', () => {
  const clickHarness = createMockAudioContext();
  synthesizeSoundOnContext(clickHarness.ctx, 'click');
  assert.equal(clickHarness.createdOscillators.length, 1);
  assert.equal(clickHarness.createdBufferSources.length, 1);
  assert.equal(clickHarness.createdFilters[0].type, 'highpass');

  const stampHarness = createMockAudioContext();
  synthesizeSoundOnContext(stampHarness.ctx, 'stamp');
  assert.equal(stampHarness.createdOscillators.length, 2);
  assert.equal(stampHarness.createdBufferSources.length, 1);
  assert.equal(stampHarness.createdFilters[0].type, 'bandpass');

  const pageHarness = createMockAudioContext();
  synthesizeSoundOnContext(pageHarness.ctx, 'pageTurn');
  assert.equal(pageHarness.createdBufferSources.length, 1);
  assert.equal(pageHarness.createdOscillators.length, 1);
  assert.equal(pageHarness.createdFilters[0].type, 'bandpass');

  const beatHarness = createMockAudioContext();
  synthesizeSoundOnContext(beatHarness.ctx, 'beat');
  assert.equal(beatHarness.createdOscillators.length, 2);
});
