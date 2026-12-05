import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  BookOpen,
  ClipboardList,
  Download,
  Eye,
  EyeOff,
  FileSpreadsheet,
  Home,
  KeyRound,
  Lock,
  LogOut,
  RefreshCw,
  Search,
  ShieldCheck,
  Target,
  Users,
} from 'lucide-react';
import { LearningObjectiveId, TeacherStudentRecord } from '../types/game';
import { audioEngine } from '../utils/audio';
import { LearningReportModal } from './LearningReportModal';

interface TeacherDashboardModeProps {
  onBackMenu: () => void;
}

interface TeacherStatusResponse {
  configured: boolean;
  envManaged: boolean;
  hasClassCode: boolean;
  requiresEnvOnVercel: boolean;
}

type SortOption = 'nama' | 'absen' | 'quiz' | 'points' | 'scenes';

const TP_IDS: LearningObjectiveId[] = ['TP1', 'TP2', 'TP3', 'TP4', 'TP5', 'TP6'];

function sanitizeSpreadsheetCell(raw: string | number | undefined): string {
  const str = String(raw ?? '');
  if (/^[=+\-@\t\r]/.test(str)) {
    return `'${str}`;
  }
  return str;
}

function csvEscape(raw: string | number | undefined): string {
  const safe = sanitizeSpreadsheetCell(raw);
  if (/[",\n\r]/.test(safe)) {
    return `"${safe.replace(/"/g, '""')}"`;
  }
  return safe;
}

function htmlEscape(raw: string | number | undefined): string {
  return sanitizeSpreadsheetCell(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function averageTp(tpScores: Record<LearningObjectiveId, number>): number {
  const sum = TP_IDS.reduce((acc, k) => acc + (tpScores[k] || 0), 0);
  return Math.round(sum / TP_IDS.length);
}

export const TeacherDashboardMode: React.FC<TeacherDashboardModeProps> = ({ onBackMenu }) => {
  const [status, setStatus] = useState<TeacherStatusResponse | null>(null);
  const [statusLoading, setStatusLoading] = useState(true);
  const [statusError, setStatusError] = useState<string | null>(null);

  // Token autentikasi guru disimpan hanya di memori React (tidak pernah di localStorage/sessionStorage)
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [authVia, setAuthVia] = useState<string>('');

  // Form state
  const [credentialInput, setCredentialInput] = useState('');
  const [setupPin, setSetupPin] = useState('');
  const [setupClassCode, setSetupClassCode] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  // Student dashboard state
  const [students, setStudents] = useState<TeacherStudentRecord[]>([]);
  const [studentsLoading, setStudentsLoading] = useState(false);
  const [studentsError, setStudentsError] = useState<string | null>(null);
  const [storageMode, setStorageMode] = useState<string>('supabase');

  // Filters
  const [selectedClass, setSelectedClass] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('absen');
  const [inspectedStudent, setInspectedStudent] = useState<TeacherStudentRecord | null>(null);

  const loadTeacherStatus = useCallback(async () => {
    setStatusLoading(true);
    setStatusError(null);
    try {
      const res = await fetch('/api/teacher?action=status', {
        cache: 'no-store',
        credentials: 'same-origin',
      });
      const contentType = res.headers.get('content-type') || '';
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as TeacherStatusResponse;
      setStatus(data);
    } catch (err) {
      setStatusError(
        err instanceof Error
          ? `Gagal memeriksa status portal guru (${err.message}).`
          : 'Gagal memeriksa status portal guru.'
      );
    } finally {
      setStatusLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTeacherStatus();
  }, [loadTeacherStatus]);

  const fetchStudents = useCallback(async (token: string) => {
    setStudentsLoading(true);
    setStudentsError(null);
    try {
      const res = await fetch('/api/teacher?action=students', {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: 'no-store',
        credentials: 'same-origin',
      });
      const contentType = res.headers.get('content-type') || '';
      if (res.status === 401) {
        setAuthToken(null);
        setAuthError('Sesi guru berakhir. Silakan masukkan PIN Guru atau Kode Kelas kembali.');
        setStudentsLoading(false);
        return;
      }
      if (!res.ok || !contentType.includes('application/json')) {
        throw new Error(`HTTP ${res.status}`);
      }
      const data = (await res.json()) as {
        students?: TeacherStudentRecord[];
        storage?: string;
        via?: string;
      };
      setStudents(Array.isArray(data.students) ? data.students : []);
      if (data.storage) setStorageMode(data.storage);
      if (data.via) setAuthVia(data.via);
    } catch (err) {
      setStudentsError(
        err instanceof Error ? `Gagal memuat data siswa (${err.message}).` : 'Gagal memuat data siswa.'
      );
    } finally {
      setStudentsLoading(false);
    }
  }, []);

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.playSfx('click');
    setAuthError(null);
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'login',
          credential: credentialInput.trim(),
        }),
      });
      const data = (await res.json()) as { token?: string; via?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'PIN Guru atau Kode Kelas tidak sesuai.');
      }
      setCredentialInput('');
      setAuthToken(data.token);
      setAuthVia(data.via || 'pin');
      await fetchStudents(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal masuk ke Portal Guru.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleSetupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    audioEngine.playSfx('click');
    setAuthError(null);
    if (setupPin.trim().length < 4) {
      setAuthError('PIN Guru minimal 4 karakter.');
      return;
    }
    setAuthSubmitting(true);
    try {
      const res = await fetch('/api/teacher', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        cache: 'no-store',
        credentials: 'same-origin',
        body: JSON.stringify({
          action: 'setup',
          pin: setupPin.trim(),
          classCode: setupClassCode.trim() || undefined,
        }),
      });
      const data = (await res.json()) as { token?: string; via?: string; error?: string };
      if (!res.ok || !data.token) {
        throw new Error(data.error || 'Gagal menyimpan PIN Guru.');
      }
      setSetupPin('');
      setSetupClassCode('');
      setAuthToken(data.token);
      setAuthVia(data.via || 'pin');
      await loadTeacherStatus();
      await fetchStudents(data.token);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Gagal membuat PIN Guru.');
    } finally {
      setAuthSubmitting(false);
    }
  };

  const handleLockSession = () => {
    audioEngine.playSfx('click');
    setAuthToken(null);
    setStudents([]);
    setInspectedStudent(null);
  };

  const availableClasses = useMemo(() => {
    const classes = Array.from(new Set(students.map((s) => s.kelas))).sort();
    return classes;
  }, [students]);

  const filteredStudents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = students.filter((st) => {
      const classOk = selectedClass === 'ALL' || st.kelas === selectedClass;
      const queryOk =
        !q ||
        st.nama.toLowerCase().includes(q) ||
        st.noAbsen.toLowerCase().includes(q) ||
        st.kelas.toLowerCase().includes(q);
      return classOk && queryOk;
    });

    return [...list].sort((a, b) => {
      switch (sortBy) {
        case 'nama':
          return a.nama.localeCompare(b.nama, 'id');
        case 'quiz':
          return b.quizScore - a.quizScore;
        case 'points':
          return b.totalPoints - a.totalPoints;
        case 'scenes':
          return b.completedScenesCount - a.completedScenesCount;
        case 'absen':
        default: {
          if (a.kelas !== b.kelas) return a.kelas.localeCompare(b.kelas, 'id');
          const numA = Number.parseInt(a.noAbsen, 10);
          const numB = Number.parseInt(b.noAbsen, 10);
          if (!Number.isNaN(numA) && !Number.isNaN(numB) && numA !== numB) {
            return numA - numB;
          }
          return a.noAbsen.localeCompare(b.noAbsen, 'id');
        }
      }
    });
  }, [students, selectedClass, searchQuery, sortBy]);

  const kpiSummary = useMemo(() => {
    const count = filteredStudents.length;
    if (count === 0) {
      return {
        totalStudents: 0,
        avgQuiz: 0,
        avgRelics: '0.0',
        avgScenes: '0.0',
      };
    }
    const quizSum = filteredStudents.reduce((acc, s) => acc + s.quizScore, 0);
    const relicSum = filteredStudents.reduce((acc, s) => acc + s.collectedItemsCount, 0);
    const sceneSum = filteredStudents.reduce((acc, s) => acc + s.completedScenesCount, 0);
    return {
      totalStudents: count,
      avgQuiz: Math.round(quizSum / count),
      avgRelics: (relicSum / count).toFixed(1),
      avgScenes: (sceneSum / count).toFixed(1),
    };
  }, [filteredStudents]);

  const handleDownloadCsv = () => {
    audioEngine.playSfx('click');
    const headers = [
      'No',
      'No. Absen',
      'Nama Siswa',
      'Kelas',
      'Skor Kuis',
      'Total Poin',
      'Jumlah Pusaka (/15)',
      'Proses Adegan (/23)',
      'Pos Misi (/8)',
      'TP1 (%)',
      'TP2 (%)',
      'TP3 (%)',
      'TP4 (%)',
      'TP5 (%)',
      'TP6 (%)',
      'Rata-rata TP (%)',
      'Gelar Pahlawan',
      'Pembaruan Terakhir',
    ];

    const rows = filteredStudents.map((st, idx) => [
      idx + 1,
      st.noAbsen,
      st.nama,
      st.kelas,
      st.quizScore,
      st.totalPoints,
      st.collectedItemsCount,
      st.completedScenesCount,
      st.completedStagesCount,
      st.tpScores.TP1,
      st.tpScores.TP2,
      st.tpScores.TP3,
      st.tpScores.TP4,
      st.tpScores.TP5,
      st.tpScores.TP6,
      averageTp(st.tpScores),
      st.heroTitle || 'Petualang Singasari',
      new Date(st.updatedAt).toLocaleString('id-ID'),
    ]);

    const csvContent =
      '\uFEFF' +
      [headers, ...rows].map((row) => row.map((cell) => csvEscape(cell)).join(',')).join('\r\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const classTag = selectedClass === 'ALL' ? 'semua-kelas' : selectedClass.toLowerCase();
    const dateTag = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `rekap-nilai-singasari-${classTag}-${dateTag}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDownloadExcel = () => {
    audioEngine.playSfx('click');
    const headers = [
      'No',
      'No. Absen',
      'Nama Siswa',
      'Kelas',
      'Skor Kuis',
      'Total Poin',
      'Jumlah Pusaka (/15)',
      'Proses Adegan (/23)',
      'Pos Misi (/8)',
      'TP1 (%)',
      'TP2 (%)',
      'TP3 (%)',
      'TP4 (%)',
      'TP5 (%)',
      'TP6 (%)',
      'Rata-rata TP (%)',
      'Gelar Pahlawan',
      'Pembaruan Terakhir',
    ];

    const headerCells = headers
      .map(
        (h) =>
          `<th style="background-color:#4a2f1a;color:#fef3c7;font-weight:bold;padding:6px 10px;border:1px solid #5c3d24;">${htmlEscape(
            h
          )}</th>`
      )
      .join('');

    const bodyRows = filteredStudents
      .map((st, idx) => {
        const vals = [
          idx + 1,
          st.noAbsen,
          st.nama,
          st.kelas,
          st.quizScore,
          st.totalPoints,
          st.collectedItemsCount,
          st.completedScenesCount,
          st.completedStagesCount,
          st.tpScores.TP1,
          st.tpScores.TP2,
          st.tpScores.TP3,
          st.tpScores.TP4,
          st.tpScores.TP5,
          st.tpScores.TP6,
          averageTp(st.tpScores),
          st.heroTitle || 'Petualang Singasari',
          new Date(st.updatedAt).toLocaleString('id-ID'),
        ];
        return `<tr>${vals
          .map(
            (v) =>
              `<td style="padding:5px 8px;border:1px solid #d6be96;">${htmlEscape(v)}</td>`
          )
          .join('')}</tr>`;
      })
      .join('');

    const excelDoc = `<!DOCTYPE html>
<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:x="urn:schemas-microsoft-com:office:excel" lang="id">
<head><meta charset="UTF-8" /></head>
<body>
  <table>
    <thead><tr>${headerCells}</tr></thead>
    <tbody>${bodyRows}</tbody>
  </table>
</body>
</html>`;

    const blob = new Blob([excelDoc], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    const classTag = selectedClass === 'ALL' ? 'semua-kelas' : selectedClass.toLowerCase();
    const dateTag = new Date().toISOString().slice(0, 10);
    link.href = url;
    link.download = `rekap-nilai-singasari-${classTag}-${dateTag}.xls`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-screen w-full bg-[#e9dcc4] flex flex-col">
      {/* 3-Zone Header */}
      <header className="w-full bg-[#4a2f1a] text-amber-100 border-b-4 border-[#2b1d12] px-4 sm:px-8 py-3">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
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

          <div className="text-center min-w-0">
            <h1 className="font-display text-base sm:text-xl font-bold text-amber-200 truncate">
              Portal Rekap Nilai Guru
            </h1>
            <p className="hidden sm:block text-xs text-amber-100/80 truncate">
              Evaluasi Skor Kuis, Pusaka, Proses Adegan & TP1–TP6 Siswa
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {authToken ? (
              <button
                type="button"
                onClick={handleLockSession}
                className="px-3.5 py-2 rounded-xl bg-red-700 hover:bg-red-600 text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0"
              >
                <LogOut className="w-4 h-4" />
                <span>Kunci Sesi</span>
              </button>
            ) : (
              <span className="text-xs font-semibold text-amber-200/80 whitespace-nowrap flex items-center gap-1.5">
                <Lock className="w-3.5 h-3.5" />
                <span>Akses Terproteksi</span>
              </span>
            )}
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-6 flex flex-col">
        {/* AUTH GATE VIEW */}
        {!authToken && (
          <div className="flex-1 flex items-center justify-center py-6">
            <div className="w-full max-w-md rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden">
              <div className="px-6 py-5 bg-[#4a2f1a] text-amber-100 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-300/30 flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-5 h-5 text-amber-300" />
                </div>
                <div>
                  <h2 className="font-display text-xl font-bold">Gerbang Khusus Guru</h2>
                  <p className="text-xs text-amber-200/85 mt-0.5">
                    Rekap nilai terpisah dari papan ranking umum siswa
                  </p>
                </div>
              </div>

              <div className="p-6 space-y-4">
                {statusLoading ? (
                  <p className="text-sm text-[#5c3d24] text-center py-6">
                    Memeriksa konfigurasi akses guru...
                  </p>
                ) : statusError ? (
                  <div className="space-y-3">
                    <div className="p-3.5 rounded-xl bg-red-50 border border-red-300 text-xs text-red-900 flex items-start gap-2">
                      <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                      <span>{statusError}</span>
                    </div>
                    <button
                      type="button"
                      onClick={loadTeacherStatus}
                      className="w-full py-2.5 rounded-xl bg-[#3d2817] text-amber-100 text-sm font-bold cursor-pointer"
                    >
                      Coba Lagi
                    </button>
                  </div>
                ) : status?.requiresEnvOnVercel ? (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-[#432c19] space-y-2 leading-relaxed">
                    <p className="font-bold text-sm text-[#2b1d12]">
                      PIN Guru Belum Diatur di Vercel
                    </p>
                    <p>
                      Tambahkan variabel <strong>TEACHER_PIN</strong> (dan opsional{' '}
                      <strong>TEACHER_CLASS_CODE</strong>) di Environment Variables proyek Vercel Anda agar halaman ini bisa dibuka secara aman.
                    </p>
                  </div>
                ) : !status?.configured ? (
                  /* First-run teacher PIN setup */
                  <form onSubmit={handleSetupSubmit} className="space-y-4">
                    <div className="p-3.5 rounded-xl bg-[#efe1c6] border border-[#d6be96] text-xs text-[#432c19] leading-relaxed">
                      <strong>Pengaturan Awal:</strong> Belum ada PIN Guru tersimpan. Buat PIN Guru rahasia Anda sekarang agar hanya guru yang dapat membuka rekap nilai & ekspor Excel/CSV.
                    </div>

                    <div>
                      <label
                        htmlFor="setup-pin"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5c3d24] mb-1.5"
                      >
                        Buat PIN Guru (4–32 karakter)
                      </label>
                      <div className="relative">
                        <input
                          id="setup-pin"
                          type={showSecret ? 'text' : 'password'}
                          value={setupPin}
                          onChange={(e) => setSetupPin(e.target.value)}
                          placeholder="Contoh: 246810"
                          required
                          minLength={4}
                          maxLength={32}
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border-2 border-[#c8ab7b] text-sm text-[#2b1d12] focus:outline-none focus:border-[#4a2f1a]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSecret(!showSecret)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b4226] cursor-pointer"
                          aria-label={showSecret ? 'Sembunyikan PIN' : 'Tampilkan PIN'}
                        >
                          {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                    </div>

                    <div>
                      <label
                        htmlFor="setup-class-code"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5c3d24] mb-1.5"
                      >
                        Kode Kelas Opsional (untuk wali kelas)
                      </label>
                      <input
                        id="setup-class-code"
                        type="text"
                        value={setupClassCode}
                        onChange={(e) => setSetupClassCode(e.target.value)}
                        placeholder="Opsional, misal: SINGASARI5A"
                        maxLength={32}
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#c8ab7b] text-sm text-[#2b1d12] focus:outline-none focus:border-[#4a2f1a]"
                      />
                    </div>

                    {authError && (
                      <p className="text-xs text-red-800 bg-red-50 border border-red-300 rounded-lg px-3 py-2">
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="w-full py-3 rounded-xl bg-[#047857] hover:bg-[#059669] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <KeyRound className="w-4 h-4" />
                      <span>{authSubmitting ? 'Menyimpan...' : 'Simpan PIN & Buka Portal Guru'}</span>
                    </button>
                  </form>
                ) : (
                  /* Standard Login with PIN Guru or Kode Kelas */
                  <form onSubmit={handleLoginSubmit} className="space-y-4">
                    <div>
                      <label
                        htmlFor="teacher-credential"
                        className="block text-xs font-bold uppercase tracking-wider text-[#5c3d24] mb-1.5"
                      >
                        Masukkan PIN Guru atau Kode Kelas
                      </label>
                      <div className="relative">
                        <input
                          id="teacher-credential"
                          type={showSecret ? 'text' : 'password'}
                          value={credentialInput}
                          onChange={(e) => setCredentialInput(e.target.value)}
                          placeholder="Ketik PIN Guru atau Kode Kelas..."
                          required
                          autoFocus
                          className="w-full px-3.5 py-2.5 pr-10 rounded-xl bg-white border-2 border-[#c8ab7b] text-sm text-[#2b1d12] focus:outline-none focus:border-[#4a2f1a]"
                        />
                        <button
                          type="button"
                          onClick={() => setShowSecret(!showSecret)}
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6b4226] cursor-pointer"
                          aria-label={showSecret ? 'Sembunyikan sandi' : 'Tampilkan sandi'}
                        >
                          {showSecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                        </button>
                      </div>
                      <p className="text-[11px] text-[#6b4226] mt-1.5">
                        Akses diverifikasi langsung di server menggunakan token sesi terenkripsi.
                      </p>
                    </div>

                    {authError && (
                      <p className="text-xs text-red-800 bg-red-50 border border-red-300 rounded-lg px-3 py-2">
                        {authError}
                      </p>
                    )}

                    <button
                      type="submit"
                      disabled={authSubmitting}
                      className="w-full py-3 rounded-xl bg-[#3d2817] hover:bg-[#5c3d24] disabled:opacity-60 text-amber-100 font-bold text-sm flex items-center justify-center gap-2 cursor-pointer transition-colors"
                    >
                      <Lock className="w-4 h-4" />
                      <span>{authSubmitting ? 'Memverifikasi...' : 'Buka Rekap Nilai Siswa'}</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>
        )}

        {/* UNLOCKED TEACHER DASHBOARD */}
        {authToken && (
          <div className="space-y-5">
            {/* 4 KPI Metric Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
              <div className="rounded-xl bg-[#f7ecda] border-2 border-[#b9935a] p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6b4226]">
                  <span>Siswa Terdata</span>
                  <Users className="w-4 h-4 text-[#854d0e]" />
                </div>
                <p className="font-mono-num text-2xl font-bold text-[#2b1d12] mt-1.5">
                  {kpiSummary.totalStudents}
                </p>
                <p className="text-[11px] text-[#7c522c] mt-0.5">
                  Sumber: {storageMode === 'supabase' ? 'Supabase Cloud' : 'Penyimpanan Lokal'}
                  {authVia ? ` · Mode ${authVia === 'class_code' ? 'Kode Kelas' : 'PIN Guru'}` : ''}
                </p>
              </div>

              <div className="rounded-xl bg-[#f7ecda] border-2 border-[#b9935a] p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6b4226]">
                  <span>Rata-rata Skor Kuis</span>
                  <Target className="w-4 h-4 text-emerald-700" />
                </div>
                <p className="font-mono-num text-2xl font-bold text-emerald-800 mt-1.5">
                  {kpiSummary.avgQuiz}
                </p>
                <p className="text-[11px] text-[#7c522c] mt-0.5">Dari Pos Kuis 1, 3, 6, &amp; 8</p>
              </div>

              <div className="rounded-xl bg-[#f7ecda] border-2 border-[#b9935a] p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6b4226]">
                  <span>Rata-rata Pusaka</span>
                  <ClipboardList className="w-4 h-4 text-amber-700" />
                </div>
                <p className="font-mono-num text-2xl font-bold text-[#2b1d12] mt-1.5">
                  {kpiSummary.avgRelics}
                  <span className="text-sm font-semibold text-[#6b4226]">/15</span>
                </p>
                <p className="text-[11px] text-[#7c522c] mt-0.5">Koleksi item sejarah</p>
              </div>

              <div className="rounded-xl bg-[#f7ecda] border-2 border-[#b9935a] p-4 shadow-sm">
                <div className="flex items-center justify-between text-xs font-semibold text-[#6b4226]">
                  <span>Rata-rata Adegan</span>
                  <BookOpen className="w-4 h-4 text-sky-700" />
                </div>
                <p className="font-mono-num text-2xl font-bold text-[#2b1d12] mt-1.5">
                  {kpiSummary.avgScenes}
                  <span className="text-sm font-semibold text-[#6b4226]">/23</span>
                </p>
                <p className="text-[11px] text-[#7c522c] mt-0.5">Progres baca cerita sejarah</p>
              </div>
            </div>

            {/* Filter & Export Controls */}
            <div className="rounded-2xl border-2 border-[#b9935a] bg-[#f7ecda] p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2.5 flex-1">
                <div className="relative flex-1 min-w-[200px] max-w-xs">
                  <Search className="w-4 h-4 text-[#7c522c] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Cari nama atau no. absen..."
                    className="w-full pl-9 pr-3 py-2 rounded-lg bg-white border border-[#c8ab7b] text-sm text-[#2b1d12] focus:outline-none focus:border-[#4a2f1a]"
                  />
                </div>

                <select
                  aria-label="Filter Kelas"
                  value={selectedClass}
                  onChange={(e) => setSelectedClass(e.target.value)}
                  className="px-3 py-2 rounded-lg bg-white border border-[#c8ab7b] text-sm font-semibold text-[#2b1d12] cursor-pointer"
                >
                  <option value="ALL">Semua Kelas</option>
                  {availableClasses.map((cls) => (
                    <option key={cls} value={cls}>
                      Kelas {cls}
                    </option>
                  ))}
                </select>

                <select
                  aria-label="Urutkan Siswa"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="px-3 py-2 rounded-lg bg-white border border-[#c8ab7b] text-sm font-semibold text-[#2b1d12] cursor-pointer"
                >
                  <option value="absen">Urut: Kelas &amp; Absen</option>
                  <option value="nama">Urut: Nama (A–Z)</option>
                  <option value="quiz">Urut: Skor Kuis Tertinggi</option>
                  <option value="points">Urut: Total Poin Tertinggi</option>
                  <option value="scenes">Urut: Proses Adegan</option>
                </select>

                <button
                  type="button"
                  onClick={() => authToken && fetchStudents(authToken)}
                  disabled={studentsLoading}
                  className="px-3 py-2 rounded-lg bg-[#efe1c6] hover:bg-[#e5d2ad] border border-[#c8ab7b] text-[#3d2817] text-sm font-semibold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <RefreshCw className={`w-4 h-4 ${studentsLoading ? 'animate-spin' : ''}`} />
                  <span>Muat Ulang</span>
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={handleDownloadCsv}
                  disabled={filteredStudents.length === 0}
                  className="px-3.5 py-2 rounded-lg bg-[#047857] hover:bg-[#059669] disabled:opacity-50 text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <Download className="w-4 h-4" />
                  <span>Ekspor CSV (.csv)</span>
                </button>
                <button
                  type="button"
                  onClick={handleDownloadExcel}
                  disabled={filteredStudents.length === 0}
                  className="px-3.5 py-2 rounded-lg bg-[#1d4ed8] hover:bg-[#2563eb] disabled:opacity-50 text-white text-sm font-bold flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
                >
                  <FileSpreadsheet className="w-4 h-4" />
                  <span>Ekspor Excel (.xls)</span>
                </button>
              </div>
            </div>

            {studentsError && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-300 text-sm text-red-900 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{studentsError}</span>
              </div>
            )}

            {/* Main Data Table */}
            <div className="rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-xl overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse text-sm">
                  <thead>
                    <tr className="bg-[#4a2f1a] text-amber-100 text-xs uppercase tracking-wider">
                      <th className="py-3.5 px-4 font-bold whitespace-nowrap">Absen</th>
                      <th className="py-3.5 px-4 font-bold">Nama Siswa</th>
                      <th className="py-3.5 px-4 font-bold whitespace-nowrap">Kelas</th>
                      <th className="py-3.5 px-4 font-bold text-right whitespace-nowrap">Skor Kuis</th>
                      <th className="py-3.5 px-4 font-bold text-right whitespace-nowrap">Total Poin</th>
                      <th className="py-3.5 px-4 font-bold text-center whitespace-nowrap">Jumlah Pusaka</th>
                      <th className="py-3.5 px-4 font-bold text-center whitespace-nowrap">Proses Adegan</th>
                      <th className="py-3.5 px-4 font-bold text-center whitespace-nowrap">Rata TP1–TP6</th>
                      <th className="py-3.5 px-4 font-bold text-center whitespace-nowrap">Rapor TP</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#d6be96]">
                    {studentsLoading && filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-[#5c3d24]">
                          Memuat rekap nilai siswa...
                        </td>
                      </tr>
                    ) : filteredStudents.length === 0 ? (
                      <tr>
                        <td colSpan={9} className="py-12 text-center text-[#5c3d24]">
                          Belum ada data siswa yang sesuai dengan filter saat ini.
                        </td>
                      </tr>
                    ) : (
                      filteredStudents.map((st) => {
                        const tpAvg = averageTp(st.tpScores);
                        return (
                          <tr
                            key={st.id}
                            className="bg-white hover:bg-[#faf2e3] transition-colors text-[#2b1d12]"
                          >
                            <td className="py-3 px-4 font-mono-num font-bold whitespace-nowrap">
                              {st.noAbsen}
                            </td>
                            <td className="py-3 px-4">
                              <p className="font-semibold text-[#2b1d12]">{st.nama}</p>
                              <p className="text-[11px] text-[#7c522c]">
                                {st.heroTitle || 'Petualang Singasari'}
                              </p>
                            </td>
                            <td className="py-3 px-4 font-semibold whitespace-nowrap">{st.kelas}</td>
                            <td className="py-3 px-4 text-right font-mono-num font-bold text-emerald-800 whitespace-nowrap">
                              {st.quizScore}
                            </td>
                            <td className="py-3 px-4 text-right font-mono-num font-semibold whitespace-nowrap">
                              {st.totalPoints}
                            </td>
                            <td className="py-3 px-4 text-center font-mono-num whitespace-nowrap">
                              {st.collectedItemsCount}/15
                            </td>
                            <td className="py-3 px-4 text-center font-mono-num whitespace-nowrap">
                              {st.completedScenesCount}/23
                            </td>
                            <td className="py-3 px-4 text-center font-mono-num font-bold whitespace-nowrap">
                              <span
                                className={
                                  tpAvg >= 70
                                    ? 'text-emerald-800'
                                    : tpAvg > 0
                                      ? 'text-amber-700'
                                      : 'text-[#7c522c]'
                                }
                              >
                                {tpAvg}%
                              </span>
                            </td>
                            <td className="py-3 px-4 text-center whitespace-nowrap">
                              <button
                                type="button"
                                onClick={() => {
                                  audioEngine.playSfx('click');
                                  setInspectedStudent(st);
                                }}
                                className="px-3 py-1.5 rounded-lg bg-[#efe1c6] hover:bg-[#e5d2ad] border border-[#c8ab7b] text-[#3d2817] text-xs font-bold cursor-pointer whitespace-nowrap"
                              >
                                Lihat TP1–TP6
                              </button>
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>

      <LearningReportModal
        open={Boolean(inspectedStudent)}
        onClose={() => setInspectedStudent(null)}
        studentRecord={inspectedStudent}
      />
    </div>
  );
};
