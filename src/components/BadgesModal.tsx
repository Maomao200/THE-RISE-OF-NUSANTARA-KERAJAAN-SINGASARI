import React, { useMemo, useState } from 'react';
import { Award, CheckCircle2, Crown, Lock, Sparkles, X } from 'lucide-react';
import { HERO_BADGES, evaluateUnlockedBadges, getActiveHeroTitle } from '../data/badgesData';
import { HeroBadge, PlayerProgress } from '../types/game';
import { audioEngine } from '../utils/audio';
import { HeroBadgeEmblem } from './svg/HeroBadgeEmblem';

interface BadgesModalProps {
  open: boolean;
  onClose: () => void;
  progress: PlayerProgress;
  playerName?: string;
}

export const BadgesModal: React.FC<BadgesModalProps> = ({
  open,
  onClose,
  progress,
  playerName,
}) => {
  const [filter, setFilter] = useState<'ALL' | 'UNLOCKED' | 'LOCKED'>('ALL');

  const unlockedIds = useMemo(() => new Set(evaluateUnlockedBadges(progress)), [progress]);
  const activeHeroTitle = useMemo(() => getActiveHeroTitle(progress), [progress]);
  const collectedItemsCount = Object.keys(progress.inventory).length;

  const filteredBadges = useMemo(() => {
    return HERO_BADGES.filter((b) => {
      const has = unlockedIds.has(b.id);
      if (filter === 'UNLOCKED') return has;
      if (filter === 'LOCKED') return !has;
      return true;
    });
  }, [filter, unlockedIds]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
      <div className="w-full max-w-5xl rounded-3xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-[#4a2f1a] text-amber-100 flex items-center justify-between gap-3 border-b-2 border-[#2b1d12]">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-amber-500 text-[#2b1d12] flex items-center justify-center shrink-0">
              <Award className="w-6 h-6" />
            </div>
            <div className="min-w-0">
              <h2 className="font-display text-lg sm:text-xl font-bold truncate">
                Lencana Prestasi & Gelar Pahlawan
              </h2>
              <p className="text-xs text-amber-300 truncate">
                {playerName ? `${playerName} · ` : ''}
                Gelar Aktif: {activeHeroTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onClose();
            }}
            className="p-2 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
            aria-label="Tutup lencana prestasi"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary & Grand 15-Item Quest Bar */}
        <div className="px-6 py-4 bg-[#efe1c6] border-b-2 border-[#cfb68d] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="px-4 py-2 rounded-xl bg-[#4a2f1a] text-amber-100 border-2 border-[#2b1d12]">
              <p className="text-[11px] text-amber-300 font-semibold">Lencana Terbuka</p>
              <p className="font-mono-num text-xl font-bold">
                {unlockedIds.size}/{HERO_BADGES.length}
              </p>
            </div>

            <div className="min-w-[200px] sm:min-w-[260px]">
              <div className="flex items-center justify-between text-xs font-bold text-[#432c19] mb-1">
                <span>Progres Gelar Agung (15 Item Pusaka)</span>
                <span className="font-mono-num">{collectedItemsCount}/15</span>
              </div>
              <div className="w-full h-3 rounded-full bg-[#d6c29f] overflow-hidden border border-[#b49668]">
                <div
                  className="h-full bg-gradient-to-r from-amber-500 to-emerald-600 transition-all duration-300"
                  style={{ width: `${Math.min(100, (collectedItemsCount / 15) * 100)}%` }}
                />
              </div>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'ALL', label: `Semua (${HERO_BADGES.length})` },
                { id: 'UNLOCKED', label: `Dimiliki (${unlockedIds.size})` },
                { id: 'LOCKED', label: `Terkunci (${HERO_BADGES.length - unlockedIds.size})` },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  setFilter(tab.id);
                }}
                className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
                  filter === tab.id
                    ? 'bg-[#4a2f1a] text-amber-100'
                    : 'bg-white text-[#432c19] border border-[#cfb68d] hover:bg-amber-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Badges Grid */}
        <div className="p-5 sm:p-6 overflow-y-auto wood-scroll grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredBadges.map((badge) => {
            const unlocked = unlockedIds.has(badge.id);
            const isGrand = badge.id === 'maharaja_nusantara_15';

            return (
              <div
                key={badge.id}
                className={`rounded-2xl border-2 p-4 flex items-start gap-4 transition-all ${
                  unlocked
                    ? isGrand
                      ? 'bg-gradient-to-br from-amber-100 via-yellow-50 to-amber-100 border-amber-600 shadow-lg'
                      : 'bg-white border-emerald-500 shadow-sm'
                    : 'bg-[#ebe0ca] border-[#cbb48c] opacity-80'
                }`}
              >
                <HeroBadgeEmblem badge={badge} unlocked={unlocked} className="w-20 h-22 shrink-0" />

                <div className="min-w-0 flex-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-bold text-[#7c522c]">{badge.category}</span>
                    {unlocked ? (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 whitespace-nowrap">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Terbuka</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-[11px] font-bold text-slate-600 whitespace-nowrap">
                        <Lock className="w-3.5 h-3.5" />
                        <span>Terkunci</span>
                      </span>
                    )}
                  </div>

                  <h3 className="font-display text-base sm:text-lg font-bold text-[#2b1d12] leading-snug">
                    {badge.title}
                  </h3>

                  <p className="text-xs font-bold text-amber-800 flex items-center gap-1.5">
                    <Crown className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>Gelar: {badge.heroTitle}</span>
                  </p>

                  <p className="text-xs text-[#432c19] leading-relaxed">{badge.description}</p>

                  <p className="text-[11px] font-semibold text-[#6b4226] pt-1">
                    Syarat: {badge.requirementText}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};

interface BadgeUnlockPopupProps {
  badge: HeroBadge | null;
  onClose: () => void;
  onOpenGallery: () => void;
}

export const BadgeUnlockPopup: React.FC<BadgeUnlockPopupProps> = ({
  badge,
  onClose,
  onOpenGallery,
}) => {
  if (!badge) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/65 p-4">
      <div className="w-full max-w-md rounded-3xl border-4 border-amber-500 bg-[#4a2f1a] text-amber-50 shadow-2xl p-6 text-center space-y-4">
        <div className="flex items-center justify-center gap-2 text-amber-300 text-xs font-bold uppercase tracking-widest">
          <Sparkles className="w-4 h-4" />
          <span>Lencana Pahlawan Baru Terbuka!</span>
        </div>

        <div className="flex justify-center">
          <HeroBadgeEmblem badge={badge} unlocked={true} className="w-28 h-30 drop-shadow-xl" />
        </div>

        <div>
          <h3 className="font-display text-2xl font-bold text-white">{badge.title}</h3>
          <p className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-amber-300">
            <Crown className="w-4 h-4" />
            <span>Gelar: {badge.heroTitle}</span>
          </p>
          <p className="mt-2 text-xs sm:text-sm text-amber-100/90 leading-relaxed">
            {badge.description}
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onOpenGallery();
            }}
            className="px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-[#2b1d12] font-display font-bold text-sm cursor-pointer"
          >
            Lihat Semua Lencana
          </button>
          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onClose();
            }}
            className="px-4 py-2.5 rounded-xl bg-[#6b4226] hover:bg-[#7c4d2d] text-amber-100 font-semibold text-sm cursor-pointer"
          >
            Lanjutkan
          </button>
        </div>
      </div>
    </div>
  );
};
