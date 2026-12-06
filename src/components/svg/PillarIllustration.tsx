import React, { useState } from 'react';
import { ZoomIn } from 'lucide-react';
import { LifeAspectInfographicCard } from '../../types/game';

interface PillarIllustrationProps {
  card: LifeAspectInfographicCard;
  onZoom?: (photo: { src: string; title: string }) => void;
}

export const PillarIllustration: React.FC<PillarIllustrationProps> = ({ card, onZoom }) => {
  const [imgError, setImgError] = useState(false);

  if (card.imageSrc && !imgError) {
    return (
      <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden border border-amber-200/35 bg-[#24170c] group">
        <img
          src={card.imageSrc}
          alt={card.imageAlt || card.label}
          referrerPolicy="no-referrer"
          onError={() => setImgError(true)}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
        />
        {onZoom && (
          <button
            type="button"
            onClick={() => onZoom({ src: card.imageSrc!, title: `${card.label} · ${card.highlight}` })}
            className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-amber-100 opacity-90 hover:opacity-100 cursor-pointer transition-opacity"
            aria-label={`Perbesar gambar ${card.label}`}
          >
            <ZoomIn className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
    );
  }

  if (card.illustrationId === 'sosial_brahmana') {
    return (
      <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden border border-amber-200/35 bg-gradient-to-b from-[#78350f] via-[#5c3d24] to-[#2b1d12] flex items-center justify-center">
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="brahmanaHalo" cx="50%" cy="40%" r="55%">
              <stop offset="0%" stopColor="#fde68a" stopOpacity="0.45" />
              <stop offset="100%" stopColor="#2b1d12" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="240" fill="url(#brahmanaHalo)" />
          {/* Pendopo pillars */}
          <rect x="26" y="34" width="14" height="176" fill="#451a03" rx="3" />
          <rect x="280" y="34" width="14" height="176" fill="#451a03" rx="3" />
          <path d="M12 40 L160 12 L308 40 Z" fill="#92400e" stroke="#fbbf24" strokeWidth="2" />
          {/* Palm leaf lontar scrolls */}
          <g transform="translate(184, 140)">
            <rect x="0" y="0" width="92" height="18" rx="4" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
            <rect x="6" y="22" width="84" height="16" rx="4" fill="#fde68a" stroke="#92400e" strokeWidth="1.5" />
            <line x1="12" y1="9" x2="78" y2="9" stroke="#78350f" strokeWidth="1.5" strokeDasharray="6 4" />
            <circle cx="20" cy="30" r="2.5" fill="#78350f" />
            <circle cx="72" cy="30" r="2.5" fill="#78350f" />
          </g>
          {/* Stone floor */}
          <rect x="0" y="206" width="320" height="34" fill="#3d2817" />
        </svg>
        <img
          src="/assets/thesis/characters/pertapa_lohgawe.png"
          alt={card.imageAlt || card.label}
          referrerPolicy="no-referrer"
          className="absolute bottom-1 left-4 h-[84%] w-auto object-contain drop-shadow-[0_6px_14px_rgba(0,0,0,0.65)]"
        />
      </div>
    );
  }

  if (card.illustrationId === 'sosial_gotong_royong') {
    return (
      <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden border border-amber-200/35 bg-[#1e3a2f]">
        <svg viewBox="0 0 320 240" className="w-full h-full" role="img" aria-label={card.imageAlt || card.label}>
          <defs>
            <linearGradient id="skyWarm" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#fde68a" />
              <stop offset="65%" stopColor="#fcd34d" />
              <stop offset="100%" stopColor="#a7f3d0" />
            </linearGradient>
          </defs>
          <rect width="320" height="150" fill="url(#skyWarm)" />
          <circle cx="255" cy="46" r="22" fill="#f59e0b" opacity="0.85" />
          {/* Distant mountains & candi silhouette */}
          <path d="M0 128 Q70 76 150 122 T320 112 L320 155 L0 155 Z" fill="#065f46" opacity="0.6" />
          <path d="M210 122 L222 86 L232 86 L235 68 L245 68 L248 86 L258 86 L270 122 Z" fill="#57534e" />
          {/* Green terraced fields */}
          <rect x="0" y="135" width="320" height="105" fill="#15803d" />
          <path d="M0 175 Q160 156 320 182 L320 240 L0 240 Z" fill="#0e7490" opacity="0.75" />
          <path d="M0 198 Q160 180 320 205 L320 240 L0 240 Z" fill="#78350f" />
          {/* Three villagers working in harmony */}
          {[76, 152, 224].map((cx, i) => (
            <g key={cx} transform={`translate(${cx}, ${148 + (i % 2) * 8})`}>
              <circle cx="0" cy="-14" r="9" fill="#fed7aa" />
              <path d="M-12 -18 L12 -18 L0 -28 Z" fill="#d97706" />
              <rect x="-8" y="-4" width="16" height="24" rx="4" fill={i === 1 ? '#b45309' : '#047857'} />
              <line x1="-8" y1="2" x2="-18" y2="14" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
              <line x1="8" y1="2" x2="18" y2="14" stroke="#fed7aa" strokeWidth="4" strokeLinecap="round" />
            </g>
          ))}
          {/* Carved stone block on bottom right */}
          <rect x="248" y="182" width="46" height="32" rx="3" fill="#78716c" stroke="#44403c" strokeWidth="2" />
          <rect x="256" y="190" width="30" height="16" fill="none" stroke="#d6d3d1" strokeWidth="1.5" />
        </svg>
      </div>
    );
  }

  if (card.illustrationId === 'politik_diplomasi') {
    return (
      <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden border border-amber-200/35 bg-gradient-to-br from-[#7c2d12] via-[#4a2f1a] to-[#1c1917] flex items-center justify-center">
        <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
          <defs>
            <radialGradient id="goldShieldGlow" cx="65%" cy="48%" r="50%">
              <stop offset="0%" stopColor="#fbbf24" stopOpacity="0.42" />
              <stop offset="100%" stopColor="#1c1917" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="320" height="240" fill="url(#goldShieldGlow)" />
          {/* Nusantara golden shield */}
          <g transform="translate(180, 42)">
            <path
              d="M55 4 L106 24 L98 92 C92 128 55 154 55 154 C55 154 18 128 12 92 L4 24 Z"
              fill="#b45309"
              stroke="#fde68a"
              strokeWidth="4"
            />
            <circle cx="55" cy="70" r="24" fill="#78350f" stroke="#fbbf24" strokeWidth="2.5" />
            <polygon points="55,50 61,64 76,64 64,73 68,88 55,79 42,88 46,73 34,64 49,64" fill="#fde68a" />
          </g>
          {/* Royal scroll seal */}
          <rect x="172" y="196" width="124" height="16" rx="8" fill="#fef3c7" stroke="#92400e" strokeWidth="2" />
        </svg>
        <img
          src="/assets/thesis/characters/kertanegara.png"
          alt={card.imageAlt || card.label}
          referrerPolicy="no-referrer"
          className="absolute bottom-0 left-3 h-[88%] w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.75)]"
        />
      </div>
    );
  }

  // politik_estafet
  return (
    <div className="relative w-full aspect-[4/3] rounded-lg overflow-hidden border border-amber-200/35 bg-gradient-to-t from-[#2b1d12] via-[#78350f] to-[#d97706] flex items-center justify-center">
      <svg viewBox="0 0 320 240" className="w-full h-full" aria-hidden="true">
        {/* Surya Majapahit golden rays */}
        <g transform="translate(216, 112)">
          <circle cx="0" cy="0" r="64" fill="#fef3c7" opacity="0.2" />
          <circle cx="0" cy="0" r="38" fill="#fbbf24" opacity="0.38" />
          {Array.from({ length: 12 }).map((_, idx) => (
            <polygon
              key={idx}
              points="0,-78 6,-44 -6,-44"
              fill="#fde68a"
              opacity="0.7"
              transform={`rotate(${idx * 30})`}
            />
          ))}
        </g>
        {/* Temple skyline */}
        <path d="M168 240 L184 174 L198 174 L204 148 L228 148 L234 174 L248 174 L264 240 Z" fill="#451a03" opacity="0.75" />
      </svg>
      <img
        src="/assets/thesis/characters/raden_wijaya.png"
        alt={card.imageAlt || card.label}
        referrerPolicy="no-referrer"
        className="absolute bottom-0 left-3 h-[88%] w-auto object-contain drop-shadow-[0_8px_16px_rgba(0,0,0,0.75)]"
      />
    </div>
  );
};
