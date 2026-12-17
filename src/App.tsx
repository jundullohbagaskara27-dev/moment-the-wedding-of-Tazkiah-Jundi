import { Component, type ErrorInfo, type ReactNode, useCallback, useEffect, useState } from 'react';
import type {
  AppSection,
  EventConfig,
  GuestSubmission,
  PhotoAdjustment,
  PhotoLayoutMode,
  PhotoboothStep,
} from './types';
import {
  createSharedSubmission,
  deleteSharedSubmission,
  fetchSharedEventConfig,
  saveSharedEventConfig,
  subscribeSharedSubmissions,
} from './firebase';
import { composeFramedPhotoDataUrl } from './utils/photoComposer';
import { WelcomeScreen } from './components/photobooth/WelcomeScreen';
import { CameraStep } from './components/photobooth/CameraStep';
import { EditPhotoStep } from './components/photobooth/EditPhotoStep';
import { VoiceNoteStep } from './components/photobooth/VoiceNoteStep';
import { GuestFormStep } from './components/photobooth/GuestFormStep';
import { ThankYouStep } from './components/photobooth/ThankYouStep';
import { QrCardStudio } from './components/studio/QrCardStudio';
import { GuestGallery } from './components/gallery/GuestGallery';

const DEFAULT_CONFIG: EventConfig = {
  coupleNames: 'Tazkiah & Jundi',
  monogram: 'T & J',
  subtitle: 'Abadikan momen berharga ini bersama kami',
  eventDate: '26 Desember 2026',
  venue: 'The Wedding Reception',
  coverPhotoUrl: null,
  qrCardShape: 'klasik-emas',
  qrCardColor: 'maroon',
};

const INITIAL_ADJUSTMENT: PhotoAdjustment = {
  filterId: 'asli',
  frameThemeId: 'happy-wedding',
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
};

const LS_CONFIG_KEY = 'tj_wedding_config_v1';
const LS_SUBMISSIONS_KEY = 'tj_wedding_submissions_v1';

class AppErrorBoundary extends Component<
  { children: ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): { hasError: boolean } {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App error boundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-6">
          <div className="max-w-md w-full bg-white border border-[#E6DFD5] rounded-2xl p-6 text-center shadow-sm">
            <h2 className="font-serif-display text-2xl text-[#1F2421] mb-2">
              Terjadi Gangguan Koneksi
            </h2>
            <p className="text-sm text-[#5C645E] mb-5">
              Halaman mengalami gangguan sementara. Silakan muat ulang untuk melanjutkan photobooth.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-5 py-2.5 rounded-xl bg-[#A33344] text-white text-sm font-medium hover:bg-[#8E2A39] transition"
            >
              Muat Ulang
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function isJsonResponse(res: Response): boolean {
  const ct = res.headers.get('content-type') || '';
  return ct.toLowerCase().includes('application/json');
}

function readLocalConfig(): EventConfig {
  try {
    const raw = window.localStorage.getItem(LS_CONFIG_KEY);
    if (!raw) return DEFAULT_CONFIG;
    return { ...DEFAULT_CONFIG, ...(JSON.parse(raw) as Partial<EventConfig>) };
  } catch {
    return DEFAULT_CONFIG;
  }
}

function writeLocalConfig(cfg: EventConfig) {
  try {
    window.localStorage.setItem(LS_CONFIG_KEY, JSON.stringify(cfg));
  } catch {
    // ignore quota errors
  }
}

function readLocalSubmissions(): GuestSubmission[] {
  try {
    const raw = window.localStorage.getItem(LS_SUBMISSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GuestSubmission[]) : [];
  } catch {
    return [];
  }
}

function writeLocalSubmissions(items: GuestSubmission[]) {
  try {
    window.localStorage.setItem(LS_SUBMISSIONS_KEY, JSON.stringify(items));
  } catch {
    // If quota exceeded due to large base64 photos, keep most recent items
    try {
      window.localStorage.setItem(
        LS_SUBMISSIONS_KEY,
        JSON.stringify(items.slice(0, 5))
      );
    } catch {
      // ignore if still full
    }
  }
}

function AppContent() {
  const [config, setConfig] = useState<EventConfig>(DEFAULT_CONFIG);
  const [submissions, setSubmissions] = useState<GuestSubmission[]>([]);

  const [section, setSection] = useState<AppSection>('photobooth');
  const [step, setStep] = useState<PhotoboothStep>('welcome');
  const [isHostMode, setIsHostMode] = useState<boolean>(false);

  // Active photobooth session state
  const [layoutMode, setLayoutMode] = useState<PhotoLayoutMode>('single-4-5');
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [adjustment, setAdjustment] = useState<PhotoAdjustment>(INITIAL_ADJUSTMENT);
  const [framedPhotoDataUrl, setFramedPhotoDataUrl] = useState<string | null>(null);
  const [voiceNoteDataUrl, setVoiceNoteDataUrl] = useState<string | null>(null);
  const [voiceDurationSec, setVoiceDurationSec] = useState<number>(0);
  const [latestSubmission, setLatestSubmission] = useState<GuestSubmission | null>(null);

  const loadFallbackData = useCallback(async (loadSubs: boolean) => {
    try {
      const [cfgRes, subRes] = await Promise.all([
        fetch('/api/config'),
        loadSubs ? fetch('/api/submissions') : Promise.resolve(null),
      ]);
      if (cfgRes.ok && isJsonResponse(cfgRes)) {
        const cfgJson = (await cfgRes.json()) as { config?: EventConfig };
        if (cfgJson.config) setConfig(cfgJson.config);
      } else {
        setConfig(readLocalConfig());
      }
      if (loadSubs) {
        if (subRes && subRes.ok && isJsonResponse(subRes)) {
          const subJson = (await subRes.json()) as { submissions?: GuestSubmission[] };
          if (Array.isArray(subJson.submissions)) setSubmissions(subJson.submissions);
        } else {
          setSubmissions(readLocalSubmissions());
        }
      }
    } catch {
      setConfig(readLocalConfig());
      if (loadSubs) {
        setSubmissions(readLocalSubmissions());
      }
    }
  }, []);

  useEffect(() => {
    let active = true;

    const loadSharedConfig = async () => {
      try {
        const sharedCfg = await fetchSharedEventConfig();
        if (!active) return;
        if (sharedCfg) {
          const merged: EventConfig = { ...DEFAULT_CONFIG, ...sharedCfg };
          setConfig(merged);
          writeLocalConfig(merged);
          return;
        }
      } catch {
        // Fallback to local / Express config below
      }
      if (active) {
        void loadFallbackData(false);
      }
    };

    void loadSharedConfig();

    const unsubscribe = subscribeSharedSubmissions(
      (items) => {
        if (!active) return;
        setSubmissions(items);
        writeLocalSubmissions(items);
      },
      () => {
        if (active) {
          void loadFallbackData(true);
        }
      }
    );

    const resolveRoute = () => {
      const params = new URLSearchParams(window.location.search);
      const view = params.get('view');
      const hostParam = params.get('host');

      const base = (import.meta.env.BASE_URL || '/').replace(/\/$/, '');
      let relPath = window.location.pathname;
      if (base && relPath.startsWith(base)) {
        relPath = relPath.slice(base.length);
      }
      const cleanPath = relPath.replace(/^\/+|\/+$/g, '').toLowerCase();
      const hash = window.location.hash.replace(/^#\/?/, '').toLowerCase();

      if (hostParam === '1') setIsHostMode(true);

      if (view === 'studio' || cleanPath === 'studio' || hash === 'studio') {
        setIsHostMode(true);
        setSection('qr-studio');
      } else if (
        view === 'gallery' ||
        cleanPath === 'gallery' ||
        hash === 'gallery'
      ) {
        setSection('gallery');
      } else {
        setSection('photobooth');
      }
    };

    resolveRoute();
    window.addEventListener('popstate', resolveRoute);
    window.addEventListener('hashchange', resolveRoute);
    return () => {
      active = false;
      unsubscribe();
      window.removeEventListener('popstate', resolveRoute);
      window.removeEventListener('hashchange', resolveRoute);
    };
  }, [loadFallbackData]);

  const resetPhotoboothSession = (nextStep: PhotoboothStep) => {
    setCapturedPhotos([]);
    setAdjustment({
      ...INITIAL_ADJUSTMENT,
      frameThemeId: 'happy-wedding',
    });
    setFramedPhotoDataUrl(null);
    setVoiceNoteDataUrl(null);
    setVoiceDurationSec(0);
    setLatestSubmission(null);
    setSection('photobooth');
    setStep(nextStep);
  };

  const handleChangeLayoutMode = (nextMode: PhotoLayoutMode) => {
    setLayoutMode(nextMode);
    if (nextMode === 'grid-9-16' && adjustment.frameThemeId === 'mirror') {
      setAdjustment((prev) => ({ ...prev, frameThemeId: 'happy-wedding' }));
    }
  };

  const handleUpdateConfig = async (
    patch: Partial<EventConfig> & { coverPhotoDataUrl?: string | null }
  ) => {
    const { coverPhotoDataUrl, ...rest } = patch;
    const nextConfig: EventConfig = {
      ...config,
      ...rest,
      ...(coverPhotoDataUrl !== undefined
        ? { coverPhotoUrl: coverPhotoDataUrl }
        : {}),
    };
    setConfig(nextConfig);
    writeLocalConfig(nextConfig);

    try {
      await saveSharedEventConfig(nextConfig);
    } catch {
      // ignore if offline
    }

    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json()) as { config: EventConfig };
        setConfig(data.config);
        writeLocalConfig(data.config);
      }
    } catch {
      // static host: Firestore + localStorage already updated
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    setSubmissions((prev) => {
      const next = prev.filter((item) => item.id !== id);
      writeLocalSubmissions(next);
      return next;
    });

    try {
      await deleteSharedSubmission(id);
    } catch {
      // ignore if offline / already deleted locally
    }

    try {
      await fetch(`/api/submissions/${encodeURIComponent(id)}`, {
        method: 'DELETE',
      });
    } catch {
      // static host: Firestore already deleted
    }
  };

  const handleSubmitGuestEntry = async (guestName: string, wish: string) => {
    if (capturedPhotos.length === 0) {
      throw new Error('Foto belum tersedia.');
    }

    const cleanName = guestName.trim().slice(0, 80);
    if (!cleanName) {
      throw new Error('Nama Anda wajib diisi.');
    }

    const effectiveThemeId =
      layoutMode === 'grid-9-16' && adjustment.frameThemeId === 'mirror'
        ? 'happy-wedding'
        : adjustment.frameThemeId;

    // Render final framed photo stamped with guest name
    const personalizedFramedDataUrl = await composeFramedPhotoDataUrl({
      photos: capturedPhotos,
      layoutMode,
      adjustment: {
        ...adjustment,
        frameThemeId: effectiveThemeId,
      },
      coupleNames: config.coupleNames,
      eventDate: config.eventDate,
      guestName,
    });

    const entryId =
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

    const safeWish = wish.trim().slice(0, 500);

    try {
      const savedShared = await createSharedSubmission({
        id: entryId,
        guestName: cleanName,
        wish: safeWish,
        framedImageUrl: personalizedFramedDataUrl,
        filterId: adjustment.filterId,
        frameThemeId: effectiveThemeId,
        layoutMode,
        voiceNoteUrl: voiceNoteDataUrl,
        voiceDurationSec,
      });

      setSubmissions((prev) => {
        const filtered = prev.filter((item) => item.id !== savedShared.id);
        const next = [savedShared, ...filtered];
        writeLocalSubmissions(next);
        return next;
      });
      setLatestSubmission(savedShared);
      setStep('thankyou');

      // Best-effort sync with local Express dev backend if running
      void fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: cleanName,
          wish: safeWish,
          framedImageDataUrl: personalizedFramedDataUrl,
          filterId: adjustment.filterId,
          frameThemeId: effectiveThemeId,
          layoutMode,
          voiceNoteDataUrl,
          voiceDurationSec,
        }),
      }).catch(() => undefined);
      return;
    } catch {
      // Fallback to local Express / localStorage if offline
    }

    try {
      const res = await fetch('/api/submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          guestName: cleanName,
          wish: safeWish,
          framedImageDataUrl: personalizedFramedDataUrl,
          filterId: adjustment.filterId,
          frameThemeId: effectiveThemeId,
          layoutMode,
          voiceNoteDataUrl,
          voiceDurationSec,
        }),
      });

      if (res.ok && isJsonResponse(res)) {
        const data = (await res.json()) as { submission: GuestSubmission };
        setSubmissions((prev) => [data.submission, ...prev]);
        setLatestSubmission(data.submission);
        setStep('thankyou');
        return;
      }

      if (res.status === 400 && isJsonResponse(res)) {
        const errJson = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(errJson.error || 'Gagal mengirimkan data.');
      }
    } catch (err) {
      if (err instanceof Error && err.message === 'Nama Anda wajib diisi.') {
        throw err;
      }
    }

    const localSubmission: GuestSubmission = {
      id: entryId,
      guestName: cleanName,
      wish: safeWish,
      framedImageUrl: personalizedFramedDataUrl,
      filterId: adjustment.filterId,
      frameThemeId: effectiveThemeId,
      layoutMode,
      voiceNoteUrl: voiceNoteDataUrl,
      voiceDurationSec,
      createdAt: new Date().toISOString(),
    };

    setSubmissions((prev) => {
      const next = [localSubmission, ...prev];
      writeLocalSubmissions(next);
      return next;
    });
    setLatestSubmission(localSubmission);
    setStep('thankyou');
  };

  if (section === 'qr-studio') {
    return (
      <QrCardStudio
        config={config}
        onUpdateConfig={handleUpdateConfig}
        onGoPhotobooth={() => resetPhotoboothSession('welcome')}
        onGoCamera={() => resetPhotoboothSession('camera')}
        onGoGallery={() => setSection('gallery')}
      />
    );
  }

  if (section === 'gallery') {
    return (
      <GuestGallery
        config={config}
        submissions={submissions}
        isHostMode={isHostMode}
        onDeleteSubmission={handleDeleteSubmission}
        onGoPhotobooth={() => resetPhotoboothSession('welcome')}
        onGoCamera={() => resetPhotoboothSession('camera')}
        onGoQrStudio={() => setSection('qr-studio')}
      />
    );
  }

  // Photobooth guest journey
  if (step === 'welcome') {
    return (
      <WelcomeScreen
        config={config}
        onStartPhotobooth={() => resetPhotoboothSession('camera')}
        onOpenQrStudio={() => {
          setIsHostMode(true);
          setSection('qr-studio');
        }}
        onOpenGallery={() => setSection('gallery')}
      />
    );
  }

  if (step === 'camera') {
    return (
      <CameraStep
        layoutMode={layoutMode}
        onChangeLayoutMode={handleChangeLayoutMode}
        onBack={() => setStep('welcome')}
        onCaptured={(photos) => {
          setCapturedPhotos(photos);
          setStep('edit');
        }}
      />
    );
  }

  if (step === 'edit' && capturedPhotos.length > 0) {
    return (
      <EditPhotoStep
        config={config}
        photos={capturedPhotos}
        layoutMode={layoutMode}
        adjustment={adjustment}
        onChangeAdjustment={setAdjustment}
        onRetake={() => {
          setCapturedPhotos([]);
          setStep('camera');
        }}
        onConfirm={(framedUrl) => {
          setFramedPhotoDataUrl(framedUrl);
          setStep('voice');
        }}
        onSkipVoice={(framedUrl) => {
          setFramedPhotoDataUrl(framedUrl);
          setVoiceNoteDataUrl(null);
          setVoiceDurationSec(0);
          setStep('form');
        }}
      />
    );
  }

  if (step === 'voice' && framedPhotoDataUrl) {
    return (
      <VoiceNoteStep
        framedPhotoDataUrl={framedPhotoDataUrl}
        coupleNames={config.coupleNames}
        voiceNoteDataUrl={voiceNoteDataUrl}
        voiceDurationSec={voiceDurationSec}
        onSaveVoice={(dataUrl, duration) => {
          setVoiceNoteDataUrl(dataUrl);
          setVoiceDurationSec(duration);
        }}
        onBack={() => setStep('edit')}
        onNext={() => setStep('form')}
      />
    );
  }

  if (step === 'form' && framedPhotoDataUrl) {
    return (
      <GuestFormStep
        framedPhotoDataUrl={framedPhotoDataUrl}
        coupleNames={config.coupleNames}
        voiceDurationSec={voiceDurationSec}
        hasVoiceNote={Boolean(voiceNoteDataUrl)}
        onBack={() => setStep('voice')}
        onSubmit={handleSubmitGuestEntry}
      />
    );
  }

  if (step === 'thankyou' && latestSubmission) {
    return (
      <ThankYouStep
        submission={latestSubmission}
        coupleNames={config.coupleNames}
        onPhotoAgain={() => resetPhotoboothSession('camera')}
        onOpenGallery={() => setSection('gallery')}
      />
    );
  }

  return (
    <WelcomeScreen
      config={config}
      onStartPhotobooth={() => resetPhotoboothSession('camera')}
      onOpenQrStudio={() => setSection('qr-studio')}
      onOpenGallery={() => setSection('gallery')}
    />
  );
}

export default function App() {
  return (
    <AppErrorBoundary>
      <AppContent />
    </AppErrorBoundary>
  );
}
