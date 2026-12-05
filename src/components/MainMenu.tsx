import React from 'react';
import { Award, BookOpen, Compass, Crown, Gamepad2, HelpCircle, Settings, ShieldCheck, Trophy, UserCheck, Volume2 } from 'lucide-react';
import { AppView, PlayerProfile, PlayerProgress } from '../types/game';
import { GameItemIcon } from './svg/GameItemIcon';
import { GAME_ITEMS } from '../data/singasariData';
import { HERO_BADGES, evaluateUnlockedBadges, getActiveHeroTitle } from '../data/badgesData';

interface MainMenuProps {
  onNavigate: (view: AppView) => void;
  onOpenSettings: () => void;
  onOpenGuide: () => void;
  onOpenBadges: () => void;
  onSwitchPlayer: () => void;
  playerProfile: PlayerProfile | null;
  progress: PlayerProgress;
  bgmEnabled: boolean;
  onToggleBgm: () => void;
}

export const MainMenu: React.FC<MainMenuProps> = ({
  onNavigate,
  onOpenSettings,
  onOpenGuide,
  onOpenBadges,
  onSwitchPlayer,
  playerProfile,
  progress,
  bgmEnabled,
  onToggleBgm,
}) => {
  const collectedCount = Object.keys(progress.inventory).length;
  const unlockedBadges = evaluateUnlockedBadges(progress);
  const activeHeroTitle = getActiveHeroTitle(progress);

  return (
    <div className="min-h-screen w-full bg-gradient-to-b from-[#bae6fd] via-[#e0f2fe] to-[#d9f99d] flex flex-col">
      {/* Clean 3-Zone Top Bar */}
      <header className="w-full max-w-6xl mx-auto px-6 py-4 flex items-center justify-between gap-6">
        <span className="font-display text-sm sm:text-base lg:text-lg font-bold text-[#3d2817] whitespace-nowrap shrink-0">
          The Rise of Nusantara : Kerajaan Singasari
        </span>
        <nav className="hidden md:flex items-center gap-5 text-sm font-semibold text-[#5c3d24]">
          <button
            type="button"
            onClick={() => onNavigate('STORY')}
            className="hover:text-[#b45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sejarah
          </button>
          <button
            type="button"
            onClick={() => onNavigate('ENCYCLOPEDIA')}
            className="hover:text-[#b45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Ensiklopedia
          </button>
          <button
            type="button"
            onClick={() => onNavigate('GAME')}
            className="hover:text-[#b45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Permainan
          </button>
          <button
            type="button"
            onClick={() => onNavigate('LEADERBOARD')}
            className="hover:text-[#b45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Papan Ranking
          </button>
          <button
            type="button"
            onClick={() => onNavigate('TEACHER')}
            className="hover:text-[#b45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Portal Guru
          </button>
          <button
            type="button"
            onClick={onOpenGuide}
            className="hover:text-[#b45309] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Panduan
          </button>
        </nav>
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenSettings}
            className="px-4 py-2 rounded-xl bg-[#3d2817] text-amber-100 text-sm font-semibold hover:bg-[#5c3d24] transition-colors flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
            <span>Pengaturan</span>
          </button>
        </div>
      </header>

      {/* Main Hero Canvas inspired by Gambar 3.1.7 / 3.4.1 Halaman Utama */}
      <main className="flex-1 w-full max-w-6xl mx-auto px-4 sm:px-6 pb-10 flex flex-col justify-center">
        <div className="relative rounded-3xl border-[6px] border-[#5c3d24] bg-gradient-to-b from-[#7dd3fc] via-[#bae6fd] to-[#a7f3d0] shadow-2xl overflow-hidden p-6 sm:p-10">
          {/* Decorative Sun & Clouds */}
          <div className="absolute top-6 left-10 w-16 h-16 rounded-full bg-amber-300 shadow-[0_0_40px_rgba(251,191,36,0.85)] pointer-events-none" />
          <div className="absolute top-10 left-36 w-28 h-8 rounded-full bg-white/80 pointer-events-none" />
          <div className="absolute top-16 right-1/3 w-36 h-9 rounded-full bg-white/75 pointer-events-none" />

          {/* Main 2-Column Split matching Gambar 3.4.1 */}
          <div className="relative z-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Side: Uploaded Official Crest Logo + Intro */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center text-center">
              <div className="relative w-full max-w-[380px] sm:max-w-[440px] rounded-3xl bg-white border-4 border-[#5c3d24] shadow-2xl p-3 sm:p-4 mb-5 animate-float-slow">
                <img
                  src="/assets/logo-the-rise-of-nusantara.jpg"
                  alt="Logo The Rise of Nusantara : Kerajaan Singasari"
                  className="w-full h-auto object-contain rounded-2xl"
                />
              </div>

              <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#2b1d12] leading-tight text-balance">
                The Rise of Nusantara : Kerajaan Singasari
              </h1>
              <p className="mt-2.5 text-[#432c19] text-sm sm:text-base max-w-md font-medium leading-relaxed">
                Jelajahi 23 adegan kisah Dinasti Rajasa, pelajari ensiklopedia candi & tokoh, dan kumpulkan seluruh 15 item pusaka di peta petualangan!
              </p>

              {/* Progress summary as clean unboxed text */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-3 text-xs sm:text-sm font-semibold text-[#5c3d24]">
                <span className="font-mono-num">{progress.completedScenes.length}/23 Adegan Cerita</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{progress.completedStages.length}/8 Pos Petualangan</span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">{collectedCount}/{GAME_ITEMS.length} Item Terkumpul</span>
              </div>
            </div>

            {/* Right Side: Lontar Parchment Scroll Menu matching Gambar 3.4.1 */}
            <div className="lg:col-span-6 flex justify-center">
              <div className="w-full max-w-md bg-[#f5e7c9] border-4 border-[#6b4226] rounded-2xl shadow-2xl p-6 sm:p-7 relative">
                {/* Scroll top & bottom wooden rollers */}
                <div className="h-3.5 -mt-8 mb-5 mx-2 rounded-full bg-[#6b4226] border-2 border-[#3d2817] shadow" />

                <div className="text-center mb-4">
                  <p className="text-xs font-bold uppercase tracking-widest text-[#854d0e]">
                    Media Pembelajaran Interaktif
                  </p>
                  <h2 className="font-display text-2xl font-bold text-[#2b1d12] mt-1">
                    Pilih Mode Jelajah
                  </h2>
                </div>

                {/* Active Player Strip */}
                {playerProfile && (
                  <div className="mb-4 pb-3 border-b border-[#d6c29f] space-y-1.5 text-xs text-[#432c19]">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2 min-w-0">
                        <UserCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                        <span className="font-semibold truncate">
                          {playerProfile.nama} · Absen {playerProfile.noAbsen} · Kelas {playerProfile.kelas}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={onSwitchPlayer}
                        className="px-2.5 py-1 rounded-lg bg-[#e6d3b1] hover:bg-[#dac399] text-[#2b1d12] font-bold whitespace-nowrap shrink-0 cursor-pointer"
                      >
                        Ganti Pemain
                      </button>
                    </div>
                    <p className="flex items-center gap-1.5 font-bold text-amber-800">
                      <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                      <span className="truncate">Gelar: {activeHeroTitle}</span>
                    </p>
                  </div>
                )}

                <div className="space-y-2.5">
                  <button
                    type="button"
                    onClick={() => onNavigate('STORY')}
                    className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#b45309] to-[#d97706] text-white font-display text-lg font-semibold shadow-md hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <BookOpen className="w-5 h-5" />
                      <span>Sejarah (23 Adegan)</span>
                    </span>
                    <span className="text-xs font-sans bg-black/20 px-2.5 py-1 rounded-md">Mulai Cerita</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('ENCYCLOPEDIA')}
                    className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#047857] to-[#059669] text-white font-display text-lg font-semibold shadow-md hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <Compass className="w-5 h-5" />
                      <span>Ensiklopedia</span>
                    </span>
                    <span className="text-xs font-sans bg-black/20 px-2.5 py-1 rounded-md">Tokoh & Candi</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('GAME')}
                    className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#1d4ed8] to-[#2563eb] text-white font-display text-lg font-semibold shadow-md hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <Gamepad2 className="w-5 h-5" />
                      <span>Permainan & Mini-Game</span>
                    </span>
                    <span className="text-xs font-sans bg-black/20 px-2.5 py-1 rounded-md">8 Pos & Puzzle</span>
                  </button>

                  <button
                    type="button"
                    onClick={onOpenBadges}
                    className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#6d28d9] to-[#7c3aed] text-white font-display text-lg font-semibold shadow-md hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <Award className="w-5 h-5 text-amber-300" />
                      <span>Lencana Pahlawan</span>
                    </span>
                    <span className="text-xs font-sans bg-black/20 px-2.5 py-1 rounded-md font-mono-num">
                      {unlockedBadges.length}/{HERO_BADGES.length} Lencana
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => onNavigate('LEADERBOARD')}
                    className="w-full py-3 px-5 rounded-xl bg-gradient-to-r from-[#9f1239] to-[#be123c] text-white font-display text-lg font-semibold shadow-md hover:brightness-105 active:scale-[0.99] transition-all flex items-center justify-between cursor-pointer"
                  >
                    <span className="flex items-center gap-3">
                      <Trophy className="w-5 h-5" />
                      <span>Leaderboard · Papan Ranking</span>
                    </span>
                    <span className="text-xs font-sans bg-black/20 px-2.5 py-1 rounded-md font-mono-num">
                      {progress.totalPoints} Poin
                    </span>
                  </button>
                </div>

                {/* Quick Utility Row */}
                <div className="mt-4 pt-4 border-t border-[#d6c29f] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={onToggleBgm}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap ${
                      bgmEnabled ? 'bg-amber-600 text-white' : 'bg-[#e6d3b1] text-[#432c19] hover:bg-[#dac399]'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    <span>{bgmEnabled ? 'Musik Aktif' : 'Putar Musik'}</span>
                  </button>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onNavigate('TEACHER')}
                      className="px-3 py-2 rounded-lg bg-[#3d2817] text-amber-100 hover:bg-[#5c3d24] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <ShieldCheck className="w-4 h-4 text-amber-300" />
                      <span>Portal Guru</span>
                    </button>
                    <button
                      type="button"
                      onClick={onOpenGuide}
                      className="px-3 py-2 rounded-lg bg-[#e6d3b1] text-[#432c19] hover:bg-[#dac399] text-xs font-semibold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                    >
                      <HelpCircle className="w-4 h-4" />
                      <span>Panduan</span>
                    </button>
                  </div>
                </div>

                {/* Featured Items Strip preview */}
                <div className="mt-4 pt-3 border-t border-[#d6c29f] flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-[#6b4226]">Item Pusaka Skripsi:</span>
                  <div className="flex items-center gap-1">
                    {(['tas_ransel', 'batu_meteor', 'kitab_pararaton', 'batangan_emas', 'cincin_permata'] as const).map(
                      (id) => (
                        <GameItemIcon key={id} id={id} className="w-7 h-7" />
                      )
                    )}
                  </div>
                </div>

                <div className="h-3.5 mt-5 -mb-8 mx-2 rounded-full bg-[#6b4226] border-2 border-[#3d2817] shadow" />
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
