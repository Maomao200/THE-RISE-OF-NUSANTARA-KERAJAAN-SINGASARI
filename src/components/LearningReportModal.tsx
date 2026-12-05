import React, { useState } from 'react';
import { Award, CheckCircle2, CircleDot, Clock, Target, X } from 'lucide-react';
import {
  computeLearningObjectivesReport,
  computeQuizScore,
  LEARNING_OBJECTIVES,
  LearningObjectiveResult,
} from '../data/learningObjectives';
import { ADVENTURE_STAGES } from '../data/singasariData';
import { LearningObjectiveId, PlayerProgress, TeacherStudentRecord } from '../types/game';

interface LearningReportModalProps {
  open: boolean;
  onClose: () => void;
  progress?: PlayerProgress;
  studentRecord?: TeacherStudentRecord | null;
}

function statusFromPercent(percent: number): LearningObjectiveResult['status'] {
  if (percent >= 85) return 'Sangat Baik';
  if (percent >= 70) return 'Tuntas';
  if (percent > 0) return 'Berkembang';
  return 'Belum Mulai';
}

function statusBadgeStyle(status: LearningObjectiveResult['status']): string {
  switch (status) {
    case 'Sangat Baik':
      return 'text-emerald-800 bg-emerald-100 border-emerald-300';
    case 'Tuntas':
      return 'text-sky-800 bg-sky-100 border-sky-300';
    case 'Berkembang':
      return 'text-amber-800 bg-amber-100 border-amber-300';
    default:
      return 'text-[#5c3d24] bg-[#efe1c6] border-[#d6be96]';
  }
}

function progressBarFill(percent: number): string {
  if (percent >= 85) return 'bg-emerald-600';
  if (percent >= 70) return 'bg-sky-600';
  if (percent > 0) return 'bg-amber-600';
  return 'bg-[#cbb389]';
}

export const LearningReportModal: React.FC<LearningReportModalProps> = ({
  open,
  onClose,
  progress,
  studentRecord,
}) => {
  const [activeTab, setActiveTab] = useState<'TP' | 'STAGES'>('TP');

  if (!open) return null;

  const isTeacherInspection = Boolean(studentRecord);

  const tpResults: LearningObjectiveResult[] = studentRecord
    ? LEARNING_OBJECTIVES.map((def) => {
        const pct = Math.max(
          0,
          Math.min(100, Math.round(studentRecord.tpScores[def.id as LearningObjectiveId] ?? 0))
        );
        return {
          ...def,
          score: Math.round((pct / 100) * def.maxScore),
          percent: pct,
          status: statusFromPercent(pct),
          detailText: studentRecord.tpEstimated
            ? `Estimasi dari capaian pos & adegan · ${def.evidenceSummary}`
            : `Tersinkron dari sesi belajar siswa · ${def.evidenceSummary}`,
        };
      })
    : progress
      ? computeLearningObjectivesReport(progress)
      : [];

  const totalPoints = studentRecord ? studentRecord.totalPoints : progress?.totalPoints ?? 0;
  const quizScore = studentRecord
    ? studentRecord.quizScore
    : progress
      ? computeQuizScore(progress)
      : 0;
  const stagesCount = studentRecord
    ? studentRecord.completedStagesCount
    : progress?.completedStages.length ?? 0;
  const scenesCount = studentRecord
    ? studentRecord.completedScenesCount
    : progress?.completedScenes.length ?? 0;
  const itemsCount = studentRecord
    ? studentRecord.collectedItemsCount
    : progress
      ? Object.keys(progress.inventory).length
      : 0;

  const completedTpCount = tpResults.filter((tp) => tp.percent >= 70).length;
  const avgTpPercent =
    tpResults.length > 0
      ? Math.round(tpResults.reduce((acc, tp) => acc + tp.percent, 0) / tpResults.length)
      : 0;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4"
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl max-h-[90vh] flex flex-col rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-6 py-4 bg-[#4a2f1a] text-amber-100 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 className="font-display text-lg sm:text-xl font-bold truncate">
              {studentRecord
                ? `Laporan Hasil Belajar · ${studentRecord.nama}`
                : 'Laporan Hasil Belajar Sejarah'}
            </h2>
            {studentRecord ? (
              <p className="text-xs text-amber-200/90 mt-0.5 truncate">
                Kelas {studentRecord.kelas} · No. Absen {studentRecord.noAbsen} · Gelar:{' '}
                {studentRecord.heroTitle || 'Petualang Singasari'}
              </p>
            ) : (
              <p className="text-xs text-amber-200/90 mt-0.5">
                Pemetaan Capaian Tujuan Pembelajaran (TP1–TP6) Kerajaan Singasari
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
            aria-label="Tutup laporan"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 sm:p-6 space-y-4 overflow-y-auto wood-scroll">
          {/* Ringkasan KPI */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
            <div className="p-3 rounded-xl bg-[#efe1c6] border border-[#cfb68d]">
              <p className="text-[11px] text-[#6b4226] font-semibold">Total Poin / Kuis</p>
              <p className="font-mono-num text-lg sm:text-xl font-bold text-[#2b1d12] mt-1">
                {totalPoints} / {quizScore}
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#efe1c6] border border-[#cfb68d]">
              <p className="text-[11px] text-[#6b4226] font-semibold">Pos & Pusaka</p>
              <p className="font-mono-num text-lg sm:text-xl font-bold text-[#2b1d12] mt-1">
                {stagesCount}/8 · {itemsCount}/15
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#efe1c6] border border-[#cfb68d]">
              <p className="text-[11px] text-[#6b4226] font-semibold">Proses Adegan</p>
              <p className="font-mono-num text-lg sm:text-xl font-bold text-[#2b1d12] mt-1">
                {scenesCount}/23
              </p>
            </div>
            <div className="p-3 rounded-xl bg-[#efe1c6] border border-[#cfb68d]">
              <p className="text-[11px] text-[#6b4226] font-semibold">Rata-rata TP1–TP6</p>
              <p className="font-mono-num text-lg sm:text-xl font-bold text-emerald-800 mt-1">
                {avgTpPercent}% ({completedTpCount}/6)
              </p>
            </div>
          </div>

          {/* Tab Switcher */}
          {!isTeacherInspection && (
            <div className="flex items-center gap-2 border-b border-[#d6be96] pb-2">
              <button
                type="button"
                onClick={() => setActiveTab('TP')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  activeTab === 'TP'
                    ? 'bg-[#4a2f1a] text-amber-100'
                    : 'bg-[#efe1c6] text-[#4a2f1a] hover:bg-[#e5d2ad]'
                }`}
              >
                <Target className="w-4 h-4" />
                <span>Pemetaan TP1–TP6</span>
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('STAGES')}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 cursor-pointer transition-colors whitespace-nowrap ${
                  activeTab === 'STAGES'
                    ? 'bg-[#4a2f1a] text-amber-100'
                    : 'bg-[#efe1c6] text-[#4a2f1a] hover:bg-[#e5d2ad]'
                }`}
              >
                <Award className="w-4 h-4" />
                <span>Rincian Skor Pos 1–8</span>
              </button>
            </div>
          )}

          {/* TP1-TP6 Breakdown */}
          {(activeTab === 'TP' || isTeacherInspection) && (
            <div className="space-y-2.5">
              {studentRecord?.tpEstimated && (
                <p className="text-xs text-[#6b4226] bg-[#efe1c6] border border-[#d6be96] rounded-lg px-3 py-2">
                  Catatan: Siswa ini belum menyinkronkan rincian skor TP terbaru; nilai TP1–TP6 dihitung otomatis dari capaian pos misi, adegan, dan koleksi pusaka.
                </p>
              )}

              {tpResults.map((tp) => (
                <div
                  key={tp.id}
                  className="p-3.5 rounded-xl bg-white border border-[#d6be96] space-y-2"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-xs font-bold text-[#7c4d2d]">
                        <span className="font-mono-num">{tp.code}</span>
                        <span aria-hidden="true">·</span>
                        <span className="text-[#2b1d12] text-sm">{tp.title}</span>
                      </div>
                      <p className="text-xs text-[#5c3d24] mt-0.5 leading-relaxed">
                        {tp.description}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span
                        className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-md border text-[11px] font-bold whitespace-nowrap ${statusBadgeStyle(
                          tp.status
                        )}`}
                      >
                        {tp.status === 'Sangat Baik' || tp.status === 'Tuntas' ? (
                          <CheckCircle2 className="w-3.5 h-3.5" />
                        ) : tp.status === 'Berkembang' ? (
                          <CircleDot className="w-3.5 h-3.5" />
                        ) : (
                          <Clock className="w-3.5 h-3.5" />
                        )}
                        <span>{tp.status}</span>
                      </span>
                      <span className="font-mono-num text-sm font-bold text-[#2b1d12] min-w-[44px] text-right">
                        {tp.percent}%
                      </span>
                    </div>
                  </div>

                  <div className="w-full h-2.5 rounded-full bg-[#efe1c6] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${progressBarFill(
                        tp.percent
                      )}`}
                      style={{ width: `${tp.percent}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#6b4226]">
                    <span>{tp.detailText}</span>
                    <span className="font-mono-num font-semibold">
                      {tp.score}/{tp.maxScore} poin TP
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Rincian Pos 1-8 untuk siswa */}
          {!isTeacherInspection && activeTab === 'STAGES' && progress && (
            <div className="space-y-1.5">
              {ADVENTURE_STAGES.map((st) => {
                const s = progress.stageScores[st.id];
                return (
                  <div
                    key={st.id}
                    className="flex items-center justify-between px-3.5 py-2.5 rounded-lg bg-white border border-[#d6be96] text-sm"
                  >
                    <div>
                      <span className="font-semibold text-[#2b1d12] block">{st.title}</span>
                      <span className="text-xs text-[#6b4226]">{st.subtitle}</span>
                    </div>
                    <span
                      className={`font-mono-num font-bold whitespace-nowrap ${
                        s !== undefined ? 'text-emerald-800' : 'text-[#7c522c]'
                      }`}
                    >
                      {s !== undefined ? `${s} poin` : 'Belum selesai'}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="px-6 py-3.5 bg-[#efe1c6] border-t border-[#d6be96] flex justify-end shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 rounded-xl bg-[#3d2817] hover:bg-[#5c3d24] text-amber-100 font-semibold text-sm cursor-pointer transition-colors"
          >
            Tutup Laporan
          </button>
        </div>
      </div>
    </div>
  );
};
