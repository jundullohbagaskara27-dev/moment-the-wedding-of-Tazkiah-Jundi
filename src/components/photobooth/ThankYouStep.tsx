import React from 'react';
import { Camera, Download, Images } from 'lucide-react';
import type { GuestSubmission } from '../../types';
import { FloralPageBackdrop } from '../FloralPageBackdrop';

interface ThankYouStepProps {
  submission: GuestSubmission;
  coupleNames: string;
  onPhotoAgain: () => void;
  onOpenGallery: () => void;
}

export const ThankYouStep: React.FC<ThankYouStepProps> = ({
  submission,
  coupleNames,
  onPhotoAgain,
  onOpenGallery,
}) => {
  const handleDownload = () => {
    const link = document.createElement('a');
    link.href = submission.framedImageUrl;
    const safeName = submission.guestName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '');
    link.download = `photobooth-${safeName || 'tamu'}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col items-center justify-between bg-[#FAF5ED] px-5 py-8 text-[#253326]">
      <FloralPageBackdrop />
      <div className="relative z-10 mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-center">
        <div className="text-center">
          <h1 className="font-editorial text-3xl font-semibold text-zinc-900 sm:text-4xl">
            Terima Kasih!
          </h1>
          <p className="mt-1.5 text-sm text-zinc-500">
            Foto dan ucapan Anda telah dikirim ke {coupleNames}.
          </p>
        </div>

        {/* Photobooth Dispenser Slot + Sliding Printed Photo Card */}
        <div className="mt-5 flex w-full max-w-[248px] flex-col items-center sm:max-w-[264px]">
          {/* Metallic Photobooth Slot */}
          <div className="relative z-20 flex h-12 w-full items-center justify-between rounded-xl bg-gradient-to-b from-zinc-800 via-zinc-900 to-zinc-950 px-4 shadow-lg">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-zinc-600" />
              <span className="text-[11px] font-semibold tracking-[0.22em] text-zinc-300 uppercase">
                Photobooth
              </span>
            </div>
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400 shadow-[0_0_8px_rgba(251,191,36,0.75)]" />
            {/* Slot mouth shadow */}
            <div className="absolute inset-x-4 -bottom-1 h-1.5 rounded-b-full bg-black/80" />
          </div>

          {/* Card ejection mask directly below the slot */}
          <div className="relative z-10 -mt-1 w-[86%] overflow-hidden pb-6 pt-1">
            <div className="animate-card-eject rounded-b-xl bg-white p-2.5 shadow-[0_18px_40px_-12px_rgba(0,0,0,0.28)] border border-zinc-200/80">
              <img
                src={submission.framedImageUrl}
                alt={`Foto kenangan ${submission.guestName}`}
                className="block h-auto w-full rounded-md"
              />
              <div className="mt-2.5 px-1 pb-1 text-center">
                <p className="text-xs font-semibold text-zinc-800 truncate">
                  {submission.guestName}
                </p>
                {submission.wish && (
                  <p className="mt-0.5 line-clamp-2 text-[11px] italic text-zinc-500">
                    “{submission.wish}”
                  </p>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* Action Buttons directly below the dispensed photo card */}
        <div className="mt-2 flex w-full max-w-xs items-center gap-3">
          <button
            type="button"
            onClick={handleDownload}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm font-semibold text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap"
          >
            <Download className="h-4 w-4" />
            <span>Unduh Foto</span>
          </button>

          <button
            type="button"
            onClick={onPhotoAgain}
            className="flex min-h-[48px] flex-1 items-center justify-center gap-2 rounded-xl bg-[#D91B3A] px-4 py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#BE1531] whitespace-nowrap"
          >
            <Camera className="h-4 w-4" />
            <span>Foto Lagi</span>
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenGallery}
          className="mt-5 inline-flex min-h-[40px] items-center gap-1.5 text-xs font-medium text-zinc-500 underline-offset-4 hover:text-zinc-900 hover:underline"
        >
          <Images className="h-3.5 w-3.5" />
          <span>Lihat Galeri Ucapan Tamu</span>
        </button>
      </div>
    </div>
  );
};
