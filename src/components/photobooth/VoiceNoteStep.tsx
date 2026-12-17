import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Square,
  Play,
  Pause,
  RotateCcw,
  ArrowRight,
  AlertCircle,
} from 'lucide-react';
import { StepHeader } from '../StepHeader';
import { FloralPageBackdrop } from '../FloralPageBackdrop';

interface VoiceNoteStepProps {
  framedPhotoDataUrl: string;
  coupleNames: string;
  voiceNoteDataUrl: string | null;
  voiceDurationSec: number;
  onSaveVoice: (dataUrl: string | null, durationSec: number) => void;
  onBack: () => void;
  onNext: () => void;
}

const MAX_RECORDING_SECONDS = 30;

function formatTimer(sec: number): string {
  const m = Math.floor(sec / 60);
  const s = sec % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

export const VoiceNoteStep: React.FC<VoiceNoteStepProps> = ({
  framedPhotoDataUrl,
  coupleNames,
  voiceNoteDataUrl,
  voiceDurationSec,
  onSaveVoice,
  onBack,
  onNext,
}) => {
  const [useVoiceMode, setUseVoiceMode] = useState<'with-voice' | 'no-voice'>(
    'with-voice'
  );
  const [isRecording, setIsRecording] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [micError, setMicError] = useState<string | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioBars, setAudioBars] = useState<number[]>([
    0.2, 0.35, 0.25, 0.4, 0.25, 0.3, 0.2,
  ]);

  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const audioElRef = useRef<HTMLAudioElement | null>(null);
  const elapsedRef = useRef(0);

  const cleanupRecording = useCallback(() => {
    if (timerRef.current !== null) {
      window.clearInterval(timerRef.current);
      timerRef.current = null;
    }
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    if (audioContextRef.current) {
      void audioContextRef.current.close();
      audioContextRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => {
      cleanupRecording();
      if (audioElRef.current) {
        audioElRef.current.pause();
      }
    };
  }, [cleanupRecording]);

  const stopRecording = useCallback(() => {
    if (
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state !== 'inactive'
    ) {
      mediaRecorderRef.current.stop();
    }
    setIsRecording(false);
  }, []);

  const startRecording = async () => {
    setMicError(null);
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      setMicError('Browser ini tidak mendukung perekaman suara.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      chunksRef.current = [];

      const mimeType = MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
        ? 'audio/webm;codecs=opus'
        : MediaRecorder.isTypeSupported('audio/mp4')
        ? 'audio/mp4'
        : '';

      let recorder: MediaRecorder;
      try {
        recorder = mimeType
          ? new MediaRecorder(stream, {
              mimeType,
              audioBitsPerSecond: 24000,
            })
          : new MediaRecorder(stream, { audioBitsPerSecond: 24000 });
      } catch {
        recorder = mimeType
          ? new MediaRecorder(stream, { mimeType })
          : new MediaRecorder(stream);
      }

      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          chunksRef.current.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const finalDuration = Math.max(1, elapsedRef.current);
        const blob = new Blob(chunksRef.current, {
          type: recorder.mimeType || 'audio/webm',
        });
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            onSaveVoice(reader.result, finalDuration);
          }
        };
        reader.readAsDataURL(blob);
        cleanupRecording();
      };

      try {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext: typeof AudioContext })
            .webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          audioContextRef.current = ctx;
          const source = ctx.createMediaStreamSource(stream);
          const analyser = ctx.createAnalyser();
          analyser.fftSize = 32;
          source.connect(analyser);
          const freqData = new Uint8Array(analyser.frequencyBinCount);

          const updateBars = () => {
            analyser.getByteFrequencyData(freqData);
            const sampled = [0, 1, 2, 3, 4, 5, 6].map((idx) => {
              const v = freqData[idx % freqData.length] ?? 0;
              return Math.max(0.18, Math.min(1, v / 180));
            });
            setAudioBars(sampled);
            rafRef.current = requestAnimationFrame(updateBars);
          };
          rafRef.current = requestAnimationFrame(updateBars);
        }
      } catch {
        // fallback if analyser unavailable
      }

      elapsedRef.current = 0;
      setElapsedSec(0);
      setIsRecording(true);
      recorder.start();

      timerRef.current = window.setInterval(() => {
        elapsedRef.current += 1;
        setElapsedSec(elapsedRef.current);
        if (elapsedRef.current >= MAX_RECORDING_SECONDS) {
          stopRecording();
        }
      }, 1000);
    } catch {
      setMicError(
        'Izin mikrofon ditolak atau tidak tersedia. Anda dapat memilih "Tanpa Pesan Suara" di atas.'
      );
      cleanupRecording();
    }
  };

  const togglePlayback = () => {
    if (!voiceNoteDataUrl) return;
    if (!audioElRef.current) {
      const audio = new Audio(voiceNoteDataUrl);
      audio.onended = () => setIsPlaying(false);
      audioElRef.current = audio;
    }
    if (isPlaying) {
      audioElRef.current.pause();
      setIsPlaying(false);
    } else {
      void audioElRef.current.play();
      setIsPlaying(true);
    }
  };

  const handleResetVoice = () => {
    if (audioElRef.current) {
      audioElRef.current.pause();
      audioElRef.current = null;
    }
    setIsPlaying(false);
    setElapsedSec(0);
    onSaveVoice(null, 0);
  };

  const handleSelectMode = (mode: 'with-voice' | 'no-voice') => {
    if (isRecording) return;
    setUseVoiceMode(mode);
    if (mode === 'no-voice') {
      handleResetVoice();
    }
  };

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-[#FAF5ED] text-[#253326]">
      <FloralPageBackdrop />
      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <StepHeader
          currentStepIndex={2}
          stepLabel="Pesan Suara"
          backLabel="Edit"
          onBack={() => {
            cleanupRecording();
            onBack();
          }}
        />

        <main className="mx-auto flex w-full max-w-md flex-1 flex-col items-center justify-between px-5 py-6">
          <div className="flex w-full flex-col items-center text-center">
            <p className="text-xs font-medium text-zinc-500">
              Pilih apakah Anda ingin menambahkan ucapan suara untuk{' '}
              {coupleNames}
            </p>

            {/* Compact Framed Card Preview */}
            <div className="mt-4 w-32 overflow-hidden rounded-xl shadow-lg sm:w-36">
              <img
                src={framedPhotoDataUrl}
                alt="Kartu foto Anda"
                className="block h-auto w-full"
              />
            </div>

            {/* Choice: Pakai Pesan Suara vs Tanpa Pesan Suara */}
            <div
              className="mt-5 inline-flex w-full max-w-xs items-center gap-1.5 rounded-xl border border-zinc-200 bg-white p-1 shadow-xs"
              role="group"
              aria-label="Pilihan pesan suara"
            >
              <button
                type="button"
                disabled={isRecording}
                onClick={() => handleSelectMode('with-voice')}
                className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  useVoiceMode === 'with-voice'
                    ? 'bg-[#D91B3A] text-white'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <Mic className="h-3.5 w-3.5" />
                <span>Pakai Suara</span>
              </button>
              <button
                type="button"
                disabled={isRecording}
                onClick={() => handleSelectMode('no-voice')}
                className={`flex min-h-[40px] flex-1 items-center justify-center gap-1.5 rounded-lg px-3 text-xs font-semibold transition-colors whitespace-nowrap ${
                  useVoiceMode === 'no-voice'
                    ? 'bg-zinc-900 text-white'
                    : 'text-zinc-600 hover:text-zinc-900'
                }`}
              >
                <MicOff className="h-3.5 w-3.5" />
                <span>Tanpa Suara</span>
              </button>
            </div>
          </div>

          {/* Voice Recorder or No-Voice Confirmation */}
          <div className="my-6 flex w-full flex-col items-center">
            {useVoiceMode === 'no-voice' ? (
              <div className="w-full rounded-2xl border border-zinc-200 bg-white/90 p-5 text-center shadow-xs">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-zinc-100 text-zinc-600">
                  <MicOff className="h-5 w-5" />
                </div>
                <p className="mt-3 text-sm font-semibold text-zinc-900">
                  Kirim Tanpa Pesan Suara
                </p>
                <p className="mt-1 text-xs text-zinc-500">
                  Anda tetap bisa menuliskan nama dan ucapan doa di langkah
                  berikutnya.
                </p>
              </div>
            ) : (
              <>
                {micError && (
                  <div className="mb-4 flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-left text-xs text-amber-900">
                    <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" />
                    <span>{micError}</span>
                  </div>
                )}

                {!isRecording && !voiceNoteDataUrl && (
                  <div className="flex flex-col items-center">
                    <button
                      type="button"
                      onClick={() => void startRecording()}
                      aria-label="Mulai rekam pesan suara"
                      className="flex h-20 w-20 items-center justify-center rounded-full bg-[#D91B3A] text-white shadow-lg shadow-[#D91B3A]/30 transition-transform hover:bg-[#BE1531] active:scale-95"
                    >
                      <Mic className="h-8 w-8" />
                    </button>
                    <span className="mt-3 text-sm font-medium text-zinc-700">
                      Tekan untuk merekam
                    </span>
                    <span className="mt-1 text-xs text-zinc-400">
                      Maksimal {MAX_RECORDING_SECONDS} detik
                    </span>
                  </div>
                )}

                {isRecording && (
                  <div className="flex flex-col items-center">
                    <div
                      aria-hidden="true"
                      className="mb-4 flex h-10 items-center gap-1.5"
                    >
                      {audioBars.map((level, i) => (
                        <span
                          key={i}
                          className="w-1.5 rounded-full bg-[#D91B3A] transition-transform duration-75"
                          style={{
                            height: '36px',
                            transform: `scaleY(${level})`,
                          }}
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      onClick={stopRecording}
                      aria-label="Hentikan rekaman suara"
                      className="flex h-20 w-20 items-center justify-center rounded-full bg-[#D91B3A] text-white shadow-lg shadow-[#D91B3A]/30 transition-transform hover:bg-[#BE1531] active:scale-95"
                    >
                      <Square className="h-7 w-7 fill-white" />
                    </button>

                    <p className="font-mono-tabular mt-3 text-xl font-semibold text-zinc-900">
                      {formatTimer(elapsedSec)}
                    </p>
                    <p className="mt-0.5 text-xs text-zinc-500">
                      Sedang merekam... Tekan stop jika selesai
                    </p>
                  </div>
                )}

                {!isRecording && voiceNoteDataUrl && (
                  <div className="w-full rounded-2xl border border-zinc-200 bg-white p-4 shadow-sm">
                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={togglePlayback}
                        aria-label={isPlaying ? 'Jeda rekaman' : 'Putar rekaman'}
                        className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[#D91B3A] text-white hover:bg-[#BE1531]"
                      >
                        {isPlaying ? (
                          <Pause className="h-4 w-4 fill-white" />
                        ) : (
                          <Play className="ml-0.5 h-4 w-4 fill-white" />
                        )}
                      </button>

                      <div className="flex flex-1 flex-col">
                        <span className="text-xs font-semibold text-zinc-900">
                          Pesan Suara Tersimpan
                        </span>
                        <span className="font-mono-tabular text-xs text-zinc-500">
                          Durasi {formatTimer(voiceDurationSec)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={handleResetVoice}
                        className="inline-flex min-h-[40px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Ulang</span>
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Bottom Action */}
          <div className="w-full">
            {useVoiceMode === 'no-voice' ? (
              <button
                type="button"
                onClick={onNext}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#D91B3A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BE1531]"
              >
                <span>Lanjut Tanpa Pesan Suara</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : voiceNoteDataUrl ? (
              <button
                type="button"
                onClick={onNext}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#D91B3A] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#BE1531]"
              >
                <span>Lanjut ke Ucapan</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            ) : (
              <button
                type="button"
                disabled={isRecording}
                onClick={onNext}
                className="flex min-h-[48px] w-full items-center justify-center rounded-xl text-sm font-medium text-zinc-500 transition-colors hover:bg-zinc-200/50 hover:text-zinc-900 disabled:opacity-40"
              >
                Lewati Pesan Suara
              </button>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
