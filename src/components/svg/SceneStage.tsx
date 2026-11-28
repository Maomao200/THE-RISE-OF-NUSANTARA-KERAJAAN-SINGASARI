import React from 'react';
import { Sparkles } from 'lucide-react';
import { StoryScene } from '../../types/game';
import { CharacterAvatar } from './CharacterAvatar';

interface SceneStageProps {
  scene: StoryScene;
  hotspotFound: boolean;
  onHotspotClick: () => void;
}

export const SceneStage: React.FC<SceneStageProps> = ({ scene, hotspotFound, onHotspotClick }) => {
  const isNightOrDark =
    scene.mood === 'dark' || scene.mood === 'mystery' || scene.id === 7;
  const isStorm =
    scene.id === 10 || scene.id === 14 || scene.id === 15;
  const isDawnHope = scene.id === 23;

  const skyGradient = isDawnHope
    ? 'from-slate-800 via-amber-700/75 to-amber-200'
    : scene.id === 22
      ? 'from-stone-950 via-red-950/90 to-orange-900/80'
      : isNightOrDark
        ? 'from-slate-900 via-slate-800 to-amber-950/80'
        : scene.mood === 'battle'
          ? 'from-amber-200 via-orange-200 to-rose-200'
          : scene.mood === 'royal' || scene.mood === 'joy'
            ? 'from-sky-300 via-amber-100 to-amber-200'
            : 'from-sky-300 via-sky-100 to-emerald-100';

  const treeFillMain = isNightOrDark ? '#1e3a2f' : '#4d7c0f';
  const treeFillAccent = isNightOrDark ? '#14532d' : '#65a30d';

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

      {/* Lightning flash on storm scenes (10, 14, 15) */}
      {isStorm && (
        <svg
          viewBox="0 0 100 100"
          className="absolute top-2 left-10 w-20 h-24 animate-lightning pointer-events-none"
          aria-hidden="true"
        >
          <polygon points="48,0 28,48 45,48 34,94 72,38 52,38" fill="#fef08a" />
        </svg>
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

        {/* Scene 8: Bengkel Empu Gandring — tungku api, paron, asap, dan percikan bara */}
        {scene.id === 8 && (
          <g>
            {/* Glowing furnace */}
            <path d="M165 258 L165 185 Q210 148 255 185 L255 258 Z" fill="#44403c" stroke="#1c1917" strokeWidth="3" />
            <path d="M184 258 L184 205 Q210 182 236 205 L236 258 Z" fill="#ea580c" className="animate-fire-flicker" />
            <path d="M196 258 L196 220 Q210 202 224 220 L224 258 Z" fill="#fde047" className="animate-fire-flicker" />
            {/* Anvil (Paron) & glowing blade silhouette */}
            <path d="M362 232 L438 232 L426 250 L442 262 L358 262 L374 250 Z" fill="#334155" stroke="#0f172a" strokeWidth="2" />
            <path d="M385 215 L418 190 L424 196 L392 222 Z" fill="#fb923c" stroke="#fef08a" strokeWidth="1.5" className="animate-spark" />
            {/* Rising smoke wisps */}
            <circle cx="210" cy="145" r="14" fill="#94a3b8" className="animate-smoke-rise" />
            <circle cx="222" cy="135" r="11" fill="#cbd5e1" className="animate-smoke-rise" style={{ animationDelay: '1.1s' }} />
            {/* Flying forge embers */}
            <circle cx="385" cy="210" r="3" fill="#fde047" className="animate-spark-fly" />
            <circle cx="404" cy="208" r="2.5" fill="#fb923c" className="animate-spark-fly" style={{ animationDelay: '0.6s' }} />
            <circle cx="416" cy="212" r="3" fill="#facc15" className="animate-spark-fly" style={{ animationDelay: '1.2s' }} />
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

        {/* Scene 10: Malam kelam penuh petir & bayangan keris pusaka */}
        {scene.id === 10 && (
          <g>
            <g transform="translate(405, 118)" opacity="0.88" className="animate-float-slow">
              <path
                d="M0 -34 C5 -22 -5 -12 4 -2 C-4 8 4 18 0 28"
                fill="none"
                stroke="#f87171"
                strokeWidth="5"
                strokeLinecap="round"
              />
              <line x1="-12" y1="28" x2="12" y2="28" stroke="#fbbf24" strokeWidth="4" strokeLinecap="round" />
            </g>
            <ellipse cx="405" cy="145" rx="70" ry="30" fill="#dc2626" opacity="0.14" className="animate-aura-expand" />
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

        {/* Scene 21: Kertanegara & Ekspedisi Pamalayu — Peta Nusantara bersinar + perahu layar */}
        {scene.id === 21 && (
          <g>
            <g transform="translate(180, 42)" opacity="0.48">
              <ellipse cx="75" cy="60" rx="58" ry="22" fill="#fbbf24" />
              <ellipse cx="195" cy="95" rx="85" ry="18" fill="#fbbf24" />
              <ellipse cx="260" cy="48" rx="55" ry="32" fill="#fbbf24" />
              <ellipse cx="385" cy="82" rx="45" ry="20" fill="#fbbf24" />
            </g>
            {/* Glowing beacons across Sumatera, Jawa, Kalimantan, Maluku */}
            <circle cx="255" cy="102" r="7" fill="#fef08a" className="animate-beacon-pulse" />
            <circle cx="375" cy="137" r="7" fill="#fde047" className="animate-beacon-pulse" style={{ animationDelay: '0.5s' }} />
            <circle cx="440" cy="90" r="7" fill="#fef08a" className="animate-beacon-pulse" style={{ animationDelay: '1s' }} />
            <circle cx="565" cy="124" r="7" fill="#fde047" className="animate-beacon-pulse" style={{ animationDelay: '1.4s' }} />
            {/* Sailing expedition ship */}
            <g className="animate-ship-sail">
              <g transform="translate(310, 158)">
                <path d="M0 16 L46 16 L38 26 L8 26 Z" fill="#78350f" />
                <line x1="22" y1="-10" x2="22" y2="16" stroke="#451a03" strokeWidth="2.5" />
                <polygon points="22,-8 42,10 22,12" fill="#fef3c7" stroke="#d97706" strokeWidth="1.5" />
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

        {/* Scene 23: Raden Wijaya berjalan di hutan menuju fajar harapan Majapahit */}
        {scene.id === 23 && (
          <g>
            {/* Fading ember on left */}
            <circle cx="150" cy="220" r="3" fill="#fb923c" className="animate-spark-fly" opacity="0.65" />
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
      <div className="absolute bottom-6 left-0 right-0 flex items-end justify-center gap-4 sm:gap-10 px-6">
        {scene.id === 2 ? (
          <div className="flex flex-col items-center animate-char-cradle">
            <svg
              viewBox="0 0 150 140"
              className="w-36 h-36 sm:w-44 sm:h-44 drop-shadow-lg"
              role="img"
              aria-label="Ken Endok menggendong bayi Ken Arok"
            >
              {/* Ground shadow */}
              <ellipse cx="75" cy="131" rx="34" ry="5.5" fill="#000000" opacity="0.18" />

              {/* Feet */}
              <rect x="57" y="114" width="11" height="14" rx="4" fill="#f6ceb0" stroke="#3b2314" strokeWidth="2" />
              <rect x="82" y="114" width="11" height="14" rx="4" fill="#f6ceb0" stroke="#3b2314" strokeWidth="2" />

              {/* Lower jarik */}
              <path d="M51 92 L99 92 L103 118 L47 118 Z" fill="#5b21b6" stroke="#3b2314" strokeWidth="2.2" />
              <line x1="54" y1="101" x2="96" y2="101" stroke="#fbbf24" strokeWidth="2" strokeDasharray="4 3" />
              <line x1="51" y1="109" x2="99" y2="109" stroke="#fbbf24" strokeWidth="1.8" strokeDasharray="3 3" />

              {/* Mother torso / kemben */}
              <rect x="49" y="67" width="52" height="29" rx="10" fill="#7c3aed" stroke="#3b2314" strokeWidth="2.2" />

              {/* Mother hair bun & back hair */}
              <circle cx="75" cy="16" r="9.5" fill="#291d17" stroke="#3b2314" strokeWidth="2" />
              <circle cx="84" cy="19" r="4.2" fill="#f43f5e" stroke="#881337" strokeWidth="1.2" />

              {/* Mother head (gently tilted toward baby) */}
              <g transform="rotate(-4, 75, 44)">
                <circle cx="75" cy="43" r="25" fill="#f6ceb0" stroke="#3b2314" strokeWidth="2.5" />
                <path d="M50 41 C50 18, 100 18, 100 41 C92 29, 58 29, 50 41 Z" fill="#291d17" />
                {/* Loving eyes looking slightly down-right toward the baby */}
                <path d="M60 44 Q64 40 68 44" fill="none" stroke="#1e1b18" strokeWidth="2.3" strokeLinecap="round" />
                <path d="M81 44 Q85 40 89 44" fill="none" stroke="#1e1b18" strokeWidth="2.3" strokeLinecap="round" />
                {/* Cheeks & gentle smile */}
                <ellipse cx="58" cy="49" rx="3.8" ry="2.2" fill="#f43f5e" opacity="0.3" />
                <ellipse cx="92" cy="49" rx="3.8" ry="2.2" fill="#f43f5e" opacity="0.3" />
                <path d="M69 53 Q75 58 81 53" fill="none" stroke="#3b2314" strokeWidth="2.1" strokeLinecap="round" />
              </g>

              {/* Batik gendongan / sling across shoulder */}
              <path
                d="M53 68 C58 84, 88 98, 103 86 L99 95 C80 106, 54 92, 49 76 Z"
                fill="#d97706"
                stroke="#3b2314"
                strokeWidth="1.8"
              />

              {/* Cradled Baby Ken Arok (gently rocking) */}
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
                {/* Baby eyes & expression */}
                <circle cx="10.5" cy="17.5" r="2" fill="#1e1b18" />
                <circle cx="19.5" cy="17.5" r="2" fill="#1e1b18" />
                <circle cx="11.1" cy="16.8" r="0.7" fill="#ffffff" />
                <circle cx="20.1" cy="16.8" r="0.7" fill="#ffffff" />
                <ellipse cx="7.5" cy="21" rx="2.4" ry="1.4" fill="#f43f5e" opacity="0.35" />
                <ellipse cx="22.5" cy="21" rx="2.4" ry="1.4" fill="#f43f5e" opacity="0.35" />
                {/* Little baby open mouth */}
                <ellipse cx="15" cy="23" rx="2.3" ry="1.8" fill="#be123c" />
              </g>

              {/* Mother's cradling arms & hands around baby */}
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
                stroke="#f6ceb0"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <path
                d="M101 73 C110 86, 102 98, 85 96"
                fill="none"
                stroke="#f6ceb0"
                strokeWidth="8"
                strokeLinecap="round"
              />
              <circle cx="66" cy="96" r="4.5" fill="#f6ceb0" stroke="#3b2314" strokeWidth="1.8" />
              <circle cx="84" cy="96" r="4.5" fill="#f6ceb0" stroke="#3b2314" strokeWidth="1.8" />

              {/* Warm golden aura sparkles around cradled baby */}
              <circle cx="42" cy="64" r="2.2" fill="#fde047" />
              <circle cx="109" cy="60" r="2.5" fill="#fef08a" />
            </svg>
          </div>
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
                animClass = charId === 'ken_arok' ? 'animate-char-creep-right' : 'animate-char-recoil';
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
                animClass = charId === 'anusapati' ? 'animate-char-lunge-right' : 'animate-char-recoil';
                break;
              case 15:
                animClass = charId === 'tohjaya' ? 'animate-char-stealth-peek' : 'animate-char-royal-sway';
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

            return (
              <div
                key={charId}
                className={`relative flex flex-col items-center ${animClass} ${
                  scene.id === 23 && charId === 'jayakatwang' ? 'opacity-70' : ''
                }`}
                style={animDelay ? { animationDelay: animDelay } : undefined}
              >
                {/* Story-specific character action prop overlays */}
                {scene.id === 1 && charId === 'tunggul_ametung' && (
                  <div className="absolute -inset-2 rounded-full bg-amber-300/20 blur-sm animate-sunbeam pointer-events-none" />
                )}

                {scene.id === 8 && charId === 'empu_gandring' && (
                  <svg
                    viewBox="0 0 36 36"
                    className="absolute -left-5 top-7 w-9 h-9 drop-shadow pointer-events-none"
                    aria-hidden="true"
                  >
                    <line x1="8" y1="28" x2="24" y2="10" stroke="#78350f" strokeWidth="3.5" strokeLinecap="round" />
                    <rect x="18" y="4" width="14" height="8" rx="2" transform="rotate(-35 24 8)" fill="#475569" stroke="#0f172a" strokeWidth="1.5" />
                  </svg>
                )}

                {scene.id === 9 && charId === 'ken_arok' && (
                  <svg
                    viewBox="0 0 40 50"
                    className="absolute -right-7 top-4 w-9 h-12 drop-shadow-[0_0_8px_rgba(253,224,71,0.9)] pointer-events-none animate-spark"
                    aria-hidden="true"
                  >
                    <path d="M18 4 C23 14 14 22 21 31 C16 37 19 42 18 46" fill="none" stroke="#facc15" strokeWidth="4" strokeLinecap="round" />
                    <line x1="11" y1="42" x2="25" y2="42" stroke="#92400e" strokeWidth="3.5" strokeLinecap="round" />
                  </svg>
                )}

                {scene.id === 10 && charId === 'ken_arok' && (
                  <svg
                    viewBox="0 0 36 44"
                    className="absolute -right-5 top-8 w-8 h-10 drop-shadow pointer-events-none"
                    aria-hidden="true"
                  >
                    <path d="M16 4 C20 13 13 20 19 29 L16 36" fill="none" stroke="#cbd5e1" strokeWidth="3.5" strokeLinecap="round" />
                    <line x1="10" y1="35" x2="22" y2="35" stroke="#b45309" strokeWidth="3" strokeLinecap="round" />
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

                <CharacterAvatar id={charId} className="w-24 h-28 sm:w-28 sm:h-32 drop-shadow-lg" />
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
