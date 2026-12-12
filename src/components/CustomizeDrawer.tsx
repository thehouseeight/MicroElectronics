import React, { useEffect, useState } from 'react';
import { RotateCcw, X } from 'lucide-react';
import { BUILDER_PRESETS, type BuilderPassportProfile } from '../data/wrappedData';
import { formatHourLabel, validateProfileDraft } from '../utils/presentation';
import { playSound } from '../utils/soundscape';

interface CustomizeDrawerProps {
  isOpen: boolean;
  profile: BuilderPassportProfile;
  soundEnabled: boolean;
  onClose: () => void;
  onApplyProfile: (next: BuilderPassportProfile) => void;
}

const MODEL_OPTIONS = [
  'Gemini 4 Carbon',
  'Gemini 4 Hydrogen',
  'Gemini 4 Neon',
  'Nano Banana',
  'Veo & Lyria',
];

export const CustomizeDrawer: React.FC<CustomizeDrawerProps> = ({
  isOpen,
  profile,
  soundEnabled,
  onClose,
  onApplyProfile,
}) => {
  const [draft, setDraft] = useState<BuilderPassportProfile>(profile);
  const [errors, setErrors] = useState<ReturnType<typeof validateProfileDraft>>({});

  useEffect(() => {
    setDraft(profile);
    setErrors({});
  }, [profile, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validateProfileDraft(draft);
    if (Object.keys(validation).length > 0) {
      setErrors(validation);
      return;
    }
    playSound('click', soundEnabled);
    onApplyProfile(draft);
    onClose();
  };

  const handleSelectPreset = (preset: BuilderPassportProfile) => {
    playSound('click', soundEnabled);
    setDraft(preset);
    setErrors({});
    onApplyProfile(preset);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Customize your 2026 Builder Passport"
      className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md h-full bg-[#0b0c11] border-l border-white/[0.1] p-6 sm:p-8 overflow-y-auto flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="flex items-center justify-between gap-4 pb-5 border-b border-white/[0.08]">
            <div>
              <h2 className="font-display text-xl font-semibold text-white">
                Customize Builder Passport
              </h2>
              <p className="mt-1 text-xs text-zinc-400">
                Switch personas or enter your own 2026 stats.
              </p>
            </div>
            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                onClose();
              }}
              aria-label="Close customizer"
              className="w-10 h-10 rounded-lg bg-white/[0.06] hover:bg-white/[0.12] text-zinc-200 flex items-center justify-center transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>

          {/* Preset Switcher */}
          <div className="mt-6">
            <div className="text-xs font-medium text-zinc-400 mb-2.5">
              Preset Builder Personas
            </div>
            <div className="grid grid-cols-1 gap-2">
              {BUILDER_PRESETS.map((preset) => {
                const active = draft.id === preset.id && draft.builderName === preset.builderName;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] ${
                      active
                        ? 'border-[#4285F4] bg-[#141a2e] text-white'
                        : 'border-white/[0.08] bg-white/[0.03] text-zinc-300 hover:border-white/20'
                    }`}
                  >
                    <div className="flex items-center justify-between font-medium">
                      <span>{preset.builderName}</span>
                      <span className="font-mono-tabular text-zinc-400">
                        {preset.appsShipped} apps
                      </span>
                    </div>
                    <div className="text-[11px] text-zinc-400 mt-0.5">
                      {preset.archetype}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <form id="customize-passport-form" onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="builder-name" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Builder Name
              </label>
              <input
                id="builder-name"
                type="text"
                value={draft.builderName}
                onChange={(e) => setDraft({ ...draft, builderName: e.target.value })}
                className="w-full h-10 px-3 rounded-lg bg-[#14161f] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#4285F4]"
              />
              {errors.builderName && (
                <p className="mt-1 text-xs text-rose-400">{errors.builderName}</p>
              )}
            </div>

            <div>
              <label htmlFor="builder-handle" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Handle
              </label>
              <input
                id="builder-handle"
                type="text"
                value={draft.handle}
                onChange={(e) => setDraft({ ...draft, handle: e.target.value })}
                className="w-full h-10 px-3 rounded-lg bg-[#14161f] border border-white/[0.12] text-sm text-white font-mono-tabular focus:outline-none focus:border-[#4285F4]"
              />
              {errors.handle && (
                <p className="mt-1 text-xs text-rose-400">{errors.handle}</p>
              )}
            </div>

            <div>
              <label htmlFor="builder-archetype" className="block text-xs font-medium text-zinc-300 mb-1.5">
                Builder Archetype
              </label>
              <input
                id="builder-archetype"
                type="text"
                value={draft.archetype}
                onChange={(e) => setDraft({ ...draft, archetype: e.target.value })}
                className="w-full h-10 px-3 rounded-lg bg-[#14161f] border border-white/[0.12] text-sm text-white focus:outline-none focus:border-[#4285F4]"
              />
              {errors.archetype && (
                <p className="mt-1 text-xs text-rose-400">{errors.archetype}</p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="apps-shipped" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Apps Shipped
                </label>
                <input
                  id="apps-shipped"
                  type="number"
                  min={1}
                  max={9999}
                  value={draft.appsShipped}
                  onChange={(e) =>
                    setDraft({ ...draft, appsShipped: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#14161f] border border-white/[0.12] text-sm text-white font-mono-tabular focus:outline-none focus:border-[#4285F4]"
                />
                {errors.appsShipped && (
                  <p className="mt-1 text-xs text-rose-400">{errors.appsShipped}</p>
                )}
              </div>

              <div>
                <label htmlFor="prompts-sent" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Prompts Sent
                </label>
                <input
                  id="prompts-sent"
                  type="number"
                  min={10}
                  max={999999}
                  value={draft.promptsSent}
                  onChange={(e) =>
                    setDraft({ ...draft, promptsSent: Number(e.target.value) })
                  }
                  className="w-full h-10 px-3 rounded-lg bg-[#14161f] border border-white/[0.12] text-sm text-white font-mono-tabular focus:outline-none focus:border-[#4285F4]"
                />
                {errors.promptsSent && (
                  <p className="mt-1 text-xs text-rose-400">{errors.promptsSent}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="peak-hour" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Peak Hour ({formatHourLabel(draft.peakHour)})
                </label>
                <input
                  id="peak-hour"
                  type="range"
                  min={0}
                  max={23}
                  value={draft.peakHour}
                  onChange={(e) =>
                    setDraft({ ...draft, peakHour: Number(e.target.value) })
                  }
                  className="w-full accent-[#4285F4] mt-2"
                />
              </div>

              <div>
                <label htmlFor="top-model" className="block text-xs font-medium text-zinc-300 mb-1.5">
                  Anchor Model
                </label>
                <select
                  id="top-model"
                  value={draft.topModel}
                  onChange={(e) => setDraft({ ...draft, topModel: e.target.value })}
                  className="w-full h-10 px-2.5 rounded-lg bg-[#14161f] border border-white/[0.12] text-xs text-white focus:outline-none focus:border-[#4285F4]"
                >
                  {MODEL_OPTIONS.map((model) => (
                    <option key={model} value={model}>
                      {model}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          </form>
        </div>

        <div className="mt-8 pt-5 border-t border-white/[0.08] flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => handleSelectPreset(BUILDER_PRESETS[0])}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-zinc-400 hover:text-white transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Reset</span>
          </button>

          <button
            type="submit"
            form="customize-passport-form"
            className="px-5 py-2.5 text-xs font-semibold text-zinc-950 bg-white rounded-lg hover:bg-zinc-200 transition-colors cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            Apply to Presentation
          </button>
        </div>
      </div>
    </div>
  );
};
