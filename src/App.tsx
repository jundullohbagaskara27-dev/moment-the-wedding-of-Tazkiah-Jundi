import { useCallback, useEffect, useState } from 'react';
import type {
  AppSection,
  EventConfig,
  GuestSubmission,
  PhotoAdjustment,
  PhotoLayoutMode,
  PhotoboothStep,
} from './types';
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
  frameThemeId: 'mirror',
  zoom: 1,
  offsetX: 0,
  offsetY: 0,
};

export default function App() {
  const [config, setConfig] = useState<EventConfig>(DEFAULT_CONFIG);
  const [submissions, setSubmissions] = useState<GuestSubmission[]>([]);

  const [section, setSection] = useState<AppSection>('photobooth');
  const [step, setStep] = useState<PhotoboothStep>('welcome');
  const [isHostMode, setIsHostMode] = useState<boolean>(false);

  // Active photobooth session state
  const [layoutMode, setLayoutMode] = useState<PhotoLayoutMode>('single-4-3');
  const [capturedPhotos, setCapturedPhotos] = useState<string[]>([]);
  const [adjustment, setAdjustment] = useState<PhotoAdjustment>(INITIAL_ADJUSTMENT);
  const [framedPhotoDataUrl, setFramedPhotoDataUrl] = useState<string | null>(null);
  const [voiceNoteDataUrl, setVoiceNoteDataUrl] = useState<string | null>(null);
  const [voiceDurationSec, setVoiceDurationSec] = useState<number>(0);
  const [latestSubmission, setLatestSubmission] = useState<GuestSubmission | null>(null);

  const loadInitialData = useCallback(async () => {
    try {
      const [cfgRes, subRes] = await Promise.all([
        fetch('/api/config'),
        fetch('/api/submissions'),
      ]);
      if (cfgRes.ok) {
        const cfgJson = (await cfgRes.json()) as { config?: EventConfig };
        if (cfgJson.config) setConfig(cfgJson.config);
      }
      if (subRes.ok) {
        const subJson = (await subRes.json()) as { submissions?: GuestSubmission[] };
        if (Array.isArray(subJson.submissions)) setSubmissions(subJson.submissions);
      }
    } catch {
      // keep fallback state if offline
    }
  }, []);

  useEffect(() => {
    void loadInitialData();

    const params = new URLSearchParams(window.location.search);
    const view = params.get('view');
    const hostParam = params.get('host');
    if (view === 'studio') {
      setIsHostMode(true);
      setSection('qr-studio');
    } else if (view === 'gallery') {
      if (hostParam === '1') setIsHostMode(true);
      setSection('gallery');
    } else {
      if (hostParam === '1') setIsHostMode(true);
      setSection('photobooth');
    }
  }, [loadInitialData]);

  const resetPhotoboothSession = (nextStep: PhotoboothStep) => {
    setCapturedPhotos([]);
    setAdjustment({
      ...INITIAL_ADJUSTMENT,
      frameThemeId: layoutMode === 'grid-9-16' ? 'floral' : 'mirror',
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
      setAdjustment((prev) => ({ ...prev, frameThemeId: 'floral' }));
    } else if (nextMode === 'single-4-3' && adjustment.frameThemeId !== 'mirror') {
      setAdjustment((prev) => ({ ...prev, frameThemeId: 'mirror' }));
    }
  };

  const handleUpdateConfig = async (
    patch: Partial<EventConfig> & { coverPhotoDataUrl?: string | null }
  ) => {
    const res = await fetch('/api/config', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    });
    if (res.ok) {
      const data = (await res.json()) as { config: EventConfig };
      setConfig(data.config);
    }
  };

  const handleDeleteSubmission = async (id: string) => {
    const res = await fetch(`/api/submissions/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setSubmissions((prev) => prev.filter((item) => item.id !== id));
    }
  };

  const handleSubmitGuestEntry = async (guestName: string, wish: string) => {
    if (capturedPhotos.length === 0) {
      throw new Error('Foto belum tersedia.');
    }

    const effectiveThemeId =
      layoutMode === 'grid-9-16' && adjustment.frameThemeId === 'mirror'
        ? 'floral'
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

    const res = await fetch('/api/submissions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        guestName,
        wish,
        framedImageDataUrl: personalizedFramedDataUrl,
        filterId: adjustment.filterId,
        frameThemeId: effectiveThemeId,
        layoutMode,
        voiceNoteDataUrl,
        voiceDurationSec,
      }),
    });

    if (!res.ok) {
      const errJson = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(errJson.error || 'Gagal mengirimkan data.');
    }

    const data = (await res.json()) as { submission: GuestSubmission };
    setSubmissions((prev) => [data.submission, ...prev]);
    setLatestSubmission(data.submission);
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
