import { useState } from 'react';
import { Product } from '../types';

interface ProductVisualProps {
  name: string;
  image?: string;
  imageFit?: 'cover' | 'contain';
  isAttarTemplate?: boolean;
  attarLabel?: string;
  bottleTone?: Product['bottleTone'];
  silhouette?: Product['silhouette'];
  volumeHint?: string;
  className?: string;
}

const TONE_PALETTES: Record<
  NonNullable<Product['bottleTone']>,
  { bg: string; liquid: string; liquidDeep: string; labelBg: string; cap: string; accent: string }
> = {
  amber: { bg: 'from-[#f4eee3] to-[#eae0cf]', liquid: '#c98a2b', liquidDeep: '#8f5814', labelBg: '#faf7f1', cap: '#2a2621', accent: '#967018' },
  crimson: { bg: 'from-[#f4ecea] to-[#e9dad6]', liquid: '#8c2432', liquidDeep: '#56111b', labelBg: '#faf6f5', cap: '#251e1f', accent: '#9a6b25' },
  obsidian: { bg: 'from-[#eceae6] to-[#dedad3]', liquid: '#2d2c29', liquidDeep: '#141413', labelBg: '#f6f3ee', cap: '#181817', accent: '#a9842c' },
  slate: { bg: 'from-[#eff0f1] to-[#e2e4e6]', liquid: '#52616e', liquidDeep: '#2e3841', labelBg: '#f8f8f7', cap: '#22262a', accent: '#8a6c27' },
  rose: { bg: 'from-[#f6efef] to-[#ece0de]', liquid: '#c98e8c', liquidDeep: '#9d605e', labelBg: '#fbf8f7', cap: '#b08b46', accent: '#8f6922' },
  ivory: { bg: 'from-[#f5f3ee] to-[#eae6dc]', liquid: '#d9c89f', liquidDeep: '#b8a06e', labelBg: '#fdfcf9', cap: '#b08b46', accent: '#8f6922' },
  emerald: { bg: 'from-[#edf1ee] to-[#dfe6e0]', liquid: '#355c47', liquidDeep: '#1e392b', labelBg: '#f7f8f6', cap: '#9e7a2b', accent: '#967018' },
  gold: { bg: 'from-[#f5efe2] to-[#eadfc8]', liquid: '#c59d3b', liquidDeep: '#8c6918', labelBg: '#fbf8f1', cap: '#1f1d19', accent: '#8c6918' },
  coffee: { bg: 'from-[#f1ece6] to-[#e4dcd3]', liquid: '#6b4226', liquidDeep: '#3d2211', labelBg: '#f9f6f2', cap: '#221914', accent: '#9c7524' },
  wood: { bg: 'from-[#f2ede5] to-[#e5ddd0]', liquid: '#7d5333', liquidDeep: '#4c301c', labelBg: '#faf7f2', cap: '#241c17', accent: '#967018' },
};

function getInitials(name: string): string {
  const cleaned = name
    .replace(/perfume|attar|signature|premium|comfort|cap|—|-|\(women\)/gi, '')
    .trim();
  const words = cleaned.split(/\s+/).filter(Boolean);
  if (words.length >= 2) return `${words[0][0]}${words[1][0]}`.toUpperCase();
  if (words.length === 1) return words[0].slice(0, 2).toUpperCase();
  return 'SC';
}

function getShortBottleLabel(name: string): string {
  return name
    .replace(/perfume|attar|\(women\)|—\s*signature/gi, '')
    .trim()
    .toUpperCase()
    .slice(0, 14);
}

export function ProductVisual({
  name,
  image,
  imageFit = 'cover',
  isAttarTemplate = false,
  attarLabel,
  bottleTone = 'amber',
  silhouette = 'spray',
  volumeHint,
  className = '',
}: ProductVisualProps) {
  const [imgFailed, setImgFailed] = useState(false);

  if (image && !imgFailed) {
    if (isAttarTemplate) {
      const displayLabel = attarLabel || name.replace(/\s*attar\s*/i, '').trim();
      return (
        <div className={`relative h-full w-full overflow-hidden bg-[#efe0c2] ${className}`}>
          <img
            src={image}
            alt={name}
            referrerPolicy="no-referrer"
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />
          {/* Custom embossed gold-bordered label directly centered on the attar glass bottle */}
          <div className="pointer-events-none absolute inset-x-0 top-[54%] flex -translate-y-1/2 justify-center">
            <div className="w-[38%] min-w-[66px] max-w-[138px] border border-[#b48927]/80 bg-[#141413]/92 px-1.5 py-2 text-center shadow-[0_3px_10px_rgba(0,0,0,0.35)] backdrop-blur-[1px] sm:py-2.5">
              <div className="text-[6px] font-semibold tracking-[0.2em] text-[#d4af37] uppercase sm:text-[7px]">
                Suddais
              </div>
              <div className="mx-auto my-0.5 h-[0.5px] w-7 bg-[#d4af37]/60" aria-hidden="true" />
              <div className="font-display text-[11px] font-semibold leading-[1.05] text-[#faf6ec] sm:text-[13px]">
                {displayLabel}
              </div>
              <div className="mt-0.5 text-[5.5px] font-medium tracking-[0.14em] text-[#dfd5bd] uppercase sm:text-[6.5px]">
                {volumeHint && volumeHint !== 'Combo Bundle' ? `${volumeHint} · Attar` : 'Pure Attar'}
              </div>
            </div>
          </div>
        </div>
      );
    }

    return (
      <div
        className={`relative h-full w-full overflow-hidden ${
          imageFit === 'contain' ? 'bg-[#f6f3ec]' : 'bg-[var(--color-stone-bg)]'
        } ${className}`}
      >
        <img
          src={image}
          alt={name}
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className={`h-full w-full transition-transform duration-500 ease-out group-hover:scale-[1.03] ${
            imageFit === 'contain' ? 'object-contain' : 'object-cover object-center'
          }`}
        />
      </div>
    );
  }

  const palette = TONE_PALETTES[bottleTone];
  const initials = getInitials(name);
  const shortLabel = getShortBottleLabel(name);
  const subtitle =
    volumeHint || (silhouette === 'attar' ? 'PURE OIL' : silhouette === 'testers' ? '5 × 5 ML' : 'EAU DE PARFUM');

  return (
    <div
      className={`relative flex h-full w-full items-center justify-center bg-gradient-to-b ${palette.bg} select-none ${className}`}
      aria-label={name}
    >
      <svg
        viewBox="0 0 220 180"
        className="h-[82%] w-[82%] transition-transform duration-500 ease-out group-hover:-translate-y-0.5"
        role="img"
        aria-hidden="true"
      >
        <defs>
          <linearGradient id={`liq-${initials}-${silhouette}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor={palette.liquid} stopOpacity="0.92" />
            <stop offset="100%" stopColor={palette.liquidDeep} stopOpacity="0.96" />
          </linearGradient>
          <linearGradient id={`cap-${initials}`} x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor={palette.cap} />
            <stop offset="45%" stopColor={palette.accent} stopOpacity="0.65" />
            <stop offset="100%" stopColor={palette.cap} />
          </linearGradient>
        </defs>

        <ellipse cx="110" cy="158" rx="44" ry="6" fill="#000000" opacity="0.09" />

        <g>
          <rect x="92" y="26" width="36" height="24" rx="2" fill={`url(#cap-${initials})`} />
          <rect x="99" y="50" width="22" height="7" fill={palette.accent} opacity="0.85" />
          <rect
            x="66"
            y="57"
            width="88"
            height="97"
            rx="6"
            fill="#ffffff"
            fillOpacity="0.76"
            stroke={palette.accent}
            strokeOpacity="0.3"
            strokeWidth="1.2"
          />
          <rect
            x="72"
            y="69"
            width="76"
            height="77"
            rx="3"
            fill={`url(#liq-${initials}-${silhouette})`}
          />
          <rect x="76" y="72" width="6" height="70" rx="2" fill="#ffffff" opacity="0.24" />
          <rect x="139" y="72" width="3" height="70" rx="1.5" fill="#ffffff" opacity="0.14" />
          <rect
            x="81"
            y="84"
            width="58"
            height="46"
            rx="1.5"
            fill={palette.labelBg}
            stroke={palette.accent}
            strokeWidth="0.75"
            strokeOpacity="0.55"
          />
          <text
            x="110"
            y="98"
            textAnchor="middle"
            fill={palette.accent}
            fontSize="4.6"
            fontWeight="700"
            letterSpacing="1.4"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            SUDDAIS
          </text>
          <text
            x="110"
            y="112"
            textAnchor="middle"
            fill="#1f1e1c"
            fontSize="7"
            fontWeight="700"
            letterSpacing="0.5"
            fontFamily="Cormorant Garamond, Georgia, serif"
          >
            {shortLabel}
          </text>
          <line x1="94" y1="117" x2="126" y2="117" stroke={palette.accent} strokeWidth="0.55" opacity="0.7" />
          <text
            x="110"
            y="125"
            textAnchor="middle"
            fill="#5d5952"
            fontSize="4.6"
            fontWeight="600"
            letterSpacing="0.9"
            fontFamily="Plus Jakarta Sans, sans-serif"
          >
            {subtitle}
          </text>
        </g>
      </svg>
    </div>
  );
}
