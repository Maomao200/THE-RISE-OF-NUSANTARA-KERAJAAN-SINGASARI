import React, { useEffect, useState } from 'react';
import { GraduationCap, Hash, User, X } from 'lucide-react';
import { PlayerProfile } from '../types/game';
import { audioEngine } from '../utils/audio';

interface PlayerRegistrationModalProps {
  open: boolean;
  initialProfile: PlayerProfile | null;
  allowCancel: boolean;
  onCancel?: () => void;
  onSubmit: (data: { nama: string; noAbsen: string; kelas: string }) => void;
  onOpenTeacherPortal?: () => void;
}

const SUGGESTED_CLASSES = ['4A', '4B', '4C', '5A', '5B', '6A'];

export const PlayerRegistrationModal: React.FC<PlayerRegistrationModalProps> = ({
  open,
  initialProfile,
  allowCancel,
  onCancel,
  onSubmit,
  onOpenTeacherPortal,
}) => {
  const [nama, setNama] = useState('');
  const [noAbsen, setNoAbsen] = useState('');
  const [kelas, setKelas] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    if (!open) return;
    setNama(initialProfile?.nama ?? '');
    setNoAbsen(initialProfile?.noAbsen ?? '');
    setKelas(initialProfile?.kelas ?? '');
    setError('');
  }, [open, initialProfile]);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanNama = nama.trim();
    const cleanAbsen = noAbsen.trim();
    const cleanKelas = kelas.trim().toUpperCase();

    if (cleanNama.length < 2) {
      audioEngine.playSfx('wrong');
      setError('Nama lengkap wajib diisi minimal 2 huruf.');
      return;
    }

    const absenNum = Number(cleanAbsen);
    if (!cleanAbsen || !Number.isInteger(absenNum) || absenNum < 1 || absenNum > 99) {
      audioEngine.playSfx('wrong');
      setError('Nomor absen wajib diisi angka yang valid (1 - 99).');
      return;
    }

    if (cleanKelas.length < 1) {
      audioEngine.playSfx('wrong');
      setError('Kelas wajib diisi (contoh: 4A atau IV-B).');
      return;
    }

    audioEngine.playSfx('collect');
    onSubmit({
      nama: cleanNama,
      noAbsen: String(absenNum),
      kelas: cleanKelas,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1c1008]/75 backdrop-blur-xs p-4">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="player-reg-title"
        className="w-full max-w-md rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden"
      >
        <div className="px-6 py-4 bg-[#4a2f1a] text-amber-100 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Identitas Siswa Wajib
            </p>
            <h2 id="player-reg-title" className="font-display text-xl font-bold text-white">
              {allowCancel ? 'Ganti Data Pemain' : 'Selamat Datang, Petualang!'}
            </h2>
          </div>
          {allowCancel && onCancel && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                onCancel();
              }}
              className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
              aria-label="Tutup form identitas"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <p className="text-xs sm:text-sm text-[#432c19] leading-relaxed">
            Masukkan <strong>Nama Lengkap</strong>, <strong>Nomor Absen</strong>, dan{' '}
            <strong>Kelas</strong> sebelum bermain agar skor dan progres belajarmu tercatat di{' '}
            <strong>Papan Ranking</strong>.
          </p>

          <div className="space-y-1.5">
            <label htmlFor="input-player-nama" className="flex items-center gap-1.5 text-xs font-bold text-[#3d2817]">
              <User className="w-3.5 h-3.5 text-amber-700" />
              <span>Nama Lengkap</span>
            </label>
            <input
              id="input-player-nama"
              type="text"
              required
              maxLength={60}
              value={nama}
              onChange={(e) => {
                setNama(e.target.value);
                setError('');
              }}
              placeholder="Contoh: Budi Santoso"
              autoFocus
              className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#b9935a] bg-white text-sm font-semibold text-[#2b1d12] placeholder:text-[#9a7b56] focus:outline-none focus:border-amber-700"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="space-y-1.5">
              <label htmlFor="input-player-absen" className="flex items-center gap-1.5 text-xs font-bold text-[#3d2817]">
                <Hash className="w-3.5 h-3.5 text-amber-700" />
                <span>Nomor Absen</span>
              </label>
              <input
                id="input-player-absen"
                type="number"
                inputMode="numeric"
                min={1}
                max={99}
                required
                value={noAbsen}
                onChange={(e) => {
                  setNoAbsen(e.target.value);
                  setError('');
                }}
                placeholder="1 - 99"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#b9935a] bg-white text-sm font-mono-num font-semibold text-[#2b1d12] placeholder:text-[#9a7b56] focus:outline-none focus:border-amber-700"
              />
            </div>

            <div className="space-y-1.5">
              <label htmlFor="input-player-kelas" className="flex items-center gap-1.5 text-xs font-bold text-[#3d2817]">
                <GraduationCap className="w-3.5 h-3.5 text-amber-700" />
                <span>Kelas</span>
              </label>
              <input
                id="input-player-kelas"
                type="text"
                required
                maxLength={20}
                value={kelas}
                onChange={(e) => {
                  setKelas(e.target.value);
                  setError('');
                }}
                placeholder="Contoh: 4A"
                className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#b9935a] bg-white text-sm font-semibold uppercase text-[#2b1d12] placeholder:normal-case placeholder:text-[#9a7b56] focus:outline-none focus:border-amber-700"
              />
            </div>
          </div>

          {/* Quick class pills */}
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-[11px] font-semibold text-[#6b4226] mr-1">Pilih cepat kelas:</span>
            {SUGGESTED_CLASSES.map((cls) => (
              <button
                key={cls}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setKelas(cls);
                  setError('');
                }}
                className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-colors cursor-pointer ${
                  kelas.trim().toUpperCase() === cls
                    ? 'bg-amber-600 text-white border-[#3d2817]'
                    : 'bg-[#efe1c6] text-[#432c19] border-[#c8ab7b] hover:bg-amber-200'
                }`}
              >
                {cls}
              </button>
            ))}
          </div>

          {error && (
            <p className="text-xs font-semibold text-red-800 bg-red-100 border border-red-300 rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}

          {allowCancel && (
            <p className="text-[11px] text-[#6b4226]">
              Mengganti ke pemain baru akan memulai progres permainan baru untuk siswa tersebut tanpa menghapus skor pemain sebelumnya di papan ranking.
            </p>
          )}

          <div className="pt-2 flex items-center justify-end gap-2.5">
            {allowCancel && onCancel && (
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onCancel();
                }}
                className="px-4 py-2.5 rounded-xl bg-[#d6c29f] hover:bg-[#c8af84] text-[#2b1d12] font-semibold text-sm cursor-pointer"
              >
                Batal
              </button>
            )}
            <button
              type="submit"
              className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#b45309] to-[#d97706] hover:brightness-105 text-white font-display font-bold text-base shadow-md cursor-pointer"
            >
              {allowCancel ? 'Simpan & Gunakan Pemain' : 'Simpan & Mulai Belajar'}
            </button>
          </div>

          {onOpenTeacherPortal && (
            <div className="pt-2 border-t border-[#d6c29f] flex items-center justify-between gap-2 text-xs">
              <span className="text-[#6b4226]">Anda seorang guru?</span>
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onOpenTeacherPortal();
                }}
                className="font-bold text-[#4a2f1a] hover:text-[#b45309] underline cursor-pointer whitespace-nowrap"
              >
                Masuk Portal Guru (PIN)
              </button>
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
