export type AppView = 'MENU' | 'STORY' | 'ENCYCLOPEDIA' | 'GAME' | 'LEADERBOARD' | 'TEACHER';

export type LearningObjectiveId = 'TP1' | 'TP2' | 'TP3' | 'TP4' | 'TP5' | 'TP6';

export interface PlayerProfile {
  id: string;
  nama: string;
  noAbsen: string;
  kelas: string;
  createdAt: string;
}

export interface LeaderboardEntry {
  id: string;
  nama: string;
  noAbsen: string;
  kelas: string;
  totalPoints: number;
  completedStagesCount: number;
  completedScenesCount: number;
  collectedItemsCount: number;
  badgesCount?: number;
  heroTitle?: string;
  quizScore?: number;
  tpScores?: Partial<Record<LearningObjectiveId, number>>;
  updatedAt: string;
}

export type CharacterId =
  | 'ken_arok'
  | 'tunggul_ametung'
  | 'ken_endok'
  | 'ken_dedes'
  | 'pertapa_lohgawe'
  | 'empu_gandring'
  | 'kertajaya'
  | 'anusapati'
  | 'tohjaya'
  | 'ranggawuni'
  | 'mahisa_cempaka'
  | 'lembu_ampal'
  | 'kertanegara'
  | 'raden_wijaya'
  | 'jayakatwang'
  | 'pranaraja';

export type ItemId =
  // 8 Awesome Items (Gambar 3.4.6)
  | 'tas_ransel'
  | 'bulu_angin'
  | 'kitab_pararaton'
  | 'cincin_permata'
  | 'daun_semanggi'
  | 'bola_duri'
  | 'sabuk_prajurit'
  | 'koin_kuno'
  // 7 Resource Items (Gambar 3.4.7)
  | 'batangan_emas'
  | 'batu_meteor'
  | 'kayu_ukir'
  | 'kitab_prasasti'
  | 'kayu_bakar'
  | 'tali_tambang'
  | 'kapas_panen';

export interface GameItem {
  id: ItemId;
  name: string;
  category: 'Pusaka & Petualangan' | 'Sumber Daya Kerajaan';
  sourceFigure: 'Asset Game 1' | 'Asset Game 2';
  description: string;
  historicalLink: string;
  gameplayEffect: string;
  usableInQuiz: boolean;
}

export interface StoryScene {
  id: number;
  title: string;
  era: string;
  narration: string;
  visualNote: string;
  audioCue: string;
  mood: 'mystery' | 'joy' | 'battle' | 'dark' | 'royal' | 'hope';
  characters: CharacterId[];
  hotspot?: {
    label: string;
    detailTitle: string;
    detailText: string;
    rewardItemId?: ItemId;
  };
}

export interface CharacterEntry {
  id: CharacterId;
  name: string;
  role: 'Raja' | 'Tokoh';
  reign?: string;
  titleGelar?: string;
  summary: string;
  trait: string;
  wiseQuote: string;
}

export interface ArtifactEntry {
  id: string;
  name: string;
  location: string;
  year: string;
  pages: string[];
  visualType:
    | 'candi_singasari'
    | 'dwarapala'
    | 'pradnyaparamitha'
    | 'bhairawa'
    | 'durga'
    | 'ganesha'
    | 'joko_dolog'
    | 'candi_kidal'
    | 'relief_garuda'
    | 'keris_gandring';
}

export interface LifeAspectInfographicCard {
  label: string;
  highlight: string;
  summary: string;
  icon: 'wheat' | 'coins' | 'ship' | 'users' | 'crown' | 'handshake' | 'sparkles' | 'landmark' | 'compass' | 'shield';
  imageSrc?: string;
  imageAlt?: string;
  illustrationId?: 'sosial_brahmana' | 'sosial_gotong_royong' | 'politik_diplomasi' | 'politik_estafet';
}

export interface LifeAspectPromptQuestion {
  id: string;
  question: string;
  starterHint: string;
  discussionGuide: string;
}

export interface LifeAspectEntry {
  id: 'ekonomi' | 'sosial' | 'budaya_agama' | 'politik';
  name: string;
  headline: string;
  paragraphs: string[];
  keyHighlights: string[];
  infographicCards?: LifeAspectInfographicCard[];
  promptQuestions?: LifeAspectPromptQuestion[];
}

export interface GlossaryEntry {
  id: string;
  term: string;
  category: 'Jabatan Kerajaan' | 'Politik Nusantara' | 'Keagamaan';
  shortMeaning: string;
  historicalContext: string;
  exampleSentence: string;
  quickCheck: {
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
  };
}

export interface TeacherStudentRecord extends LeaderboardEntry {
  quizScore: number;
  tpScores: Record<LearningObjectiveId, number>;
  tpEstimated?: boolean;
}

export interface QuizQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
  hint: string;
}

export type StageType = 'QUIZ' | 'FORGE' | 'TIMELINE' | 'MATCH_ARTIFACT' | 'STRATEGY';

export interface MapStage {
  id: number;
  title: string;
  subtitle: string;
  location: string;
  type: StageType;
  coords: { x: number; y: number }; // percentage on adventure map
  intro: string;
  rewardItems: ItemId[];
  recommendedItem?: ItemId;
  questions?: QuizQuestion[];
}

export interface VoiceProfile {
  voiceName: 'Zephyr' | 'Kore' | 'Puck' | 'Charon' | 'Fenrir';
  stylePrompt: string;
  summary: string;
}

export interface AudioSettings {
  bgmEnabled: boolean;
  sfxEnabled: boolean;
  narrationEnabled: boolean;
  narrationSource: 'ai' | 'browser';
  volume: number;
}

export type MiniGameId = 'artifact_puzzle' | 'lineage_match';

export type BadgeIconType =
  | 'sword'
  | 'hammer'
  | 'scroll'
  | 'crown'
  | 'shield'
  | 'puzzle'
  | 'tree'
  | 'coin'
  | 'book'
  | 'nusantara';

export interface HeroBadge {
  id: string;
  title: string;
  heroTitle: string;
  category: 'Babak Misi' | 'Item Spesifik' | 'Mini-Game' | 'Koleksi Agung 15 Item';
  description: string;
  requirementText: string;
  colorTheme: 'amber' | 'emerald' | 'sky' | 'crimson' | 'purple' | 'gold';
  iconType: BadgeIconType;
}

export interface PlayerProgress {
  completedScenes: number[];
  discoveredHotspots: number[];
  completedStages: number[];
  stageScores: Record<number, number>;
  inventory: Partial<Record<ItemId, number>>;
  totalPoints: number;
  completedMiniGames?: MiniGameId[];
  miniGameScores?: Partial<Record<MiniGameId, number>>;
  solvedPuzzles?: string[];
  unlockedBadges?: string[];
}

export type AssessmentKind = 'pretest' | 'posttest';

export interface AssessmentQuestion {
  id: string;
  tpId: LearningObjectiveId;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface AssessmentSessionConfig {
  code: string;
  title: string;
  className?: string;
  durationMinutes: number;
  active: boolean;
  createdAt: string;
  source?: 'teacher' | 'env' | 'default';
}

export interface AssessmentAttempt {
  id: string;
  playerId: string;
  nama: string;
  noAbsen: string;
  kelas: string;
  sessionCode: string;
  kind: AssessmentKind;
  answers: number[];
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  tpScores: Record<LearningObjectiveId, number>;
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
  autoSubmitted?: boolean;
}

