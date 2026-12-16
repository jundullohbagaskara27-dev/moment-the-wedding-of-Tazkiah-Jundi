import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Camera,
  FlipHorizontal2,
  RefreshCw,
  Upload,
  AlertCircle,
} from 'lucide-react';
import { StepHeader } from '../StepHeader';
import { playCountdownTone, playShutterSound } from '../../utils/photoComposer';

interface CameraStepProps {
  onBack: () => void;
  onCaptured: (rawDataUrl: string) => void;
}

type TimerMode = 0 | 3 | 5;

export const CameraStep: React.FC<CameraStepProps> = ({
  onBack,
  onCaptured,
}) => {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [isMirrored, setIsMirrored] = useState(true);
  const [timerMode, setTimerMode] = useState<TimerMode>(3);
  const [countdown, setCountdown] = useState<number | null>(null);
  const [showFlash, setShowFlash] = useState(false);
  const [cameraReady, setCameraReady] = useState(false);
  const [cameraError, setCameraError] = useState<string | null>(null);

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

  const takeSnapshot = useCallback(() => {
    const video = videoRef.current;
    if (!video || video.videoWidth === 0 || video.videoHeight === 0) return;

    playShutterSound();
    setShowFlash(true);

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (isMirrored) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(video, 0, 0, canvas.width, canvas.height);

    const dataUrl = canvas.toDataURL('image/jpeg', 0.92);
    window.setTimeout(() => {
      stopStream();
      onCaptured(dataUrl);
    }, 260);
  }, [isMirrored, onCaptured, stopStream]);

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
    if (!cameraReady || countdown !== null) return;
    if (timerMode === 0) {
      takeSnapshot();
    } else {
      setCountdown(timerMode);
    }
  };

  const handleToggleCamera = () => {
    if (countdown !== null) return;
    const next = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(next);
    setIsMirrored(next === 'user');
  };

  const handleFallbackFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        stopStream();
        onCaptured(reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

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
          className={`h-full w-full max-h-[calc(100dvh-180px)] object-cover ${
            isMirrored ? '-scale-x-100' : ''
          }`}
        />

        {/* Subtle framing guide corners */}
        {cameraReady && countdown === null && (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-6 mx-auto max-w-md rounded-2xl border border-white/15"
          />
        )}

        {/* Huge 3-2-1 Countdown Overlay directly over video */}
        {countdown !== null && countdown > 0 && (
          <div
            key={countdown}
            className="animate-countdown-pop pointer-events-none absolute inset-0 z-20 flex items-center justify-center bg-black/25"
          >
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
                  <span>Pilih Foto dari Galeri</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Camera Controls */}
      <footer className="relative z-20 border-t border-white/10 bg-zinc-950/95 px-5 py-4 backdrop-blur-md">
        <div className="mx-auto flex max-w-md flex-col items-center gap-3.5">
          {/* Timer mode selector matching reference */}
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
                disabled={countdown !== null}
                onClick={() => setTimerMode(opt.value)}
                className={`min-h-[36px] rounded-md px-3.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                  timerMode === opt.value
                    ? 'bg-white text-zinc-950'
                    : 'text-zinc-400 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {/* Shutter + Auxiliary controls */}
          <div className="flex w-full items-center justify-between px-4">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              disabled={countdown !== null}
              aria-label="Unggah foto dari galeri"
              className="flex h-12 w-12 items-center justify-center rounded-full bg-zinc-900 text-zinc-200 transition-colors hover:bg-zinc-800 disabled:opacity-40"
            >
              <Upload className="h-5 w-5" />
            </button>

            <button
              type="button"
              onClick={handleShutterPress}
              disabled={!cameraReady || countdown !== null}
              aria-label="Jepret foto"
              className="group relative flex h-[72px] w-[72px] items-center justify-center rounded-full border-4 border-white p-1 transition-transform active:scale-95 disabled:opacity-40"
            >
              <span className="flex h-full w-full items-center justify-center rounded-full bg-white transition-colors group-hover:bg-zinc-100">
                <Camera className="h-6 w-6 text-zinc-900" />
              </span>
            </button>

            <button
              type="button"
              onClick={handleToggleCamera}
              disabled={countdown !== null}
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
          onChange={handleFallbackFileUpload}
          className="hidden"
        />
      </footer>
    </div>
  );
};
