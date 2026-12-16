import type { FrameThemeId, PhotoAdjustment, PhotoFilterId } from '../types';
import {
  drawFloralCornerOnCanvas,
  drawFloralDividerOnCanvas,
} from '../components/FloralOrnaments';

export interface FilterPreset {
  id: PhotoFilterId;
  label: string;
  cssFilter: string;
}

export const PHOTO_FILTERS: FilterPreset[] = [
  { id: 'asli', label: 'Asli', cssFilter: 'none' },
  { id: 'bw', label: 'B&W', cssFilter: 'grayscale(100%) contrast(1.12)' },
  { id: 'sepia', label: 'Sepia', cssFilter: 'sepia(78%) contrast(1.04) brightness(1.02)' },
  { id: 'vintage', label: 'Vintage', cssFilter: 'sepia(34%) contrast(1.12) saturate(0.84) brightness(0.97)' },
  { id: 'cool', label: 'Cool', cssFilter: 'saturate(0.92) contrast(1.06) brightness(1.03) hue-rotate(-8deg)' },
  { id: 'warm', label: 'Warm', cssFilter: 'sepia(22%) saturate(1.22) brightness(1.04)' },
  { id: 'vivid', label: 'Vivid', cssFilter: 'saturate(1.36) contrast(1.12) brightness(1.02)' },
];

export const WATERCOLOR_THEME_BG_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-16_at_15.35.46_0c6c9a29.jpeg';

export const MIRROR_FRAME_BG_URL =
  '/assets/aistudio/WhatsApp_Image_2026-12-16_at_15.27.09__2__29843dad.jpeg';

export interface FrameTheme {
  id: FrameThemeId;
  label: string;
  bgPrimary: string;
  bgSecondary: string;
  accentGold: string;
  textPrimary: string;
  textMuted: string;
  swatchColor: string;
  hasWatercolorBg?: boolean;
  isMirrorFrame?: boolean;
  isNoFrame?: boolean;
}

export const FRAME_THEMES: FrameTheme[] = [
  {
    id: 'mirror',
    label: 'Cermin Klasik',
    bgPrimary: '#120807',
    bgSecondary: '#120807',
    accentGold: '#C8BFA8',
    textPrimary: '#F5EFE6',
    textMuted: '#C7BDB1',
    swatchColor: '#2B2220',
    isMirrorFrame: true,
  },
  {
    id: 'none',
    label: 'Tanpa Frame',
    bgPrimary: '#18181B',
    bgSecondary: '#18181B',
    accentGold: '#FFFFFF',
    textPrimary: '#FFFFFF',
    textMuted: '#D4D4D8',
    swatchColor: 'transparent',
    isNoFrame: true,
  },
  {
    id: 'floral',
    label: 'Taman Bunga',
    bgPrimary: '#FAF5ED',
    bgSecondary: '#F3E9DB',
    accentGold: '#4F6652',
    textPrimary: '#283529',
    textMuted: '#637362',
    swatchColor: '#E8B8BC',
    hasWatercolorBg: true,
  },
  {
    id: 'emerald',
    label: 'Emerald',
    bgPrimary: '#163024',
    bgSecondary: '#0E2118',
    accentGold: '#D8B878',
    textPrimary: '#F7EFE0',
    textMuted: '#C7B691',
    swatchColor: '#163024',
  },
  {
    id: 'maroon',
    label: 'Maroon',
    bgPrimary: '#6E2034',
    bgSecondary: '#47101F',
    accentGold: '#E7C88B',
    textPrimary: '#FDF2F4',
    textMuted: '#F0C7CF',
    swatchColor: '#742336',
  },
  {
    id: 'ivory',
    label: 'Ivory',
    bgPrimary: '#F6F1E7',
    bgSecondary: '#EDE4D3',
    accentGold: '#A98344',
    textPrimary: '#2B2219',
    textMuted: '#725D45',
    swatchColor: '#EDE4D3',
  },
];

export function getFilterCss(filterId: PhotoFilterId): string {
  return PHOTO_FILTERS.find((f) => f.id === filterId)?.cssFilter ?? 'none';
}

export function getFrameTheme(themeId: FrameThemeId): FrameTheme {
  return FRAME_THEMES.find((t) => t.id === themeId) ?? FRAME_THEMES[0];
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawCornerFlourish(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scaleX: number,
  scaleY: number,
  color: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX, scaleY);
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 32);
  ctx.quadraticCurveTo(0, 0, 32, 0);
  ctx.moveTo(8, 26);
  ctx.quadraticCurveTo(8, 8, 26, 8);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(8, 8, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawCoverFittedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  adjustment: PhotoAdjustment,
  filterCss: string
) {
  const imgAspect = img.width / img.height;
  const boxAspect = boxW / boxH;
  let drawW = boxW;
  let drawH = boxH;
  if (imgAspect > boxAspect) {
    drawH = boxH;
    drawW = boxH * imgAspect;
  } else {
    drawW = boxW;
    drawH = boxW / imgAspect;
  }

  const zoom = Math.max(1, Math.min(2.4, adjustment.zoom));
  drawW *= zoom;
  drawH *= zoom;

  const maxOffsetX = Math.max(0, (drawW - boxW) / 2);
  const maxOffsetY = Math.max(0, (drawH - boxH) / 2);
  const clampedX = Math.max(-1, Math.min(1, adjustment.offsetX)) * maxOffsetX;
  const clampedY = Math.max(-1, Math.min(1, adjustment.offsetY)) * maxOffsetY;

  const drawX = boxX + (boxW - drawW) / 2 + clampedX;
  const drawY = boxY + (boxH - drawH) / 2 + clampedY;

  ctx.filter = filterCss;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.filter = 'none';

  if (adjustment.filterId === 'vintage' || adjustment.filterId === 'sepia') {
    const cx = boxX + boxW / 2;
    const cy = boxY + boxH / 2;
    const vig = ctx.createRadialGradient(
      cx,
      cy,
      Math.min(boxW, boxH) * 0.25,
      cx,
      cy,
      Math.max(boxW, boxH) * 0.72
    );
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(30,18,8,0.32)');
    ctx.fillStyle = vig;
    ctx.fillRect(boxX, boxY, boxW, boxH);
  }
}

export async function composeFramedPhotoDataUrl(params: {
  sourceImageDataUrl: string;
  adjustment: PhotoAdjustment;
  coupleNames: string;
  eventDate: string;
  guestName?: string;
}): Promise<string> {
  const { sourceImageDataUrl, adjustment, coupleNames, eventDate, guestName } = params;
  const img = await loadImage(sourceImageDataUrl);
  const theme = getFrameTheme(adjustment.frameThemeId);
  const filterCss = getFilterCss(adjustment.filterId);

  // Full 9:16 mobile Story resolution (1080 x 1920)
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  // 1. No Frame (Full-bleed 9:16 Story)
  if (theme.isNoFrame) {
    drawCoverFittedImage(ctx, img, 0, 0, W, H, adjustment, filterCss);
    return canvas.toDataURL('image/jpeg', 0.92);
  }

  // 2. Vintage Mirror Frame on seamless 9:16 Story canvas
  if (theme.isMirrorFrame) {
    ctx.fillStyle = '#120807';
    ctx.fillRect(0, 0, W, H);

    const frameImg = await loadImage(MIRROR_FRAME_BG_URL);
    const frameOffsetY = 285; // centers 1080x1350 artwork inside 1080x1920
    const frameH = 1350;
    ctx.drawImage(frameImg, 0, frameOffsetY, W, frameH);

    // Gentle edge taper at bottom of 1350 artwork so beaded curls fade naturally into #120807
    const bottomFade = ctx.createLinearGradient(0, frameOffsetY + frameH - 70, 0, frameOffsetY + frameH + 4);
    bottomFade.addColorStop(0, 'rgba(18, 8, 7, 0)');
    bottomFade.addColorStop(1, 'rgba(18, 8, 7, 1)');
    ctx.fillStyle = bottomFade;
    ctx.fillRect(0, frameOffsetY + frameH - 70, W, 74);

    // Oval aperture aligned to 1080x1350 artwork offset by frameOffsetY
    const cx = 539;
    const cy = frameOffsetY + 660;
    const rx = 261;
    const ry = 364;
    const boxX = cx - rx;
    const boxY = cy - ry;
    const boxW = rx * 2;
    const boxH = ry * 2;

    ctx.save();
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx, ry, 0, 0, Math.PI * 2);
    ctx.clip();

    drawCoverFittedImage(ctx, img, boxX, boxY, boxW, boxH, adjustment, filterCss);

    ctx.strokeStyle = 'rgba(18, 12, 10, 0.52)';
    ctx.lineWidth = 10;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.6)';
    ctx.shadowBlur = 16;
    ctx.beginPath();
    ctx.ellipse(cx, cy, rx + 2, ry + 2, 0, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // Subtle Story footer caption in lower #120807 margin
    ctx.save();
    ctx.textAlign = 'center';
    if (guestName && guestName.trim()) {
      ctx.fillStyle = 'rgba(245, 239, 230, 0.88)';
      ctx.font = 'italic 500 30px "Playfair Display", Georgia, serif';
      ctx.fillText(`Captured by ${guestName.trim()}`, W / 2, H - 148);
    }
    ctx.fillStyle = 'rgba(199, 189, 177, 0.72)';
    ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(eventDate.toUpperCase(), W / 2, H - 100);
    ctx.restore();

    return canvas.toDataURL('image/jpeg', 0.92);
  }

  // 3. Standard Story Frames (Taman Bunga, Emerald, Maroon, Ivory) at 1080 x 1920
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, theme.bgPrimary);
  bgGrad.addColorStop(1, theme.bgSecondary);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  if (theme.hasWatercolorBg) {
    try {
      const bgImg = await loadImage(WATERCOLOR_THEME_BG_URL);
      const scale = Math.max(W / bgImg.width, H / bgImg.height);
      const bgW = bgImg.width * scale;
      const bgH = bgImg.height * scale;
      ctx.save();
      ctx.drawImage(bgImg, (W - bgW) / 2, (H - bgH) / 2, bgW, bgH);
      const veil = ctx.createLinearGradient(0, 0, 0, H);
      veil.addColorStop(0, 'rgba(250, 245, 237, 0.25)');
      veil.addColorStop(0.14, 'rgba(250, 245, 237, 0.74)');
      veil.addColorStop(0.84, 'rgba(250, 245, 237, 0.35)');
      veil.addColorStop(1, 'rgba(250, 245, 237, 0.78)');
      ctx.fillStyle = veil;
      ctx.fillRect(0, 0, W, H);
      ctx.restore();
    } catch {
      // fallback to gradient already drawn
    }
  }

  // Decorative outer borders
  ctx.strokeStyle = theme.accentGold;
  ctx.globalAlpha = 0.55;
  ctx.lineWidth = 3;
  ctx.strokeRect(36, 36, W - 72, H - 72);

  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1.5;
  ctx.strokeRect(52, 52, W - 104, H - 104);
  ctx.globalAlpha = 1;

  if (!theme.hasWatercolorBg) {
    const petalColor =
      theme.id === 'ivory' ? '#DFA6AE' : theme.id === 'maroon' ? '#F3C4CC' : '#EED1D6';
    const leafColor = theme.id === 'ivory' ? '#6D856F' : '#8BA88E';
    drawFloralCornerOnCanvas(ctx, 56, 56, 1, 1, 1.35, petalColor, leafColor, theme.accentGold);
    drawFloralCornerOnCanvas(ctx, W - 56, 56, -1, 1, 1.35, petalColor, leafColor, theme.accentGold);
    drawFloralCornerOnCanvas(ctx, 56, H - 56, 1, -1, 1.35, petalColor, leafColor, theme.accentGold);
    drawFloralCornerOnCanvas(ctx, W - 56, H - 56, -1, -1, 1.35, petalColor, leafColor, theme.accentGold);
  } else {
    drawCornerFlourish(ctx, 56, 56, 1, 1, theme.accentGold);
    drawCornerFlourish(ctx, W - 56, 56, -1, 1, theme.accentGold);
    drawCornerFlourish(ctx, 56, H - 56, 1, -1, theme.accentGold);
    drawCornerFlourish(ctx, W - 56, H - 56, -1, -1, theme.accentGold);
  }

  // Header typography
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THE WEDDING OF', W / 2, 164);

  ctx.fillStyle = theme.hasWatercolorBg ? theme.textPrimary : theme.accentGold;
  ctx.font = '600 68px "Playfair Display", Georgia, serif';
  ctx.fillText(coupleNames, W / 2, 244);

  const divPetal = theme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD';
  const divLeaf = theme.id === 'ivory' ? '#6D856F' : '#8BA88E';
  drawFloralDividerOnCanvas(ctx, W / 2, 282, divPetal, divLeaf, theme.accentGold);

  // Tall 9:16 Story inner photo window
  const photoX = 110;
  const photoY = 334;
  const photoW = W - 220; // 860
  const photoH = 1290; // 2:3 tall portrait inside Story
  const archRadius = 30;

  ctx.strokeStyle = theme.accentGold;
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.roundRect(photoX - 7, photoY - 7, photoW + 14, photoH + 14, archRadius + 5);
  ctx.stroke();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(photoX, photoY, photoW, photoH, archRadius);
  ctx.clip();

  drawCoverFittedImage(ctx, img, photoX, photoY, photoW, photoH, adjustment, filterCss);
  ctx.restore();

  // Footer typography
  ctx.textAlign = 'center';
  if (guestName && guestName.trim()) {
    ctx.fillStyle = theme.textPrimary;
    ctx.font = 'italic 500 34px "Playfair Display", Georgia, serif';
    ctx.fillText(`Captured by ${guestName.trim()}`, W / 2, 1738);
  } else {
    ctx.fillStyle = theme.textPrimary;
    ctx.font = 'italic 500 32px "Playfair Display", Georgia, serif';
    ctx.fillText('Capture Moment', W / 2, 1738);
  }

  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(eventDate.toUpperCase(), W / 2, 1790);

  return canvas.toDataURL('image/jpeg', 0.92);
}

export function playCountdownTone(finalTick = false) {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(finalTick ? 880 : 587.33, ctx.currentTime);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + (finalTick ? 0.18 : 0.1));
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + (finalTick ? 0.2 : 0.12));
    setTimeout(() => void ctx.close(), 300);
  } catch {
    // ignore audio restrictions
  }
}

export function playShutterSound() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const bufferSize = ctx.sampleRate * 0.08;
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * Math.exp(-i / (bufferSize * 0.25));
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.18, ctx.currentTime);
    noise.connect(gain);
    gain.connect(ctx.destination);
    noise.start();
    setTimeout(() => void ctx.close(), 200);
  } catch {
    // ignore audio restrictions
  }
}
