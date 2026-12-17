import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  FlipHorizontal2,
  RefreshCw,
  Upload,
  AlertCircle,
  Grid2x2,
  Square,
} from 'lucide-react';
import type { PhotoLayoutMode } from '../../types';
import { StepHeader } from '../StepHeader';
import { playCountdownTone, playShutterSound } from '../../utils/photoComposer';

interface CameraStepProps {
  layoutMode: PhotoLayoutMode;
  onChangeLayoutMode: (mode: PhotoLayoutMode) => void;
  onBack: () => void;
  onCaptured: (photos: string[]) => void;
}

type TimerMode = 0 | 3 | 5;

export const CameraStep: React.FC<CameraStepProps> = ({
  layoutMode,
  onChangeLayoutMode,
  onBack,
  onCaptured,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const capturedListRef = useRef<string[]>([]);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isMirrored, setIsMirrored] = useState(true);
  const [timerMode, setTimerMode] = useState<TimerMode>(3);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [capturedList, setCapturedList] = useState<string[]>([]);
  const [isSequenceActive, setIsSequenceActive] = useState(false);
  const [showFlash, setShowFlash] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

  const totalShotsNeeded = layoutMode === 'grid-9-16' ? 4 : 1;

  const stopStream = useCallback(() => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
  }, []);

  const startCamera = useCallback(
    async (mode: 'user' | 'environment') => {
      stopStream();
      setCameraReady(false);
      setCameraError(null);

      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraError(
          'Browser ini belum mendukung akses kamera langsung. Anda dapat mengunggah foto dari galeri perangkat.'
        );
        return;
      }

      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: {
            facingMode: { ideal: mode },
            width: { ideal: 1440 },
            height: { ideal: 1920 },
          },
          audio: false,
        });
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play();
        }
        setCameraReady(true);
      } catch {
        setCameraError(
          'Izin kamera tidak aktif atau kamera tidak tersedia. Izinkan akses kamera atau pilih foto dari galeri.'
        );
      }
    },
    [stopStream]
  );

  useEffect(() => {
    void startCamera(facingMode);
    return () => {
      stopStream();
    };
  }, [facingMode, startCamera, stopStream]);

  const triggerFlash = useCallback(() => {
    setShowFlash(false);
    window.requestAnimationFrame(() => {
      setShowFlash(true);
      window.setTimeout(() => setShowFlash(false), 240);
    });
  }, []);

  const captureSingleFrame = useCallback((): string | null => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return null;

    playShutterSound();
    triggerFlash();

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    if (isMirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    return canvas.toDataURL('image/jpeg', 0.92);
  }, [isMirrored, triggerFlash]);

  const takeSnapshot = useCallback(() => {
    const dataUrl = captureSingleFrame();
    if (!dataUrl) {
      setIsSequenceActive(false);
      return;
    }

    if (layoutMode === 'single-4-5' || layoutMode === 'single-4-3') {
      window.setTimeout(() => {
        stopStream();
        onCaptured([dataUrl]);
      }, 260);
      return;
    }

    // 9:16 Grid 4 Foto sequential capture
    const nextList = [...capturedListRef.current, dataUrl];
    capturedListRef.current = nextList;
    setCapturedList(nextList);

    if (nextList.length >= 4) {
      window.setTimeout(() => {
        setIsSequenceActive(false);
        stopStream();
        onCaptured(nextList);
      }, 320);
    } else {
      // Short pause before next countdown so guest can change pose
      const nextCountdown = timerMode === 0 ? 2 : timerMode;
      window.setTimeout(() => {
        setCountdown(nextCountdown);
      }, 450);
    }
  }, [captureSingleFrame, layoutMode, onCaptured, stopStream, timerMode]);

  useEffect(() => {
    if (countdown === null) return;

    if (countdown === 0) {
      setCountdown(null);
      takeSnapshot();
      return;
    }

    playCountdownTone(countdown === 1);
    const timer = window.setTimeout(() => {
      setCountdown((prev) => (prev !== null ? prev - 1 : null));
    }, 950);

    return () => window.clearTimeout(timer);
  }, [countdown, takeSnapshot]);

  const handleShutterPress = () => {
    if (!cameraReady || countdown !== null || isSequenceActive) return;

    if (layoutMode === 'grid-9-16') {
      capturedListRef.current = [];
      setCapturedList([]);
      setIsSequenceActive(true);
    }

    if (timerMode === 0) {
      takeSnapshot();
    } else {
      setCountdown(timerMode);
    }
  };

  const handleSelectLayout = (nextMode: PhotoLayoutMode) => {
    if (countdown !== null || isSequenceActive) return;
    capturedListRef.current = [];
    setCapturedList([]);
    onChangeLayoutMode(nextMode);
  };

  const handleToggleCamera = () => {
    if (countdown !== null || isSequenceActive) return;
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    setIsMirrored(next === 'user');
  };

  const handleFallbackFileUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files ?? []);
    e.target.value = '';
    if (files.length === 0) return;

    const readFileAsDataUrl = (file: File) =>
      new Promise<string>((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => {
          if (typeof reader.result === 'string') resolve(reader.result);
          else reject(new Error('Gagal membaca file'));
        };
        reader.onerror = () => reject(new Error('Gagal membaca file'));
        reader.readAsDataURL(file);
      });

    try {
      const isSingle = layoutMode === 'single-4-5' || layoutMode === 'single-4-3';
      const selected = isSingle ? [files[0]] : files.slice(0, 4);
      const urls = await Promise.all(selected.map(readFileAsDataUrl));
      const finalPhotos = isSingle
        ? [urls[0]]
        : [0, 1, 2, 3].map((idx) => urls[idx % urls.length]);

      stopStream();
      onCaptured(finalPhotos);
    } catch {
      // ignore read errors
    }
  };

  const isBusy = countdown !== null || isSequenceActive;

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-zinc-950 text-white">
      <StepHeader
        currentStepIndex={0}
        stepLabel="Ambil Foto"
        backLabel="Beranda"
        onBack={() => {
          stopStream();
          onBack();
        }}
        dark
      />

      {/* Live Video Preview Area */}
      <div className="relative flex flex-1 items-center justify-center overflow-hidden bg-black">
        <video
          ref={videoRef}
          autoPlay
          playsInline
          muted
          className={`h-full w-full max-h-[calc(100dvh-216px)] object-cover ${
            isMirrored ? '-scale-x-100' : ''
          }`}
        />

        {/* Framing guide */}
        {cameraReady && countdown === null && (
          <div
            aria-hidden="true"
            className={`pointer-events-none absolute inset-6 mx-auto rounded-2xl border border-white/15 ${
              layoutMode === 'single-4-5' || layoutMode === 'single-4-3'
                ? 'aspect-[4/5] max-w-md'
                : 'aspect-[4/5] max-w-sm'
            }`}
          />
        )}

        {/* 4-Shot Progress Strip in 9:16 Grid Mode */}
        {layoutMode === 'grid-9-16' && cameraReady && (
          <div className="pointer-events-none absolute inset-x-0 top-3 z-20 flex flex-col items-center gap-2 px-4">
            <div className="flex items-center gap-2 rounded-xl bg-black/60 px-3 py-2 backdrop-blur-md">
              {[0, 1, 2, 3].map((slotIdx) => {
                const thumb = capturedList[slotIdx];
                const isNext =
                  capturedList.length === slotIdx && isSequenceActive;
                return (
                  <div
                    key={slotIdx}
                    className={`relative flex h-12 w-9 items-center justify-center overflow-hidden rounded-md border text-[11px] font-semibold transition-all ${
                      thumb
                        ? 'border-emerald-400 bg-zinc-800'
                        : isNext
                        ? 'border-[#D91B3A] bg-[#D91B3A]/20 text-white ring-2 ring-[#D91B3A]/40'
                        : 'border-white/20 bg-white/5 text-white/60'
                    }`}
                  >
                    {thumb ? (
                      <img
                        src={thumb}
                        alt={`Foto ${slotIdx + 1}`}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <span>{slotIdx + 1}</span>
                    )}
                  </div>
                );
              })}
            </div>
            {isSequenceActive && (
              <span className="rounded-md bg-black/65 px-2.5 py-0.5 text-[11px] font-medium text-white backdrop-blur-sm">
                Foto {Math.min(capturedList.length + 1, 4)} dari 4
              </span>
            )}
          </div>
        )}

        {/* Huge 3-2-1 Countdown Overlay directly over video */}
        {countdown !== null && countdown > 0 && (
          <div
            key={`${capturedList.length}-${countdown}`}
            className="animate-countdown-pop pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center bg-black/25"
          >
            {layoutMode === 'grid-9-16' && (
              <span className="mb-2 rounded-md bg-black/55 px-3 py-1 text-xs font-semibold tracking-wider text-white uppercase">
                Foto {capturedList.length + 1} / {totalShotsNeeded}
              </span>
            )}
            <span className="font-editorial text-[9rem] leading-none font-bold text-white drop-shadow-[0_10px_35px_rgba(0,0,0,0.8)] sm:text-[11rem] tabular-nums">
              {countdown}
            </span>
          </div>
        )}

        {/* Camera flash on snap */}
        {showFlash && (
          <div
            aria-hidden="true"
            className="animate-shutter-flash pointer-events-none absolute inset-0 z-30 bg-white"
          />
        )}

        {/* Camera permission / unavailable fallback */}
        {cameraError && (
          <div className="absolute inset-0 z-20 flex items-center justify-center bg-zinc-950/92 px-6">
            <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-zinc-900 p-6 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-[#D91B3A]/15 text-[#FF5D78]">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h2 className="mt-4 font-editorial text-xl font-semibold text-white">
                Kamera Tidak Tersedia
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-zinc-400">
                {cameraError}
              </p>
              <div className="mt-6 flex flex-col gap-2.5">
                <button
                  type="button"
                  onClick={() => void startCamera(facingMode)}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-semibold text-zinc-950 transition-colors hover:bg-zinc-200"
                >
                  <RefreshCw className="h-4 w-4" />
                  <span>Coba Aktifkan Kamera</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-[#D91B3A] px-4 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BE1531]"
                >
                  <Upload className="h-4 w-4" />
                  <span>
                    {layoutMode === 'grid-9-16'
                      ? 'Pilih 4 Foto dari Galeri'
                      : 'Pilih Foto dari Galeri'}
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Camera Controls */}
      <footer className="relative z-20 border-t border-white/10 bg-zinc-950/95 px-5 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3">
          {/* Layout Ratio + Timer controls */}
          <div className="flex w-full flex-wrap items-center justify-center gap-2">
            {/* Layout size choice: 4:5 (1 Foto) vs 9:16 (Grid 4 Foto) */}
            <div
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 p-1"
              role="group"
              aria-label="Pilih ukuran foto"
            >
              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleSelectLayout('single-4-5')}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  layoutMode === 'single-4-5' || layoutMode === 'single-4-3'
                    ? 'bg-[#D91B3A] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Square className="h-3.5 w-3.5" />
                <span>4:5 · 1 Foto</span>
              </button>
              <button
                type="button"
                disabled={isBusy}
                onClick={() => handleSelectLayout('grid-9-16')}
                className={`inline-flex min-h-[34px] items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  layoutMode === 'grid-9-16'
                    ? 'bg-[#D91B3A] text-white'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                <Grid2x2 className="h-3.5 w-3.5" />
                <span>9:16 · Grid 4 Foto</span>
              </button>
            </div>

            {/* Timer mode selector */}
            <div
              className="inline-flex items-center gap-1 rounded-lg bg-zinc-900 p-1"
              role="group"
              aria-label="Pilih hitung mundur kamera"
            >
              {(
                [
                  { value: 0, label: 'Langsung' },
                  { value: 3, label: '3s' },
                  { value: 5, label: '5s' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  disabled={isBusy}
                  onClick={() => setTimerMode(opt.value)}
                  className={`min-h-[34px] rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                    timerMode === opt.value
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Shutter + Auxiliary controls */}
          <div className="flex w-full items-center justify-between px-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={isBusy}
              aria-label="Unggah foto dari galeri"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800 disabled:opacity-40"
            >
              <Upload className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleShutterPress}
              disabled={!cameraReady || isBusy}
              aria-label={
                layoutMode === 'grid-9-16'
                  ? 'Jepret 4 foto berurutan'
                  : 'Jepret foto'
              }
              className="group relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-white p-1 transition-transform active:scale-95 disabled:opacity-40"
            >
              <span className="flex h-full w-full items-center justify-center rounded-full bg-white transition-colors group-hover:bg-zinc-100">
                <Camera className="h-6 w-6 text-zinc-900" />
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleCamera}
              disabled={isBusy}
              aria-label="Putar kamera depan atau belakang"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800 disabled:opacity-40"
            >
              <FlipHorizontal2 className="h-5 w-5" />
            </button>
          </div>
        </div>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          multiple={layoutMode === 'grid-9-16'}
          onChange={(e) => void handleFallbackFileUpload(e)}
          className="hidden"
        />
      </footer>
    </div>
  );
};
