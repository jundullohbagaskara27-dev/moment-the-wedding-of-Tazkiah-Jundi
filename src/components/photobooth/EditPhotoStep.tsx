import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  Loader2,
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
  MIRROR_FRAME_BG_URL,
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
}) => {
  const [isProcessing, setIsProcessing] = useState(false);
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

  // Restrict black mirror frame strictly to 4:3 (1 Foto)
  const effectiveThemeId = useMemo(() => {
    const allowed = availableFrames.some((f) => f.id === adjustment.frameThemeId);
    if (allowed) return adjustment.frameThemeId;
    return layoutMode === 'grid-9-16' ? 'floral' : 'mirror';
  }, [adjustment.frameThemeId, availableFrames, layoutMode]);

  const activeTheme = getFrameTheme(effectiveThemeId);
  const activeFilterCss = getFilterCss(adjustment.filterId);

  const safePhotos = useMemo(() => {
    if (layoutMode === 'single-4-3') {
      return [photos[0]];
    }
    return [0, 1, 2, 3].map((idx) => photos[idx % photos.length]);
  }, [layoutMode, photos]);

  const getSlotTransform = (slotIdx: number): SlotTransform =>
    adjustment.slotTransforms?.[slotIdx] ?? {
      zoom: adjustment.zoom,
      offsetX: adjustment.offsetX,
      offsetY: adjustment.offsetY,
    };

  const activeSlotTransform = getSlotTransform(
    layoutMode === 'grid-9-16' ? activeSlotIndex : 0
  );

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

  const handleContinue = async () => {
    if (isProcessing) return;
    setIsProcessing(true);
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
      onConfirm(framedDataUrl);
    } finally {
      setIsProcessing(false);
    }
  };

  const renderGridCell = (slotIdx: number, isNoFrame: boolean) => {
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
          isNoFrame ? 'rounded-md' : 'rounded-lg'
        } ${isSelected ? 'ring-2 ring-[#D91B3A] ring-offset-1' : ''}`}
        style={
          !isNoFrame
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
                {layoutMode === 'grid-9-16'
                  ? `Ketuk & seret foto #${activeSlotIndex + 1} untuk atur posisi`
                  : 'Seret foto untuk atur posisi'}
              </span>
            </div>

            {layoutMode === 'single-4-3' ? (
              /* MODE A: 4:3 · 1 Foto */
              activeTheme.isNoFrame ? (
                <div
                  onPointerDown={(e) => handlePointerDown(0, e)}
                  onPointerMove={handlePointerMove}
                  onPointerUp={handlePointerUp}
                  onPointerCancel={handlePointerUp}
                  className="relative aspect-[3/4] w-[240px] cursor-grab overflow-hidden rounded-xl bg-zinc-900 shadow-xl active:cursor-grabbing touch-none sm:w-[270px]"
                >
                  <img
                    src={safePhotos[0]}
                    alt="Pratinjau foto tanpa frame 4:3"
                    draggable={false}
                    className="h-full w-full select-none object-cover transition-[filter] duration-150"
                    style={{
                      filter: activeFilterCss,
                      transform: `scale(${activeSlotTransform.zoom}) translate(${activeSlotTransform.offsetX * 22}%, ${activeSlotTransform.offsetY * 22}%)`,
                    }}
                  />
                </div>
              ) : activeTheme.isMirrorFrame ? (
                <div className="relative aspect-[3/4] w-[240px] overflow-hidden rounded-xl bg-[#120807] shadow-xl sm:w-[270px]">
                  <img
                    src={MIRROR_FRAME_BG_URL}
                    alt={`Bingkai foto pernikahan ${config.coupleNames}`}
                    draggable={false}
                    className="pointer-events-none absolute left-0 w-full select-none object-cover"
                    style={{
                      top: '3.125%',
                      height: '93.75%',
                    }}
                  />
                  {/* Interactive Oval Photo Aperture aligned to 1080x1350 inside 1080x1440 */}
                  <div
                    onPointerDown={(e) => handlePointerDown(0, e)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="absolute cursor-grab overflow-hidden active:cursor-grabbing touch-none"
                    style={{
                      left: '25.74%',
                      top: '23.68%',
                      width: '48.33%',
                      height: '50.56%',
                      borderRadius: '50%',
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
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 rounded-[50%]"
                      style={{
                        boxShadow: 'inset 0 2px 12px rgba(18, 12, 10, 0.58)',
                      }}
                    />
                  </div>
                </div>
              ) : (
                <div
                  className="relative flex aspect-[3/4] w-[240px] flex-col justify-between overflow-hidden rounded-xl p-3.5 shadow-xl transition-colors duration-200 sm:w-[270px]"
                  style={{
                    background: `linear-gradient(155deg, ${activeTheme.bgPrimary}, ${activeTheme.bgSecondary})`,
                    border: `1.5px solid ${activeTheme.accentGold}66`,
                  }}
                >
                  {activeTheme.hasWatercolorBg && (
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
                            'linear-gradient(180deg, rgba(250,245,237,0.3) 0%, rgba(250,245,237,0.74) 15%, rgba(250,245,237,0.35) 84%, rgba(250,245,237,0.78) 100%)',
                        }}
                      />
                    </>
                  )}

                  <div
                    className="pointer-events-none absolute inset-2 z-10 rounded-lg"
                    style={{ border: `1px solid ${activeTheme.accentGold}55` }}
                  />

                  {!activeTheme.hasWatercolorBg && (
                    <>
                      <FloralCornerOrnament
                        position="top-left"
                        sizeClass="h-11 w-11"
                        petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                        leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                        accentColor={activeTheme.accentGold}
                      />
                      <FloralCornerOrnament
                        position="top-right"
                        sizeClass="h-11 w-11"
                        petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                        leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                        accentColor={activeTheme.accentGold}
                      />
                      <FloralCornerOrnament
                        position="bottom-left"
                        sizeClass="h-11 w-11"
                        petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                        leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                        accentColor={activeTheme.accentGold}
                      />
                      <FloralCornerOrnament
                        position="bottom-right"
                        sizeClass="h-11 w-11"
                        petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                        leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                        accentColor={activeTheme.accentGold}
                      />
                    </>
                  )}

                  <div className="relative z-10 pt-1 text-center">
                    <p
                      className="text-[8px] font-semibold tracking-[0.22em] uppercase"
                      style={{ color: activeTheme.textMuted }}
                    >
                      The Wedding of
                    </p>
                    <h2
                      className="mt-0.5 font-editorial text-lg font-semibold leading-tight"
                      style={{
                        color: activeTheme.hasWatercolorBg
                          ? activeTheme.textPrimary
                          : activeTheme.accentGold,
                      }}
                    >
                      {config.coupleNames}
                    </h2>
                    <div className="scale-75 origin-top">
                      <FloralDividerOrnament
                        petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                        leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                        accentColor={activeTheme.accentGold}
                      />
                    </div>
                  </div>

                  <div
                    onPointerDown={(e) => handlePointerDown(0, e)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className="relative z-10 my-2 flex-1 w-full cursor-grab overflow-hidden rounded-lg active:cursor-grabbing touch-none"
                    style={{ border: `1.5px solid ${activeTheme.accentGold}` }}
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

                  <div className="relative z-10 pb-0.5 text-center">
                    <p
                      className="font-editorial text-[11px] italic"
                      style={{ color: activeTheme.textPrimary }}
                    >
                      Capture Moment
                    </p>
                    <p
                      className="text-[8px] tracking-[0.16em] uppercase"
                      style={{ color: activeTheme.textMuted }}
                    >
                      {config.eventDate}
                    </p>
                  </div>
                </div>
              )
            ) : /* MODE B: 9:16 Story · Grid 4 Foto */
            activeTheme.isNoFrame ? (
              <div className="grid aspect-[9/16] w-[212px] grid-cols-2 grid-rows-2 gap-1.5 overflow-hidden rounded-xl bg-[#FAF9F6] p-1.5 shadow-xl sm:w-[234px]">
                {[0, 1, 2, 3].map((slotIdx) => renderGridCell(slotIdx, true))}
              </div>
            ) : (
              <div
                className="relative flex aspect-[9/16] w-[212px] flex-col justify-between overflow-hidden rounded-xl p-3.5 shadow-xl transition-colors duration-200 sm:w-[234px]"
                style={{
                  background: `linear-gradient(155deg, ${activeTheme.bgPrimary}, ${activeTheme.bgSecondary})`,
                  border: `1.5px solid ${activeTheme.accentGold}66`,
                }}
              >
                {activeTheme.hasWatercolorBg && (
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
                          'linear-gradient(180deg, rgba(250,245,237,0.3) 0%, rgba(250,245,237,0.74) 15%, rgba(250,245,237,0.35) 84%, rgba(250,245,237,0.78) 100%)',
                      }}
                    />
                  </>
                )}

                <div
                  className="pointer-events-none absolute inset-2 z-10 rounded-lg"
                  style={{ border: `1px solid ${activeTheme.accentGold}55` }}
                />

                {!activeTheme.hasWatercolorBg && (
                  <>
                    <FloralCornerOrnament
                      position="top-left"
                      sizeClass="h-11 w-11"
                      petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                      leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                      accentColor={activeTheme.accentGold}
                    />
                    <FloralCornerOrnament
                      position="top-right"
                      sizeClass="h-11 w-11"
                      petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                      leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                      accentColor={activeTheme.accentGold}
                    />
                    <FloralCornerOrnament
                      position="bottom-left"
                      sizeClass="h-11 w-11"
                      petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                      leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                      accentColor={activeTheme.accentGold}
                    />
                    <FloralCornerOrnament
                      position="bottom-right"
                      sizeClass="h-11 w-11"
                      petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                      leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                      accentColor={activeTheme.accentGold}
                    />
                  </>
                )}

                <div className="relative z-10 pt-1 text-center">
                  <p
                    className="text-[8px] font-semibold tracking-[0.22em] uppercase"
                    style={{ color: activeTheme.textMuted }}
                  >
                    The Wedding of
                  </p>
                  <h2
                    className="mt-0.5 font-editorial text-lg font-semibold leading-tight"
                    style={{
                      color: activeTheme.hasWatercolorBg
                        ? activeTheme.textPrimary
                        : activeTheme.accentGold,
                    }}
                  >
                    {config.coupleNames}
                  </h2>
                  <div className="scale-75 origin-top">
                    <FloralDividerOrnament
                      petalColor={activeTheme.id === 'ivory' ? '#DFA6AE' : '#F3C7CD'}
                      leafColor={activeTheme.id === 'ivory' ? '#6D856F' : '#8BA88E'}
                      accentColor={activeTheme.accentGold}
                    />
                  </div>
                </div>

                <div className="relative z-10 my-2 grid flex-1 grid-cols-2 grid-rows-2 gap-1.5">
                  {[0, 1, 2, 3].map((slotIdx) => renderGridCell(slotIdx, false))}
                </div>

                <div className="relative z-10 pb-0.5 text-center">
                  <p
                    className="font-editorial text-[11px] italic"
                    style={{ color: activeTheme.textPrimary }}
                  >
                    Capture Moment
                  </p>
                  <p
                    className="text-[8px] tracking-[0.16em] uppercase"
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
                    updateSlotTransform(
                      layoutMode === 'grid-9-16' ? activeSlotIndex : 0,
                      {
                        zoom: Math.max(
                          1,
                          Number((activeSlotTransform.zoom - 0.15).toFixed(2))
                        ),
                      }
                    )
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
                    updateSlotTransform(
                      layoutMode === 'grid-9-16' ? activeSlotIndex : 0,
                      {
                        zoom: Math.min(
                          2.2,
                          Number((activeSlotTransform.zoom + 0.15).toFixed(2))
                        ),
                      }
                    )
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

            {/* Frame Options Row (Black mirror only appears for 4:3) */}
            <div
              className="mt-2.5 flex w-full max-w-md items-center justify-start gap-2 overflow-x-auto px-2 pb-1 sm:justify-center"
              role="group"
              aria-label="Pilih bingkai foto"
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

          {/* Circular Filter Strip + Primary CTA */}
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

            <div className="mt-4">
              <button
                type="button"
                onClick={handleContinue}
                disabled={isProcessing}
                className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-xl bg-[#D91B3A] px-6 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#BE1531] active:scale-[0.98] disabled:opacity-70"
              >
                {isProcessing ? (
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
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};
