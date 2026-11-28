import React, { useEffect, useState } from 'react';
import { RotateCcw, Volume2, VolumeX, X } from 'lucide-react';
import { AudioSettings, VoiceProfile } from '../types/game';
import { audioEngine } from '../utils/audio';

const VOICE_PROFILE_STORAGE_KEY = 'rise_of_nusantara_voice_profile_v1';

const VOICE_PRESETS: Array<{ id: VoiceProfile['voiceName']; label: string }> = [
  { id: 'Zephyr', label: 'Zephyr · Lembut & Hangat' },
  { id: 'Kore', label: 'Kore · Jernih & Tenang' },
  { id: 'Puck', label: 'Puck · Ceria & Ringan' },
  { id: 'Charon', label: 'Charon · Berat & Teduh' },
  { id: 'Fenrir', label: 'Fenrir · Tegas & Berwibawa' },
];

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: AudioSettings;
  onChange: (next: AudioSettings) => void;
  onResetProgress: () => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  open,
  onClose,
  settings,
  onChange,
  onResetProgress,
}) => {
  const [voiceProfile, setVoiceProfile] = useState<VoiceProfile>(() => audioEngine.getVoiceProfile());
  const [statusNote, setStatusNote] = useState<string | null>(null);

  useEffect(() => {
    if (!open) return;
    setVoiceProfile(audioEngine.getVoiceProfile());
    setStatusNote(null);
  }, [open]);

  if (!open) return null;

  const persistProfile = (next: VoiceProfile) => {
    setVoiceProfile(next);
    audioEngine.setVoiceProfile(next);
    try {
      localStorage.setItem(VOICE_PROFILE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage write issues
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4">
      <div className="w-full max-w-lg rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        <div className="flex items-center justify-between px-6 py-4 bg-[#4a2f1a] text-amber-100 shrink-0">
          <h2 className="font-display text-xl font-bold">Pengaturan Media & Suara</h2>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 transition-colors cursor-pointer"
            aria-label="Tutup pengaturan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto wood-scroll">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#2b1d12]">Musik Latar Gamelan</p>
              <p className="text-xs text-[#6b4226]">Alunan pentatonik Nusantara pengiring belajar</p>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...settings, bgmEnabled: !settings.bgmEnabled })}
              className={`px-4 py-2 rounded-lg font-semibold text-sm flex items-center gap-2 cursor-pointer transition-colors shrink-0 ${
                settings.bgmEnabled ? 'bg-emerald-700 text-white' : 'bg-[#e3d2b4] text-[#432c19]'
              }`}
            >
              {settings.bgmEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
              <span>{settings.bgmEnabled ? 'Aktif' : 'Nonaktif'}</span>
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#2b1d12]">Efek Suara (Sound Effect)</p>
              <p className="text-xs text-[#6b4226]">Suara tempa besi, pedang, tombol, dan skor</p>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...settings, sfxEnabled: !settings.sfxEnabled })}
              className={`px-4 py-2 rounded-lg font-semibold text-sm cursor-pointer transition-colors shrink-0 ${
                settings.sfxEnabled ? 'bg-emerald-700 text-white' : 'bg-[#e3d2b4] text-[#432c19]'
              }`}
            >
              {settings.sfxEnabled ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>

          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="font-semibold text-[#2b1d12]">Narasi Suara Otomatis</p>
              <p className="text-xs text-[#6b4226]">Membacakan teks cerita sejarah saat berpindah adegan</p>
            </div>
            <button
              type="button"
              onClick={() => onChange({ ...settings, narrationEnabled: !settings.narrationEnabled })}
              className={`px-4 py-2 rounded-lg font-semibold text-sm cursor-pointer transition-colors shrink-0 ${
                settings.narrationEnabled ? 'bg-emerald-700 text-white' : 'bg-[#e3d2b4] text-[#432c19]'
              }`}
            >
              {settings.narrationEnabled ? 'Aktif' : 'Nonaktif'}
            </button>
          </div>

          {/* Sumber & Karakter Suara Narator */}
          <div className="rounded-xl border-2 border-[#c8ab7b] bg-[#efe1c6] p-4 space-y-3">
            <div className="flex items-center gap-2 text-[#2b1d12]">
              <Volume2 className="w-4 h-4 text-amber-800" />
              <p className="font-display font-bold text-sm">Suara Narator Cerita & Ensiklopedia</p>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => onChange({ ...settings, narrationSource: 'ai' })}
                className={`px-3 py-2 rounded-lg text-xs font-bold border-2 cursor-pointer transition-colors ${
                  settings.narrationSource !== 'browser'
                    ? 'bg-amber-600 text-white border-[#3d2817]'
                    : 'bg-[#f9f1e2] text-[#3d2817] border-[#d3bc96] hover:bg-amber-100'
                }`}
              >
                Suara Narator AI
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...settings, narrationSource: 'browser' })}
                className={`px-3 py-2 rounded-lg text-xs font-bold border-2 cursor-pointer transition-colors ${
                  settings.narrationSource === 'browser'
                    ? 'bg-amber-600 text-white border-[#3d2817]'
                    : 'bg-[#f9f1e2] text-[#3d2817] border-[#d3bc96] hover:bg-amber-100'
                }`}
              >
                Suara Bawaan Browser
              </button>
            </div>

            {settings.narrationSource !== 'browser' && (
              <div className="space-y-1.5">
                <label htmlFor="voice-preset-select" className="block text-xs font-semibold text-[#5c3d24]">
                  Pilihan Karakter Suara Narator:
                </label>
                <select
                  id="voice-preset-select"
                  value={voiceProfile.voiceName}
                  onChange={(e) => {
                    const chosen = e.target.value as VoiceProfile['voiceName'];
                    persistProfile({ ...voiceProfile, voiceName: chosen });
                    setStatusNote(`Karakter suara narator diatur ke ${chosen}.`);
                  }}
                  className="w-full px-3 py-2 rounded-lg border-2 border-[#b9935a] bg-[#f9f1e2] text-xs font-semibold text-[#2b1d12] cursor-pointer"
                >
                  {VOICE_PRESETS.map((preset) => (
                    <option key={preset.id} value={preset.id}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </div>
            )}

            {statusNote && (
              <p className="text-xs font-semibold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-lg px-3 py-2">
                {statusNote}
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="volume-slider" className="text-sm font-semibold text-[#2b1d12]">
                Volume Audio
              </label>
              <span className="font-mono-num text-xs font-bold text-[#6b4226]">
                {Math.round(settings.volume * 100)}%
              </span>
            </div>
            <input
              id="volume-slider"
              type="range"
              min={0.1}
              max={1}
              step={0.05}
              value={settings.volume}
              onChange={(e) => onChange({ ...settings, volume: parseFloat(e.target.value) })}
              className="w-full accent-amber-700 cursor-pointer"
            />
          </div>

          <div className="pt-4 border-t border-[#d8c3a0] flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={onResetProgress}
              className="px-3.5 py-2 rounded-lg border border-red-300 bg-red-50 text-red-800 hover:bg-red-100 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Ulangi Progres Belajar</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-lg bg-[#3d2817] text-amber-100 hover:bg-[#5c3d24] text-sm font-semibold cursor-pointer"
            >
              Selesai
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
