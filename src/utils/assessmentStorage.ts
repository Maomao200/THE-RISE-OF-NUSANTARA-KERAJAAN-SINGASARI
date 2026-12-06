import { AssessmentAttempt, AssessmentSessionConfig } from '../types/game';
import { DEFAULT_ASSESSMENT_DURATION_MINUTES, DEFAULT_OPEN_SESSION_CODE } from '../data/prePostQuestions';

const ASSESSMENTS_STORAGE_KEY = 'rise_of_nusantara_assessments_v1';

interface LocalAssessmentStore {
  attempts: AssessmentAttempt[];
  sessionCodesByPlayer: Record<string, string>;
}

function readLocalStore(): LocalAssessmentStore {
  try {
    const raw = localStorage.getItem(ASSESSMENTS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<LocalAssessmentStore>;
      return {
        attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
        sessionCodesByPlayer:
          parsed.sessionCodesByPlayer && typeof parsed.sessionCodesByPlayer === 'object'
            ? parsed.sessionCodesByPlayer
            : {},
      };
    }
  } catch {
    // Ignore storage read error
  }
  return { attempts: [], sessionCodesByPlayer: {} };
}

function writeLocalStore(store: LocalAssessmentStore): void {
  try {
    localStorage.setItem(ASSESSMENTS_STORAGE_KEY, JSON.stringify(store));
  } catch {
    // Ignore storage write error
  }
}

export function loadLocalAssessmentAttempts(playerId?: string): AssessmentAttempt[] {
  const store = readLocalStore();
  if (!playerId) return store.attempts;
  return store.attempts.filter((a) => a.playerId === playerId);
}

export function loadPlayerSessionCode(playerId?: string): string {
  if (!playerId) return '';
  const store = readLocalStore();
  return store.sessionCodesByPlayer[playerId] || '';
}

export function savePlayerSessionCode(playerId: string, code: string): void {
  const cleaned = code.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
  const store = readLocalStore();
  store.sessionCodesByPlayer[playerId] = cleaned;
  writeLocalStore(store);
}

export function saveLocalAssessmentAttempt(attempt: AssessmentAttempt): AssessmentAttempt[] {
  const store = readLocalStore();
  const nextAttempts = [
    attempt,
    ...store.attempts.filter((item) => item.id !== attempt.id),
  ];
  store.attempts = nextAttempts;
  store.sessionCodesByPlayer[attempt.playerId] = attempt.sessionCode;
  writeLocalStore(store);
  return nextAttempts;
}

export async function verifySessionCodeApi(rawCode: string): Promise<{
  valid: boolean;
  session?: AssessmentSessionConfig;
  error?: string;
}> {
  const code = rawCode.trim().toUpperCase().replace(/[^A-Z0-9_-]/g, '').slice(0, 32);
  if (!code || code.length < 3) {
    return {
      valid: false,
      error: `Masukkan Kode Sesi minimal 3 karakter (atau gunakan ${DEFAULT_OPEN_SESSION_CODE}).`,
    };
  }

  try {
    const res = await fetch(
      `/api/assessments?action=verify-session&code=${encodeURIComponent(code)}`,
      {
        cache: 'no-store',
        credentials: 'same-origin',
      }
    );
    const contentType = res.headers.get('content-type') || '';
    if (res.ok && contentType.includes('application/json')) {
      const data = (await res.json()) as {
        valid?: boolean;
        session?: AssessmentSessionConfig;
        error?: string;
      };
      return {
        valid: Boolean(data.valid),
        session: data.session,
        error: data.error,
      };
    }
  } catch {
    // Fallback offline handling below
  }

  if (code === DEFAULT_OPEN_SESSION_CODE) {
    return {
      valid: true,
      session: {
        code: DEFAULT_OPEN_SESSION_CODE,
        title: 'Sesi Belajar Mandiri (Lokal)',
        durationMinutes: DEFAULT_ASSESSMENT_DURATION_MINUTES,
        active: true,
        createdAt: new Date().toISOString(),
        source: 'default',
      },
    };
  }

  // Offline / static preview fallback: allow well-formed session code while marking offline
  return {
    valid: true,
    session: {
      code,
      title: `Sesi ${code} (Mode Lokal)`,
      durationMinutes: DEFAULT_ASSESSMENT_DURATION_MINUTES,
      active: true,
      createdAt: new Date().toISOString(),
      source: 'default',
    },
  };
}

export async function submitAssessmentAttemptApi(attempt: AssessmentAttempt): Promise<{
  synced: boolean;
  attempt: AssessmentAttempt;
}> {
  saveLocalAssessmentAttempt(attempt);

  try {
    const res = await fetch('/api/assessments', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      cache: 'no-store',
      credentials: 'same-origin',
      body: JSON.stringify({
        action: 'submit',
        attempt,
      }),
    });
    if (res.ok) {
      const data = (await res.json()) as { ok?: boolean; attempt?: AssessmentAttempt };
      if (data?.ok && data.attempt) {
        saveLocalAssessmentAttempt(data.attempt);
        return { synced: true, attempt: data.attempt };
      }
    }
  } catch {
    // Kept safely in localStorage
  }

  return { synced: false, attempt };
}
