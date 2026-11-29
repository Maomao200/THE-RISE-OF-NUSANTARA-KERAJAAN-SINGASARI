import React from 'react';
import { Sparkles } from 'lucide-react';
import { StoryScene } from '../../types/game';
import { audioEngine } from '../../utils/audio';
import { ArmMotion, CharacterAvatar, CharacterPose } from './CharacterAvatar';

interface SceneStageProps {
  scene: StoryScene;
  hotspotFound: boolean;
  onHotspotClick: () => void;
}

export const SceneStage: React.FC<SceneStageProps> = ({ scene, hotspotFound, onHotspotClick }) => {
  const isNightOrDark =
    scene.mood === 'dark' || scene.mood === 'mystery' || scene.id === 7;
  const isStorm =
    scene.id === 8 ||
    scene.id === 10 ||
    scene.id === 12 ||
    scene.id === 13 ||
    scene.id === 14 ||
    scene.id === 15 ||
    scene.id === 16 ||
    scene.id === 19 ||
    scene.id === 22;
  const isDawnHope = scene.id === 23;
  const isBattleScene = scene.mood === 'battle' || scene.id === 22;

  const skyGradient = isDawnHope
    ? 'from-slate-800 via-amber-700/75 to-amber-200'
    : scene.id === 16
      ? 'from-slate-800 via-slate-600 to-stone-400'
      : scene.id === 22
        ? 'from-stone-950 via-red-950/90 to-orange-900/80'
        : isNightOrDark
          ? 'from-slate-900 via-slate-800 to-amber-950/80'
          : scene.mood === 'battle'
            ? 'from-amber-200 via-orange-200 to-rose-200'
            : scene.mood === 'royal' || scene.mood === 'joy'
              ? 'from-sky-300 via-amber-100 to-amber-200'
              : 'from-sky-300 via-sky-100 to-emerald-100';

  const treeFillMain = isNightOrDark || scene.id === 16 ? '#1e3a2f' : '#4d7c0f';
  const treeFillAccent = isNightOrDark || scene.id === 16 ? '#14532d' : '#65a30d';

  return (
    <div
      className={`relative w-full h-[320px] sm:h-[380px] rounded-xl overflow-hidden border-4 border-[#5c3d24] bg-gradient-to-b ${skyGradient} select-none`}
    >
      {/* Celestial Sky Layer: Sun / Moon / Stars / Sunrise */}
      {isDawnHope ? (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute bottom-20 right-14 w-24 h-24 rounded-full bg-amber-300/90 shadow-[0_0_60px_rgba(251,191,36,0.95)] animate-sunbeam" />
          <svg
            viewBox="0 0 800 380"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full animate-sunbeam"
            aria-hidden="true"
          >
            <polygon points="730,260 280,0 520,0" fill="#fde68a" opacity="0.22" />
            <polygon points="730,260 440,0 790,0" fill="#fef08a" opacity="0.2" />
          </svg>
        </div>
      ) : isNightOrDark ? (
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-6 right-12 w-12 h-12 rounded-full bg-amber-100/90 shadow-[0_0_24px_rgba(254,243,199,0.7)]" />
          <div className="absolute top-8 left-16 w-1.5 h-1.5 rounded-full bg-white/85 animate-twinkle" />
          <div
            className="absolute top-14 left-40 w-1.5 h-1.5 rounded-full bg-white/70 animate-twinkle"
            style={{ animationDelay: '0.7s' }}
          />
          <div
            className="absolute top-10 right-44 w-1.5 h-1.5 rounded-full bg-white/80 animate-twinkle"
            style={{ animationDelay: '1.3s' }}
          />
          <div
            className="absolute top-20 left-1/2 w-1 h-1 rounded-full bg-amber-100/80 animate-twinkle"
            style={{ animationDelay: '0.4s' }}
          />
        </div>
      ) : scene.id === 16 ? (
        <div className="absolute inset-0 pointer-events-none">
          {/* Dark overcast storm clouds (mendung tebal) */}
          <svg
            viewBox="0 0 800 180"
            preserveAspectRatio="none"
            className="absolute top-0 left-0 w-full h-44 opacity-90"
            aria-hidden="true"
          >
            <g fill="#334155">
              <ellipse cx="110" cy="42" rx="115" ry="42" />
              <ellipse cx="265" cy="34" rx="125" ry="46" />
              <ellipse cx="445" cy="40" rx="135" ry="44" />
              <ellipse cx="640" cy="36" rx="130" ry="44" />
              <ellipse cx="760" cy="48" rx="95" ry="38" />
            </g>
            <g fill="#475569" opacity="0.85">
              <ellipse cx="185" cy="64" rx="95" ry="28" />
              <ellipse cx="385" cy="66" rx="110" ry="30" />
              <ellipse cx="585" cy="62" rx="105" ry="28" />
            </g>
          </svg>
        </div>
      ) : (
        <>
          <div className="absolute top-6 right-10 w-14 h-14 rounded-full bg-amber-300 shadow-[0_0_32px_rgba(251,191,36,0.75)] pointer-events-none" />
          {scene.id === 2 && (
            <svg
              viewBox="0 0 800 380"
              preserveAspectRatio="none"
              className="absolute inset-0 w-full h-full pointer-events-none animate-sunbeam"
              aria-hidden="true"
            >
              <polygon points="730,45 310,330 430,330" fill="#fef08a" opacity="0.28" />
              <polygon points="730,45 360,330 495,330" fill="#fde047" opacity="0.2" />
            </svg>
          )}
        </>
      )}

      {/* Lightning flash & bolts on tense/storm scenes (8, 10, 12, 13, 14, 15, 16, 19, 22) */}
      {isStorm && (
        <>
          <div className="absolute inset-0 bg-amber-100 pointer-events-none animate-lightning-sky z-10" />
          <svg
            viewBox="0 0 100 100"
            className="absolute top-2 left-10 w-20 h-24 animate-lightning pointer-events-none z-10"
            aria-hidden="true"
          >
            <polygon points="48,0 28,48 45,48 34,94 72,38 52,38" fill="#fef08a" stroke="#f59e0b" strokeWidth="1.5" />
          </svg>
          <svg
            viewBox="0 0 100 100"
            className="hidden sm:block absolute top-4 right-14 w-16 h-20 animate-lightning pointer-events-none z-10"
            style={{ animationDelay: '1.8s' }}
            aria-hidden="true"
          >
            <polygon points="52,0 32,46 49,46 38,92 74,36 55,36" fill="#fef9c3" stroke="#f59e0b" strokeWidth="1.5" />
          </svg>
        </>
      )}

      {/* Main SVG Scenic & Per-Scene Animated Backdrop */}
      <svg
        viewBox="0 0 800 320"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full pointer-events-none"
        aria-hidden="true"
      >
        {/* Distant hills */}
        <path
          d="M0 245 Q180 185 360 235 T800 220 L800 320 L0 320 Z"
          fill={isNightOrDark ? '#334155' : scene.id === 22 ? '#451a03' : '#84a955'}
          opacity="0.88"
        />
        {/* Foreground ground */}
        <path
          d="M0 265 Q240 235 500 262 T800 250 L800 320 L0 320 Z"
          fill={isNightOrDark ? '#1e293b' : scene.id === 22 ? '#291509' : '#58812d'}
        />

        {/* Scene 1: Desa tepi hutan & cahaya dewa menyelimuti pertemuan */}
        {scene.id === 1 && (
          <g>
            {/* Village thatched huts */}
            <g opacity="0.78">
              <polygon points="120,210 155,180 190,210" fill="#7c522c" />
              <rect x="130" y="210" width="50" height="32" fill="#9a6b3e" />
              <polygon points="605,212 640,184 675,212" fill="#7c522c" />
              <rect x="615" y="212" width="50" height="30" fill="#9a6b3e" />
            </g>
            {/* Mystical golden-cyan descending aura */}
            <g className="animate-sunbeam">
              <polygon points="400,25 270,295 530,295" fill="#fde047" opacity="0.16" />
              <ellipse cx="400" cy="180" rx="145" ry="62" fill="#fef08a" opacity="0.14" />
            </g>
            <circle cx="330" cy="135" r="4" fill="#fef08a" className="animate-float-slow" />
            <circle
              cx="468"
              cy="120"
              r="3.5"
              fill="#a5f3fc"
              className="animate-float-slow"
              style={{ animationDelay: '0.8s' }}
            />
            <circle
              cx="402"
              cy="98"
              r="4.5"
              fill="#fde047"
              className="animate-float-slow"
              style={{ animationDelay: '1.4s' }}
            />
          </g>
        )}

        {/* Scene 2: Sunbeams + warm golden birth sparkles */}
        {scene.id === 2 && (
          <g>
            <circle cx="320" cy="130" r="4" fill="#fef08a" className="animate-spark" />
            <circle
              cx="485"
              cy="125"
              r="4.5"
              fill="#fde047"
              className="animate-spark"
              style={{ animationDelay: '0.5s' }}
            />
            <circle
              cx="402"
              cy="92"
              r="3.5"
              fill="#fef9c3"
              className="animate-spark"
              style={{ animationDelay: '0.9s' }}
            />
          </g>
        )}

        {/* Scene 3: Dense forest trees & rolling merchant cart in distance */}
        {scene.id === 3 && (
          <g>
            {/* Extra forest silhouettes */}
            <g className="animate-sway-gentle" opacity="0.85">
              <rect x="132" y="160" width="14" height="92" fill="#432818" />
              <circle cx="139" cy="144" r="34" fill="#14532d" />
              <rect x="646" y="155" width="14" height="96" fill="#432818" />
              <circle cx="653" cy="140" r="36" fill="#14532d" />
            </g>
            {/* Passing wooden merchant cart */}
            <g className="animate-cart-roll" opacity="0.92">
              <g transform="translate(220, 198)">
                <rect x="0" y="10" width="76" height="28" rx="4" fill="#854d0e" stroke="#422006" strokeWidth="2" />
                <rect x="8" y="-2" width="24" height="14" rx="2" fill="#eab308" stroke="#713f12" strokeWidth="1.5" />
                <rect x="38" y="0" width="26" height="12" rx="2" fill="#f59e0b" stroke="#713f12" strokeWidth="1.5" />
                <circle cx="18" cy="40" r="10" fill="#451a03" stroke="#d97706" strokeWidth="2" />
                <circle cx="60" cy="40" r="10" fill="#451a03" stroke="#d97706" strokeWidth="2" />
              </g>
            </g>
          </g>
        )}

        {/* Scene 4: Meadow duel clashes transitioning into peaceful aura rings */}
        {scene.id === 4 && (
          <g>
            {/* Crossed sword flash */}
            <g transform="translate(400, 128)" className="animate-clash-spark">
              <line x1="-26" y1="22" x2="26" y2="-22" stroke="#475569" strokeWidth="5" strokeLinecap="round" />
              <line x1="-26" y1="-22" x2="26" y2="22" stroke="#64748b" strokeWidth="5" strokeLinecap="round" />
              <circle cx="0" cy="0" r="9" fill="#fde047" />
            </g>
            {/* Calming zen aura around Pertapa Lohgawe */}
            <circle
              cx="455"
              cy="195"
              r="42"
              fill="none"
              stroke="#10b981"
              strokeWidth="2.5"
              className="animate-aura-expand"
            />
            <circle
              cx="455"
              cy="195"
              r="42"
              fill="none"
              stroke="#34d399"
              strokeWidth="2"
              className="animate-aura-expand"
              style={{ animationDelay: '1.2s' }}
            />
          </g>
        )}

        {/* Scene 5: Royal Tumapel wedding gapura, swaying lanterns & celebratory petals */}
        {scene.id === 5 && (
          <g>
            {/* Wedding floral arch / gapura */}
            <path d="M270 250 L270 105 Q400 45 530 105 L530 250" fill="none" stroke="#b45309" strokeWidth="10" />
            <path d="M282 250 L282 112 Q400 58 518 112 L518 250" fill="none" stroke="#fbbf24" strokeWidth="4" strokeDasharray="8 6" />
            {/* Swaying wedding lanterns */}
            <g transform="translate(270, 118)" className="animate-sway-gentle">
              <ellipse cx="0" cy="14" rx="11" ry="14" fill="#ef4444" stroke="#fbbf24" strokeWidth="2" />
            </g>
            <g transform="translate(530, 118)" className="animate-sway-gentle">
              <ellipse cx="0" cy="14" rx="11" ry="14" fill="#ef4444" stroke="#fbbf24" strokeWidth="2" />
            </g>
            {/* Falling flower petals */}
            <ellipse cx="220" cy="30" rx="5" ry="3" fill="#fb7185" className="animate-petal-fall" />
            <ellipse cx="340" cy="15" rx="5" ry="3" fill="#facc15" className="animate-petal-fall" style={{ animationDelay: '1.1s' }} />
            <ellipse cx="465" cy="24" rx="5" ry="3" fill="#f472b6" className="animate-petal-fall" style={{ animationDelay: '2.2s' }} />
            <ellipse cx="585" cy="18" rx="5" ry="3" fill="#fbbf24" className="animate-petal-fall" style={{ animationDelay: '3.1s' }} />
          </g>
        )}

        {/* Scene 6: Gerbang istana Tumapel & panji pengawal berkibar */}
        {scene.id === 6 && (
          <g>
            <g transform="translate(260, 75)" opacity="0.9">
              <rect x="0" y="65" width="42" height="120" fill="#78716c" stroke="#44403c" strokeWidth="2" />
              <rect x="238" y="65" width="42" height="120" fill="#78716c" stroke="#44403c" strokeWidth="2" />
              <polygon points="-8,65 21,28 50,65" fill="#57534e" />
              <polygon points="230,65 259,28 288,65" fill="#57534e" />
              <rect x="42" y="90" width="196" height="95" fill="#a8a29e" opacity="0.35" />
            </g>
            {/* Fluttering palace banners */}
            <g transform="translate(281, 45)">
              <rect x="-2" y="0" width="4" height="65" fill="#451a03" />
              <polygon points="2,4 42,14 2,26" fill="#dc2626" className="animate-banner-wave" />
            </g>
            <g transform="translate(519, 45)">
              <rect x="-2" y="0" width="4" height="65" fill="#451a03" />
              <polygon points="2,4 42,14 2,26" fill="#d97706" className="animate-banner-wave" />
            </g>
          </g>
        )}

        {/* Scene 7: Meteor crater glow on ground */}
        {scene.id === 7 && (
          <g>
            <ellipse cx="490" cy="260" rx="52" ry="12" fill="#38bdf8" opacity="0.28" className="animate-spark" />
            <ellipse cx="490" cy="260" rx="26" ry="7" fill="#fde047" opacity="0.45" className="animate-spark" />
          </g>
        )}

        {/* Scene 8: Bengkel Empu Gandring — tungku api, paron, besi membara yang ditempa & percikan bara */}
        {scene.id === 8 && (
          <g>
            {/* Glowing furnace */}
            <path d="M150 258 L150 185 Q195 148 240 185 L240 258 Z" fill="#44403c" stroke="#1c1917" strokeWidth="3" />
            <path d="M169 258 L169 205 Q195 182 221 205 L221 258 Z" fill="#ea580c" className="animate-fire-flicker" />
            <path d="M181 258 L181 220 Q195 202 209 220 L209 258 Z" fill="#fde047" className="animate-fire-flicker" />
            {/* Anvil (Paron) & glowing hot iron billet right under Empu Gandring's hammer */}
            <path
              d="M366 236 L444 236 L432 252 L448 264 L362 264 L378 252 Z"
              fill="#334155"
              stroke="#0f172a"
              strokeWidth="2.2"
            />
            <rect x="380" y="229" width="44" height="8" rx="3" fill="#f97316" stroke="#fef08a" strokeWidth="1.8" className="animate-fire-flicker" />
            <line x1="384" y1="233" x2="420" y2="233" stroke="#fef9c3" strokeWidth="2.5" strokeLinecap="round" className="animate-spark" />
            {/* Rising smoke wisps */}
            <circle cx="195" cy="145" r="14" fill="#94a3b8" className="animate-smoke-rise" />
            <circle cx="207" cy="135" r="11" fill="#cbd5e1" className="animate-smoke-rise" style={{ animationDelay: '1.1s' }} />
            {/* Flying forge embers from hammer impact */}
            <circle cx="388" cy="214" r="3.2" fill="#fde047" className="animate-spark-fly" />
            <circle cx="404" cy="210" r="2.8" fill="#fb923c" className="animate-spark-fly" style={{ animationDelay: '0.45s' }} />
            <circle cx="418" cy="214" r="3" fill="#facc15" className="animate-spark-fly" style={{ animationDelay: '0.9s' }} />
          </g>
        )}

        {/* Scene 9: Menguji kesaktian keris di bukit — sinar menyilaukan dari bilah keris */}
        {scene.id === 9 && (
          <g transform="translate(400, 128)">
            <g className="animate-ray-rotate">
              <polygon points="0,-78 -10,-14 10,-14" fill="#fef08a" opacity="0.65" />
              <polygon points="0,78 -10,14 10,14" fill="#fef08a" opacity="0.65" />
              <polygon points="-78,0 -14,-10 -14,10" fill="#7dd3fc" opacity="0.65" />
              <polygon points="78,0 14,-10 14,10" fill="#7dd3fc" opacity="0.65" />
              <polygon points="-55,-55 -4,-16 -16,-4" fill="#fde047" opacity="0.55" />
              <polygon points="55,55 4,16 16,4" fill="#fde047" opacity="0.55" />
            </g>
            {/* Glowing Kris Silhouette */}
            <path
              d="M0 -42 C6 -30 -6 -18 5 -6 C-5 6 5 18 0 32 L-7 32 L0 44 L7 32 L0 32"
              fill="#e2e8f0"
              stroke="#38bdf8"
              strokeWidth="2.5"
              className="animate-spark"
            />
          </g>
        )}

        {/* Scene 10: Malam kelam penuh petir saat Ken Arok menusuk Tunggul Ametung */}
        {scene.id === 10 && (
          <g>
            <ellipse cx="400" cy="215" rx="95" ry="38" fill="#dc2626" opacity="0.18" className="animate-aura-expand" />
          </g>
        )}

        {/* Scene 11: Penobatan Raja Tumapel — mahkota keemasan memancarkan cahaya */}
        {scene.id === 11 && (
          <g>
            <g transform="translate(345, 95)" opacity="0.85">
              <rect x="10" y="110" width="90" height="45" fill="#78716c" stroke="#44403c" strokeWidth="2" />
              <rect x="24" y="68" width="62" height="42" fill="#8c7b6b" stroke="#44403c" strokeWidth="2" />
              <polygon points="32,68 55,22 78,68" fill="#57534e" stroke="#44403c" strokeWidth="2" />
            </g>
            <g transform="translate(400, 74)">
              <circle cx="0" cy="0" r="52" fill="#fde047" opacity="0.22" className="animate-sunbeam" />
              <g className="animate-ray-rotate">
                <line x1="0" y1="-58" x2="0" y2="58" stroke="#fef08a" strokeWidth="3" opacity="0.55" />
                <line x1="-58" y1="0" x2="58" y2="0" stroke="#fef08a" strokeWidth="3" opacity="0.55" />
              </g>
              {/* Golden Crown */}
              <polygon points="-24,14 -28,-12 -10,2 0,-18 10,2 28,-12 24,14" fill="#facc15" stroke="#92400e" strokeWidth="2.2" />
              <circle cx="0" cy="4" r="4" fill="#ef4444" />
            </g>
          </g>
        )}

        {/* Scene 12: Pertempuran Desa Ganter — panji Tumapel & Kediri serta benturan pedang */}
        {scene.id === 12 && (
          <g>
            <g transform="translate(220, 70)">
              <rect x="-2" y="0" width="4" height="120" fill="#451a03" />
              <polygon points="2,6 54,18 2,34" fill="#b91c1c" className="animate-banner-wave" />
            </g>
            <g transform="translate(580, 70)">
              <rect x="-2" y="0" width="4" height="120" fill="#451a03" />
              <polygon points="2,6 54,18 2,34" fill="#1d4ed8" className="animate-banner-wave" />
            </g>
            <g transform="translate(400, 122)" className="animate-clash-spark">
              <line x1="-32" y1="26" x2="32" y2="-26" stroke="#334155" strokeWidth="6" strokeLinecap="round" />
              <line x1="-32" y1="-26" x2="32" y2="26" stroke="#475569" strokeWidth="6" strokeLinecap="round" />
              <polygon points="0,-16 5,-4 17,0 5,4 0,16 -5,4 -17,0 -5,-4" fill="#fde047" />
            </g>
          </g>
        )}

        {/* Scene 13: Cahaya meredup di dalam istana saat Anusapati melihat keris Empu Gandring */}
        {scene.id === 13 && (
          <g>
            {/* Palace pillars */}
            <rect x="115" y="45" width="26" height="215" fill="#44403c" />
            <rect x="659" y="45" width="26" height="215" fill="#44403c" />
            {/* Flickering torch on pillar */}
            <ellipse cx="152" cy="118" rx="9" ry="14" fill="#f97316" className="animate-fire-flicker" />
            <ellipse cx="152" cy="120" rx="5" ry="8" fill="#fef08a" className="animate-fire-flicker" />
            {/* Revealed ominous keris silhouette in spotlight */}
            <g transform="translate(400, 118)">
              <circle cx="0" cy="0" r="46" fill="#fef08a" opacity="0.14" className="animate-sunbeam" />
              <path
                d="M0 -30 C5 -18 -5 -10 4 0 C-4 10 4 18 0 26"
                fill="none"
                stroke="#cbd5e1"
                strokeWidth="4.5"
                strokeLinecap="round"
              />
              <line x1="-10" y1="26" x2="10" y2="26" stroke="#d97706" strokeWidth="4" />
            </g>
          </g>
        )}

        {/* Scene 14: Kutukan keris di malam hening — kabut ungu-merah & keris berkilau */}
        {scene.id === 14 && (
          <g>
            <g transform="translate(345, 95)" opacity="0.65">
              <rect x="10" y="110" width="90" height="45" fill="#475569" />
              <rect x="24" y="68" width="62" height="42" fill="#334155" />
              <polygon points="32,68 55,22 78,68" fill="#1e293b" />
            </g>
            <circle cx="400" cy="120" r="56" fill="none" stroke="#ef4444" strokeWidth="2.5" className="animate-aura-expand" />
            <circle cx="400" cy="120" r="56" fill="none" stroke="#a855f7" strokeWidth="2" className="animate-aura-expand" style={{ animationDelay: '1.1s' }} />
            <path d="M400 84 C405 96 395 104 404 114 C396 124 404 134 400 144" fill="none" stroke="#fca5a5" strokeWidth="4" strokeLinecap="round" className="animate-spark" />
          </g>
        )}

        {/* Scene 15: Sorot mata Tohjaya dari balik tirai istana */}
        {scene.id === 15 && (
          <g>
            {/* Heavy palace curtains */}
            <path d="M0 0 L150 0 Q120 145 165 320 L0 320 Z" fill="#450a0a" opacity="0.88" />
            <path d="M800 0 L650 0 Q680 145 635 320 L800 320 Z" fill="#450a0a" opacity="0.88" />
            {/* Piercing glinting eyes peering from shadow curtain */}
            <g transform="translate(115, 112)" className="animate-eye-glint">
              <ellipse cx="-14" cy="0" rx="8" ry="4" fill="#fbbf24" />
              <ellipse cx="14" cy="0" rx="8" ry="4" fill="#fbbf24" />
              <circle cx="-13" cy="0" r="2.2" fill="#7f1d1d" />
              <circle cx="15" cy="0" r="2.2" fill="#7f1d1d" />
            </g>
          </g>
        )}

        {/* Scene 16: Candi Kidal makam Anusapati, hembusan angin & daun gugur */}
        {scene.id === 16 && (
          <g>
            {/* Candi Kidal Memorial */}
            <g transform="translate(345, 92)" opacity="0.92">
              <rect x="10" y="110" width="90" height="45" fill="#78716c" stroke="#44403c" strokeWidth="2" />
              <rect x="24" y="68" width="62" height="42" fill="#8c7b6b" stroke="#44403c" strokeWidth="2" />
              <polygon points="32,68 55,22 78,68" fill="#57534e" stroke="#44403c" strokeWidth="2" />
              <rect x="45" y="120" width="20" height="35" fill="#292524" />
            </g>
            {/* Wind streaks */}
            <path d="M120 110 Q210 96 290 112" fill="none" stroke="#ffffff" strokeWidth="2.5" strokeLinecap="round" opacity="0.55" className="animate-wind-sweep" />
            <path d="M180 155 Q275 142 365 156" fill="none" stroke="#fef3c7" strokeWidth="2" strokeLinecap="round" opacity="0.45" className="animate-wind-sweep" style={{ animationDelay: '1.3s' }} />
            {/* Falling leaves */}
            <ellipse cx="220" cy="40" rx="6" ry="3" fill="#d97706" className="animate-leaf-fall" />
            <ellipse cx="360" cy="25" rx="6" ry="3" fill="#b45309" className="animate-leaf-fall" style={{ animationDelay: '1.1s' }} />
            <ellipse cx="510" cy="35" rx="6" ry="3" fill="#ca8a04" className="animate-leaf-fall" style={{ animationDelay: '2.3s' }} />
          </g>
        )}

        {/* Scene 17: Peta jalur pelarian keluar kota Tumapel */}
        {scene.id === 17 && (
          <g>
            <rect x="170" y="42" width="460" height="145" rx="14" fill="#fef3c7" opacity="0.32" stroke="#92400e" strokeWidth="2" />
            <path
              d="M210 148 Q315 70 410 124 T600 84"
              fill="none"
              stroke="#b91c1c"
              strokeWidth="4.5"
              strokeDasharray="10 8"
              strokeLinecap="round"
              className="animate-route-dash"
            />
            <circle cx="210" cy="148" r="7" fill="#dc2626" className="animate-beacon-pulse" />
            <circle cx="600" cy="84" r="7" fill="#059669" className="animate-beacon-pulse" />
            {/* Pursuit dust puffs */}
            <circle cx="290" cy="245" r="14" fill="#fef3c7" opacity="0.45" className="animate-smoke-rise" />
            <circle cx="325" cy="250" r="11" fill="#fde68a" opacity="0.4" className="animate-smoke-rise" style={{ animationDelay: '0.8s' }} />
          </g>
        )}

        {/* Scene 18: Gerobak kayu persembunyian & kaki pengawal berlari melewati gerobak */}
        {scene.id === 18 && (
          <g>
            {/* Rustic hiding cart (gerobak kayu) */}
            <g transform="translate(110, 178)">
              <rect x="0" y="14" width="110" height="44" rx="5" fill="#78350f" stroke="#451a03" strokeWidth="2.5" />
              <line x1="25" y1="14" x2="25" y2="58" stroke="#451a03" strokeWidth="2" />
              <line x1="55" y1="14" x2="55" y2="58" stroke="#451a03" strokeWidth="2" />
              <line x1="85" y1="14" x2="85" y2="58" stroke="#451a03" strokeWidth="2" />
              <circle cx="24" cy="62" r="14" fill="#451a03" stroke="#d97706" strokeWidth="2.5" />
              <circle cx="88" cy="62" r="14" fill="#451a03" stroke="#d97706" strokeWidth="2.5" />
            </g>
            {/* Patrol guard legs & spears running swiftly past */}
            <g className="animate-patrol-run" opacity="0.72">
              <g transform="translate(260, 195)">
                <line x1="12" y1="-35" x2="12" y2="42" stroke="#cbd5e1" strokeWidth="2.5" />
                <polygon points="12,-46 8,-33 16,-33" fill="#e2e8f0" />
                <rect x="0" y="10" width="10" height="28" rx="3" fill="#0f172a" />
                <rect x="14" y="12" width="10" height="26" rx="3" fill="#1e293b" />
                <ellipse cx="14" cy="4" rx="22" ry="8" fill="#fef08a" opacity="0.22" />
              </g>
            </g>
          </g>
        )}

        {/* Scene 19: Pertempuran di gerbang istana — asap pertempuran, panah & pedang */}
        {scene.id === 19 && (
          <g>
            <g transform="translate(345, 95)" opacity="0.9">
              <rect x="10" y="110" width="90" height="45" fill="#78716c" stroke="#44403c" strokeWidth="2" />
              <rect x="24" y="68" width="62" height="42" fill="#8c7b6b" stroke="#44403c" strokeWidth="2" />
              <polygon points="32,68 55,22 78,68" fill="#57534e" stroke="#44403c" strokeWidth="2" />
            </g>
            {/* Battle smoke plumes */}
            <circle cx="320" cy="175" r="18" fill="#64748b" className="animate-smoke-rise" />
            <circle cx="475" cy="170" r="20" fill="#475569" className="animate-smoke-rise" style={{ animationDelay: '1.1s' }} />
            {/* Flying arrows */}
            <g className="animate-arrow-fly">
              <line x1="220" y1="125" x2="275" y2="108" stroke="#1e293b" strokeWidth="2.5" />
              <polygon points="275,108 265,105 268,114" fill="#991b1b" />
            </g>
            <g className="animate-arrow-fly" style={{ animationDelay: '0.9s' }}>
              <line x1="250" y1="150" x2="305" y2="133" stroke="#1e293b" strokeWidth="2.5" />
              <polygon points="305,133 295,130 298,139" fill="#991b1b" />
            </g>
          </g>
        )}

        {/* Scene 20: Masa Keemasan Singasari — panen raya di bawah mahkota keemasan */}
        {scene.id === 20 && (
          <g>
            <g transform="translate(400, 74)">
              <circle cx="0" cy="0" r="54" fill="#fde047" opacity="0.28" className="animate-sunbeam" />
              <polygon points="-24,14 -28,-12 -10,2 0,-18 10,2 28,-12 24,14" fill="#facc15" stroke="#92400e" strokeWidth="2.2" />
            </g>
            {/* Golden swaying rice stalks */}
            <g className="animate-sway-gentle">
              <path d="M130 270 Q138 232 152 222" fill="none" stroke="#ca8a04" strokeWidth="4" strokeLinecap="round" />
              <path d="M150 270 Q158 234 172 224" fill="none" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
              <path d="M640 270 Q632 232 618 222" fill="none" stroke="#ca8a04" strokeWidth="4" strokeLinecap="round" />
              <path d="M660 270 Q652 234 638 224" fill="none" stroke="#eab308" strokeWidth="4" strokeLinecap="round" />
            </g>
            {/* Joyful golden harvest confetti */}
            <circle cx="240" cy="24" r="4" fill="#facc15" className="animate-petal-fall" />
            <circle cx="380" cy="18" r="4" fill="#fb7185" className="animate-petal-fall" style={{ animationDelay: '1.2s' }} />
            <circle cx="530" cy="22" r="4" fill="#34d399" className="animate-petal-fall" style={{ animationDelay: '2.1s' }} />
          </g>
        )}

        {/* Scene 21: Kertanegara & Ekspedisi Pamalayu — Peta Nusantara dari Sumatra, Sunda, Bali, Kalimantan hingga Maluku */}
        {scene.id === 21 && (
          <g>
            {/* Stylized Nusantara Parchment Backdrop */}
            <rect
              x="120"
              y="32"
              width="560"
              height="164"
              rx="14"
              fill="#fef3c7"
              opacity="0.34"
              stroke="#b45309"
              strokeWidth="2"
            />
            {/* Expedition sea route lines */}
            <path
              d="M195 82 Q285 130 335 138 Q390 144 432 146 M335 138 Q388 86 420 82 M432 146 Q518 124 612 96"
              fill="none"
              stroke="#b45309"
              strokeWidth="2"
              strokeDasharray="6 5"
              opacity="0.85"
            />

            {/* Sumatra */}
            <path
              d="M148 54 Q172 48 198 76 Q226 102 246 124 Q230 132 204 114 Q174 92 145 66 Z"
              fill="#eab308"
              stroke="#78350f"
              strokeWidth="1.8"
            />
            <text x="190" y="96" textAnchor="middle" fill="#451a03" fontSize="11" fontWeight="bold">
              Sumatra
            </text>

            {/* Sunda & Jawa */}
            <path
              d="M255 130 Q320 124 398 134 L394 148 Q318 144 252 144 Z"
              fill="#f59e0b"
              stroke="#78350f"
              strokeWidth="1.8"
            />
            <text x="292" y="159" textAnchor="middle" fill="#451a03" fontSize="11" fontWeight="bold">
              Sunda
            </text>

            {/* Bali */}
            <ellipse cx="424" cy="143" rx="14" ry="7" fill="#f59e0b" stroke="#78350f" strokeWidth="1.8" />
            <text x="424" y="162" textAnchor="middle" fill="#451a03" fontSize="10.5" fontWeight="bold">
              Bali
            </text>

            {/* Kalimantan */}
            <path
              d="M352 52 Q394 42 436 58 Q448 82 430 104 Q392 110 362 96 Q344 76 352 52 Z"
              fill="#eab308"
              stroke="#78350f"
              strokeWidth="1.8"
            />
            <text x="394" y="82" textAnchor="middle" fill="#451a03" fontSize="11" fontWeight="bold">
              Kalimantan
            </text>

            {/* Sulawesi (connecting bridge) */}
            <path
              d="M484 68 Q505 60 518 76 Q504 88 514 106 Q495 108 488 92 Z"
              fill="#fbbf24"
              stroke="#78350f"
              strokeWidth="1.4"
              opacity="0.85"
            />

            {/* Maluku */}
            <g fill="#eab308" stroke="#78350f" strokeWidth="1.6">
              <circle cx="576" cy="76" r="10" />
              <circle cx="604" cy="88" r="9" />
              <circle cx="588" cy="108" r="8" />
              <circle cx="624" cy="104" r="8" />
            </g>
            <text x="598" y="132" textAnchor="middle" fill="#451a03" fontSize="11" fontWeight="bold">
              Maluku
            </text>

            {/* Glowing beacons across Nusantara */}
            <circle cx="192" cy="80" r="6" fill="#fef08a" className="animate-beacon-pulse" />
            <circle cx="290" cy="136" r="6" fill="#fde047" className="animate-beacon-pulse" style={{ animationDelay: '0.35s' }} />
            <circle cx="424" cy="143" r="5" fill="#fef08a" className="animate-beacon-pulse" style={{ animationDelay: '0.7s' }} />
            <circle cx="394" cy="72" r="6" fill="#fde047" className="animate-beacon-pulse" style={{ animationDelay: '1.05s' }} />
            <circle cx="598" cy="92" r="6" fill="#fef08a" className="animate-beacon-pulse" style={{ animationDelay: '1.4s' }} />

            {/* Sailing Pamalayu expedition ship */}
            <g className="animate-ship-sail">
              <g transform="translate(330, 166)">
                <path d="M0 14 L44 14 L36 24 L8 24 Z" fill="#78350f" />
                <line x1="21" y1="-10" x2="21" y2="14" stroke="#451a03" strokeWidth="2.5" />
                <polygon points="21,-8 41,9 21,11" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
              </g>
            </g>
          </g>
        )}

        {/* Scene 22: Pemberontakan Jayakatwang — benteng dikepung asap & kobaran api */}
        {scene.id === 22 && (
          <g>
            <g transform="translate(345, 95)" opacity="0.88">
              <rect x="10" y="110" width="90" height="45" fill="#57534e" stroke="#292524" strokeWidth="2" />
              <rect x="24" y="68" width="62" height="42" fill="#44403c" stroke="#292524" strokeWidth="2" />
              <polygon points="32,68 55,22 78,68" fill="#292524" />
            </g>
            {/* Animated flickering flames */}
            <path d="M180 262 Q196 205 215 245 Q232 195 250 262 Z" fill="#ea580c" className="animate-fire-flicker" />
            <path d="M195 262 Q212 222 232 262 Z" fill="#facc15" className="animate-fire-flicker" />
            <path d="M550 262 Q568 198 588 242 Q605 192 625 262 Z" fill="#dc2626" className="animate-fire-flicker" />
            <path d="M568 262 Q586 220 606 262 Z" fill="#fde047" className="animate-fire-flicker" />
            {/* Rising siege smoke & sparks */}
            <circle cx="215" cy="180" r="18" fill="#1c1917" className="animate-smoke-rise" />
            <circle cx="585" cy="175" r="20" fill="#1c1917" className="animate-smoke-rise" style={{ animationDelay: '0.9s' }} />
            <circle cx="220" cy="215" r="3" fill="#fde047" className="animate-spark-fly" />
            <circle cx="580" cy="210" r="3" fill="#fb923c" className="animate-spark-fly" style={{ animationDelay: '0.7s' }} />
          </g>
        )}

        {/* Scene 23: Kerajaan Singasari runtuh di kiri sementara Raden Wijaya menuju fajar harapan Majapahit */}
        {scene.id === 23 && (
          <g>
            {/* Collapsing / Fallen Singasari Kingdom Ruins on left */}
            <g transform="translate(135, 118)">
              {/* Broken palace pillars */}
              <polygon points="10,145 28,145 26,86 14,94" fill="#57534e" stroke="#292524" strokeWidth="2" />
              <polygon points="215,145 232,145 230,96 218,88" fill="#57534e" stroke="#292524" strokeWidth="2" />
              {/* Cracked & tilted Singasari Candi */}
              <g transform="rotate(-8, 120, 130)">
                <rect x="65" y="102" width="110" height="44" fill="#44403c" stroke="#1c1917" strokeWidth="2" />
                <rect x="82" y="64" width="76" height="38" fill="#57534e" stroke="#1c1917" strokeWidth="2" />
                {/* Broken jagged roof top */}
                <polygon points="88,64 108,28 122,45 138,24 152,64" fill="#292524" stroke="#1c1917" strokeWidth="2" />
                {/* Cracks across masonry */}
                <polyline points="118,45 110,75 124,95 114,132" fill="none" stroke="#1c1917" strokeWidth="2.5" />
                <polyline points="142,68 134,88 144,104" fill="none" stroke="#1c1917" strokeWidth="2" />
              </g>
              {/* Fallen rubble stones & toppled finial */}
              <rect x="40" y="138" width="24" height="14" rx="2" transform="rotate(14 52 145)" fill="#57534e" stroke="#292524" strokeWidth="1.8" />
              <polygon points="175,146 196,128 208,148" fill="#44403c" stroke="#292524" strokeWidth="1.8" />
              <rect x="148" y="142" width="22" height="12" rx="2" transform="rotate(-12 159 148)" fill="#78716c" stroke="#292524" strokeWidth="1.8" />
              {/* Rising smoke & dying embers from the ruins */}
              <circle cx="95" cy="48" r="16" fill="#475569" opacity="0.55" className="animate-smoke-rise" />
              <circle cx="145" cy="36" r="19" fill="#334155" opacity="0.5" className="animate-smoke-rise" style={{ animationDelay: '1s' }} />
              <circle cx="110" cy="112" r="3.2" fill="#f97316" className="animate-spark-fly" />
              <circle cx="155" cy="122" r="2.8" fill="#fde047" className="animate-spark-fly" style={{ animationDelay: '0.6s' }} />
            </g>

            {/* Hopeful golden motes toward sunrise on right */}
            <circle cx="520" cy="165" r="3.5" fill="#fef08a" className="animate-float-slow" />
            <circle cx="605" cy="140" r="4" fill="#fde047" className="animate-float-slow" style={{ animationDelay: '0.8s' }} />
            <circle cx="660" cy="185" r="3" fill="#fef9c3" className="animate-float-slow" style={{ animationDelay: '1.5s' }} />
          </g>
        )}

        {/* Swaying Trees (left & right) */}
        <g className="animate-sway-gentle">
          <rect x="46" y="175" width="12" height="80" fill="#6b4226" />
          <circle cx="52" cy="160" r="28" fill={treeFillMain} />
          <circle cx="38" cy="175" r="20" fill={treeFillAccent} />
        </g>

        <g className="animate-sway-gentle">
          <rect x="735" y="182" width="12" height="75" fill="#6b4226" />
          <circle cx="741" cy="166" r="26" fill={treeFillMain} />
          <circle cx="758" cy="180" r="18" fill={treeFillAccent} />
        </g>
      </svg>

      {/* Scene 7 Meteor animation (slow-motion meteor streaking across night sky) */}
      {scene.id === 7 && (
        <div className="absolute top-6 right-28 animate-meteor pointer-events-none">
          <div className="w-24 h-2 bg-gradient-to-l from-amber-300 via-sky-300 to-transparent rounded-full rotate-[-35deg]" />
          <div className="w-5 h-5 -mt-3 rounded-full bg-slate-700 border-2 border-sky-300 shadow-[0_0_16px_#38bdf8]" />
        </div>
      )}

      {/* Scene 8 Forge Sparks overlay */}
      {scene.id === 8 && (
        <div className="absolute bottom-24 left-1/2 -translate-x-1/2 flex gap-3 pointer-events-none">
          <span className="w-3 h-3 rounded-full bg-amber-400 animate-spark" />
          <span className="w-2.5 h-2.5 rounded-full bg-orange-500 animate-spark" />
          <span className="w-3 h-3 rounded-full bg-yellow-300 animate-spark" />
        </div>
      )}

      {/* Battle / War Effects Overlay (Adegan 4, 12, 17, 19, 22) */}
      {isBattleScene && (
        <div className="absolute inset-0 pointer-events-none">
          {/* Dynamic Crimson/Amber Combat Tension Vignette */}
          <div className="absolute inset-0 shadow-[inset_0_0_55px_rgba(220,38,38,0.55)] animate-battle-vignette" />

          {/* Animated Sword Slash Arcs, Shockwaves & Impact Sparks */}
          <svg
            viewBox="0 0 800 320"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
            aria-hidden="true"
          >
            {/* Left-to-right crescent slash */}
            <path
              d="M320 235 Q395 155 465 210 Q400 182 320 235 Z"
              fill="#fef08a"
              className="animate-slash-arc"
            />
            {/* Right-to-left crescent slash */}
            <path
              d="M480 225 Q405 148 335 202 Q405 174 480 225 Z"
              fill="#ffffff"
              className="animate-slash-arc"
              style={{ animationDelay: '0.65s' }}
            />

            {/* Impact shockwave rings */}
            <circle
              cx="400"
              cy="205"
              r="34"
              fill="none"
              stroke="#fbbf24"
              strokeWidth="3"
              className="animate-aura-expand"
            />
            <circle
              cx="400"
              cy="205"
              r="42"
              fill="none"
              stroke="#ef4444"
              strokeWidth="2.5"
              className="animate-aura-expand"
              style={{ animationDelay: '0.8s' }}
            />

            {/* Central clash impact star burst */}
            <g transform="translate(400, 205)" className="animate-clash-spark">
              <polygon
                points="0,-24 6,-7 24,0 6,7 0,24 -6,7 -24,0 -6,-7"
                fill="#fde047"
                stroke="#dc2626"
                strokeWidth="1.5"
              />
            </g>

            {/* Flying combat sparks & battlefield dust puffs */}
            <circle cx="355" cy="220" r="3.5" fill="#fde047" className="animate-spark-fly" />
            <circle cx="445" cy="218" r="3.5" fill="#fb923c" className="animate-spark-fly" style={{ animationDelay: '0.45s' }} />
            <circle cx="390" cy="235" r="3" fill="#ffffff" className="animate-spark-fly" style={{ animationDelay: '0.95s' }} />
            <circle cx="330" cy="275" r="14" fill="#fef3c7" opacity="0.4" className="animate-smoke-rise" />
            <circle cx="470" cy="275" r="14" fill="#fde68a" opacity="0.4" className="animate-smoke-rise" style={{ animationDelay: '1.1s' }} />
          </svg>
        </div>
      )}

      {/* Scene Era & Audio Cue Ribbon */}
      <div className="absolute top-3 left-3 right-3 flex items-center justify-between gap-2 pointer-events-none">
        <div className="px-3 py-1 rounded-lg bg-[#2b1d12]/80 text-amber-100 text-xs font-semibold">
          Adegan {scene.id} · {scene.era}
        </div>
        <div className="hidden sm:block px-3 py-1 rounded-lg bg-[#2b1d12]/70 text-amber-50/90 text-xs truncate max-w-xs">
          {scene.audioCue}
        </div>
      </div>

      {/* Characters Stage */}
      <div
        className={`absolute bottom-6 left-0 right-0 flex items-end justify-center px-6 ${
          scene.id === 10 || scene.id === 14 || scene.id === 15 ? 'gap-0 sm:gap-2' : 'gap-4 sm:gap-10'
        }`}
      >
        {scene.id === 2 ? (
          <button
            type="button"
            onClick={() => audioEngine.playSfx('baby_cry')}
            className="relative flex flex-col items-center animate-char-cradle cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-amber-400 rounded-2xl"
            title="Klik untuk mendengar suara tangisan bayi Ken Arok"
          >
            {/* Floating comic crying indicator */}
            <div className="absolute -top-3 right-0 px-2.5 py-0.5 rounded-full bg-sky-100 border-2 border-sky-400 text-sky-900 font-display text-[11px] font-bold shadow animate-cry-wave pointer-events-none">
              Oeeek! ~
            </div>
            <svg
              viewBox="0 0 150 140"
              className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-lg"
              role="img"
              aria-label="Ken Endok menggendong bayi Ken Arok yang sedang menangis"
            >
              {/* Ground shadow */}
              <ellipse cx="75" cy="131" rx="34" ry="5.5" fill="#000000" opacity="0.18" />

              {/* Feet & Javanese Sandals */}
              <rect x="57" y="114" width="11" height="12" rx="3" fill="#fad7bc" stroke="#3b2314" strokeWidth="2" />
              <rect x="82" y="114" width="11" height="12" rx="3" fill="#fad7bc" stroke="#3b2314" strokeWidth="2" />
              <rect x="54" y="124" width="16" height="4.5" rx="2" fill="#451a03" stroke="#3b2314" strokeWidth="1.4" />
              <rect x="80" y="124" width="16" height="4.5" rx="2" fill="#451a03" stroke="#3b2314" strokeWidth="1.4" />

              {/* Lower brown batik jarik matching Ken Umang / Ken Endok chibi */}
              <path d="M51 92 L99 92 L103 118 L47 118 Z" fill="#92400e" stroke="#3b2314" strokeWidth="2.2" />
              <g fill="#fde047" opacity="0.72">
                <polygon points="62,98 66,102 62,106 58,102" />
                <polygon points="75,98 79,102 75,106 71,102" />
                <polygon points="88,98 92,102 88,106 84,102" />
                <polygon points="68,107 72,111 68,115 64,111" />
                <polygon points="81,107 85,111 81,115 77,111" />
              </g>

              {/* Mother red-and-gold kemben */}
              <rect x="49" y="67" width="52" height="28" rx="10" fill="#dc2626" stroke="#3b2314" strokeWidth="2.2" />
              <rect x="50" y="69" width="50" height="5.5" rx="2" fill="#facc15" stroke="#3b2314" strokeWidth="1.5" />
              <rect x="50" y="67" width="8.5" height="27" rx="2" fill="#b91c1c" stroke="#3b2314" strokeWidth="1.4" />

              {/* Mother hair bun, long flowing hair & golden earrings */}
              <circle cx="75" cy="15" r="9.5" fill="#241a15" stroke="#3b2314" strokeWidth="2" />
              <path
                d="M49 42 C39 62, 41 92, 48 101 Q56 102 58 88 L58 50 Z"
                fill="#241a15"
                stroke="#3b2314"
                strokeWidth="2"
              />
              <path
                d="M101 42 C111 62, 109 92, 102 101 Q94 102 92 88 L92 50 Z"
                fill="#241a15"
                stroke="#3b2314"
                strokeWidth="2"
              />

              {/* Mother head (gently tilted toward baby) */}
              <g transform="rotate(-4, 75, 44)">
                <circle cx="75" cy="43" r="25" fill="#fad7bc" stroke="#3b2314" strokeWidth="2.5" />
                <circle cx="49" cy="46" r="2.5" fill="#fbbf24" stroke="#3b2314" strokeWidth="1.1" />
                <circle cx="101" cy="46" r="2.5" fill="#fbbf24" stroke="#3b2314" strokeWidth="1.1" />
                <path d="M50 41 C50 18, 100 18, 100 41 C92 29, 58 29, 50 41 Z" fill="#241a15" />
                {/* Loving eyes looking slightly down-right toward the crying baby */}
                <path d="M60 44 Q64 40 68 44" fill="none" stroke="#1e1b18" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M81 44 Q85 40 89 44" fill="none" stroke="#1e1b18" strokeWidth="2.3" strokeLinecap="round" />
                {/* Cheeks & gentle soothing smile */}
                <ellipse cx="58" cy="49" rx="3.8" ry="2.2" fill="#f43f5e" opacity="0.32" />
                <ellipse cx="92" cy="49" rx="3.8" ry="2.2" fill="#f43f5e" opacity="0.32" />
                <path d="M69 53 Q75 58 81 53" fill="none" stroke="#3b2314" strokeWidth="2.1" strokeLinecap="round" />
              </g>

              {/* Batik gendongan / sling across shoulder */}
              <path
                d="M53 68 C58 84, 88 98, 103 86 L99 95 C80 106, 54 92, 49 76 Z"
                fill="#d97706"
                stroke="#3b2314"
                strokeWidth="1.8"
              />

              {/* Cradled Crying Baby Ken Arok */}
              <g className="animate-char-baby-rock">
                {/* Swaddle body */}
                <rect
                  x="11"
                  y="14"
                  width="38"
                  height="22"
                  rx="11"
                  fill="#fef3c7"
                  stroke="#3b2314"
                  strokeWidth="2.2"
                />
                {/* Batik wrap band */}
                <path
                  d="M17 15 L25 35 M29 14 L36 36 M41 16 L45 33"
                  stroke="#f59e0b"
                  strokeWidth="2"
                  strokeLinecap="round"
                  opacity="0.7"
                />
                {/* Baby head */}
                <circle cx="15" cy="18" r="14" fill="#fde0c8" stroke="#3b2314" strokeWidth="2.2" />
                {/* Cute baby hair curl */}
                <path
                  d="M11 6 C14 1, 20 3, 18 7"
                  fill="none"
                  stroke="#1f1612"
                  strokeWidth="2.2"
                  strokeLinecap="round"
                />
                {/* Tightly squeezed crying eyes (> <) */}
                <path d="M8 15 L12.5 17.5 L8 20" fill="none" stroke="#1e1b18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
                <path d="M22 15 L17.5 17.5 L22 20" fill="none" stroke="#1e1b18" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />

                {/* Animated streaming blue teardrops */}
                <g className="animate-tear-left">
                  <path d="M7 18 C4 20 4 24 7 24 C10 24 10 20 7 18 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="0.9" />
                </g>
                <g className="animate-tear-right">
                  <path d="M23 18 C20 20 20 24 23 24 C26 24 26 20 23 18 Z" fill="#38bdf8" stroke="#0284c7" strokeWidth="0.9" />
                </g>

                {/* Rosy crying cheeks */}
                <ellipse cx="6.5" cy="21" rx="2.6" ry="1.6" fill="#f43f5e" opacity="0.45" />
                <ellipse cx="23.5" cy="21" rx="2.6" ry="1.6" fill="#f43f5e" opacity="0.45" />

                {/* Wide-open crying mouth */}
                <ellipse cx="15" cy="24" rx="3.4" ry="2.8" fill="#991b1b" stroke="#3b2314" strokeWidth="1.2" />
                <ellipse cx="15" cy="25.2" rx="1.8" ry="1.2" fill="#fb7185" />

                {/* Sound wave cry arcs beside baby */}
                <path
                  d="M-3 12 Q-7 18 -3 24"
                  fill="none"
                  stroke="#0284c7"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  className="animate-cry-wave"
                />
                <path
                  d="M-7 9 Q-12 18 -7 27"
                  fill="none"
                  stroke="#38bdf8"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  className="animate-cry-wave"
                  style={{ animationDelay: '0.4s' }}
                />
              </g>

              {/* Mother's cradling arms & hands around baby (gently rocking) */}
              <g className="animate-arm-cradle">
                <path
                  d="M49 73 C40 86, 48 98, 65 96"
                  fill="none"
                  stroke="#3b2314"
                  strokeWidth="12.5"
                  strokeLinecap="round"
                />
                <path
                  d="M101 73 C110 86, 102 98, 85 96"
                  fill="none"
                  stroke="#3b2314"
                  strokeWidth="12.5"
                  strokeLinecap="round"
                />
                <path
                  d="M49 73 C40 86, 48 98, 65 96"
                  fill="none"
                  stroke="#fad7bc"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <path
                  d="M101 73 C110 86, 102 98, 85 96"
                  fill="none"
                  stroke="#fad7bc"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
                <circle cx="66" cy="96" r="4.5" fill="#fad7bc" stroke="#3b2314" strokeWidth="1.8" />
                <circle cx="84" cy="96" r="4.5" fill="#fad7bc" stroke="#3b2314" strokeWidth="1.8" />
              </g>

              {/* Warm golden aura sparkles around cradled baby */}
              <circle cx="42" cy="64" r="2.2" fill="#fde047" />
              <circle cx="109" cy="60" r="2.5" fill="#fef08a" />
            </svg>
          </button>
        ) : (
          scene.characters.map((charId, idx) => {
            let animClass = 'animate-float-slow';
            let animDelay: string | undefined;

            switch (scene.id) {
              case 1:
                animClass = charId === 'tunggul_ametung' ? 'animate-char-approach-right' : 'animate-char-gentle-bow';
                break;
              case 3:
                animClass = 'animate-char-stealth-peek';
                break;
              case 4:
                animClass = charId === 'ken_arok' ? 'animate-char-lunge-right' : 'animate-char-zen-dodge';
                break;
              case 5:
                animClass = 'animate-char-royal-sway';
                animDelay = idx === 1 ? '0.6s' : undefined;
                break;
              case 6:
                animClass =
                  charId === 'ken_arok'
                    ? 'animate-char-march'
                    : charId === 'tunggul_ametung'
                      ? 'animate-char-nod-regal'
                      : 'animate-float-slow';
                break;
              case 7:
                animClass = 'animate-char-stargaze';
                break;
              case 8:
                animClass = charId === 'empu_gandring' ? 'animate-char-hammer' : 'animate-char-impatient-lean';
                break;
              case 9:
                animClass = 'animate-char-sword-swing';
                break;
              case 10:
                animClass = charId === 'ken_arok' ? 'animate-char-stab-thrust z-10' : 'animate-char-stab-recoil';
                break;
              case 11:
                animClass = 'animate-char-coronation-rise';
                animDelay = idx === 1 ? '0.4s' : undefined;
                break;
              case 12:
                animClass = idx === 0 ? 'animate-char-clash-left' : 'animate-char-clash-right';
                break;
              case 13:
                animClass =
                  charId === 'anusapati'
                    ? 'animate-char-stealth-peek'
                    : charId === 'ken_dedes'
                      ? 'animate-char-sorrow-sway'
                      : 'animate-char-tense-pulse';
                break;
              case 14:
                animClass = charId === 'anusapati' ? 'animate-char-stab-thrust z-10' : 'animate-char-stab-recoil';
                break;
              case 15:
                animClass = charId === 'tohjaya' ? 'animate-char-stab-thrust z-10' : 'animate-char-stab-recoil';
                break;
              case 16:
                animClass = 'animate-char-kneel-oath';
                break;
              case 17:
                animClass = charId === 'ranggawuni' ? 'animate-char-dash-escape' : 'animate-char-pursue';
                animDelay = idx === 2 ? '0.25s' : undefined;
                break;
              case 18:
                animClass = charId === 'lembu_ampal' ? 'animate-char-ally-join' : 'animate-char-crouch-hide';
                animDelay = idx === 1 ? '0.35s' : undefined;
                break;
              case 19:
                animClass = charId === 'tohjaya' ? 'animate-char-recoil' : 'animate-char-clash-left';
                animDelay = `${idx * 0.15}s`;
                break;
              case 20:
                animClass = 'animate-char-celebrate';
                animDelay = idx === 1 ? '0.35s' : undefined;
                break;
              case 21:
                animClass = charId === 'kertanegara' ? 'animate-char-command-sweep' : 'animate-char-nod-regal';
                break;
              case 22:
                animClass = idx === 0 ? 'animate-char-clash-left' : 'animate-char-clash-right';
                break;
              case 23:
                animClass = charId === 'raden_wijaya' ? 'animate-char-stride-hope' : 'animate-char-recoil';
                break;
              default:
                animClass = 'animate-float-slow';
            }

            let armMotion: ArmMotion = 'normal';
            if (isBattleScene || scene.id === 9 || scene.id === 10 || scene.id === 14 || scene.id === 15) {
              armMotion = 'battle';
            } else if (scene.id === 5 || scene.id === 11 || scene.id === 20 || scene.id === 21) {
              armMotion = 'celebrate';
            } else if (scene.id === 8) {
              armMotion = 'forge';
            } else if (scene.id === 3 || scene.id === 13 || scene.id === 18) {
              armMotion = 'stealth';
            }

            let pose: CharacterPose = 'default';
            if (scene.id === 8 && charId === 'empu_gandring') {
              pose = 'forge_hammer';
            } else if (scene.id === 9 && charId === 'ken_arok') {
              pose = 'hold_keris_up';
            } else if (scene.id === 10 && charId === 'ken_arok') {
              pose = 'thrust_keris_right';
            } else if (scene.id === 10 && charId === 'tunggul_ametung') {
              pose = 'stabbed';
            } else if (scene.id === 14 && charId === 'anusapati') {
              pose = 'thrust_keris_right';
            } else if (scene.id === 14 && charId === 'ken_arok') {
              pose = 'stabbed';
            } else if (scene.id === 15 && charId === 'tohjaya') {
              pose = 'thrust_keris_right';
            } else if (scene.id === 15 && charId === 'anusapati') {
              pose = 'hold_rooster';
            } else if (scene.id === 16 && charId === 'ranggawuni') {
              pose = 'oath_right_hand';
            }

            const isStabImpactVictim =
              (scene.id === 10 && charId === 'tunggul_ametung') ||
              (scene.id === 14 && charId === 'ken_arok') ||
              (scene.id === 15 && charId === 'anusapati');

            return (
              <div
                key={charId}
                className={`relative flex flex-col items-center ${animClass} ${
                  scene.id === 23 && charId === 'jayakatwang' ? 'opacity-70' : ''
                }`}
                style={animDelay ? { animationDelay: animDelay } : undefined}
              >
                {/* Story-specific character action highlights & impact effects */}
                {scene.id === 1 && charId === 'tunggul_ametung' && (
                  <div className="absolute -inset-2 rounded-full bg-amber-300/20 blur-sm animate-sunbeam pointer-events-none" />
                )}

                {isStabImpactVictim && (
                  <svg
                    viewBox="0 0 40 40"
                    className="absolute -left-2 top-11 w-10 h-10 pointer-events-none z-20 animate-stab-strike"
                    aria-hidden="true"
                  >
                    <polygon
                      points="20,2 24,14 37,14 27,22 31,35 20,27 9,35 13,22 3,14 16,14"
                      fill="#ef4444"
                      stroke="#fde047"
                      strokeWidth="1.8"
                    />
                  </svg>
                )}

                {scene.id === 3 && (
                  <svg
                    viewBox="0 0 100 32"
                    className="absolute -bottom-1 -inset-x-3 w-32 h-9 pointer-events-none z-10"
                    aria-hidden="true"
                  >
                    <circle cx="18" cy="22" r="12" fill="#14532d" />
                    <circle cx="38" cy="24" r="10" fill="#166534" />
                    <circle cx="62" cy="24" r="11" fill="#15803d" />
                    <circle cx="82" cy="22" r="12" fill="#14532d" />
                  </svg>
                )}

                {isBattleScene && (idx === 0 || scene.id === 12 || scene.id === 19 || scene.id === 22) && charId !== 'lembu_ampal' && (
                  <svg
                    viewBox="0 0 40 40"
                    className={`absolute top-6 w-8 h-8 drop-shadow pointer-events-none animate-prop-hammer ${
                      idx === 0 ? '-right-5 rotate-[20deg]' : '-left-5 -rotate-[25deg]'
                    }`}
                    aria-hidden="true"
                  >
                    <polygon points="18,2 22,2 23,26 17,26" fill="#e2e8f0" stroke="#1e293b" strokeWidth="1.5" />
                    <rect x="13" y="25" width="14" height="4" rx="1.5" fill="#d97706" stroke="#78350f" strokeWidth="1.2" />
                    <rect x="18" y="29" width="4" height="7" rx="1" fill="#78350f" />
                  </svg>
                )}

                <CharacterAvatar
                  id={charId}
                  armMotion={armMotion}
                  pose={pose}
                  className="w-24 h-28 sm:w-28 sm:h-32 drop-shadow-lg"
                />
              </div>
            );
          })
        )}
      </div>

      {/* Interactive Hotspot Button (Tabel 3.1 & 3.2) */}
      {scene.hotspot && (
        <button
          type="button"
          onClick={onHotspotClick}
          className={`absolute bottom-4 right-4 flex items-center gap-2 px-4 py-2.5 rounded-xl font-display text-sm font-semibold shadow-lg transition-all duration-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-400 ${
            hotspotFound
              ? 'bg-emerald-700 text-white hover:bg-emerald-600 border-2 border-emerald-300'
              : 'bg-amber-500 text-[#2b1d12] hover:bg-amber-400 border-2 border-amber-200 animate-bounce'
          }`}
        >
          <Sparkles className="w-4 h-4 shrink-0" />
          <span className="whitespace-nowrap">
            {hotspotFound ? 'Lihat Petunjuk Lagi' : scene.hotspot.label}
          </span>
        </button>
      )}
    </div>
  );
};
