import React, { useState } from 'react';
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  Award,
  Backpack,
  CheckCircle2,
  Crown,
  GitBranch,
  Hammer,
  Home,
  Lock,
  Puzzle,
  Sparkles,
  Trophy,
  X,
} from 'lucide-react';
import { ADVENTURE_STAGES, GAME_ITEMS } from '../data/singasariData';
import { HERO_BADGES, evaluateUnlockedBadges, getActiveHeroTitle } from '../data/badgesData';
import { ItemId, MapStage, MiniGameId, PlayerProgress } from '../types/game';
import { audioEngine } from '../utils/audio';
import { ArtifactPuzzleMiniGame } from './ArtifactPuzzleMiniGame';
import { LineageMiniGame } from './LineageMiniGame';
import { ArtifactIllustration } from './svg/ArtifactIllustration';
import { CharacterAvatar } from './svg/CharacterAvatar';
import { GameItemIcon } from './svg/GameItemIcon';

interface AdventureGameModeProps {
  onBackMenu: () => void;
  progress: PlayerProgress;
  onCompleteStage: (stageId: number, scoreEarned: number, rewardItems: ItemId[]) => void;
  onCompleteMiniGame: (miniGameId: MiniGameId, scoreEarned: number, puzzleArtifactId?: string) => void;
  onOpenBadges: () => void;
}

const TIMELINE_KINGS = [
  { id: 'ken_arok', name: 'Ken Arok (Sri Ranggah Rajasa)', years: '1222–1227 M' },
  { id: 'anusapati', name: 'Anusapati', years: '1227–1248 M' },
  { id: 'tohjaya', name: 'Panji Tohjaya', years: '1248–1250 M' },
  { id: 'ranggawuni', name: 'Ranggawuni (Wisnuwardhana)', years: '1250–1270 M' },
  { id: 'kertanegara', name: 'Kertanegara', years: '1270–1292 M' },
];

const ARTIFACT_PAIRS = [
  {
    id: 'candi_singasari',
    name: 'Candi Singasari',
    visual: 'candi_singasari' as const,
    fact: 'Tempat pemuliaan Raja Kertanegara',
  },
  {
    id: 'dwarapala',
    name: 'Patung Dwarapala',
    visual: 'dwarapala' as const,
    fact: 'Penjaga alun-alun Kerajaan Singasari',
  },
  {
    id: 'pradnyaparamitha',
    name: 'Arca Pradnyaparamitha',
    visual: 'pradnyaparamitha' as const,
    fact: 'Perwujudan Ken Dedes, Ibu Suri Rajasa',
  },
  {
    id: 'joko_dolog',
    name: 'Patung Joko Dolog',
    visual: 'joko_dolog' as const,
    fact: 'Memuat Prasasti Wurare tahun 1289 M',
  },
];

export const AdventureGameMode: React.FC<AdventureGameModeProps> = ({
  onBackMenu,
  progress,
  onCompleteStage,
  onCompleteMiniGame,
  onOpenBadges,
}) => {
  const [activeStage, setActiveStage] = useState<MapStage | null>(null);
  const [activeMiniGame, setActiveMiniGame] = useState<MiniGameId | null>(null);
  const [showBag, setShowBag] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const [selectedBagItem, setSelectedBagItem] = useState<ItemId>('tas_ransel');

  // Quiz state
  const [qIndex, setQIndex] = useState(0);
  const [qScore, setQScore] = useState(0);
  const [selectedOpt, setSelectedOpt] = useState<number | null>(null);
  const [eliminatedOpts, setEliminatedOpts] = useState<number[]>([]);
  const [hintVisible, setHintVisible] = useState(false);
  const [cloverShield, setCloverShield] = useState(false);
  const [shieldSavedMsg, setShieldSavedMsg] = useState(false);

  // Forge mini-game state (Pos 2)
  const [forgeSelection, setForgeSelection] = useState<ItemId[]>([]);
  const [forgeStrikes, setForgeStrikes] = useState(0);
  const [forgeError, setForgeError] = useState('');

  // Timeline mini-game state (Pos 4)
  const [timelineOrder, setTimelineOrder] = useState<typeof TIMELINE_KINGS>([]);
  const [timelineMsg, setTimelineMsg] = useState('');

  // Strategy mini-game state (Pos 5)
  const [strategyStep, setStrategyStep] = useState<1 | 2>(1);
  const [strategySelection, setStrategySelection] = useState<ItemId[]>([]);
  const [strategyMsg, setStrategyMsg] = useState('');

  // Artifact matching state (Pos 7)
  const [pickedArtifact, setPickedArtifact] = useState<string | null>(null);
  const [matchedArtifacts, setMatchedArtifacts] = useState<string[]>([]);
  const [matchError, setMatchError] = useState('');

  // Stage completion summary
  const [stageSummary, setStageSummary] = useState<{
    score: number;
    rewards: ItemId[];
    message: string;
  } | null>(null);

  const highestUnlocked = Math.min(
    ADVENTURE_STAGES.length,
    progress.completedStages.length + 1
  );

  const startStage = (stage: MapStage) => {
    audioEngine.playSfx('click');
    setActiveMiniGame(null);
    setActiveStage(stage);
    setStageSummary(null);
    setQIndex(0);
    setQScore(0);
    setSelectedOpt(null);
    setEliminatedOpts([]);
    setHintVisible(false);
    setCloverShield(false);
    setShieldSavedMsg(false);

    if (stage.type === 'FORGE') {
      setForgeSelection([]);
      setForgeStrikes(0);
      setForgeError('');
    } else if (stage.type === 'TIMELINE') {
      // Shuffled deterministic starting order
      setTimelineOrder([
        TIMELINE_KINGS[2],
        TIMELINE_KINGS[0],
        TIMELINE_KINGS[4],
        TIMELINE_KINGS[1],
        TIMELINE_KINGS[3],
      ]);
      setTimelineMsg('');
    } else if (stage.type === 'STRATEGY') {
      setStrategyStep(1);
      setStrategySelection([]);
      setStrategyMsg('');
    } else if (stage.type === 'MATCH_ARTIFACT') {
      setPickedArtifact(null);
      setMatchedArtifacts([]);
      setMatchError('');
    }
  };

  const finishActiveStage = (score: number, message: string) => {
    if (!activeStage) return;
    audioEngine.playSfx('victory');
    onCompleteStage(activeStage.id, score, activeStage.rewardItems);
    setStageSummary({
      score,
      rewards: activeStage.rewardItems,
      message,
    });
  };

  // Quiz Item Power-ups
  const handleUseQuizItem = (itemId: ItemId) => {
    if (!activeStage?.questions || selectedOpt !== null) return;
    const currentQ = activeStage.questions[qIndex];
    audioEngine.playSfx('collect');

    if (itemId === 'kitab_pararaton') {
      setHintVisible(true);
      const wrongs = currentQ.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== currentQ.correctIndex && !eliminatedOpts.includes(idx));
      if (wrongs.length > 0) {
        setEliminatedOpts((prev) => [...prev, wrongs[0]]);
      }
    } else if (itemId === 'kitab_prasasti') {
      setHintVisible(true);
      const wrongs = currentQ.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== currentQ.correctIndex && !eliminatedOpts.includes(idx));
      setEliminatedOpts((prev) => [...prev, ...wrongs.slice(0, 2)]);
    } else if (itemId === 'daun_semanggi') {
      setCloverShield(true);
    } else if (itemId === 'bulu_angin') {
      const wrongs = currentQ.options
        .map((_, idx) => idx)
        .filter((idx) => idx !== currentQ.correctIndex);
      setEliminatedOpts(wrongs);
    }
  };

  const handleSelectQuizOption = (idx: number) => {
    if (!activeStage?.questions || selectedOpt !== null || eliminatedOpts.includes(idx)) return;
    const currentQ = activeStage.questions[qIndex];

    if (idx !== currentQ.correctIndex && cloverShield) {
      audioEngine.playSfx('wind');
      setCloverShield(false);
      setShieldSavedMsg(true);
      setEliminatedOpts((prev) => [...prev, idx]);
      return;
    }

    setShieldSavedMsg(false);
    setSelectedOpt(idx);
    if (idx === currentQ.correctIndex) {
      audioEngine.playSfx('correct');
      setQScore((prev) => prev + 50);
    } else {
      audioEngine.playSfx('wrong');
    }
  };

  const handleNextQuestion = () => {
    if (!activeStage?.questions) return;
    audioEngine.playSfx('click');
    if (qIndex < activeStage.questions.length - 1) {
      setQIndex((prev) => prev + 1);
      setSelectedOpt(null);
      setEliminatedOpts([]);
      setHintVisible(false);
      setShieldSavedMsg(false);
    } else {
      const bonus = progress.inventory.cincin_permata ? 25 : 0;
      const finalScore = Math.max(50, qScore + bonus);
      finishActiveStage(
        finalScore,
        `Kamu berhasil menyelesaikan seluruh pertanyaan di ${activeStage.title}!`
      );
    }
  };

  // Forge Handlers
  const toggleForgeItem = (id: ItemId) => {
    audioEngine.playSfx('click');
    setForgeError('');
    setForgeSelection((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 3 ? [...prev, id] : prev
    );
  };

  const handleForgeStrike = () => {
    const needed: ItemId[] = ['batu_meteor', 'kayu_bakar', 'sabuk_prajurit'];
    const valid =
      forgeSelection.length === 3 && needed.every((item) => forgeSelection.includes(item));
    if (!valid) {
      audioEngine.playSfx('wrong');
      setForgeError(
        'Pilih tepat 3 bahan pusaka: Logam Hitam Meteor, Ikatan Kayu Bakar Tungku, dan Sabuk Prajurit Istana!'
      );
      return;
    }
    audioEngine.playSfx('forge');
    const nextStrikes = forgeStrikes + 1;
    setForgeStrikes(nextStrikes);
    if (nextStrikes >= 3) {
      finishActiveStage(
        120,
        'Keris Empu Gandring berhasil ditempa! Ingat pelajaran sejarahnya: ketidaksabaran justru melahirkan kutukan tujuh turunan.'
      );
    }
  };

  // Timeline Handlers
  const moveTimelineKing = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= timelineOrder.length) return;
    audioEngine.playSfx('click');
    const copy = [...timelineOrder];
    const temp = copy[idx];
    copy[idx] = copy[target];
    copy[target] = temp;
    setTimelineOrder(copy);
    setTimelineMsg('');
  };

  const verifyTimeline = () => {
    const isCorrect = timelineOrder.every((k, i) => k.id === TIMELINE_KINGS[i].id);
    if (isCorrect) {
      finishActiveStage(
        130,
        'Luar biasa! Kamu menyusun seluruh urutan 5 Raja Tumapel–Singasari dengan benar tanpa ada periode yang terlewat.'
      );
    } else {
      audioEngine.playSfx('wrong');
      setTimelineMsg(
        'Urutannya belum tepat. Petunjuk: Ken Arok adalah pendiri (ke-1), dilanjutkan Anusapati, Tohjaya, Ranggawuni, dan terakhir Kertanegara.'
      );
    }
  };

  // Strategy Handlers
  const toggleStrategyItem = (id: ItemId) => {
    audioEngine.playSfx('click');
    setStrategyMsg('');
    setStrategySelection((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : prev.length < 2 ? [...prev, id] : prev
    );
  };

  const verifyStrategyItems = () => {
    if (strategySelection.includes('kayu_ukir') && strategySelection.includes('tali_tambang')) {
      audioEngine.playSfx('correct');
      setStrategyStep(2);
      setStrategyMsg('');
    } else {
      audioEngine.playSfx('wrong');
      setStrategyMsg(
        'Gerobak persembunyian membutuhkan Kayu Ukir Jawa Timur dan Tali Tambang Pengembara!'
      );
    }
  };

  const handleStrategyChoice = (choice: 'negosiasi' | 'serang_buta') => {
    if (choice === 'negosiasi') {
      finishActiveStage(
        125,
        'Tepat sekali! Lembu Ampal membujuk pasukan pengawal agar bersatu dengan Ranggawuni sehingga Singasari dapat direbut menuju masa keemasan.'
      );
    } else {
      audioEngine.playSfx('wrong');
      setStrategyMsg(
        'Menyerang tanpa taktik akan mengalahkan Ranggawuni karena jumlah pasukan Tohjaya masih besar. Pilih negosiasi cerdik Lembu Ampal!'
      );
    }
  };

  // Artifact Matching Handlers
  const handleMatchFact = (artifactId: string) => {
    if (!pickedArtifact) {
      setMatchError('Pilih dulu salah satu gambar peninggalan di sebelah kiri!');
      return;
    }
    if (pickedArtifact === artifactId) {
      audioEngine.playSfx('correct');
      const next = [...matchedArtifacts, artifactId];
      setMatchedArtifacts(next);
      setPickedArtifact(null);
      setMatchError('');
      if (next.length === ARTIFACT_PAIRS.length) {
        finishActiveStage(
          140,
          'Hebat! Semua peninggalan bersejarah Kerajaan Singasari berhasil kamu cocokkan dengan tepat!'
        );
      }
    } else {
      audioEngine.playSfx('wrong');
      setMatchError('Pasangan belum cocok, perhatikan ciri candi atau arca dengan teliti!');
    }
  };

  const totalCollectedItems = Object.keys(progress.inventory).length;
  const bagItemDetail = GAME_ITEMS.find((i) => i.id === selectedBagItem) || GAME_ITEMS[0];
  const unlockedBadges = evaluateUnlockedBadges(progress);
  const activeHeroTitle = getActiveHeroTitle(progress);
  const solvedPuzzles = progress.solvedPuzzles || [];
  const lineageDone = Boolean(progress.completedMiniGames?.includes('lineage_match'));

  return (
    <div className="min-h-screen w-full bg-[#dcecc9] flex flex-col">
      {/* Top Bar */}
      <header className="w-full bg-[#4a2f1a] text-amber-100 border-b-4 border-[#2b1d12] px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2">
            {activeStage || activeMiniGame ? (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setActiveStage(null);
                  setActiveMiniGame(null);
                }}
                className="px-3.5 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Peta Game</span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onBackMenu();
                }}
                className="px-3.5 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-sm font-semibold flex items-center gap-2 cursor-pointer"
              >
                <Home className="w-4 h-4" />
                <span>Menu Utama</span>
              </button>
            )}
          </div>

          <div className="flex items-center gap-4 text-xs sm:text-sm font-semibold">
            <span className="font-mono-num text-amber-300">Skor: {progress.totalPoints}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono-num">Pos: {progress.completedStages.length}/8</span>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                onOpenBadges();
              }}
              className="px-3.5 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Award className="w-4 h-4 text-amber-300" />
              <span>Lencana ({unlockedBadges.length}/{HERO_BADGES.length})</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setShowBag(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#2b1d12] text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Backpack className="w-4 h-4" />
              <span>Tas Item ({totalCollectedItems}/15)</span>
            </button>
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setShowReport(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white text-sm font-bold flex items-center gap-2 cursor-pointer"
            >
              <Trophy className="w-4 h-4" />
              <span className="hidden sm:inline">Laporan Nilai</span>
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col justify-center">
        {!activeStage && !activeMiniGame ? (
          /* PETA GAME ADVENTURE BOARD matching Gambar 3.4.6 Peta Game */
          <div className="rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2b1d12]">
                  Peta Petualangan Kerajaan Singasari
                </h1>
                <p className="text-sm text-[#5c3d24]">
                  Ikuti jalur dari <strong>MULAI</strong> menuju <strong>SELESAI</strong> dan kumpulkan 15 item pusaka skripsi!
                </p>
              </div>
              <div className="text-xs font-semibold text-[#7c522c]">
                Klik pos yang terbuka untuk mulai bermain
              </div>
            </div>

            {/* Interactive Illustrated Map */}
            <div className="relative w-full h-[460px] sm:h-[520px] rounded-2xl border-4 border-[#6b4226] bg-gradient-to-br from-[#86efac] via-[#bef264] to-[#fde68a] overflow-hidden shadow-inner">
              {/* Scenic SVG Background (Sea, ships, hills, winding path, Candi) */}
              <svg viewBox="0 0 1000 540" preserveAspectRatio="none" className="absolute inset-0 w-full h-full pointer-events-none">
                {/* Sea corner top-left like Gambar 3.4.6 */}
                <path d="M0 0 L280 0 Q220 120 120 180 L0 210 Z" fill="#38bdf8" opacity="0.8" />
                {/* Winding cobblestone adventure trail */}
                <path
                  d="M140 400 C180 300, 220 260, 250 250 C310 220, 320 130, 350 120 C420 110, 460 280, 500 280 C550 280, 560 130, 600 130 C660 130, 650 360, 700 360 C760 360, 780 180, 820 180 C860 180, 870 360, 880 400"
                  fill="none"
                  stroke="#a16207"
                  strokeWidth="38"
                  strokeLinecap="round"
                />
                <path
                  d="M140 400 C180 300, 220 260, 250 250 C310 220, 320 130, 350 120 C420 110, 460 280, 500 280 C550 280, 560 130, 600 130 C660 130, 650 360, 700 360 C760 360, 780 180, 820 180 C860 180, 870 360, 880 400"
                  fill="none"
                  stroke="#fef3c7"
                  strokeWidth="26"
                  strokeLinecap="round"
                  strokeDasharray="18 14"
                />
                {/* Decorative Candi near SELESAI */}
                <g transform="translate(860, 260)">
                  <rect x="10" y="75" width="75" height="25" fill="#78716c" stroke="#3d2817" strokeWidth="2" />
                  <rect x="22" y="42" width="52" height="33" fill="#a89984" stroke="#3d2817" strokeWidth="2" />
                  <polygon points="28,42 48,10 68,42" fill="#78716c" stroke="#3d2817" strokeWidth="2" />
                </g>
              </svg>

              {/* MULAI & SELESAI Labels matching Gambar 3.4.6 */}
              <div className="absolute left-[6%] bottom-[10%] px-3 py-1 rounded-lg bg-[#3d2817] text-amber-300 font-display text-xs font-bold shadow">
                MULAI
              </div>
              <div className="absolute right-[4%] bottom-[8%] px-3 py-1 rounded-lg bg-emerald-800 text-amber-200 font-display text-xs font-bold shadow">
                SELESAI
              </div>

              {/* 8 Interactive Stage Nodes */}
              {ADVENTURE_STAGES.map((stage) => {
                const completed = progress.completedStages.includes(stage.id);
                const unlocked = stage.id <= highestUnlocked || completed;
                const isCurrent = stage.id === highestUnlocked && !completed;

                return (
                  <button
                    key={stage.id}
                    type="button"
                    disabled={!unlocked}
                    onClick={() => unlocked && startStage(stage)}
                    style={{ left: `${stage.coords.x}%`, top: `${stage.coords.y}%` }}
                    className={`absolute -translate-x-1/2 -translate-y-1/2 group flex flex-col items-center cursor-pointer disabled:cursor-not-allowed`}
                  >
                    {isCurrent && (
                      <div className="-mb-3 animate-float-slow pointer-events-none">
                        <CharacterAvatar id="ken_arok" className="w-12 h-14 drop-shadow-md" />
                      </div>
                    )}
                    <div
                      className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full border-4 flex items-center justify-center font-display text-lg font-bold shadow-lg transition-transform ${
                        completed
                          ? 'bg-emerald-600 border-white text-white group-hover:scale-110'
                          : unlocked
                            ? 'bg-amber-500 border-[#3d2817] text-[#2b1d12] group-hover:scale-110'
                            : 'bg-slate-400 border-slate-600 text-slate-700 opacity-85'
                      }`}
                    >
                      {completed ? (
                        <CheckCircle2 className="w-6 h-6" />
                      ) : unlocked ? (
                        stage.id
                      ) : (
                        <Lock className="w-5 h-5" />
                      )}
                    </div>
                    <span className="mt-1 px-2.5 py-0.5 rounded-md bg-[#2b1d12]/85 text-amber-100 text-[11px] font-bold whitespace-nowrap shadow">
                      {stage.title.split(' · ')[1]}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Mini-Game Spesial Section (Langsung Dapat Dimainkan) */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-2xl bg-[#efe1c6] border-2 border-[#cfb68d] flex items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-emerald-700 text-white flex items-center justify-center shrink-0 shadow">
                    <Puzzle className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-emerald-800">
                      Mini-Game 1 · {solvedPuzzles.length}/3 Peninggalan Terpugar
                    </p>
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#2b1d12] leading-snug">
                      Susun Puzzle Peninggalan Sejarah
                    </h2>
                    <p className="text-xs text-[#5c3d24] mt-0.5">
                      Rangkai Candi Singasari, Pradnyaparamitha & Dwarapala untuk Lencana Pemugar Sejarah.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setActiveMiniGame('artifact_puzzle');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer shadow"
                >
                  Mainkan Puzzle
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-[#efe1c6] border-2 border-[#cfb68d] flex items-center justify-between gap-4">
                <div className="flex items-start gap-3 min-w-0">
                  <div className="w-11 h-11 rounded-xl bg-sky-700 text-white flex items-center justify-center shrink-0 shadow">
                    <GitBranch className="w-6 h-6" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-[11px] font-bold text-sky-800">
                      Mini-Game 2 · {lineageDone ? 'Silsilah Terkuasai ✓' : 'Tantangan Dinasti Rajasa'}
                    </p>
                    <h2 className="font-display text-base sm:text-lg font-bold text-[#2b1d12] leading-snug">
                      Mencocokkan Garis Silsilah
                    </h2>
                    <p className="text-xs text-[#5c3d24] mt-0.5">
                      Hubungkan Ken Arok hingga Raden Wijaya untuk Gelar Penjaga Silsilah Wangsa Rajasa.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setActiveMiniGame('lineage_match');
                  }}
                  className="px-4 py-2.5 rounded-xl bg-sky-700 hover:bg-sky-600 text-white font-display font-bold text-xs sm:text-sm whitespace-nowrap shrink-0 cursor-pointer shadow"
                >
                  Mainkan Silsilah
                </button>
              </div>
            </div>

            {/* Bottom Collected Items Preview Bar & Hero Title */}
            <div className="p-3.5 rounded-xl bg-[#efe1c6] border-2 border-[#cfb68d] flex flex-wrap items-center justify-between gap-3">
              <div>
                <span className="text-xs sm:text-sm font-bold text-[#432c19]">
                  Koleksi Item Skripsi ({totalCollectedItems}/15)
                </span>
                <p className="text-[11px] font-semibold text-amber-800 flex items-center gap-1 mt-0.5">
                  <Crown className="w-3.5 h-3.5 text-amber-600" />
                  <span>Gelar Pahlawan Saat Ini: {activeHeroTitle}</span>
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-1.5">
                {GAME_ITEMS.map((item) => {
                  const owned = Boolean(progress.inventory[item.id]);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        setSelectedBagItem(item.id);
                        setShowBag(true);
                      }}
                      title={item.name}
                      className={`p-1 rounded-lg border transition-all cursor-pointer ${
                        owned
                          ? 'bg-white border-amber-500 shadow-sm hover:scale-105'
                          : 'bg-[#e3d2b4] border-[#c4aa82] opacity-40'
                      }`}
                    >
                      <GameItemIcon id={item.id} className="w-7 h-7" />
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        ) : activeMiniGame ? (
          /* ACTIVE SPECIAL MINI-GAME VIEW */
          <div className="rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d6be96] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  Mini-Game Spesial Kerajaan Singasari
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2b1d12]">
                  {activeMiniGame === 'artifact_puzzle'
                    ? 'Susun Puzzle Peninggalan Sejarah'
                    : 'Mencocokkan Garis Silsilah Wangsa Rajasa'}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onOpenBadges();
                }}
                className="px-4 py-2 rounded-xl bg-purple-700 hover:bg-purple-600 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Award className="w-4 h-4 text-amber-300" />
                <span>Lihat Lencana ({unlockedBadges.length}/{HERO_BADGES.length})</span>
              </button>
            </div>

            {activeMiniGame === 'artifact_puzzle' ? (
              <ArtifactPuzzleMiniGame
                solvedPuzzles={solvedPuzzles}
                onSolvePuzzle={(artifactId, scoreEarned) =>
                  onCompleteMiniGame('artifact_puzzle', scoreEarned, artifactId)
                }
              />
            ) : (
              <LineageMiniGame
                alreadyCompleted={lineageDone}
                onComplete={(scoreEarned) => onCompleteMiniGame('lineage_match', scoreEarned)}
              />
            )}
          </div>
        ) : stageSummary && activeStage ? (
          /* STAGE VICTORY SUMMARY */
          <div className="max-w-xl mx-auto w-full rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-6 sm:p-8 text-center space-y-5">
            <div className="w-16 h-16 rounded-full bg-amber-400 border-4 border-[#5c3d24] flex items-center justify-center mx-auto shadow">
              <Award className="w-9 h-9 text-[#2b1d12]" />
            </div>
            <div>
              <p className="text-xs font-bold uppercase tracking-widest text-emerald-800">
                Misi Berhasil Diselesaikan!
              </p>
              <h2 className="font-display text-3xl font-bold text-[#2b1d12] mt-1">
                {activeStage.title}
              </h2>
              <p className="mt-2 text-sm text-[#432c19] leading-relaxed">{stageSummary.message}</p>
            </div>

            <div className="py-3 px-5 rounded-xl bg-amber-100 border-2 border-amber-400 inline-block">
              <span className="text-xs font-bold text-amber-900">Poin Diperoleh: </span>
              <span className="font-mono-num text-xl font-bold text-[#2b1d12]">+{stageSummary.score}</span>
            </div>

            <div className="text-left bg-[#efe1c6] p-4 rounded-xl border border-[#cfb68d]">
              <p className="text-xs font-bold text-[#5c3d24] mb-2">Item Masuk ke Tas Petualang:</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {stageSummary.rewards.map((rid) => {
                  const item = GAME_ITEMS.find((i) => i.id === rid);
                  if (!item) return null;
                  return (
                    <div key={rid} className="flex items-center gap-2.5 bg-white p-2.5 rounded-lg border border-amber-300">
                      <GameItemIcon id={rid} className="w-10 h-10 shrink-0" />
                      <div>
                        <p className="font-display font-bold text-xs text-[#2b1d12]">{item.name}</p>
                        <p className="text-[11px] text-[#5c3d24] line-clamp-2">{item.gameplayEffect}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setActiveStage(null);
                }}
                className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-display font-semibold cursor-pointer shadow"
              >
                Kembali ke Peta Petualangan
              </button>
            </div>
          </div>
        ) : activeStage ? (
          /* ACTIVE STAGE PLAY VIEW */
          <div className="rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-5 sm:p-7 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#d6be96] pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800">
                  {activeStage.location}
                </p>
                <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2b1d12]">
                  {activeStage.title}
                </h2>
              </div>
              <p className="text-xs sm:text-sm text-[#432c19] max-w-md">{activeStage.intro}</p>
            </div>

            {/* 1. QUIZ STAGE */}
            {activeStage.type === 'QUIZ' && activeStage.questions && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-4">
                  <div className="flex items-center justify-between text-xs font-bold text-[#7c522c]">
                    <span>
                      Pertanyaan {qIndex + 1} dari {activeStage.questions.length}
                    </span>
                    <span className="font-mono-num">Skor Pos: {qScore}</span>
                  </div>

                  <div className="p-5 rounded-2xl bg-[#efe1c6] border-2 border-[#c8ab7b]">
                    <h3 className="font-display text-xl font-bold text-[#2b1d12] leading-snug">
                      {activeStage.questions[qIndex].question}
                    </h3>

                    {hintVisible && (
                      <div className="mt-3 p-3 rounded-xl bg-amber-100 border border-amber-400 text-xs font-semibold text-amber-900">
                        Petunjuk Kitab: {activeStage.questions[qIndex].hint}
                      </div>
                    )}

                    {shieldSavedMsg && (
                      <div className="mt-3 p-3 rounded-xl bg-emerald-100 border border-emerald-400 text-xs font-semibold text-emerald-900">
                        Semanggi Keberuntungan melindungimu! Pilihan salah dihapus, silakan pilih jawaban lain.
                      </div>
                    )}
                  </div>

                  <div className="space-y-2.5">
                    {activeStage.questions[qIndex].options.map((opt, idx) => {
                      const isEliminated = eliminatedOpts.includes(idx);
                      const isCorrect = idx === activeStage.questions![qIndex].correctIndex;
                      const isPicked = selectedOpt === idx;

                      let btnStyle =
                        'bg-white border-[#cfb68d] text-[#2b1d12] hover:border-amber-600 hover:bg-amber-50';
                      if (isEliminated) {
                        btnStyle = 'bg-slate-200 border-slate-300 text-slate-400 line-through opacity-50';
                      } else if (selectedOpt !== null) {
                        if (isCorrect) {
                          btnStyle = 'bg-emerald-600 border-emerald-800 text-white font-bold';
                        } else if (isPicked) {
                          btnStyle = 'bg-red-600 border-red-800 text-white';
                        } else {
                          btnStyle = 'bg-white/70 border-[#cfb68d] text-[#6b4226] opacity-70';
                        }
                      }

                      return (
                        <button
                          key={opt}
                          type="button"
                          disabled={isEliminated || selectedOpt !== null}
                          onClick={() => handleSelectQuizOption(idx)}
                          className={`w-full p-3.5 rounded-xl border-2 text-left text-sm sm:text-base transition-all cursor-pointer disabled:cursor-default ${btnStyle}`}
                        >
                          <span className="font-mono-num font-bold mr-2">
                            {String.fromCharCode(65 + idx)}.
                          </span>
                          {opt}
                        </button>
                      );
                    })}
                  </div>

                  {selectedOpt !== null && (
                    <div className="p-4 rounded-xl bg-[#4a2f1a] text-amber-50 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                      <p className="text-sm leading-relaxed">
                        <strong>Penjelasan:</strong> {activeStage.questions[qIndex].explanation}
                      </p>
                      <button
                        type="button"
                        onClick={handleNextQuestion}
                        className="px-5 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#2b1d12] font-display font-bold text-sm shrink-0 cursor-pointer"
                      >
                        {qIndex < activeStage.questions.length - 1 ? 'Soal Berikutnya →' : 'Selesaikan Pos'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Active Item Power-Up Sidebar */}
                <aside className="lg:col-span-4 bg-[#efe1c6] rounded-2xl border-2 border-[#cfb68d] p-4 space-y-3">
                  <div className="flex items-center gap-2 font-display font-bold text-[#2b1d12]">
                    <Sparkles className="w-4 h-4 text-amber-600" />
                    <span>Gunakan Item Bantuan</span>
                  </div>
                  <p className="text-xs text-[#5c3d24]">
                    Klik item pusaka yang sudah kamu miliki untuk membantu menjawab soal:
                  </p>
                  <div className="space-y-2">
                    {GAME_ITEMS.filter((it) => it.usableInQuiz).map((item) => {
                      const owned = Boolean(progress.inventory[item.id]);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          disabled={!owned || selectedOpt !== null}
                          onClick={() => handleUseQuizItem(item.id)}
                          className={`w-full p-2.5 rounded-xl border-2 flex items-center gap-3 text-left transition-all ${
                            owned
                              ? 'bg-white border-amber-500 hover:bg-amber-50 cursor-pointer'
                              : 'bg-[#e3d2b4] border-[#c4aa82] opacity-55 cursor-not-allowed'
                          }`}
                        >
                          <GameItemIcon id={item.id} className="w-10 h-10 shrink-0" />
                          <div className="min-w-0">
                            <p className="font-display font-bold text-xs text-[#2b1d12] truncate">
                              {item.name}
                            </p>
                            <p className="text-[11px] text-[#5c3d24] line-clamp-2">
                              {owned ? item.gameplayEffect : 'Belum ditemukan (temukan di Cerita/Pos)'}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                  {cloverShield && (
                    <div className="p-2.5 rounded-lg bg-emerald-700 text-white text-xs font-semibold text-center">
                      Perisai Semanggi Aktif!
                    </div>
                  )}
                </aside>
              </div>
            )}

            {/* 2. FORGE MINI-GAME (Pos 2 · Tungku Empu Gandring) */}
            {activeStage.type === 'FORGE' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
                <div className="lg:col-span-7 bg-[#2b1d12] text-amber-100 rounded-2xl p-6 border-4 border-[#6b4226] text-center space-y-4">
                  <div className="flex justify-center gap-4">
                    {(['batu_meteor', 'kayu_bakar', 'sabuk_prajurit'] as ItemId[]).map((slotId, i) => {
                      const chosen = forgeSelection[i];
                      return (
                        <div
                          key={slotId}
                          className="w-20 h-20 rounded-xl bg-[#432c19] border-2 border-amber-500/60 flex items-center justify-center"
                        >
                          {chosen ? (
                            <GameItemIcon id={chosen} className="w-14 h-14" />
                          ) : (
                            <span className="text-xs text-amber-200/50">Slot {i + 1}</span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-amber-300">
                      Progress Penempaan: <span className="font-mono-num">{forgeStrikes} / 3</span> Pukulan Palu
                    </p>
                    <div className="w-full h-3 rounded-full bg-[#1a1008] mt-2 overflow-hidden">
                      <div
                        className="h-full bg-amber-400 transition-all duration-300"
                        style={{ width: `${(forgeStrikes / 3) * 100}%` }}
                      />
                    </div>
                  </div>

                  {forgeError && (
                    <p className="text-xs text-red-300 bg-red-950/60 p-2.5 rounded-lg">{forgeError}</p>
                  )}

                  <button
                    type="button"
                    onClick={handleForgeStrike}
                    className="px-6 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#2b1d12] font-display text-base font-bold inline-flex items-center gap-2 cursor-pointer shadow-lg"
                  >
                    <Hammer className="w-5 h-5" />
                    <span>Tempa Keris di Tungku ({forgeStrikes}/3)</span>
                  </button>
                </div>

                <div className="lg:col-span-5 space-y-3">
                  <p className="font-display font-bold text-[#2b1d12]">
                    Pilih 3 Bahan dari Asset Game Skripsi:
                  </p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {(
                      [
                        'batu_meteor',
                        'kayu_bakar',
                        'sabuk_prajurit',
                        'kapas_panen',
                        'koin_kuno',
                        'tali_tambang',
                      ] as ItemId[]
                    ).map((id) => {
                      const item = GAME_ITEMS.find((i) => i.id === id)!;
                      const picked = forgeSelection.includes(id);
                      return (
                        <button
                          key={id}
                          type="button"
                          onClick={() => toggleForgeItem(id)}
                          className={`p-3 rounded-xl border-2 flex items-center gap-2.5 text-left cursor-pointer transition-all ${
                            picked
                              ? 'bg-amber-200 border-amber-700 shadow'
                              : 'bg-white border-[#cfb68d] hover:border-amber-600'
                          }`}
                        >
                          <GameItemIcon id={id} className="w-9 h-9 shrink-0" />
                          <span className="text-xs font-bold text-[#2b1d12] leading-tight">
                            {item.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 3. TIMELINE MINI-GAME (Pos 4 · Urutan Raja Singasari) */}
            {activeStage.type === 'TIMELINE' && (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-[#432c19]">
                  Susun 5 Raja Tumapel–Singasari dari yang paling awal (atas) hingga terakhir (bawah):
                </p>
                <div className="space-y-2.5 max-w-2xl">
                  {timelineOrder.map((king, idx) => (
                    <div
                      key={king.id}
                      className="p-3.5 rounded-xl bg-white border-2 border-[#cfb68d] flex items-center justify-between gap-3 shadow-sm"
                    >
                      <div className="flex items-center gap-3">
                        <span className="font-mono-num font-bold w-7 h-7 rounded-lg bg-amber-100 text-amber-900 flex items-center justify-center text-sm">
                          {idx + 1}
                        </span>
                        <div>
                          <p className="font-display font-bold text-[#2b1d12]">{king.name}</p>
                          <p className="text-xs text-[#6b4226]">{king.years}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveTimelineKing(idx, -1)}
                          className="p-2 rounded-lg bg-[#efe1c6] hover:bg-amber-200 disabled:opacity-35 cursor-pointer"
                          aria-label="Naikkan urutan"
                        >
                          <ArrowUp className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === timelineOrder.length - 1}
                          onClick={() => moveTimelineKing(idx, 1)}
                          className="p-2 rounded-lg bg-[#efe1c6] hover:bg-amber-200 disabled:opacity-35 cursor-pointer"
                          aria-label="Turunkan urutan"
                        >
                          <ArrowDown className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>

                {timelineMsg && (
                  <p className="text-xs font-semibold text-red-800 bg-red-100 border border-red-300 p-3 rounded-xl max-w-2xl">
                    {timelineMsg}
                  </p>
                )}

                <button
                  type="button"
                  onClick={verifyTimeline}
                  className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-display font-bold cursor-pointer shadow"
                >
                  Periksa Urutan Sejarah
                </button>
              </div>
            )}

            {/* 4. STRATEGY MINI-GAME (Pos 5 · Gerobak Lembu Ampal) */}
            {activeStage.type === 'STRATEGY' && (
              <div className="space-y-4">
                {strategyStep === 1 ? (
                  <div className="space-y-4">
                    <p className="text-sm font-semibold text-[#432c19]">
                      Langkah 1: Ranggawuni dan Mahisa Cempaka harus bersembunyi di gerobak desa! Pilih 2 item yang tepat untuk menyiapkan gerobak pelarian:
                    </p>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                      {(['kayu_ukir', 'tali_tambang', 'batangan_emas', 'bola_duri'] as ItemId[]).map((id) => {
                        const item = GAME_ITEMS.find((i) => i.id === id)!;
                        const picked = strategySelection.includes(id);
                        return (
                          <button
                            key={id}
                            type="button"
                            onClick={() => toggleStrategyItem(id)}
                            className={`p-3.5 rounded-xl border-2 flex flex-col items-center text-center gap-2 cursor-pointer ${
                              picked
                                ? 'bg-amber-200 border-amber-700'
                                : 'bg-white border-[#cfb68d] hover:border-amber-600'
                            }`}
                          >
                            <GameItemIcon id={id} className="w-12 h-12" />
                            <span className="text-xs font-bold text-[#2b1d12]">{item.name}</span>
                          </button>
                        );
                      })}
                    </div>
                    {strategyMsg && (
                      <p className="text-xs font-semibold text-red-800 bg-red-100 p-3 rounded-xl">{strategyMsg}</p>
                    )}
                    <button
                      type="button"
                      onClick={verifyStrategyItems}
                      className="px-6 py-3 rounded-xl bg-[#b45309] hover:bg-[#92400e] text-white font-display font-bold cursor-pointer"
                    >
                      Siapkan Gerobak Persembunyian →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <p className="text-sm font-semibold text-[#432c19]">
                      Langkah 2: Lembu Ampal bergabung dengan Ranggawuni! Apa tindakan paling cerdas untuk merebut kembali istana dari Tohjaya?
                    </p>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <button
                        type="button"
                        onClick={() => handleStrategyChoice('negosiasi')}
                        className="p-4 rounded-xl bg-white border-2 border-[#cfb68d] hover:border-emerald-600 hover:bg-emerald-50 text-left cursor-pointer"
                      >
                        <p className="font-display font-bold text-base text-[#2b1d12]">
                          A. Negosiasi & Satukan Pasukan Pengawal
                        </p>
                        <p className="text-xs text-[#5c3d24] mt-1">
                          Lembu Ampal membujuk pasukan pengawal raja dan pengawal permaisuri untuk bersatu mendukung Ranggawuni.
                        </p>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleStrategyChoice('serang_buta')}
                        className="p-4 rounded-xl bg-white border-2 border-[#cfb68d] hover:border-red-600 hover:bg-red-50 text-left cursor-pointer"
                      >
                        <p className="font-display font-bold text-base text-[#2b1d12]">
                          B. Menyerbu Istana Sendirian Tanpa Sekutu
                        </p>
                        <p className="text-xs text-[#5c3d24] mt-1">
                          Langsung bertarung bertiga menghadapi seluruh pasukan kerajaan Tohjaya.
                        </p>
                      </button>
                    </div>
                    {strategyMsg && (
                      <p className="text-xs font-semibold text-red-800 bg-red-100 p-3 rounded-xl">{strategyMsg}</p>
                    )}
                  </div>
                )}
              </div>
            )}

            {/* 5. MATCH ARTIFACT MINI-GAME (Pos 7) */}
            {activeStage.type === 'MATCH_ARTIFACT' && (
              <div className="space-y-4">
                <p className="text-sm font-semibold text-[#432c19]">
                  Klik gambar peninggalan di sebelah kiri, lalu klik fakta sejarah pasangannya di sebelah kanan ({matchedArtifacts.length}/4 cocok):
                </p>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="grid grid-cols-2 gap-3">
                    {ARTIFACT_PAIRS.map((art) => {
                      const done = matchedArtifacts.includes(art.id);
                      const picked = pickedArtifact === art.id;
                      return (
                        <button
                          key={art.id}
                          type="button"
                          disabled={done}
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setPickedArtifact(art.id);
                            setMatchError('');
                          }}
                          className={`p-2.5 rounded-xl border-2 text-center transition-all cursor-pointer ${
                            done
                              ? 'bg-emerald-100 border-emerald-500 opacity-60'
                              : picked
                                ? 'bg-amber-200 border-amber-700 shadow-md scale-[1.02]'
                                : 'bg-white border-[#cfb68d] hover:border-amber-600'
                          }`}
                        >
                          <div className="h-24 rounded-lg overflow-hidden mb-1.5">
                            <ArtifactIllustration type={art.visual} />
                          </div>
                          <span className="font-display font-bold text-xs text-[#2b1d12]">
                            {art.name}
                          </span>
                        </button>
                      );
                    })}
                  </div>

                  <div className="space-y-2.5 flex flex-col justify-center">
                    {[...ARTIFACT_PAIRS].reverse().map((art) => {
                      const done = matchedArtifacts.includes(art.id);
                      return (
                        <button
                          key={art.id}
                          type="button"
                          disabled={done}
                          onClick={() => handleMatchFact(art.id)}
                          className={`p-4 rounded-xl border-2 text-left font-semibold text-sm transition-all cursor-pointer ${
                            done
                              ? 'bg-emerald-600 border-emerald-800 text-white'
                              : 'bg-white border-[#cfb68d] text-[#2b1d12] hover:bg-amber-50 hover:border-amber-600'
                          }`}
                        >
                          {done ? `✓ ${art.name}: ${art.fact}` : art.fact}
                        </button>
                      );
                    })}
                  </div>
                </div>
                {matchError && (
                  <p className="text-xs font-semibold text-red-800 bg-red-100 p-3 rounded-xl">{matchError}</p>
                )}
              </div>
            )}
          </div>
        ) : null}
      </main>

      {/* TAS ITEM MODAL (Full 15 Items Inventory & Reference) */}
      {showBag && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-4xl rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl max-h-[88vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#4a2f1a] text-amber-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <Backpack className="w-5 h-5 text-amber-300" />
                <h2 className="font-display text-xl font-bold">
                  Tas Petualang · 15 Item Pusaka & Sumber Daya
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setShowBag(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-5 overflow-y-auto wood-scroll">
              <div className="md:col-span-7 grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                {GAME_ITEMS.map((item) => {
                  const owned = Boolean(progress.inventory[item.id]);
                  const active = selectedBagItem === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSelectedBagItem(item.id);
                      }}
                      className={`p-2.5 rounded-xl border-2 flex flex-col items-center text-center transition-all cursor-pointer ${
                        active
                          ? 'bg-amber-200 border-amber-700 shadow'
                          : owned
                            ? 'bg-white border-[#cfb68d] hover:border-amber-600'
                            : 'bg-[#e6d5b8] border-[#c7b089] opacity-60'
                      }`}
                    >
                      <GameItemIcon id={item.id} className="w-11 h-11" />
                      <span className="mt-1 text-[11px] font-bold text-[#2b1d12] leading-tight line-clamp-2">
                        {item.name}
                      </span>
                    </button>
                  );
                })}
              </div>

              <div className="md:col-span-5 bg-[#4a2f1a] text-amber-50 rounded-2xl p-5 flex flex-col justify-between space-y-4">
                <div>
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-xl bg-[#f7ecda]">
                      <GameItemIcon id={bagItemDetail.id} className="w-14 h-14" />
                    </div>
                    <div>
                      <p className="text-xs text-amber-300 font-semibold">
                        {bagItemDetail.category} · {bagItemDetail.sourceFigure}
                      </p>
                      <h3 className="font-display text-lg font-bold text-white">
                        {bagItemDetail.name}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-3 text-sm text-amber-100/95 leading-relaxed">
                    {bagItemDetail.description}
                  </p>
                  <div className="mt-3 pt-3 border-t border-amber-200/20 space-y-2 text-xs">
                    <p>
                      <strong className="text-amber-300">Kaitan Sejarah:</strong>{' '}
                      {bagItemDetail.historicalLink}
                    </p>
                    <p>
                      <strong className="text-emerald-300">Fungsi di Game:</strong>{' '}
                      {bagItemDetail.gameplayEffect}
                    </p>
                  </div>
                </div>
                <div className="text-xs font-semibold text-amber-200">
                  Status:{' '}
                  {progress.inventory[bagItemDetail.id]
                    ? 'Sudah Terkumpul di Tas ✓'
                    : 'Belum Terkumpul (Selesaikan Pos atau Adegan Cerita)'}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* LAPORAN HASIL BELAJAR MODAL (Bab 3.3.2 Laporan Hasil Belajar Guru & Siswa) */}
      {showReport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-xl rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden">
            <div className="px-6 py-4 bg-[#4a2f1a] text-amber-100 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Laporan Hasil Belajar Sejarah</h2>
              <button
                type="button"
                onClick={() => setShowReport(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-4">
              <div className="grid grid-cols-3 gap-3 text-center">
                <div className="p-3 rounded-xl bg-[#efe1c6] border border-[#cfb68d]">
                  <p className="text-xs text-[#6b4226] font-semibold">Total Skor</p>
                  <p className="font-mono-num text-2xl font-bold text-[#2b1d12] mt-1">
                    {progress.totalPoints}
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#efe1c6] border border-[#cfb68d]">
                  <p className="text-xs text-[#6b4226] font-semibold">Pos Misi</p>
                  <p className="font-mono-num text-2xl font-bold text-[#2b1d12] mt-1">
                    {progress.completedStages.length}/8
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-[#efe1c6] border border-[#cfb68d]">
                  <p className="text-xs text-[#6b4226] font-semibold">Item Pusaka</p>
                  <p className="font-mono-num text-2xl font-bold text-[#2b1d12] mt-1">
                    {totalCollectedItems}/15
                  </p>
                </div>
              </div>

              <div className="space-y-1.5 max-h-56 overflow-y-auto wood-scroll">
                {ADVENTURE_STAGES.map((st) => {
                  const s = progress.stageScores[st.id];
                  return (
                    <div
                      key={st.id}
                      className="flex items-center justify-between px-3.5 py-2 rounded-lg bg-white border border-[#d6be96] text-sm"
                    >
                      <span className="font-semibold text-[#2b1d12]">{st.title}</span>
                      <span className="font-mono-num font-bold text-emerald-800">
                        {s !== undefined ? `${s} poin` : 'Belum selesai'}
                      </span>
                    </div>
                  );
                })}
              </div>

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={() => setShowReport(false)}
                  className="px-5 py-2.5 rounded-xl bg-[#3d2817] text-amber-100 font-semibold text-sm cursor-pointer"
                >
                  Tutup Laporan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
