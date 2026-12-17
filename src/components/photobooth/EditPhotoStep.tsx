import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Loader2,
  MicOff,
  Move,
  RotateCcw,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import type {
  EventConfig,
  PhotoAdjustment,
  PhotoLayoutMode,
  SlotTransform,
} from '../../types';
import {
  composeFramedPhotoDataUrl,
  getAvailableFramesForLayout,
  getFilterCss,
  getFrameTheme,
  getOrnateColors,
  HAPPY_WEDDING_BOTTOM_URL,
  HAPPY_WEDDING_FULL_URL,
  HAPPY_WEDDING_MINI_BOXES,
  PHOTO_FILTERS,
  WATERCOLOR_THEME_BG_URL,
} from '../../utils/photoComposer';
import { StepHeader } from '../StepHeader';
import { FloralPageBackdrop } from '../FloralPageBackdrop';
import {
  FloralCornerOrnament,
  FloralDividerOrnament,
} from '../FloralOrnaments';

interface EditPhotoStepProps {
  config: EventConfig;
  photos: string[];
  layoutMode: PhotoLayoutMode;
  adjustment: PhotoAdjustment;
  onChangeAdjustment: (next: PhotoAdjustment) => void;
  onRetake: () => void;
  onConfirm: (framedDataUrl: string) => void;
  onSkipVoice: (framedDataUrl: string) => void;
}

const DEFAULT_SLOT: SlotTransform = { zoom: 1, offsetX: 0, offsetY: 0 };

export const EditPhotoStep: React.FC<EditPhotoStepProps> = ({
  config,
  photos,
  layoutMode,
  adjustment,
  onChangeAdjustment,
  onRetake,
  onConfirm,
  onSkipVoice,
}) => {
  const [processingMode, setProcessingMode] = useState<'voice' | 'skip' | null>(null);
  const [activeSlotIndex, setActiveSlotIndex] = useState(0);

  const dragStateRef = useRef<{
    dragging: boolean;
    slotIdx: number;
    startX: number;
    startY: number;
    origOffsetX: number;
    origOffsetY: number;
  }>({
    dragging: false,
    slotIdx: 0,
    startX: 0,
    startY: 0,
    origOffsetX: 0,
    origOffsetY: 0,
  });

  const availableFrames = useMemo(
    () => getAvailableFramesForLayout(layoutMode),
    [layoutMode]
  );

  const effectiveThemeId = useMemo(() => {
    const allowed = availableFrames.some((f) => f.id === adjustment.frameThemeId);
    if (allowed) return adjustment.frameThemeId;
    return 'happy-wedding';
  }, [adjustment.frameThemeId, availableFrames]);

  const activeTheme = getFrameTheme(effectiveThemeId);
  const activeFilterCss = getFilterCss(adjustment.filterId);
  const isSingleMode = layoutMode === 'single-4-5' || layoutMode === 'single-4-3';

  const safePhotos = useMemo(() => {
    if (isSingleMode) {
      return [photos[0]];
    }
    return [0, 1, 2, 3].map((idx) => photos[idx % photos.length]);
  }, [isSingleMode, photos]);

  const getSlotTransform = (slotIdx: number): SlotTransform =>
    adjustment.slotTransforms?.[slotIdx] ?? {
      zoom: adjustment.zoom,
      offsetX: adjustment.offsetX,
      offsetY: adjustment.offsetY,
    };

  const activeSlotTransform = getSlotTransform(isSingleMode ? 0 : activeSlotIndex);

  const updateSlotTransform = (
    slotIdx: number,
    patch: Partial<SlotTransform>
  ) => {
    const currentSlots: SlotTransform[] = [0, 1, 2, 3].map((i) => ({
      ...getSlotTransform(i),
    }));
    currentSlots[slotIdx] = {
      ...currentSlots[slotIdx],
      ...patch,
    };
    const updated = currentSlots[slotIdx];
    onChangeAdjustment({
      ...adjustment,
      frameThemeId: effectiveThemeId,
      zoom: updated.zoom,
      offsetX: updated.offsetX,
      offsetY: updated.offsetY,
      slotTransforms: currentSlots,
    });
  };

  const handlePointerDown = (
    slotIdx: number,
    e: React.PointerEvent<HTMLDivElement>
  ) => {
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    setActiveSlotIndex(slotIdx);
    const current = getSlotTransform(slotIdx);
    dragStateRef.current = {
      dragging: true,
      slotIdx,
      startX: e.clientX,
      startY: e.clientY,
      origOffsetX: current.offsetX,
      origOffsetY: current.offsetY,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragStateRef.current.dragging) return;
    const dx = (e.clientX - dragStateRef.current.startX) / 140;
    const dy = (e.clientY - dragStateRef.current.startY) / 140;
    updateSlotTransform(dragStateRef.current.slotIdx, {
      offsetX: Math.max(-1, Math.min(1, dragStateRef.current.origOffsetX + dx)),
      offsetY: Math.max(-1, Math.min(1, dragStateRef.current.origOffsetY + dy)),
    });
  };

  const handlePointerUp = () => {
    dragStateRef.current.dragging = false;
  };

  const handleResetPosition = () => {
    onChangeAdjustment({
      ...adjustment,
      frameThemeId: effectiveThemeId,
      zoom: 1,
      offsetX: 0,
      offsetY: 0,
      slotTransforms: [
        { ...DEFAULT_SLOT },
        { ...DEFAULT_SLOT },
        { ...DEFAULT_SLOT },
        { ...DEFAULT_SLOT },
      ],
    });
  };

  const handleExportAndProceed = async (mode: 'voice' | 'skip') => {
    if (processingMode) return;
    setProcessingMode(mode);
    try {
      const framedDataUrl = await composeFramedPhotoDataUrl({
        photos: safePhotos,
        layoutMode,
        adjustment: {
          ...adjustment,
          frameThemeId: effectiveThemeId,
        },
        coupleNames: config.coupleNames,
        eventDate: config.eventDate,
      });
      if (mode === 'skip') {
        onSkipVoice(framedDataUrl);
      } else {
        onConfirm(framedDataUrl);
      }
    } finally {
      setProcessingMode(null);
    }
  };

  const renderGridCell = (
    slotIdx: number,
    variant: 'no-frame' | 'happy-wedding' | 'ornate'
  ) => {
    const t = getSlotTransform(slotIdx);
    const isSelected = activeSlotIndex === slotIdx;
    return (
      <div
        key={slotIdx}
        onPointerDown={(e) => handlePointerDown(slotIdx, e)}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={handlePointerUp}
        className={`relative h-full w-full cursor-grab overflow-hidden active:cursor-grabbing touch-none ${
          variant === 'no-frame'
            ? 'rounded-md'
            : variant === 'happy-wedding'
            ? 'rounded-[4px]'
            : 'rounded-lg'
        } ${isSelected ? 'ring-2 ring-[#D91B3A] ring-offset-1' : ''}`}
        style={
          variant === 'ornate'
            ? { border: `1px solid ${activeTheme.accentGold}` }
            : undefined
        }
      >
        <img
          src={safePhotos[slotIdx]}
          alt={`Foto ${slotIdx + 1}`}
          draggable={false}
          className="h-full w-full select-none object-cover transition-[filter] duration-150"
          style={{
            filter: activeFilterCss,
            transform: `scale(${t.zoom}) translate(${t.offsetX * 22}%, ${t.offsetY * 22}%)`,
          }}
        />
      </div>
    );
  };

  const ornateColors = getOrnateColors(activeTheme);

  return (
    <div className="relative flex min-h-[100dvh] flex-col bg-[#FAF5ED] text-[#253326]">
      <FloralPageBackdrop />

      <div className="relative z-10 flex min-h-[100dvh] flex-col">
        <StepHeader
          currentStepIndex={1}
          stepLabel="Edit Foto"
          backLabel="Foto Ulang"
          onBack={onRetake}
        />

        <main className="mx-auto flex w-full max-w-xl flex-1 flex-col items-center justify-between px-4 py-4 sm:py-6">
          {/* Framed Card Interactive Preview */}
          <div className="flex w-full flex-col items-center">
            <div className="mb-2 inline-flex items-center gap-1.5 text-xs font-medium text-[#4D5D4E]">
              <Move className="h-3.5 w-3.5" />
              <span>
                {!isSingleMode
                  ? `Ketuk & seret foto #${activeSlotIndex + 1} untuk atur posisi`
                  : 'Seret foto untuk atur posisi'}
              </span>
            </div>

            {isSingleMode ? (
              /* MODE A: 4:5 · 1 Foto */
              activeTheme.isHappyWedding ? (
                <div className="relative aspect-[4/5] w-[240px] overflow-hidden rounded-xl bg-[#141212] shadow-xl sm:w-[270px]">
                  {/* Full scenic background (misty garden arch, hydrangeas, 261226, TAZKIAH & JUNDI + Happy Wedding paper) */}
                  <img
                    src={HAPPY_WEDDING_FULL_URL}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="pointer-events-none absolute inset-0 h-full w-full select-none object-cover"
                  />

                  {/* Centered Guest Photo in the middle of the scenic canvas */}
                  <div
                    onPointerDown={(e) => handlePointerDown(0, e)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="absolute cursor-grab overflow-hidden rounded-[5px] bg-[#F3EFE6] p-[2.5px] shadow-[0_6px_16px_rgba(0,0,0,0.48)] active:cursor-grabbing touch-none"
                    style={{
                      left: `${(330 / 1080) * 100}%`,
                      top: `${(178 / 1350) * 100}%`,
                      width: `${(420 / 1080) * 100}%`,
                      height: `${(472 / 1350) * 100}%`,
                    }}
                  >
                    <div className="h-full w-full overflow-hidden rounded-[3px]">
                      <img
                        src={safePhotos[0]}
                        alt="Pratinjau foto photobooth"
                        draggable={false}
                        className="h-full w-full select-none object-cover transition-[filter] duration-150"
                        style={{
                          filter: activeFilterCss,
                          transform: `scale(${activeSlotTransform.zoom}) translate(${activeSlotTransform.offsetX * 22}%, ${activeSlotTransform.offsetY * 22}%)`,
                        }}
                      />
                    </div>
                  </div>

                  {/* 4 Mini Cutout Photo Squares in Happy Wedding paper */}
                  {HAPPY_WEDDING_MINI_BOXES.map((box, idx) => (
                    <div
                      key={idx}
                      aria-hidden="true"
                      className="pointer-events-none absolute overflow-hidden"
                      style={{
                        left: `${(box.x / 1080) * 100}%`,
                        top: `${(box.y / 1350) * 100}%`,
                        width: `${(box.w / 1080) * 100}%`,
                        height: `${(box.h / 1350) * 100}%`,
                      }}
                    >
                      <img
                        src={safePhotos[0]}
                        alt=""
                        draggable={false}
                        className="h-full w-full object-cover"
                        style={{
                          filter: activeFilterCss,
                          transform: `scale(${activeSlotTransform.zoom}) translate(${activeSlotTransform.offsetX * 22}%, ${activeSlotTransform.offsetY * 22}%)`,
                        }}
                      />
                    </div>
                  ))}
                </div>
              ) : activeTheme.isNoFrame ? (
                <div
                  onPointerDown={(e) => handlePointerDown(0, e)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="relative aspect-[4/5] w-[240px] cursor-grab overflow-hidden rounded-xl bg-zinc-900 shadow-xl active:cursor-grabbing touch-none sm:w-[270px]"
                >
                  <img
                    src={safePhotos[0]}
                    alt="Pratinjau foto tanpa frame 4:5"
                    draggable={false}
                    className="h-full w-full select-none object-cover transition-[filter] duration-150"
                    style={{
                      filter: activeFilterCss,
                      transform: `scale(${activeSlotTransform.zoom}) translate(${activeSlotTransform.offsetX * 22}%, ${activeSlotTransform.offsetY * 22}%)`,
                    }}
                  />
                </div>
              ) : (
                <div
                  className="relative aspect-[4/5] w-[240px] overflow-hidden rounded-xl shadow-xl transition-colors duration-200 sm:w-[270px]"
                  style={{
                    background: `linear-gradient(155deg, ${activeTheme.bgPrimary}, ${activeTheme.bgSecondary})`,
                  }}
                >
                  {activeTheme.hasWatercolorBg && (
                    <>
                      <img
                        src={WATERCOLOR_THEME_BG_URL}
                        alt=""
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 top-0 h-[24%]"
                        style={{
                          background:
                            'radial-gradient(ellipse 80% 78% at 50% 56%, rgba(252,248,241,0.78) 0%, rgba(252,248,241,0.34) 65%, rgba(252,248,241,0) 100%)',
                        }}
                      />
                      <div
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-x-0 bottom-0 h-[24%]"
                        style={{
                          background:
                            'radial-gradient(ellipse 72% 70% at 50% 48%, rgba(252,248,241,0.84) 0%, rgba(252,248,241,0.46) 62%, rgba(252,248,241,0) 100%)',
                        }}
                      />
                    </>
                  )}

                  {/* Double editorial hairline border */}
                  <div
                    className="pointer-events-none absolute z-10 rounded-[2px]"
                    style={{
                      inset: '3.33% 3.33%',
                      border: `1px solid ${activeTheme.accentGold}85`,
                    }}
                  />
                  <div
                    className="pointer-events-none absolute z-10 rounded-[1px]"
                    style={{
                      inset: '4.81% 4.81%',
                      border: `0.75px solid ${activeTheme.accentGold}47`,
                    }}
                  />

                  {!activeTheme.hasWatercolorBg && (
                    <>
                      <FloralCornerOrnament
                        position="top-left"
                        sizeClass="h-10 w-10"
                        petalColor={ornateColors.petal}
                        leafColor={ornateColors.leaf}
                        accentColor={activeTheme.accentGold}
                      />
                      <FloralCornerOrnament
                        position="top-right"
                        sizeClass="h-10 w-10"
                        petalColor={ornateColors.petal}
                        leafColor={ornateColors.leaf}
                        accentColor={activeTheme.accentGold}
                      />
                      <FloralCornerOrnament
                        position="bottom-left"
                        sizeClass="h-10 w-10"
                        petalColor={ornateColors.petal}
                        leafColor={ornateColors.leaf}
                        accentColor={activeTheme.accentGold}
                      />
                      <FloralCornerOrnament
                        position="bottom-right"
                        sizeClass="h-10 w-10"
                        petalColor={ornateColors.petal}
                        leafColor={ornateColors.leaf}
                        accentColor={activeTheme.accentGold}
                      />
                    </>
                  )}

                  {/* Header Typography — aligned with canvas (y=110, 174, 210 / 1350) */}
                  <div
                    className="pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center px-6 text-center"
                    style={{ top: '6.2%' }}
                  >
                    <p
                      className="text-[5.5px] font-semibold tracking-[0.28em] uppercase sm:text-[6.2px]"
                      style={{ color: activeTheme.textMuted }}
                    >
                      The Wedding of
                    </p>
                    <h2
                      className="mt-0.5 max-w-full truncate font-editorial text-[14px] font-semibold leading-tight sm:text-[15.5px]"
                      style={{
                        color: activeTheme.hasWatercolorBg
                          ? activeTheme.textPrimary
                          : activeTheme.accentGold,
                      }}
                    >
                      {config.coupleNames}
                    </h2>
                    <div className="mt-0.5 flex h-3 w-full items-center justify-center">
                      <div className="scale-[0.55]">
                        <FloralDividerOrnament
                          petalColor={ornateColors.petal}
                          leafColor={ornateColors.leaf}
                          accentColor={activeTheme.accentGold}
                        />
                      </div>
                    </div>
                  </div>

                  {/* Photo Window — exact proportion matching canvas export */}
                  <div
                    onPointerDown={(e) => handlePointerDown(0, e)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="absolute z-10 cursor-grab overflow-hidden rounded-[7px] active:cursor-grabbing touch-none"
                    style={{
                      left: activeTheme.hasWatercolorBg ? '11.48%' : '10.56%',
                      right: activeTheme.hasWatercolorBg ? '11.48%' : '10.56%',
                      top: activeTheme.hasWatercolorBg ? '18.37%' : '18.81%',
                      height: activeTheme.hasWatercolorBg ? '60.3%' : '63.85%',
                      border: `1.5px solid ${activeTheme.accentGold}`,
                    }}
                  >
                    <img
                      src={safePhotos[0]}
                      alt="Pratinjau foto photobooth"
                      draggable={false}
                      className="h-full w-full select-none object-cover transition-[filter] duration-150"
                      style={{
                        filter: activeFilterCss,
                        transform: `scale(${activeSlotTransform.zoom}) translate(${activeSlotTransform.offsetX * 22}%, ${activeSlotTransform.offsetY * 22}%)`,
                      }}
                    />
                  </div>

                  {/* Footer Typography — centered cleanly in bottom band */}
                  <div
                    className="pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center justify-center px-5 text-center"
                    style={{
                      top: activeTheme.hasWatercolorBg ? '78.67%' : '82.66%',
                      bottom: '3.85%',
                    }}
                  >
                    <p
                      className="font-editorial text-[9.5px] italic leading-tight sm:text-[10.5px]"
                      style={{ color: activeTheme.textPrimary }}
                    >
                      Capture Moment
                    </p>
                    <p
                      className="mt-0.5 text-[5.5px] font-semibold tracking-[0.22em] uppercase sm:text-[6px]"
                      style={{ color: activeTheme.textMuted }}
                    >
                      {config.eventDate}
                    </p>
                  </div>
                </div>
              )
            ) : /* MODE B: 9:16 Story · Grid 4 Foto */
            activeTheme.isHappyWedding ? (
              <div className="relative aspect-[9/16] w-[212px] overflow-hidden rounded-xl bg-[#141212] shadow-xl sm:w-[234px]">
                {/* Top Scenery from IMG-20261216-WA0043 (top 35.99% = 691 / 1920) */}
                <div
                  className="pointer-events-none absolute inset-x-0 top-0 overflow-hidden"
                  style={{ height: '35.99%' }}
                >
                  <img
                    src={HAPPY_WEDDING_FULL_URL}
                    alt=""
                    aria-hidden="true"
                    draggable={false}
                    className="w-full select-none object-cover object-top"
                    style={{ height: '195.34%' }}
                  />
                  <div
                    aria-hidden="true"
                    className="absolute inset-x-0 bottom-0 h-[32%]"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(20,18,18,0) 0%, rgba(20,18,18,0.78) 65%, rgba(20,18,18,1) 100%)',
                    }}
                  />
                </div>

                {/* Middle 2x2 Grid of 4 Guest Photos centered at 29.58%..63.33% */}
                <div
                  className="absolute z-10 grid grid-cols-2 grid-rows-2 gap-1.5"
                  style={{
                    left: `${(86 / 1080) * 100}%`,
                    top: `${(568 / 1920) * 100}%`,
                    width: `${(908 / 1080) * 100}%`,
                    height: `${(648 / 1920) * 100}%`,
                  }}
                >
                  {[0, 1, 2, 3].map((slotIdx) => {
                    const t = getSlotTransform(slotIdx);
                    const isSelected = activeSlotIndex === slotIdx;
                    return (
                      <div
                        key={slotIdx}
                        onPointerDown={(e) => handlePointerDown(slotIdx, e)}
                        onPointerMove={handlePointerMove}
                        onPointerUp={handlePointerUp}
                        onPointerCancel={handlePointerUp}
                        className={`relative h-full w-full cursor-grab overflow-hidden rounded-[4px] bg-[#F3EFE6] p-[1.5px] shadow-md active:cursor-grabbing touch-none ${
                          isSelected ? 'ring-2 ring-[#D91B3A] ring-offset-1 ring-offset-[#141212]' : ''
                        }`}
                      >
                        <div className="h-full w-full overflow-hidden rounded-[3px]">
                          <img
                            src={safePhotos[slotIdx]}
                            alt={`Foto ${slotIdx + 1}`}
                            draggable={false}
                            className="h-full w-full select-none object-cover transition-[filter] duration-150"
                            style={{
                              filter: activeFilterCss,
                              transform: `scale(${t.zoom}) translate(${t.offsetX * 22}%, ${t.offsetY * 22}%)`,
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>

                <span
                  className="pointer-events-none absolute right-2.5 z-10 text-[5.5px] font-bold tracking-wider text-white uppercase"
                  style={{ top: `${(1234 / 1920) * 100}%` }}
                >
                  {config.coupleNames}
                </span>

                {/* Bottom Happy Wedding Textured Panel */}
                <img
                  src={HAPPY_WEDDING_BOTTOM_URL}
                  alt=""
                  aria-hidden="true"
                  draggable={false}
                  className="pointer-events-none absolute inset-x-0 bottom-0 z-10 w-full select-none"
                  style={{ height: '35.365%' }}
                />

                {/* 4 Mini Cutout Photo Squares in bottom panel */}
                {HAPPY_WEDDING_MINI_BOXES.map((box, idx) => {
                  const t = getSlotTransform(idx);
                  return (
                    <div
                      key={idx}
                      aria-hidden="true"
                      className="pointer-events-none absolute z-20 overflow-hidden"
                      style={{
                        left: `${(box.x / 1080) * 100}%`,
                        top: `${((box.y + 570) / 1920) * 100}%`,
                        width: `${(box.w / 1080) * 100}%`,
                        height: `${(box.h / 1920) * 100}%`,
                      }}
                    >
                      <img
                        src={safePhotos[idx]}
                        alt=""
                        draggable={false}
                        className="h-full w-full object-cover"
                        style={{
                          filter: activeFilterCss,
                          transform: `scale(${t.zoom}) translate(${t.offsetX * 22}%, ${t.offsetY * 22}%)`,
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            ) : activeTheme.isNoFrame ? (
              <div className="grid aspect-[9/16] w-[212px] grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden rounded-xl bg-[#FAF9F6] p-1.5 shadow-xl sm:w-[234px]">
                {[0, 1, 2, 3].map((slotIdx) =>
                  renderGridCell(slotIdx, 'no-frame')
                )}
              </div>
            ) : (
              <div
                className="relative aspect-[9/16] w-[212px] overflow-hidden rounded-xl shadow-xl transition-colors duration-200 sm:w-[234px]"
                style={{
                  background: `linear-gradient(155deg, ${activeTheme.bgPrimary}, ${activeTheme.bgSecondary})`,
                }}
              >
                {activeTheme.hasWatercolorBg && (
                  <>
                    <img
                      src={WATERCOLOR_THEME_BG_URL}
                      alt=""
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 h-full w-full object-cover object-center"
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 top-0 h-[20%]"
                      style={{
                        background:
                          'radial-gradient(ellipse 80% 78% at 50% 56%, rgba(252,248,241,0.78) 0%, rgba(252,248,241,0.34) 65%, rgba(252,248,241,0) 100%)',
                      }}
                    />
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-[22%]"
                      style={{
                        background:
                          'radial-gradient(ellipse 72% 70% at 50% 48%, rgba(252,248,241,0.84) 0%, rgba(252,248,241,0.46) 62%, rgba(252,248,241,0) 100%)',
                      }}
                    />
                  </>
                )}

                <div
                  className="pointer-events-none absolute z-10 rounded-[2px]"
                  style={{
                    inset: '1.98% 3.52%',
                    border: `1px solid ${activeTheme.accentGold}85`,
                  }}
                />
                <div
                  className="pointer-events-none absolute z-10 rounded-[1px]"
                  style={{
                    inset: '2.81% 5%',
                    border: `0.75px solid ${activeTheme.accentGold}47`,
                  }}
                />

                {!activeTheme.hasWatercolorBg && (
                  <>
                    <FloralCornerOrnament
                      position="top-left"
                      sizeClass="h-10 w-10"
                      petalColor={ornateColors.petal}
                      leafColor={ornateColors.leaf}
                      accentColor={activeTheme.accentGold}
                    />
                    <FloralCornerOrnament
                      position="top-right"
                      sizeClass="h-10 w-10"
                      petalColor={ornateColors.petal}
                      leafColor={ornateColors.leaf}
                      accentColor={activeTheme.accentGold}
                    />
                    <FloralCornerOrnament
                      position="bottom-left"
                      sizeClass="h-10 w-10"
                      petalColor={ornateColors.petal}
                      leafColor={ornateColors.leaf}
                      accentColor={activeTheme.accentGold}
                    />
                    <FloralCornerOrnament
                      position="bottom-right"
                      sizeClass="h-10 w-10"
                      petalColor={ornateColors.petal}
                      leafColor={ornateColors.leaf}
                      accentColor={activeTheme.accentGold}
                    />
                  </>
                )}

                {/* Header Typography */}
                <div
                  className="pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center px-5 text-center"
                  style={{ top: '5.5%' }}
                >
                  <p
                    className="text-[5.5px] font-semibold tracking-[0.28em] uppercase sm:text-[6.2px]"
                    style={{ color: activeTheme.textMuted }}
                  >
                    The Wedding of
                  </p>
                  <h2
                    className="mt-0.5 max-w-full truncate font-editorial text-[14px] font-semibold leading-tight sm:text-[15.5px]"
                    style={{
                      color: activeTheme.hasWatercolorBg
                        ? activeTheme.textPrimary
                        : activeTheme.accentGold,
                    }}
                  >
                    {config.coupleNames}
                  </h2>
                  <div className="mt-0.5 flex h-3 w-full items-center justify-center">
                    <div className="scale-[0.55]">
                      <FloralDividerOrnament
                        petalColor={ornateColors.petal}
                        leafColor={ornateColors.leaf}
                        accentColor={activeTheme.accentGold}
                      />
                    </div>
                  </div>
                </div>

                {/* 2x2 Photo Grid */}
                <div
                  className="absolute z-10 grid grid-cols-2 grid-rows-2 gap-1.5"
                  style={{
                    left: activeTheme.hasWatercolorBg ? '9.44%' : '8.7%',
                    right: activeTheme.hasWatercolorBg ? '9.44%' : '8.7%',
                    top: activeTheme.hasWatercolorBg ? '16.35%' : '16.56%',
                    height: activeTheme.hasWatercolorBg ? '63.96%' : '68.33%',
                  }}
                >
                  {[0, 1, 2, 3].map((slotIdx) =>
                    renderGridCell(slotIdx, 'ornate')
                  )}
                </div>

                {/* Footer Typography */}
                <div
                  className="pointer-events-none absolute inset-x-0 z-10 flex flex-col items-center justify-center px-5 text-center"
                  style={{
                    top: activeTheme.hasWatercolorBg ? '80.31%' : '84.9%',
                    bottom: '2.81%',
                  }}
                >
                  <p
                    className="font-editorial text-[9.5px] italic leading-tight sm:text-[10.5px]"
                    style={{ color: activeTheme.textPrimary }}
                  >
                    Capture Moment
                  </p>
                  <p
                    className="mt-0.5 text-[5.5px] font-semibold tracking-[0.22em] uppercase sm:text-[6px]"
                    style={{ color: activeTheme.textMuted }}
                  >
                    {config.eventDate}
                  </p>
                </div>
              </div>
            )}

            {/* Zoom + Reset row */}
            <div className="mt-3 flex w-full max-w-md items-center justify-between gap-3 px-2">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  aria-label="Perkecil foto"
                  onClick={() =>
                    updateSlotTransform(isSingleMode ? 0 : activeSlotIndex, {
                      zoom: Math.max(
                        1,
                        Number((activeSlotTransform.zoom - 0.15).toFixed(2))
                      ),
                    })
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                >
                  <ZoomOut className="h-4 w-4" />
                </button>
                <span className="font-mono-tabular w-11 text-center text-xs font-medium text-zinc-600">
                  {Math.round(activeSlotTransform.zoom * 100)}%
                </span>
                <button
                  type="button"
                  aria-label="Perbesar foto"
                  onClick={() =>
                    updateSlotTransform(isSingleMode ? 0 : activeSlotIndex, {
                      zoom: Math.min(
                        2.2,
                        Number((activeSlotTransform.zoom + 0.15).toFixed(2))
                      ),
                    })
                  }
                  className="flex h-9 w-9 items-center justify-center rounded-lg border border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-100"
                >
                  <ZoomIn className="h-4 w-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleResetPosition}
                className="inline-flex min-h-[36px] items-center gap-1 rounded-lg px-2.5 text-xs font-medium text-zinc-600 hover:bg-zinc-200/60 hover:text-zinc-900"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Reset Posisi</span>
              </button>
            </div>

            {/* Frame & Color Options Row */}
            <div className="mt-2.5 w-full max-w-md px-2">
              <p className="mb-1.5 text-center text-[11px] font-medium text-zinc-500">
                Bingkai &amp; Pilihan Warna
              </p>
              <div
                className="flex w-full flex-nowrap items-center justify-start gap-2 overflow-x-auto pb-1.5 sm:flex-wrap sm:justify-center"
                role="group"
                aria-label="Pilih bingkai dan warna foto"
              >
                {availableFrames.map((theme) => {
                  const selected = effectiveThemeId === theme.id;
                  return (
                    <button
                      key={theme.id}
                      type="button"
                      onClick={() =>
                        onChangeAdjustment({ ...adjustment, frameThemeId: theme.id })
                      }
                      className={`inline-flex min-h-[34px] shrink-0 items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
                        selected
                          ? 'border-zinc-900 bg-zinc-900 text-white'
                          : 'border-zinc-300/80 bg-white/85 text-zinc-700 hover:border-zinc-500'
                      }`}
                    >
                      {!theme.isNoFrame && (
                        <span
                          className="h-3 w-3 rounded-full border border-black/15"
                          style={{ backgroundColor: theme.swatchColor }}
                        />
                      )}
                      <span>{theme.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Circular Filter Strip + Voice Option CTAs */}
          <div className="mt-4 w-full max-w-md border-t border-zinc-200/80 pt-4">
            <p className="mb-2.5 text-center text-xs font-medium text-zinc-500">
              Filter
            </p>
            <div
              className="flex items-center justify-start gap-3 overflow-x-auto px-2 pb-2 sm:justify-center"
              role="listbox"
              aria-label="Pilih filter foto"
            >
              {PHOTO_FILTERS.map((preset) => {
                const selected = adjustment.filterId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() =>
                      onChangeAdjustment({
                        ...adjustment,
                        frameThemeId: effectiveThemeId,
                        filterId: preset.id,
                      })
                    }
                    className="flex shrink-0 flex-col items-center gap-1.5 focus-visible:outline-none"
                  >
                    <span
                      className={`h-12 w-12 overflow-hidden rounded-full border-2 transition-all ${
                        selected
                          ? 'scale-105 border-[#D91B3A] ring-2 ring-[#D91B3A]/25'
                          : 'border-zinc-200 hover:border-zinc-400'
                      }`}
                    >
                      <img
                        src={safePhotos[0]}
                        alt={preset.label}
                        className="h-full w-full object-cover"
                        style={{ filter: preset.cssFilter }}
                      />
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        selected ? 'text-[#D91B3A] font-semibold' : 'text-zinc-600'
                      }`}
                    >
                      {preset.label}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-4 flex flex-col gap-2">
              <button
                type="button"
                onClick={() => void handleExportAndProceed('voice')}
                disabled={processingMode !== null}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#D91B3A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#BE1531] active:scale-[0.98] disabled:opacity-70"
              >
                {processingMode === 'voice' ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Memproses foto...</span>
                  </>
                ) : (
                  <>
                    <span>Lanjut ke Pesan Suara</span>
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => void handleExportAndProceed('skip')}
                disabled={processingMode !== null}
                className="flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl border border-zinc-300 bg-white/85 px-5 py-2.5 text-xs font-semibold text-zinc-700 transition-colors hover:bg-white hover:text-zinc-950 disabled:opacity-70"
              >
                {processingMode === 'skip' ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    <span>Memproses foto...</span>
                  </>
                ) : (
                  <>
                    <MicOff className="h-3.5 w-3.5 text-zinc-500" />
                    <span>Tanpa Pesan Suara · Langsung Isi Ucapan</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
