import React, { useEffect, useState } from 'react';
import { ArtifactEntry } from '../../types/game';

const THESIS_ARTIFACT_PHOTOS: Record<ArtifactEntry['visualType'], string> = {
  candi_singasari: '/assets/thesis/artifacts/candi_singasari.jpg',
  dwarapala: '/assets/thesis/artifacts/patung_dwarapala.jpg',
  pradnyaparamitha: '/assets/thesis/artifacts/patung_pradnyaparamitha.jpg',
  joko_dolog: '/assets/thesis/artifacts/patung_joko_dolog.jpg',
  candi_kidal: '/assets/thesis/artifacts/candi_kidal.jpg',
  relief_garuda: '/assets/thesis/artifacts/relief_garuda.jpg',
  bhairawa: '/assets/thesis/artifacts/patung_bhairawa.jpg',
  durga: '/assets/thesis/artifacts/patung_durga.jpg',
  ganesha: '/assets/thesis/artifacts/patung_ganesha.jpg',
  keris_gandring: '/assets/thesis/artifacts/keris_empu_gandring.jpg',
};

interface ArtifactIllustrationProps {
  type: ArtifactEntry['visualType'];
  className?: string;
  alt?: string;
  fit?: 'cover' | 'contain';
}

export const ArtifactIllustration: React.FC<ArtifactIllustrationProps> = ({
  type,
  className = 'w-full h-full',
  alt,
  fit = 'cover',
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = THESIS_ARTIFACT_PHOTOS[type];

  useEffect(() => {
    setImgFailed(false);
  }, [type]);

  if (photoSrc && !imgFailed) {
    return (
      <img
        src={photoSrc}
        alt={alt || type.replace(/_/g, ' ')}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} ${fit === 'contain' ? 'object-contain' : 'object-cover'}`}
      />
    );
  }

  return (
    <svg viewBox="0 0 240 180" className={className} aria-hidden="true">
      <defs>
        <linearGradient id="skyWarm" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#bae6fd" />
          <stop offset="100%" stopColor="#fef3c7" />
        </linearGradient>
        <linearGradient id="stoneGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#94a3b8" />
          <stop offset="100%" stopColor="#475569" />
        </linearGradient>
      </defs>

      <rect width="240" height="180" rx="12" fill="url(#skyWarm)" />
      <path d="M0 142 Q60 128 120 140 T240 135 L240 180 L0 180 Z" fill="#65a30d" />

      {type === 'candi_singasari' && (
        <g transform="translate(55, 22)">
          <rect x="18" y="102" width="94" height="24" rx="2" fill="#78716c" stroke="#44403c" strokeWidth="2" />
          <rect x="28" y="64" width="74" height="38" fill="#8c7b6b" stroke="#44403c" strokeWidth="2" />
          <rect x="40" y="34" width="50" height="30" fill="#a89984" stroke="#44403c" strokeWidth="2" />
          <polygon points="48,34 65,10 82,34" fill="#78716c" stroke="#44403c" strokeWidth="2" />
          <rect x="54" y="76" width="22" height="26" rx="2" fill="#292524" />
          <rect x="57" y="45" width="16" height="14" rx="1" fill="#44403c" />
        </g>
      )}

      {type === 'candi_kidal' && (
        <g transform="translate(65, 16)">
          <rect x="15" y="108" width="80" height="22" fill="#78716c" stroke="#292524" strokeWidth="2" />
          <rect x="27" y="56" width="56" height="52" fill="#9ca3af" stroke="#292524" strokeWidth="2" />
          <polygon points="32,56 55,14 78,56" fill="#6b7280" stroke="#292524" strokeWidth="2" />
          <rect x="46" y="72" width="18" height="36" fill="#1f2937" />
          <circle cx="55" cy="119" r="5" fill="#d97706" />
        </g>
      )}

      {type === 'dwarapala' && (
        <g transform="translate(68, 28)">
          <rect x="12" y="105" width="80" height="16" rx="4" fill="#57534e" />
          <circle cx="52" cy="76" r="28" fill="url(#stoneGrad)" stroke="#334155" strokeWidth="2.5" />
          <circle cx="52" cy="40" r="22" fill="url(#stoneGrad)" stroke="#334155" strokeWidth="2.5" />
          <circle cx="44" cy="36" r="3.5" fill="#1e293b" />
          <circle cx="60" cy="36" r="3.5" fill="#1e293b" />
          <rect x="76" y="42" width="11" height="58" rx="4" fill="#64748b" stroke="#334155" strokeWidth="2" />
        </g>
      )}

      {type === 'pradnyaparamitha' && (
        <g transform="translate(70, 24)">
          <path d="M18 118 Q50 10 82 118 Z" fill="#cbd5e1" stroke="#64748b" strokeWidth="2" />
          <ellipse cx="50" cy="112" rx="34" ry="10" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
          <path d="M35 104 L42 62 L58 62 L65 104 Z" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
          <circle cx="50" cy="46" r="14" fill="#e2e8f0" stroke="#475569" strokeWidth="2" />
          <polygon points="41,35 50,21 59,35" fill="#cbd5e1" stroke="#475569" strokeWidth="1.8" />
        </g>
      )}

      {type === 'joko_dolog' && (
        <g transform="translate(65, 26)">
          <ellipse cx="55" cy="108" rx="42" ry="12" fill="#334155" stroke="#0f172a" strokeWidth="2" />
          <path d="M26 105 L40 62 L70 62 L84 105 Z" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <path d="M38 66 L74 90 L70 98 L34 74 Z" fill="#f59e0b" opacity="0.9" />
          <circle cx="55" cy="44" r="16" fill="#475569" stroke="#1e293b" strokeWidth="2" />
          <circle cx="55" cy="26" r="6" fill="#334155" />
        </g>
      )}

      {(type === 'bhairawa' || type === 'durga' || type === 'ganesha') && (
        <g transform="translate(68, 24)">
          <path d="M18 118 Q52 8 86 118 Z" fill="#64748b" stroke="#334155" strokeWidth="2" />
          <rect x="34" y="60" width="36" height="48" rx="8" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
          <circle cx="52" cy="42" r="17" fill="#94a3b8" stroke="#334155" strokeWidth="2" />
          {type === 'ganesha' && (
            <path d="M52 44 C52 56, 62 56, 64 50" fill="none" stroke="#334155" strokeWidth="5" strokeLinecap="round" />
          )}
          {type === 'durga' && (
            <>
              <line x1="22" y1="54" x2="34" y2="66" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
              <line x1="82" y1="54" x2="70" y2="66" stroke="#475569" strokeWidth="4" strokeLinecap="round" />
            </>
          )}
          <rect x="26" y="108" width="52" height="12" rx="3" fill="#475569" />
        </g>
      )}

      {type === 'relief_garuda' && (
        <g transform="translate(55, 24)">
          <rect x="10" y="12" width="110" height="114" rx="6" fill="#a8a29e" stroke="#44403c" strokeWidth="3" />
          <path d="M35 80 Q65 28 95 80 Q65 68 35 80 Z" fill="#d6d3d1" stroke="#44403c" strokeWidth="2" />
          <circle cx="65" cy="48" r="12" fill="#e7e5e4" stroke="#44403c" strokeWidth="2" />
          <polygon points="75,46 86,50 75,54" fill="#d97706" />
        </g>
      )}

      {type === 'keris_gandring' && (
        <g transform="translate(45, 22)">
          <rect x="15" y="10" width="120" height="115" rx="14" fill="#1e293b" stroke="#f59e0b" strokeWidth="3" />
          <g transform="translate(75, 68) rotate(35)">
            <path d="M0 -42 C6 -30 -5 -18 4 -6 C-5 6 5 18 0 30 L-4 20 C2 10 -6 -2 2 -14 C-6 -26 2 -34 0 -42 Z" fill="#cbd5e1" stroke="#38bdf8" strokeWidth="1.8" />
            <rect x="-12" y="28" width="24" height="6" rx="2" fill="#fbbf24" />
            <rect x="-4" y="34" width="8" height="14" rx="2" fill="#78350f" />
          </g>
        </g>
      )}
    </svg>
  );
};
