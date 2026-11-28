import React, { useEffect, useState } from 'react';
import { CharacterId } from '../../types/game';

const THESIS_CHARACTER_PHOTOS: Partial<Record<CharacterId, string>> = {
  ken_arok: '/assets/thesis/characters/ken_arok.png',
  tunggul_ametung: '/assets/thesis/characters/tunggul_ametung.png',
  ken_endok: '/assets/thesis/characters/ken_endok.png',
  ken_dedes: '/assets/thesis/characters/ken_dedes.png',
  pertapa_lohgawe: '/assets/thesis/characters/pertapa_lohgawe.png',
  empu_gandring: '/assets/thesis/characters/empu_gandring.png',
  kertajaya: '/assets/thesis/characters/kertajaya.png',
  anusapati: '/assets/thesis/characters/anusapati.png',
  tohjaya: '/assets/thesis/characters/tohjaya.png',
  ranggawuni: '/assets/thesis/characters/ranggawuni.png',
  mahisa_cempaka: '/assets/thesis/characters/mahisa_cempaka.png',
  lembu_ampal: '/assets/thesis/characters/lembu_ampal.png',
  kertanegara: '/assets/thesis/characters/kertanegara.png',
  raden_wijaya: '/assets/thesis/characters/raden_wijaya.png',
};

interface CharacterAvatarProps {
  id: CharacterId;
  className?: string;
  preferThesisImage?: boolean;
  alt?: string;
}

const CHARACTER_STYLES: Record<
  CharacterId,
  {
    skin: string;
    hair: string;
    outfit: string;
    jarik: string;
    crown?: 'gold' | 'band' | 'bun' | 'beard' | 'flower' | 'none';
    expression: 'hero' | 'stern' | 'gentle' | 'wise' | 'fierce';
    accessory?: 'keris' | 'staff' | 'scroll' | 'none';
  }
> = {
  ken_arok: {
    skin: '#f4c7a1',
    hair: '#1f1612',
    outfit: '#b45309',
    jarik: '#92400e',
    crown: 'bun',
    expression: 'hero',
    accessory: 'keris',
  },
  tunggul_ametung: {
    skin: '#e8b48a',
    hair: '#1f1612',
    outfit: '#7c2d12',
    jarik: '#451a03',
    crown: 'gold',
    expression: 'stern',
    accessory: 'none',
  },
  ken_endok: {
    skin: '#f6ceb0',
    hair: '#291d17',
    outfit: '#7c3aed',
    jarik: '#5b21b6',
    crown: 'flower',
    expression: 'gentle',
    accessory: 'none',
  },
  ken_dedes: {
    skin: '#fde0c8',
    hair: '#1f1612',
    outfit: '#eab308',
    jarik: '#854d0e',
    crown: 'gold',
    expression: 'gentle',
    accessory: 'none',
  },
  pertapa_lohgawe: {
    skin: '#e5b895',
    hair: '#94a3b8',
    outfit: '#92400e',
    jarik: '#78350f',
    crown: 'beard',
    expression: 'wise',
    accessory: 'staff',
  },
  empu_gandring: {
    skin: '#dfa980',
    hair: '#64748b',
    outfit: '#15803d',
    jarik: '#3f6212',
    crown: 'beard',
    expression: 'wise',
    accessory: 'keris',
  },
  kertajaya: {
    skin: '#e5b084',
    hair: '#1f1612',
    outfit: '#dc2626',
    jarik: '#7f1d1d',
    crown: 'gold',
    expression: 'fierce',
    accessory: 'none',
  },
  anusapati: {
    skin: '#f2c19b',
    hair: '#1f1612',
    outfit: '#065f46',
    jarik: '#78350f',
    crown: 'band',
    expression: 'stern',
    accessory: 'keris',
  },
  tohjaya: {
    skin: '#ecc098',
    hair: '#1f1612',
    outfit: '#991b1b',
    jarik: '#78350f',
    crown: 'band',
    expression: 'fierce',
    accessory: 'none',
  },
  ranggawuni: {
    skin: '#f5caa5',
    hair: '#1f1612',
    outfit: '#d97706',
    jarik: '#92400e',
    crown: 'gold',
    expression: 'hero',
    accessory: 'none',
  },
  mahisa_cempaka: {
    skin: '#f2c49c',
    hair: '#1f1612',
    outfit: '#0284c7',
    jarik: '#1e3a8a',
    crown: 'band',
    expression: 'hero',
    accessory: 'none',
  },
  lembu_ampal: {
    skin: '#e0a97e',
    hair: '#1f1612',
    outfit: '#b91c1c',
    jarik: '#78350f',
    crown: 'band',
    expression: 'stern',
    accessory: 'none',
  },
  kertanegara: {
    skin: '#f3c399',
    hair: '#1f1612',
    outfit: '#7e22ce',
    jarik: '#b45309',
    crown: 'gold',
    expression: 'fierce',
    accessory: 'scroll',
  },
  raden_wijaya: {
    skin: '#f4c7a1',
    hair: '#1f1612',
    outfit: '#059669',
    jarik: '#78350f',
    crown: 'bun',
    expression: 'hero',
    accessory: 'staff',
  },
  jayakatwang: {
    skin: '#dca377',
    hair: '#1f1612',
    outfit: '#475569',
    jarik: '#334155',
    crown: 'band',
    expression: 'fierce',
    accessory: 'none',
  },
  pranaraja: {
    skin: '#ebbf9a',
    hair: '#94a3b8',
    outfit: '#b45309',
    jarik: '#78350f',
    crown: 'beard',
    expression: 'wise',
    accessory: 'scroll',
  },
};

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  id,
  className = 'w-20 h-20',
  preferThesisImage = false,
  alt,
}) => {
  const [imgFailed, setImgFailed] = useState(false);
  const photoSrc = preferThesisImage ? THESIS_CHARACTER_PHOTOS[id] : undefined;

  useEffect(() => {
    setImgFailed(false);
  }, [id, preferThesisImage]);

  if (photoSrc && !imgFailed) {
    return (
      <img
        src={photoSrc}
        alt={alt || id.replace(/_/g, ' ')}
        referrerPolicy="no-referrer"
        onError={() => setImgFailed(true)}
        className={`${className} object-contain drop-shadow-md`}
      />
    );
  }

  const s = CHARACTER_STYLES[id];

  return (
    <svg viewBox="0 0 100 110" className={className} aria-hidden="true">
      {/* Ground Shadow */}
      <ellipse cx="50" cy="103" rx="22" ry="4" fill="#000000" opacity="0.16" />

      {/* Staff behind if sage/Wijaya */}
      {s.accessory === 'staff' && (
        <line x1="82" y1="45" x2="82" y2="100" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
      )}

      {/* Legs & Feet */}
      <rect x="37" y="88" width="9" height="12" rx="3" fill={s.skin} stroke="#3b2314" strokeWidth="1.8" />
      <rect x="54" y="88" width="9" height="12" rx="3" fill={s.skin} stroke="#3b2314" strokeWidth="1.8" />

      {/* Body / Outfit */}
      <rect x="31" y="57" width="38" height="24" rx="8" fill={s.outfit} stroke="#3b2314" strokeWidth="2.2" />
      {/* Jarik / Batik Lower Cloth */}
      <path d="M32 74 L68 74 L70 91 L30 91 Z" fill={s.jarik} stroke="#3b2314" strokeWidth="2.2" />
      <line x1="36" y1="79" x2="64" y2="79" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" />
      <line x1="34" y1="85" x2="66" y2="85" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="3 3" />

      {/* Arms */}
      <rect x="23" y="60" width="9" height="19" rx="4" fill={s.skin} stroke="#3b2314" strokeWidth="2" />
      <rect x="68" y="60" width="9" height="19" rx="4" fill={s.skin} stroke="#3b2314" strokeWidth="2" />

      {/* Keris tucked in waist */}
      {s.accessory === 'keris' && (
        <g transform="translate(56, 70) rotate(25)">
          <rect x="0" y="0" width="5" height="16" rx="2" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.4" />
          <rect x="-2" y="-4" width="9" height="5" rx="1.5" fill="#d97706" stroke="#78350f" strokeWidth="1.4" />
        </g>
      )}

      {/* Chibi Head */}
      <circle cx="50" cy="36" r="24" fill={s.skin} stroke="#3b2314" strokeWidth="2.5" />

      {/* Hair / Topknot */}
      <path d="M26 35 C26 14, 74 14, 74 35 C68 24, 32 24, 26 35 Z" fill={s.hair} />
      {(s.crown === 'bun' || s.crown === 'flower') && (
        <circle cx="50" cy="11" r="8" fill={s.hair} stroke="#3b2314" strokeWidth="1.8" />
      )}
      {s.crown === 'flower' && <circle cx="57" cy="14" r="3.5" fill="#f43f5e" />}

      {/* Gold Crown */}
      {s.crown === 'gold' && (
        <polygon
          points="33,22 38,9 44,18 50,6 56,18 62,9 67,22"
          fill="#fbbf24"
          stroke="#78350f"
          strokeWidth="2"
          strokeLinejoin="round"
        />
      )}

      {/* Headband */}
      {s.crown === 'band' && (
        <rect x="27" y="21" width="46" height="6" rx="3" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
      )}

      {/* Eyes */}
      {s.expression === 'wise' ? (
        <>
          <path d="M36 37 Q40 34 44 37" fill="none" stroke="#1e1b18" strokeWidth="2.4" strokeLinecap="round" />
          <path d="M56 37 Q60 34 64 37" fill="none" stroke="#1e1b18" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="40" cy="37" r="3.4" fill="#1e1b18" />
          <circle cx="60" cy="37" r="3.4" fill="#1e1b18" />
          <circle cx="41" cy="35.8" r="1.1" fill="#ffffff" />
          <circle cx="61" cy="35.8" r="1.1" fill="#ffffff" />
        </>
      )}

      {/* Eyebrows */}
      {s.expression === 'stern' || s.expression === 'fierce' ? (
        <>
          <line x1="35" y1="30" x2="44" y2="33" stroke="#1e1b18" strokeWidth="2.3" strokeLinecap="round" />
          <line x1="65" y1="30" x2="56" y2="33" stroke="#1e1b18" strokeWidth="2.3" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="36" y1="31" x2="44" y2="31" stroke="#1e1b18" strokeWidth="1.8" strokeLinecap="round" />
          <line x1="56" y1="31" x2="64" y2="31" stroke="#1e1b18" strokeWidth="1.8" strokeLinecap="round" />
        </>
      )}

      {/* Cheeks */}
      <ellipse cx="34" cy="43" rx="3.5" ry="2" fill="#f43f5e" opacity="0.28" />
      <ellipse cx="66" cy="43" rx="3.5" ry="2" fill="#f43f5e" opacity="0.28" />

      {/* Mustache / Beard */}
      {s.crown === 'beard' && (
        <path d="M36 45 C36 62, 64 62, 64 45 C57 48, 43 48, 36 45 Z" fill={s.hair} stroke="#3b2314" strokeWidth="1.5" />
      )}
      {id === 'tunggul_ametung' && (
        <path d="M40 46 Q50 42 60 46" fill="none" stroke="#1f1612" strokeWidth="2.6" strokeLinecap="round" />
      )}

      {/* Mouth */}
      {s.expression === 'fierce' ? (
        <path d="M44 49 Q50 46 56 49" fill="none" stroke="#3b2314" strokeWidth="2" strokeLinecap="round" />
      ) : (
        <path d="M45 47 Q50 51 55 47" fill="none" stroke="#3b2314" strokeWidth="2" strokeLinecap="round" />
      )}
    </svg>
  );
};
