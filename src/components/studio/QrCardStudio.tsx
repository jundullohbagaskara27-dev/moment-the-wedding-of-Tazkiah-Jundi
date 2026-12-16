import React, { useEffect, useState, useRef } from 'react';
import QRCode from 'qrcode';
import {
  Camera,
  Check,
  Copy,
  Download,
  ImagePlus,
  Printer,
  Trash2,
} from 'lucide-react';
import type { EventConfig, QrCardColor, QrCardShape } from '../../types';
import { WATERCOLOR_THEME_BG_URL } from '../../utils/photoComposer';
import { FloralPageBackdrop } from '../FloralPageBackdrop';
import {
  FloralCornerOrnament,
  FloralDividerOrnament,
  drawFloralCornerOnCanvas,
  drawFloralDividerOnCanvas,
} from '../FloralOrnaments';

interface QrCardStudioProps {
  config: EventConfig;
  onUpdateConfig: (patch: Partial<EventConfig> & { coverPhotoDataUrl?: string | null }) => Promise<void>;
  onGoPhotobooth: () => void;
  onGoCamera: () => void;
  onGoGallery: () => void;
}

const CARD_SHAPES: { id: QrCardShape; label: string }[] = [
  { id: 'klasik-emas', label: 'Klasik Emas' },
  { id: 'arch-kubah', label: 'Arch Kubah' },
  { id: 'modern', label: 'Modern' },
  { id: 'kartu-meja', label: 'Kartu Meja' },
];

const CARD_COLORS: {
  id: QrCardColor;
  label: string;
  bg: string;
  bgEnd: string;
  text: string;
  muted: string;
  gold: string;
  petal: string;
  leaf: string;
  swatch: string;
  isFloral?: boolean;
}[] = [
  {
    id: 'maroon',
    label: 'Merah Nude',
    bg: '#742336',
    bgEnd: '#4F1322',
    text: '#FDF2F4',
    muted: '#F3CCD2',
    gold: '#E7C88B',
    petal: '#F6CED4',
    leaf: '#98B49B',
    swatch: '#7D283C',
  },
  {
    id: 'pink-nude',
    label: 'Pink Nude',
    bg: '#C37D87',
    bgEnd: '#9E5662',
    text: '#FFF8F8',
    muted: '#FCE2E5',
    gold: '#F5DFC0',
    petal: '#FFE5E9',
    leaf: '#A9C2AB',
    swatch: '#C37D87',
  },
  {
    id: 'floral',
    label: 'Taman Bunga',
    bg: '#FAF5ED',
    bgEnd: '#F2E8D8',
    text: '#253326',
    muted: '#5B6B5C',
    gold: '#4F6652',
    petal: '#EBBEC4',
    leaf: '#6B826D',
    swatch: '#E8B8BC',
    isFloral: true,
  },
  {
    id: 'navy',
    label: 'Navy',
    bg: '#132440',
    bgEnd: '#0B1629',
    text: '#F7F8FA',
    muted: '#BAC7D8',
    gold: '#DEC07C',
    petal: '#F3D2D8',
    leaf: '#8FA895',
    swatch: '#132440',
  },
  {
    id: 'emerald',
    label: 'Emerald',
    bg: '#143225',
    bgEnd: '#0A1E15',
    text: '#F7F3E9',
    muted: '#BCD0C3',
    gold: '#DFBE7D',
    petal: '#F3CBD2',
    leaf: '#8EB093',
    swatch: '#143225',
  },
  {
    id: 'hitam',
    label: 'Hitam',
    bg: '#18181B',
    bgEnd: '#09090B',
    text: '#FAFAFA',
    muted: '#B4B4BC',
    gold: '#DFBE7D',
    petal: '#F3C7CD',
    leaf: '#8EA890',
    swatch: '#18181B',
  },
  {
    id: 'cream',
    label: 'Cream',
    bg: '#F7F2E8',
    bgEnd: '#EAE1D0',
    text: '#2B2219',
    muted: '#7A644B',
    gold: '#A37B3B',
    petal: '#DFA6AE',
    leaf: '#6D856F',
    swatch: '#EAE1D0',
  },
];

export const QrCardStudio: React.FC<QrCardStudioProps> = ({
  config,
  onUpdateConfig,
  onGoPhotobooth,
  onGoCamera,
  onGoGallery,
}) => {
  const [qrDataUrl, setQrDataUrl] = useState<string>('');
  const [copied, setCopied] = useState(false);
  const [saving, setSaving] = useState(false);
  const [coupleNamesDraft, setCoupleNamesDraft] = useState(config.coupleNames);
  const [eventDateDraft, setEventDateDraft] = useState(config.eventDate);
  const [venueDraft, setVenueDraft] = useState(config.venue);
  const coverInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setCoupleNamesDraft(config.coupleNames);
    setEventDateDraft(config.eventDate);
    setVenueDraft(config.venue);
  }, [config.coupleNames, config.eventDate, config.venue]);

  const DEFAULT_GITHUB_PAGES_URL =
    'https://jundullohbagaskara27-dev.github.io/moment-the-wedding-of-Tazkiah-Jundi/';

  const [boothUrl, setBoothUrl] = useState<string>(DEFAULT_GITHUB_PAGES_URL);

  const activePalette =
    CARD_COLORS.find((c) => c.id === config.qrCardColor) ?? CARD_COLORS[0];

  useEffect(() => {
    if (!boothUrl) return;
    QRCode.toDataURL(boothUrl, {
      width: 640,
      margin: 2,
      color: {
        dark: '#18181B',
        light: '#FFFFFF',
      },
      errorCorrectionLevel: 'M',
    })
      .then((url) => setQrDataUrl(url))
      .catch(() => {
        // ignore QR error
      });
  }, [boothUrl]);

  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(boothUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restriction
    }
  };

  const handleDownloadQrOnly = async () => {
    if (!boothUrl) return;
    const highResQr = await QRCode.toDataURL(boothUrl, {
      width: 1000,
      margin: 3,
      color: { dark: '#18181B', light: '#FFFFFF' },
      errorCorrectionLevel: 'H',
    });
    const link = document.createElement('a');
    link.href = highResQr;
    link.download = 'qr-photobooth-tazkiah-jundi.png';
    link.click();
  };

  const handleDownloadCardPng = async () => {
    if (!qrDataUrl) return;
    const W = 1200;
    const H = config.qrCardShape === 'kartu-meja' ? 920 : 1640;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const grad = ctx.createLinearGradient(0, 0, W, H);
    grad.addColorStop(0, activePalette.bg);
    grad.addColorStop(1, activePalette.bgEnd);
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, W, H);

    if (activePalette.isFloral) {
      try {
        const bgImg = new Image();
        bgImg.crossOrigin = 'anonymous';
        bgImg.src = WATERCOLOR_THEME_BG_URL;
        await new Promise<void>((res, rej) => {
          bgImg.onload = () => res();
          bgImg.onerror = () => rej();
        });
        const scale = Math.max(W / bgImg.width, H / bgImg.height);
        const bgW = bgImg.width * scale;
        const bgH = bgImg.height * scale;
        ctx.drawImage(bgImg, (W - bgW) / 2, (H - bgH) / 2, bgW, bgH);
        const veil = ctx.createRadialGradient(W / 2, H * 0.45, 80, W / 2, H * 0.45, W * 0.72);
        veil.addColorStop(0, 'rgba(252,248,241,0.88)');
        veil.addColorStop(1, 'rgba(252,248,241,0.22)');
        ctx.fillStyle = veil;
        ctx.fillRect(0, 0, W, H);
      } catch {
        // fallback to gradient
      }
    }

    // Borders matching shape
    ctx.strokeStyle = activePalette.gold;
    ctx.lineWidth = 4;
    if (config.qrCardShape === 'arch-kubah') {
      ctx.beginPath();
      ctx.moveTo(56, H - 56);
      ctx.lineTo(56, 360);
      ctx.arc(W / 2, 360, W / 2 - 56, Math.PI, 0);
      ctx.lineTo(W - 56, H - 56);
      ctx.closePath();
      ctx.stroke();
    } else {
      ctx.strokeRect(52, 52, W - 104, H - 104);
      ctx.globalAlpha = 0.45;
      ctx.lineWidth = 2;
      ctx.strokeRect(72, 72, W - 144, H - 144);
      ctx.globalAlpha = 1;
    }

    if (!activePalette.isFloral) {
      const cornerInset = 68;
      drawFloralCornerOnCanvas(
        ctx,
        cornerInset,
        cornerInset,
        1,
        1,
        1.5,
        activePalette.petal,
        activePalette.leaf,
        activePalette.gold
      );
      drawFloralCornerOnCanvas(
        ctx,
        W - cornerInset,
        cornerInset,
        -1,
        1,
        1.5,
        activePalette.petal,
        activePalette.leaf,
        activePalette.gold
      );
      drawFloralCornerOnCanvas(
        ctx,
        cornerInset,
        H - cornerInset,
        1,
        -1,
        1.5,
        activePalette.petal,
        activePalette.leaf,
        activePalette.gold
      );
      drawFloralCornerOnCanvas(
        ctx,
        W - cornerInset,
        H - cornerInset,
        -1,
        -1,
        1.5,
        activePalette.petal,
        activePalette.leaf,
        activePalette.gold
      );
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = activePalette.muted;
    ctx.font = '600 26px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('KAMERA PHOTOBOOTH TAMU', W / 2, config.qrCardShape === 'kartu-meja' ? 140 : 210);

    ctx.fillStyle = activePalette.isFloral ? activePalette.text : activePalette.gold;
    ctx.font = '600 78px "Playfair Display", Georgia, serif';
    ctx.fillText(config.coupleNames, W / 2, config.qrCardShape === 'kartu-meja' ? 230 : 310);

    drawFloralDividerOnCanvas(
      ctx,
      W / 2,
      config.qrCardShape === 'kartu-meja' ? 258 : 352,
      activePalette.petal,
      activePalette.leaf,
      activePalette.gold
    );

    // QR white card
    const qrBoxSize = config.qrCardShape === 'kartu-meja' ? 370 : 520;
    const qrX = (W - qrBoxSize) / 2;
    const qrY = config.qrCardShape === 'kartu-meja' ? 290 : 450;

    ctx.fillStyle = '#FFFFFF';
    ctx.beginPath();
    ctx.roundRect(qrX, qrY, qrBoxSize, qrBoxSize, 28);
    ctx.fill();

    const qrImg = new Image();
    qrImg.src = qrDataUrl;
    await new Promise<void>((res) => {
      qrImg.onload = () => res();
    });
    const qrPad = 32;
    ctx.drawImage(qrImg, qrX + qrPad, qrY + qrPad, qrBoxSize - qrPad * 2, qrBoxSize - qrPad * 2);

    ctx.fillStyle = activePalette.text;
    ctx.font = '600 28px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(
      'SCAN DENGAN KAMERA HP',
      W / 2,
      qrY + qrBoxSize + (config.qrCardShape === 'kartu-meja' ? 88 : 118)
    );

    ctx.fillStyle = activePalette.muted;
    ctx.font = 'italic 500 32px "Playfair Display", Georgia, serif';
    ctx.fillText(
      'Capture Moment · Abadikan & Kirim Ucapan',
      W / 2,
      qrY + qrBoxSize + (config.qrCardShape === 'kartu-meja' ? 142 : 178)
    );

    if (config.qrCardShape !== 'kartu-meja') {
      ctx.fillStyle = activePalette.muted;
      ctx.font = '500 24px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(`${config.eventDate} · ${config.venue}`, W / 2, H - 125);
    }

    const link = document.createElement('a');
    link.href = canvas.toDataURL('image/png');
    link.download = `kartu-qr-${config.coupleNames.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    link.click();
  };

  const handleCoverUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = async () => {
      if (typeof reader.result === 'string') {
        setSaving(true);
        await onUpdateConfig({ coverPhotoDataUrl: reader.result });
        setSaving(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveTextDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    await onUpdateConfig({
      coupleNames: coupleNamesDraft,
      eventDate: eventDateDraft,
      venue: venueDraft,
    });
    setSaving(false);
  };

  return (
    <div className="relative min-h-[100dvh] bg-[#FAF5ED] text-[#253326]">
      <FloralPageBackdrop />
      <div className="relative z-10">
      {/* 3-Zone Top Bar */}
      <header className="border-b border-[#5A6B5C]/20 bg-[#FAF5ED]/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-8 px-6 py-4">
          <button
            type="button"
            onClick={onGoPhotobooth}
            className="font-editorial text-lg font-semibold tracking-tight text-zinc-900 whitespace-nowrap shrink-0"
          >
            {config.coupleNames}
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-zinc-600">
            <button
              type="button"
              onClick={onGoPhotobooth}
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Halaman Pembuka
            </button>
            <button
              type="button"
              className="text-zinc-950 underline underline-offset-4 whitespace-nowrap shrink-0"
            >
              Kartu QR Meja
            </button>
            <button
              type="button"
              onClick={onGoGallery}
              className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
            >
              Galeri Tamu
            </button>
          </nav>

          <button
            type="button"
            onClick={onGoCamera}
            className="inline-flex min-h-[42px] items-center gap-2 rounded-lg bg-[#D91B3A] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#BE1531] whitespace-nowrap shrink-0"
          >
            <Camera className="h-3.5 w-3.5" />
            <span>Buka Kamera</span>
          </button>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-6 py-8">
        {/* Mobile quick nav */}
        <div className="mb-6 flex items-center gap-2 md:hidden">
          <button
            type="button"
            onClick={onGoPhotobooth}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700"
          >
            Pembuka
          </button>
          <button
            type="button"
            className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white"
          >
            Kartu QR
          </button>
          <button
            type="button"
            onClick={onGoGallery}
            className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700"
          >
            Galeri Tamu
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12 items-start">
          {/* Left: Physical QR Card Preview */}
          <section className="lg:col-span-7 flex flex-col items-center rounded-2xl border border-zinc-200 bg-white p-6 sm:p-10">
            <div className="mb-5 flex w-full items-center justify-between">
              <div>
                <h1 className="font-editorial text-2xl font-semibold text-zinc-900">
                  Pratinjau Kartu QR Meja
                </h1>
                <p className="mt-0.5 text-xs text-zinc-500">
                  Kartu cetak bermotif undangan untuk diletakkan di meja tamu
                </p>
              </div>
            </div>

            {/* Printable QR Card Preview */}
            <div className="print-card-area flex w-full justify-center py-2">
              <div
                className={`relative flex w-full flex-col items-center justify-between overflow-hidden p-8 text-center shadow-2xl transition-all duration-200 ${
                  config.qrCardShape === 'kartu-meja'
                    ? 'max-w-[440px] aspect-[4/3] rounded-2xl'
                    : 'max-w-[340px] aspect-[3/4.2] rounded-2xl'
                }`}
                style={{
                  background: `linear-gradient(155deg, ${activePalette.bg}, ${activePalette.bgEnd})`,
                  color: activePalette.text,
                }}
              >
                {activePalette.isFloral && (
                  <>
                    <img
                      src={WATERCOLOR_THEME_BG_URL}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'radial-gradient(ellipse 90% 62% at 50% 45%, rgba(252,248,241,0.86) 0%, rgba(252,248,241,0.3) 100%)',
                      }}
                    />
                  </>
                )}
                {/* Motif Frame Overlay */}
                {config.qrCardShape === 'arch-kubah' ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-4 rounded-t-[999px] rounded-b-xl"
                    style={{ border: `1.5px solid ${activePalette.gold}88` }}
                  />
                ) : config.qrCardShape === 'modern' ? (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-3 rounded-xl"
                    style={{ border: `1px solid ${activePalette.gold}44` }}
                  />
                ) : (
                  <>
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-3.5 rounded-xl"
                      style={{ border: `1.5px solid ${activePalette.gold}88` }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-5 rounded-lg"
                      style={{ border: `1px solid ${activePalette.gold}3D` }}
                    />
                  </>
                )}

                {/* Floral corner ornaments for card themes */}
                {!activePalette.isFloral && (
                  <>
                    <FloralCornerOrnament
                      position="top-left"
                      petalColor={activePalette.petal}
                      leafColor={activePalette.leaf}
                      accentColor={activePalette.gold}
                    />
                    <FloralCornerOrnament
                      position="top-right"
                      petalColor={activePalette.petal}
                      leafColor={activePalette.leaf}
                      accentColor={activePalette.gold}
                    />
                    <FloralCornerOrnament
                      position="bottom-left"
                      petalColor={activePalette.petal}
                      leafColor={activePalette.leaf}
                      accentColor={activePalette.gold}
                    />
                    <FloralCornerOrnament
                      position="bottom-right"
                      petalColor={activePalette.petal}
                      leafColor={activePalette.leaf}
                      accentColor={activePalette.gold}
                    />
                  </>
                )}

                <div className="relative z-10 pt-2">
                  <p
                    className="text-[10px] font-semibold tracking-[0.24em] uppercase"
                    style={{ color: activePalette.muted }}
                  >
                    Kamera Photobooth Tamu
                  </p>
                  <h2
                    className="mt-1.5 font-editorial text-2xl font-semibold sm:text-3xl"
                    style={{ color: activePalette.isFloral ? activePalette.text : activePalette.gold }}
                  >
                    {config.coupleNames}
                  </h2>
                  <div className="mt-1">
                    <FloralDividerOrnament
                      petalColor={activePalette.petal}
                      leafColor={activePalette.leaf}
                      accentColor={activePalette.gold}
                    />
                  </div>
                </div>

                {/* Scannable QR Box */}
                <div className="relative z-10 my-3 rounded-2xl bg-white p-3 shadow-lg">
                  {qrDataUrl ? (
                    <img
                      src={qrDataUrl}
                      alt={`QR Code Photobooth ${config.coupleNames}`}
                      className={
                        config.qrCardShape === 'kartu-meja'
                          ? 'h-32 w-32 sm:h-36 sm:w-36'
                          : 'h-40 w-40 sm:h-44 sm:w-44'
                      }
                    />
                  ) : (
                    <div className="h-40 w-40 animate-pulse rounded-lg bg-zinc-100" />
                  )}
                </div>

                <div className="relative z-10 pb-1">
                  <p className="text-[11px] font-semibold tracking-[0.18em] uppercase">
                    Scan dengan Kamera HP
                  </p>
                  <p
                    className="mt-1 font-editorial text-xs italic"
                    style={{ color: activePalette.muted }}
                  >
                    Capture Moment · Kirim Foto &amp; Ucapan
                  </p>
                  {config.qrCardShape !== 'kartu-meja' && (
                    <p
                      className="mt-2 text-[10px]"
                      style={{ color: activePalette.muted }}
                    >
                      {config.eventDate} <span aria-hidden="true">·</span> {config.venue}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Card Export Buttons */}
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => void handleDownloadCardPng()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl bg-[#D91B3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BE1531] whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                <span>Unduh Kartu (PNG)</span>
              </button>

              <button
                type="button"
                onClick={() => void handleDownloadQrOnly()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap"
              >
                <Download className="h-4 w-4" />
                <span>Unduh QR Saja</span>
              </button>

              <button
                type="button"
                onClick={() => window.print()}
                className="inline-flex min-h-[44px] items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2.5 text-sm font-medium text-zinc-800 transition-colors hover:bg-zinc-50 whitespace-nowrap"
              >
                <Printer className="h-4 w-4" />
                <span>Cetak Kartu</span>
              </button>
            </div>
          </section>

          {/* Right: Customization & Event Settings */}
          <aside className="lg:col-span-5 space-y-6">
            <div className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-6">
              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  Pilihan Bentuk Kartu
                </h2>
                <div className="mt-2.5 grid grid-cols-2 gap-2">
                  {CARD_SHAPES.map((shape) => {
                    const active = config.qrCardShape === shape.id;
                    return (
                      <button
                        key={shape.id}
                        type="button"
                        onClick={() => void onUpdateConfig({ qrCardShape: shape.id })}
                        className={`min-h-[42px] rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          active
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        {shape.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  Warna Background Kartu
                </h2>
                <div className="mt-2.5 flex flex-wrap items-center gap-2.5">
                  {CARD_COLORS.map((color) => {
                    const active = config.qrCardColor === color.id;
                    return (
                      <button
                        key={color.id}
                        type="button"
                        onClick={() => void onUpdateConfig({ qrCardColor: color.id })}
                        className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg border px-3 py-1.5 text-xs font-medium transition-all ${
                          active
                            ? 'border-zinc-900 bg-zinc-900 text-white'
                            : 'border-zinc-200 bg-white text-zinc-700 hover:border-zinc-400'
                        }`}
                      >
                        <span
                          className="h-3.5 w-3.5 rounded-full border border-black/15"
                          style={{ backgroundColor: color.swatch }}
                        />
                        <span>{color.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <h2 className="text-sm font-semibold text-zinc-900">
                  Tautan Langsung Kamera Tamu
                </h2>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="url"
                    value={boothUrl}
                    onChange={(e) => setBoothUrl(e.target.value)}
                    aria-label="Tautan kamera photobooth"
                    className="min-h-[42px] flex-1 rounded-xl border border-zinc-200 bg-zinc-50 px-3 text-xs text-zinc-700 focus:border-zinc-900 focus:bg-white focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50 whitespace-nowrap shrink-0"
                  >
                    {copied ? (
                      <>
                        <Check className="h-3.5 w-3.5 text-emerald-600" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" />
                        <span>Salin</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>

            {/* Couple Details & Welcome Photo Upload */}
            <form
              onSubmit={handleSaveTextDetails}
              className="rounded-2xl border border-zinc-200 bg-white p-6 space-y-4"
            >
              <h2 className="text-sm font-semibold text-zinc-900">
                Detail Pengantin &amp; Foto Pembuka
              </h2>

              <div>
                <label className="block text-xs font-medium text-zinc-600">
                  Nama Pengantin
                </label>
                <input
                  type="text"
                  value={coupleNamesDraft}
                  onChange={(e) => setCoupleNamesDraft(e.target.value)}
                  className="mt-1 min-h-[42px] w-full rounded-xl border border-zinc-200 px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium text-zinc-600">
                    Tanggal Acara
                  </label>
                  <input
                    type="text"
                    value={eventDateDraft}
                    onChange={(e) => setEventDateDraft(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-zinc-200 px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-zinc-600">
                    Lokasi
                  </label>
                  <input
                    type="text"
                    value={venueDraft}
                    onChange={(e) => setVenueDraft(e.target.value)}
                    className="mt-1 min-h-[42px] w-full rounded-xl border border-zinc-200 px-3 text-sm text-zinc-900 focus:border-zinc-900 focus:outline-none"
                  />
                </div>
              </div>

              <div className="pt-1">
                <label className="block text-xs font-medium text-zinc-600">
                  Foto Layar Pembuka Pengantin
                </label>
                <div className="mt-1.5 flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => coverInputRef.current?.click()}
                    className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-3.5 text-xs font-semibold text-zinc-800 hover:bg-zinc-50"
                  >
                    <ImagePlus className="h-3.5 w-3.5" />
                    <span>{config.coverPhotoUrl ? 'Ganti Foto' : 'Unggah Foto Pengantin'}</span>
                  </button>

                  {config.coverPhotoUrl && (
                    <button
                      type="button"
                      onClick={() => void onUpdateConfig({ coverPhotoDataUrl: null })}
                      className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl px-3 text-xs font-medium text-zinc-500 hover:bg-zinc-100 hover:text-zinc-900"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Reset Default</span>
                    </button>
                  )}
                </div>
                <input
                  ref={coverInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleCoverUpload}
                  className="hidden"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="min-h-[44px] w-full rounded-xl bg-zinc-900 px-4 py-2.5 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60"
              >
                {saving ? 'Menyimpan...' : 'Simpan Perubahan'}
              </button>
            </form>
          </aside>
        </div>
      </main>
      </div>
    </div>
  );
};
