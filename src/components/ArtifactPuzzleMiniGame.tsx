import React, { useMemo, useState } from 'react';
import { CheckCircle2, Eye, Hash, Puzzle, RotateCcw, Sparkles } from 'lucide-react';
import { ArtifactEntry } from '../types/game';
import { audioEngine } from '../utils/audio';
import { ArtifactIllustration } from './svg/ArtifactIllustration';

interface ArtifactPuzzleMiniGameProps {
  solvedPuzzles: string[];
  onSolvePuzzle: (artifactId: string, scoreEarned: number) => void;
}

interface PuzzleArtifact {
  id: ArtifactEntry['visualType'];
  title: string;
  era: string;
  fact: string;
}

const PUZZLE_ARTIFACTS: PuzzleArtifact[] = [
  {
    id: 'candi_singasari',
    title: 'Candi Singasari',
    era: 'Malang · Pemuliaan Raja Kertanegara',
    fact: 'Candi Singasari memadukan unsur arsitektur Hindu Siwa dan Buddha sebagai tempat pendharmaan Raja Kertanegara.',
  },
  {
    id: 'pradnyaparamitha',
    title: 'Arca Pradnyaparamitha',
    era: 'Museum Nasional · Perwujudan Ken Dedes',
    fact: 'Arca Dewi Kebijaksanaan Tertinggi ini diyakini sebagai perwujudan Ken Dedes, Ibu Suri Wangsa Rajasa dan Majapahit.',
  },
  {
    id: 'dwarapala',
    title: 'Patung Dwarapala',
    era: 'Singosari · Penjaga Gerbang Kerajaan',
    fact: 'Sepasang arca penjaga raksasa setinggi 3,7 meter ini menandai bekas gerbang alun-alun Kerajaan Singasari.',
  },
];

function createShuffledBoard(): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  // Ensure it is never already solved on initial shuffle
  if (arr.every((val, idx) => val === idx)) {
    [arr[0], arr[4]] = [arr[4], arr[0]];
  }
  return arr;
}

export const ArtifactPuzzleMiniGame: React.FC<ArtifactPuzzleMiniGameProps> = ({
  solvedPuzzles,
  onSolvePuzzle,
}) => {
  const [selectedArtifactId, setSelectedArtifactId] = useState<ArtifactEntry['visualType']>('candi_singasari');
  const [tiles, setTiles] = useState<number[]>(() => createShuffledBoard());
  const [pickedTileIndex, setPickedTileIndex] = useState<number | null>(null);
  const [moves, setMoves] = useState(0);
  const [showPreview, setShowPreview] = useState(false);
  const [showNumbers, setShowNumbers] = useState(true);
  const [justSolved, setJustSolved] = useState(false);

  const currentArtifact = useMemo(
    () => PUZZLE_ARTIFACTS.find((a) => a.id === selectedArtifactId) || PUZZLE_ARTIFACTS[0],
    [selectedArtifactId]
  );

  const correctTileCount = useMemo(
    () => tiles.filter((val, idx) => val === idx).length,
    [tiles]
  );

  const isComplete = correctTileCount === 9;

  const startPuzzle = (artifactId: ArtifactEntry['visualType']) => {
    audioEngine.playSfx('click');
    setSelectedArtifactId(artifactId);
    setTiles(createShuffledBoard());
    setPickedTileIndex(null);
    setMoves(0);
    setJustSolved(false);
  };

  const handleTileClick = (index: number) => {
    if (isComplete) return;

    if (pickedTileIndex === null) {
      audioEngine.playSfx('click');
      setPickedTileIndex(index);
      return;
    }

    if (pickedTileIndex === index) {
      audioEngine.playSfx('click');
      setPickedTileIndex(null);
      return;
    }

    const nextTiles = [...tiles];
    const temp = nextTiles[pickedTileIndex];
    nextTiles[pickedTileIndex] = nextTiles[index];
    nextTiles[index] = temp;

    const nextMoves = moves + 1;
    setTiles(nextTiles);
    setPickedTileIndex(null);
    setMoves(nextMoves);

    const solvedNow = nextTiles.every((val, idx) => val === idx);
    if (solvedNow) {
      audioEngine.playSfx('victory');
      setJustSolved(true);
      const scoreEarned = Math.max(90, 160 - Math.max(0, nextMoves - 6) * 5);
      onSolvePuzzle(currentArtifact.id, scoreEarned);
    } else if (nextTiles[index] === index || nextTiles[pickedTileIndex] === pickedTileIndex) {
      audioEngine.playSfx('correct');
    } else {
      audioEngine.playSfx('click');
    }
  };

  return (
    <div className="space-y-5">
      {/* Artifact Selector Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {PUZZLE_ARTIFACTS.map((art) => {
            const active = art.id === selectedArtifactId;
            const done = solvedPuzzles.includes(art.id);
            return (
              <button
                key={art.id}
                type="button"
                onClick={() => startPuzzle(art.id)}
                className={`px-3.5 py-2 rounded-xl border-2 text-xs sm:text-sm font-bold flex items-center gap-2 transition-all cursor-pointer whitespace-nowrap ${
                  active
                    ? 'bg-[#4a2f1a] border-[#2b1d12] text-amber-100 shadow'
                    : 'bg-white border-[#cfb68d] text-[#2b1d12] hover:bg-amber-50'
                }`}
              >
                {done ? (
                  <CheckCircle2 className={`w-4 h-4 ${active ? 'text-emerald-300' : 'text-emerald-600'}`} />
                ) : (
                  <Puzzle className="w-4 h-4" />
                )}
                <span>{art.title}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setShowNumbers((prev) => !prev);
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              showNumbers
                ? 'bg-amber-200 border-amber-700 text-[#2b1d12]'
                : 'bg-white border-[#cfb68d] text-[#5c3d24]'
            }`}
          >
            <Hash className="w-3.5 h-3.5" />
            <span>Angka Bantu</span>
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              setShowPreview((prev) => !prev);
            }}
            className={`px-3 py-1.5 rounded-lg border text-xs font-bold flex items-center gap-1.5 cursor-pointer ${
              showPreview
                ? 'bg-sky-600 border-sky-800 text-white'
                : 'bg-white border-[#cfb68d] text-[#5c3d24]'
            }`}
          >
            <Eye className="w-3.5 h-3.5" />
            <span>{showPreview ? 'Tutup Contoh' : 'Lihat Contoh'}</span>
          </button>
          <button
            type="button"
            onClick={() => startPuzzle(selectedArtifactId)}
            className="px-3 py-1.5 rounded-lg bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Acak Ulang</span>
          </button>
        </div>
      </div>

      {/* Interactive Puzzle Workspace */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Left: 3x3 Puzzle Board */}
        <div className="lg:col-span-7 flex flex-col items-center">
          <div className="w-full max-w-[360px] sm:max-w-[400px] aspect-square p-2.5 rounded-2xl bg-[#3d2817] border-4 border-[#6b4226] shadow-2xl">
            <div
              className={`w-full h-full grid grid-cols-3 grid-rows-3 ${
                isComplete ? 'gap-0' : 'gap-1.5'
              } transition-all duration-300`}
            >
              {tiles.map((pieceId, slotIndex) => {
                const col = pieceId % 3;
                const row = Math.floor(pieceId / 3);
                const isSelected = pickedTileIndex === slotIndex;
                const isCorrectSpot = pieceId === slotIndex;

                return (
                  <button
                    key={`${slotIndex}-${pieceId}`}
                    type="button"
                    disabled={isComplete}
                    onClick={() => handleTileClick(slotIndex)}
                    aria-label={`Potongan puzzle nomor ${pieceId + 1} di posisi ${slotIndex + 1}`}
                    className={`relative w-full h-full overflow-hidden rounded-lg transition-transform duration-150 cursor-pointer disabled:cursor-default focus-visible:outline-2 focus-visible:outline-amber-300 ${
                      isComplete
                        ? 'rounded-none ring-0'
                        : isSelected
                          ? 'ring-4 ring-amber-300 scale-[0.95] z-10'
                          : isCorrectSpot
                            ? 'ring-2 ring-emerald-400/80 hover:brightness-105'
                            : 'ring-1 ring-amber-200/30 hover:brightness-110'
                    }`}
                  >
                    <div
                      className="absolute top-0 left-0 w-[300%] h-[300%] pointer-events-none"
                      style={{
                        transform: `translate(-${(col * 100) / 3}%, -${(row * 100) / 3}%)`,
                      }}
                    >
                      <ArtifactIllustration
                        type={currentArtifact.id}
                        alt={currentArtifact.title}
                        fit="cover"
                        className="w-full h-full"
                      />
                    </div>

                    {showNumbers && !isComplete && (
                      <span
                        className={`absolute top-1 left-1 px-1.5 py-0.5 rounded text-[10px] font-mono-num font-bold shadow ${
                          isCorrectSpot
                            ? 'bg-emerald-600/90 text-white'
                            : 'bg-[#2b1d12]/80 text-amber-200'
                        }`}
                      >
                        {pieceId + 1}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right: Status, Reference Preview & Historical Fact */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-2xl bg-[#efe1c6] border-2 border-[#cfb68d] space-y-3">
            <div>
              <p className="text-xs font-bold text-amber-800">{currentArtifact.era}</p>
              <h3 className="font-display text-xl font-bold text-[#2b1d12] mt-0.5">
                Puzzle: {currentArtifact.title}
              </h3>
            </div>

            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="p-2.5 rounded-xl bg-white border border-[#d6c29f]">
                <p className="text-[11px] font-semibold text-[#6b4226]">Posisi Benar</p>
                <p className="font-mono-num text-lg font-bold text-emerald-700">
                  {correctTileCount}/9
                </p>
              </div>
              <div className="p-2.5 rounded-xl bg-white border border-[#d6c29f]">
                <p className="text-[11px] font-semibold text-[#6b4226]">Jumlah Tukar</p>
                <p className="font-mono-num text-lg font-bold text-[#2b1d12]">{moves}</p>
              </div>
            </div>

            <p className="text-xs sm:text-sm text-[#432c19] leading-relaxed">
              {isComplete
                ? 'Sempurna! Semua potongan peninggalan telah tersusun utuh.'
                : pickedTileIndex !== null
                  ? 'Bagus! Sekarang klik potongan lain untuk menukar posisinya.'
                  : 'Klik satu potongan puzzle, lalu klik potongan lain untuk menukarnya hingga gambar tersusun utuh.'}
            </p>
          </div>

          {showPreview && (
            <div className="p-3 rounded-2xl bg-white border-2 border-sky-400 shadow-sm">
              <p className="text-xs font-bold text-sky-900 mb-2">Gambar Contoh Utuh:</p>
              <div className="w-40 h-40 mx-auto rounded-xl overflow-hidden border border-slate-300">
                <ArtifactIllustration
                  type={currentArtifact.id}
                  alt={`Contoh ${currentArtifact.title}`}
                  fit="cover"
                />
              </div>
            </div>
          )}

          {(isComplete || justSolved) && (
            <div className="p-4 rounded-2xl bg-emerald-800 text-amber-50 border-2 border-emerald-400 shadow-lg space-y-2">
              <div className="flex items-center gap-2 font-display font-bold text-amber-300">
                <Sparkles className="w-5 h-5" />
                <span>Peninggalan Terpugar Sempurna!</span>
              </div>
              <p className="text-xs sm:text-sm leading-relaxed">{currentArtifact.fact}</p>
              <p className="text-xs font-bold text-emerald-200">
                Gelar Terbuka: Ahli Pemugar Pusaka Nusantara · Lencana Pemugar Sejarah
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
