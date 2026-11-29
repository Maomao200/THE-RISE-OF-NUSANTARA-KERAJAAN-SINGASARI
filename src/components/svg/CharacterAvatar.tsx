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

export type ArmMotion = 'normal' | 'battle' | 'celebrate' | 'stealth' | 'forge' | 'none';

export type CharacterPose =
  | 'default'
  | 'forge_hammer'
  | 'hold_keris_up'
  | 'thrust_keris_right'
  | 'stabbed'
  | 'hold_rooster'
  | 'oath_right_hand';

interface CharacterAvatarProps {
  id: CharacterId;
  className?: string;
  preferThesisImage?: boolean;
  alt?: string;
  armMotion?: ArmMotion;
  pose?: CharacterPose;
}

type HeadwearType =
  | 'bun_pins'
  | 'queen_flowers'
  | 'brown_band'
  | 'royal_crown'
  | 'bun_plain'
  | 'spiky_green_band'
  | 'neat_short'
  | 'turban_orange'
  | 'turban_brown';

type OutfitStyle =
  | 'bare_necklace_keris'
  | 'purple_kemben'
  | 'sage_sash_staff'
  | 'gold_royal_coat'
  | 'diagonal_bead_sash'
  | 'diagonal_batik_sash'
  | 'green_warrior_vest'
  | 'black_gold_beskap'
  | 'red_gold_kemben'
  | 'red_vest_spear'
  | 'orange_monk_drape'
  | 'drummer_sash'
  | 'brown_travel_jacket'
  | 'sword_shield_warrior';

interface ChibiSpec {
  skin: string;
  hair: string;
  headwear: HeadwearType;
  outfit: OutfitStyle;
  jarik: string;
  jarikPattern: string;
  expression: 'open_smile' | 'gentle_smile' | 'closed_happy' | 'stern' | 'fierce';
  mustache?: boolean;
  beard?: boolean;
  longHair?: boolean;
  earrings?: boolean;
  armlets?: boolean;
}

const CHIBI_SPECS: Record<CharacterId, ChibiSpec> = {
  ken_arok: {
    skin: '#f6c8a3',
    hair: '#241a15',
    headwear: 'bun_pins',
    outfit: 'bare_necklace_keris',
    jarik: '#854d0e',
    jarikPattern: '#fde047',
    expression: 'open_smile',
    armlets: true,
  },
  ken_dedes: {
    skin: '#fde0c8',
    hair: '#221814',
    headwear: 'queen_flowers',
    outfit: 'purple_kemben',
    jarik: '#7e22ce',
    jarikPattern: '#f9a8d4',
    expression: 'gentle_smile',
    earrings: true,
  },
  empu_gandring: {
    skin: '#f0be99',
    hair: '#9ca3af',
    headwear: 'brown_band',
    outfit: 'sage_sash_staff',
    jarik: '#92400e',
    jarikPattern: '#fcd34d',
    expression: 'closed_happy',
    mustache: true,
    beard: true,
    longHair: true,
  },
  kertanegara: {
    skin: '#f4c6a0',
    hair: '#231915',
    headwear: 'royal_crown',
    outfit: 'gold_royal_coat',
    jarik: '#d97706',
    jarikPattern: '#fef08a',
    expression: 'stern',
    earrings: true,
  },
  anusapati: {
    skin: '#f5c7a1',
    hair: '#221814',
    headwear: 'bun_plain',
    outfit: 'diagonal_bead_sash',
    jarik: '#451a03',
    jarikPattern: '#d97706',
    expression: 'gentle_smile',
  },
  tohjaya: {
    skin: '#f2c19b',
    hair: '#221814',
    headwear: 'brown_band',
    outfit: 'diagonal_batik_sash',
    jarik: '#9a3412',
    jarikPattern: '#fbbf24',
    expression: 'gentle_smile',
    armlets: true,
  },
  ranggawuni: {
    skin: '#f3c39d',
    hair: '#4a2c18',
    headwear: 'spiky_green_band',
    outfit: 'green_warrior_vest',
    jarik: '#713f12',
    jarikPattern: '#a3e635',
    expression: 'fierce',
  },
  tunggul_ametung: {
    skin: '#efc09a',
    hair: '#221814',
    headwear: 'neat_short',
    outfit: 'black_gold_beskap',
    jarik: '#78350f',
    jarikPattern: '#f59e0b',
    expression: 'stern',
    mustache: true,
  },
  ken_endok: {
    skin: '#fad7bc',
    hair: '#241a15',
    headwear: 'bun_plain',
    outfit: 'red_gold_kemben',
    jarik: '#92400e',
    jarikPattern: '#fde047',
    expression: 'gentle_smile',
    longHair: true,
    earrings: true,
  },
  lembu_ampal: {
    skin: '#edb992',
    hair: '#241a15',
    headwear: 'turban_orange',
    outfit: 'red_vest_spear',
    jarik: '#78350f',
    jarikPattern: '#fbbf24',
    expression: 'stern',
  },
  pertapa_lohgawe: {
    skin: '#f3c5a1',
    hair: '#9ca3af',
    headwear: 'bun_plain',
    outfit: 'orange_monk_drape',
    jarik: '#3f2e21',
    jarikPattern: '#f59e0b',
    expression: 'gentle_smile',
    mustache: true,
    beard: true,
    longHair: true,
  },
  mahisa_cempaka: {
    skin: '#f4c59e',
    hair: '#241a15',
    headwear: 'brown_band',
    outfit: 'drummer_sash',
    jarik: '#9a3412',
    jarikPattern: '#fde047',
    expression: 'gentle_smile',
  },
  raden_wijaya: {
    skin: '#f5c8a4',
    hair: '#241a15',
    headwear: 'turban_brown',
    outfit: 'brown_travel_jacket',
    jarik: '#92400e',
    jarikPattern: '#fcd34d',
    expression: 'gentle_smile',
  },
  jayakatwang: {
    skin: '#ebba93',
    hair: '#221814',
    headwear: 'bun_plain',
    outfit: 'sword_shield_warrior',
    jarik: '#78350f',
    jarikPattern: '#fbbf24',
    expression: 'fierce',
  },
  kertajaya: {
    skin: '#ecc09a',
    hair: '#221814',
    headwear: 'royal_crown',
    outfit: 'sword_shield_warrior',
    jarik: '#7f1d1d',
    jarikPattern: '#fde047',
    expression: 'fierce',
    mustache: true,
  },
  pranaraja: {
    skin: '#f1c4a0',
    hair: '#6b7280',
    headwear: 'turban_brown',
    outfit: 'black_gold_beskap',
    jarik: '#78350f',
    jarikPattern: '#fbbf24',
    expression: 'gentle_smile',
    mustache: true,
  },
};

export const CharacterAvatar: React.FC<CharacterAvatarProps> = ({
  id,
  className = 'w-20 h-20',
  preferThesisImage = false,
  alt,
  armMotion = 'normal',
  pose = 'default',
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

  const c = CHIBI_SPECS[id];
  const stroke = '#3b2314';
  const leftArmClass = armMotion === 'none' ? '' : `animate-arm-left-${armMotion}`;
  const rightArmClass = armMotion === 'none' ? '' : `animate-arm-right-${armMotion}`;
  const armStrokeColor =
    c.outfit === 'black_gold_beskap'
      ? '#292524'
      : c.outfit === 'gold_royal_coat'
        ? '#fbbf24'
        : c.outfit === 'brown_travel_jacket'
          ? '#92400e'
          : c.skin;

  const hideNormalLeftArm =
    pose === 'forge_hammer' || pose === 'hold_rooster' || pose === 'oath_right_hand';
  const hideNormalRightArm =
    pose === 'hold_keris_up' || pose === 'thrust_keris_right' || pose === 'hold_rooster';
  const isHurtPose = pose === 'stabbed' || pose === 'hold_rooster';

  return (
    <svg viewBox="0 0 120 130" className={`${className} overflow-visible`} aria-hidden="true">
      {/* Ground shadow */}
      <ellipse cx="60" cy="122" rx="28" ry="4.5" fill="#000000" opacity="0.16" />

      {/* Back props: Staff (Empu Gandring / Pertapa Lohgawe) - hidden when forging */}
      {(c.outfit === 'sage_sash_staff' || c.outfit === 'orange_monk_drape') && pose !== 'forge_hammer' && (
        <g className={rightArmClass}>
          <path
            d="M95 52 C97 47, 102 48, 100 54 L98 119"
            fill="none"
            stroke="#5c3d24"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <circle cx="98" cy="50" r="4.2" fill="#451a03" stroke="#d97706" strokeWidth="1.2" />
        </g>
      )}

      {/* Long flowing back hair behind head & shoulders (Ken Endok, Pertapa Lohgawe, Empu Gandring) */}
      {c.longHair && (
        <g>
          <path
            d="M35 36 C25 56, 26 84, 34 94 Q42 97 46 86 L46 46 Z"
            fill={c.hair}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <path
            d="M85 36 C95 56, 94 84, 86 94 Q78 97 74 86 L74 46 Z"
            fill={c.hair}
            stroke={stroke}
            strokeWidth="2"
            strokeLinejoin="round"
          />
        </g>
      )}

      {c.outfit === 'red_vest_spear' && (
        <g className={leftArmClass}>
          <line x1="20" y1="30" x2="20" y2="120" stroke="#78350f" strokeWidth="3.8" strokeLinecap="round" />
          <polygon points="20,10 14,32 26,32" fill="#cbd5e1" stroke="#334155" strokeWidth="1.6" />
          <path d="M20 34 L14 42 L20 40 Z" fill="#dc2626" />
        </g>
      )}

      {/* Legs & Javanese Sandals */}
      <rect x="44" y="106" width="11" height="12" rx="3" fill={c.skin} stroke={stroke} strokeWidth="2" />
      <rect x="65" y="106" width="11" height="12" rx="3" fill={c.skin} stroke={stroke} strokeWidth="2" />
      {/* Sandal soles & straps */}
      <rect x="41" y="116" width="17" height="5" rx="2.5" fill="#451a03" stroke={stroke} strokeWidth="1.5" />
      <rect x="62" y="116" width="17" height="5" rx="2.5" fill="#451a03" stroke={stroke} strokeWidth="1.5" />
      <path d="M44 116 Q49.5 112 55 116" fill="none" stroke="#92400e" strokeWidth="1.8" />
      <path d="M65 116 Q70.5 112 76 116" fill="none" stroke="#92400e" strokeWidth="1.8" />

      {/* Left Arm & Hand (pivoted at shoulder 37, 70) */}
      {!hideNormalLeftArm && (
        <g className={leftArmClass}>
          <path
            d={c.outfit === 'diagonal_bead_sash' ? 'M37 70 Q28 73 27 80' : 'M37 70 C28 76, 28 91, 35 94'}
            fill="none"
            stroke={stroke}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d={c.outfit === 'diagonal_bead_sash' ? 'M37 70 Q28 73 27 80' : 'M37 70 C28 76, 28 91, 35 94'}
            fill="none"
            stroke={armStrokeColor}
            strokeWidth="7.8"
            strokeLinecap="round"
          />
          <circle
            cx={c.outfit === 'diagonal_bead_sash' ? 27 : 35}
            cy={c.outfit === 'diagonal_bead_sash' ? 80 : 94}
            r="5"
            fill={c.skin}
            stroke={stroke}
            strokeWidth="1.8"
          />
          {c.armlets && (
            <rect x="29" y="75" width="7" height="3.5" rx="1.5" fill="#fbbf24" stroke={stroke} strokeWidth="1.2" />
          )}
        </g>
      )}

      {/* Custom Left Arm: Forging Hammer (Scene 8 Empu Gandring) */}
      {pose === 'forge_hammer' && (
        <g className="animate-arm-left-forge">
          {/* Blacksmith hammer held in single left hand */}
          <line x1="20" y1="68" x2="5" y2="42" stroke="#78350f" strokeWidth="4" strokeLinecap="round" />
          <rect
            x="-4"
            y="34"
            width="18"
            height="9.5"
            rx="2.5"
            transform="rotate(-32 5 39)"
            fill="#475569"
            stroke="#0f172a"
            strokeWidth="1.8"
          />
          <path d="M37 70 Q26 74 20 68" fill="none" stroke={stroke} strokeWidth="12" strokeLinecap="round" />
          <path d="M37 70 Q26 74 20 68" fill="none" stroke={armStrokeColor} strokeWidth="7.8" strokeLinecap="round" />
          <circle cx="20" cy="68" r="5" fill={c.skin} stroke={stroke} strokeWidth="1.8" />
        </g>
      )}

      {/* Custom Anatomical Right Arm Raised for Oath (Scene 16 Ranggawuni, viewer's left side) */}
      {pose === 'oath_right_hand' && (
        <g>
          <circle cx="23" cy="28" r="10" fill="#fef08a" opacity="0.4" className="animate-spark" />
          <path d="M37 70 Q24 52 23 30" fill="none" stroke={stroke} strokeWidth="12" strokeLinecap="round" />
          <path d="M37 70 Q24 52 23 30" fill="none" stroke={armStrokeColor} strokeWidth="7.8" strokeLinecap="round" />
          {/* Raised open oath palm */}
          <circle cx="23" cy="29" r="5.5" fill={c.skin} stroke={stroke} strokeWidth="1.8" />
          <path d="M19 25 L19 19 M23 24 L23 18 M27 25 L27 20" stroke={stroke} strokeWidth="2" strokeLinecap="round" />
        </g>
      )}

      {/* Right Arm & Hand (pivoted at shoulder 83, 70) */}
      {!hideNormalRightArm && (
        <g className={rightArmClass}>
          <path
            d="M83 70 C92 76, 92 91, 85 94"
            fill="none"
            stroke={stroke}
            strokeWidth="12"
            strokeLinecap="round"
          />
          <path
            d="M83 70 C92 76, 92 91, 85 94"
            fill="none"
            stroke={armStrokeColor}
            strokeWidth="7.8"
            strokeLinecap="round"
          />
          <circle cx="85" cy="94" r="5" fill={c.skin} stroke={stroke} strokeWidth="1.8" />
          {c.armlets && (
            <rect x="84" y="75" width="7" height="3.5" rx="1.5" fill="#fbbf24" stroke={stroke} strokeWidth="1.2" />
          )}
        </g>
      )}

      {/* Lower Jarik / Batik Cloth */}
      <path d="M39 87 L81 87 L84 111 L36 111 Z" fill={c.jarik} stroke={stroke} strokeWidth="2.2" />
      {/* Batik diamond motifs */}
      <g fill={c.jarikPattern} opacity="0.72">
        <polygon points="48,92 52,96 48,100 44,96" />
        <polygon points="60,92 64,96 60,100 56,96" />
        <polygon points="72,92 76,96 72,100 68,96" />
        <polygon points="54,101 58,105 54,109 50,105" />
        <polygon points="66,101 70,105 66,109 62,105" />
      </g>

      {/* Torso base */}
      <rect x="38" y="65" width="44" height="25" rx="9" fill={c.skin} stroke={stroke} strokeWidth="2.2" />

      {/* Outfit Specific Layers */}
      {c.outfit === 'bare_necklace_keris' && (
        <g>
          {/* Gold bead necklace */}
          <path d="M48 66 Q60 76 72 66" fill="none" stroke="#d97706" strokeWidth="2.5" />
          <circle cx="60" cy="72" r="2.5" fill="#fbbf24" stroke={stroke} strokeWidth="1" />
          {/* Waistband + tucked keris (hidden when actively holding keris in hand) */}
          <rect x="38" y="84" width="44" height="5.5" rx="2" fill="#d97706" stroke={stroke} strokeWidth="1.6" />
          {pose !== 'hold_keris_up' && pose !== 'thrust_keris_right' && (
            <g transform="translate(71, 76) rotate(22)">
              <rect x="-2" y="-6" width="7" height="5" rx="2" fill="#78350f" stroke={stroke} strokeWidth="1.3" />
              <rect x="0" y="-1" width="4.5" height="14" rx="1.5" fill="#451a03" stroke={stroke} strokeWidth="1.3" />
            </g>
          )}
        </g>
      )}

      {c.outfit === 'purple_kemben' && (
        <g>
          <path d="M39 70 Q60 66 81 70 L82 90 L38 90 Z" fill="#7e22ce" stroke={stroke} strokeWidth="2" />
          <path d="M39 76 L81 84" stroke="#f472b6" strokeWidth="3.5" opacity="0.85" />
          <rect x="38" y="84" width="44" height="5" rx="2" fill="#be185d" stroke={stroke} strokeWidth="1.5" />
        </g>
      )}

      {c.outfit === 'sage_sash_staff' && (
        <g>
          <path d="M39 66 L58 66 L78 88 L38 88 Z" fill="#c2410c" stroke={stroke} strokeWidth="1.8" />
          <path d="M40 72 L70 88" stroke="#fb923c" strokeWidth="2.5" />
        </g>
      )}

      {c.outfit === 'gold_royal_coat' && (
        <g>
          <rect x="37" y="65" width="46" height="27" rx="8" fill="#fbbf24" stroke={stroke} strokeWidth="2.2" />
          <path d="M47 65 Q60 79 73 65" fill="none" stroke="#92400e" strokeWidth="2.5" />
          <path d="M51 66 Q60 75 69 66" fill="none" stroke="#dc2626" strokeWidth="2" />
          <polygon points="55,86 65,86 63,110 57,110" fill="#ea580c" stroke={stroke} strokeWidth="1.5" />
          <rect x="37" y="84" width="46" height="5" rx="2" fill="#b91c1c" stroke={stroke} strokeWidth="1.5" />
        </g>
      )}

      {(c.outfit === 'diagonal_bead_sash' || c.outfit === 'diagonal_batik_sash') && (
        <g>
          <path
            d="M42 66 L56 66 L78 88 L64 88 Z"
            fill={c.outfit === 'diagonal_bead_sash' ? '#78350f' : '#c2410c'}
            stroke={stroke}
            strokeWidth="1.8"
          />
          <line x1="48" y1="67" x2="72" y2="87" stroke="#fbbf24" strokeWidth="2.2" strokeDasharray="3 3" />
          <rect x="38" y="84" width="44" height="5" rx="2" fill="#9a3412" stroke={stroke} strokeWidth="1.5" />
        </g>
      )}

      {c.outfit === 'green_warrior_vest' && (
        <g>
          <rect x="38" y="65" width="44" height="24" rx="7" fill="#4d7c0f" stroke={stroke} strokeWidth="2" />
          <rect x="37" y="83" width="46" height="5.5" rx="2" fill="#991b1b" stroke={stroke} strokeWidth="1.5" />
          <g transform="translate(72, 78) rotate(32)">
            <rect x="0" y="0" width="4.5" height="16" rx="1.5" fill="#94a3b8" stroke="#1e293b" strokeWidth="1.3" />
            <rect x="-2" y="-4" width="8.5" height="4.5" rx="1.5" fill="#78350f" stroke={stroke} strokeWidth="1.2" />
          </g>
        </g>
      )}

      {c.outfit === 'black_gold_beskap' && (
        <g>
          <rect x="37" y="65" width="46" height="24" rx="8" fill="#292524" stroke={stroke} strokeWidth="2.2" />
          <circle cx="48" cy="74" r="1.8" fill="#fbbf24" />
          <circle cx="72" cy="74" r="1.8" fill="#fbbf24" />
          <circle cx="60" cy="73" r="1.8" fill="#fbbf24" />
          <circle cx="60" cy="81" r="1.8" fill="#fbbf24" />
          <rect x="37" y="84" width="46" height="5" rx="2" fill="#b45309" stroke={stroke} strokeWidth="1.5" />
        </g>
      )}

      {c.outfit === 'red_gold_kemben' && (
        <g>
          <rect x="38" y="69" width="44" height="21" rx="6" fill="#dc2626" stroke={stroke} strokeWidth="2" />
          <rect x="38" y="69" width="44" height="5" rx="2" fill="#facc15" stroke={stroke} strokeWidth="1.5" />
          <path d="M39 67 L47 67 L47 91 L39 91 Z" fill="#b91c1c" stroke={stroke} strokeWidth="1.5" />
        </g>
      )}

      {c.outfit === 'red_vest_spear' && (
        <g>
          <path d="M38 65 L52 65 L52 88 L38 88 Z" fill="#dc2626" stroke={stroke} strokeWidth="1.8" />
          <path d="M68 65 L82 65 L82 88 L68 88 Z" fill="#dc2626" stroke={stroke} strokeWidth="1.8" />
          <line x1="52" y1="67" x2="52" y2="87" stroke="#fbbf24" strokeWidth="2" />
          <line x1="68" y1="67" x2="68" y2="87" stroke="#fbbf24" strokeWidth="2" />
          <rect x="38" y="84" width="44" height="5" rx="2" fill="#78350f" stroke={stroke} strokeWidth="1.5" />
        </g>
      )}

      {c.outfit === 'orange_monk_drape' && (
        <g>
          <path d="M40 66 L79 66 L74 88 L38 88 Z" fill="#ea580c" stroke={stroke} strokeWidth="2" />
          <path d="M44 66 Q60 77 77 66" fill="none" stroke="#facc15" strokeWidth="2.2" />
        </g>
      )}

      {c.outfit === 'drummer_sash' && (
        <g>
          <rect x="38" y="83" width="44" height="5" rx="2" fill="#c2410c" stroke={stroke} strokeWidth="1.5" />
          {/* Kendang drum held in front */}
          <ellipse cx="60" cy="84" rx="16" ry="8.5" fill="#7c2d12" stroke={stroke} strokeWidth="2" />
          <ellipse cx="45" cy="84" rx="3.5" ry="7.5" fill="#fef3c7" stroke={stroke} strokeWidth="1.5" />
          <ellipse cx="75" cy="84" rx="3.5" ry="7.5" fill="#fef3c7" stroke={stroke} strokeWidth="1.5" />
          <path d="M49 77 L54 91 M57 76 L62 92 M66 77 L71 91" stroke="#fde047" strokeWidth="1.4" />
        </g>
      )}

      {c.outfit === 'brown_travel_jacket' && (
        <g>
          <rect x="37" y="65" width="46" height="23" rx="7" fill="#92400e" stroke={stroke} strokeWidth="2" />
          <rect x="52" y="66" width="16" height="22" fill="#d97706" />
          <rect x="37" y="83" width="46" height="6" rx="2" fill="#b45309" stroke={stroke} strokeWidth="1.6" />
        </g>
      )}

      {c.outfit === 'sword_shield_warrior' && (
        <g>
          <path d="M42 66 L54 66 L78 88 L66 88 Z" fill="#78350f" stroke={stroke} strokeWidth="1.8" />
          <rect x="38" y="83" width="44" height="5.5" rx="2" fill="#b91c1c" stroke={stroke} strokeWidth="1.5" />
          {/* Dagger in left hand */}
          <g className={leftArmClass}>
            <polygon points="31,94 27,114 35,108" fill="#cbd5e1" stroke="#1e293b" strokeWidth="1.4" />
          </g>
          {/* Wooden shield in right hand */}
          <g className={rightArmClass}>
            <polygon
              points="78,76 96,76 96,95 87,106 78,95"
              fill="#854d0e"
              stroke="#3b2314"
              strokeWidth="2.2"
            />
            <circle cx="87" cy="90" r="4.5" fill="#fbbf24" stroke="#3b2314" strokeWidth="1.5" />
          </g>
        </g>
      )}

      {/* Chibi Head */}
      <circle cx="60" cy="40" r="24.5" fill={c.skin} stroke={stroke} strokeWidth="2.6" />

      {/* Earrings */}
      {c.earrings && (
        <>
          <circle cx="34.5" cy="44" r="2.6" fill="#fbbf24" stroke={stroke} strokeWidth="1.2" />
          <circle cx="85.5" cy="44" r="2.6" fill="#fbbf24" stroke={stroke} strokeWidth="1.2" />
        </>
      )}

      {/* Hair & Headwear */}
      {c.headwear === 'spiky_green_band' ? (
        <g>
          <path
            d="M35 34 L32 21 L42 24 L47 13 L56 21 L63 11 L70 21 L80 15 L84 26 L86 35 C76 26, 44 26, 35 34 Z"
            fill={c.hair}
            stroke={stroke}
            strokeWidth="1.6"
          />
          <rect x="34" y="23" width="52" height="7" rx="3" fill="#4d7c0f" stroke={stroke} strokeWidth="1.8" />
          <path d="M84 27 L93 33 L88 38 Z" fill="#4d7c0f" stroke={stroke} strokeWidth="1.4" />
        </g>
      ) : (
        <path d="M35.5 39 C35.5 16, 84.5 16, 84.5 39 C76 26, 44 26, 35.5 39 Z" fill={c.hair} />
      )}

      {(c.headwear === 'bun_pins' || c.headwear === 'bun_plain') && (
        <g>
          <circle cx="60" cy="14" r="8.5" fill={c.hair} stroke={stroke} strokeWidth="2" />
          {c.headwear === 'bun_pins' && (
            <>
              <line x1="46" y1="12" x2="60" y2="15" stroke="#fbbf24" strokeWidth="2.5" strokeLinecap="round" />
              <circle cx="45" cy="11.5" r="2.3" fill="#f59e0b" />
            </>
          )}
        </g>
      )}

      {c.headwear === 'queen_flowers' && (
        <g>
          <circle cx="60" cy="14" r="9" fill={c.hair} stroke={stroke} strokeWidth="2" />
          {/* Golden tiara */}
          <polygon points="48,22 52,15 57,20 60,12 63,20 68,15 72,22" fill="#facc15" stroke={stroke} strokeWidth="1.6" />
          {/* Floral gold hairpins */}
          <circle cx="43" cy="18" r="3" fill="#fbbf24" stroke={stroke} strokeWidth="1" />
          <circle cx="38" cy="23" r="2.5" fill="#fde047" stroke={stroke} strokeWidth="1" />
          <circle cx="77" cy="18" r="3" fill="#fbbf24" stroke={stroke} strokeWidth="1" />
          <circle cx="82" cy="23" r="2.5" fill="#fde047" stroke={stroke} strokeWidth="1" />
        </g>
      )}

      {c.headwear === 'brown_band' && (
        <rect x="35" y="23" width="50" height="7" rx="3.2" fill="#b45309" stroke={stroke} strokeWidth="1.8" />
      )}

      {c.headwear === 'royal_crown' && (
        <g>
          <path d="M35 28 C35 12, 85 12, 85 28 Z" fill="#1c1917" stroke={stroke} strokeWidth="2" />
          <polygon
            points="35,28 38,13 48,21 60,4 72,21 82,13 85,28"
            fill="#facc15"
            stroke="#78350f"
            strokeWidth="2"
            strokeLinejoin="round"
          />
          <circle cx="60" cy="19" r="2.8" fill="#ef4444" stroke="#7f1d1d" strokeWidth="1" />
          <circle cx="46" cy="22" r="2" fill="#38bdf8" />
          <circle cx="74" cy="22" r="2" fill="#38bdf8" />
        </g>
      )}

      {(c.headwear === 'turban_orange' || c.headwear === 'turban_brown') && (
        <g>
          <path
            d="M34 30 C33 12, 87 12, 86 30 Q60 22 34 30 Z"
            fill={c.headwear === 'turban_orange' ? '#c2410c' : '#92400e'}
            stroke={stroke}
            strokeWidth="2"
          />
          <path
            d="M38 22 Q60 15 82 22"
            fill="none"
            stroke={c.headwear === 'turban_orange' ? '#fb923c' : '#d97706'}
            strokeWidth="2.5"
          />
          <path
            d="M84 26 L92 31 L87 37 Z"
            fill={c.headwear === 'turban_orange' ? '#c2410c' : '#92400e'}
            stroke={stroke}
            strokeWidth="1.5"
          />
        </g>
      )}

      {/* Eyes */}
      {isHurtPose ? (
        <>
          <path d="M44 37 L52 40.5 L44 44" fill="none" stroke="#1e1b18" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M76 37 L68 40.5 L76 44" fill="none" stroke="#1e1b18" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        </>
      ) : c.expression === 'closed_happy' ? (
        <>
          <path d="M44 41 Q49 36 54 41" fill="none" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M66 41 Q71 36 76 41" fill="none" stroke="#1e1b18" strokeWidth="2.5" strokeLinecap="round" />
        </>
      ) : (
        <>
          <circle cx="49" cy="40" r="3.4" fill="#1e1b18" />
          <circle cx="71" cy="40" r="3.4" fill="#1e1b18" />
          <circle cx="50.1" cy="38.8" r="1.15" fill="#ffffff" />
          <circle cx="72.1" cy="38.8" r="1.15" fill="#ffffff" />
        </>
      )}

      {/* Eyebrows */}
      {isHurtPose || c.expression === 'stern' || c.expression === 'fierce' ? (
        <>
          <line x1="43" y1="32.5" x2="53" y2="35.5" stroke="#1e1b18" strokeWidth="2.4" strokeLinecap="round" />
          <line x1="77" y1="32.5" x2="67" y2="35.5" stroke="#1e1b18" strokeWidth="2.4" strokeLinecap="round" />
        </>
      ) : (
        <>
          <line x1="44" y1="33.5" x2="53" y2="33.5" stroke="#1e1b18" strokeWidth="2" strokeLinecap="round" />
          <line x1="67" y1="33.5" x2="76" y2="33.5" stroke="#1e1b18" strokeWidth="2" strokeLinecap="round" />
        </>
      )}

      {/* Rosy Cheeks */}
      <ellipse cx="42.5" cy="46.5" rx="4" ry="2.3" fill="#f43f5e" opacity="0.32" />
      <ellipse cx="77.5" cy="46.5" rx="4" ry="2.3" fill="#f43f5e" opacity="0.32" />

      {/* Mustache / Beard */}
      {c.mustache && !c.beard && (
        <path d="M51 49 Q60 45 69 49" fill="none" stroke={c.hair} strokeWidth="2.8" strokeLinecap="round" />
      )}

      {c.beard && (
        <g>
          <path d="M46 47 Q60 42 74 47" fill="none" stroke={c.hair} strokeWidth="3" strokeLinecap="round" />
          <path
            d="M44 48 C43 68, 56 76, 60 77 C64 76, 77 68, 76 48 C68 51, 52 51, 44 48 Z"
            fill={c.hair}
            stroke={stroke}
            strokeWidth="1.6"
          />
        </g>
      )}

      {/* Mouth */}
      {isHurtPose ? (
        <ellipse cx="60" cy="54" rx="4.2" ry="3.2" fill="#991b1b" stroke={stroke} strokeWidth="1.6" />
      ) : c.expression === 'open_smile' ? (
        <g>
          <path d="M51 49 Q60 48 69 49 Q67 59 60 59 Q53 59 51 49 Z" fill="#991b1b" stroke={stroke} strokeWidth="1.8" />
          <path d="M52.5 50 Q60 51.5 67.5 50" stroke="#ffffff" strokeWidth="2.2" strokeLinecap="round" />
          <ellipse cx="60" cy="56" rx="4" ry="2.1" fill="#fb7185" />
        </g>
      ) : c.expression === 'fierce' || c.expression === 'stern' ? (
        <path d="M54 53 Q60 50.5 66 53" fill="none" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
      ) : !c.beard ? (
        <path d="M54 50.5 Q60 55 66 50.5" fill="none" stroke={stroke} strokeWidth="2.1" strokeLinecap="round" />
      ) : null}

      {/* Foreground Custom Pose Arms & Held Props (single unified arm, zero double hands) */}
      {pose === 'hold_keris_up' && (
        <g className={rightArmClass}>
          <ellipse cx="105" cy="26" rx="16" ry="22" fill="#fde047" opacity="0.34" className="animate-spark" />
          <path d="M83 70 Q96 72 103 58" fill="none" stroke={stroke} strokeWidth="12" strokeLinecap="round" />
          <path d="M83 70 Q96 72 103 58" fill="none" stroke={armStrokeColor} strokeWidth="7.8" strokeLinecap="round" />
          <path
            d="M105 8 C111 18, 99 26, 107 35 C101 43, 105 49, 104 53"
            fill="none"
            stroke="#fef08a"
            strokeWidth="5.5"
            strokeLinecap="round"
          />
          <path
            d="M105 8 C111 18, 99 26, 107 35 C101 43, 105 49, 104 53"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <line x1="95" y1="53" x2="113" y2="53" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          <rect x="101" y="53" width="5.5" height="8" rx="2" fill="#78350f" stroke={stroke} strokeWidth="1.2" />
          <circle cx="103" cy="58" r="5" fill={c.skin} stroke={stroke} strokeWidth="1.8" />
          <circle cx="117" cy="18" r="2.4" fill="#fef08a" className="animate-spark" />
          <circle cx="93" cy="24" r="2" fill="#7dd3fc" className="animate-spark" />
        </g>
      )}

      {pose === 'thrust_keris_right' && (
        <g>
          <ellipse cx="136" cy="70" rx="22" ry="11" fill="#fde047" opacity="0.35" className="animate-spark" />
          {/* Single extended right arm thrusting horizontally */}
          <path d="M83 70 Q96 71 108 70" fill="none" stroke={stroke} strokeWidth="12" strokeLinecap="round" />
          <path d="M83 70 Q96 71 108 70" fill="none" stroke={armStrokeColor} strokeWidth="7.8" strokeLinecap="round" />
          {/* Hilt & hand */}
          <rect x="103" y="67" width="8" height="6" rx="2" fill="#78350f" stroke={stroke} strokeWidth="1.2" />
          <line x1="112" y1="62" x2="112" y2="78" stroke="#d97706" strokeWidth="4" strokeLinecap="round" />
          <circle cx="108" cy="70" r="5" fill={c.skin} stroke={stroke} strokeWidth="1.8" />
          {/* Glowing wavy keris blade pointing right */}
          <path
            d="M114 70 C122 64, 129 76, 137 68 C143 63, 149 73, 157 69"
            fill="none"
            stroke="#fde047"
            strokeWidth="5.4"
            strokeLinecap="round"
          />
          <path
            d="M114 70 C122 64, 129 76, 137 68 C143 63, 149 73, 157 69"
            fill="none"
            stroke="#ffffff"
            strokeWidth="2.3"
            strokeLinecap="round"
          />
          <circle cx="155" cy="69" r="2.8" fill="#7dd3fc" className="animate-spark" />
        </g>
      )}

      {pose === 'hold_rooster' && (
        <g>
          {/* Fighting Rooster (Ayam Jago) held gently in Anusapati's arms */}
          <g transform="translate(36, 70)">
            {/* Tail feathers */}
            <path d="M36 16 C45 6, 52 10, 46 20 C51 16, 54 22, 43 24 Z" fill="#14532d" stroke={stroke} strokeWidth="1.5" />
            <path d="M35 19 C44 12, 48 18, 40 24" fill="#991b1b" stroke={stroke} strokeWidth="1.3" />
            {/* Rooster body */}
            <ellipse cx="24" cy="21" rx="14" ry="9.5" fill="#b45309" stroke={stroke} strokeWidth="2" />
            {/* Wing */}
            <ellipse cx="26" cy="21" rx="7.5" ry="4.5" fill="#d97706" stroke={stroke} strokeWidth="1.4" />
            {/* Neck & head */}
            <circle cx="12" cy="13" r="6.5" fill="#f59e0b" stroke={stroke} strokeWidth="1.8" />
            {/* Red comb (jengger) & wattle */}
            <path d="M8 7 Q10 1 13 6 Q16 2 17 8 Z" fill="#dc2626" stroke={stroke} strokeWidth="1.2" />
            <ellipse cx="10" cy="18.5" rx="2" ry="2.8" fill="#dc2626" stroke={stroke} strokeWidth="1" />
            {/* Beak & eye */}
            <polygon points="6,12 1,14 6,16" fill="#facc15" stroke={stroke} strokeWidth="1.2" />
            <circle cx="10.5" cy="12" r="1.4" fill="#1e1b18" />
          </g>
          {/* Single pair of cradling arms wrapping around the rooster */}
          <path d="M37 70 Q34 86 48 91" fill="none" stroke={stroke} strokeWidth="11.5" strokeLinecap="round" />
          <path d="M37 70 Q34 86 48 91" fill="none" stroke={armStrokeColor} strokeWidth="7.4" strokeLinecap="round" />
          <path d="M83 70 Q86 86 72 91" fill="none" stroke={stroke} strokeWidth="11.5" strokeLinecap="round" />
          <path d="M83 70 Q86 86 72 91" fill="none" stroke={armStrokeColor} strokeWidth="7.4" strokeLinecap="round" />
          <circle cx="48" cy="91" r="4.8" fill={c.skin} stroke={stroke} strokeWidth="1.8" />
          <circle cx="72" cy="91" r="4.8" fill={c.skin} stroke={stroke} strokeWidth="1.8" />
        </g>
      )}
    </svg>
  );
};
