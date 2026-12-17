import type {
  FrameThemeId,
  PhotoAdjustment,
  PhotoFilterId,
  PhotoLayoutMode,
  SlotTransform,
} from '../types';
import {
  drawFloralCornerOnCanvas,
  drawFloralDividerOnCanvas,
} from '../components/FloralOrnaments';
import watercolorGardenUrl from '../assets/watercolor-garden.jpeg';
import happyWeddingCompactUrl from '../assets/happy-wedding-compact.png';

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

export const WATERCOLOR_THEME_BG_URL = watercolorGardenUrl;
export const HAPPY_WEDDING_PANEL_URL = happyWeddingCompactUrl;
export const HAPPY_WEDDING_PANEL_HEIGHT = 543;
export const HAPPY_WEDDING_PAPER_OFFSET = 16;

// Coordinates relative to happy-wedding-compact.png (1080 x 543)
export const HAPPY_WEDDING_MINI_BOXES = [
  { x: 770, y: 69, w: 46, h: 45 },
  { x: 891, y: 384, w: 45, h: 45 },
  { x: 435, y: 466, w: 45, h: 45 },
  { x: 762, y: 474, w: 46, h: 45 },
] as const;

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
  isHappyWedding?: boolean;
  isNoFrame?: boolean;
  onlyForLayout?: PhotoLayoutMode;
}

export const FRAME_THEMES: FrameTheme[] = [
  {
    id: 'happy-wedding',
    label: 'Happy Wedding',
    bgPrimary: '#141212',
    bgSecondary: '#ECE8E0',
    accentGold: '#F3C7CD',
    textPrimary: '#FFFFFF',
    textMuted: '#4A3A3A',
    swatchColor: '#F3C7CD',
    isHappyWedding: true,
  },
  {
    id: 'floral',
    label: 'Taman Bunga',
    bgPrimary: '#FAF5ED',
    bgSecondary: '#F3E9DB',
    accentGold: '#4F6652',
    textPrimary: '#243326',
    textMuted: '#4F6250',
    swatchColor: '#E8B8BC',
    hasWatercolorBg: true,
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
    label: 'Merah Nude',
    bgPrimary: '#6E2034',
    bgSecondary: '#47101F',
    accentGold: '#E7C88B',
    textPrimary: '#FDF2F4',
    textMuted: '#F0C7CF',
    swatchColor: '#742336',
  },
  {
    id: 'pink-nude',
    label: 'Pink Nude',
    bgPrimary: '#B86E79',
    bgSecondary: '#8E4854',
    accentGold: '#F5DFC0',
    textPrimary: '#FFF8F8',
    textMuted: '#FCE2E5',
    swatchColor: '#C37D87',
  },
  {
    id: 'navy',
    label: 'Navy Gold',
    bgPrimary: '#132440',
    bgSecondary: '#0B1629',
    accentGold: '#DEC07C',
    textPrimary: '#F7F8FA',
    textMuted: '#BAC7D8',
    swatchColor: '#132440',
  },
  {
    id: 'sage',
    label: 'Sage Olive',
    bgPrimary: '#4F6452',
    bgSecondary: '#344437',
    accentGold: '#E9D6B0',
    textPrimary: '#FAF8F3',
    textMuted: '#D7E3D8',
    swatchColor: '#5B705D',
  },
  {
    id: 'ivory',
    label: 'Ivory',
    bgPrimary: '#F6F1E7',
    bgSecondary: '#EDE4D3',
    accentGold: '#A37B3B',
    textPrimary: '#2B2219',
    textMuted: '#6E5942',
    swatchColor: '#EDE4D3',
  },
  {
    id: 'hitam',
    label: 'Hitam Klasik',
    bgPrimary: '#18181B',
    bgSecondary: '#09090B',
    accentGold: '#DFBE7D',
    textPrimary: '#FAFAFA',
    textMuted: '#B8B8C0',
    swatchColor: '#18181B',
  },
];

export function getAvailableFramesForLayout(layoutMode: PhotoLayoutMode): FrameTheme[] {
  return FRAME_THEMES.filter(
    (t) => !t.onlyForLayout || t.onlyForLayout === layoutMode
  );
}

export function getFilterCss(filterId: PhotoFilterId): string {
  return PHOTO_FILTERS.find((f) => f.id === filterId)?.cssFilter ?? 'none';
}

export function getFrameTheme(themeId: FrameThemeId): FrameTheme {
  return FRAME_THEMES.find((t) => t.id === themeId) ?? FRAME_THEMES[0];
}

export function getOrnateColors(theme: FrameTheme): {
  petal: string;
  leaf: string;
} {
  if (theme.id === 'ivory' || theme.hasWatercolorBg) {
    return { petal: '#DFA6AE', leaf: '#6D856F' };
  }
  if (theme.id === 'maroon' || theme.id === 'pink-nude') {
    return { petal: '#FBE0E5', leaf: '#B3CCBA' };
  }
  return { petal: '#F3C7CD', leaf: '#8BA88E' };
}

export function formatCompactDateCode(eventDate: string): string {
  const digits = eventDate.match(/\d+/g);
  if (!digits || digits.length < 2) return '261226';
  const day = digits[0].padStart(2, '0').slice(-2);
  const year = digits[digits.length - 1].slice(-2).padStart(2, '0');
  const lower = eventDate.toLowerCase();
  const monthMap: Record<string, string> = {
    jan: '01',
    feb: '02',
    mar: '03',
    apr: '04',
    mei: '05',
    may: '05',
    jun: '06',
    jul: '07',
    agu: '08',
    aug: '08',
    sep: '09',
    okt: '10',
    oct: '10',
    nov: '11',
    des: '12',
    dec: '12',
  };
  let month = '12';
  for (const [key, val] of Object.entries(monthMap)) {
    if (lower.includes(key)) {
      month = val;
      break;
    }
  }
  return `${day}${month}${year}`;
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

function exportBoundedJpeg(
  canvas: HTMLCanvasElement,
  maxLengthChars = 760000
): string {
  for (const quality of [0.88, 0.78, 0.68, 0.58]) {
    const url = canvas.toDataURL('image/jpeg', quality);
    if (url.length <= maxLengthChars) {
      return url;
    }
  }
  const scaled = document.createElement('canvas');
  scaled.width = Math.round(canvas.width * 0.8);
  scaled.height = Math.round(canvas.height * 0.8);
  const sCtx = scaled.getContext('2d');
  if (sCtx) {
    sCtx.drawImage(canvas, 0, 0, scaled.width, scaled.height);
    return scaled.toDataURL('image/jpeg', 0.72);
  }
  return canvas.toDataURL('image/jpeg', 0.58);
}

function drawTrackedCenteredText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  trackingPx: number
) {
  const chars = Array.from(text);
  if (chars.length === 0) return;

  const widths = chars.map((ch) => ctx.measureText(ch).width);
  const totalWidth =
    widths.reduce((acc, w) => acc + w, 0) +
    Math.max(0, chars.length - 1) * trackingPx;

  let cursorX = centerX - totalWidth / 2;
  ctx.save();
  ctx.textAlign = 'left';
  for (let i = 0; i < chars.length; i++) {
    ctx.fillText(chars[i], cursorX, y);
    cursorX += widths[i] + trackingPx;
  }
  ctx.restore();
}

function drawFittedCenteredTitle(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  y: number,
  maxFontPx: number,
  minFontPx: number,
  maxWidth: number
) {
  let fontSize = maxFontPx;
  while (fontSize > minFontPx) {
    ctx.font = `600 ${fontSize}px "Playfair Display", Georgia, serif`;
    if (ctx.measureText(text).width <= maxWidth) break;
    fontSize -= 2;
  }
  ctx.font = `600 ${fontSize}px "Playfair Display", Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.fillText(text, centerX, y);
}

function drawSparkleStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  points = 6,
  filled = true,
  color = 'rgba(255, 255, 255, 0.92)'
) {
  ctx.save();
  ctx.translate(cx, cy);
  ctx.beginPath();
  const innerR = outerR * 0.28;
  for (let i = 0; i < points * 2; i++) {
    const r = i % 2 === 0 ? outerR : innerR;
    const angle = (i * Math.PI) / points - Math.PI / 2;
    const x = Math.cos(angle) * r;
    const y = Math.sin(angle) * r;
    if (i === 0) ctx.moveTo(x, y);
    else ctx.lineTo(x, y);
  }
  ctx.closePath();
  if (filled) {
    ctx.fillStyle = color;
    ctx.fill();
  } else {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }
  ctx.restore();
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
  ctx.moveTo(0, 30);
  ctx.quadraticCurveTo(0, 0, 30, 0);
  ctx.moveTo(8, 24);
  ctx.quadraticCurveTo(8, 8, 24, 8);
  ctx.stroke();

  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(8, 8, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWatercolorGardenBackdrop(
  ctx: CanvasRenderingContext2D,
  bgImg: HTMLImageElement,
  W: number,
  H: number,
  headerBandEndY: number,
  footerBandStartY: number
) {
  const scale = Math.max(W / bgImg.width, H / bgImg.height);
  const bgW = bgImg.width * scale;
  const bgH = bgImg.height * scale;

  ctx.save();
  if (bgH > H + 40) {
    // Portrait watercolor image inside shorter 4:5 frame:
    // Anchor top hanging blossoms at y=0 and bottom cypress meadow + roses at y=H so no flowers are cut off!
    const topDestH = Math.round(H * 0.42);
    const topSrcH = Math.min(bgImg.height, Math.round(topDestH / scale));
    ctx.drawImage(
      bgImg,
      0,
      0,
      bgImg.width,
      topSrcH,
      (W - bgW) / 2,
      0,
      bgW,
      topDestH
    );

    const botDestH = Math.round(H * 0.64);
    const botSrcH = Math.min(bgImg.height, Math.round(botDestH / scale));
    ctx.drawImage(
      bgImg,
      0,
      bgImg.height - botSrcH,
      bgImg.width,
      botSrcH,
      (W - bgW) / 2,
      H - botDestH,
      bgW,
      botDestH
    );
  } else {
    ctx.drawImage(bgImg, (W - bgW) / 2, (H - bgH) / 2, bgW, bgH);
  }

  // Targeted soft radial cream halos behind typography only, preserving surrounding flowers
  const headerHalo = ctx.createRadialGradient(
    W / 2,
    headerBandEndY * 0.56,
    36,
    W / 2,
    headerBandEndY * 0.56,
    W * 0.5
  );
  headerHalo.addColorStop(0, 'rgba(252, 248, 241, 0.8)');
  headerHalo.addColorStop(0.65, 'rgba(252, 248, 241, 0.36)');
  headerHalo.addColorStop(1, 'rgba(252, 248, 241, 0)');
  ctx.fillStyle = headerHalo;
  ctx.fillRect(0, 0, W, headerBandEndY + 30);

  const footerCenterY = footerBandStartY + (H - footerBandStartY) * 0.44;
  const footerHalo = ctx.createRadialGradient(
    W / 2,
    footerCenterY,
    30,
    W / 2,
    footerCenterY,
    W * 0.46
  );
  footerHalo.addColorStop(0, 'rgba(252, 248, 241, 0.84)');
  footerHalo.addColorStop(0.62, 'rgba(252, 248, 241, 0.48)');
  footerHalo.addColorStop(1, 'rgba(252, 248, 241, 0)');
  ctx.fillStyle = footerHalo;
  ctx.fillRect(0, footerBandStartY - 30, W, H - footerBandStartY + 30);
  ctx.restore();
}

function drawCoverFittedImage(
  ctx: CanvasRenderingContext2D,
  img: HTMLImageElement,
  boxX: number,
  boxY: number,
  boxW: number,
  boxH: number,
  transform: SlotTransform,
  filterId: PhotoFilterId,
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

  const zoom = Math.max(1, Math.min(2.4, transform.zoom));
  drawW *= zoom;
  drawH *= zoom;

  const maxOffsetX = Math.max(0, (drawW - boxW) / 2);
  const maxOffsetY = Math.max(0, (drawH - boxH) / 2);
  const clampedX = Math.max(-1, Math.min(1, transform.offsetX)) * maxOffsetX;
  const clampedY = Math.max(-1, Math.min(1, transform.offsetY)) * maxOffsetY;

  const drawX = boxX + (boxW - drawW) / 2 + clampedX;
  const drawY = boxY + (boxH - drawH) / 2 + clampedY;

  ctx.filter = filterCss;
  ctx.drawImage(img, drawX, drawY, drawW, drawH);
  ctx.filter = 'none';

  if (filterId === 'vintage' || filterId === 'sepia') {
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
  photos: string[];
  layoutMode: PhotoLayoutMode;
  adjustment: PhotoAdjustment;
  coupleNames: string;
  eventDate: string;
  guestName?: string;
}): Promise<string> {
  const { photos, layoutMode, adjustment, coupleNames, eventDate, guestName } = params;
  const loadedImages = await Promise.all(photos.map((src) => loadImage(src)));
  const theme = getFrameTheme(adjustment.frameThemeId);
  const filterCss = getFilterCss(adjustment.filterId);

  const getSlotTransform = (index: number): SlotTransform =>
    adjustment.slotTransforms?.[index] ?? {
      zoom: adjustment.zoom,
      offsetX: adjustment.offsetX,
      offsetY: adjustment.offsetY,
    };

  // ==========================================================
  // MODE A: 4:5 (1080 x 1350 · 1 Foto)
  // ==========================================================
  if (layoutMode === 'single-4-5' || layoutMode === 'single-4-3') {
    const img = loadedImages[0];
    const transform = getSlotTransform(0);
    const W = 1080;
    const H = 1350;
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');

    // 1. Happy Wedding Frame (Large top guest photo + lower compact Happy Wedding paper frame)
    if (theme.isHappyWedding) {
      const panelTopY = H - HAPPY_WEDDING_PANEL_HEIGHT; // 807
      const splitY = panelTopY + HAPPY_WEDDING_PAPER_OFFSET; // 823 (61% of height for photo)

      ctx.fillStyle = '#141212';
      ctx.fillRect(0, 0, W, splitY);

      ctx.save();
      ctx.beginPath();
      ctx.rect(0, 0, W, splitY);
      ctx.clip();
      drawCoverFittedImage(
        ctx,
        img,
        0,
        0,
        W,
        splitY,
        transform,
        adjustment.filterId,
        filterCss
      );
      const bottomShade = ctx.createLinearGradient(0, splitY - 140, 0, splitY);
      bottomShade.addColorStop(0, 'rgba(0,0,0,0)');
      bottomShade.addColorStop(1, 'rgba(0,0,0,0.42)');
      ctx.fillStyle = bottomShade;
      ctx.fillRect(0, splitY - 140, W, 140);
      ctx.restore();

      // Subtle sparkle accents over upper photo
      drawSparkleStar(ctx, 300, 96, 15, 6, true);
      drawSparkleStar(ctx, 920, 92, 14, 6, true);
      drawSparkleStar(ctx, 84, 156, 17, 5, false);
      drawSparkleStar(ctx, 774, 290, 14, 6, true);
      drawSparkleStar(ctx, 676, 540, 15, 6, true);
      drawSparkleStar(ctx, 90, 620, 15, 6, true);
      drawSparkleStar(ctx, 962, 600, 17, 5, false);

      // Date stamp top-left + couple names bottom-right of photo region
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(formatCompactDateCode(eventDate), 44, 44);

      ctx.textAlign = 'right';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(coupleNames.toUpperCase(), W - 44, splitY - 22);
      ctx.restore();

      // Compact lower Happy Wedding textured paper panel (anchored at bottom)
      const bottomImg = await loadImage(HAPPY_WEDDING_PANEL_URL);
      ctx.drawImage(bottomImg, 0, panelTopY, W, HAPPY_WEDDING_PANEL_HEIGHT);

      // Mini photo cutouts in the Happy Wedding paper
      for (const box of HAPPY_WEDDING_MINI_BOXES) {
        const bx = box.x;
        const by = panelTopY + box.y;
        ctx.save();
        ctx.beginPath();
        ctx.rect(bx, by, box.w, box.h);
        ctx.clip();
        drawCoverFittedImage(
          ctx,
          img,
          bx,
          by,
          box.w,
          box.h,
          transform,
          adjustment.filterId,
          filterCss
        );
        ctx.restore();
      }

      if (guestName && guestName.trim()) {
        ctx.save();
        ctx.textAlign = 'left';
        ctx.fillStyle = 'rgba(58, 42, 42, 0.78)';
        ctx.font = 'italic 500 22px "Playfair Display", Georgia, serif';
        ctx.fillText(`Captured by ${guestName.trim()}`, 44, H - 24);
        ctx.restore();
      }

      return exportBoundedJpeg(canvas);
    }

    // 2. Tanpa Frame (Full-bleed 4:5)
    if (theme.isNoFrame) {
      drawCoverFittedImage(
        ctx,
        img,
        0,
        0,
        W,
        H,
        transform,
        adjustment.filterId,
        filterCss
      );
      return exportBoundedJpeg(canvas);
    }

    // 3. Ornate 4:5 Frames (Taman Bunga + Palette Themes)
    const bgGrad = ctx.createLinearGradient(0, 0, W, H);
    bgGrad.addColorStop(0, theme.bgPrimary);
    bgGrad.addColorStop(1, theme.bgSecondary);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, W, H);

    const photoX = theme.hasWatercolorBg ? 124 : 114;
    const photoY = theme.hasWatercolorBg ? 272 : 276;
    const photoW = W - photoX * 2;
    const photoH = theme.hasWatercolorBg ? 796 : 844;
    const archRadius = 26;

    if (theme.hasWatercolorBg) {
      try {
        const bgImg = await loadImage(WATERCOLOR_THEME_BG_URL);
        drawWatercolorGardenBackdrop(
          ctx,
          bgImg,
          W,
          H,
          photoY,
          photoY + photoH
        );
      } catch {
        // fallback gradient background already drawn
      }
    }

    // Double editorial hairline border
    ctx.save();
    ctx.strokeStyle = theme.accentGold;
    ctx.globalAlpha = 0.52;
    ctx.lineWidth = 2.5;
    ctx.strokeRect(36, 36, W - 72, H - 72);
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.25;
    ctx.strokeRect(52, 52, W - 104, H - 104);
    ctx.restore();

    const { petal, leaf } = getOrnateColors(theme);
    if (!theme.hasWatercolorBg) {
      drawFloralCornerOnCanvas(ctx, 60, 60, 1, 1, 1.06, petal, leaf, theme.accentGold);
      drawFloralCornerOnCanvas(ctx, W - 60, 60, -1, 1, 1.06, petal, leaf, theme.accentGold);
      drawFloralCornerOnCanvas(ctx, 60, H - 60, 1, -1, 1.06, petal, leaf, theme.accentGold);
      drawFloralCornerOnCanvas(ctx, W - 60, H - 60, -1, -1, 1.06, petal, leaf, theme.accentGold);
    } else {
      drawCornerFlourish(ctx, 60, 60, 1, 1, theme.accentGold);
      drawCornerFlourish(ctx, W - 60, 60, -1, 1, theme.accentGold);
      drawCornerFlourish(ctx, 60, H - 60, 1, -1, theme.accentGold);
      drawCornerFlourish(ctx, W - 60, H - 60, -1, -1, theme.accentGold);
    }

    // Header Typography — comfortably inside border and safely above photo window
    ctx.fillStyle = theme.textMuted;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    drawTrackedCenteredText(ctx, 'THE WEDDING OF', W / 2, 116, 5.5);

    ctx.fillStyle = theme.hasWatercolorBg ? theme.textPrimary : theme.accentGold;
    drawFittedCenteredTitle(ctx, coupleNames, W / 2, 176, 52, 36, 600);

    drawFloralDividerOnCanvas(ctx, W / 2, 218, petal, leaf, theme.accentGold);

    // Framed Photo Window
    ctx.save();
    ctx.strokeStyle = theme.accentGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(photoX - 6, photoY - 6, photoW + 12, photoH + 12, archRadius + 4);
    ctx.stroke();

    ctx.beginPath();
    ctx.roundRect(photoX, photoY, photoW, photoH, archRadius);
    ctx.clip();
    drawCoverFittedImage(
      ctx,
      img,
      photoX,
      photoY,
      photoW,
      photoH,
      transform,
      adjustment.filterId,
      filterCss
    );
    ctx.restore();

    // Footer Typography — vertically centered between photo bottom and inner frame bottom (y=1298)
    const footerMidY = photoY + photoH + (1298 - (photoY + photoH)) / 2;
    ctx.textAlign = 'center';
    ctx.fillStyle = theme.textPrimary;
    ctx.font = 'italic 500 30px "Playfair Display", Georgia, serif';
    ctx.fillText(
      guestName && guestName.trim() ? `Captured by ${guestName.trim()}` : 'Capture Moment',
      W / 2,
      footerMidY - 8
    );

    ctx.fillStyle = theme.textMuted;
    ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
    drawTrackedCenteredText(ctx, eventDate.toUpperCase(), W / 2, footerMidY + 34, 4);

    return exportBoundedJpeg(canvas);
  }

  // ==========================================================
  // MODE B: 9:16 Story · Grid 4 Foto (1080 x 1920, 2x2 grid)
  // ==========================================================
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D unavailable');

  const safeImages = [0, 1, 2, 3].map((idx) => loadedImages[idx % loadedImages.length]);

  // 1. Happy Wedding Frame for 9:16 Grid 4 Foto (Unified #E1DFDA paper background matching bottom Happy Wedding panel)
  if (theme.isHappyWedding) {
    const panelTopY = H - HAPPY_WEDDING_PANEL_HEIGHT; // 1377
    const splitY = panelTopY + HAPPY_WEDDING_PAPER_OFFSET; // 1393 (72.6% for 4 photos)

    // Unified warm paper tone matching happy-wedding-compact.png
    ctx.fillStyle = '#E1DFDA';
    ctx.fillRect(0, 0, W, splitY);

    const gridPadX = 28;
    const gridTop = 74;
    const gridBottom = splitY - 56;
    const gap = 16;
    const cellW = (W - gridPadX * 2 - gap) / 2;
    const cellH = (gridBottom - gridTop - gap) / 2;

    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cellX = gridPadX + col * (cellW + gap);
      const cellY = gridTop + row * (cellH + gap);

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cellX, cellY, cellW, cellH, 10);
      ctx.clip();
      drawCoverFittedImage(
        ctx,
        safeImages[i],
        cellX,
        cellY,
        cellW,
        cellH,
        getSlotTransform(i),
        adjustment.filterId,
        filterCss
      );
      ctx.restore();

      ctx.save();
      ctx.strokeStyle = 'rgba(58, 42, 42, 0.16)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(cellX, cellY, cellW, cellH, 10);
      ctx.stroke();
      ctx.restore();
    }

    // Subtle warm ink sparkles on cream paper header & margin
    drawSparkleStar(ctx, 210, 44, 11, 6, true, 'rgba(58, 42, 42, 0.72)');
    drawSparkleStar(ctx, W - 56, 44, 12, 5, false, 'rgba(58, 42, 42, 0.68)');

    // Date stamp top-left + couple names bottom-right in warm espresso ink matching Happy Wedding outline
    ctx.save();
    ctx.fillStyle = '#3A2A2A';
    ctx.textAlign = 'left';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(formatCompactDateCode(eventDate), 34, 48);

    ctx.textAlign = 'right';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(coupleNames.toUpperCase(), W - 34, splitY - 18);
    ctx.restore();

    // Compact bottom Happy Wedding textured paper panel
    const bottomImg = await loadImage(HAPPY_WEDDING_PANEL_URL);
    ctx.drawImage(bottomImg, 0, panelTopY, W, HAPPY_WEDDING_PANEL_HEIGHT);

    HAPPY_WEDDING_MINI_BOXES.forEach((box, idx) => {
      const bx = box.x;
      const by = panelTopY + box.y;
      ctx.save();
      ctx.beginPath();
      ctx.rect(bx, by, box.w, box.h);
      ctx.clip();
      drawCoverFittedImage(
        ctx,
        safeImages[idx],
        bx,
        by,
        box.w,
        box.h,
        getSlotTransform(idx),
        adjustment.filterId,
        filterCss
      );
      ctx.restore();
    });

    if (guestName && guestName.trim()) {
      ctx.save();
      ctx.textAlign = 'left';
      ctx.fillStyle = 'rgba(58, 42, 42, 0.78)';
      ctx.font = 'italic 500 22px "Playfair Display", Georgia, serif';
      ctx.fillText(`Captured by ${guestName.trim()}`, 44, H - 24);
      ctx.restore();
    }

    return exportBoundedJpeg(canvas);
  }

  // 2. Tanpa Frame 9:16 Grid 4 Foto (full-bleed Story 2x2 collage)
  if (theme.isNoFrame) {
    ctx.fillStyle = '#FAF9F6';
    ctx.fillRect(0, 0, W, H);

    const gap = 12;
    const cellW = (W - gap * 3) / 2;
    const cellH = (H - gap * 3) / 2;

    for (let i = 0; i < 4; i++) {
      const col = i % 2;
      const row = Math.floor(i / 2);
      const cx = gap + col * (cellW + gap);
      const cy = gap + row * (cellH + gap);

      ctx.save();
      ctx.beginPath();
      ctx.roundRect(cx, cy, cellW, cellH, 16);
      ctx.clip();
      drawCoverFittedImage(
        ctx,
        safeImages[i],
        cx,
        cy,
        cellW,
        cellH,
        getSlotTransform(i),
        adjustment.filterId,
        filterCss
      );
      ctx.restore();
    }

    return exportBoundedJpeg(canvas);
  }

  // 3. Ornate 9:16 Story Grid 4 Foto (Taman Bunga + Palette Themes)
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, theme.bgPrimary);
  bgGrad.addColorStop(1, theme.bgSecondary);
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  const gridLeft = theme.hasWatercolorBg ? 102 : 94;
  const gridTop = theme.hasWatercolorBg ? 340 : 344;
  const gridW = W - gridLeft * 2;
  const gridH = theme.hasWatercolorBg ? 1200 : 1286;

  if (theme.hasWatercolorBg) {
    try {
      const bgImg = await loadImage(WATERCOLOR_THEME_BG_URL);
      drawWatercolorGardenBackdrop(
        ctx,
        bgImg,
        W,
        H,
        gridTop,
        gridTop + gridH
      );
    } catch {
      // fallback gradient
    }
  }

  ctx.save();
  ctx.strokeStyle = theme.accentGold;
  ctx.globalAlpha = 0.52;
  ctx.lineWidth = 2.5;
  ctx.strokeRect(38, 38, W - 76, H - 76);
  ctx.globalAlpha = 0.28;
  ctx.lineWidth = 1.25;
  ctx.strokeRect(54, 54, W - 108, H - 108);
  ctx.restore();

  const { petal, leaf } = getOrnateColors(theme);
  if (!theme.hasWatercolorBg) {
    drawFloralCornerOnCanvas(ctx, 62, 62, 1, 1, 1.12, petal, leaf, theme.accentGold);
    drawFloralCornerOnCanvas(ctx, W - 62, 62, -1, 1, 1.12, petal, leaf, theme.accentGold);
    drawFloralCornerOnCanvas(ctx, 62, H - 62, 1, -1, 1.12, petal, leaf, theme.accentGold);
    drawFloralCornerOnCanvas(ctx, W - 62, H - 62, -1, -1, 1.12, petal, leaf, theme.accentGold);
  } else {
    drawCornerFlourish(ctx, 62, 62, 1, 1, theme.accentGold);
    drawCornerFlourish(ctx, W - 62, 62, -1, 1, theme.accentGold);
    drawCornerFlourish(ctx, 62, H - 62, 1, -1, theme.accentGold);
    drawCornerFlourish(ctx, W - 62, H - 62, -1, -1, theme.accentGold);
  }

  // Header Typography — comfortably centered inside border, well above 2x2 grid
  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 21px "Plus Jakarta Sans", sans-serif';
  drawTrackedCenteredText(ctx, 'THE WEDDING OF', W / 2, 152, 6);

  ctx.fillStyle = theme.hasWatercolorBg ? theme.textPrimary : theme.accentGold;
  drawFittedCenteredTitle(ctx, coupleNames, W / 2, 228, 60, 40, 640);

  drawFloralDividerOnCanvas(ctx, W / 2, 278, petal, leaf, theme.accentGold);

  // 2x2 Photo Grid
  const gap = 22;
  const cellW = (gridW - gap) / 2;
  const cellH = (gridH - gap) / 2;

  for (let i = 0; i < 4; i++) {
    const col = i % 2;
    const row = Math.floor(i / 2);
    const cellX = gridLeft + col * (cellW + gap);
    const cellY = gridTop + row * (cellH + gap);

    ctx.strokeStyle = theme.accentGold;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(cellX - 4, cellY - 4, cellW + 8, cellH + 8, 20);
    ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(cellX, cellY, cellW, cellH, 16);
    ctx.clip();
    drawCoverFittedImage(
      ctx,
      safeImages[i],
      cellX,
      cellY,
      cellW,
      cellH,
      getSlotTransform(i),
      adjustment.filterId,
      filterCss
    );
    ctx.restore();
  }

  // Footer Typography — centered cleanly in bottom margin
  const footerMidY = gridTop + gridH + (1866 - (gridTop + gridH)) / 2;
  ctx.textAlign = 'center';
  ctx.fillStyle = theme.textPrimary;
  ctx.font = 'italic 500 34px "Playfair Display", Georgia, serif';
  ctx.fillText(
    guestName && guestName.trim() ? `Captured by ${guestName.trim()}` : 'Capture Moment',
    W / 2,
    footerMidY - 10
  );

  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 20px "Plus Jakarta Sans", sans-serif';
  drawTrackedCenteredText(ctx, eventDate.toUpperCase(), W / 2, footerMidY + 38, 5);

  return exportBoundedJpeg(canvas);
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
