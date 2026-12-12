import React, { useState } from 'react';
import { PASSPORT_STAMPS, type PassportStamp } from '../data/wrappedData';

interface StampCardProps {
  stamp: PassportStamp;
  onSelect?: (stamp: PassportStamp) => void;
  compact?: boolean;
  isActive?: boolean;
}

const FallbackVectorArtwork: React.FC<{ stamp: PassportStamp }> = ({ stamp }) => {
  return (
    <div className="w-full h-full bg-[#0d1018] flex flex-col items-center justify-between p-4 text-center relative overflow-hidden">
      <svg
        viewBox="0 0 180 220"
        className="w-full h-full absolute inset-0 opacity-30 pointer-events-none"
        aria-hidden="true"
      >
        <circle cx="90" cy="110" r="64" fill="none" stroke={stamp.accentHex} strokeWidth="0.8" />
        <circle cx="90" cy="110" r="42" fill="none" stroke={stamp.accentHex} strokeWidth="0.6" strokeDasharray="3 3" />
        <line x1="18" y1="110" x2="162" y2="110" stroke={stamp.accentHex} strokeWidth="0.6" />
        <line x1="90" y1="26" x2="90" y2="194" stroke={stamp.accentHex} strokeWidth="0.6" />
      </svg>

      <div className="relative z-10 w-full flex items-center justify-between text-[10px] font-mono-tabular tracking-wider text-zinc-400">
        <span>{stamp.serial}</span>
        <span>2026</span>
      </div>

      <div className="relative z-10 flex flex-col items-center gap-2 my-auto">
        <div
          className="w-12 h-12 rounded-full border flex items-center justify-center"
          style={{ borderColor: `${stamp.accentHex}66`, color: stamp.accentHex }}
        >
          <svg viewBox="0 0 24 24" className="w-6 h-6" fill="currentColor" aria-hidden="true">
            <path d="M12 2L14.6 9.4L22 12L14.6 14.6L12 22L9.4 14.6L2 12L9.4 9.4L12 2Z" />
          </svg>
        </div>
        <div className="font-display text-2xl font-semibold text-white font-mono-tabular">
          {stamp.metricValue}
        </div>
        <div className="text-[11px] text-zinc-400 max-w-[14ch] leading-tight">
          {stamp.metricLabel}
        </div>
      </div>

      <div className="relative z-10 w-full border-t border-white/10 pt-2 text-[10px] font-mono-tabular text-zinc-400 tracking-wide">
        {stamp.postmarkCity}
      </div>
    </div>
  );
};

export const StampCard: React.FC<StampCardProps> = ({
  stamp,
  onSelect,
  compact = false,
  isActive = false,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const innerContent = (
    <>
      <div
        className={`stamp-frame w-full overflow-hidden transition-transform duration-200 ${
          compact ? 'aspect-[3/4]' : 'aspect-[3/4]'
        } ${
          isActive
            ? 'ring-2 ring-[#4285F4] ring-offset-2 ring-offset-[#070709]'
            : ''
        }`}
      >
        <div className="w-full h-full bg-[#0c0d12] overflow-hidden relative">
          {stamp.imageUrl && !imgFailed ? (
            <img
              src={stamp.imageUrl}
              alt={`${stamp.title} collector stamp`}
              referrerPolicy="no-referrer"
              onError={() => setImgFailed(true)}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <FallbackVectorArtwork stamp={stamp} />
          )}

          {/* Subtle circular cancellation postmark */}
          <div
            className="pointer-events-none absolute -bottom-3 -right-3 w-20 h-20 rounded-full border border-white/20 flex items-center justify-center rotate-[-16deg] bg-black/35 backdrop-blur-[1px]"
            aria-hidden="true"
          >
            <div className="text-[8px] font-mono-tabular text-zinc-200/80 text-center leading-tight px-1">
              <div>{stamp.issuedDate}</div>
              <div className="border-t border-white/20 mt-0.5 pt-0.5">{stamp.serial.split('·')[0].trim()}</div>
            </div>
          </div>
        </div>
      </div>

      {!compact && (
        <div className="mt-3 text-left">
          <div className="flex items-center gap-2 text-xs text-zinc-400 font-mono-tabular">
            <span>{stamp.serial}</span>
            <span aria-hidden="true">·</span>
            <span>{stamp.issuedDate}</span>
          </div>
          <h3 className="mt-1 font-display text-base font-semibold text-white group-hover:text-[#60A5FA] transition-colors">
            {stamp.title}
          </h3>
          <p className="mt-0.5 text-sm text-zinc-400 line-clamp-2">{stamp.subtitle}</p>
        </div>
      )}
    </>
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={() => onSelect(stamp)}
        aria-label={`Inspect stamp ${stamp.title}`}
        className="group w-full text-left cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#4285F4] rounded-lg"
      >
        {innerContent}
      </button>
    );
  }

  return <div className="group w-full">{innerContent}</div>;
};

export function findStampById(id?: string): PassportStamp {
  return PASSPORT_STAMPS.find((s) => s.id === id) || PASSPORT_STAMPS[0];
}
