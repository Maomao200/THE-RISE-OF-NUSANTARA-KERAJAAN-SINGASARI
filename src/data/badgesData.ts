import { HeroBadge, PlayerProgress } from '../types/game';

export const HERO_BADGES: HeroBadge[] = [
  {
    id: 'kesatria_tumapel',
    title: 'Lencana Awal Perjalanan',
    heroTitle: 'Ksatria Pemula Tumapel',
    category: 'Babak Misi',
    description: 'Berhasil menaklukkan tantangan pertama di Hutan Lohgawe dan memulai perjalanan sejarah Singasari.',
    requirementText: 'Selesaikan Pos 1 · Hutan Lohgawe',
    colorTheme: 'emerald',
    iconType: 'shield',
  },
  {
    id: 'penempa_pusaka',
    title: 'Lencana Bara Tungku',
    heroTitle: 'Empu Penjaga Pusaka',
    category: 'Item Spesifik',
    description: 'Menuntaskan penempaan di Tungku Empu Gandring dan mengamankan Logam Hitam Meteor.',
    requirementText: 'Selesaikan Pos 2 & miliki Logam Hitam Meteor',
    colorTheme: 'crimson',
    iconType: 'hammer',
  },
  {
    id: 'pembela_brahmana',
    title: 'Lencana Perang Desa Ganter',
    heroTitle: 'Panglima Pembela Brahmana',
    category: 'Babak Misi',
    description: 'Membantu Ken Arok mempertahankan keadilan di Desa Ganter dan meraih Gada Duri.',
    requirementText: 'Selesaikan Pos 3 & miliki Gada Duri Desa Ganter',
    colorTheme: 'amber',
    iconType: 'sword',
  },
  {
    id: 'ahli_diplomasi',
    title: 'Lencana Strategi Cerdik',
    heroTitle: 'Negosiator Ulung Singasari',
    category: 'Babak Misi',
    description: 'Menyelamatkan Ranggawuni dengan strategi gerobak dan negosiasi damai bersama Lembu Ampal.',
    requirementText: 'Selesaikan Pos 5 · Pelarian Lembu Ampal',
    colorTheme: 'sky',
    iconType: 'scroll',
  },
  {
    id: 'cendekia_prasasti',
    title: 'Lencana Dua Kitab Agung',
    heroTitle: 'Cendekiawan Pararaton & Prasasti',
    category: 'Item Spesifik',
    description: 'Mengumpulkan dua sumber sejarah terpenting Singasari: Kitab Pararaton dan Kitab Negarakertagama.',
    requirementText: 'Kumpulkan Kitab Pararaton & Kitab Negarakertagama',
    colorTheme: 'purple',
    iconType: 'book',
  },
  {
    id: 'saudagar_emas',
    title: 'Lencana Kejayaan Ekonomi',
    heroTitle: 'Bendahara Kemakmuran Nusantara',
    category: 'Item Spesifik',
    description: 'Mengumpulkan harta kejayaan dagang Singasari: Batangan Emas, Koin Upeti, dan Cincin Permata.',
    requirementText: 'Miliki Batangan Emas, Koin Upeti & Cincin Permata',
    colorTheme: 'amber',
    iconType: 'coin',
  },
  {
    id: 'pemugar_candi',
    title: 'Lencana Pemugar Sejarah',
    heroTitle: 'Ahli Pemugar Pusaka Nusantara',
    category: 'Mini-Game',
    description: 'Menyusun potongan puzzle peninggalan bersejarah Kerajaan Singasari dengan teliti.',
    requirementText: 'Selesaikan Mini-Game Susun Puzzle Peninggalan',
    colorTheme: 'emerald',
    iconType: 'puzzle',
  },
  {
    id: 'penjaga_silsilah',
    title: 'Lencana Garis Wangsa',
    heroTitle: 'Penjaga Silsilah Wangsa Rajasa',
    category: 'Mini-Game',
    description: 'Berhasil mencocokkan hubungan garis silsilah para raja dari Ken Arok hingga Raden Wijaya.',
    requirementText: 'Selesaikan Mini-Game Mencocokkan Garis Silsilah',
    colorTheme: 'sky',
    iconType: 'tree',
  },
  {
    id: 'penerus_majapahit',
    title: 'Lencana Penakluk 8 Pos',
    heroTitle: 'Pahlawan Fajar Majapahit',
    category: 'Babak Misi',
    description: 'Menuntaskan seluruh 8 Pos Peta Petualangan dari titik MULAI hingga cakrawala Majapahit.',
    requirementText: 'Selesaikan seluruh 8 Pos Petualangan (Pos 1–8)',
    colorTheme: 'crimson',
    iconType: 'crown',
  },
  {
    id: 'maharaja_nusantara_15',
    title: 'Lencana Agung 15 Pusaka',
    heroTitle: 'Maharaja Penakluk Pusaka Nusantara',
    category: 'Koleksi Agung 15 Item',
    description: 'Prestasi tertinggi! Mengumpulkan seluruh 15 Item Pusaka & Sumber Daya Kerajaan Singasari secara lengkap.',
    requirementText: 'Kumpulkan lengkap 15/15 Item Pusaka di Tas Petualang',
    colorTheme: 'gold',
    iconType: 'nusantara',
  },
];

export function evaluateUnlockedBadges(progress: PlayerProgress): string[] {
  const inv = progress.inventory || {};
  const stages = new Set(progress.completedStages || []);
  const miniGames = new Set(progress.completedMiniGames || []);
  const collectedCount = Object.keys(inv).length;

  const unlocked: string[] = [];

  if (stages.has(1)) {
    unlocked.push('kesatria_tumapel');
  }
  if (stages.has(2) && Boolean(inv.batu_meteor)) {
    unlocked.push('penempa_pusaka');
  }
  if (stages.has(3) && Boolean(inv.bola_duri)) {
    unlocked.push('pembela_brahmana');
  }
  if (stages.has(5)) {
    unlocked.push('ahli_diplomasi');
  }
  if (Boolean(inv.kitab_pararaton) && Boolean(inv.kitab_prasasti)) {
    unlocked.push('cendekia_prasasti');
  }
  if (Boolean(inv.batangan_emas) && Boolean(inv.koin_kuno) && Boolean(inv.cincin_permata)) {
    unlocked.push('saudagar_emas');
  }
  if (miniGames.has('artifact_puzzle') || (progress.solvedPuzzles && progress.solvedPuzzles.length > 0)) {
    unlocked.push('pemugar_candi');
  }
  if (miniGames.has('lineage_match')) {
    unlocked.push('penjaga_silsilah');
  }
  if (stages.size >= 8) {
    unlocked.push('penerus_majapahit');
  }
  if (collectedCount >= 15) {
    unlocked.push('maharaja_nusantara_15');
  }

  return unlocked;
}

export function getActiveHeroTitle(progress: PlayerProgress): string {
  const unlockedIds = new Set(evaluateUnlockedBadges(progress));
  // Priority from highest achievement downward
  for (let i = HERO_BADGES.length - 1; i >= 0; i--) {
    if (unlockedIds.has(HERO_BADGES[i].id)) {
      return HERO_BADGES[i].heroTitle;
    }
  }
  return 'Pengembara Muda Singasari';
}
