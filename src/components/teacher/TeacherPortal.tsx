import React, { useMemo, useState } from 'react';
import { Download, Home, LogOut, RefreshCw, Search, Users } from 'lucide-react';
import { GAME_CLASSES, type GameClass } from '../../data/classes';
import { LeaderboardEntry } from '../../types/game';
import { downloadRecapCsv, sortForRecap, summarizeRecap } from '../../utils/teacherRecap';
import { TeacherLoginForm } from './TeacherLoginForm';
import { TeacherRecapTable } from './TeacherRecapTable';

type ClassFilter = 'ALL' | GameClass;

const CLASS_FILTERS: ClassFilter[] = ['ALL', ...GAME_CLASSES];

interface RecapResponse {
  entries?: LeaderboardEntry[];
  error?: string;
}

interface LoginResponse {
  token?: string;
  error?: string;
}

async function readJson<T>(res: Response): Promise<T | null> {
  try {
    return (await res.json()) as T;
  } catch {
    return null;
  }
}

interface SummaryCardProps {
  label: string;
  value: number;
  hint: string;
}

const SummaryCard: React.FC<SummaryCardProps> = ({ label, value, hint }) => (
  <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] p-5 shadow-lg">
    <p className="text-xs font-bold uppercase tracking-wider text-[#7c522c]">{label}</p>
    <p className="font-mono-num text-3xl font-bold text-[#2b1d12] mt-1">{value}</p>
    <p className="text-xs font-semibold text-[#5c3d24] mt-1">{hint}</p>
  </div>
);

export const TeacherPortal: React.FC = () => {
  const [token, setToken] = useState<string | null>(null);
  const [entries, setEntries] = useState<LeaderboardEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [selectedClass, setSelectedClass] = useState<ClassFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  const loadRecap = async (activeToken: string) => {
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/teacher/rekap', {
        headers: { Authorization: `Bearer ${activeToken}` },
        cache: 'no-store',
      });
      const data = await readJson<RecapResponse>(res);

      if (res.status === 401) {
        setToken(null);
        setEntries([]);
        setNotice(data?.error || 'Sesi guru berakhir. Silakan masuk kembali.');
        return;
      }
      if (!res.ok || !Array.isArray(data?.entries)) {
        throw new Error(data?.error || `Gagal memuat rekap nilai (HTTP ${res.status}).`);
      }
      setEntries(data.entries);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal memuat rekap nilai.');
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (pin: string) => {
    const res = await fetch('/api/teacher/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      body: JSON.stringify({ pin }),
    });
    const data = await readJson<LoginResponse>(res);
    if (!res.ok || !data?.token) {
      throw new Error(data?.error || `Gagal masuk (HTTP ${res.status}).`);
    }
    setNotice(null);
    setToken(data.token);
    await loadRecap(data.token);
  };

  const handleLogout = () => {
    setToken(null);
    setEntries([]);
    setError(null);
    setNotice(null);
    setSelectedClass('ALL');
    setSearchQuery('');
  };

  const classCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach((entry) => {
      const kelas = entry.kelas.trim().toUpperCase();
      counts[kelas] = (counts[kelas] ?? 0) + 1;
    });
    return counts;
  }, [entries]);

  const visibleEntries = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const matched = entries.filter((entry) => {
      const classOk =
        selectedClass === 'ALL' || entry.kelas.trim().toUpperCase() === selectedClass;
      const queryOk =
        !query ||
        entry.nama.toLowerCase().includes(query) ||
        entry.noAbsen.toLowerCase().includes(query);
      return classOk && queryOk;
    });
    return sortForRecap(matched);
  }, [entries, selectedClass, searchQuery]);

  const summary = useMemo(() => summarizeRecap(visibleEntries), [visibleEntries]);

  const handleExport = () => {
    const dateStamp = new Date().toISOString().slice(0, 10);
    const classLabel = selectedClass === 'ALL' ? 'semua-kelas' : `kelas-${selectedClass.toLowerCase()}`;
    downloadRecapCsv(visibleEntries, `rekap-nilai-${classLabel}-${dateStamp}.csv`);
  };

  if (!token) {
    return (
      <div className="min-h-screen w-full bg-[#e9dcc4] flex flex-col">
        <header className="w-full bg-[#4a2f1a] text-amber-100 border-b-4 border-[#2b1d12] px-4 sm:px-8 py-3">
          <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
            <a
              href="/"
              className="px-3.5 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-sm font-semibold flex items-center gap-2 whitespace-nowrap"
            >
              <Home className="w-4 h-4" aria-hidden="true" />
              <span>Menu Utama</span>
            </a>
            <h1 className="font-display text-lg sm:text-xl font-bold text-amber-200 truncate">
              Portal Guru · Singasari
            </h1>
          </div>
        </header>
        <main className="flex-1 flex items-center justify-center p-4 sm:p-6">
          <TeacherLoginForm onSubmit={handleLogin} notice={notice} />
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen w-full bg-[#e9dcc4] flex flex-col">
      <header className="w-full bg-[#4a2f1a] text-amber-100 border-b-4 border-[#2b1d12] px-4 sm:px-8 py-3">
        <div className="max-w-6xl mx-auto flex items-center justify-between gap-3">
          <a
            href="/"
            className="px-3.5 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-sm font-semibold flex items-center gap-2 whitespace-nowrap shrink-0"
          >
            <Home className="w-4 h-4" aria-hidden="true" />
            <span>Menu Utama</span>
          </a>
          <h1 className="font-display text-lg sm:text-xl font-bold text-amber-200 truncate">
            Portal Guru · Rekap Nilai
          </h1>
          <button
            type="button"
            onClick={handleLogout}
            className="px-3.5 py-2 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span className="hidden sm:inline">Keluar</span>
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="font-display text-2xl font-bold text-[#2b1d12]">Rekap Nilai Siswa</h2>
            <p className="text-xs sm:text-sm text-[#5c3d24]">
              Data skor, pos misi, adegan, item, dan lencana seluruh siswa.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => loadRecap(token)}
              disabled={loading}
              className="px-3.5 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#2b1d12] text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} aria-hidden="true" />
              <span>Muat Ulang</span>
            </button>
            <button
              type="button"
              onClick={handleExport}
              disabled={visibleEntries.length === 0}
              className="px-3.5 py-2 rounded-xl bg-[#4a2f1a] hover:bg-[#6b4226] disabled:opacity-60 text-amber-100 text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
            >
              <Download className="w-4 h-4" aria-hidden="true" />
              <span>Unduh CSV</span>
            </button>
          </div>
        </div>

        {error && (
          <div
            role="alert"
            className="p-4 rounded-xl bg-amber-100 border-2 border-amber-400 text-sm font-semibold text-amber-950 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
          >
            <span>{error}</span>
            <button
              type="button"
              onClick={() => loadRecap(token)}
              disabled={loading}
              className="px-3 py-1.5 rounded-lg bg-amber-600 hover:bg-amber-500 disabled:opacity-60 text-white text-xs font-bold whitespace-nowrap cursor-pointer self-start sm:self-auto"
            >
              Coba Lagi
            </button>
          </div>
        )}

        <section className="grid grid-cols-1 sm:grid-cols-3 gap-4" aria-label="Ringkasan nilai">
          <SummaryCard label="Jumlah Siswa" value={summary.count} hint="Sesuai filter yang dipilih" />
          <SummaryCard label="Rata-rata Skor" value={summary.average} hint="Poin per siswa" />
          <SummaryCard label="Skor Tertinggi" value={summary.highest} hint="Poin terbaik siswa" />
        </section>

        <section className="rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden">
          <div className="p-4 sm:p-5 bg-[#efe1c6] border-b-2 border-[#cfb68d] flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#5c3d24] mr-1 flex items-center gap-1">
                <Users className="w-4 h-4" aria-hidden="true" />
                <span>Filter Kelas:</span>
              </span>
              {CLASS_FILTERS.map((cls) => {
                const isActive = selectedClass === cls;
                const label =
                  cls === 'ALL' ? `Semua Kelas (${entries.length})` : `Kelas ${cls} (${classCounts[cls] ?? 0})`;
                return (
                  <button
                    key={cls}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => setSelectedClass(cls)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                      isActive
                        ? 'bg-[#4a2f1a] text-amber-100'
                        : 'bg-white text-[#432c19] border border-[#cfb68d] hover:bg-amber-50'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full lg:w-72">
              <Search className="w-4 h-4 text-[#7c522c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama atau nomor absen..."
                aria-label="Cari siswa"
                className="w-full pl-9 pr-3 py-2 rounded-xl border-2 border-[#c8ab7b] bg-white text-xs sm:text-sm font-medium text-[#2b1d12] placeholder:text-[#9a7b56] focus:outline-none focus:border-amber-700"
              />
            </div>
          </div>

          {loading && entries.length === 0 ? (
            <div className="p-12 text-center text-sm font-semibold text-[#6b4226]">Memuat rekap nilai...</div>
          ) : (
            <TeacherRecapTable entries={visibleEntries} />
          )}
        </section>
      </main>
    </div>
  );
};
