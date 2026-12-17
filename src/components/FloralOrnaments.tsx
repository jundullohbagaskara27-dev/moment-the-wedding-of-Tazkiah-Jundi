import React from 'react';

interface FloralCornerOrnamentProps {
  position: 'top-left' | 'top-right' | 'bottom-left' | 'bottom-right';
  petalColor?: string;
  leafColor?: string;
  accentColor?: string;
  sizeClass?: string;
  edgeClass?: string;
}

export const FloralCornerOrnament: React.FC<FloralCornerOrnamentProps> = ({
  position,
  petalColor = '#F3C7CD',
  leafColor = '#8BA58E',
  accentColor = '#E2C384',
  sizeClass = 'h-16 w-16 sm:h-20 sm:w-20',
  edgeClass,
}) => {
  const transformClass =
    position === 'top-left'
      ? ''
      : position === 'top-right'
      ? 'scale-x-[-1]'
      : position === 'bottom-left'
      ? 'scale-y-[-1]'
      : 'scale-[-1]';

  const posClass =
    edgeClass ??
    (position === 'top-left'
      ? 'left-2 top-2'
      : position === 'top-right'
      ? 'right-2 top-2'
      : position === 'bottom-left'
      ? 'left-2 bottom-2'
      : 'right-2 bottom-2');

  return (
    <svg
      viewBox="0 0 140 140"
      aria-hidden="true"
      className={`pointer-events-none absolute z-10 opacity-90 ${posClass} ${sizeClass} ${transformClass}`}
    >
      {/* Fine pencil-sketched botanical stems */}
      <g fill="none" strokeLinecap="round" strokeLinejoin="round">
        <path
          d="M 10 112 Q 16 52 54 24 Q 82 10 120 12"
          stroke={accentColor}
          strokeWidth="1.15"
          strokeOpacity="0.82"
        />
        <path
          d="M 16 86 Q 28 60 44 48"
          stroke={accentColor}
          strokeWidth="0.9"
          strokeOpacity="0.65"
        />
        <path
          d="M 60 21 Q 84 22 104 28"
          stroke={accentColor}
          strokeWidth="0.85"
          strokeOpacity="0.6"
        />

        {/* Pencil-sketched veined leaves */}
        <g stroke={leafColor} strokeWidth="1">
          {/* Leaf 1 */}
          <path d="M 18 76 C 4 64 5 46 18 42 C 26 52 25 66 18 76 Z" fill={leafColor} fillOpacity="0.08" />
          <path d="M 18 74 Q 15 58 17 44" strokeWidth="0.8" strokeOpacity="0.8" />
          <path d="M 16 62 L 10 56 M 17 54 L 22 50" strokeWidth="0.65" strokeOpacity="0.7" />

          {/* Leaf 2 */}
          <path d="M 48 24 C 46 7 63 4 72 16 C 64 25 55 26 48 24 Z" fill={leafColor} fillOpacity="0.08" />
          <path d="M 50 22 Q 59 17 69 16" strokeWidth="0.8" strokeOpacity="0.8" />
          <path d="M 57 19 L 55 12 M 63 17 L 64 22" strokeWidth="0.65" strokeOpacity="0.7" />

          {/* Leaf 3 */}
          <path d="M 86 14 C 95 2 114 6 112 19 C 102 23 91 20 86 14 Z" fill={leafColor} fillOpacity="0.08" />
          <path d="M 88 14 Q 99 13 110 17" strokeWidth="0.75" strokeOpacity="0.75" />

          {/* Leaf 4 */}
          <path d="M 14 102 C 25 91 37 94 34 107 C 24 111 16 108 14 102 Z" fill={leafColor} fillOpacity="0.08" />
          <path d="M 16 102 Q 25 101 32 105" strokeWidth="0.75" strokeOpacity="0.75" />
        </g>

        {/* Main pencil-drawn 5-petal wild rose with hatching veins */}
        <g transform="translate(30, 30)" stroke={petalColor}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path
                d="M 0 -4 C -7 -9 -9 -19 0 -22 C 9 -19 7 -9 0 -4 Z"
                fill={petalColor}
                fillOpacity="0.07"
                strokeWidth="1.05"
              />
              {/* Delicate pencil shading lines inside petal */}
              <path d="M 0 -5 L 0 -17" strokeWidth="0.65" strokeOpacity="0.7" />
              <path d="M -2 -7 L -4 -15" strokeWidth="0.55" strokeOpacity="0.55" />
              <path d="M 2 -7 L 4 -15" strokeWidth="0.55" strokeOpacity="0.55" />
            </g>
          ))}
          {/* Stippled stamen dots & inner ring */}
          <circle cx="0" cy="0" r="3.6" stroke={accentColor} strokeWidth="0.9" fill="none" />
          <circle cx="0" cy="0" r="1.2" fill={accentColor} stroke="none" />
          <g fill={accentColor} stroke="none">
            <circle cx="0" cy="-6" r="0.8" />
            <circle cx="5.5" cy="-2" r="0.8" />
            <circle cx="3.5" cy="5" r="0.8" />
            <circle cx="-3.5" cy="5" r="0.8" />
            <circle cx="-5.5" cy="-2" r="0.8" />
          </g>
        </g>

        {/* Secondary pencil-drawn blossom */}
        <g transform="translate(68, 25) scale(0.64)" stroke={petalColor}>
          {[0, 72, 144, 216, 288].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path
                d="M 0 -3 C -6 -8 -7 -16 0 -19 C 7 -16 6 -8 0 -3 Z"
                fill={petalColor}
                fillOpacity="0.06"
                strokeWidth="1.15"
              />
              <path d="M 0 -5 L 0 -14" strokeWidth="0.65" strokeOpacity="0.65" />
            </g>
          ))}
          <circle cx="0" cy="0" r="2.8" stroke={accentColor} strokeWidth="1" fill="none" />
        </g>

        {/* Third tiny blossom & baby buds */}
        <g transform="translate(22, 70) scale(0.56)" stroke={petalColor}>
          {[0, 90, 180, 270].map((deg) => (
            <g key={deg} transform={`rotate(${deg})`}>
              <path
                d="M 0 -3 C -6 -8 -7 -15 0 -18 C 7 -15 6 -8 0 -3 Z"
                fill={petalColor}
                fillOpacity="0.06"
                strokeWidth="1.2"
              />
              <path d="M 0 -5 L 0 -13" strokeWidth="0.7" strokeOpacity="0.65" />
            </g>
          ))}
          <circle cx="0" cy="0" r="2.6" stroke={accentColor} strokeWidth="1" fill="none" />
        </g>

        {/* Fine sprig dots */}
        <g stroke={petalColor} strokeWidth="0.9">
          <path d="M 96 26 Q 104 30 110 28" stroke={accentColor} strokeOpacity="0.7" />
          <circle cx="112" cy="28" r="2" fill="none" />
          <circle cx="101" cy="33" r="1.4" fill="none" />
        </g>
      </g>
    </svg>
  );
};

export const FloralDividerOrnament: React.FC<{
  petalColor?: string;
  leafColor?: string;
  accentColor?: string;
}> = ({
  petalColor = '#F3C7CD',
  leafColor = '#8BA58E',
  accentColor = '#E2C384',
}) => (
  <svg
    viewBox="0 0 240 36"
    aria-hidden="true"
    className="mx-auto h-6 w-48 opacity-90"
  >
    <g fill="none" strokeLinecap="round" strokeLinejoin="round">
      <path d="M 14 18 Q 52 17 88 18" stroke={accentColor} strokeWidth="0.9" strokeOpacity="0.75" />
      <path d="M 152 18 Q 188 17 226 18" stroke={accentColor} strokeWidth="0.9" strokeOpacity="0.75" />

      {/* Left sketched leaves */}
      <path d="M 90 18 C 95 11 104 12 108 18 C 103 23 95 23 90 18 Z" stroke={leafColor} strokeWidth="0.95" />
      <path d="M 92 18 L 105 18" stroke={leafColor} strokeWidth="0.65" strokeOpacity="0.75" />

      {/* Right sketched leaves */}
      <path d="M 150 18 C 145 11 136 12 132 18 C 137 23 145 23 150 18 Z" stroke={leafColor} strokeWidth="0.95" />
      <path d="M 148 18 L 135 18" stroke={leafColor} strokeWidth="0.65" strokeOpacity="0.75" />

      {/* Center pencil flower */}
      <g transform="translate(120, 18)" stroke={petalColor}>
        {[0, 60, 120, 180, 240, 300].map((deg) => (
          <g key={deg} transform={`rotate(${deg})`}>
            <path d="M 0 -2 C -4 -5 -4 -10 0 -12 C 4 -10 4 -5 0 -2 Z" strokeWidth="0.95" />
            <path d="M 0 -3 L 0 -9" strokeWidth="0.55" strokeOpacity="0.65" />
          </g>
        ))}
        <circle cx="0" cy="0" r="2.2" stroke={accentColor} strokeWidth="0.9" />
      </g>
    </g>
  </svg>
);

function drawSketchPetal(
  ctx: CanvasRenderingContext2D,
  length: number,
  width: number,
  petalColor: string
) {
  ctx.strokeStyle = petalColor;
  ctx.lineWidth = 1.15;
  ctx.beginPath();
  ctx.moveTo(0, -3);
  ctx.bezierCurveTo(-width, -length * 0.42, -width * 0.9, -length * 0.88, 0, -length);
  ctx.bezierCurveTo(width * 0.9, -length * 0.88, width, -length * 0.42, 0, -3);
  ctx.stroke();

  // Subtle wash inside petal
  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = petalColor;
  ctx.fill();
  ctx.restore();

  // Delicate pencil shading lines inside petal
  ctx.save();
  ctx.globalAlpha = 0.65;
  ctx.lineWidth = 0.7;
  ctx.beginPath();
  ctx.moveTo(0, -4);
  ctx.lineTo(0, -length * 0.76);
  ctx.moveTo(-width * 0.2, -length * 0.28);
  ctx.lineTo(-width * 0.38, -length * 0.66);
  ctx.moveTo(width * 0.2, -length * 0.28);
  ctx.lineTo(width * 0.38, -length * 0.66);
  ctx.stroke();
  ctx.restore();
}

function drawSketchFlower(
  ctx: CanvasRenderingContext2D,
  fx: number,
  fy: number,
  fScale: number,
  petals: number,
  petalColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.translate(fx, fy);
  ctx.scale(fScale, fScale);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  for (let i = 0; i < petals; i++) {
    ctx.save();
    ctx.rotate((i * Math.PI * 2) / petals);
    drawSketchPetal(ctx, 20, 7.5, petalColor);
    ctx.restore();
  }

  // Center circle & stippled stamen dots
  ctx.strokeStyle = accentColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(0, 0, 3.6, 0, Math.PI * 2);
  ctx.stroke();

  ctx.fillStyle = accentColor;
  ctx.beginPath();
  ctx.arc(0, 0, 1.3, 0, Math.PI * 2);
  ctx.fill();

  for (let i = 0; i < petals; i++) {
    const a = (i * Math.PI * 2) / petals + 0.25;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 6, Math.sin(a) * 6, 0.9, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawSketchLeaf(
  ctx: CanvasRenderingContext2D,
  lx: number,
  ly: number,
  angle: number,
  len: number,
  leafColor: string
) {
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(angle);
  ctx.strokeStyle = leafColor;
  ctx.lineCap = 'round';
  ctx.lineWidth = 1.05;

  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-len * 0.34, -len * 0.45, 0, -len);
  ctx.quadraticCurveTo(len * 0.34, -len * 0.45, 0, 0);
  ctx.stroke();

  ctx.save();
  ctx.globalAlpha = 0.08;
  ctx.fillStyle = leafColor;
  ctx.fill();
  ctx.restore();

  // Midrib and lateral veins
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 0.75;
  ctx.beginPath();
  ctx.moveTo(0, -1);
  ctx.lineTo(0, -len * 0.88);
  ctx.moveTo(0, -len * 0.32);
  ctx.lineTo(-len * 0.16, -len * 0.48);
  ctx.moveTo(0, -len * 0.55);
  ctx.lineTo(len * 0.16, -len * 0.7);
  ctx.stroke();
  ctx.restore();
}

export function drawFloralCornerOnCanvas(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  scaleX: number,
  scaleY: number,
  scaleSize: number,
  petalColor: string,
  leafColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scaleX * scaleSize, scaleY * scaleSize);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  // Pencil botanical stems
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.82;
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(8, 98);
  ctx.quadraticCurveTo(14, 42, 48, 20);
  ctx.quadraticCurveTo(76, 8, 108, 10);
  ctx.stroke();

  ctx.globalAlpha = 0.62;
  ctx.lineWidth = 0.9;
  ctx.beginPath();
  ctx.moveTo(14, 72);
  ctx.quadraticCurveTo(26, 52, 40, 42);
  ctx.moveTo(54, 18);
  ctx.quadraticCurveTo(76, 18, 94, 24);
  ctx.stroke();

  ctx.globalAlpha = 0.92;
  drawSketchLeaf(ctx, 16, 68, -0.35, 24, leafColor);
  drawSketchLeaf(ctx, 44, 22, 1.05, 23, leafColor);
  drawSketchLeaf(ctx, 78, 12, 1.32, 20, leafColor);
  drawSketchLeaf(ctx, 14, 92, -0.95, 19, leafColor);

  drawSketchFlower(ctx, 27, 27, 1.0, 5, petalColor, accentColor);
  drawSketchFlower(ctx, 62, 22, 0.64, 5, petalColor, accentColor);
  drawSketchFlower(ctx, 20, 62, 0.56, 4, petalColor, accentColor);

  // Tiny sprig bud
  ctx.strokeStyle = petalColor;
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(98, 25, 2.3, 0, Math.PI * 2);
  ctx.stroke();

  ctx.restore();
}

export function drawFloralDividerOnCanvas(
  ctx: CanvasRenderingContext2D,
  centerX: number,
  centerY: number,
  petalColor: string,
  leafColor: string,
  accentColor: string
) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.strokeStyle = accentColor;
  ctx.globalAlpha = 0.72;
  ctx.lineWidth = 1.1;
  ctx.beginPath();
  ctx.moveTo(centerX - 135, centerY);
  ctx.lineTo(centerX - 36, centerY);
  ctx.moveTo(centerX + 36, centerY);
  ctx.lineTo(centerX + 135, centerY);
  ctx.stroke();

  ctx.globalAlpha = 0.92;
  drawSketchLeaf(ctx, centerX - 14, centerY, -Math.PI / 2, 18, leafColor);
  drawSketchLeaf(ctx, centerX + 14, centerY, Math.PI / 2, 18, leafColor);
  drawSketchFlower(ctx, centerX, centerY, 0.62, 6, petalColor, accentColor);

  ctx.restore();
}
