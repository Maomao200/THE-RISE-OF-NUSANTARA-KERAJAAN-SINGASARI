import React, { useMemo, useState } from 'react';
import { Award, Crown, Gamepad2, Home, Medal, RefreshCw, Search, Trophy, Users } from 'lucide-react';
import { LeaderboardEntry, PlayerProfile } from '../types/game';
import { audioEngine } from '../utils/audio';

interface LeaderboardModeProps {
  onBackMenu: () => void;
  onGoToGame: () => void;
  entries: LeaderboardEntry[];
  currentPlayer: PlayerProfile | null;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

export const LeaderboardMode: React.FC<LeaderboardModeProps> = ({
  onBackMenu,
  onGoToGame,
  entries,
  currentPlayer,
  loading,
  error,
  onRefresh,
}) => {
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const availableClasses = useMemo(() => {
    const set = new Set<string>();
    entries.forEach((e) => {
      if (e.kelas.trim()) set.add(e.kelas.trim().toUpperCase());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [entries]);

  const rankedEntries = useMemo(() => {
    return entries.map((entry, idx) => ({
      ...entry,
      globalRank: idx + 1,
    }));
  }, [entries]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return rankedEntries.filter((entry) => {
      const classOk = selectedClass === 'ALL' || entry.kelas.toUpperCase() === selectedClass;
      const queryOk =
        !q ||
        entry.nama.toLowerCase().includes(q) ||
        entry.noAbsen.toLowerCase().includes(q) ||
        entry.kelas.toLowerCase().includes(q);
      return classOk && queryOk;
    });
  }, [rankedEntries, selectedClass, searchQuery]);

  const myRankedEntry = useMemo(() => {
    if (!currentPlayer) return null;
    return rankedEntries.find((e) => e.id === currentPlayer.id) || null;
  }, [rankedEntries, currentPlayer]);

  const topThree = filteredEntries.slice(0, 3);

  return (
    <div className="min-h-screen w-full bg-[#e9dcc4] flex flex-col">
      {/* Top Bar */}
      <header className="w-full bg-[#4a2f1a] text-amber-100 border-b-4 border-[#2b1d12] px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onBackMenu();
            }}
            className="px-3.5 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4" />
            <span>Menu Utama</span>
          </button>

          <h1 className="font-display text-lg sm:text-xl font-bold text-amber-200 truncate">
            Papan Ranking Pemain · Singasari
          </h1>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onRefresh();
            }}
            disabled={loading}
            className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#2b1d12] text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline">Muat Ulang</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        {/* Current Student Status Strip */}
        {currentPlayer && (
          <section className="rounded-2xl border-4 border-[#5c3d24] bg-[#4a2f1a] text-amber-100 p-5 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-amber-500 border-2 border-amber-200 text-[#2b1d12] flex flex-col items-center justify-center shrink-0 shadow">
                <span className="text-[10px] font-bold uppercase leading-none">Peringkat</span>
                <span className="font-mono-num text-xl font-bold leading-tight">
                  {myRankedEntry ? `#${myRankedEntry.globalRank}` : '-'}
                </span>
              </div>
              <div>
                <p className="text-xs font-semibold text-amber-300">Pemain Aktif Saat Ini</p>
                <h2 className="font-display text-xl sm:text-2xl font-bold text-white">
                  {currentPlayer.nama}
                </h2>
                <p className="text-xs sm:text-sm text-amber-200/90 mt-0.5">
                  No. Absen {currentPlayer.noAbsen} · Kelas {currentPlayer.kelas}
                  {myRankedEntry?.heroTitle ? ` · Gelar: ${myRankedEntry.heroTitle}` : ''}
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-4 sm:gap-6 w-full md:w-auto justify-between md:justify-end border-t md:border-t-0 border-amber-200/20 pt-3 md:pt-0">
              <div className="text-left md:text-right">
                <p className="text-[11px] text-amber-300 font-semibold">Total Skor</p>
                <p className="font-mono-num text-2xl font-bold text-white">
                  {myRankedEntry ? myRankedEntry.totalPoints : 0} <span className="text-xs font-normal">poin</span>
                </p>
              </div>
              <div className="text-left md:text-right">
                <p className="text-[11px] text-amber-300 font-semibold">Pos & Item</p>
                <p className="font-mono-num text-sm font-bold text-amber-100">
                  {myRankedEntry ? `${myRankedEntry.completedStagesCount}/8 Pos · ${myRankedEntry.collectedItemsCount}/15 Item` : '0/8 Pos · 1/15 Item'}
                </p>
              </div>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onGoToGame();
                }}
                className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-display font-bold text-sm flex items-center gap-2 cursor-pointer shadow whitespace-nowrap"
              >
                <Gamepad2 className="w-4 h-4" />
                <span>Main & Tambah Skor</span>
              </button>
            </div>
          </section>
        )}

        {/* Top 3 Podium Spotlight */}
        {topThree.length > 0 && (
          <section className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {topThree.map((player, idx) => {
              const isMe = currentPlayer?.id === player.id;
              const podiumStyle =
                idx === 0
                  ? 'bg-gradient-to-b from-amber-100 to-[#f7ecda] border-amber-600'
                  : idx === 1
                    ? 'bg-gradient-to-b from-slate-100 to-[#f7ecda] border-slate-500'
                    : 'bg-gradient-to-b from-orange-100 to-[#f7ecda] border-orange-700';

              return (
                <div
                  key={player.id}
                  className={`rounded-2xl border-4 p-5 shadow-lg flex flex-col justify-between gap-3 ${podiumStyle}`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <div
                        className={`w-10 h-10 rounded-xl flex items-center justify-center font-mono-num font-bold text-white shadow ${
                          idx === 0 ? 'bg-amber-600' : idx === 1 ? 'bg-slate-600' : 'bg-orange-700'
                        }`}
                      >
                        {idx === 0 ? <Crown className="w-5 h-5" /> : <Medal className="w-5 h-5" />}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#7c522c]">
                          Juara #{player.globalRank}
                          {isMe ? ' · Kamu' : ''}
                        </p>
                        <h3 className="font-display text-lg font-bold text-[#2b1d12] leading-tight">
                          {player.nama}
                        </h3>
                      </div>
                    </div>
                    <span className="font-mono-num text-xl font-bold text-[#92400e]">
                      {player.totalPoints}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs font-semibold text-[#5c3d24] pt-2 border-t border-[#d6c29f]">
                    <span>
                      Absen {player.noAbsen} · Kelas {player.kelas}
                    </span>
                    <span className="font-mono-num">
                      {player.completedStagesCount}/8 Pos · {player.collectedItemsCount}/15 Item
                    </span>
                  </div>
                </div>
              );
            })}
          </section>
        )}

        {/* Filter & Search + Full Ranking Table */}
        <section className="rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden">
          <div className="p-4 sm:p-5 bg-[#efe1c6] border-b-2 border-[#cfb68d] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#5c3d24] mr-1 flex items-center gap-1">
                <Users className="w-4 h-4" />
                <span>Filter Kelas:</span>
              </span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setSelectedClass('ALL');
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  selectedClass === 'ALL'
                    ? 'bg-[#4a2f1a] text-amber-100'
                    : 'bg-white text-[#432c19] border border-[#cfb68d] hover:bg-amber-50'
                }`}
              >
                Semua Kelas ({entries.length})
              </button>
              {availableClasses.map((cls) => (
                <button
                  key={cls}
                  type="button"
                  onClick={() => {
                    audioEngine.playSfx('click');
                    setSelectedClass(cls);
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                    selectedClass === cls
                      ? 'bg-[#4a2f1a] text-amber-100'
                      : 'bg-white text-[#432c19] border border-[#cfb68d] hover:bg-amber-50'
                  }`}
                >
                  Kelas {cls}
                </button>
              ))}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#7c522c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama, absen, atau kelas..."
                aria-label="Cari pemain"
                className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-[#c8ab7b] bg-white text-xs sm:text-sm font-medium text-[#2b1d12] placeholder:text-[#9a7b56] focus:outline-none focus:border-amber-700"
              />
            </div>
          </div>

          {error && (
            <div className="m-5 p-4 rounded-xl bg-amber-100 border-2 border-amber-400 text-xs sm:text-sm font-semibold text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <span>{error}</span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onRefresh();
                }}
                disabled={loading}
                className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap cursor-pointer self-start sm:self-auto"
              >
                {loading ? 'Menghubungkan...' : 'Coba Hubungkan Lagi'}
              </button>
            </div>
          )}

          {loading && entries.length === 0 ? (
            <div className="p-12 text-center text-sm font-semibold text-[#6b4226]">
              Memuat data papan ranking pemain...
            </div>
          ) : filteredEntries.length === 0 ? (
            <div className="p-12 text-center space-y-3">
              <Trophy className="w-10 h-10 text-amber-700 mx-auto opacity-75" />
              <p className="font-display text-lg font-bold text-[#2b1d12]">
                Belum ada data pemain yang cocok
              </p>
              <p className="text-xs sm:text-sm text-[#5c3d24]">
                Selesaikan adegan sejarah atau pos misi di Peta Permainan untuk naik ke peringkat teratas!
              </p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#e3d2b4] text-[#432c19] text-xs font-bold uppercase tracking-wider border-b-2 border-[#cfb68d]">
                    <th className="py-3.5 px-4">Peringkat</th>
                    <th className="py-3.5 px-4">Nama Siswa</th>
                    <th className="py-3.5 px-4">No. Absen</th>
                    <th className="py-3.5 px-4">Kelas</th>
                    <th className="py-3.5 px-4 text-right">Pos Misi</th>
                    <th className="py-3.5 px-4 text-right">Adegan</th>
                    <th className="py-3.5 px-4 text-right">Item</th>
                    <th className="py-3.5 px-4 text-right">Total Skor</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#dfcca8] text-sm">
                  {filteredEntries.map((entry) => {
                    const isMe = currentPlayer?.id === entry.id;
                    return (
                      <tr
                        key={entry.id}
                        className={
                          isMe
                            ? 'bg-amber-100/90 font-semibold text-[#2b1d12]'
                            : 'bg-white/70 hover:bg-amber-50/70 text-[#2b1d12]'
                        }
                      >
                        <td className="py-3.5 px-4 font-mono-num font-bold whitespace-nowrap">
                          <span className="inline-flex items-center gap-1.5">
                            {entry.globalRank <= 3 && (
                              <Award
                                className={`w-4 h-4 ${
                                  entry.globalRank === 1
                                    ? 'text-amber-600'
                                    : entry.globalRank === 2
                                      ? 'text-slate-500'
                                      : 'text-orange-700'
                                }`}
                              />
                            )}
                            <span>#{entry.globalRank}</span>
                          </span>
                        </td>
                        <td className="py-3.5 px-4">
                          <div className="flex flex-col">
                            <div className="flex items-center gap-2">
                              <span className="font-bold text-[#2b1d12]">{entry.nama}</span>
                              {isMe && (
                                <span className="text-xs font-bold text-emerald-800">
                                  (Kamu)
                                </span>
                              )}
                            </div>
                            {entry.heroTitle && (
                              <span className="text-[11px] font-semibold text-amber-800">
                                {entry.heroTitle}
                                {typeof entry.badgesCount === 'number' ? ` · ${entry.badgesCount}/10 Lencana` : ''}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="py-3.5 px-4 font-mono-num">{entry.noAbsen}</td>
                        <td className="py-3.5 px-4 font-semibold">{entry.kelas}</td>
                        <td className="py-3.5 px-4 text-right font-mono-num">
                          {entry.completedStagesCount}/8
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num">
                          {entry.completedScenesCount}/23
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num">
                          {entry.collectedItemsCount}/15
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono-num font-bold text-[#92400e]">
                          {entry.totalPoints}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
};
