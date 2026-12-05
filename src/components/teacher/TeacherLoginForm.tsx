import React, { useState } from 'react';
import { KeyRound, LockKeyhole } from 'lucide-react';

interface TeacherLoginFormProps {
  onSubmit: (pin: string) => Promise<void>;
  notice: string | null;
}

export const TeacherLoginForm: React.FC<TeacherLoginFormProps> = ({ onSubmit, notice }) => {
  const [pin, setPin] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmedPin = pin.trim();
    if (!trimmedPin || submitting) return;

    setSubmitting(true);
    setError(null);
    try {
      await onSubmit(trimmedPin);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal masuk ke portal guru.');
      setPin('');
    } finally {
      setSubmitting(false);
    }
  };

  const message = error ?? notice;

  return (
    <section
      aria-labelledby="teacher-login-title"
      className="w-full max-w-md rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl p-6 sm:p-8"
    >
      <div className="flex flex-col items-center text-center gap-3">
        <span className="w-14 h-14 rounded-2xl bg-[#4a2f1a] text-amber-200 flex items-center justify-center shadow">
          <LockKeyhole className="w-7 h-7" aria-hidden="true" />
        </span>
        <h2 id="teacher-login-title" className="font-display text-2xl font-bold text-[#2b1d12]">
          Masuk Portal Guru
        </h2>
        <p className="text-sm text-[#5c3d24]">
          Masukkan PIN guru untuk melihat rekap nilai seluruh siswa.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div className="space-y-1.5">
          <label htmlFor="teacher-pin" className="text-xs font-bold text-[#5c3d24] flex items-center gap-1.5">
            <KeyRound className="w-4 h-4" aria-hidden="true" />
            <span>PIN Guru</span>
          </label>
          <input
            id="teacher-pin"
            name="teacher-pin"
            type="password"
            inputMode="numeric"
            autoComplete="current-password"
            value={pin}
            onChange={(e) => setPin(e.target.value)}
            placeholder="Masukkan PIN"
            required
            aria-invalid={error ? true : undefined}
            className="w-full px-4 py-3 rounded-xl border-2 border-[#c8ab7b] bg-white text-base font-semibold text-[#2b1d12] placeholder:text-[#9a7b56] focus:outline-none focus:border-amber-700"
          />
        </div>

        {message && (
          <p
            role="alert"
            className="p-3 rounded-xl bg-amber-100 border-2 border-amber-400 text-sm font-semibold text-amber-950"
          >
            {message}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting || !pin.trim()}
          className="w-full px-4 py-3 rounded-xl bg-amber-500 hover:bg-amber-400 disabled:opacity-60 text-[#2b1d12] font-display font-bold cursor-pointer"
        >
          {submitting ? 'Memeriksa PIN...' : 'Masuk'}
        </button>
      </form>
    </section>
  );
};
