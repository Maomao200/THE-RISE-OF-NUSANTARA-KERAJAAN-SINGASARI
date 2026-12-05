import { GlossaryEntry, LeaderboardEntry, LearningObjectiveId, PlayerProgress } from '../types/game';

export interface LearningObjectiveDefinition {
  id: LearningObjectiveId;
  code: LearningObjectiveId;
  title: string;
  description: string;
  evidenceSummary: string;
  maxScore: number;
}

export interface LearningObjectiveResult extends LearningObjectiveDefinition {
  score: number;
  percent: number;
  status: 'Sangat Baik' | 'Tuntas' | 'Berkembang' | 'Belum Mulai';
  detailText: string;
}

export const LEARNING_OBJECTIVES: LearningObjectiveDefinition[] = [
  {
    id: 'TP1',
    code: 'TP1',
    title: 'Asal-Usul Ken Arok & Berdirinya Tumapel',
    description:
      'Menjelaskan perjalanan Ken Arok bersama Pertapa Lohgawe hingga kemenangan Desa Ganter (1222 M).',
    evidenceSummary: 'Pos 1 (Kuis), Pos 3 (Desa Ganter), & Adegan 1–6',
    maxScore: 260,
  },
  {
    id: 'TP2',
    code: 'TP2',
    title: 'Kisah Keris Empu Gandring & Konflik Takhta',
    description:
      'Menganalisis peristiwa penempaan Keris Empu Gandring dan pelajaran moral konflik kekuasaan.',
    evidenceSummary: 'Pos 2 (Penempaan Keris) & Adegan 7–15',
    maxScore: 210,
  },
  {
    id: 'TP3',
    code: 'TP3',
    title: 'Garis Silsilah Dinasti Rajasa',
    description:
      'Menyusun urutan silsilah raja Tumapel–Singasari dari Ken Arok hingga Kertanegara dan Raden Wijaya.',
    evidenceSummary: 'Pos 4 (Urutan Raja) & Mini-Game Garis Silsilah',
    maxScore: 250,
  },
  {
    id: 'TP4',
    code: 'TP4',
    title: 'Strategi Persatuan & Kehidupan Masyarakat',
    description:
      'Menganalisis strategi Lembu Ampal serta aspek ekonomi, sosial, dan Siwa-Buddha di Singasari.',
    evidenceSummary: 'Pos 5 (Strategi), Pos 6 (Kuis Masyarakat), & Adegan 16–20',
    maxScore: 275,
  },
  {
    id: 'TP5',
    code: 'TP5',
    title: 'Peninggalan Sejarah & Koleksi Pusaka',
    description:
      'Mengidentifikasi candi, arca, prasasti Singasari beserta fungsi sejarah dan koleksi item pusaka.',
    evidenceSummary: 'Pos 7 (Cocokkan Arca), Mini-Game Puzzle Peninggalan, & 15 Pusaka',
    maxScore: 350,
  },
  {
    id: 'TP6',
    code: 'TP6',
    title: 'Ekspedisi Pamalayu, Keruntuhan, & Majapahit',
    description:
      'Mengevaluasi cita-cita penyatuan Nusantara Kertanegara, serangan 1292, dan berdirinya Majapahit.',
    evidenceSummary: 'Pos 8 (Ujian Akhir) & Adegan 21–23',
    maxScore: 180,
  },
];

export const QUIZ_STAGE_IDS = [1, 3, 6, 8] as const;

export function computeQuizScore(progress: PlayerProgress): number {
  return QUIZ_STAGE_IDS.reduce((sum, stageId) => sum + (progress.stageScores[stageId] || 0), 0);
}

function resolveStatus(percent: number): LearningObjectiveResult['status'] {
  if (percent >= 85) return 'Sangat Baik';
  if (percent >= 70) return 'Tuntas';
  if (percent > 0) return 'Berkembang';
  return 'Belum Mulai';
}

function countScenesInRange(completedScenes: number[], start: number, end: number): number {
  return completedScenes.filter((id) => id >= start && id <= end).length;
}

export function computeLearningObjectivesReport(progress: PlayerProgress): LearningObjectiveResult[] {
  const scenes = progress.completedScenes || [];
  const stageScores = progress.stageScores || {};
  const miniScores = progress.miniGameScores || {};
  const solvedPuzzlesCount = (progress.solvedPuzzles || []).length;
  const collectedItemsCount = Object.keys(progress.inventory || {}).length;

  const tpRaw: Record<LearningObjectiveId, { score: number; detailText: string }> = {
    TP1: {
      score:
        (stageScores[1] || 0) +
        (stageScores[3] || 0) +
        countScenesInRange(scenes, 1, 6) * 10,
      detailText: `Pos 1: ${stageScores[1] || 0} poin · Pos 3: ${stageScores[3] || 0} poin · ${countScenesInRange(scenes, 1, 6)}/6 adegan`,
    },
    TP2: {
      score: (stageScores[2] || 0) + countScenesInRange(scenes, 7, 15) * 10,
      detailText: `Pos 2 Penempaan: ${stageScores[2] || 0} poin · ${countScenesInRange(scenes, 7, 15)}/9 adegan`,
    },
    TP3: {
      score: (stageScores[4] || 0) + (miniScores.lineage_match || 0),
      detailText: `Pos 4 Urutan Raja: ${stageScores[4] || 0} poin · Mini-Game Silsilah: ${miniScores.lineage_match || 0} poin`,
    },
    TP4: {
      score:
        (stageScores[5] || 0) +
        (stageScores[6] || 0) +
        countScenesInRange(scenes, 16, 20) * 10,
      detailText: `Pos 5: ${stageScores[5] || 0} poin · Pos 6: ${stageScores[6] || 0} poin · ${countScenesInRange(scenes, 16, 20)}/5 adegan`,
    },
    TP5: {
      score:
        (stageScores[7] || 0) +
        Math.min(135, solvedPuzzlesCount * 45) +
        Math.min(75, collectedItemsCount * 5),
      detailText: `Pos 7: ${stageScores[7] || 0} poin · ${solvedPuzzlesCount}/3 puzzle · ${collectedItemsCount}/15 pusaka`,
    },
    TP6: {
      score: (stageScores[8] || 0) + countScenesInRange(scenes, 21, 23) * 10,
      detailText: `Pos 8 Ujian Akhir: ${stageScores[8] || 0} poin · ${countScenesInRange(scenes, 21, 23)}/3 adegan`,
    },
  };

  return LEARNING_OBJECTIVES.map((def) => {
    const raw = tpRaw[def.id];
    const percent = Math.min(100, Math.round((raw.score / def.maxScore) * 100));
    return {
      ...def,
      score: raw.score,
      percent,
      status: resolveStatus(percent),
      detailText: raw.detailText,
    };
  });
}

export function buildTpScorePercentMap(progress: PlayerProgress): Record<LearningObjectiveId, number> {
  const report = computeLearningObjectivesReport(progress);
  return {
    TP1: report[0].percent,
    TP2: report[1].percent,
    TP3: report[2].percent,
    TP4: report[3].percent,
    TP5: report[4].percent,
    TP6: report[5].percent,
  };
}

export function estimateTpAndQuizFromEntry(entry: LeaderboardEntry): {
  quizScore: number;
  tpScores: Record<LearningObjectiveId, number>;
  estimated: boolean;
} {
  if (
    typeof entry.quizScore === 'number' &&
    entry.tpScores &&
    (['TP1', 'TP2', 'TP3', 'TP4', 'TP5', 'TP6'] as LearningObjectiveId[]).every(
      (k) => typeof entry.tpScores?.[k] === 'number'
    )
  ) {
    return {
      quizScore: entry.quizScore,
      tpScores: {
        TP1: entry.tpScores.TP1 || 0,
        TP2: entry.tpScores.TP2 || 0,
        TP3: entry.tpScores.TP3 || 0,
        TP4: entry.tpScores.TP4 || 0,
        TP5: entry.tpScores.TP5 || 0,
        TP6: entry.tpScores.TP6 || 0,
      },
      estimated: false,
    };
  }

  const stageRatio = Math.min(1, entry.completedStagesCount / 8);
  const sceneRatio = Math.min(1, entry.completedScenesCount / 23);
  const itemRatio = Math.min(1, entry.collectedItemsCount / 15);
  const estQuiz = Math.round(
    Math.min(450, Math.max(0, entry.totalPoints * 0.45))
  );

  const stagePct = (threshold: number) =>
    entry.completedStagesCount >= threshold ? Math.round(75 + stageRatio * 25) : Math.round(sceneRatio * 45);

  return {
    quizScore: estQuiz,
    tpScores: {
      TP1: entry.completedStagesCount >= 3 ? 85 : entry.completedStagesCount >= 1 ? 65 : Math.round(sceneRatio * 35),
      TP2: entry.completedStagesCount >= 2 ? 85 : Math.round(sceneRatio * 40),
      TP3: stagePct(4),
      TP4: stagePct(6),
      TP5: Math.min(100, Math.round(itemRatio * 55 + (entry.completedStagesCount >= 7 ? 45 : 0))),
      TP6: stagePct(8),
    },
    estimated: true,
  };
}

export const GLOSSARY_ENTRIES: GlossaryEntry[] = [
  {
    id: 'akuwu',
    term: 'Akuwu',
    category: 'Jabatan Kerajaan',
    shortMeaning: 'Jabatan kepala daerah atau penguasa wilayah setingkat bupati pada masa Kerajaan Kadiri.',
    historicalContext:
      'Sebelum merdeka menjadi kerajaan sendiri, Tumapel dipimpin oleh seorang Akuwu bernama Tunggul Ametung yang berada di bawah kekuasaan Raja Kertajaya dari Kadiri.',
    exampleSentence:
      'Tunggul Ametung menjabat sebagai Akuwu Tumapel sebelum wilayah itu direbut oleh Ken Arok.',
    quickCheck: {
      question: 'Siapakah tokoh yang menjabat sebagai Akuwu Tumapel sebelum Ken Arok mendirikan kerajaan?',
      options: ['Empu Gandring', 'Tunggul Ametung', 'Pertapa Lohgawe'],
      correctIndex: 1,
      explanation: 'Tepat! Tunggul Ametung adalah Akuwu (penguasa daerah) Tumapel di bawah Kerajaan Kadiri.',
    },
  },
  {
    id: 'yuwaraja',
    term: 'Yuwaraja',
    category: 'Jabatan Kerajaan',
    shortMeaning: 'Gelar bagi putra mahkota atau raja muda yang disiapkan menjadi penerus takhta kerajaan.',
    historicalContext:
      'Dalam sistem pemerintahan Singasari dan Jawa Kuno, raja kerap mengangkat putranya sebagai Yuwaraja agar terlatih memimpin sebelum resmi naik takhta, seperti Kertanegara pada masa Wisnuwardhana.',
    exampleSentence:
      'Sebelum menggantikan Ranggawuni sebagai raja penuh, Kertanegara lebih dahulu dinobatkan menjadi Yuwaraja.',
    quickCheck: {
      question: 'Apakah tugas utama seorang Yuwaraja dalam tata pemerintahan kerajaan?',
      options: [
        'Menjadi calon penerus takhta (raja muda)',
        'Menempa senjata pusaka di bengkel besi',
        'Menarik pajak di pasar lima hari pasaran',
      ],
      correctIndex: 0,
      explanation: 'Benar! Yuwaraja adalah gelar putra mahkota atau raja muda calon penerus raja.',
    },
  },
  {
    id: 'dharmadhyaksa',
    term: 'Dharmadhyaksa',
    category: 'Keagamaan',
    shortMeaning: 'Pejabat tinggi keagamaan kerajaan yang mengurus hukum agama dan keharmonisan umat.',
    historicalContext:
      'Di Singasari terdapat Dharmadhyaksa ring Kasaiwan (urusan Hindu Siwa) dan Dharmadhyaksa ring Kasogatan (urusan Buddha) untuk menjaga kerukunan hidup beragama.',
    exampleSentence:
      'Para Dharmadhyaksa membantu Raja Kertanegara menjaga kerukunan umat Hindu dan Buddha di Singasari.',
    quickCheck: {
      question: 'Bidang apakah yang diurus oleh seorang Dharmadhyaksa di Kerajaan Singasari?',
      options: [
        'Perdagangan rempah di pelabuhan',
        'Urusan keagamaan dan kerukunan umat',
        'Pelayaran pasukan perang ke luar negeri',
      ],
      correctIndex: 1,
      explanation: 'Betul! Dharmadhyaksa adalah pejabat tinggi negara bidang keagamaan Siwa dan Buddha.',
    },
  },
  {
    id: 'cakrawala_mandala',
    term: 'Cakrawala Mandala Dwipantara',
    category: 'Politik Nusantara',
    shortMeaning: 'Gagasan wawasan persatuan wilayah kepulauan di luar Jawa di bawah naungan Singasari.',
    historicalContext:
      'Raja Kertanegara mencetuskan konsep Cakrawala Mandala Dwipantara melalui Ekspedisi Pamalayu (1275 M) untuk merangkul Sumatera, Kalimantan, Bali, Sunda, dan Maluku agar kuat menghadapi ancaman Mongol.',
    exampleSentence:
      'Ekspedisi Pamalayu merupakan wujud nyata gagasan Cakrawala Mandala Dwipantara untuk menyatukan Nusantara.',
    quickCheck: {
      question: 'Raja Singasari manakah yang menggagas Cakrawala Mandala Dwipantara melalui Ekspedisi Pamalayu?',
      options: ['Ken Arok', 'Anusapati', 'Raja Kertanegara'],
      correctIndex: 2,
      explanation: 'Benar! Raja Kertanegara mencetuskan gagasan persatuan Dwipantara (Nusantara) pada abad ke-13.',
    },
  },
  {
    id: 'tantrayana',
    term: 'Tantrayana',
    category: 'Keagamaan',
    shortMeaning: 'Aliran keagamaan esoteris dalam tradisi Siwa-Buddha yang menekankan kekuatan spiritual.',
    historicalContext:
      'Pada akhir masa pemerintahan Singasari, praktik Tantrayana (Siwa-Buddha) berkembang di lingkungan keraton dan diabadikan dalam wujud Arca Bhairawa serta Arca Joko Dolog.',
    exampleSentence:
      'Arca Bhairawa menjadi salah satu peninggalan sejarah yang mencerminkan pengaruh ajaran Tantrayana di Singasari.',
    quickCheck: {
      question: 'Peninggalan arca manakah yang mencerminkan pengaruh ajaran Tantrayana pada masa Kertanegara?',
      options: ['Arca Bhairawa', 'Patung Dwarapala', 'Relief Garudeya'],
      correctIndex: 0,
      explanation: 'Tepat! Arca Bhairawa melambangkan tradisi keagamaan Tantrayana Siwa-Buddha pada masa akhir Singasari.',
    },
  },
];
