import React from 'react';
import { BadgeIconType, HeroBadge } from '../../types/game';

interface HeroBadgeEmblemProps {
  badge: HeroBadge;
  unlocked: boolean;
  className?: string;
}

const THEME_PALETTES: Record<
  HeroBadge['colorTheme'],
  { shield: string; shieldDark: string; rim: string; ribbon: string; glow: string }
> = {
  amber: {
    shield: '#f59e0b',
    shieldDark: '#b45309',
    rim: '#fef08a',
    ribbon: '#78350f',
    glow: '#fde047',
  },
  emerald: {
    shield: '#10b981',
    shieldDark: '#047857',
    rim: '#a7f3d0',
    ribbon: '#064e3b',
    glow: '#6ee7b7',
  },
  sky: {
    shield: '#0ea5e9',
    shieldDark: '#0369a1',
    rim: '#bae6fd',
    ribbon: '#0c4a6e',
    glow: '#7dd3fc',
  },
  crimson: {
    shield: '#ef4444',
    shieldDark: '#991b1b',
    rim: '#fecaca',
    ribbon: '#7f1d1d',
    glow: '#fca5a5',
  },
  purple: {
    shield: '#8b5cf6',
    shieldDark: '#5b21b6',
    rim: '#ddd6fe',
    ribbon: '#4c1d95',
    glow: '#c4b5fd',
  },
  gold: {
    shield: '#facc15',
    shieldDark: '#a16207',
    rim: '#fef9c3',
    ribbon: '#991b1b',
    glow: '#fef08a',
  },
};

function renderBadgeGlyph(iconType: BadgeIconType, unlocked: boolean) {
  const stroke = unlocked ? '#2b1d12' : '#475569';
  const fillLight = unlocked ? '#fef9c3' : '#cbd5e1';
  const fillGold = unlocked ? '#fbbf24' : '#94a3b8';

  switch (iconType) {
    case 'sword':
      return (
        <g>
          <path d="M40 18 L44 26 L44 48 L36 48 L36 26 Z" fill={fillLight} stroke={stroke} strokeWidth="2" />
          <rect x="30" y="47" width="20" height="4.5" rx="2" fill={fillGold} stroke={stroke} strokeWidth="1.6" />
          <rect x="37" y="51.5" width="6" height="8" rx="1.5" fill="#78350f" stroke={stroke} strokeWidth="1.4" />
        </g>
      );
    case 'hammer':
      return (
        <g>
          <line x1="27" y1="56" x2="46" y2="32" stroke="#78350f" strokeWidth="5" strokeLinecap="round" />
          <rect
            x="33"
            y="20"
            width="22"
            height="12"
            rx="3"
            transform="rotate(-38 44 26)"
            fill={fillLight}
            stroke={stroke}
            strokeWidth="2"
          />
        </g>
      );
    case 'scroll':
      return (
        <g>
          <rect x="26" y="23" width="28" height="32" rx="3" fill={fillLight} stroke={stroke} strokeWidth="2" />
          <rect x="23" y="21" width="34" height="5.5" rx="2.5" fill={fillGold} stroke={stroke} strokeWidth="1.6" />
          <rect x="23" y="51" width="34" height="5.5" rx="2.5" fill={fillGold} stroke={stroke} strokeWidth="1.6" />
          <line x1="31" y1="33" x2="49" y2="33" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <line x1="31" y1="40" x2="49" y2="40" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
          <line x1="31" y1="46" x2="44" y2="46" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </g>
      );
    case 'crown':
      return (
        <g>
          <polygon
            points="22,50 20,28 31,37 40,21 49,37 60,28 58,50"
            fill={fillGold}
            stroke={stroke}
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <rect x="21" y="50" width="38" height="6.5" rx="2" fill={fillLight} stroke={stroke} strokeWidth="1.8" />
          <circle cx="40" cy="40" r="3.5" fill={unlocked ? '#dc2626' : '#64748b'} />
        </g>
      );
    case 'puzzle':
      return (
        <g>
          <path
            d="M25 25 H38 C38 20 44 20 44 25 H55 V37 C60 37 60 44 55 44 V55 H25 V44 C30 44 30 37 25 37 Z"
            fill={fillLight}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="39" r="5" fill={fillGold} stroke={stroke} strokeWidth="1.4" />
        </g>
      );
    case 'tree':
      return (
        <g>
          <circle cx="40" cy="24" r="6" fill={fillGold} stroke={stroke} strokeWidth="2" />
          <line x1="40" y1="30" x2="40" y2="38" stroke={stroke} strokeWidth="2.4" />
          <line x1="27" y1="38" x2="53" y2="38" stroke={stroke} strokeWidth="2.4" />
          <line x1="27" y1="38" x2="27" y2="46" stroke={stroke} strokeWidth="2.4" />
          <line x1="53" y1="38" x2="53" y2="46" stroke={stroke} strokeWidth="2.4" />
          <circle cx="27" cy="51" r="5.5" fill={fillLight} stroke={stroke} strokeWidth="2" />
          <circle cx="53" cy="51" r="5.5" fill={fillLight} stroke={stroke} strokeWidth="2" />
        </g>
      );
    case 'coin':
      return (
        <g>
          <circle cx="35" cy="41" r="12" fill={fillGold} stroke={stroke} strokeWidth="2" />
          <circle cx="46" cy="34" r="12" fill={fillLight} stroke={stroke} strokeWidth="2" />
          <rect x="42.5" y="30.5" width="7" height="7" fill="none" stroke={stroke} strokeWidth="1.8" />
        </g>
      );
    case 'book':
      return (
        <g>
          <path
            d="M21 26 Q31 22 40 27 Q49 22 59 26 V52 Q49 48 40 53 Q31 48 21 52 Z"
            fill={fillLight}
            stroke={stroke}
            strokeWidth="2"
          />
          <line x1="40" y1="27" x2="40" y2="53" stroke={stroke} strokeWidth="2" />
          <line x1="26" y1="33" x2="36" y2="33" stroke={stroke} strokeWidth="1.6" />
          <line x1="26" y1="40" x2="36" y2="40" stroke={stroke} strokeWidth="1.6" />
          <line x1="44" y1="33" x2="54" y2="33" stroke={stroke} strokeWidth="1.6" />
          <line x1="44" y1="40" x2="54" y2="40" stroke={stroke} strokeWidth="1.6" />
        </g>
      );
    case 'nusantara':
      return (
        <g>
          <polygon
            points="40,15 46,29 61,29 49,38 54,53 40,44 26,53 31,38 19,29 34,29"
            fill={fillLight}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="40" cy="36" r="6" fill={unlocked ? '#dc2626' : '#64748b'} stroke={stroke} strokeWidth="1.6" />
        </g>
      );
    case 'shield':
    default:
      return (
        <g>
          <path
            d="M26 24 H54 V39 C54 48 40 56 40 56 C40 56 26 48 26 39 Z"
            fill={fillLight}
            stroke={stroke}
            strokeWidth="2"
          />
          <polygon points="40,29 43,36 50,36 44,41 46,48 40,44 34,48 36,41 30,36 37,36" fill={fillGold} />
        </g>
      );
  }
}

export const HeroBadgeEmblem: React.FC<HeroBadgeEmblemProps> = ({
  badge,
  unlocked,
  className = 'w-20 h-20',
}) => {
  const palette = THEME_PALETTES[badge.colorTheme];

  return (
    <svg viewBox="0 0 80 86" className={className} aria-hidden="true">
      {/* Subtle aura when unlocked */}
      {unlocked && <circle cx="40" cy="39" r="35" fill={palette.glow} opacity="0.28" />}

      {/* Ribbon tails */}
      <polygon
        points="22,56 16,80 28,74 34,82 36,58"
        fill={unlocked ? palette.ribbon : '#475569'}
        stroke="#2b1d12"
        strokeWidth="1.6"
      />
      <polygon
        points="58,56 64,80 52,74 46,82 44,58"
        fill={unlocked ? palette.ribbon : '#475569'}
        stroke="#2b1d12"
        strokeWidth="1.6"
      />

      {/* Heraldic Shield Frame */}
      <path
        d="M12 16 Q40 6 68 16 V42 C68 58 40 70 40 70 C40 70 12 58 12 42 Z"
        fill={unlocked ? palette.shield : '#94a3b8'}
        stroke="#2b1d12"
        strokeWidth="2.8"
        strokeLinejoin="round"
      />
      <path
        d="M16 19 Q40 11 64 19 V41 C64 54 40 64 40 64 C40 64 16 54 16 41 Z"
        fill={unlocked ? palette.shieldDark : '#64748b'}
        stroke={unlocked ? palette.rim : '#cbd5e1'}
        strokeWidth="1.8"
      />

      {/* Central Symbol */}
      {renderBadgeGlyph(badge.iconType, unlocked)}

      {/* Lock overlay if locked */}
      {!unlocked && (
        <g transform="translate(53, 52)">
          <circle cx="9" cy="9" r="10" fill="#1e293b" stroke="#f8fafc" strokeWidth="1.6" />
          <path d="M6 8 V6 A3 3 0 0 1 12 6 V8" fill="none" stroke="#f8fafc" strokeWidth="1.6" />
          <rect x="4.5" y="8" width="9" height="6.5" rx="1.5" fill="#fbbf24" />
        </g>
      )}
    </svg>
  );
};
