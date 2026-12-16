import React, { useEffect, useRef, useState } from 'react';
import { Camera, Images } from 'lucide-react';
import type { EventConfig } from '../../types';
import { WATERCOLOR_THEME_BG_URL } from '../../utils/photoComposer';

interface WelcomeScreenProps {
  config: EventConfig;
  onStartPhotobooth: () => void;
  onOpenQrStudio: () => void;
  onOpenGallery: () => void;
}

export const WelcomeScreen: React.FC<WelcomeScreenProps> = ({
  config,
  onStartPhotobooth,
  onOpenQrStudio,
  onOpenGallery,
}) => {
  const [showEnvelopeIntro, setShowEnvelopeIntro] = useState(true);
  const tapCountRef = useRef(0);
  const tapTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setShowEnvelopeIntro(false);
    }, 850);
    return () => window.clearTimeout(timer);
  }, []);

  const handleMonogramTap = () => {
    tapCountRef.current += 1;
    if (tapTimerRef.current !== null) {
      window.clearTimeout(tapTimerRef.current);
    }
    if (tapCountRef.current >= 3) {
      tapCountRef.current = 0;
      onOpenQrStudio();
      return;
    }
    tapTimerRef.current = window.setTimeout(() => {
      tapCountRef.current = 0;
    }, 1200);
  };

  const parts = config.coupleNames.split('&').map((p) => p.trim());
  const hasAmpersand = parts.length === 2;

  return (
    <div className="relative min-h-[100dvh] w-full overflow-hidden bg-[#FAF5ED] text-[#253326] flex flex-col justify-between">
      {/* Full-screen Watercolor Botanical Garden Backdrop */}
      <img
        src={WATERCOLOR_THEME_BG_URL}
        alt={`Latar taman bunga pernikahan ${config.coupleNames}`}
        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
      />

      {/* Soft center cream halo for crisp WCAG AA legibility over watercolor center */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 90% 52% at 50% 44%, rgba(252, 248, 241, 0.88) 0%, rgba(252, 248, 241, 0.62) 56%, rgba(252, 248, 241, 0.08) 100%)',
        }}
      />

      {/* Quick white envelope opening intro */}
      {showEnvelopeIntro && (
        <div
          aria-hidden="true"
          className="animate-envelope-intro pointer-events-none fixed inset-0 z-50 flex items-center justify-center bg-[#FAF5ED]"
        >
          <div className="relative flex h-44 w-64 items-center justify-center rounded-xl border border-[#5A6B5C]/25 bg-white shadow-xl">
            <div className="absolute inset-x-0 top-0 h-20 rounded-t-xl border-b border-[#5A6B5C]/15 bg-[#FCF9F3]" />
            <div className="relative z-10 flex h-12 w-12 items-center justify-center rounded-full border border-[#5A6B5C]/35 bg-[#FAF5ED] text-sm font-editorial font-semibold text-[#2E3E2F]">
              {config.monogram}
            </div>
          </div>
        </div>
      )}

      {/* Subtle top bar for guests (Galeri Tamu only; no Kartu QR shown to guests) */}
      <header className="relative z-20 flex items-center justify-between gap-4 px-5 py-4 sm:px-8">
        <span
          onClick={handleMonogramTap}
          className="font-editorial text-base font-semibold tracking-wide text-[#253326] bg-white/75 backdrop-blur-md px-3 py-1.5 rounded-lg border border-[#5A6B5C]/15 whitespace-nowrap shrink-0 select-none"
        >
          {config.monogram}
        </span>

        <div className="flex items-center gap-2 sm:gap-3 shrink-0">
          <button
            type="button"
            onClick={onOpenGallery}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-lg border border-[#5A6B5C]/20 bg-white/80 px-3.5 py-2 text-xs font-medium text-[#253326] backdrop-blur-md transition-colors hover:bg-white whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#253326]"
          >
            <Images className="h-3.5 w-3.5 text-[#4E6350]" />
            <span>Galeri Tamu</span>
          </button>
        </div>
      </header>

      {/* Center Hero Content nestled inside the luminous botanical canvas */}
      <main className="relative z-20 mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-center px-6 pb-16 pt-2 text-center sm:pb-20">
        {config.coverPhotoUrl && (
          <div className="mb-5 h-36 w-28 overflow-hidden rounded-t-full rounded-b-xl border-2 border-[#5A6B5C]/40 bg-white p-1 shadow-md sm:h-44 sm:w-36">
            <img
              src={config.coverPhotoUrl}
              alt={`Foto pengantin ${config.coupleNames}`}
              referrerPolicy="no-referrer"
              className="h-full w-full rounded-t-full rounded-b-lg object-cover"
            />
          </div>
        )}

        <p className="text-[11px] font-semibold tracking-[0.26em] text-[#5B6B5C] uppercase">
          The Wedding of
        </p>

        {hasAmpersand ? (
          <h1 className="mt-2.5 font-editorial text-5xl leading-[1.06] font-semibold tracking-tight text-[#243326] sm:text-7xl text-balance">
            <span className="block">{parts[0]}</span>
            <span className="my-0.5 block text-3xl font-normal italic text-[#B34B5D] sm:text-4xl">
              &amp;
            </span>
            <span className="block">{parts[1]}</span>
          </h1>
        ) : (
          <h1 className="mt-2.5 font-editorial text-5xl leading-[1.08] font-semibold tracking-tight text-[#243326] sm:text-7xl text-balance">
            {config.coupleNames}
          </h1>
        )}

        <p className="mt-4 text-xs font-semibold tracking-[0.2em] text-[#4E6050] uppercase">
          Wedding Photobooth
        </p>
        <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-[#3F4D40] sm:text-base">
          {config.subtitle || 'Abadikan momen berharga ini bersama kami'}
        </p>

        <div className="mt-7 w-full max-w-xs">
          <button
            type="button"
            onClick={onStartPhotobooth}
            className="flex min-h-[52px] w-full items-center justify-center gap-2.5 rounded-xl bg-[#D91B3A] px-7 py-3.5 text-base font-semibold text-white shadow-lg shadow-[#D91B3A]/25 transition-all duration-150 hover:bg-[#BE1531] active:scale-[0.98] whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#253326]"
          >
            <Camera className="h-5 w-5" />
            <span>Mulai Photobooth</span>
          </button>
        </div>

        <p className="mt-4 rounded-lg bg-white/75 px-3.5 py-1 text-xs font-medium text-[#3B4A3C] backdrop-blur-xs">
          {config.eventDate} <span aria-hidden="true">·</span> {config.venue}
        </p>
      </main>
    </div>
  );
};
