import React, { useEffect, useRef, useState } from 'react';
import {
  Camera,
  Download,
  Loader2,
  Pause,
  Play,
  Trash2,
  Volume2,
  X,
} from 'lucide-react';
import type { EventConfig, GuestSubmission } from '../../types';
import { FloralPageBackdrop } from '../FloralPageBackdrop';
import { downloadAllSubmissionsZip } from '../../utils/zipExport';

interface GuestGalleryProps {
  config: EventConfig;
  submissions: GuestSubmission[];
  isHostMode: boolean;
  onDeleteSubmission: (id: string) => Promise<void>;
  onGoPhotobooth: () => void;
  onGoCamera: () => void;
  onGoQrStudio: () => void;
}

export const GuestGallery: React.FC<GuestGalleryProps> = ({
  config,
  submissions,
  isHostMode,
  onDeleteSubmission,
  onGoPhotobooth,
  onGoCamera,
  onGoQrStudio,
}) => {
  const [filterMode, setFilterMode] = useState<'all' | 'voice'>('all');
  const [activeAudioId, setActiveAudioId] = useState<string | null>(null);
  const [selectedItem, setSelectedItem] = useState<GuestSubmission | null>(null);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [isZipping, setIsZipping] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setSelectedItem(null);
        setConfirmDeleteId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      if (audioRef.current) {
        audioRef.current.pause();
      }
    };
  }, []);

  const filtered =
    filterMode === 'voice'
      ? submissions.filter((s) => Boolean(s.voiceNoteUrl))
      : submissions;

  const voiceCount = submissions.filter((s) => Boolean(s.voiceNoteUrl)).length;

  const toggleAudio = (item: GuestSubmission) => {
    if (!item.voiceNoteUrl) return;

    if (activeAudioId === item.id && audioRef.current) {
      audioRef.current.pause();
      setActiveAudioId(null);
      return;
    }

    if (audioRef.current) {
      audioRef.current.pause();
    }

    const audio = new Audio(item.voiceNoteUrl);
    audio.onended = () => setActiveAudioId(null);
    audioRef.current = audio;
    void audio.play();
    setActiveAudioId(item.id);
  };

  const handleDownload = (item: GuestSubmission) => {
    const link = document.createElement('a');
    link.href = item.framedImageUrl;
    const safe = item.guestName.toLowerCase().replace(/[^a-z0-9]+/g, '-');
    link.download = `kenangan-${safe || 'tamu'}.jpg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleDelete = async (item: GuestSubmission) => {
    if (deletingId) return;
    setDeletingId(item.id);
    try {
      await onDeleteSubmission(item.id);
      if (selectedItem?.id === item.id) {
        setSelectedItem(null);
      }
      setConfirmDeleteId(null);
    } finally {
      setDeletingId(null);
    }
  };

  const getAspectClass = (layoutMode?: string) => {
    if (layoutMode === 'grid-9-16') return 'aspect-[9/16]';
    if (layoutMode === 'single-4-3') return 'aspect-[3/4]';
    return 'aspect-[4/5]';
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
              {isHostMode && (
                <button
                  type="button"
                  onClick={onGoQrStudio}
                  className="hover:text-zinc-950 transition-colors whitespace-nowrap shrink-0"
                >
                  Kartu QR Meja
                </button>
              )}
              <button
                type="button"
                className="text-zinc-950 underline underline-offset-4 whitespace-nowrap shrink-0"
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
              <span>Ambil Foto</span>
            </button>
          </div>
        </header>

        <main className="mx-auto max-w-6xl px-6 py-8">
          <div className="mb-6 flex items-center gap-2 md:hidden">
            <button
              type="button"
              onClick={onGoPhotobooth}
              className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700"
            >
              Pembuka
            </button>
            {isHostMode && (
              <button
                type="button"
                onClick={onGoQrStudio}
                className="rounded-lg border border-zinc-200 bg-white px-3 py-2 text-xs font-medium text-zinc-700"
              >
                Kartu QR
              </button>
            )}
            <button
              type="button"
              className="rounded-lg bg-zinc-900 px-3 py-2 text-xs font-medium text-white"
            >
              Galeri Tamu
            </button>
          </div>

          {/* Summary Header + Filter Controls */}
          <div className="flex flex-col gap-4 border-b border-zinc-200 pb-6 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="font-editorial text-3xl font-semibold text-zinc-900">
                Galeri &amp; Ucapan Tamu
              </h1>
              <div className="mt-1.5 flex items-center gap-2 text-xs text-zinc-500">
                <span className="font-mono-tabular">
                  {submissions.length} Foto
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-tabular">
                  {voiceCount} Pesan Suara
                </span>
                <span aria-hidden="true">·</span>
                <span>{config.coupleNames}</span>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto">
              {submissions.length > 0 && (
                <button
                  type="button"
                  disabled={isZipping}
                  onClick={async () => {
                    setIsZipping(true);
                    try {
                      await downloadAllSubmissionsZip(
                        submissions,
                        config.coupleNames
                      );
                    } finally {
                      setIsZipping(false);
                    }
                  }}
                  className="inline-flex min-h-[40px] items-center gap-2 rounded-xl bg-zinc-900 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-zinc-800 disabled:opacity-60 whitespace-nowrap"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>
                    {isZipping ? 'Menyiapkan ZIP...' : 'Unduh Semua Foto'}
                  </span>
                </button>
              )}

              <div className="flex items-center gap-1 rounded-xl bg-zinc-200/70 p-1">
                <button
                  type="button"
                  onClick={() => setFilterMode('all')}
                  className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    filterMode === 'all'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Semua Foto
                </button>
                <button
                  type="button"
                  onClick={() => setFilterMode('voice')}
                  className={`min-h-[36px] rounded-lg px-3.5 text-xs font-semibold transition-colors whitespace-nowrap ${
                    filterMode === 'voice'
                      ? 'bg-white text-zinc-900 shadow-xs'
                      : 'text-zinc-600 hover:text-zinc-900'
                  }`}
                >
                  Dengan Pesan Suara
                </button>
              </div>
            </div>
          </div>

          {/* Empty State */}
          {filtered.length === 0 ? (
            <div className="my-16 flex flex-col items-center text-center">
              <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200 bg-white text-zinc-400">
                <Camera className="h-7 w-7" />
              </div>
              <h2 className="mt-4 font-editorial text-xl font-semibold text-zinc-900">
                {filterMode === 'voice'
                  ? 'Belum ada foto dengan pesan suara'
                  : 'Belum ada foto tamu'}
              </h2>
              <p className="mt-1.5 max-w-sm text-sm text-zinc-500">
                Foto dan ucapan doa yang dikirim tamu akan langsung muncul di
                halaman ini untuk dilihat dan diunduh semua orang.
              </p>
              <button
                type="button"
                onClick={onGoCamera}
                className="mt-6 inline-flex min-h-[46px] items-center gap-2 rounded-xl bg-[#D91B3A] px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-[#BE1531]"
              >
                <Camera className="h-4 w-4" />
                <span>Ambil Foto Pertama</span>
              </button>
            </div>
          ) : (
            <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {filtered.map((item) => {
                const isPlaying = activeAudioId === item.id;
                const isConfirming = confirmDeleteId === item.id;
                const isDeleting = deletingId === item.id;
                return (
                  <article
                    key={item.id}
                    className="flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200 bg-white p-4 shadow-xs transition-shadow hover:shadow-md"
                  >
                    <div>
                      <button
                        type="button"
                        onClick={() => setSelectedItem(item)}
                        className="block w-full overflow-hidden rounded-xl bg-zinc-100 focus-visible:outline-2 focus-visible:outline-zinc-900"
                      >
                        <img
                          src={item.framedImageUrl}
                          alt={`Foto ${item.guestName}`}
                          referrerPolicy="no-referrer"
                          className={`${getAspectClass(
                            item.layoutMode
                          )} w-full object-cover transition-transform duration-300 hover:scale-[1.02]`}
                        />
                      </button>

                      <div className="mt-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <h3 className="text-base font-semibold text-zinc-900 truncate">
                            {item.guestName}
                          </h3>
                          <span className="text-[11px] text-zinc-400 whitespace-nowrap shrink-0">
                            {new Date(item.createdAt).toLocaleTimeString(
                              'id-ID',
                              {
                                hour: '2-digit',
                                minute: '2-digit',
                              }
                            )}
                          </span>
                        </div>

                        {item.wish && (
                          <p className="mt-1.5 text-sm leading-relaxed text-zinc-600">
                            “{item.wish}”
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2 border-t border-zinc-100 pt-3">
                      {item.voiceNoteUrl ? (
                        <button
                          type="button"
                          onClick={() => toggleAudio(item)}
                          className={`inline-flex min-h-[38px] items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold transition-colors ${
                            isPlaying
                              ? 'bg-[#D91B3A] text-white'
                              : 'bg-zinc-100 text-zinc-800 hover:bg-zinc-200'
                          }`}
                        >
                          {isPlaying ? (
                            <Pause className="h-3.5 w-3.5 fill-current" />
                          ) : (
                            <Play className="h-3.5 w-3.5 fill-current" />
                          )}
                          <Volume2 className="h-3.5 w-3.5" />
                          <span className="font-mono-tabular">
                            0:{String(item.voiceDurationSec).padStart(2, '0')}
                          </span>
                        </button>
                      ) : (
                        <span className="text-xs text-zinc-400">
                          Tanpa suara
                        </span>
                      )}

                      <div className="flex items-center gap-1">
                        {isConfirming ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => void handleDelete(item)}
                              className="inline-flex h-8 items-center rounded-lg bg-[#D91B3A] px-2.5 text-[11px] font-semibold text-white hover:bg-[#BE1531] disabled:opacity-60"
                            >
                              {isDeleting ? (
                                <Loader2 className="h-3 w-3 animate-spin" />
                              ) : (
                                'Hapus'
                              )}
                            </button>
                            <button
                              type="button"
                              disabled={isDeleting}
                              onClick={() => setConfirmDeleteId(null)}
                              className="inline-flex h-8 items-center rounded-lg bg-zinc-100 px-2 text-[11px] font-medium text-zinc-700 hover:bg-zinc-200"
                            >
                              Batal
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => handleDownload(item)}
                              aria-label={`Unduh foto ${item.guestName}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-600 hover:bg-zinc-100 hover:text-zinc-900"
                            >
                              <Download className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(item.id)}
                              aria-label={`Hapus foto ${item.guestName}`}
                              className="flex h-9 w-9 items-center justify-center rounded-lg text-zinc-500 hover:bg-red-50 hover:text-[#D91B3A]"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </main>

        {/* Fullscreen Lightbox */}
        {selectedItem && (
          <div
            role="dialog"
            aria-modal="true"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/85 p-4 backdrop-blur-sm"
            onClick={() => {
              setSelectedItem(null);
              setConfirmDeleteId(null);
            }}
          >
            <div
              className="relative flex max-h-[92dvh] w-full max-w-lg flex-col items-center rounded-2xl bg-white p-5 shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <button
                type="button"
                onClick={() => {
                  setSelectedItem(null);
                  setConfirmDeleteId(null);
                }}
                aria-label="Tutup pratinjau"
                className="absolute right-3 top-3 flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 text-zinc-700 hover:bg-zinc-200"
              >
                <X className="h-5 w-5" />
              </button>

              <img
                src={selectedItem.framedImageUrl}
                alt={`Foto ${selectedItem.guestName}`}
                className="max-h-[60dvh] w-auto rounded-xl object-contain shadow-md"
              />

              <div className="mt-4 w-full text-center">
                <h3 className="font-editorial text-xl font-semibold text-zinc-900">
                  {selectedItem.guestName}
                </h3>
                {selectedItem.wish && (
                  <p className="mt-1 text-sm text-zinc-600">
                    “{selectedItem.wish}”
                  </p>
                )}

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  {selectedItem.voiceNoteUrl && (
                    <button
                      type="button"
                      onClick={() => toggleAudio(selectedItem)}
                      className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-zinc-900 px-4 text-xs font-semibold text-white hover:bg-zinc-800"
                    >
                      {activeAudioId === selectedItem.id ? (
                        <Pause className="h-3.5 w-3.5 fill-white" />
                      ) : (
                        <Play className="h-3.5 w-3.5 fill-white" />
                      )}
                      <span>Putar Suara</span>
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => handleDownload(selectedItem)}
                    className="inline-flex min-h-[42px] items-center gap-2 rounded-xl bg-[#D91B3A] px-4 text-xs font-semibold text-white hover:bg-[#BE1531]"
                  >
                    <Download className="h-3.5 w-3.5" />
                    <span>Unduh Foto</span>
                  </button>
                  {confirmDeleteId === selectedItem.id ? (
                    <button
                      type="button"
                      disabled={deletingId === selectedItem.id}
                      onClick={() => void handleDelete(selectedItem)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-[#D91B3A] bg-red-50 px-4 text-xs font-semibold text-[#D91B3A] hover:bg-red-100"
                    >
                      {deletingId === selectedItem.id ? (
                        <Loader2 className="h-3.5 w-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="h-3.5 w-3.5" />
                      )}
                      <span>Konfirmasi Hapus</span>
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmDeleteId(selectedItem.id)}
                      className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border border-zinc-300 bg-white px-4 text-xs font-semibold text-zinc-700 hover:bg-red-50 hover:text-[#D91B3A] hover:border-red-200"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      <span>Hapus</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
