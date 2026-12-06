import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  CalendarClock,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  KeyRound,
  Send,
  TrendingUp,
  X,
} from 'lucide-react';
import { LEARNING_OBJECTIVES } from '../data/learningObjectives';
import {
  computeNGain,
  DEFAULT_ASSESSMENT_DURATION_MINUTES,
  DEFAULT_OPEN_SESSION_CODE,
  evaluateAssessmentAttempt,
  formatAssessmentTimestamp,
  formatDurationClock,
  POSTTEST_QUESTIONS,
  PRETEST_QUESTIONS,
} from '../data/prePostQuestions';
import {
  AssessmentAttempt,
  AssessmentKind,
  AssessmentSessionConfig,
  PlayerProfile,
} from '../types/game';
import { audioEngine } from '../utils/audio';
import { submitAssessmentAttemptApi, verifySessionCodeApi } from '../utils/assessmentStorage';

interface PrePostTestModalProps {
  open: boolean;
  kind: AssessmentKind;
  playerProfile: PlayerProfile | null;
  initialSessionCode?: string;
  previousAttempts: AssessmentAttempt[];
  onComplete: (attempt: AssessmentAttempt) => void;
  onSkipOrFinish: (submittedAttempt?: AssessmentAttempt) => void;
}

type ModalPhase = 'gate' | 'running' | 'result';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

export const PrePostTestModal: React.FC<PrePostTestModalProps> = ({
  open,
  kind,
  playerProfile,
  initialSessionCode,
  previousAttempts,
  onComplete,
  onSkipOrFinish,
}) => {
  const questions = kind === 'pretest' ? PRETEST_QUESTIONS : POSTTEST_QUESTIONS;
  const isPretest = kind === 'pretest';

  const latestSameKindAttempt = useMemo(
    () => previousAttempts.find((a) => a.kind === kind) || null,
    [previousAttempts, kind]
  );

  const [phase, setPhase] = useState<ModalPhase>('gate');
  const [sessionCodeInput, setSessionCodeInput] = useState<string>(
    initialSessionCode || latestSameKindAttempt?.sessionCode || DEFAULT_OPEN_SESSION_CODE
  );
  const [verifiedSession, setVerifiedSession] = useState<AssessmentSessionConfig | null>(null);
  const [verifyingSession, setVerifyingSession] = useState<boolean>(false);
  const [sessionError, setSessionError] = useState<string | null>(null);

  const [liveClockIso, setLiveClockIso] = useState<string>(() => new Date().toISOString());
  const [startedAtIso, setStartedAtIso] = useState<string>('');
  const [durationLimitSeconds, setDurationLimitSeconds] = useState<number>(
    DEFAULT_ASSESSMENT_DURATION_MINUTES * 60
  );
  const [remainingSeconds, setRemainingSeconds] = useState<number>(
    DEFAULT_ASSESSMENT_DURATION_MINUTES * 60
  );

  const [currentIdx, setCurrentIdx] = useState<number>(0);
  const [answers, setAnswers] = useState<number[]>(() => Array(questions.length).fill(-1));
  const [confirmEarlySubmit, setConfirmEarlySubmit] = useState<boolean>(false);
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [submittedAttempt, setSubmittedAttempt] = useState<AssessmentAttempt | null>(null);
  const [syncNotice, setSyncNotice] = useState<string>('');
  const [showReview, setShowReview] = useState<boolean>(false);

  const hasAutoSubmittedRef = useRef<boolean>(false);

  const verifyCode = useCallback(async (rawCode: string) => {
    const cleaned = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
    setSessionCodeInput(cleaned);
    setSessionError(null);
    if (!cleaned || cleaned.length < 3) {
      setVerifiedSession(null);
      setSessionError(`Masukkan Kode Sesi minimal 3 karakter atau klik Pakai ${DEFAULT_OPEN_SESSION_CODE}.`);
      return null;
    }
    setVerifyingSession(true);
    try {
      const result = await verifySessionCodeApi(cleaned);
      if (result.valid && result.session) {
        setVerifiedSession(result.session);
        setSessionError(null);
        return result.session;
      }
      setVerifiedSession(null);
      setSessionError(result.error || 'Kode Sesi tidak valid atau sudah ditutup.');
      return null;
    } finally {
      setVerifyingSession(false);
    }
  }, []);

  const latestAttemptsRef = useRef<AssessmentAttempt[]>(previousAttempts);
  latestAttemptsRef.current = previousAttempts;

  // Reset modal cleanly only when opened or kind switches
  useEffect(() => {
    if (!open) return;
    const attemptsSnapshot = latestAttemptsRef.current;
    const defaultCode =
      initialSessionCode ||
      attemptsSnapshot.find((a) => a.kind === 'pretest')?.sessionCode ||
      DEFAULT_OPEN_SESSION_CODE;

    setPhase('gate');
    setSessionCodeInput(defaultCode);
    setVerifiedSession(null);
    setSessionError(null);
    setCurrentIdx(0);
    setAnswers(Array(questions.length).fill(-1));
    setConfirmEarlySubmit(false);
    setSubmittedAttempt(null);
    setSyncNotice('');
    setShowReview(false);
    hasAutoSubmittedRef.current = false;

    void verifyCode(defaultCode);
  }, [open, kind, initialSessionCode, questions.length, verifyCode]);

  // Live timestamp ticker (1s) for Gate & Running phases
  useEffect(() => {
    if (!open || phase === 'result') return;
    setLiveClockIso(new Date().toISOString());
    const id = window.setInterval(() => {
      setLiveClockIso(new Date().toISOString());
    }, 1000);
    return () => window.clearInterval(id);
  }, [open, phase]);

  const finalizeAndSubmit = useCallback(
    async (isAuto: boolean) => {
      if (submitting || hasAutoSubmittedRef.current) return;
      hasAutoSubmittedRef.current = true;
      setSubmitting(true);
      setConfirmEarlySubmit(false);

      const submittedIso = new Date().toISOString();
      const startMs = new Date(startedAtIso || submittedIso).getTime();
      const endMs = new Date(submittedIso).getTime();
      const elapsedSeconds = Math.max(
        1,
        Math.min(durationLimitSeconds, Math.round((endMs - startMs) / 1000))
      );

      const evalResult = evaluateAssessmentAttempt(questions, answers);
      const activeCode =
        verifiedSession?.code ||
        sessionCodeInput.trim().toUpperCase() ||
        DEFAULT_OPEN_SESSION_CODE;

      const playerId = playerProfile?.id || 'tamu_singasari';
      const newAttempt: AssessmentAttempt = {
        id: `${playerId}__${activeCode}__${kind}__${Date.now()}`,
        playerId,
        nama: playerProfile?.nama || 'Petualang Singasari',
        noAbsen: playerProfile?.noAbsen || '-',
        kelas: playerProfile?.kelas || 'UMUM',
        sessionCode: activeCode,
        kind,
        answers: [...answers],
        scorePercent: evalResult.scorePercent,
        correctCount: evalResult.correctCount,
        totalQuestions: evalResult.totalQuestions,
        tpScores: evalResult.tpScores,
        startedAt: startedAtIso || submittedIso,
        submittedAt: submittedIso,
        durationSeconds: elapsedSeconds,
        autoSubmitted: isAuto,
      };

      const { synced, attempt } = await submitAssessmentAttemptApi(newAttempt);
      setSyncNotice(
        synced
          ? 'Hasil tes & timestamp tersimpan di server sesi.'
          : 'Hasil tes & timestamp tersimpan aman di perangkat ini.'
      );
      setSubmittedAttempt(attempt);
      setPhase('result');
      setSubmitting(false);
      audioEngine.playSfx(attempt.scorePercent >= 75 ? 'victory' : 'click');
      onComplete(attempt);
    },
    [
      answers,
      durationLimitSeconds,
      kind,
      onComplete,
      playerProfile,
      questions,
      sessionCodeInput,
      startedAtIso,
      submitting,
      verifiedSession,
    ]
  );

  // Countdown Timer during active test
  useEffect(() => {
    if (!open || phase !== 'running') return;
    const timer = window.setInterval(() => {
      setRemainingSeconds((prev) => {
        if (prev <= 1) {
          window.clearInterval(timer);
          void finalizeAndSubmit(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [open, phase, finalizeAndSubmit]);

  const handleStartTest = async () => {
    audioEngine.playSfx('click');
    const resolved = verifiedSession || (await verifyCode(sessionCodeInput));
    if (!resolved) return;

    const totalSecs = (resolved.durationMinutes || DEFAULT_ASSESSMENT_DURATION_MINUTES) * 60;
    const now = new Date().toISOString();
    hasAutoSubmittedRef.current = false;
    setStartedAtIso(now);
    setDurationLimitSeconds(totalSecs);
    setRemainingSeconds(totalSecs);
    setAnswers(Array(questions.length).fill(-1));
    setCurrentIdx(0);
    setConfirmEarlySubmit(false);
    setPhase('running');
  };

  const matchedPretest = useMemo(() => {
    if (isPretest) return null;
    const targetCode = submittedAttempt?.sessionCode || verifiedSession?.code || sessionCodeInput;
    return (
      previousAttempts.find((a) => a.kind === 'pretest' && a.sessionCode === targetCode) ||
      previousAttempts.find((a) => a.kind === 'pretest') ||
      null
    );
  }, [isPretest, previousAttempts, sessionCodeInput, submittedAttempt, verifiedSession]);

  if (!open) return null;

  const answeredCount = answers.filter((a) => a >= 0).length;
  const activeQuestion = questions[currentIdx];
  const isTimeLow = remainingSeconds <= 120;
  const nGainInfo =
    !isPretest && submittedAttempt && matchedPretest
      ? computeNGain(matchedPretest.scorePercent, submittedAttempt.scorePercent)
      : null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-3 sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="prepost-modal-title"
    >
      <div className="w-full max-w-5xl max-h-[92vh] flex flex-col rounded-2xl border-4 border-[#5c3d24] bg-[#f7ecda] shadow-2xl overflow-hidden">
        {/* Top Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-[#4a2f1a] text-amber-100 flex items-center justify-between gap-4 shrink-0">
          <div className="min-w-0">
            <h2 id="prepost-modal-title" className="font-display text-lg sm:text-xl font-bold truncate">
              {isPretest
                ? 'Pretest Opsional · Sebelum Adegan 1'
                : 'Posttest Opsional · Sesudah Adegan 23'}
            </h2>
            <p className="text-xs text-amber-200/85 mt-0.5 truncate">
              20 Soal Setara TP1–TP6 · Terintegrasi Kode Sesi, Timer & Timestamp
            </p>
          </div>

          {phase !== 'running' && (
            <button
              type="button"
              onClick={() => {
                audioEngine.playSfx('click');
                onSkipOrFinish(submittedAttempt || undefined);
              }}
              className="p-1.5 rounded-lg hover:bg-white/10 cursor-pointer shrink-0"
              aria-label="Tutup tes"
            >
              <X className="w-5 h-5" />
            </button>
          )}
        </div>

        {/* PHASE 1: OPTIONAL GATE & KODE SESI */}
        {phase === 'gate' && (
          <div className="p-5 sm:p-7 overflow-y-auto wood-scroll space-y-5">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <p className="text-xs font-semibold text-[#7c4d2d]">
                    {isPretest ? 'Evaluasi Awal Pembelajaran' : 'Evaluasi Akhir Pembelajaran'}
                  </p>
                  <h3 className="font-display text-2xl font-bold text-[#2b1d12] mt-1 text-balance">
                    {isPretest
                      ? 'Ukur Pengetahuan Awalmu Sebelum Membuka Adegan 1'
                      : 'Ukur Peningkatan Belajarmu Setelah Menamatkan 23 Adegan'}
                  </h3>
                  <p className="mt-2 text-sm text-[#432c19] leading-relaxed">
                    {isPretest
                      ? 'Tes ini bersifat opsional dan terdiri dari 20 soal pilihan ganda seputar Kerajaan Singasari. Jika memakai Kode Sesi dari guru, hasilmu otomatis tercatat dengan waktu mulai, selesai, dan durasi.'
                      : 'Selamat telah menyelesaikan kisah Adegan 23! Kamu dapat mengerjakan 20 soal Posttest dengan Kode Sesi yang sama untuk melihat peningkatan skor dari Pretest ke Posttest.'}
                  </p>
                </div>

                {/* Session Code Entry */}
                <div className="p-4 rounded-xl bg-white border border-[#cfb68d] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label
                      htmlFor="session-code-input"
                      className="text-xs font-bold uppercase tracking-wider text-[#5c3d24] flex items-center gap-1.5"
                    >
                      <KeyRound className="w-3.5 h-3.5 text-amber-700" />
                      <span>Kode Sesi Pembelajaran</span>
                    </label>
                    <button
                      type="button"
                      onClick={() => void verifyCode(DEFAULT_OPEN_SESSION_CODE)}
                      className="text-xs font-semibold text-[#b45309] hover:text-[#92400e] underline cursor-pointer whitespace-nowrap"
                    >
                      Pakai Sesi Mandiri ({DEFAULT_OPEN_SESSION_CODE})
                    </button>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      id="session-code-input"
                      type="text"
                      value={sessionCodeInput}
                      onChange={(e) => {
                        setSessionCodeInput(e.target.value.toUpperCase());
                        setVerifiedSession(null);
                        setSessionError(null);
                      }}
                      placeholder="Ketik Kode Sesi dari guru, misal: 4A-SESI1"
                      maxLength={32}
                      className="flex-1 px-3.5 py-2.5 rounded-xl bg-[#faf5eb] border-2 border-[#c8ab7b] font-mono-num text-sm font-bold text-[#2b1d12] uppercase focus:outline-none focus:border-[#4a2f1a]"
                    />
                    <button
                      type="button"
                      onClick={() => void verifyCode(sessionCodeInput)}
                      disabled={verifyingSession}
                      className="px-4 py-2.5 rounded-xl bg-[#efe1c6] hover:bg-[#e5d2ad] border border-[#c8ab7b] text-[#3d2817] text-sm font-bold cursor-pointer whitespace-nowrap shrink-0"
                    >
                      {verifyingSession ? 'Memeriksa...' : 'Cek Kode'}
                    </button>
                  </div>

                  {verifiedSession && (
                    <div className="flex items-start gap-2 text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3 py-2">
                      <CheckCircle2 className="w-4 h-4 text-emerald-700 shrink-0 mt-0.5" />
                      <div>
                        <p className="font-bold">
                          Kode Sesi Terverifikasi: {verifiedSession.code}
                        </p>
                        <p className="text-emerald-800">
                          {verifiedSession.title} · Timer {verifiedSession.durationMinutes} Menit
                        </p>
                      </div>
                    </div>
                  )}

                  {sessionError && (
                    <div className="flex items-start gap-2 text-xs text-red-900 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      <AlertCircle className="w-4 h-4 text-red-700 shrink-0 mt-0.5" />
                      <span>{sessionError}</span>
                    </div>
                  )}
                </div>

                {latestSameKindAttempt && (
                  <div className="p-3.5 rounded-xl bg-[#efe1c6] border border-[#cfb68d] text-xs text-[#3d2817] space-y-1">
                    <p className="font-bold text-sm">
                      Catatan {isPretest ? 'Pretest' : 'Posttest'} Terakhir Kamu
                    </p>
                    <p className="font-mono-num">
                      Skor: <strong>{latestSameKindAttempt.scorePercent}/100</strong> (
                      {latestSameKindAttempt.correctCount}/20 benar) · Sesi{' '}
                      {latestSameKindAttempt.sessionCode}
                    </p>
                    <p className="font-mono-num text-[#6b4226]">
                      Selesai: {formatAssessmentTimestamp(latestSameKindAttempt.submittedAt)} ·
                      Durasi {formatDurationClock(latestSameKindAttempt.durationSeconds)}
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column: Timer & Timestamp Info */}
              <div className="lg:col-span-5 p-5 rounded-xl bg-[#efe1c6] border border-[#cfb68d] flex flex-col justify-between space-y-4">
                <div className="space-y-3">
                  <p className="text-xs font-bold uppercase tracking-wider text-[#6b4226]">
                    Informasi Waktu & Ketentuan
                  </p>

                  <div className="space-y-2.5 text-sm text-[#2b1d12]">
                    <div className="flex items-center justify-between py-2 border-b border-[#d6c29f]">
                      <span className="text-[#5c3d24] flex items-center gap-1.5">
                        <CalendarClock className="w-4 h-4 text-[#7c4d2d]" />
                        <span>Timestamp Sekarang</span>
                      </span>
                      <span className="font-mono-num font-bold text-xs sm:text-sm">
                        {formatAssessmentTimestamp(liveClockIso)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-[#d6c29f]">
                      <span className="text-[#5c3d24] flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#7c4d2d]" />
                        <span>Batas Timer</span>
                      </span>
                      <span className="font-mono-num font-bold">
                        {verifiedSession?.durationMinutes || DEFAULT_ASSESSMENT_DURATION_MINUTES}{' '}
                        Menit
                      </span>
                    </div>

                    <div className="flex items-center justify-between py-2 border-b border-[#d6c29f]">
                      <span className="text-[#5c3d24]">Jumlah Soal</span>
                      <span className="font-mono-num font-bold">20 Pilihan Ganda (TP1–TP6)</span>
                    </div>

                    <div className="flex items-center justify-between py-2">
                      <span className="text-[#5c3d24]">Peserta</span>
                      <span className="font-semibold truncate max-w-[180px]">
                        {playerProfile
                          ? `${playerProfile.nama} (${playerProfile.kelas})`
                          : 'Tamu'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="space-y-2.5 pt-2">
                  <button
                    type="button"
                    onClick={() => void handleStartTest()}
                    disabled={verifyingSession}
                    className="w-full py-3 px-5 rounded-xl bg-[#b45309] hover:bg-[#92400e] disabled:opacity-50 text-white font-display font-bold text-base shadow cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {isPretest ? 'Mulai Pretest (20 Soal)' : 'Mulai Posttest (20 Soal)'}
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      onSkipOrFinish();
                    }}
                    className="w-full py-2.5 px-4 rounded-xl bg-white hover:bg-[#faf2e3] border border-[#c8ab7b] text-[#3d2817] font-semibold text-sm cursor-pointer transition-colors whitespace-nowrap"
                  >
                    {isPretest ? 'Lewati & Buka Adegan 1' : 'Lewati ke Penutup Kisah'}
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PHASE 2: ACTIVE TEST WITH LIVE COUNTDOWN TIMER & TIMESTAMPS */}
        {phase === 'running' && activeQuestion && (
          <div className="flex-1 flex flex-col overflow-hidden">
            {/* Sub-header telemetry bar (Timer + Timestamps) */}
            <div className="px-5 sm:px-6 py-3 bg-[#efe1c6] border-b border-[#cfb68d] flex flex-wrap items-center justify-between gap-3 shrink-0">
              <div className="flex flex-wrap items-center gap-3 text-xs text-[#432c19]">
                <span className="font-bold text-[#2b1d12]">
                  {isPretest ? 'Pretest' : 'Posttest'} · Sesi {verifiedSession?.code || sessionCodeInput}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num">
                  Mulai: {formatAssessmentTimestamp(startedAtIso)}
                </span>
                <span aria-hidden="true">·</span>
                <span className="font-mono-num hidden sm:inline">
                  Sekarang: {formatAssessmentTimestamp(liveClockIso)}
                </span>
              </div>

              <div
                className={`flex items-center gap-2 font-mono-num text-sm font-bold px-3 py-1.5 rounded-lg border ${
                  isTimeLow
                    ? 'bg-red-100 border-red-300 text-red-900'
                    : 'bg-white border-[#c8ab7b] text-[#2b1d12]'
                }`}
              >
                <Clock className={`w-4 h-4 ${isTimeLow ? 'text-red-700' : 'text-[#7c4d2d]'}`} />
                <span>Sisa Waktu: {formatDurationClock(remainingSeconds)}</span>
                {isTimeLow && <span className="font-sans text-xs">(Hampir Habis)</span>}
              </div>
            </div>

            {/* 2-Column Quiz Workspace */}
            <div className="flex-1 overflow-y-auto wood-scroll p-5 sm:p-6 grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
              {/* Question Stage (~65%) */}
              <div className="lg:col-span-8 bg-white rounded-xl border border-[#cfb68d] p-5 sm:p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6b4226] font-semibold">
                  <span className="font-mono-num text-sm font-bold text-[#2b1d12]">
                    Soal {currentIdx + 1} dari {questions.length}
                  </span>
                  <span>
                    {activeQuestion.tpId} ·{' '}
                    {LEARNING_OBJECTIVES.find((t) => t.id === activeQuestion.tpId)?.title}
                  </span>
                </div>

                <p className="text-base sm:text-lg font-semibold text-[#2b1d12] leading-relaxed">
                  {activeQuestion.question}
                </p>

                <div className="space-y-2.5">
                  {activeQuestion.options.map((optText, optIdx) => {
                    const selected = answers[currentIdx] === optIdx;
                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => {
                          audioEngine.playSfx('click');
                          setConfirmEarlySubmit(false);
                          setAnswers((prev) => {
                            const next = [...prev];
                            next[currentIdx] = optIdx;
                            return next;
                          });
                        }}
                        className={`w-full min-h-[48px] text-left px-4 py-3 rounded-xl border-2 flex items-start gap-3 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-amber-50 border-[#b45309] text-[#2b1d12]'
                            : 'bg-[#faf5eb] border-[#e1cfa9] hover:border-[#b9935a] text-[#3d2817]'
                        }`}
                      >
                        <span
                          className={`w-7 h-7 rounded-lg font-mono-num text-xs font-bold flex items-center justify-center shrink-0 mt-0.5 ${
                            selected
                              ? 'bg-[#b45309] text-white'
                              : 'bg-[#efe1c6] text-[#4a2f1a]'
                          }`}
                        >
                          {OPTION_LETTERS[optIdx]}
                        </span>
                        <span className="text-sm sm:text-base font-medium leading-snug pt-0.5">
                          {optText}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2 flex items-center justify-between gap-3 border-t border-[#efe1c6]">
                  <button
                    type="button"
                    onClick={() => {
                      audioEngine.playSfx('click');
                      setCurrentIdx((i) => Math.max(0, i - 1));
                    }}
                    disabled={currentIdx === 0}
                    className="px-4 py-2.5 rounded-xl bg-[#efe1c6] hover:bg-[#e5d2ad] disabled:opacity-40 text-[#2b1d12] text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:cursor-not-allowed whitespace-nowrap"
                  >
                    <ArrowLeft className="w-4 h-4" />
                    <span>Sebelumnya</span>
                  </button>

                  {currentIdx < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => {
                        audioEngine.playSfx('click');
                        setCurrentIdx((i) => Math.min(questions.length - 1, i + 1));
                      }}
                      className="px-5 py-2.5 rounded-xl bg-[#4a2f1a] hover:bg-[#5c3d24] text-amber-100 text-sm font-semibold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <span>Soal Berikutnya</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        if (answeredCount < questions.length && !confirmEarlySubmit) {
                          setConfirmEarlySubmit(true);
                          return;
                        }
                        void finalizeAndSubmit(false);
                      }}
                      disabled={submitting}
                      className="px-5 py-2.5 rounded-xl bg-[#047857] hover:bg-[#059669] disabled:opacity-60 text-white text-sm font-bold flex items-center gap-2 cursor-pointer whitespace-nowrap"
                    >
                      <Send className="w-4 h-4" />
                      <span>Kumpulkan Jawaban</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Right Navigator & Submit Panel (~35%) */}
              <aside className="lg:col-span-4 space-y-4">
                <div className="p-4 rounded-xl bg-white border border-[#cfb68d] space-y-3">
                  <div className="flex items-center justify-between text-xs font-bold text-[#5c3d24]">
                    <span>Navigasi Nomor Soal</span>
                    <span className="font-mono-num">
                      {answeredCount}/{questions.length} Terjawab
                    </span>
                  </div>

                  <div className="grid grid-cols-5 gap-2">
                    {questions.map((q, idx) => {
                      const isCurrent = idx === currentIdx;
                      const isAnswered = answers[idx] >= 0;
                      return (
                        <button
                          key={q.id}
                          type="button"
                          onClick={() => {
                            audioEngine.playSfx('click');
                            setCurrentIdx(idx);
                          }}
                          className={`h-10 rounded-lg font-mono-num text-xs font-bold border transition-colors cursor-pointer ${
                            isCurrent
                              ? 'bg-[#4a2f1a] text-amber-100 border-[#2b1d12]'
                              : isAnswered
                                ? 'bg-emerald-100 text-emerald-900 border-emerald-400'
                                : 'bg-[#faf5eb] text-[#5c3d24] border-[#d6c29f] hover:border-[#8c6239]'
                          }`}
                        >
                          {idx + 1}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {confirmEarlySubmit && answeredCount < questions.length && (
                  <div className="p-4 rounded-xl bg-amber-50 border border-amber-300 text-xs text-[#432c19] space-y-2.5">
                    <p className="font-bold text-sm text-[#2b1d12]">
                      Masih ada {questions.length - answeredCount} soal belum diisi
                    </p>
                    <p>
                      Kamu bisa melengkapi soal bernomor putih terlebih dahulu atau langsung mengumpulkan jawaban sekarang.
                    </p>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmEarlySubmit(false)}
                        className="flex-1 py-2 px-3 rounded-lg bg-white border border-[#c8ab7b] font-semibold cursor-pointer"
                      >
                        Periksa Lagi
                      </button>
                      <button
                        type="button"
                        onClick={() => void finalizeAndSubmit(false)}
                        disabled={submitting}
                        className="flex-1 py-2 px-3 rounded-lg bg-[#047857] text-white font-bold cursor-pointer"
                      >
                        Ya, Kumpulkan
                      </button>
                    </div>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => {
                    if (answeredCount < questions.length && !confirmEarlySubmit) {
                      setConfirmEarlySubmit(true);
                      return;
                    }
                    void finalizeAndSubmit(false);
                  }}
                  disabled={submitting}
                  className="w-full py-3 px-4 rounded-xl bg-[#047857] hover:bg-[#059669] disabled:opacity-60 text-white font-bold text-sm flex items-center justify-center gap-2 cursor-pointer shadow whitespace-nowrap"
                >
                  <Send className="w-4 h-4" />
                  <span>{submitting ? 'Menyimpan...' : 'Kumpulkan Sekarang'}</span>
                </button>
              </aside>
            </div>
          </div>
        )}

        {/* PHASE 3: RESULT SUMMARY, TIMESTAMPS, TP1-TP6 & PRE-POST COMPARISON */}
        {phase === 'result' && submittedAttempt && (
          <div className="flex-1 overflow-y-auto wood-scroll p-5 sm:p-6 space-y-5">
            {/* Hero Result Strip */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
              <div className="p-4 rounded-xl bg-white border border-[#cfb68d]">
                <p className="text-xs text-[#6b4226] font-semibold">
                  Skor {isPretest ? 'Pretest' : 'Posttest'}
                </p>
                <p
                  className={`font-mono-num text-3xl font-bold mt-1 ${
                    submittedAttempt.scorePercent >= 75 ? 'text-emerald-800' : 'text-[#b45309]'
                  }`}
                >
                  {submittedAttempt.scorePercent}
                  <span className="text-sm text-[#6b4226]">/100</span>
                </p>
                <p className="text-xs text-[#5c3d24] mt-0.5">
                  {submittedAttempt.scorePercent >= 75 ? 'Tuntas (KKM ≥ 75)' : 'Terus Belajar'}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#cfb68d]">
                <p className="text-xs text-[#6b4226] font-semibold">Jawaban Benar</p>
                <p className="font-mono-num text-3xl font-bold text-[#2b1d12] mt-1">
                  {submittedAttempt.correctCount}
                  <span className="text-sm text-[#6b4226]">/20</span>
                </p>
                <p className="text-xs text-[#5c3d24] mt-0.5">
                  Kode Sesi: {submittedAttempt.sessionCode}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#cfb68d]">
                <p className="text-xs text-[#6b4226] font-semibold">Timestamp Mulai</p>
                <p className="font-mono-num text-sm font-bold text-[#2b1d12] mt-2">
                  {formatAssessmentTimestamp(submittedAttempt.startedAt)}
                </p>
                <p className="text-xs text-[#5c3d24] mt-1 font-mono-num">
                  Durasi: {formatDurationClock(submittedAttempt.durationSeconds)}
                </p>
              </div>

              <div className="p-4 rounded-xl bg-white border border-[#cfb68d]">
                <p className="text-xs text-[#6b4226] font-semibold">Timestamp Selesai</p>
                <p className="font-mono-num text-sm font-bold text-[#2b1d12] mt-2">
                  {formatAssessmentTimestamp(submittedAttempt.submittedAt)}
                </p>
                <p className="text-xs text-[#5c3d24] mt-1">
                  {submittedAttempt.autoSubmitted ? 'Dikirim otomatis (waktu habis)' : 'Dikirim siswa'}
                </p>
              </div>
            </div>

            {syncNotice && (
              <p className="text-xs text-emerald-900 bg-emerald-50 border border-emerald-200 rounded-lg px-3.5 py-2 font-medium">
                {syncNotice}
              </p>
            )}

            {/* Pretest vs Posttest N-Gain Comparison */}
            {!isPretest && matchedPretest && nGainInfo && (
              <div className="p-4 rounded-xl bg-[#efe1c6] border border-[#cfb68d] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <TrendingUp className="w-5 h-5 text-emerald-700 shrink-0 mt-0.5" />
                  <div>
                    <h3 className="font-display font-bold text-base text-[#2b1d12]">
                      Perbandingan Hasil Pretest ke Posttest
                    </h3>
                    <p className="text-xs text-[#432c19] mt-0.5">
                      Terhubung melalui sesi {matchedPretest.sessionCode} ({formatAssessmentTimestamp(matchedPretest.submittedAt)})
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-sm font-mono-num">
                  <div>
                    <span className="text-xs text-[#6b4226] block">Pretest</span>
                    <strong className="text-base text-[#2b1d12]">{matchedPretest.scorePercent}</strong>
                  </div>
                  <span aria-hidden="true">→</span>
                  <div>
                    <span className="text-xs text-[#6b4226] block">Posttest</span>
                    <strong className="text-base text-emerald-800">{submittedAttempt.scorePercent}</strong>
                  </div>
                  <div>
                    <span className="text-xs text-[#6b4226] block">Selisih</span>
                    <strong className="text-base text-[#b45309]">
                      {submittedAttempt.scorePercent - matchedPretest.scorePercent >= 0 ? '+' : ''}
                      {submittedAttempt.scorePercent - matchedPretest.scorePercent}
                    </strong>
                  </div>
                  <div>
                    <span className="text-xs text-[#6b4226] block">N-Gain</span>
                    <strong className="text-base text-[#2b1d12]">
                      {nGainInfo.value !== null ? nGainInfo.value.toFixed(2) : '-'} ({nGainInfo.category})
                    </strong>
                  </div>
                </div>
              </div>
            )}

            {/* TP1-TP6 Breakdown */}
            <div className="p-4 rounded-xl bg-white border border-[#cfb68d] space-y-3">
              <h3 className="font-display font-bold text-base text-[#2b1d12]">
                Pemetaan Skor per Tujuan Pembelajaran (TP1–TP6)
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {LEARNING_OBJECTIVES.map((tp) => {
                  const pct = submittedAttempt.tpScores[tp.id] ?? 0;
                  return (
                    <div key={tp.id} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold text-[#2b1d12] truncate pr-2">
                          {tp.code} · {tp.title}
                        </span>
                        <span className="font-mono-num font-bold text-[#4a2f1a] shrink-0">
                          {pct}%
                        </span>
                      </div>
                      <div className="w-full h-2 rounded-full bg-[#efe1c6] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            pct >= 75 ? 'bg-emerald-600' : pct > 0 ? 'bg-amber-600' : 'bg-[#d6c29f]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Expandable Answer Review */}
            <div className="rounded-xl bg-white border border-[#cfb68d] overflow-hidden">
              <button
                type="button"
                onClick={() => setShowReview((prev) => !prev)}
                className="w-full px-4 py-3 flex items-center justify-between text-sm font-bold text-[#2b1d12] hover:bg-[#faf5eb] cursor-pointer"
              >
                <span>Lihat Pembahasan 20 Soal</span>
                {showReview ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
              </button>

              {showReview && (
                <div className="divide-y divide-[#efe1c6] border-t border-[#efe1c6]">
                  {questions.map((q, idx) => {
                    const userChoice = submittedAttempt.answers[idx];
                    const correct = userChoice === q.correctIndex;
                    return (
                      <div key={q.id} className="p-4 space-y-1.5 text-xs sm:text-sm">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono-num font-bold text-[#5c3d24]">
                            Soal {idx + 1} · {q.tpId}
                          </span>
                          <span
                            className={`font-bold ${
                              correct ? 'text-emerald-800' : 'text-red-800'
                            }`}
                          >
                            {correct ? 'Benar' : userChoice >= 0 ? 'Kurang Tepat' : 'Tidak Dijawab'}
                          </span>
                        </div>
                        <p className="font-semibold text-[#2b1d12]">{q.question}</p>
                        <p className="text-xs text-[#432c19]">
                          Jawaban benar: <strong>{q.options[q.correctIndex]}</strong>
                        </p>
                        <p className="text-xs text-[#6b4226]">{q.explanation}</p>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="flex justify-end pt-1">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onSkipOrFinish(submittedAttempt);
                }}
                className="px-6 py-3 rounded-xl bg-[#4a2f1a] hover:bg-[#5c3d24] text-amber-100 font-display font-bold text-base cursor-pointer shadow whitespace-nowrap"
              >
                {isPretest ? 'Lanjut Buka Adegan 1 →' : 'Lanjut ke Penutup & Kolase →'}
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
