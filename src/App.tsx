import { useCallback, useEffect, useRef, useState } from 'react';
import { AdventureGameMode } from './components/AdventureGameMode';
import { BadgesModal, BadgeUnlockPopup } from './components/BadgesModal';
import { DatabaseStatusToast, DatabaseToastState } from './components/DatabaseStatusToast';
import { EncyclopediaMode } from './components/EncyclopediaMode';
import { GuideModal } from './components/GuideModal';
import { HistoryStoryMode } from './components/HistoryStoryMode';
import { LeaderboardMode } from './components/LeaderboardMode';
import { MainMenu } from './components/MainMenu';
import { PlayerRegistrationModal } from './components/PlayerRegistrationModal';
import { SettingsModal } from './components/SettingsModal';
import { TeacherDashboardMode } from './components/TeacherDashboardMode';
import { HERO_BADGES, evaluateUnlockedBadges, getActiveHeroTitle } from './data/badgesData';
import { buildTpScorePercentMap, computeQuizScore } from './data/learningObjectives';
import {
  AppView,
  AssessmentAttempt,
  AudioSettings,
  HeroBadge,
  ItemId,
  LeaderboardEntry,
  MiniGameId,
  PlayerProfile,
  PlayerProgress,
} from './types/game';
import {
  loadLocalAssessmentAttempts,
  loadPlayerSessionCode,
  saveLocalAssessmentAttempt,
  savePlayerSessionCode,
} from './utils/assessmentStorage';
import { audioEngine } from './utils/audio';
import {
  fetchLeaderboardViaViteClient,
  isViteSupabaseConfigured,
  upsertLeaderboardViaViteClient,
} from './utils/supabaseClient';

const STORAGE_KEY = 'rise_of_nusantara_singasari_v1';
const AUDIO_STORAGE_KEY = 'rise_of_nusantara_audio_v1';
const VOICE_PROFILE_STORAGE_KEY = 'rise_of_nusantara_voice_profile_v1';
const PLAYER_PROFILE_STORAGE_KEY = 'rise_of_nusantara_player_v1';
const LEADERBOARD_CACHE_KEY = 'rise_of_nusantara_leaderboard_cache_v1';

const INITIAL_PROGRESS: PlayerProgress = {
  completedScenes: [],
  discoveredHotspots: [],
  completedStages: [],
  stageScores: {},
  inventory: {
    tas_ransel: 1,
  },
  totalPoints: 0,
  completedMiniGames: [],
  miniGameScores: {},
  solvedPuzzles: [],
  unlockedBadges: [],
};

const INITIAL_AUDIO_SETTINGS: AudioSettings = {
  bgmEnabled: false,
  sfxEnabled: true,
  narrationEnabled: true,
  narrationSource: 'ai',
  volume: 0.65,
};

function buildPlayerId(nama: string, noAbsen: string, kelas: string): string {
  return `${kelas.trim().toLowerCase()}__${noAbsen.trim().toLowerCase()}__${nama.trim().toLowerCase().replace(/\s+/g, '_')}`;
}

export default function App() {
  const [view, setView] = useState<AppView>('MENU');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);
  const [badgesOpen, setBadgesOpen] = useState(false);
  const [badgeQueue, setBadgeQueue] = useState<HeroBadge[]>([]);
  const [switchPlayerOpen, setSwitchPlayerOpen] = useState(false);

  const [playerProfile, setPlayerProfile] = useState<PlayerProfile | null>(() => {
    try {
      const saved = localStorage.getItem(PLAYER_PROFILE_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<PlayerProfile>;
        if (parsed.nama && parsed.noAbsen && parsed.kelas) {
          return {
            id: parsed.id || buildPlayerId(parsed.nama, parsed.noAbsen, parsed.kelas),
            nama: parsed.nama,
            noAbsen: parsed.noAbsen,
            kelas: parsed.kelas,
            createdAt: parsed.createdAt || new Date().toISOString(),
          };
        }
      }
    } catch {
      // Ignore storage read issues
    }
    return null;
  });

  const [leaderboardEntries, setLeaderboardEntries] = useState<LeaderboardEntry[]>(() => {
    try {
      const cached = localStorage.getItem(LEADERBOARD_CACHE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage read issues
    }
    return [];
  });
  const [leaderboardLoading, setLeaderboardLoading] = useState(false);
  const [leaderboardError, setLeaderboardError] = useState<string | null>(null);
  const [dbToast, setDbToast] = useState<DatabaseToastState | null>(null);
  const [dbRetrying, setDbRetrying] = useState(false);
  const dbToastErrorActiveRef = useRef(false);

  const [audioSettings, setAudioSettings] = useState<AudioSettings>(() => {
    try {
      const saved = localStorage.getItem(AUDIO_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as Partial<AudioSettings> & { narrationSource?: string };
        return {
          ...INITIAL_AUDIO_SETTINGS,
          ...parsed,
          narrationSource: parsed.narrationSource === 'browser' ? 'browser' : 'ai',
        };
      }
    } catch {
      // Ignore storage read issues
    }
    return INITIAL_AUDIO_SETTINGS;
  });

  const [progress, setProgress] = useState<PlayerProgress>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        return { ...INITIAL_PROGRESS, ...JSON.parse(saved) };
      }
    } catch {
      // Ignore storage read issues
    }
    return INITIAL_PROGRESS;
  });

  const knownBadgesRef = useRef<Set<string>>(new Set(evaluateUnlockedBadges(progress)));

  const [assessmentAttempts, setAssessmentAttempts] = useState<AssessmentAttempt[]>(() =>
    loadLocalAssessmentAttempts(playerProfile?.id)
  );
  const [activeSessionCode, setActiveSessionCode] = useState<string>(() =>
    loadPlayerSessionCode(playerProfile?.id)
  );

  useEffect(() => {
    setAssessmentAttempts(loadLocalAssessmentAttempts(playerProfile?.id));
    setActiveSessionCode(loadPlayerSessionCode(playerProfile?.id));
  }, [playerProfile?.id]);

  const handleSaveAssessmentAttempt = useCallback(
    (attempt: AssessmentAttempt) => {
      saveLocalAssessmentAttempt(attempt);
      if (playerProfile?.id) {
        savePlayerSessionCode(playerProfile.id, attempt.sessionCode);
      }
      setActiveSessionCode(attempt.sessionCode);
      setAssessmentAttempts(loadLocalAssessmentAttempts(playerProfile?.id));
    },
    [playerProfile?.id]
  );

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write issues
    }
  }, [progress]);

  useEffect(() => {
    const evaluatedIds = evaluateUnlockedBadges(progress);
    const newlyEarnedIds = evaluatedIds.filter((id) => !knownBadgesRef.current.has(id));
    if (newlyEarnedIds.length > 0) {
      newlyEarnedIds.forEach((id) => knownBadgesRef.current.add(id));
      const newBadges = newlyEarnedIds
        .map((id) => HERO_BADGES.find((b) => b.id === id))
        .filter((b): b is HeroBadge => Boolean(b));
      if (newBadges.length > 0) {
        audioEngine.playSfx('victory');
        setBadgeQueue((prev) => [...prev, ...newBadges]);
      }
      setProgress((prev) => ({
        ...prev,
        unlockedBadges: Array.from(new Set([...(prev.unlockedBadges || []), ...evaluatedIds])),
      }));
    }
  }, [progress]);

  useEffect(() => {
    audioEngine.updateSettings(audioSettings);
    try {
      localStorage.setItem(AUDIO_STORAGE_KEY, JSON.stringify(audioSettings));
    } catch {
      // Ignore storage write issues
    }
  }, [audioSettings]);

  useEffect(() => {
    try {
      const savedProfile = localStorage.getItem(VOICE_PROFILE_STORAGE_KEY);
      if (savedProfile) {
        audioEngine.setVoiceProfile(JSON.parse(savedProfile));
        return;
      }
    } catch {
      // Ignore storage read issues
    }

    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.voiceProfile) {
          audioEngine.setVoiceProfile(data.voiceProfile);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    if (!dbToast || dbToast.variant !== 'success') return;
    const timer = window.setTimeout(() => {
      setDbToast((current) => (current?.id === dbToast.id ? null : current));
    }, 3500);
    return () => window.clearTimeout(timer);
  }, [dbToast]);

  const extractResponseError = async (res: Response): Promise<string> => {
    const contentType = res.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        const errBody = (await res.json()) as { error?: string };
        if (errBody?.error && errBody.error.trim()) {
          return errBody.error.trim();
        }
      } catch {
        // Ignore malformed JSON error payload
      }
      return `Server merespons status HTTP ${res.status}`;
    }
    if (res.status === 404) {
      return 'Server API (/api/leaderboard) tidak ditemukan (HTTP 404). Aplikasi kemungkinan dibuka dari link statis (Share Preview) yang belum menjalankan backend server; gunakan Preview Editor atau Deploy App agar database Supabase aktif.';
    }
    if (res.ok) {
      return 'Server mengembalikan halaman non-JSON (backend API belum aktif)';
    }
    return `HTTP ${res.status} (server database tidak dapat diakses)`;
  };

  const fetchLeaderboard = useCallback(async () => {
    setLeaderboardLoading(true);
    setLeaderboardError(null);

    const hasViteFallback = isViteSupabaseConfigured();
    const maxAttempts = hasViteFallback ? 1 : 3;
    let lastReason = '';

    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        const res = await fetch('/api/leaderboard', {
          cache: 'no-store',
          credentials: 'same-origin',
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error(await extractResponseError(res));
        }
        const data = (await res.json()) as { entries?: LeaderboardEntry[] };
        if (!Array.isArray(data.entries)) {
          throw new Error('Format data ranking dari server tidak valid');
        }
        setLeaderboardEntries(data.entries);
        setLeaderboardError(null);
        try {
          localStorage.setItem(LEADERBOARD_CACHE_KEY, JSON.stringify(data.entries));
        } catch {
          // Ignore cache write errors
        }
        if (dbToastErrorActiveRef.current) {
          dbToastErrorActiveRef.current = false;
          setDbToast({
            id: Date.now(),
            variant: 'success',
            operation: 'fetch',
            title: 'Koneksi Database Pulih',
            message: 'Data papan ranking berhasil dimuat ulang langsung dari server database.',
          });
        }
        setLeaderboardLoading(false);
        return;
      } catch (err) {
        lastReason = err instanceof Error ? err.message : 'Koneksi ke server database gagal';
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, attempt * 800));
        }
      }
    }

    if (hasViteFallback) {
      try {
        const entries = await fetchLeaderboardViaViteClient();
        setLeaderboardEntries(entries);
        setLeaderboardError(null);
        try {
          localStorage.setItem(LEADERBOARD_CACHE_KEY, JSON.stringify(entries));
        } catch {
          // Ignore cache write errors
        }
        if (dbToastErrorActiveRef.current) {
          dbToastErrorActiveRef.current = false;
          setDbToast({
            id: Date.now(),
            variant: 'success',
            operation: 'fetch',
            title: 'Koneksi Database Pulih',
            message: 'Data papan ranking berhasil dimuat dari Supabase (Vite).',
          });
        }
        setLeaderboardLoading(false);
        return;
      } catch (viteErr) {
        lastReason =
          viteErr instanceof Error
            ? `Supabase Vite: ${viteErr.message}`
            : 'Gagal memuat Supabase dari Vite';
      }
    }

    console.error('[fetchLeaderboard] Gagal terhubung ke database:', lastReason);
    setLeaderboardError(
      `Menampilkan data ranking tersimpan lokal (server database belum merespons: ${lastReason}).`
    );
    dbToastErrorActiveRef.current = true;
    setDbToast({
      id: Date.now(),
      variant: 'error',
      operation: 'fetch',
      title: 'Gagal Memuat Data Ranking',
      message:
        'Tidak dapat terhubung ke server database papan ranking. Data cadangan lokal ditampilkan sementara agar kamu tetap bisa melihat progres.',
      detail: lastReason,
    });
    setLeaderboardLoading(false);
  }, []);

  const syncPlayerToLeaderboard = useCallback(
    async (profile: PlayerProfile, currentProgress: PlayerProgress) => {
      const unlockedBadges = evaluateUnlockedBadges(currentProgress);
      const heroTitle = getActiveHeroTitle(currentProgress);
      const quizScore = computeQuizScore(currentProgress);
      const tpScores = buildTpScorePercentMap(currentProgress);
      const payload = {
        id: profile.id,
        nama: profile.nama,
        noAbsen: profile.noAbsen,
        kelas: profile.kelas,
        totalPoints: currentProgress.totalPoints,
        completedStagesCount: currentProgress.completedStages.length,
        completedScenesCount: currentProgress.completedScenes.length,
        collectedItemsCount: Object.keys(currentProgress.inventory).length,
        badgesCount: unlockedBadges.length,
        heroTitle,
        quizScore,
        tpScores,
      };

      try {
        const res = await fetch('/api/leaderboard', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          cache: 'no-store',
          credentials: 'same-origin',
          body: JSON.stringify(payload),
        });
        const contentType = res.headers.get('content-type') || '';
        if (!res.ok || !contentType.includes('application/json')) {
          throw new Error(await extractResponseError(res));
        }
        const data = (await res.json()) as { entries?: LeaderboardEntry[] };
        if (Array.isArray(data.entries)) {
          setLeaderboardEntries(data.entries);
          setLeaderboardError(null);
          try {
            localStorage.setItem(LEADERBOARD_CACHE_KEY, JSON.stringify(data.entries));
          } catch {
            // Ignore cache write errors
          }
          if (dbToastErrorActiveRef.current) {
            dbToastErrorActiveRef.current = false;
            setDbToast({
              id: Date.now(),
              variant: 'success',
              operation: 'sync',
              title: 'Skor Tersimpan ke Database',
              message: 'Progres dan skor terbarumu berhasil disinkronkan ke server database.',
            });
          }
        }
      } catch (err) {
        let reason =
          err instanceof Error ? err.message : 'Koneksi ke server database terputus';

        if (isViteSupabaseConfigured()) {
          try {
            const entries = await upsertLeaderboardViaViteClient(payload);
            setLeaderboardEntries(entries);
            setLeaderboardError(null);
            try {
              localStorage.setItem(LEADERBOARD_CACHE_KEY, JSON.stringify(entries));
            } catch {
              // Ignore cache write errors
            }
            if (dbToastErrorActiveRef.current) {
              dbToastErrorActiveRef.current = false;
              setDbToast({
                id: Date.now(),
                variant: 'success',
                operation: 'sync',
                title: 'Skor Tersimpan ke Database',
                message: 'Progres dan skor terbarumu berhasil disinkronkan ke Supabase (Vite).',
              });
            }
            return;
          } catch (viteErr) {
            reason =
              viteErr instanceof Error
                ? `Supabase Vite: ${viteErr.message}`
                : 'Gagal sinkronisasi Supabase dari Vite';
          }
        }

        console.error('[syncPlayerToLeaderboard] Gagal sinkronisasi ke database:', reason);

        // Offline fallback: update local cached leaderboard gracefully
        setLeaderboardEntries((prev) => {
          const entry: LeaderboardEntry = {
            ...payload,
            updatedAt: new Date().toISOString(),
          };
          const idx = prev.findIndex((p) => p.id === entry.id);
          const next = idx >= 0 ? prev.map((p, i) => (i === idx ? entry : p)) : [...prev, entry];
          next.sort((a, b) => b.totalPoints - a.totalPoints);
          try {
            localStorage.setItem(LEADERBOARD_CACHE_KEY, JSON.stringify(next));
          } catch {
            // Ignore cache write errors
          }
          return next;
        });

        setLeaderboardError(
          `Skor tersimpan sementara di perangkat ini (gagal sinkron ke database: ${reason}).`
        );
        dbToastErrorActiveRef.current = true;
        setDbToast({
          id: Date.now(),
          variant: 'error',
          operation: 'sync',
          title: 'Sinkronisasi Skor Database Gagal',
          message:
            'Skor dan progresmu tetap aman tersimpan di perangkat ini, namun belum berhasil dikirim ke server database.',
          detail: reason,
        });
      }
    },
    []
  );

  const handleRetryDatabase = useCallback(async () => {
    setDbRetrying(true);
    try {
      if (dbToast?.operation === 'sync' && playerProfile) {
        await syncPlayerToLeaderboard(playerProfile, progress);
      } else {
        await fetchLeaderboard();
      }
    } finally {
      setDbRetrying(false);
    }
  }, [dbToast?.operation, fetchLeaderboard, playerProfile, progress, syncPlayerToLeaderboard]);

  useEffect(() => {
    fetchLeaderboard();
  }, [fetchLeaderboard]);

  useEffect(() => {
    if (!playerProfile) return;
    syncPlayerToLeaderboard(playerProfile, progress);
  }, [playerProfile, progress, syncPlayerToLeaderboard]);

  const handleSavePlayerProfile = (data: { nama: string; noAbsen: string; kelas: string }) => {
    const nextId = buildPlayerId(data.nama, data.noAbsen, data.kelas);
    const isDifferentPlayer = Boolean(playerProfile && playerProfile.id !== nextId);

    const nextProfile: PlayerProfile = {
      id: nextId,
      nama: data.nama,
      noAbsen: data.noAbsen,
      kelas: data.kelas,
      createdAt: new Date().toISOString(),
    };

    try {
      localStorage.setItem(PLAYER_PROFILE_STORAGE_KEY, JSON.stringify(nextProfile));
    } catch {
      // Ignore storage write errors
    }

    if (isDifferentPlayer) {
      knownBadgesRef.current = new Set();
      setBadgeQueue([]);
      setProgress(INITIAL_PROGRESS);
      try {
        localStorage.removeItem(STORAGE_KEY);
      } catch {
        // Ignore storage errors
      }
    }

    setPlayerProfile(nextProfile);
    setSwitchPlayerOpen(false);
  };

  const handleNavigate = (nextView: AppView) => {
    if (!playerProfile && nextView !== 'TEACHER' && nextView !== 'MENU') return;
    audioEngine.playSfx('click');
    audioEngine.stopNarration();
    audioEngine.stopTenseAmbience();
    if (nextView === 'LEADERBOARD') {
      fetchLeaderboard();
    }
    setView(nextView);
  };

  const handleMarkSceneComplete = (sceneId: number) => {
    setProgress((prev) => {
      if (prev.completedScenes.includes(sceneId)) return prev;
      return {
        ...prev,
        completedScenes: [...prev.completedScenes, sceneId],
      };
    });
  };

  const handleDiscoverHotspot = (sceneId: number, rewardItemId?: ItemId) => {
    setProgress((prev) => {
      const alreadyFound = prev.discoveredHotspots.includes(sceneId);
      const nextHotspots = alreadyFound ? prev.discoveredHotspots : [...prev.discoveredHotspots, sceneId];
      const nextInv = { ...prev.inventory };
      if (rewardItemId) {
        nextInv[rewardItemId] = (nextInv[rewardItemId] || 0) + 1;
      }
      return {
        ...prev,
        discoveredHotspots: nextHotspots,
        inventory: nextInv,
        totalPoints: alreadyFound ? prev.totalPoints : prev.totalPoints + 15,
      };
    });
  };

  const handleCompleteStage = (stageId: number, scoreEarned: number, rewardItems: ItemId[]) => {
    setProgress((prev) => {
      const nextCompleted = prev.completedStages.includes(stageId)
        ? prev.completedStages
        : [...prev.completedStages, stageId];
      const prevStageScore = prev.stageScores[stageId] || 0;
      const bestStageScore = Math.max(prevStageScore, scoreEarned);
      const deltaPoints = Math.max(0, bestStageScore - prevStageScore);

      const nextInv = { ...prev.inventory };
      rewardItems.forEach((rid) => {
        nextInv[rid] = (nextInv[rid] || 0) + 1;
      });

      return {
        ...prev,
        completedStages: nextCompleted,
        stageScores: { ...prev.stageScores, [stageId]: bestStageScore },
        inventory: nextInv,
        totalPoints: prev.totalPoints + deltaPoints,
      };
    });
  };

  const handleCompleteMiniGame = (
    miniGameId: MiniGameId,
    scoreEarned: number,
    puzzleArtifactId?: string
  ) => {
    setProgress((prev) => {
      const prevCompleted = prev.completedMiniGames || [];
      const nextCompleted = prevCompleted.includes(miniGameId)
        ? prevCompleted
        : [...prevCompleted, miniGameId];

      const prevSolvedPuzzles = prev.solvedPuzzles || [];
      const nextSolvedPuzzles =
        puzzleArtifactId && !prevSolvedPuzzles.includes(puzzleArtifactId)
          ? [...prevSolvedPuzzles, puzzleArtifactId]
          : prevSolvedPuzzles;

      const prevMiniScores = prev.miniGameScores || {};
      const prevBest = prevMiniScores[miniGameId] || 0;
      const bestScore = Math.max(prevBest, scoreEarned);
      const isNewPuzzleSlice =
        miniGameId === 'artifact_puzzle' &&
        Boolean(puzzleArtifactId) &&
        !prevSolvedPuzzles.includes(puzzleArtifactId!);
      const deltaPoints = isNewPuzzleSlice
        ? scoreEarned
        : Math.max(0, bestScore - prevBest);

      return {
        ...prev,
        completedMiniGames: nextCompleted,
        miniGameScores: { ...prevMiniScores, [miniGameId]: bestScore },
        solvedPuzzles: nextSolvedPuzzles,
        totalPoints: prev.totalPoints + deltaPoints,
      };
    });
  };

  const handleResetProgress = () => {
    audioEngine.playSfx('click');
    knownBadgesRef.current = new Set();
    setBadgeQueue([]);
    setProgress(INITIAL_PROGRESS);
    localStorage.removeItem(STORAGE_KEY);
    setSettingsOpen(false);
  };

  return (
    <>
      {view === 'MENU' && (
        <MainMenu
          onNavigate={handleNavigate}
          onOpenSettings={() => {
            audioEngine.playSfx('click');
            setSettingsOpen(true);
          }}
          onOpenGuide={() => {
            audioEngine.playSfx('click');
            setGuideOpen(true);
          }}
          onOpenBadges={() => {
            audioEngine.playSfx('click');
            setBadgesOpen(true);
          }}
          onSwitchPlayer={() => {
            audioEngine.playSfx('click');
            setSwitchPlayerOpen(true);
          }}
          playerProfile={playerProfile}
          progress={progress}
          bgmEnabled={audioSettings.bgmEnabled}
          onToggleBgm={() => {
            audioEngine.playSfx('click');
            setAudioSettings((s) => ({ ...s, bgmEnabled: !s.bgmEnabled }));
          }}
        />
      )}

      {view === 'STORY' && (
        <HistoryStoryMode
          onBackMenu={() => handleNavigate('MENU')}
          onGoToGame={() => handleNavigate('GAME')}
          progress={progress}
          onMarkSceneComplete={handleMarkSceneComplete}
          onDiscoverHotspot={handleDiscoverHotspot}
          narrationEnabled={audioSettings.narrationEnabled}
          playerProfile={playerProfile}
          assessmentAttempts={assessmentAttempts}
          activeSessionCode={activeSessionCode}
          onSaveAssessmentAttempt={handleSaveAssessmentAttempt}
        />
      )}

      {view === 'ENCYCLOPEDIA' && (
        <EncyclopediaMode
          onBackMenu={() => handleNavigate('MENU')}
          narrationEnabled={audioSettings.narrationEnabled}
        />
      )}

      {view === 'GAME' && (
        <AdventureGameMode
          onBackMenu={() => handleNavigate('MENU')}
          progress={progress}
          onCompleteStage={handleCompleteStage}
          onCompleteMiniGame={handleCompleteMiniGame}
          onOpenBadges={() => setBadgesOpen(true)}
        />
      )}

      {view === 'LEADERBOARD' && (
        <LeaderboardMode
          onBackMenu={() => handleNavigate('MENU')}
          onGoToGame={() => handleNavigate('GAME')}
          entries={leaderboardEntries}
          currentPlayer={playerProfile}
          loading={leaderboardLoading}
          error={leaderboardError}
          onRefresh={fetchLeaderboard}
        />
      )}

      {view === 'TEACHER' && (
        <TeacherDashboardMode onBackMenu={() => handleNavigate('MENU')} />
      )}

      <BadgesModal
        open={badgesOpen}
        onClose={() => setBadgesOpen(false)}
        progress={progress}
        playerName={playerProfile?.nama}
      />

      <BadgeUnlockPopup
        badge={badgeQueue[0] || null}
        onClose={() => setBadgeQueue((prev) => prev.slice(1))}
        onOpenGallery={() => {
          setBadgeQueue((prev) => prev.slice(1));
          setBadgesOpen(true);
        }}
      />

      <PlayerRegistrationModal
        open={(!playerProfile && view !== 'TEACHER') || switchPlayerOpen}
        initialProfile={switchPlayerOpen ? null : playerProfile}
        allowCancel={Boolean(playerProfile)}
        onCancel={() => setSwitchPlayerOpen(false)}
        onSubmit={handleSavePlayerProfile}
        onOpenTeacherPortal={() => handleNavigate('TEACHER')}
      />

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={audioSettings}
        onChange={setAudioSettings}
        onResetProgress={handleResetProgress}
      />

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />

      <DatabaseStatusToast
        toast={dbToast}
        retrying={dbRetrying}
        onRetry={handleRetryDatabase}
        onDismiss={() => {
          dbToastErrorActiveRef.current = false;
          setDbToast(null);
        }}
      />
    </>
  );
}
