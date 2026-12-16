import React from 'react';

interface WeddingCoverArtProps {
  coverPhotoUrl: string | null;
  coupleNames: string;
}

export const WeddingCoverArt: React.FC<WeddingCoverArtProps> = ({
  coverPhotoUrl,
  coupleNames,
}) => {
  if (coverPhotoUrl) {
    return (
      <img
        src={coverPhotoUrl}
        alt={`Foto pernikahan ${coupleNames}`}
        referrerPolicy="no-referrer"
        className="absolute inset-0 h-full w-full object-cover"
      />
    );
  }

  return (
    <div
      aria-hidden="true"
      className="absolute inset-0 overflow-hidden bg-[#17120F]"
    >
      {/* Warm architectural ballroom glow */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 85% 65% at 50% 28%, rgba(214, 175, 112, 0.36) 0%, rgba(120, 74, 42, 0.22) 44%, rgba(20, 15, 12, 0.96) 100%)',
        }}
      />

      {/* Chandelier light bokeh & architectural arch illustration */}
      <svg
        viewBox="0 0 1200 1600"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 h-full w-full opacity-90"
      >
        <defs>
          <radialGradient id="chandelierGlow" cx="50%" cy="22%" r="48%">
            <stop offset="0%" stopColor="#FFE8B8" stopOpacity="0.85" />
            <stop offset="35%" stopColor="#D7A75E" stopOpacity="0.32" />
            <stop offset="100%" stopColor="#17120F" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="coupleSilhouette" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" stopColor="#261D18" />
            <stop offset="100%" stopColor="#0E0A08" />
          </linearGradient>
          <linearGradient id="gownSheen" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#F5EAD8" stopOpacity="0.92" />
            <stop offset="55%" stopColor="#D8C3A4" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#7C644B" stopOpacity="0.85" />
          </linearGradient>
        </defs>

        <rect width="1200" height="1600" fill="url(#chandelierGlow)" />

        {/* Architectural ballroom arch */}
        <path
          d="M 180 1600 L 180 620 C 180 300 420 140 600 140 C 780 140 1020 300 1020 620 L 1020 1600"
          fill="none"
          stroke="#DFBE84"
          strokeOpacity="0.22"
          strokeWidth="3"
        />
        <path
          d="M 230 1600 L 230 640 C 230 350 445 200 600 200 C 755 200 970 350 970 640 L 970 1600"
          fill="none"
          stroke="#DFBE84"
          strokeOpacity="0.14"
          strokeWidth="1.5"
        />

        {/* Crystal chandelier tiers */}
        <g opacity="0.62" stroke="#F7DFAC" fill="none">
          <line x1="600" y1="0" x2="600" y2="130" strokeWidth="2" />
          <ellipse cx="600" cy="155" rx="190" ry="34" strokeWidth="1.4" />
          <ellipse cx="600" cy="215" rx="140" ry="26" strokeWidth="1.4" />
          <ellipse cx="600" cy="270" rx="88" ry="18" strokeWidth="1.2" />
          <ellipse cx="320" cy="110" rx="110" ry="22" strokeWidth="1" strokeOpacity="0.65" />
          <ellipse cx="880" cy="110" rx="110" ry="22" strokeWidth="1" strokeOpacity="0.65" />
        </g>

        {/* Warm bokeh particles */}
        <g fill="#FFE7B3">
          <circle cx="290" cy="390" r="5" opacity="0.45" />
          <circle cx="340" cy="460" r="8" opacity="0.22" />
          <circle cx="890" cy="360" r="6" opacity="0.42" />
          <circle cx="835" cy="495" r="10" opacity="0.2" />
          <circle cx="465" cy="330" r="4" opacity="0.55" />
          <circle cx="725" cy="340" r="4" opacity="0.52" />
          <circle cx="260" cy="720" r="7" opacity="0.18" />
          <circle cx="940" cy="690" r="7" opacity="0.18" />
        </g>

        {/* Romantic Wedding Couple Portrait Composition */}
        {/* Groom (left) */}
        <g transform="translate(0, 120)">
          <ellipse cx="505" cy="610" rx="46" ry="54" fill="url(#coupleSilhouette)" />
          <path
            d="M 420 1480 L 430 740 C 430 685 462 666 505 666 C 548 666 582 688 588 745 L 598 1480 Z"
            fill="url(#coupleSilhouette)"
          />
          {/* White shirt & lapel accent */}
          <path
            d="M 488 670 L 505 765 L 522 670 Z"
            fill="#F4EDE2"
            opacity="0.72"
          />
        </g>

        {/* Bride (right, leaning gently beside groom) */}
        <g transform="translate(0, 130)">
          {/* Soft veil */}
          <path
            d="M 665 560 C 755 590 815 740 825 1080 C 770 1095 725 1070 695 1020 Z"
            fill="#F5EAD8"
            opacity="0.18"
          />
          <ellipse cx="662" cy="630" rx="42" ry="50" fill="#2A1F19" />
          <path
            d="M 596 710 C 625 680 688 680 715 715 L 775 1470 L 560 1470 Z"
            fill="url(#gownSheen)"
          />
          {/* Floral bouquet highlight */}
          <ellipse cx="615" cy="875" rx="44" ry="30" fill="#F2E2CE" opacity="0.88" />
          <circle cx="602" cy="870" r="10" fill="#D59A93" opacity="0.8" />
          <circle cx="628" cy="882" r="9" fill="#E3B7A8" opacity="0.82" />
          <circle cx="616" cy="862" r="8" fill="#FAF2E8" opacity="0.92" />
        </g>
      </svg>
    </div>
  );
};
