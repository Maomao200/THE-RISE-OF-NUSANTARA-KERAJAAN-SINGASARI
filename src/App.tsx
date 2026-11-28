import { useEffect, useState } from 'react';
import { AdventureGameMode } from './components/AdventureGameMode';
import { EncyclopediaMode } from './components/EncyclopediaMode';
import { GuideModal } from './components/GuideModal';
import { HistoryStoryMode } from './components/HistoryStoryMode';
import { MainMenu } from './components/MainMenu';
import { SettingsModal } from './components/SettingsModal';
import { AppView, AudioSettings, ItemId, PlayerProgress } from './types/game';
import { audioEngine } from './utils/audio';

const STORAGE_KEY = 'rise_of_nusantara_singasari_v1';
const AUDIO_STORAGE_KEY = 'rise_of_nusantara_audio_v1';
const VOICE_PROFILE_STORAGE_KEY = 'rise_of_nusantara_voice_profile_v1';

const INITIAL_PROGRESS: PlayerProgress = {
  completedScenes: [],
  discoveredHotspots: [],
  completedStages: [],
  stageScores: {},
  inventory: {
    tas_ransel: 1,
  },
  totalPoints: 0,
};

const INITIAL_AUDIO_SETTINGS: AudioSettings = {
  bgmEnabled: false,
  sfxEnabled: true,
  narrationEnabled: true,
  narrationSource: 'ai',
  volume: 0.65,
};

export default function App() {
  const [view, setView] = useState<AppView>('MENU');
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [guideOpen, setGuideOpen] = useState(false);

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

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
    } catch {
      // Ignore storage write issues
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

  const handleNavigate = (nextView: AppView) => {
    audioEngine.playSfx('click');
    audioEngine.stopNarration();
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

  const handleResetProgress = () => {
    audioEngine.playSfx('click');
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
        />
      )}

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={audioSettings}
        onChange={setAudioSettings}
        onResetProgress={handleResetProgress}
      />

      <GuideModal open={guideOpen} onClose={() => setGuideOpen(false)} />
    </>
  );
}
