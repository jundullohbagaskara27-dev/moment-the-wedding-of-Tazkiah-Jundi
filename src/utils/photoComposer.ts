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
import happyWeddingBottomUrl from '../assets/happy-wedding-bottom.png';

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
export const HAPPY_WEDDING_BOTTOM_URL = happyWeddingBottomUrl;

export const HAPPY_WEDDING_MINI_BOXES = [
  { x: 829, y: 758, w: 55, h: 54 },
  { x: 980, y: 1153, w: 54, h: 54 },
  { x: 410, y: 1255, w: 54, h: 54 },
  { x: 819, y: 1265, w: 55, h: 54 },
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

function drawSparkleStar(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  outerR: number,
  points = 6,
  filled = true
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
    ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.fill();
  } else {
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.8)';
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
    const H = 1350; // exact 4:5 ratio
    const canvas = document.createElement('canvas');
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext('2d');
    if (!ctx) throw new Error('Canvas 2D unavailable');

    // 1. Happy Wedding Frame (Top photo + textured "Happy Wedding" lower panel)
    if (theme.isHappyWedding) {
      const splitY = 691;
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

      // Sparkle accents over upper photo
      drawSparkleStar(ctx, 310, 86, 15, 6, true);
      drawSparkleStar(ctx, 922, 86, 14, 6, true);
      drawSparkleStar(ctx, 84, 144, 17, 5, false);
      drawSparkleStar(ctx, 774, 244, 14, 6, true);
      drawSparkleStar(ctx, 676, 444, 15, 6, true);
      drawSparkleStar(ctx, 90, 520, 15, 6, true);
      drawSparkleStar(ctx, 962, 502, 17, 5, false);

      // Date stamp top-left + couple names bottom-right of photo region
      ctx.save();
      ctx.shadowColor = 'rgba(0,0,0,0.55)';
      ctx.shadowBlur = 8;
      ctx.fillStyle = '#FFFFFF';
      ctx.textAlign = 'left';
      ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(formatCompactDateCode(eventDate), 46, 44);

      ctx.textAlign = 'right';
      ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(coupleNames.toUpperCase(), W - 46, splitY - 24);
      ctx.restore();

      // Bottom Happy Wedding textured panel overlay (preserving top arch of H)
      const bottomImg = await loadImage(HAPPY_WEDDING_BOTTOM_URL);
      ctx.drawImage(bottomImg, 0, 671, 1080, 679);

      // Mini photo squares inside the Happy Wedding panel
      for (const box of HAPPY_WEDDING_MINI_BOXES) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(box.x, box.y, box.w, box.h);
        ctx.clip();
        drawCoverFittedImage(
          ctx,
          img,
          box.x,
          box.y,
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
        ctx.fillStyle = 'rgba(58, 42, 42, 0.72)';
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

    // 3. Standard Ornate 4:5 Frame (Taman Bunga, Emerald, Maroon, Ivory)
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
        // fallback
      }
    }

    ctx.strokeStyle = theme.accentGold;
    ctx.globalAlpha = 0.55;
    ctx.lineWidth = 3;
    ctx.strokeRect(32, 32, W - 64, H - 64);
    ctx.globalAlpha = 0.28;
    ctx.lineWidth = 1.5;
    ctx.strokeRect(48, 48, W - 96, H - 96);
    ctx.globalAlpha = 1;

    if (!theme.hasWatercolorBg) {
      const petalColor =
        theme.id === 'ivory' ? '#DFA6AE' : theme.id === 'maroon' ? '#F3C4CC' : '#EED1D6';
      const leafColor = theme.id === 'ivory' ? '#6D856F' : '#8BA88E';
      drawFloralCornerOnCanvas(ctx, 52, 52, 1, 1, 1.25, petalColor, leafColor, theme.accentGold);
      drawFloralCornerOnCanvas(ctx, W - 52, 52, -1, 1, 1.25, petalColor, leafColor, theme.accentGold);
      drawFloralCornerOnCanvas(ctx, 52, H - 52, 1, -1, 1.25, petalColor, leafColor, theme.accentGold);
      drawFloralCornerOnCanvas(ctx, W - 52, H - 52, -1, -1, 1.25, petalColor, leafColor, theme.accentGold);
    } else {
      drawCornerFlourish(ctx, 52, 52, 1, 1, theme.accentGold);
      drawCornerFlourish(ctx, W - 52, 52, -1, 1, theme.accentGold);
      drawCornerFlourish(ctx, 52, H - 52, 1, -1, theme.accentGold);
      drawCornerFlourish(ctx, W - 52, H - 52, -1, -1, theme.accentGold);
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.textMuted;
    ctx.font = '600 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText('THE WEDDING OF', W / 2, 120);

    ctx.fillStyle = theme.hasWatercolorBg ? theme.textPrimary : theme.accentGold;
    ctx.font = '600 60px "Playfair Display", Georgia, serif';
    ctx.fillText(coupleNames, W / 2, 188);

    const divPetal = theme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD';
    const divLeaf = theme.id === 'ivory' ? '#6D856F' : '#8BA88E';
    drawFloralDividerOnCanvas(ctx, W / 2, 222, divPetal, divLeaf, theme.accentGold);

    const photoX = 112;
    const photoY = 264;
    const photoW = W - 224; // 856
    const photoH = 876;
    const archRadius = 28;

    ctx.strokeStyle = theme.accentGold;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(photoX - 6, photoY - 6, photoW + 12, photoH + 12, archRadius + 4);
    ctx.stroke();

    ctx.save();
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

    ctx.textAlign = 'center';
    ctx.fillStyle = theme.textPrimary;
    ctx.font = 'italic 500 30px "Playfair Display", Georgia, serif';
    ctx.fillText(
      guestName && guestName.trim() ? `Captured by ${guestName.trim()}` : 'Capture Moment',
      W / 2,
      1226
    );

    ctx.fillStyle = theme.textMuted;
    ctx.font = '500 20px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(eventDate.toUpperCase(), W / 2, 1270);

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

  // 1. Happy Wedding Frame for 9:16 Grid 4 Foto
  if (theme.isHappyWedding) {
    const splitY = 1261;
    ctx.fillStyle = '#141212';
    ctx.fillRect(0, 0, W, splitY);

    const gridPadX = 24;
    const gridTop = 64;
    const gridBottom = splitY - 54;
    const gap = 14;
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
    }

    // Sparkle accents over grid
    drawSparkleStar(ctx, 320, 108, 14, 6, true);
    drawSparkleStar(ctx, 940, 120, 13, 6, true);
    drawSparkleStar(ctx, 90, 620, 16, 5, false);
    drawSparkleStar(ctx, 540, 634, 15, 6, true);
    drawSparkleStar(ctx, 980, 680, 14, 6, true);
    drawSparkleStar(ctx, 180, 1140, 14, 6, true);

    // Date stamp top-left + couple names bottom-right above paper border
    ctx.save();
    ctx.fillStyle = '#FFFFFF';
    ctx.textAlign = 'left';
    ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(formatCompactDateCode(eventDate), 34, 42);

    ctx.textAlign = 'right';
    ctx.font = '700 23px "Plus Jakarta Sans", sans-serif';
    ctx.fillText(coupleNames.toUpperCase(), W - 34, splitY - 18);
    ctx.restore();

    // Bottom Happy Wedding textured panel overlay (anchored at bottom)
    const bottomImg = await loadImage(HAPPY_WEDDING_BOTTOM_URL);
    const bottomOffset = H - 1350; // 570
    ctx.drawImage(bottomImg, 0, 671 + bottomOffset, 1080, 679);

    // Mini photo squares inside the Happy Wedding panel (one per grid shot!)
    HAPPY_WEDDING_MINI_BOXES.forEach((box, idx) => {
      const targetY = box.y + bottomOffset;
      ctx.save();
      ctx.beginPath();
      ctx.rect(box.x, targetY, box.w, box.h);
      ctx.clip();
      drawCoverFittedImage(
        ctx,
        safeImages[idx],
        box.x,
        targetY,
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
      ctx.fillStyle = 'rgba(58, 42, 42, 0.72)';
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

  // 3. Ornate 9:16 Story Grid 4 Foto (Taman Bunga, Emerald, Maroon, Ivory)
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
      // fallback
    }
  }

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

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.textMuted;
  ctx.font = '600 24px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('THE WEDDING OF', W / 2, 152);

  ctx.fillStyle = theme.hasWatercolorBg ? theme.textPrimary : theme.accentGold;
  ctx.font = '600 66px "Playfair Display", Georgia, serif';
  ctx.fillText(coupleNames, W / 2, 232);

  const divPetal = theme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD';
  const divLeaf = theme.id === 'ivory' ? '#6D856F' : '#8BA88E';
  drawFloralDividerOnCanvas(ctx, W / 2, 270, divPetal, divLeaf, theme.accentGold);

  const gridLeft = 92;
  const gridTop = 324;
  const gridW = W - 184;
  const gridH = 1316;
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

  ctx.textAlign = 'center';
  ctx.fillStyle = theme.textPrimary;
  ctx.font = 'italic 500 34px "Playfair Display", Georgia, serif';
  ctx.fillText(
    guestName && guestName.trim() ? `Captured by ${guestName.trim()}` : 'Capture Moment',
    W / 2,
    1742
  );

  ctx.fillStyle = theme.textMuted;
  ctx.font = '500 22px "Plus Jakarta Sans", sans-serif';
  ctx.fillText(eventDate.toUpperCase(), W / 2, 1794);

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
