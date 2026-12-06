import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  BookMarked,
  CheckCircle2,
  Coins,
  Compass,
  Crown,
  GitBranch,
  Handshake,
  HelpCircle,
  Home,
  Landmark,
  Lightbulb,
  Loader2,
  Search,
  Shield,
  Ship,
  Sparkles,
  Square,
  Users,
  Volume2,
  Wheat,
  X,
  ZoomIn,
} from 'lucide-react';
import { GLOSSARY_ENTRIES } from '../data/learningObjectives';
import {
  ARTIFACTS_DATA,
  CHARACTER_NARRATION_AUDIO,
  CHARACTERS_DATA,
  LIFE_ASPECT_NARRATION_AUDIO,
  LIFE_ASPECTS_DATA,
} from '../data/singasariData';
import { GlossaryEntry, LifeAspectEntry, LifeAspectInfographicCard } from '../types/game';
import { audioEngine, NarrationState } from '../utils/audio';
import { ArtifactIllustration } from './svg/ArtifactIllustration';
import { CharacterAvatar } from './svg/CharacterAvatar';
import { PillarIllustration } from './svg/PillarIllustration';

const ASPECT_THESIS_IMAGES: Record<LifeAspectEntry['id'], { src: string; alt: string }> = {
  ekonomi: {
    src: '/assets/thesis/aspek_ekonomi.jpg',
    alt: 'Ilustrasi Aspek Ekonomi Kerajaan Singasari dari Skripsi',
  },
  sosial: {
    src: '/assets/thesis/aspek_sosial.jpg',
    alt: 'Ilustrasi Kehidupan Sosial Masyarakat Singasari dari Skripsi',
  },
  budaya_agama: {
    src: '/assets/thesis/artifacts/candi_singasari.jpg',
    alt: 'Candi Singasari Peninggalan Budaya dan Agama',
  },
  politik: {
    src: '/assets/thesis/aspek_politik.jpg',
    alt: 'Ilustrasi Aspek Politik Kerajaan Singasari dari Skripsi',
  },
};

function renderInfographicIcon(icon: LifeAspectInfographicCard['icon']) {
  const cls = 'w-5 h-5 text-amber-300 shrink-0';
  switch (icon) {
    case 'wheat':
      return <Wheat className={cls} />;
    case 'coins':
      return <Coins className={cls} />;
    case 'ship':
      return <Ship className={cls} />;
    case 'users':
      return <Users className={cls} />;
    case 'crown':
      return <Crown className={cls} />;
    case 'handshake':
      return <Handshake className={cls} />;
    case 'sparkles':
      return <Sparkles className={cls} />;
    case 'landmark':
      return <Landmark className={cls} />;
    case 'compass':
      return <Compass className={cls} />;
    case 'shield':
      return <Shield className={cls} />;
  }
}

interface EncyclopediaModeProps {
  onBackMenu: () => void;
  narrationEnabled: boolean;
}

type EncycSection = 'HUB' | 'CHARACTERS' | 'ARTIFACTS' | 'LIFE_ASPECTS' | 'GLOSSARY';
type GlossaryCategoryFilter = 'Semua' | GlossaryEntry['category'];

const GLOSSARY_CATEGORIES: GlossaryCategoryFilter[] = [
  'Semua',
  'Jabatan Kerajaan',
  'Politik Nusantara',
  'Keagamaan',
];

export const EncyclopediaMode: React.FC<EncyclopediaModeProps> = ({ onBackMenu, narrationEnabled }) => {
  const [section, setSection] = useState<EncycSection>('HUB');
  const [selectedCharId, setSelectedCharId] = useState(CHARACTERS_DATA[0].id);
  const [showLineage, setShowLineage] = useState(false);
  const [selectedArtifactId, setSelectedArtifactId] = useState(ARTIFACTS_DATA[0].id);
  const [artifactPage, setArtifactPage] = useState(0);
  const [selectedAspectId, setSelectedAspectId] = useState(LIFE_ASPECTS_DATA[0].id);
  const [revealedPrompts, setRevealedPrompts] = useState<Record<string, boolean>>({});
  const [hintRevealedPrompts, setHintRevealedPrompts] = useState<Record<string, boolean>>({});

  // Interactive Glossary state
  const [glossaryCategory, setGlossaryCategory] = useState<GlossaryCategoryFilter>('Semua');
  const [glossarySearch, setGlossarySearch] = useState('');
  const [selectedGlossaryId, setSelectedGlossaryId] = useState(GLOSSARY_ENTRIES[0].id);
  const [glossaryAnswers, setGlossaryAnswers] = useState<Record<string, number>>({});

  const [narrationState, setNarrationState] = useState<NarrationState>({ status: 'idle' });
  const [activeKey, setActiveKey] = useState<string | null>(null);
  const [zoomedPhoto, setZoomedPhoto] = useState<{ src: string; title: string } | null>(null);

  useEffect(() => {
    const unsub = audioEngine.subscribeNarration((st) => {
      setNarrationState(st);
      if (st.status === 'idle') setActiveKey(null);
    });
    return () => {
      unsub();
      audioEngine.stopNarration();
    };
  }, []);

  const selectedChar = CHARACTERS_DATA.find((c) => c.id === selectedCharId) || CHARACTERS_DATA[0];
  const selectedArtifact = ARTIFACTS_DATA.find((a) => a.id === selectedArtifactId) || ARTIFACTS_DATA[0];
  const selectedAspect = LIFE_ASPECTS_DATA.find((l) => l.id === selectedAspectId) || LIFE_ASPECTS_DATA[0];

  const filteredGlossary = GLOSSARY_ENTRIES.filter((entry) => {
    const matchCategory = glossaryCategory === 'Semua' || entry.category === glossaryCategory;
    const query = glossarySearch.trim().toLowerCase();
    const matchQuery =
      !query ||
      entry.term.toLowerCase().includes(query) ||
      entry.shortMeaning.toLowerCase().includes(query) ||
      entry.historicalContext.toLowerCase().includes(query);
    return matchCategory && matchQuery;
  });

  const selectedGlossary =
    filteredGlossary.find((entry) => entry.id === selectedGlossaryId) ||
    filteredGlossary[0] ||
    GLOSSARY_ENTRIES[0];

  const masteredGlossaryCount = GLOSSARY_ENTRIES.filter(
    (entry) => glossaryAnswers[entry.id] === entry.quickCheck.correctIndex
  ).length;

  const speakEntry = (
    text: string,
    entryKey: string,
    audioUrl?: string,
    sourceLabel?: string
  ) => {
    audioEngine.playSfx('click');
    if (activeKey === entryKey && (narrationState.status === 'playing' || narrationState.status === 'loading')) {
      audioEngine.stopNarration();
      setActiveKey(null);
      return;
    }
    if (narrationEnabled || audioUrl) {
      setActiveKey(entryKey);
      audioEngine.speak(text, audioUrl, sourceLabel, Boolean(audioUrl));
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#e9dcc4] flex flex-col">
      {/* Header */}
      <header className="w-full bg-[#4a2f1a] text-amber-100 border-b-4 border-[#2b1d12] px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-4">
          {section === 'HUB' ? (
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
          ) : (
            <button
              type="button"
              onClick={() => {
                audioEngine.stopNarration();
                audioEngine.playSfx('click');
                setSection('HUB');
              }}
              className="px-3.5 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>Kembali ke Ensiklopedia</span>
            </button>
          )}

          <h1 className="font-display text-lg sm:text-xl font-bold text-amber-200 truncate">
            {section === 'HUB' && 'Ensiklopedia Kerajaan Singasari'}
            {section === 'CHARACTERS' && 'Ensiklopedia Raja & Tokoh'}
            {section === 'ARTIFACTS' && 'Peninggalan Bersejarah Singasari'}
            {section === 'LIFE_ASPECTS' && 'Aspek Kehidupan Masyarakat'}
            {section === 'GLOSSARY' && 'Glosarium Interaktif Sejarah'}
          </h1>

          <button
            type="button"
            onClick={() => {
              audioEngine.stopNarration();
              audioEngine.playSfx('click');
              onBackMenu();
            }}
            className="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-600 text-white text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
          >
            Keluar
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col justify-center">
        {section !== 'HUB' && narrationState.status !== 'idle' && (
          <div className="mb-3 px-4 py-2 rounded-xl bg-[#4a2f1a] text-amber-100 text-xs font-semibold flex items-center justify-between gap-3">
            <span className="flex items-center gap-2">
              {narrationState.status === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin text-amber-300" />
              ) : (
                <Volume2 className="w-4 h-4 text-amber-300" />
              )}
              <span>
                {narrationState.status === 'loading' && 'Menyiapkan suara narator...'}
                {narrationState.status === 'playing' &&
                  `Membacakan (${narrationState.sourceLabel || 'Narator'})`}
                {narrationState.status === 'error' &&
                  (narrationState.errorMessage || 'Memakai suara cadangan browser.')}
              </span>
            </span>
            <button
              type="button"
              onClick={() => audioEngine.stopNarration()}
              className="px-2.5 py-1 rounded-lg bg-red-600 hover:bg-red-500 text-white font-bold flex items-center gap-1 cursor-pointer shrink-0"
            >
              <Square className="w-3 h-3" />
              <span>Hentikan</span>
            </button>
          </div>
        )}

        {/* HUB VIEW */}
        {section === 'HUB' && (
          <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f4e4c1] shadow-2xl p-5 sm:p-8 space-y-4">
            <div className="text-center mb-4">
              <p className="text-xs font-bold uppercase tracking-widest text-[#7c522c]">
                Pusat Referensi Sejarah
              </p>
              <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#2b1d12]">
                Pilih Kategori Ensiklopedia
              </h2>
            </div>

            {/* Banner 1: Raja & Tokoh */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setSection('CHARACTERS');
              }}
              className="w-full rounded-2xl border-4 border-[#3d2817] bg-gradient-to-r from-[#064e3b] via-[#047857] to-[#059669] p-5 sm:p-6 text-left text-white shadow-lg hover:brightness-105 transition-all flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 text-emerald-200 text-xs font-bold uppercase tracking-wider">
                  <Users className="w-4 h-4" />
                  <span>16 Tokoh & Silsilah Dinasti Rajasa</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1">Raja & Tokoh</h3>
                <p className="text-sm text-emerald-50/90 mt-1">
                  Kenali Ken Arok, Ken Dedes, Tunggul Ametung, Empu Gandring, Anusapati, Ranggawuni, hingga Kertanegara.
                </p>
              </div>
              <div className="flex items-end -space-x-1 shrink-0">
                <CharacterAvatar id="ken_arok" alt="Ken Arok" className="w-16 h-20" />
                <CharacterAvatar id="ken_dedes" alt="Ken Dedes" className="w-16 h-20" />
                <CharacterAvatar id="kertanegara" alt="Kertanegara" className="w-16 h-20" />
              </div>
            </button>

            {/* Banner 2: Peninggalan Bersejarah */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setSection('ARTIFACTS');
              }}
              className="w-full rounded-2xl border-4 border-[#3d2817] bg-gradient-to-r from-[#92400e] via-[#b45309] to-[#d97706] p-5 sm:p-6 text-left text-white shadow-lg hover:brightness-105 transition-all flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 text-amber-200 text-xs font-bold uppercase tracking-wider">
                  <Landmark className="w-4 h-4" />
                  <span>10 Candi, Arca & Pusaka</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1">Peninggalan Bersejarah</h3>
                <p className="text-sm text-amber-50/90 mt-1">
                  Jelajahi Candi Singasari, Patung Dwarapala, Arca Pradnyaparamitha, Candi Kidal, Relief Garuda & Joko Dolog.
                </p>
              </div>
              <div className="w-36 h-24 rounded-xl overflow-hidden border-2 border-amber-200 shrink-0 bg-[#24170c]">
                <ArtifactIllustration type="candi_singasari" alt="Foto Candi Singasari" />
              </div>
            </button>

            {/* Banner 3: Aspek Kehidupan */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setSection('LIFE_ASPECTS');
              }}
              className="w-full rounded-2xl border-4 border-[#3d2817] bg-gradient-to-r from-[#1e3a8a] via-[#1d4ed8] to-[#2563eb] p-5 sm:p-6 text-left text-white shadow-lg hover:brightness-105 transition-all flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 text-sky-200 text-xs font-bold uppercase tracking-wider">
                  <Compass className="w-4 h-4" />
                  <span>Kartu Infografis & Pertanyaan Pemantik</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1">Aspek Kehidupan</h3>
                <p className="text-sm text-sky-50/90 mt-1">
                  Ringkasan visual Ekonomi 5 hari pasaran, tatanan Sosial, Sinkretisme Budaya & Agama, serta Politik Pamalayu.
                </p>
              </div>
              <div className="w-36 h-24 rounded-xl overflow-hidden border-2 border-sky-200 shrink-0 bg-[#172554]">
                <img
                  src="/assets/thesis/aspek_ekonomi.jpg"
                  alt="Ilustrasi Aspek Kehidupan Singasari"
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              </div>
            </button>

            {/* Banner 4: Glosarium Interaktif */}
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                setSection('GLOSSARY');
              }}
              className="w-full rounded-2xl border-4 border-[#3d2817] bg-gradient-to-r from-[#581c87] via-[#6d28d9] to-[#7c3aed] p-5 sm:p-6 text-left text-white shadow-lg hover:brightness-105 transition-all flex flex-col sm:flex-row items-center justify-between gap-4 cursor-pointer"
            >
              <div>
                <div className="flex items-center gap-2 text-purple-200 text-xs font-bold uppercase tracking-wider">
                  <BookMarked className="w-4 h-4" />
                  <span>5 Istilah Kunci Sejarah · Uji Pemahaman</span>
                </div>
                <h3 className="font-display text-2xl sm:text-3xl font-bold mt-1">Glosarium Interaktif</h3>
                <p className="text-sm text-purple-50/90 mt-1">
                  Pahami istilah penting Akuwu, Yuwaraja, Dharmadhyaksa, Cakrawala Mandala Dwipantara, dan Tantrayana lengkap dengan kuis singkat.
                </p>
              </div>
              <div className="px-4 py-3 rounded-xl bg-black/25 border border-purple-200/40 shrink-0 text-center">
                <p className="text-[11px] uppercase tracking-wider text-purple-200 font-bold">Penguasaan</p>
                <p className="font-mono-num text-xl font-bold text-white mt-0.5">
                  {masteredGlossaryCount}/{GLOSSARY_ENTRIES.length}
                </p>
              </div>
            </button>
          </div>
        )}

        {/* RAJA & TOKOH */}
        {section === 'CHARACTERS' && (
          <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-5 sm:p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="font-display text-2xl font-bold text-[#2b1d12]">
                Profil Raja & Tokoh Penting
              </h2>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setShowLineage(!showLineage);
                }}
                className={`px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 cursor-pointer transition-colors ${
                  showLineage
                    ? 'bg-amber-700 text-white'
                    : 'bg-[#e3d0ad] text-[#3d2817] hover:bg-[#d5bd92]'
                }`}
              >
                <GitBranch className="w-4 h-4" />
                <span>{showLineage ? 'Tutup Silsilah Dinasti' : 'Lihat Silsilah Dinasti Rajasa'}</span>
              </button>
            </div>

            {showLineage ? (
              <div className="p-5 rounded-xl bg-[#efe1c6] border-2 border-[#c8ab7b] space-y-4">
                <h3 className="font-display text-lg font-bold text-[#2b1d12]">
                  Garis Silsilah Raja Kerajaan Tumapel / Singasari (Lampiran 4 Skripsi & Kitab Pararaton)
                </h3>
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                  <div className="lg:col-span-4">
                    <button
                      type="button"
                      onClick={() =>
                        setZoomedPhoto({
                          src: '/assets/thesis/silsilah_rajasa.jpg',
                          title: 'Lampiran 4: Silsilah Para Raja Dinasti Rajasa (Skripsi)',
                        })
                      }
                      className="group relative w-full rounded-xl overflow-hidden border-2 border-[#b9935a] bg-[#24170c] shadow cursor-pointer block"
                    >
                      <img
                        src="/assets/thesis/silsilah_rajasa.jpg"
                        alt="Lampiran 4 Silsilah Para Raja Dinasti Rajasa"
                        referrerPolicy="no-referrer"
                        className="w-full h-56 object-cover group-hover:scale-[1.02] transition-transform"
                      />
                      <span className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-black/75 text-amber-100 text-[11px] font-semibold flex items-center gap-1">
                        <ZoomIn className="w-3.5 h-3.5" />
                        <span>Perbesar Bagan Skripsi</span>
                      </span>
                    </button>
                  </div>
                  <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                    {[
                      { step: '1. Pendiri (1222–1227)', name: 'Ken Arok', sub: 'Sri Ranggah Rajasa' },
                      { step: '2. Raja Ke-2 (1227–1248)', name: 'Anusapati', sub: 'Putra Ken Dedes & Tunggul Ametung' },
                      { step: '3. Raja Ke-3 (1248–1250)', name: 'Panji Tohjaya', sub: 'Putra Ken Arok & Ken Umang' },
                      { step: '4. Raja Ke-4 (1250–1270)', name: 'Ranggawuni', sub: 'Sri Jaya Wisnuwardhana (+ Mahisa Cempaka)' },
                      { step: '5. Raja Ke-5 (1270–1292)', name: 'Kertanegara', sub: 'Menurunkan Raden Wijaya (Majapahit)' },
                    ].map((item) => (
                      <div key={item.name} className="p-3.5 rounded-xl bg-[#f9f1e2] border border-[#b9935a]">
                        <p className="text-xs font-bold text-amber-800">{item.step}</p>
                        <p className="font-display text-base font-bold text-[#2b1d12] mt-1">{item.name}</p>
                        <p className="text-xs text-[#5c3d24] mt-1">{item.sub}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center bg-[#efe0c5] p-5 rounded-2xl border-2 border-[#b9935a]">
                <div className="md:col-span-4 flex flex-col items-center text-center bg-[#f9f1e2] rounded-xl p-4 border border-[#d6be96]">
                  <CharacterAvatar
                    id={selectedChar.id}
                    alt={selectedChar.name}
                    className="w-36 h-44"
                  />
                  <h3 className="font-display text-xl font-bold text-[#2b1d12] mt-2">
                    {selectedChar.name}
                  </h3>
                  <p className="text-xs font-semibold text-amber-800 mt-0.5">
                    {selectedChar.titleGelar}
                    {selectedChar.reign ? ` · ${selectedChar.reign}` : ''}
                  </p>
                </div>

                <div className="md:col-span-8 bg-[#6b4226] text-amber-50 p-5 rounded-xl border-4 border-[#3d2817] space-y-3">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                      {selectedChar.role} Kerajaan
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        speakEntry(
                          `${selectedChar.name}. ${selectedChar.summary}`,
                          `char_${selectedChar.id}`,
                          CHARACTER_NARRATION_AUDIO[selectedChar.id],
                          `Rekaman Narator · ${selectedChar.name}`
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-[#2b1d12] text-xs font-bold flex items-center gap-1.5 hover:bg-amber-400 cursor-pointer"
                    >
                      {activeKey === `char_${selectedChar.id}` && narrationState.status === 'loading' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : activeKey === `char_${selectedChar.id}` && narrationState.status === 'playing' ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {activeKey === `char_${selectedChar.id}` && narrationState.status === 'playing'
                          ? 'Hentikan'
                          : 'Bacakan'}
                      </span>
                    </button>
                  </div>
                  <p className="text-sm sm:text-base leading-relaxed">{selectedChar.summary}</p>
                  <p className="text-xs text-amber-200 pt-2 border-t border-amber-200/20">
                    <strong>Watak & Karakter:</strong> {selectedChar.trait}
                  </p>
                </div>
              </div>
            )}

            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-8 gap-2">
              {CHARACTERS_DATA.map((c) => {
                const active = c.id === selectedChar.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      audioEngine.stopNarration();
                      setShowLineage(false);
                      setSelectedCharId(c.id);
                      audioEngine.playSfx('click');
                    }}
                    className={`px-2.5 py-2 rounded-xl border-2 text-xs font-display font-bold transition-all cursor-pointer truncate ${
                      active
                        ? 'bg-amber-600 text-white border-[#3d2817] shadow'
                        : 'bg-[#f9f1e2] text-[#2b1d12] border-[#b9935a] hover:bg-amber-100'
                    }`}
                  >
                    {c.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* PENINGGALAN BERSEJARAH */}
        {section === 'ARTIFACTS' && (
          <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-5 sm:p-6">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              <div className="lg:col-span-4 space-y-2 max-h-[430px] overflow-y-auto pr-1 wood-scroll">
                {ARTIFACTS_DATA.map((art) => {
                  const active = art.id === selectedArtifact.id;
                  return (
                    <button
                      key={art.id}
                      type="button"
                      onClick={() => {
                        setSelectedArtifactId(art.id);
                        setArtifactPage(0);
                        audioEngine.playSfx('click');
                      }}
                      className={`w-full px-4 py-2.5 rounded-xl border-2 text-left font-display font-bold text-sm transition-all cursor-pointer ${
                        active
                          ? 'bg-[#b45309] text-white border-[#3d2817] shadow'
                          : 'bg-[#f9f1e2] text-[#2b1d12] border-[#c8ab7b] hover:bg-amber-100'
                      }`}
                    >
                      {art.name}
                    </button>
                  );
                })}
              </div>

              <div className="lg:col-span-8 bg-[#6b4226] text-amber-50 rounded-2xl border-4 border-[#3d2817] p-5 flex flex-col justify-between gap-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 items-center">
                  <div className="sm:col-span-5">
                    <div className="relative rounded-xl overflow-hidden border-2 border-amber-200/70 shadow-lg bg-[#24170c] h-56 sm:h-64 flex items-center justify-center">
                      <ArtifactIllustration
                        type={selectedArtifact.visualType}
                        alt={selectedArtifact.name}
                        fit="contain"
                        className="w-full h-full"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          const photoMap: Record<string, string> = {
                            candi_singasari: '/assets/thesis/artifacts/candi_singasari.jpg',
                            dwarapala: '/assets/thesis/artifacts/patung_dwarapala.jpg',
                            pradnyaparamitha: '/assets/thesis/artifacts/patung_pradnyaparamitha.jpg',
                            joko_dolog: '/assets/thesis/artifacts/patung_joko_dolog.jpg',
                            candi_kidal: '/assets/thesis/artifacts/candi_kidal.jpg',
                            relief_garuda: '/assets/thesis/artifacts/relief_garuda.jpg',
                            bhairawa: '/assets/thesis/artifacts/patung_bhairawa.jpg',
                            durga: '/assets/thesis/artifacts/patung_durga.jpg',
                            ganesha: '/assets/thesis/artifacts/patung_ganesha.jpg',
                            keris_gandring: '/assets/thesis/artifacts/keris_empu_gandring.jpg',
                          };
                          setZoomedPhoto({
                            src: photoMap[selectedArtifact.visualType] || '',
                            title: `${selectedArtifact.name} (${selectedArtifact.location})`,
                          });
                        }}
                        className="absolute bottom-2 right-2 p-1.5 rounded-lg bg-black/70 hover:bg-black/90 text-amber-100 cursor-pointer transition-colors"
                        aria-label="Perbesar foto peninggalan"
                      >
                        <ZoomIn className="w-4 h-4" />
                      </button>
                    </div>
                    <div className="mt-3 flex items-center justify-center gap-2">
                      {selectedArtifact.pages.map((_, pIdx) => (
                        <button
                          key={pIdx}
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setArtifactPage(pIdx);
                          }}
                          className={`w-9 h-9 rounded-lg font-mono-num text-sm font-bold cursor-pointer transition-colors ${
                            artifactPage === pIdx
                              ? 'bg-amber-400 text-[#2b1d12]'
                              : 'bg-[#3d2817] text-amber-200 hover:bg-[#4e3520]'
                          }`}
                        >
                          {pIdx + 1}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="sm:col-span-7 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <h3 className="font-display text-2xl font-bold text-amber-200">
                          {selectedArtifact.name}
                        </h3>
                        <p className="text-xs text-amber-100/80 mt-0.5">
                          {selectedArtifact.location} · {selectedArtifact.year}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          speakEntry(
                            `${selectedArtifact.name}. ${selectedArtifact.pages[artifactPage]}`,
                            `art_${selectedArtifact.id}_p${artifactPage}`
                          )
                        }
                        className="p-2 rounded-lg bg-amber-500 text-[#2b1d12] hover:bg-amber-400 cursor-pointer shrink-0"
                        aria-label="Bacakan info peninggalan"
                      >
                        {activeKey === `art_${selectedArtifact.id}_p${artifactPage}` &&
                        narrationState.status === 'loading' ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : activeKey === `art_${selectedArtifact.id}_p${artifactPage}` &&
                          narrationState.status === 'playing' ? (
                          <Square className="w-4 h-4" />
                        ) : (
                          <Volume2 className="w-4 h-4" />
                        )}
                      </button>
                    </div>

                    <div className="p-4 rounded-xl bg-[#4a2f1a] border border-amber-200/20 min-h-[140px]">
                      <p className="text-xs font-bold text-amber-300 mb-1.5">
                        Fakta Sejarah ({artifactPage + 1}/{selectedArtifact.pages.length})
                      </p>
                      <p className="text-sm sm:text-base leading-relaxed text-amber-50">
                        {selectedArtifact.pages[artifactPage]}
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ASPEK KEHIDUPAN -> KARTU INFOGRAFIS + PERTANYAAN PEMANTIK */}
        {section === 'LIFE_ASPECTS' && (
          <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-5 sm:p-6 space-y-5">
            <div className="bg-[#6b4226] text-amber-50 p-5 sm:p-6 rounded-2xl border-4 border-[#3d2817] space-y-5">
              {/* Top Bar: Judul + Tombol Bacakan Audio Rekaman */}
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                    Infografis Aspek {selectedAspect.name}
                  </span>
                  <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-100 mt-1">
                    {selectedAspect.headline}
                  </h2>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    speakEntry(
                      `${selectedAspect.headline}. ${selectedAspect.paragraphs.join(' ')}`,
                      `aspect_${selectedAspect.id}`,
                      LIFE_ASPECT_NARRATION_AUDIO[selectedAspect.id],
                      `Rekaman Narator · Aspek ${selectedAspect.name}`
                    )
                  }
                  className="px-3.5 py-2 rounded-lg bg-amber-500 text-[#2b1d12] text-xs font-bold flex items-center gap-1.5 hover:bg-amber-400 cursor-pointer whitespace-nowrap shrink-0"
                >
                  {activeKey === `aspect_${selectedAspect.id}` && narrationState.status === 'loading' ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : activeKey === `aspect_${selectedAspect.id}` && narrationState.status === 'playing' ? (
                    <Square className="w-3.5 h-3.5" />
                  ) : (
                    <Volume2 className="w-3.5 h-3.5" />
                  )}
                  <span>
                    {activeKey === `aspect_${selectedAspect.id}` && narrationState.status === 'playing'
                      ? 'Hentikan Audio'
                      : 'Bacakan Narasi'}
                  </span>
                </button>
              </div>

              {/* Kartu Infografis 3 Pilar + Ilustrasi Samping */}
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
                <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  {(selectedAspect.infographicCards || []).map((card, idx) => (
                    <div
                      key={card.label}
                      className="rounded-xl bg-[#4a2f1a] border border-amber-200/25 p-3.5 flex flex-col justify-between gap-3"
                    >
                      <div className="space-y-3">
                        <PillarIllustration
                          card={card}
                          onZoom={(photo) => setZoomedPhoto(photo)}
                        />
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-7 h-7 rounded-md bg-[#3d2817] border border-amber-300/30 flex items-center justify-center shrink-0">
                              {renderInfographicIcon(card.icon)}
                            </div>
                            <p className="text-[11px] uppercase tracking-wider font-bold text-amber-300 truncate">
                              {card.label}
                            </p>
                          </div>
                          <span className="font-mono-num text-[11px] font-bold text-amber-300/80 shrink-0">
                            0{idx + 1}
                          </span>
                        </div>
                      </div>
                      <div>
                        <h3 className="font-display text-base font-bold text-white leading-snug">
                          {card.highlight}
                        </h3>
                        <p className="text-xs text-amber-100/90 mt-1.5 leading-relaxed">
                          {card.summary}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Panel Foto + Poin Inti */}
                <div className="lg:col-span-4 bg-[#4a2f1a] p-4 rounded-xl border border-amber-200/25 flex flex-col justify-between gap-3">
                  <div className="rounded-xl overflow-hidden border-2 border-amber-200/40 bg-[#24170c] h-32">
                    <img
                      src={ASPECT_THESIS_IMAGES[selectedAspect.id].src}
                      alt={ASPECT_THESIS_IMAGES[selectedAspect.id].alt}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <h3 className="font-display text-sm font-bold text-amber-300 mb-1.5">
                      Poin Kunci Kurikulum
                    </h3>
                    <ul className="space-y-1.5 text-xs text-amber-100">
                      {selectedAspect.keyHighlights.map((hl) => (
                        <li key={hl} className="flex items-start gap-2">
                          <span className="font-bold text-amber-400">•</span>
                          <span>{hl}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>

              {/* Pertanyaan Pemantik (1-2 pertanyaan interaktif) */}
              {selectedAspect.promptQuestions && selectedAspect.promptQuestions.length > 0 && (
                <div className="pt-4 border-t border-amber-200/20 space-y-3">
                  <div className="flex items-center gap-2 text-amber-300">
                    <HelpCircle className="w-4 h-4 shrink-0" />
                    <h3 className="font-display text-base font-bold">
                      Pertanyaan Pemantik Diskusi
                    </h3>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                    {selectedAspect.promptQuestions.map((pq, idx) => {
                      const guideOpen = Boolean(revealedPrompts[pq.id]);
                      const hintOpen = Boolean(hintRevealedPrompts[pq.id]);
                      return (
                        <div
                          key={pq.id}
                          className="rounded-xl bg-[#f7ecda] text-[#2b1d12] border-2 border-[#b9935a] p-4 flex flex-col justify-between gap-3"
                        >
                          <div>
                            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-800">
                              Pemantik {idx + 1}
                            </p>
                            <p className="text-sm font-bold text-[#2b1d12] mt-1 leading-snug">
                              {pq.question}
                            </p>
                          </div>

                          <div className="space-y-2">
                            <div className="flex flex-wrap items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  audioEngine.playSfx('click');
                                  setHintRevealedPrompts((prev) => ({
                                    ...prev,
                                    [pq.id]: !prev[pq.id],
                                  }));
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-[#e6d3b1] hover:bg-[#dac399] text-[#432c19] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                              >
                                <Lightbulb className="w-3.5 h-3.5 text-amber-700" />
                                <span>{hintOpen ? 'Tutup Petunjuk' : 'Petunjuk Awal'}</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  audioEngine.playSfx('click');
                                  setRevealedPrompts((prev) => ({
                                    ...prev,
                                    [pq.id]: !prev[pq.id],
                                  }));
                                }}
                                className="px-2.5 py-1.5 rounded-lg bg-[#3d2817] hover:bg-[#5c3d24] text-amber-100 text-xs font-semibold cursor-pointer"
                              >
                                {guideOpen ? 'Tutup Arah Diskusi' : 'Lihat Arah Diskusi'}
                              </button>
                            </div>

                            {hintOpen && (
                              <p className="text-xs text-[#6b4226] bg-[#efe1c6] rounded-lg px-3 py-2 border border-[#d6be96]">
                                <strong>Petunjuk:</strong> {pq.starterHint}
                              </p>
                            )}

                            {guideOpen && (
                              <p className="text-xs text-emerald-950 bg-emerald-50 rounded-lg px-3 py-2 border border-emerald-300 leading-relaxed">
                                <strong>Arah Diskusi:</strong> {pq.discussionGuide}
                              </p>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom 4 Tab Buttons */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {LIFE_ASPECTS_DATA.map((asp) => {
                const active = asp.id === selectedAspect.id;
                return (
                  <button
                    key={asp.id}
                    type="button"
                    onClick={() => {
                      audioEngine.stopNarration();
                      setSelectedAspectId(asp.id);
                      audioEngine.playSfx('click');
                    }}
                    className={`py-3 px-4 rounded-xl border-2 font-display font-bold text-sm transition-all cursor-pointer ${
                      active
                        ? 'bg-[#b45309] text-white border-[#3d2817] shadow-md'
                        : 'bg-[#f9f1e2] text-[#2b1d12] border-[#b9935a] hover:bg-amber-100'
                    }`}
                  >
                    {asp.name}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* GLOSARIUM INTERAKTIF */}
        {section === 'GLOSSARY' && (
          <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-5 sm:p-6 space-y-5">
            {/* Toolbar: Filter Kategori + Cari Istilah + Progres Penguasaan */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2">
                {GLOSSARY_CATEGORIES.map((cat) => {
                  const active = glossaryCategory === cat;
                  return (
                    <button
                      key={cat}
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setGlossaryCategory(cat);
                      }}
                      className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                        active
                          ? 'bg-[#581c87] text-white border-[#3b0764]'
                          : 'bg-[#efe1c6] text-[#4a2f1a] border-[#c8ab7b] hover:bg-[#e5d2ad]'
                      }`}
                    >
                      {cat}
                    </button>
                  );
                })}
              </div>

              <div className="flex items-center gap-3">
                <div className="relative flex-1 md:w-56">
                  <Search className="w-4 h-4 text-[#7c522c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={glossarySearch}
                    onChange={(e) => setGlossarySearch(e.target.value)}
                    placeholder="Cari istilah..."
                    className="w-full pl-9 pr-3 py-1.5 rounded-lg bg-white border border-[#c8ab7b] text-sm text-[#2b1d12] placeholder-[#8b6b4a] focus:outline-none focus:border-[#581c87]"
                  />
                </div>
                <span className="font-mono-num text-xs font-bold text-[#581c87] whitespace-nowrap">
                  {masteredGlossaryCount}/{GLOSSARY_ENTRIES.length} Dikuasai
                </span>
              </div>
            </div>

            {filteredGlossary.length === 0 ? (
              <div className="rounded-xl bg-[#efe1c6] border border-[#d6be96] p-8 text-center text-sm text-[#5c3d24]">
                Tidak ada istilah yang cocok dengan pencarian &ldquo;{glossarySearch}&rdquo;.
              </div>
            ) : (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
                {/* Left Sidebar: Daftar Istilah */}
                <div className="lg:col-span-4 space-y-2">
                  {filteredGlossary.map((entry) => {
                    const active = entry.id === selectedGlossary.id;
                    const mastered = glossaryAnswers[entry.id] === entry.quickCheck.correctIndex;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => {
                          audioEngine.stopNarration();
                          audioEngine.playSfx('click');
                          setSelectedGlossaryId(entry.id);
                        }}
                        className={`w-full px-4 py-3 rounded-xl border-2 text-left transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-[#581c87] text-white border-[#3b0764] shadow'
                            : 'bg-[#f9f1e2] text-[#2b1d12] border-[#c8ab7b] hover:bg-purple-50'
                        }`}
                      >
                        <div className="min-w-0">
                          <p className="font-display font-bold text-sm truncate">{entry.term}</p>
                          <p
                            className={`text-[11px] mt-0.5 ${
                              active ? 'text-purple-200' : 'text-[#7c522c]'
                            }`}
                          >
                            {entry.category}
                          </p>
                        </div>
                        {mastered && (
                          <CheckCircle2
                            className={`w-4 h-4 shrink-0 ${
                              active ? 'text-emerald-300' : 'text-emerald-700'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>

                {/* Right Plaque: Detail Istilah + Uji Pemahaman */}
                <div className="lg:col-span-8 bg-[#6b4226] text-amber-50 rounded-2xl border-4 border-[#3d2817] p-5 sm:p-6 space-y-4">
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-amber-300">
                        {selectedGlossary.category}
                      </span>
                      <h2 className="font-display text-2xl sm:text-3xl font-bold text-amber-100 mt-0.5">
                        {selectedGlossary.term}
                      </h2>
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        speakEntry(
                          `${selectedGlossary.term}. ${selectedGlossary.shortMeaning}. ${selectedGlossary.historicalContext}`,
                          `glossary_${selectedGlossary.id}`,
                          undefined,
                          `Glosarium · ${selectedGlossary.term}`
                        )
                      }
                      className="px-3 py-1.5 rounded-lg bg-amber-500 text-[#2b1d12] text-xs font-bold flex items-center gap-1.5 hover:bg-amber-400 cursor-pointer shrink-0"
                    >
                      {activeKey === `glossary_${selectedGlossary.id}` &&
                      narrationState.status === 'loading' ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : activeKey === `glossary_${selectedGlossary.id}` &&
                        narrationState.status === 'playing' ? (
                        <Square className="w-3.5 h-3.5" />
                      ) : (
                        <Volume2 className="w-3.5 h-3.5" />
                      )}
                      <span>
                        {activeKey === `glossary_${selectedGlossary.id}` &&
                        narrationState.status === 'playing'
                          ? 'Hentikan'
                          : 'Bacakan'}
                      </span>
                    </button>
                  </div>

                  <div className="p-4 rounded-xl bg-[#4a2f1a] border border-amber-200/20 space-y-2.5">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        Arti Singkat
                      </p>
                      <p className="text-sm sm:text-base font-semibold text-white mt-0.5">
                        {selectedGlossary.shortMeaning}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-amber-200/15">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        Konteks Sejarah Singasari
                      </p>
                      <p className="text-xs sm:text-sm text-amber-100/95 leading-relaxed mt-0.5">
                        {selectedGlossary.historicalContext}
                      </p>
                    </div>
                    <div className="pt-2 border-t border-amber-200/15">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
                        Contoh Penggunaan Kalimat
                      </p>
                      <p className="text-xs sm:text-sm italic text-amber-200 mt-0.5">
                        &ldquo;{selectedGlossary.exampleSentence}&rdquo;
                      </p>
                    </div>
                  </div>

                  {/* Uji Pemahaman Singkat */}
                  <div className="p-4 rounded-xl bg-[#f7ecda] text-[#2b1d12] border-2 border-[#b9935a] space-y-3">
                    <p className="text-xs font-bold uppercase tracking-wider text-[#581c87]">
                      Uji Pemahaman Singkat
                    </p>
                    <p className="text-sm font-bold text-[#2b1d12]">
                      {selectedGlossary.quickCheck.question}
                    </p>
                    <div className="space-y-2">
                      {selectedGlossary.quickCheck.options.map((opt, optIdx) => {
                        const chosen = glossaryAnswers[selectedGlossary.id];
                        const isPicked = chosen === optIdx;
                        const isCorrect = optIdx === selectedGlossary.quickCheck.correctIndex;
                        let optionStyle =
                          'bg-white border-[#d6be96] text-[#2b1d12] hover:bg-[#efe1c6]';
                        if (chosen !== undefined) {
                          if (isCorrect) {
                            optionStyle = 'bg-emerald-50 border-emerald-600 text-emerald-950 font-semibold';
                          } else if (isPicked) {
                            optionStyle = 'bg-red-50 border-red-500 text-red-900';
                          }
                        }

                        return (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => {
                              audioEngine.playSfx(
                                optIdx === selectedGlossary.quickCheck.correctIndex ? 'correct' : 'wrong'
                              );
                              setGlossaryAnswers((prev) => ({
                                ...prev,
                                [selectedGlossary.id]: optIdx,
                              }));
                            }}
                            className={`w-full text-left px-3.5 py-2.5 rounded-lg border text-xs sm:text-sm transition-colors cursor-pointer ${optionStyle}`}
                          >
                            {opt}
                          </button>
                        );
                      })}
                    </div>

                    {glossaryAnswers[selectedGlossary.id] !== undefined && (
                      <p
                        className={`text-xs rounded-lg px-3 py-2 border ${
                          glossaryAnswers[selectedGlossary.id] ===
                          selectedGlossary.quickCheck.correctIndex
                            ? 'bg-emerald-50 border-emerald-300 text-emerald-950'
                            : 'bg-amber-50 border-amber-300 text-amber-950'
                        }`}
                      >
                        {glossaryAnswers[selectedGlossary.id] ===
                        selectedGlossary.quickCheck.correctIndex
                          ? selectedGlossary.quickCheck.explanation
                          : 'Belum tepat — coba perhatikan kembali arti istilah di atas dan pilih jawaban yang sesuai.'}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Lightbox Modal untuk Memperbesar Foto Skripsi */}
      {zoomedPhoto && zoomedPhoto.src && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
          onClick={() => setZoomedPhoto(null)}
        >
          <div
            className="relative max-w-3xl w-full rounded-2xl border-4 border-[#5c3d24] bg-[#24170c] overflow-hidden shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between px-5 py-3 bg-[#4a2f1a] text-amber-100">
              <h3 className="font-display text-base sm:text-lg font-bold truncate pr-4">
                {zoomedPhoto.title}
              </h3>
              <button
                type="button"
                onClick={() => setZoomedPhoto(null)}
                className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
                aria-label="Tutup foto"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-4 flex items-center justify-center max-h-[78vh]">
              <img
                src={zoomedPhoto.src}
                alt={zoomedPhoto.title}
                referrerPolicy="no-referrer"
                className="max-h-[72vh] w-auto max-w-full object-contain rounded-lg"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
