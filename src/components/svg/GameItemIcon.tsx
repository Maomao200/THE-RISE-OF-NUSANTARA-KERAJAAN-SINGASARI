import React from 'react';
import { ItemId } from '../../types/game';

interface GameItemIconProps {
  id: ItemId;
  className?: string;
}

export const GameItemIcon: React.FC<GameItemIconProps> = ({ id, className = 'w-12 h-12' }) => {
  switch (id) {
    case 'tas_ransel':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M24 14 C24 8, 40 8, 40 14" fill="none" stroke="#3f6212" strokeWidth="4" strokeLinecap="round" />
          <rect x="14" y="16" width="36" height="40" rx="10" fill="#4d7c0f" stroke="#294309" strokeWidth="2.5" />
          <path d="M14 26 Q32 34 50 26 L50 18 Q32 22 14 18 Z" fill="#65a30d" stroke="#294309" strokeWidth="2" />
          <rect x="20" y="34" width="24" height="16" rx="4" fill="#3f6212" stroke="#294309" strokeWidth="2" />
          <rect x="27" y="27" width="10" height="8" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
        </svg>
      );
    case 'bulu_angin':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 50 C20 34, 34 18, 52 10 C48 26, 38 40, 20 46 Z" fill="#38bdf8" stroke="#0369a1" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M10 54 L46 16" stroke="#e0f2fe" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M31 25 L26 20 M38 20 L33 15 M25 34 L20 29" stroke="#e0f2fe" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'kitab_pararaton':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 14 L38 10 L52 18 L52 48 L28 54 L14 44 Z" fill="#9a3412" stroke="#431407" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M14 42 L28 52 L52 46 L52 40 L28 46 L14 36 Z" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
          <path d="M22 18 L38 15 L44 19 L28 22 Z" fill="#fef3c7" opacity="0.9" />
          <path d="M40 46 L40 56 L44 53 L48 56 L48 45 Z" fill="#dc2626" />
        </svg>
      );
    case 'cincin_permata':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="36" rx="18" ry="16" fill="none" stroke="#ea580c" strokeWidth="7" />
          <ellipse cx="32" cy="36" rx="18" ry="16" fill="none" stroke="#fdba74" strokeWidth="2" />
          <polygon points="32,10 42,18 38,27 26,27 22,18" fill="#c026d3" stroke="#701a75" strokeWidth="2" />
          <polygon points="32,12 38,18 32,23 26,18" fill="#f0abfc" opacity="0.85" />
        </svg>
      );
    case 'daun_semanggi':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M32 34 C32 45, 36 52, 42 56" fill="none" stroke="#15803d" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="22" r="9" fill="#4ade80" stroke="#166534" strokeWidth="2" />
          <circle cx="40" cy="22" r="9" fill="#22c55e" stroke="#166534" strokeWidth="2" />
          <circle cx="23" cy="36" r="9" fill="#22c55e" stroke="#166534" strokeWidth="2" />
          <circle cx="41" cy="36" r="9" fill="#16a34a" stroke="#166534" strokeWidth="2" />
          <circle cx="32" cy="29" r="3" fill="#bbf7d0" />
        </svg>
      );
    case 'bola_duri':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="32,4 36,15 28,15" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="32,60 36,49 28,49" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="4,32 15,28 15,36" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="60,32 49,28 49,36" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="12,12 22,17 17,22" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="52,12 47,22 42,17" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="12,52 17,42 22,47" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <polygon points="52,52 42,47 47,42" fill="#475569" stroke="#1e293b" strokeWidth="1.5" />
          <circle cx="32" cy="32" r="18" fill="#64748b" stroke="#1e293b" strokeWidth="2.5" />
          <circle cx="27" cy="27" r="4" fill="#94a3b8" />
          <circle cx="35" cy="36" r="3" fill="#334155" />
        </svg>
      );
    case 'sabuk_prajurit':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M8 26 C18 34, 46 34, 56 26 L56 39 C46 47, 18 47, 8 39 Z" fill="#7c2d12" stroke="#431407" strokeWidth="2.5" />
          <rect x="24" y="28" width="16" height="16" rx="3" fill="#94a3b8" stroke="#334155" strokeWidth="2.5" />
          <rect x="28" y="32" width="8" height="8" rx="1" fill="#431407" />
          <line x1="25" y1="36" x2="34" y2="36" stroke="#e2e8f0" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'koin_kuno':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <circle cx="32" cy="32" r="22" fill="#d97706" stroke="#78350f" strokeWidth="2.5" />
          <circle cx="32" cy="32" r="17" fill="#f59e0b" stroke="#92400e" strokeWidth="2" />
          <rect x="27" y="27" width="10" height="10" rx="1.5" fill="#78350f" />
          <circle cx="32" cy="18" r="2" fill="#fef3c7" />
          <circle cx="32" cy="46" r="2" fill="#fef3c7" />
        </svg>
      );
    case 'batangan_emas':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="16,38 42,14 54,22 28,48" fill="#fbbf24" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="10,44 16,38 28,48 22,54" fill="#d97706" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
          <polygon points="28,48 54,22 54,32 28,54" fill="#b45309" stroke="#92400e" strokeWidth="2.2" strokeLinejoin="round" />
          <line x1="25" y1="36" x2="43" y2="20" stroke="#fef3c7" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
    case 'batu_meteor':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="22,12 44,14 54,32 44,52 18,50 10,30" fill="#475569" stroke="#1e293b" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="22,12 44,14 36,30 16,28" fill="#64748b" />
          <polygon points="36,30 54,32 44,52 28,44" fill="#334155" />
          <path d="M26 24 L34 32 L28 40" fill="none" stroke="#38bdf8" strokeWidth="2" strokeLinecap="round" />
        </svg>
      );
    case 'kayu_ukir':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <polygon points="12,38 44,14 54,22 22,48" fill="#b45309" stroke="#451a03" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="22,48 54,22 54,32 22,54" fill="#78350f" stroke="#451a03" strokeWidth="2.5" strokeLinejoin="round" />
          <polygon points="12,38 22,48 22,54 12,44" fill="#92400e" stroke="#451a03" strokeWidth="2" />
          <line x1="20" y1="38" x2="42" y2="22" stroke="#d97706" strokeWidth="1.8" />
        </svg>
      );
    case 'kitab_prasasti':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <path d="M14 14 L38 10 L52 18 L52 48 L28 54 L14 44 Z" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2.5" strokeLinejoin="round" />
          <path d="M14 42 L28 52 L52 46 L52 40 L28 46 L14 36 Z" fill="#fef3c7" stroke="#92400e" strokeWidth="1.5" />
          <rect x="28" y="20" width="12" height="14" rx="2" fill="#f59e0b" stroke="#78350f" strokeWidth="1.5" />
        </svg>
      );
    case 'kayu_bakar':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="16" y1="48" x2="46" y2="16" stroke="#78350f" strokeWidth="7" strokeLinecap="round" />
          <line x1="24" y1="52" x2="52" y2="22" stroke="#92400e" strokeWidth="7" strokeLinecap="round" />
          <line x1="12" y1="40" x2="40" y2="12" stroke="#b45309" strokeWidth="7" strokeLinecap="round" />
          <path d="M24 26 L36 38 M28 22 L40 34" stroke="#f59e0b" strokeWidth="3.5" strokeLinecap="round" />
        </svg>
      );
    case 'tali_tambang':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <ellipse cx="32" cy="30" rx="18" ry="13" fill="none" stroke="#a16207" strokeWidth="6" />
          <ellipse cx="32" cy="30" rx="18" ry="13" fill="none" stroke="#eab308" strokeWidth="2" strokeDasharray="4 4" />
          <ellipse cx="32" cy="38" rx="16" ry="11" fill="none" stroke="#854d0e" strokeWidth="5" />
          <path d="M24 44 C18 52, 12 52, 10 48" fill="none" stroke="#a16207" strokeWidth="4.5" strokeLinecap="round" />
        </svg>
      );
    case 'kapas_panen':
      return (
        <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
          <line x1="14" y1="52" x2="46" y2="20" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="24" cy="38" r="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="32" cy="28" r="8" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="42" cy="22" r="7" fill="#ffffff" stroke="#cbd5e1" strokeWidth="1.5" />
          <circle cx="36" cy="36" r="6" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
          <path d="M22 44 L27 39 M34 38 L39 33" stroke="#15803d" strokeWidth="2.5" strokeLinecap="round" />
        </svg>
      );
  }
};
