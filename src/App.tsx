import { useEffect, useState } from 'react';
import { ArrowRight, Play, SlidersHorizontal } from 'lucide-react';
import {
  BUILDER_PRESETS,
  type BuilderPassportProfile,
  type PassportStamp,
} from './data/wrappedData';
import { TopNav } from './components/TopNav';
import { KineticStage } from './components/KineticStage';
import { ChaptersSection } from './components/ChaptersSection';
import { StampArchive } from './components/StampArchive';
import { Passport3D } from './components/Passport3D';
import { CustomizeDrawer } from './components/CustomizeDrawer';
import { PresentationDeckModal } from './components/PresentationDeckModal';
import { playSound } from './utils/soundscape';

const STORAGE_KEY = 'builder-passport-2026-profile';
const SOUND_STORAGE_KEY = 'builder-passport-2026-sound';

function loadInitialProfile(): BuilderPassportProfile {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved) as Partial<BuilderPassportProfile>;
      if (parsed && typeof parsed.builderName === 'string' && typeof parsed.appsShipped === 'number') {
        return { ...BUILDER_PRESETS[0], ...parsed };
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return BUILDER_PRESETS[0];
}

function loadInitialSoundPreference(): boolean {
  try {
    const saved = window.localStorage.getItem(SOUND_STORAGE_KEY);
    if (saved !== null) {
      return saved === 'true';
    }
  } catch {
    // Ignore storage read errors
  }
  return true;
}

export default function App() {
  const [profile, setProfile] = useState<BuilderPassportProfile>(() => loadInitialProfile());
  const [soundEnabled, setSoundEnabled] = useState<boolean>(() => loadInitialSoundPreference());
  const [selectedStamp, setSelectedStamp] = useState<PassportStamp | null>(null);
  const [isCustomizeOpen, setIsCustomizeOpen] = useState(false);
  const [isPresentationOpen, setIsPresentationOpen] = useState(() => {
    if (typeof window === 'undefined') return false;
    return new URLSearchParams(window.location.search).get('autostart') === '1';
  });

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
    } catch {
      // Ignore storage write errors
    }
  }, [profile]);

  useEffect(() => {
    try {
      window.localStorage.setItem(SOUND_STORAGE_KEY, String(soundEnabled));
    } catch {
      // Ignore storage write errors
    }
  }, [soundEnabled]);

  const handleToggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next) {
        playSound('click', true);
      }
      return next;
    });
  };

  const handleApplyProfile = (next: BuilderPassportProfile) => {
    setProfile(next);
  };

  const handleStartPresentation = () => {
    playSound('pageTurn', soundEnabled);
    setIsPresentationOpen(true);
  };

  const scrollToPassport = () => {
    playSound('click', soundEnabled);
    const el = document.getElementById('passport');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-[#070709] text-zinc-100 flex flex-col">
      <TopNav onStartPresentation={handleStartPresentation} />

      <main className="flex-1">
        {/* Hero & Interactive Kinetic Stage (mirrors aistudio.google.com/apps/wrapped) */}
        <section id="overview" className="max-w-[1200px] mx-auto px-6 pt-8 sm:pt-10 pb-12">
          <div className="max-w-2xl">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[52px] font-medium tracking-tight leading-[1.08] text-white text-balance">
              View Your 2026 Builder Passport
            </h1>
            <p className="mt-3.5 text-base text-zinc-400 leading-relaxed max-w-xl">
              Look back at everything you built, shipped, and explored in 2026. Step through the interactive kinetic story or inspect your 3D Builder Passport below.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={handleStartPresentation}
                className="inline-flex items-center gap-2.5 px-5 py-2.5 rounded-lg bg-white text-zinc-950 text-sm font-semibold hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
              >
                <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                <span>Launch Presentation</span>
              </button>

              <button
                type="button"
                onClick={scrollToPassport}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-white/[0.08] text-white text-sm font-medium border border-white/[0.08] hover:bg-white/[0.14] transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
              >
                <span>Inspect 3D Passport</span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={() => {
                  playSound('click', soundEnabled);
                  setIsCustomizeOpen(true);
                }}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium text-zinc-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
              >
                <SlidersHorizontal className="w-4 h-4" aria-hidden="true" />
                <span>Customize Stats</span>
              </button>
            </div>
          </div>

          <div className="mt-7">
            <KineticStage
              profile={profile}
              soundEnabled={soundEnabled}
              onToggleSound={handleToggleSound}
              onInspectStamp={(stamp) => setSelectedStamp(stamp)}
              onOpenPresentation={handleStartPresentation}
            />
          </div>
        </section>

        <ChaptersSection profile={profile} soundEnabled={soundEnabled} />

        <StampArchive
          profile={profile}
          selectedStamp={selectedStamp}
          onSelectStamp={setSelectedStamp}
          soundEnabled={soundEnabled}
        />

        <Passport3D
          profile={profile}
          soundEnabled={soundEnabled}
          onInspectStamp={(stamp) => setSelectedStamp(stamp)}
          onOpenCustomize={() => {
            playSound('click', soundEnabled);
            setIsCustomizeOpen(true);
          }}
        />
      </main>

      <footer className="border-t border-white/[0.08] mt-12">
        <div className="max-w-[1200px] mx-auto px-6 py-12 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-6">
          <div>
            <div className="font-display text-lg font-semibold text-white">
              Builder Passport 2026
            </div>
            <p className="mt-1 text-sm text-zinc-400">
              Interactive retrospective presentation for {profile.builderName} ({profile.handle}).
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-6 text-sm text-zinc-400">
            <a href="#overview" className="hover:text-white transition-colors">
              Overview
            </a>
            <a href="#chapters" className="hover:text-white transition-colors">
              Chapters
            </a>
            <a href="#stamps" className="hover:text-white transition-colors">
              Stamps
            </a>
            <button
              type="button"
              onClick={() => {
                playSound('click', soundEnabled);
                setIsCustomizeOpen(true);
              }}
              className="hover:text-white transition-colors cursor-pointer"
            >
              Customize
            </button>
          </div>
        </div>
      </footer>

      <CustomizeDrawer
        isOpen={isCustomizeOpen}
        profile={profile}
        soundEnabled={soundEnabled}
        onClose={() => setIsCustomizeOpen(false)}
        onApplyProfile={handleApplyProfile}
      />

      <PresentationDeckModal
        isOpen={isPresentationOpen}
        profile={profile}
        soundEnabled={soundEnabled}
        onToggleSound={handleToggleSound}
        onClose={() => setIsPresentationOpen(false)}
        onInspectStamp={(stamp) => {
          setIsPresentationOpen(false);
          setSelectedStamp(stamp);
        }}
      />
    </div>
  );
}
