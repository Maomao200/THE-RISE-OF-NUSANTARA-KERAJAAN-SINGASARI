import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  ClipboardCheck,
  CloudLightning,
  Grid,
  Home,
  Loader2,
  Play,
  Sparkles,
  Square,
  Volume2,
  X,
} from 'lucide-react';
import { computeNGain, formatAssessmentTimestamp } from '../data/prePostQuestions';
import { CHARACTERS_DATA, GAME_ITEMS, SCENE_NARRATION_AUDIO, STORY_SCENES } from '../data/singasariData';
import {
  AssessmentAttempt,
  AssessmentKind,
  CharacterEntry,
  ItemId,
  PlayerProfile,
  PlayerProgress,
} from '../types/game';
import { audioEngine, NarrationState } from '../utils/audio';
import { PrePostTestModal } from './PrePostTestModal';
import { CharacterAvatar } from './svg/CharacterAvatar';
import { GameItemIcon } from './svg/GameItemIcon';
import { SceneStage } from './svg/SceneStage';

interface HistoryStoryModeProps {
  onBackMenu: () => void;
  onGoToGame: () => void;
  progress: PlayerProgress;
  onMarkSceneComplete: (sceneId: number) => void;
  onDiscoverHotspot: (sceneId: number, rewardItemId?: ItemId) => void;
  narrationEnabled: boolean;
  playerProfile: PlayerProfile | null;
  assessmentAttempts: AssessmentAttempt[];
  activeSessionCode?: string;
  onSaveAssessmentAttempt: (attempt: AssessmentAttempt) => void;
}

const TENSE_SCENE_IDS = new Set([4, 8, 10, 12, 13, 14, 15, 16, 17, 18, 19, 22]);
const LIGHTNING_SCENE_IDS = new Set([8, 10, 12, 13, 14, 15, 16, 19, 22]);

export const HistoryStoryMode: React.FC<HistoryStoryModeProps> = ({
  onBackMenu,
  onGoToGame,
  progress,
  onMarkSceneComplete,
  onDiscoverHotspot,
  narrationEnabled,
  playerProfile,
  assessmentAttempts,
  activeSessionCode,
  onSaveAssessmentAttempt,
}) => {
  const hasPretestAttempt = useMemo(
    () => assessmentAttempts.some((a) => a.kind === 'pretest'),
    [assessmentAttempts]
  );
  const latestPretest = useMemo(
    () => assessmentAttempts.find((a) => a.kind === 'pretest') || null,
    [assessmentAttempts]
  );
  const latestPosttest = useMemo(
    () => assessmentAttempts.find((a) => a.kind === 'posttest') || null,
    [assessmentAttempts]
  );

  const [currentIndex, setCurrentIndex] = useState(0); // 0..22 = Adegan 1..23, 23 = Penutup & Kolase
  const [scene1Unlocked, setScene1Unlocked] = useState<boolean>(hasPretestAttempt);
  const [assessmentModalKind, setAssessmentModalKind] = useState<AssessmentKind | null>(
    hasPretestAttempt ? null : 'pretest'
  );
  const [showSceneGrid, setShowSceneGrid] = useState(false);
  const [hotspotModalOpen, setHotspotModalOpen] = useState(false);
  const [selectedQuoteChar, setSelectedQuoteChar] = useState<CharacterEntry | null>(null);

  const [narrationState, setNarrationState] = useState<NarrationState>({ status: 'idle' });

  const isEpilogue = currentIndex >= STORY_SCENES.length;
  const activeScene = !isEpilogue ? STORY_SCENES[currentIndex] : null;
  const isTenseScene = activeScene ? TENSE_SCENE_IDS.has(activeScene.id) : false;
  const hasLightning = activeScene ? LIGHTNING_SCENE_IDS.has(activeScene.id) : false;

  useEffect(() => {
    const unsub = audioEngine.subscribeNarration(setNarrationState);
    return () => {
      unsub();
      audioEngine.stopNarration();
      audioEngine.stopTenseAmbience();
    };
  }, []);

  useEffect(() => {
    // Tahan pembukaan & narasi Adegan 1 atau penutup saat gerbang Pretest/Posttest aktif
    if (!scene1Unlocked || assessmentModalKind !== null) {
      audioEngine.stopNarration();
      audioEngine.stopTenseAmbience();
      return;
    }

    if (activeScene) {
      onMarkSceneComplete(activeScene.id);
      if (TENSE_SCENE_IDS.has(activeScene.id)) {
        audioEngine.startTenseAmbience(LIGHTNING_SCENE_IDS.has(activeScene.id));
      } else {
        audioEngine.stopTenseAmbience();
      }

      if (narrationEnabled) {
        audioEngine.speak(
          `${activeScene.title}. ${activeScene.narration}`,
          SCENE_NARRATION_AUDIO[activeScene.id],
          `Rekaman Narator · Adegan ${activeScene.id}`
        );
      }
    } else {
      audioEngine.stopTenseAmbience();
      if (isEpilogue && narrationEnabled) {
        audioEngine.speak(
          'Dari Ken Arok hingga runtuhnya Singasari, kita belajar bahwa kekuasaan, ambisi, dan kebijaksanaan menentukan sejarah.'
        );
      }
    }
    return () => {
      audioEngine.stopNarration();
      audioEngine.stopTenseAmbience();
    };
  }, [currentIndex, narrationEnabled, scene1Unlocked, assessmentModalKind]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleNext = () => {
    audioEngine.playSfx('click');
    setHotspotModalOpen(false);
    if (currentIndex === STORY_SCENES.length - 1) {
      onMarkSceneComplete(23);
      setCurrentIndex(STORY_SCENES.length);
      if (!latestPosttest) {
        setAssessmentModalKind('posttest');
      }
      return;
    }
    if (currentIndex < STORY_SCENES.length) {
      setCurrentIndex((prev) => prev + 1);
    }
  };

  const handlePrev = () => {
    audioEngine.playSfx('click');
    setHotspotModalOpen(false);
    if (currentIndex > 0) {
      setCurrentIndex((prev) => prev - 1);
    }
  };

  const handleHotspotClick = () => {
    if (!activeScene?.hotspot) return;
    if (activeScene.id === 7) audioEngine.playSfx('meteor');
    else if (activeScene.id === 8) audioEngine.playSfx('forge');
    else if (activeScene.id === 10 || activeScene.id === 14 || activeScene.id === 15) audioEngine.playSfx('thunder');
    else if (activeScene.id === 4 || activeScene.id === 12 || activeScene.id === 19) audioEngine.playSfx('sword');
    else if (activeScene.id === 16 || activeScene.id === 17) audioEngine.playSfx('wind');
    else audioEngine.playSfx('collect');

    onDiscoverHotspot(activeScene.id, activeScene.hotspot.rewardItemId);
    setHotspotModalOpen(true);
  };

  const rewardItem = activeScene?.hotspot?.rewardItemId
    ? GAME_ITEMS.find((it) => it.id === activeScene.hotspot?.rewardItemId)
    : undefined;

  const posttestNGain =
    latestPretest && latestPosttest
      ? computeNGain(latestPretest.scorePercent, latestPosttest.scorePercent)
      : null;

  return (
    <div className="min-h-screen w-full bg-[#e9dcc4] flex flex-col">
      {/* Top Bar */}
      <header className="w-full bg-[#4a2f1a] text-amber-100 border-b-4 border-[#2b1d12] px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          <button
            type="button"
            onClick={() => {
              audioEngine.stopNarration();
              audioEngine.playSfx('click');
              onBackMenu();
            }}
            className="px-3.5 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4" />
            <span>Menu Utama</span>
          </button>

          <h1 className="font-display text-lg sm:text-xl font-bold text-amber-200 truncate">
            Sejarah Kerajaan Singasari
          </h1>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                audioEngine.stopNarration();
                audioEngine.playSfx('click');
                setAssessmentModalKind(isEpilogue || currentIndex >= 22 ? 'posttest' : 'pretest');
              }}
              className="hidden sm:flex px-3 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-xs sm:text-sm font-semibold items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ClipboardCheck className="w-4 h-4 text-amber-300" />
              <span>{isEpilogue || currentIndex >= 22 ? 'Posttest (20 Soal)' : 'Pretest (20 Soal)'}</span>
            </button>

            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setShowSceneGrid(true);
              }}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#2b1d12] text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <Grid className="w-4 h-4" />
              <span>Pilih Adegan ({progress.completedScenes.length}/23)</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col justify-center">
        {!scene1Unlocked ? (
          <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-8 text-center space-y-4">
            <p className="text-xs font-bold uppercase tracking-widest text-amber-800">
              Persiapan Sebelum Adegan 1
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2b1d12]">
              Gerbang Pretest Opsional Kerajaan Singasari
            </h2>
            <p className="text-sm sm:text-base text-[#432c19] max-w-xl mx-auto">
              Kerjakan 20 soal Pretest dengan Kode Sesi untuk mengukur pemahaman awalmu, atau lewati langsung menuju Adegan 1.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setAssessmentModalKind('pretest');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#b45309] hover:bg-[#92400e] text-white font-display font-bold text-sm cursor-pointer whitespace-nowrap"
              >
                Buka Pretest (20 Soal)
              </button>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setScene1Unlocked(true);
                  setAssessmentModalKind(null);
                }}
                className="px-5 py-2.5 rounded-xl bg-[#d6c29f] hover:bg-[#c8af84] text-[#2b1d12] font-semibold text-sm cursor-pointer whitespace-nowrap"
              >
                Lewati &amp; Buka Adegan 1
              </button>
            </div>
          </div>
        ) : !isEpilogue && activeScene ? (
          <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden">
            {/* Stage + Right Wooden Speaker Panel matching Gambar 3.1.8 Bagian Adegan */}
            <div className="grid grid-cols-1 lg:grid-cols-12">
              <div className="lg:col-span-9 p-4 sm:p-5 bg-[#efe0c5]">
                <SceneStage
                  scene={activeScene}
                  hotspotFound={progress.discoveredHotspots.includes(activeScene.id)}
                  onHotspotClick={handleHotspotClick}
                />
              </div>

              {/* Wooden Control & Speaker Column */}
              <aside className="lg:col-span-3 bg-[#5c3d24] text-amber-100 p-5 flex flex-col justify-between gap-4 border-t-4 lg:border-t-0 lg:border-l-4 border-[#3d2817]">
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      Panel Cerita
                    </span>
                    <span className="font-mono-num text-xs bg-[#3d2817] px-2.5 py-1 rounded-md text-amber-200">
                      {activeScene.id} / 23
                    </span>
                  </div>

                  {/* Stylized Wooden Speaker Graphic inspired by Gambar 3.1.8 */}
                  <div className="rounded-xl bg-[#3d2817] p-3.5 border-2 border-[#7c522c] flex flex-col items-center text-center">
                    <div
                      className={`w-14 h-14 rounded-full bg-[#24170c] border-4 flex items-center justify-center mb-2 shadow-inner transition-colors ${
                        narrationState.status === 'playing'
                          ? 'border-emerald-400'
                          : narrationState.status === 'loading'
                          ? 'border-amber-400'
                          : 'border-[#8c6239]'
                      }`}
                    >
                      {narrationState.status === 'loading' ? (
                        <Loader2 className="w-6 h-6 text-amber-300 animate-spin" />
                      ) : (
                        <Volume2 className="w-6 h-6 text-amber-300" />
                      )}
                    </div>

                    <p className="text-[11px] font-medium text-amber-100/90 min-h-[2rem] flex items-center justify-center">
                      {narrationState.status === 'loading' && 'Menyiapkan suara narator...'}
                      {narrationState.status === 'playing' &&
                        (narrationState.sourceLabel || 'Sedang membacakan narasi...')}
                      {narrationState.status === 'error' &&
                        (narrationState.errorMessage || 'Memakai suara cadangan browser.')}
                      {narrationState.status === 'idle' && 'Narator siap membacakan'}
                    </p>

                    <div className="w-full flex gap-1.5 mt-2">
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('click');
                          if (narrationState.status === 'playing' || narrationState.status === 'loading') {
                            audioEngine.stopNarration();
                          } else {
                            audioEngine.speak(
                              `${activeScene.title}. ${activeScene.narration}`,
                              SCENE_NARRATION_AUDIO[activeScene.id],
                              `Rekaman Narator · Adegan ${activeScene.id}`,
                              true
                            );
                          }
                        }}
                        className={`flex-1 py-2 px-2.5 rounded-lg font-semibold text-xs cursor-pointer transition-colors flex items-center justify-center gap-1.5 ${
                          narrationState.status === 'playing' || narrationState.status === 'loading'
                            ? 'bg-red-600 hover:bg-red-500 text-white'
                            : 'bg-amber-500 hover:bg-amber-400 text-[#2b1d12]'
                        }`}
                      >
                        {narrationState.status === 'playing' || narrationState.status === 'loading' ? (
                          <>
                            <Square className="w-3.5 h-3.5" />
                            <span>Hentikan Suara</span>
                          </>
                        ) : (
                          <>
                            <Play className="w-3.5 h-3.5" />
                            <span>Bacakan Narasi</span>
                          </>
                        )}
                      </button>
                    </div>

                    {isTenseScene && (
                      <button
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('tension');
                          if (hasLightning) {
                            window.setTimeout(() => audioEngine.playSfx('thunder'), 180);
                          }
                        }}
                        className="w-full mt-2 py-1.5 px-2.5 rounded-lg bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                      >
                        <CloudLightning className="w-3.5 h-3.5 text-yellow-300" />
                        <span>{hasLightning ? 'Putar Efek Petir & Tegang' : 'Putar Efek Suara Tegang'}</span>
                      </button>
                    )}
                  </div>

                  {/* Quick Pretest/Posttest Trigger on Scene 1 or Scene 23 */}
                  {(activeScene.id === 1 || activeScene.id === 23) && (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.stopNarration();
                        audioEngine.playSfx('click');
                        setAssessmentModalKind(activeScene.id === 1 ? 'pretest' : 'posttest');
                      }}
                      className="w-full py-2 px-3 rounded-xl bg-[#3d2817] hover:bg-[#4a2f1a] border border-amber-400/40 text-amber-200 text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <ClipboardCheck className="w-4 h-4 text-amber-300 shrink-0" />
                      <span>
                        {activeScene.id === 1
                          ? latestPretest
                            ? `Pretest: ${latestPretest.scorePercent}/100`
                            : 'Pretest Opsional (20 Soal)'
                          : latestPosttest
                            ? `Posttest: ${latestPosttest.scorePercent}/100`
                            : 'Posttest Opsional (20 Soal)'}
                      </span>
                    </button>
                  )}

                  {/* Characters in scene */}
                  <div>
                    <p className="text-xs font-semibold text-amber-200/80 mb-1.5">Tokoh dalam Adegan:</p>
                    <div className="flex flex-wrap gap-1.5 text-xs text-amber-100">
                      {activeScene.characters.map((cid, i) => {
                        const c = CHARACTERS_DATA.find((x) => x.id === cid);
                        return (
                          <span key={cid}>
                            {c?.name}
                            {i < activeScene.characters.length - 1 ? ' · ' : ''}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>

                {/* Progress Bar */}
                <div>
                  <div className="flex justify-between text-xs text-amber-200/90 mb-1">
                    <span>Kemajuan Cerita</span>
                    <span className="font-mono-num">
                      {Math.round((progress.completedScenes.length / 23) * 100)}%
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#2b1d12] overflow-hidden">
                    <div
                      className="h-full bg-amber-400 transition-all duration-300"
                      style={{ width: `${(progress.completedScenes.length / 23) * 100}%` }}
                    />
                  </div>
                </div>
              </aside>
            </div>

            {/* Bottom Lontar Narration Scroll matching Gambar 3.1.8 */}
            <div className="bg-[#f4e4c1] border-t-4 border-[#6b4226] p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-5">
              <div className="flex-1">
                <h2 className="font-display text-xl sm:text-2xl font-bold text-[#2b1d12]">
                  {activeScene.id}. {activeScene.title}
                </h2>
                <p className="mt-2 text-base text-[#3d2817] leading-relaxed font-medium">
                  {activeScene.narration}
                </p>
                <p className="mt-1.5 text-xs text-[#7c522c]">{activeScene.visualNote}</p>
              </div>

              <div className="flex items-center gap-3 shrink-0 w-full md:w-auto justify-end">
                <button
                  type="button"
                  onClick={handlePrev}
                  disabled={currentIndex === 0}
                  className="px-4 py-2.5 rounded-xl bg-[#d6c29f] hover:bg-[#c8af84] disabled:opacity-40 text-[#2b1d12] font-semibold text-sm flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                >
                  <ArrowLeft className="w-4 h-4" />
                  <span>Sebelumnya</span>
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-[#b45309] hover:bg-[#92400e] text-white font-display font-semibold text-sm flex items-center gap-2 shadow cursor-pointer whitespace-nowrap"
                >
                  <span>
                    {currentIndex === STORY_SCENES.length - 1
                      ? 'Selesai Adegan 23 & Posttest'
                      : 'Selanjutnya'}
                  </span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* Penutup & Kolase Tokoh (Tabel 3.2 Penutup + Menu Scene) */
          <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-6 sm:p-8 space-y-6">
            <div className="text-center max-w-2xl mx-auto">
              <p className="text-xs font-bold uppercase tracking-widest text-amber-800">Penutup Kisah</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold text-[#2b1d12] mt-1">
                Hikmah Sejarah Kerajaan Singasari
              </h2>
              <p className="mt-3 text-base text-[#432c19] leading-relaxed font-medium">
                “Dari Ken Arok hingga runtuhnya Singasari, kita belajar bahwa kekuasaan, ambisi, dan
                kebijaksanaan menentukan sejarah.”
              </p>
            </div>

            {/* Posttest Opsional & Ringkasan Pretest-Posttest sesudah Adegan 23 */}
            <div className="p-5 rounded-xl bg-[#efe1c6] border-2 border-[#cfb68d] flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-xs font-bold uppercase tracking-wider text-[#7c4d2d]">
                  Evaluasi Sesudah Adegan 23 (Opsional)
                </p>
                <h3 className="font-display text-lg font-bold text-[#2b1d12]">
                  {latestPosttest
                    ? `Posttest Selesai · Skor ${latestPosttest.scorePercent}/100`
                    : 'Uji Pemahamanmu dengan Posttest (20 Soal)'}
                </h3>
                <p className="text-xs text-[#432c19] font-mono-num">
                  {latestPosttest
                    ? `Sesi ${latestPosttest.sessionCode} · Selesai ${formatAssessmentTimestamp(
                        latestPosttest.submittedAt
                      )}${
                        latestPretest && posttestNGain
                          ? ` · Pretest ${latestPretest.scorePercent} → Posttest ${latestPosttest.scorePercent} (N-Gain ${
                              posttestNGain.value !== null ? posttestNGain.value.toFixed(2) : '-'
                            })`
                          : ''
                      }`
                    : 'Gunakan Kode Sesi yang sama dengan Pretest (jika ada) untuk melihat N-Gain peningkatan belajarmu.'}
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  audioEngine.stopNarration();
                  audioEngine.playSfx('click');
                  setAssessmentModalKind('posttest');
                }}
                className="px-5 py-2.5 rounded-xl bg-[#b45309] hover:bg-[#92400e] text-white font-display font-bold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
              >
                <ClipboardCheck className="w-4 h-4" />
                <span>{latestPosttest ? 'Lihat / Ulangi Posttest' : 'Kerjakan Posttest (20 Soal)'}</span>
              </button>
            </div>

            <div className="border-t border-[#d6c29f] pt-5">
              <p className="text-center text-sm font-semibold text-[#5c3d24] mb-4">
                Kolase Tokoh Sejarah · Klik wajah tokoh untuk membaca kutipan bijak mereka:
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-3">
                {CHARACTERS_DATA.map((char) => {
                  const selected = selectedQuoteChar?.id === char.id;
                  return (
                    <button
                      key={char.id}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setSelectedQuoteChar(char);
                        if (narrationEnabled) {
                          audioEngine.speak(`${char.name}. ${char.wiseQuote}`);
                        }
                      }}
                      className={`p-2.5 rounded-xl border-2 flex flex-col items-center text-center transition-all cursor-pointer ${
                        selected
                          ? 'bg-amber-100 border-amber-600 shadow-md -translate-y-0.5'
                          : 'bg-[#efe1c6] border-[#cfb68d] hover:border-amber-600'
                      }`}
                    >
                      <CharacterAvatar id={char.id} className="w-14 h-16" />
                      <span className="mt-1 text-xs font-bold text-[#2b1d12] leading-tight line-clamp-2">
                        {char.name}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            {selectedQuoteChar && (
              <div className="p-5 rounded-xl bg-[#4a2f1a] text-amber-100 flex flex-col sm:flex-row items-center gap-4">
                <CharacterAvatar id={selectedQuoteChar.id} className="w-20 h-24 shrink-0" />
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-amber-300 font-semibold">
                    <span>{selectedQuoteChar.name}</span>
                    <span aria-hidden="true">·</span>
                    <span>{selectedQuoteChar.titleGelar}</span>
                  </div>
                  <p className="mt-1.5 font-display text-lg text-white">
                    “{selectedQuoteChar.wiseQuote}”
                  </p>
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
              <button
                type="button"
                onClick={handlePrev}
                className="px-4 py-2.5 rounded-xl bg-[#d6c29f] hover:bg-[#c8af84] text-[#2b1d12] font-semibold text-sm flex items-center gap-2 cursor-pointer whitespace-nowrap"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Kembali ke Adegan 23</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('collect');
                  onGoToGame();
                }}
                className="px-6 py-3 rounded-xl bg-emerald-700 hover:bg-emerald-600 text-white font-display text-base font-semibold shadow-lg cursor-pointer whitespace-nowrap"
              >
                Lanjut ke Peta Permainan & Kuis →
              </button>
            </div>
          </div>
        )}
      </main>

      {/* Hotspot Discovery Modal */}
      {hotspotModalOpen && activeScene?.hotspot && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
          <div className="w-full max-w-md rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-6">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2 text-amber-800 font-display text-lg font-bold">
                <Sparkles className="w-5 h-5 text-amber-600" />
                <span>{activeScene.hotspot.detailTitle}</span>
              </div>
              <button
                type="button"
                onClick={() => setHotspotModalOpen(false)}
                className="p-1 rounded-lg hover:bg-black/10 cursor-pointer"
                aria-label="Tutup detail"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="mt-3 text-sm text-[#3d2817] leading-relaxed">
              {activeScene.hotspot.detailText}
            </p>

            {rewardItem && (
              <div className="mt-4 p-3.5 rounded-xl bg-amber-100 border-2 border-amber-400 flex items-center gap-3">
                <GameItemIcon id={rewardItem.id} className="w-12 h-12 shrink-0" />
                <div>
                  <p className="text-xs font-bold text-amber-900">Item Diperoleh ke Tas Petualang:</p>
                  <p className="font-display font-bold text-[#2b1d12]">{rewardItem.name}</p>
                  <p className="text-xs text-[#5c3d24]">{rewardItem.gameplayEffect}</p>
                </div>
              </div>
            )}

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                onClick={() => setHotspotModalOpen(false)}
                className="px-5 py-2 rounded-xl bg-[#3d2817] text-amber-100 font-semibold text-sm hover:bg-[#5c3d24] cursor-pointer"
              >
                Tutup
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Scene Picker Grid Modal (Menu Pilihan Scene) */}
      {showSceneGrid && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
          <div className="w-full max-w-4xl rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl max-h-[85vh] flex flex-col overflow-hidden">
            <div className="px-6 py-4 bg-[#4a2f1a] text-amber-100 flex items-center justify-between">
              <h2 className="font-display text-xl font-bold">Daftar 23 Adegan Sejarah Singasari</h2>
              <button
                type="button"
                onClick={() => setShowSceneGrid(false)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-5 overflow-y-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3 wood-scroll">
              {STORY_SCENES.map((sc, idx) => {
                const done = progress.completedScenes.includes(sc.id);
                const active = idx === currentIndex;
                return (
                  <button
                    key={sc.id}
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setScene1Unlocked(true);
                      setCurrentIndex(idx);
                      setShowSceneGrid(false);
                    }}
                    className={`p-3 rounded-xl border-2 text-left transition-all cursor-pointer ${
                      active
                        ? 'bg-amber-200 border-amber-700'
                        : 'bg-[#efe1c6] border-[#d3bc96] hover:border-amber-600'
                    }`}
                  >
                    <div className="flex items-center justify-between text-xs font-bold text-[#7c522c]">
                      <span>Adegan {sc.id}</span>
                      {done && <CheckCircle2 className="w-4 h-4 text-emerald-700" />}
                    </div>
                    <p className="mt-1 font-display font-bold text-sm text-[#2b1d12] line-clamp-2">
                      {sc.title}
                    </p>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setScene1Unlocked(true);
                  setCurrentIndex(STORY_SCENES.length);
                  setShowSceneGrid(false);
                }}
                className="p-3 rounded-xl border-2 bg-amber-100 border-amber-600 text-left cursor-pointer"
              >
                <span className="text-xs font-bold text-amber-900">Penutup</span>
                <p className="mt-1 font-display font-bold text-sm text-[#2b1d12]">
                  Kata Bijak & Kolase Tokoh
                </p>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pretest / Posttest Modal */}
      {assessmentModalKind && (
        <PrePostTestModal
          open={Boolean(assessmentModalKind)}
          kind={assessmentModalKind}
          playerProfile={playerProfile}
          initialSessionCode={activeSessionCode || latestPretest?.sessionCode}
          previousAttempts={assessmentAttempts}
          onComplete={(attempt) => {
            onSaveAssessmentAttempt(attempt);
          }}
          onSkipOrFinish={() => {
            if (assessmentModalKind === 'pretest') {
              setScene1Unlocked(true);
            }
            setAssessmentModalKind(null);
          }}
        />
      )}
    </div>
  );
};

