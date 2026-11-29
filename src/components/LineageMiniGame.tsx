import React, { useMemo, useState } from 'react';
import { CheckCircle2, GitBranch, RotateCcw, Sparkles } from 'lucide-react';
import { CharacterId } from '../types/game';
import { audioEngine } from '../utils/audio';
import { CharacterAvatar } from './svg/CharacterAvatar';

interface LineageMiniGameProps {
  alreadyCompleted: boolean;
  onComplete: (scoreEarned: number) => void;
}

interface LineageSlot {
  slotId: string;
  expectedCharId: CharacterId;
  generation: 1 | 2 | 3 | 4;
  relationLabel: string;
  clue: string;
}

interface CharacterToken {
  id: CharacterId;
  name: string;
  shortTitle: string;
}

const LINEAGE_SLOTS: LineageSlot[] = [
  {
    slotId: 'founder_ken_arok',
    expectedCharId: 'ken_arok',
    generation: 1,
    relationLabel: 'Pendiri Wangsa Rajasa (1222 M)',
    clue: 'Suami Ken Dedes & Ken Umang yang mendirikan Kerajaan Tumapel',
  },
  {
    slotId: 'gen2_anusapati',
    expectedCharId: 'anusapati',
    generation: 2,
    relationLabel: 'Putra Tunggul Ametung & Ken Dedes',
    clue: 'Raja ke-2 Singasari (1227–1248 M), didharmakan di Candi Kidal',
  },
  {
    slotId: 'gen2_tohjaya',
    expectedCharId: 'tohjaya',
    generation: 2,
    relationLabel: 'Putra Ken Arok & Ken Umang',
    clue: 'Raja ke-3 Singasari (1248–1250 M) yang merebut takhta dari Anusapati',
  },
  {
    slotId: 'gen3_ranggawuni',
    expectedCharId: 'ranggawuni',
    generation: 3,
    relationLabel: 'Putra Anusapati',
    clue: 'Raja ke-4 bergelar Wisnuwardhana yang memutus dendam keluarga',
  },
  {
    slotId: 'gen3_mahisa',
    expectedCharId: 'mahisa_cempaka',
    generation: 3,
    relationLabel: 'Sepupu Ranggawuni (Keturunan Ken Arok)',
    clue: 'Ratu Angabaya Narasingamurti sekaligus kakek dari Raden Wijaya',
  },
  {
    slotId: 'gen4_kertanegara',
    expectedCharId: 'kertanegara',
    generation: 4,
    relationLabel: 'Putra Ranggawuni',
    clue: 'Raja terakhir & terbesar Singasari, pencetus Ekspedisi Pamalayu',
  },
  {
    slotId: 'gen4_wijaya',
    expectedCharId: 'raden_wijaya',
    generation: 4,
    relationLabel: 'Cucu Mahisa Cempaka & Menantu Kertanegara',
    clue: 'Penerus Wangsa Rajasa yang mendirikan Kerajaan Majapahit (1293 M)',
  },
];

const CHARACTER_DECK: CharacterToken[] = [
  { id: 'ranggawuni', name: 'Ranggawuni', shortTitle: 'Wisnuwardhana' },
  { id: 'raden_wijaya', name: 'Raden Wijaya', shortTitle: 'Pendiri Majapahit' },
  { id: 'ken_arok', name: 'Ken Arok', shortTitle: 'Sri Ranggah Rajasa' },
  { id: 'kertanegara', name: 'Kertanegara', shortTitle: 'Raja Terakhir' },
  { id: 'anusapati', name: 'Anusapati', shortTitle: 'Raja ke-2' },
  { id: 'mahisa_cempaka', name: 'Mahisa Cempaka', shortTitle: 'Narasingamurti' },
  { id: 'tohjaya', name: 'Panji Tohjaya', shortTitle: 'Raja ke-3' },
];

export const LineageMiniGame: React.FC<LineageMiniGameProps> = ({
  alreadyCompleted,
  onComplete,
}) => {
  const [placedSlots, setPlacedSlots] = useState<Record<string, CharacterId>>({});
  const [selectedToken, setSelectedToken] = useState<CharacterId | null>(null);
  const [selectedSlot, setSelectedSlot] = useState<string | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [feedback, setFeedback] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const solvedCount = Object.keys(placedSlots).length;
  const isComplete = solvedCount === LINEAGE_SLOTS.length;

  const placedCharsSet = useMemo(
    () => new Set(Object.values(placedSlots)),
    [placedSlots]
  );

  const attemptPlacement = (slotId: string, charId: CharacterId) => {
    const slot = LINEAGE_SLOTS.find((s) => s.slotId === slotId);
    if (!slot || placedSlots[slotId]) return;

    if (slot.expectedCharId === charId) {
      const nextPlaced = { ...placedSlots, [slotId]: charId };
      setPlacedSlots(nextPlaced);
      setSelectedToken(null);
      setSelectedSlot(null);

      const token = CHARACTER_DECK.find((c) => c.id === charId);
      if (Object.keys(nextPlaced).length === LINEAGE_SLOTS.length) {
        audioEngine.playSfx('victory');
        setFeedback({
          type: 'ok',
          text: 'Luar biasa! Seluruh garis silsilah Wangsa Rajasa dari Ken Arok hingga Raden Wijaya tersambung sempurna!',
        });
        const earned = Math.max(100, 160 - mistakes * 10);
        onComplete(earned);
      } else {
        audioEngine.playSfx('correct');
        setFeedback({
          type: 'ok',
          text: `Benar! ${token?.name || charId} tepat menempati posisi ${slot.relationLabel}.`,
        });
      }
    } else {
      audioEngine.playSfx('wrong');
      setMistakes((m) => m + 1);
      setSelectedToken(null);
      setSelectedSlot(null);
      setFeedback({
        type: 'err',
        text: `Belum cocok. Petunjuk kotak itu: ${slot.clue}.`,
      });
    }
  };

  const handleClickSlot = (slotId: string) => {
    if (placedSlots[slotId] || isComplete) return;
    if (selectedToken) {
      attemptPlacement(slotId, selectedToken);
    } else {
      audioEngine.playSfx('click');
      setSelectedSlot((prev) => (prev === slotId ? null : slotId));
    }
  };

  const handleClickToken = (charId: CharacterId) => {
    if (placedCharsSet.has(charId) || isComplete) return;
    if (selectedSlot) {
      attemptPlacement(selectedSlot, charId);
    } else {
      audioEngine.playSfx('click');
      setSelectedToken((prev) => (prev === charId ? null : charId));
    }
  };

  const handleReset = () => {
    audioEngine.playSfx('click');
    setPlacedSlots({});
    setSelectedToken(null);
    setSelectedSlot(null);
    setMistakes(0);
    setFeedback(null);
  };

  const renderSlotCard = (slot: LineageSlot) => {
    const placedChar = placedSlots[slot.slotId];
    const token = placedChar ? CHARACTER_DECK.find((t) => t.id === placedChar) : null;
    const isPicked = selectedSlot === slot.slotId;

    return (
      <button
        key={slot.slotId}
        type="button"
        disabled={Boolean(placedChar)}
        onClick={() => handleClickSlot(slot.slotId)}
        className={`w-full p-2.5 sm:p-3 rounded-2xl border-2 text-left transition-all flex items-center gap-2.5 cursor-pointer disabled:cursor-default ${
          placedChar
            ? 'bg-emerald-50 border-emerald-600 shadow-sm'
            : isPicked
              ? 'bg-amber-200 border-amber-700 shadow-md ring-2 ring-amber-400'
              : 'bg-white border-dashed border-[#a67c52] hover:bg-amber-50 hover:border-amber-700'
        }`}
      >
        <div className="w-12 h-14 rounded-xl bg-[#f7ecda] border border-[#cfb68d] flex items-center justify-center shrink-0 overflow-hidden">
          {placedChar ? (
            <CharacterAvatar id={placedChar} armMotion="none" className="w-12 h-14" />
          ) : (
            <span className="font-display font-bold text-lg text-[#9a7b56]">?</span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="text-[11px] font-bold text-amber-800 leading-tight">
            {slot.relationLabel}
          </p>
          <p className="font-display text-sm font-bold text-[#2b1d12] truncate mt-0.5">
            {token ? token.name : 'Pilih tokoh yang sesuai'}
          </p>
          <p className="text-[11px] text-[#5c3d24] line-clamp-2 leading-snug mt-0.5">
            {token ? token.shortTitle : slot.clue}
          </p>
        </div>
        {placedChar && <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />}
      </button>
    );
  };

  return (
    <div className="space-y-5">
      {/* Status Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-[#432c19]">
          <GitBranch className="w-4 h-4 text-amber-700" />
          <span>
            Cocokkan <strong>7 Tokoh Wangsa Rajasa</strong> ke kotak garis silsilah yang tepat ({solvedCount}/7 terpasang)
          </span>
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="px-3 py-1.5 rounded-lg bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Ulangi Pohon Silsilah</span>
        </button>
      </div>

      {/* Visual Genealogy Tree */}
      <div className="p-4 sm:p-5 rounded-2xl bg-[#efe1c6] border-2 border-[#cfb68d] space-y-3">
        {/* Generation 1: Roots (Ken Dedes, Ken Arok, Tunggul Ametung) */}
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c522c] mb-2">
            Generasi 1 · Akar Dinasti Tumapel – Singasari
          </p>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 items-center max-w-4xl mx-auto">
            <div className="p-2.5 rounded-xl bg-[#4a2f1a] text-amber-100 flex items-center gap-2.5 border border-[#2b1d12]">
              <CharacterAvatar id="tunggul_ametung" armMotion="none" className="w-11 h-12 shrink-0" />
              <div className="text-left min-w-0">
                <p className="font-display text-sm font-bold truncate">Tunggul Ametung</p>
                <p className="text-[11px] text-amber-200/85">Akuwu Tumapel (Ayah Anusapati)</p>
              </div>
            </div>

            {renderSlotCard(LINEAGE_SLOTS[0])}

            <div className="p-2.5 rounded-xl bg-[#4a2f1a] text-amber-100 flex items-center gap-2.5 border border-[#2b1d12]">
              <CharacterAvatar id="ken_dedes" armMotion="none" className="w-11 h-12 shrink-0" />
              <div className="text-left min-w-0">
                <p className="font-display text-sm font-bold truncate">Ken Dedes</p>
                <p className="text-[11px] text-amber-200/85">Permaisuri Agung (Ibu Suri Rajasa)</p>
              </div>
            </div>
          </div>
        </div>

        {/* SVG Branch Connectors */}
        <svg viewBox="0 0 800 32" className="w-full h-7 pointer-events-none" aria-hidden="true">
          <path
            d="M150 0 V16 H260 V32 M400 0 V16 H540 V32 M650 0 V16 H260"
            fill="none"
            stroke={placedSlots.founder_ken_arok ? '#059669' : '#9a7b56'}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        {/* Generation 2 */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c522c] text-center mb-2">
            Generasi 2 · Raja Awal Singasari
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {renderSlotCard(LINEAGE_SLOTS[1])}
            {renderSlotCard(LINEAGE_SLOTS[2])}
          </div>
        </div>

        {/* SVG Branch Connectors Gen 2 -> Gen 3 */}
        <svg viewBox="0 0 800 32" className="w-full h-7 pointer-events-none" aria-hidden="true">
          <path
            d="M230 0 V32 M570 0 V16 H570 V32"
            fill="none"
            stroke={placedSlots.gen2_anusapati ? '#059669' : '#9a7b56'}
            strokeWidth="3"
            strokeLinecap="round"
          />
        </svg>

        {/* Generation 3 */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c522c] text-center mb-2">
            Generasi 3 · Pemerintahan Bersama Masa Keemasan
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {renderSlotCard(LINEAGE_SLOTS[3])}
            {renderSlotCard(LINEAGE_SLOTS[4])}
          </div>
        </div>

        {/* SVG Branch Connectors Gen 3 -> Gen 4 */}
        <svg viewBox="0 0 800 32" className="w-full h-7 pointer-events-none" aria-hidden="true">
          <path
            d="M230 0 V32 M570 0 V32 M230 16 H570"
            fill="none"
            stroke={placedSlots.gen3_ranggawuni && placedSlots.gen3_mahisa ? '#059669' : '#9a7b56'}
            strokeWidth="3"
            strokeDasharray="6 4"
            strokeLinecap="round"
          />
        </svg>

        {/* Generation 4 */}
        <div>
          <p className="text-[11px] font-bold uppercase tracking-wider text-[#7c522c] text-center mb-2">
            Generasi 4 · Puncak Singasari & Penerus Majapahit
          </p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto">
            {renderSlotCard(LINEAGE_SLOTS[5])}
            {renderSlotCard(LINEAGE_SLOTS[6])}
          </div>
        </div>
      </div>

      {/* Feedback Banner */}
      {feedback && (
        <div
          className={`p-3.5 rounded-xl border-2 text-xs sm:text-sm font-semibold flex items-center gap-2 ${
            feedback.type === 'ok'
              ? 'bg-emerald-100 border-emerald-500 text-emerald-950'
              : 'bg-red-100 border-red-400 text-red-900'
          }`}
        >
          {feedback.type === 'ok' && <Sparkles className="w-4 h-4 text-emerald-700 shrink-0" />}
          <span>{feedback.text}</span>
        </div>
      )}

      {/* Character Token Deck */}
      {!isComplete ? (
        <div className="space-y-2">
          <p className="text-xs font-bold text-[#5c3d24]">
            Kartu Tokoh Wangsa Rajasa (Klik tokoh lalu klik kotak silsilah yang kosong):
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-2.5">
            {CHARACTER_DECK.map((token) => {
              const used = placedCharsSet.has(token.id);
              const active = selectedToken === token.id;
              return (
                <button
                  key={token.id}
                  type="button"
                  disabled={used}
                  onClick={() => handleClickToken(token.id)}
                  className={`p-2.5 rounded-xl border-2 flex flex-col items-center text-center transition-all cursor-pointer disabled:cursor-default ${
                    used
                      ? 'bg-emerald-100/70 border-emerald-400 opacity-45'
                      : active
                        ? 'bg-amber-200 border-amber-700 shadow-md -translate-y-0.5 ring-2 ring-amber-400'
                        : 'bg-white border-[#cfb68d] hover:border-amber-600 hover:bg-amber-50'
                  }`}
                >
                  <CharacterAvatar id={token.id} armMotion="none" className="w-14 h-16" />
                  <span className="font-display text-xs font-bold text-[#2b1d12] mt-1 leading-tight">
                    {token.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="p-4 rounded-2xl bg-emerald-800 text-amber-50 border-2 border-emerald-400 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div>
            <p className="font-display font-bold text-base text-amber-300">
              {alreadyCompleted ? 'Silsilah Wangsa Rajasa Dikuasai!' : 'Mini-Game Garis Silsilah Selesai!'}
            </p>
            <p className="text-xs sm:text-sm text-emerald-100">
              Kamu berhasil mendapatkan Lencana Garis Wangsa dengan gelar: Penjaga Silsilah Wangsa Rajasa.
            </p>
          </div>
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#2b1d12] font-bold text-xs whitespace-nowrap cursor-pointer"
          >
            Mainkan Lagi
          </button>
        </div>
      )}
    </div>
  );
};
