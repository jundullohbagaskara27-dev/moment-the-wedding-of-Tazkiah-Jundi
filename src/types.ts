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

export type PhotoLayoutMode = 'single-4-5' | 'grid-9-16' | 'single-4-3';

export type PhotoFilterId =
  | 'asli'
  | 'bw'
  | 'sepia'
  | 'vintage'
  | 'cool'
  | 'warm'
  | 'vivid';

export type FrameThemeId =
  | 'happy-wedding'
  | 'none'
  | 'floral'
  | 'emerald'
  | 'maroon'
  | 'pink-nude'
  | 'navy'
  | 'sage'
  | 'ivory'
  | 'hitam'
  | 'mirror';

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
  layoutMode?: PhotoLayoutMode | string;
  voiceNoteUrl: string | null;
  voiceDurationSec: number;
  createdAt: string;
}

export interface SlotTransform {
  zoom: number;
  offsetX: number;
  offsetY: number;
}

export interface PhotoAdjustment {
  filterId: PhotoFilterId;
  frameThemeId: FrameThemeId;
  zoom: number;
  offsetX: number;
  offsetY: number;
  slotTransforms?: SlotTransform[];
}
