import React, { useState } from 'react';
import { Loader2, Send, Volume2 } from 'lucide-react';
import { StepHeader } from '../StepHeader';
import { FloralPageBackdrop } from '../FloralPageBackdrop';

interface GuestFormStepProps {
  framedPhotoDataUrl: string;
  coupleNames: string;
  voiceDurationSec: number;
  hasVoiceNote: boolean;
  onBack: () => void;
  onSubmit: (guestName: string, wish: string) => Promise<void>;
}

export const GuestFormStep: React.FC<GuestFormStepProps> = ({
  framedPhotoDataUrl,
  coupleNames,
  voiceDurationSec,
  hasVoiceNote,
  onBack,
  onSubmit,
}) => {
  const [guestName, setGuestName] = useState('');
  const [wish, setWish] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = guestName.trim();
    if (!trimmed) {
      setError('Nama Anda wajib diisi.');
      return;
    }

    setError(null);
    setIsSubmitting(true);
    try {
      await onSubmit(trimmed, wish.trim());
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Gagal mengirim foto & ucapan. Silakan coba kembali.'
      );
      setIsSubmitting(false);
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-[#FAF5ED] text-[#253326]">
      <FloralPageBackdrop />
      <div className="relative z-10 flex min-h-[100dvh] flex-col">
      <StepHeader
        currentStepIndex={3}
        stepLabel="Hampir Selesai"
        backLabel="Suara"
        onBack={onBack}
      />

      <main className="mx-auto flex w-full max-w-md flex-1 flex-col justify-between px-5 py-6">
        <div className="flex flex-col items-center">
          <p className="text-center text-xs font-medium text-zinc-500">
            Tinggalkan nama dan doa restu Anda untuk {coupleNames}
          </p>

          <div className="mt-4 w-28 overflow-hidden rounded-xl shadow-md sm:w-32">
            <img
              src={framedPhotoDataUrl}
              alt="Pratinjau kartu foto"
              className="block h-auto w-full"
            />
          </div>

          {hasVoiceNote && (
            <div className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600">
              <Volume2 className="h-3.5 w-3.5 text-[#D91B3A]" />
              <span>
                Pesan suara terlampir <span aria-hidden="true">·</span>{' '}
                <span className="font-mono-tabular">
                  0:{String(voiceDurationSec).padStart(2, '0')}
                </span>
              </span>
            </div>
          )}
        </div>

        <form onSubmit={handleSubmit} className="mt-6 flex flex-1 flex-col justify-between gap-5">
          <div className="space-y-4">
            <div>
              <label
                htmlFor="guest-name-input"
                className="block text-sm font-semibold text-zinc-800"
              >
                Nama Anda <span className="text-[#D91B3A]">*</span>
              </label>
              <input
                id="guest-name-input"
                type="text"
                required
                maxLength={80}
                value={guestName}
                onChange={(e) => {
                  setGuestName(e.target.value);
                  if (error) setError(null);
                }}
                placeholder="Tulis nama lengkap Anda..."
                className="mt-1.5 min-h-[46px] w-full rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="guest-wish-input"
                className="block text-sm font-semibold text-zinc-800"
              >
                Ucapan &amp; Doa{' '}
                <span className="font-normal text-zinc-400">(opsional)</span>
              </label>
              <textarea
                id="guest-wish-input"
                rows={3}
                maxLength={500}
                value={wish}
                onChange={(e) => setWish(e.target.value)}
                placeholder={`Tulis ucapan selamat untuk ${coupleNames}...`}
                className="mt-1.5 w-full resize-none rounded-xl border border-zinc-300 bg-white px-4 py-3 text-sm text-zinc-900 placeholder:text-zinc-400 focus:border-zinc-900 focus:outline-none"
              />
            </div>

            {error && (
              <p role="alert" className="text-xs font-medium text-[#D91B3A]">
                {error}
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-xl bg-[#D91B3A] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#BE1531] active:scale-[0.98] disabled:opacity-80"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                <span>Mengirimkan...</span>
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                <span>Kirim Foto &amp; Ucapan</span>
              </>
            )}
          </button>
        </form>
      </main>
      </div>
    </div>
  );
};
