import React from 'react';
import { Play } from 'lucide-react';

interface TopNavProps {
  onStartPresentation: () => void;
}

export const TopNav: React.FC<TopNavProps> = ({ onStartPresentation }) => {
  return (
    <header className="sticky top-0 z-40 bg-[#070709]/85 backdrop-blur-md border-b border-white/[0.07]">
      <div className="max-w-[1200px] mx-auto px-6 h-16 flex items-center justify-between gap-8">
        <a
          href="#overview"
          className="font-display text-base font-semibold tracking-tight text-white whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
        >
          Builder Passport 2026
        </a>

        <nav
          aria-label="Primary navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-zinc-400"
        >
          <a
            href="#overview"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
          >
            Overview
          </a>
          <a
            href="#chapters"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
          >
            Chapters
          </a>
          <a
            href="#stamps"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
          >
            Stamps
          </a>
          <a
            href="#passport"
            className="hover:text-white transition-colors whitespace-nowrap shrink-0 py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded"
          >
            Passport
          </a>
        </nav>

        <div className="flex items-center shrink-0">
          <button
            type="button"
            onClick={onStartPresentation}
            className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-zinc-950 bg-white rounded-lg hover:bg-zinc-200 transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4]"
          >
            <Play className="w-3.5 h-3.5 fill-current" aria-hidden="true" />
            <span>Present Deck</span>
          </button>
        </div>
      </div>
    </header>
  );
};
