export type QrCardShape = 'klasik-emas' | 'arch-kubah' | 'modern' | 'kartu-meja';
export type QrCardColor = 'maroon' | 'pink-nude' | 'floral' | 'emerald' | 'navy' | 'hitam' | 'cream';

export type PhotoboothStep =
  | 'welcome'
  | 'camera'
  | 'edit'
  | 'voice'
  | 'form'
  | 'thankyou';

export type AppSection = 'photobooth' | 'qr-studio' | 'gallery';

export type PhotoFilterId =
  | 'asli'
  | 'bw'
  | 'sepia'
  | 'vintage'
  | 'cool'
  | 'warm'
  | 'vivid';

export type FrameThemeId = 'mirror' | 'floral' | 'emerald' | 'maroon' | 'ivory' | 'none';

export interface EventConfig {
  coupleNames: string;
  monogram: string;
  subtitle: string;
  eventDate: string;
  venue: string;
  coverPhotoUrl: string | null;
  qrCardShape: QrCardShape;
  qrCardColor: QrCardColor;
}

export interface GuestSubmission {
  id: string;
  guestName: string;
  wish: string;
  framedImageUrl: string;
  filterId: PhotoFilterId | string;
  frameThemeId: FrameThemeId | string;
  voiceNoteUrl: string | null;
  voiceDurationSec: number;
  createdAt: string;
}

export interface PhotoAdjustment {
  filterId: PhotoFilterId;
  frameThemeId: FrameThemeId;
  zoom: number;
  offsetX: number;
  offsetY: number;
}
