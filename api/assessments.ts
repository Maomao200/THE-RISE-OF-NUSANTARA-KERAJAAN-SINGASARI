import type { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';

const TP_KEYS = ['TP1', 'TP2', 'TP3', 'TP4', 'TP5', 'TP6'] as const;
type TpKey = (typeof TP_KEYS)[number];

interface AssessmentSessionConfig {
  code: string;
  title: string;
  className?: string;
  durationMinutes: number;
  active: boolean;
  createdAt: string;
  source?: 'teacher' | 'env' | 'default';
}

interface AssessmentAttempt {
  id: string;
  playerId: string;
  nama: string;
  noAbsen: string;
  kelas: string;
  sessionCode: string;
  kind: 'pretest' | 'posttest';
  answers: number[];
  scorePercent: number;
  correctCount: number;
  totalQuestions: number;
  tpScores: Record<TpKey, number>;
  startedAt: string;
  submittedAt: string;
  durationSeconds: number;
  autoSubmitted?: boolean;
}

interface EphemeralAssessmentStore {
  sessions: AssessmentSessionConfig[];
  attempts: AssessmentAttempt[];
}

const TMP_STORE_PATH = path.join(os.tmpdir(), 'singasari_assessments_store_v1.json');

function sanitizeSessionCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

function clampInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeIso(raw: unknown, fallbackIso: string): string {
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return fallbackIso;
}

function getSigningSecret(): string | null {
  const explicit = (process.env.TEACHER_SESSION_SECRET || '').trim();
  if (explicit) return explicit;
  const envPin = (process.env.TEACHER_PIN || '').trim();
  const envClassCode = (process.env.TEACHER_CLASS_CODE || '').trim();
  if (!envPin && !envClassCode) return null;
  return crypto
    .createHash('sha256')
    .update(`singasari-teacher-secret|${envPin}|${envClassCode}`)
    .digest('hex');
}

function verifyTeacherToken(authHeader: string | undefined): { valid: boolean; via?: string } {
  const secret = getSigningSecret();
  if (!secret || !authHeader || !authHeader.startsWith('Bearer ')) return { valid: false };
  const rawToken = authHeader.slice(7).trim();
  const parts = rawToken.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return { valid: false };

  const expectedSig = crypto.createHmac('sha256', secret).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sigB64);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return { valid: false };
  }

  try {
    const payload = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf-8')) as {
      role?: string;
      via?: string;
      exp?: number;
    };
    if (payload.role !== 'teacher' || typeof payload.exp !== 'number' || payload.exp <= Date.now()) {
      return { valid: false };
    }
    return { valid: true, via: payload.via };
  } catch {
    return { valid: false };
  }
}

async function readStore(): Promise<EphemeralAssessmentStore> {
  try {
    const raw = await fs.readFile(TMP_STORE_PATH, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<EphemeralAssessmentStore>;
    return {
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      attempts: Array.isArray(parsed.attempts) ? parsed.attempts : [],
    };
  } catch {
    return { sessions: [], attempts: [] };
  }
}

async function writeStore(store: EphemeralAssessmentStore): Promise<void> {
  const uniqueSuffix = `${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  const tmpPath = `${TMP_STORE_PATH}.${uniqueSuffix}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), 'utf-8');
  await fs.rename(tmpPath, TMP_STORE_PATH);
}

async function readJsonBody<T>(req: IncomingMessage & { body?: unknown }): Promise<T> {
  if (req.body && typeof req.body === 'object') return req.body as T;
  if (typeof req.body === 'string' && req.body.trim()) return JSON.parse(req.body) as T;
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  const raw = Buffer.concat(chunks).toString('utf-8').trim();
  if (!raw) return {} as T;
  return JSON.parse(raw) as T;
}

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.end(JSON.stringify(data));
}

function resolveBuiltinSession(code: string): AssessmentSessionConfig | null {
  if (code === 'SESI-MANDIRI') {
    return {
      code: 'SESI-MANDIRI',
      title: 'Sesi Belajar Mandiri (Terbuka)',
      durationMinutes: 15,
      active: true,
      createdAt: '2026-01-01T00:00:00.000Z',
      source: 'default',
    };
  }
  const envClassCode = sanitizeSessionCode(process.env.TEACHER_CLASS_CODE || '');
  if (envClassCode && code === envClassCode) {
    return {
      code: envClassCode,
      title: `Sesi Kelas ${envClassCode}`,
      durationMinutes: 15,
      active: true,
      createdAt: '2026-01-01T00:00:00.000Z',
      source: 'env',
    };
  }
  return null;
}

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  const method = (req.method || 'GET').toUpperCase();
  const parsedUrl = new URL(req.url || '/api/assessments', 'http://localhost');
  const action = (parsedUrl.searchParams.get('action') || '').trim();

  if (method === 'GET' && action === 'verify-session') {
    const code = sanitizeSessionCode(parsedUrl.searchParams.get('code') || '');
    if (!code || code.length < 3) {
      sendJson(res, 400, {
        valid: false,
        error: 'Masukkan Kode Sesi minimal 3 karakter (contoh: SESI-MANDIRI).',
      });
      return;
    }

    const store = await readStore();
    const matchedTeacherSession = store.sessions.find((s) => s.code === code);
    if (matchedTeacherSession) {
      if (!matchedTeacherSession.active) {
        sendJson(res, 200, {
          valid: false,
          error: `Sesi "${code}" saat ini sedang ditutup oleh guru.`,
        });
        return;
      }
      sendJson(res, 200, { valid: true, session: matchedTeacherSession });
      return;
    }

    const builtin = resolveBuiltinSession(code);
    if (builtin) {
      sendJson(res, 200, { valid: true, session: builtin });
      return;
    }

    sendJson(res, 200, {
      valid: false,
      error: `Kode Sesi "${code}" belum terdaftar. Periksa kembali kode dari guru atau gunakan SESI-MANDIRI.`,
    });
    return;
  }

  if (method === 'GET' && action === 'teacher-list') {
    const auth = verifyTeacherToken(req.headers.authorization);
    if (!auth.valid) {
      sendJson(res, 401, { error: 'Akses ditolak. Silakan masuk melalui Portal Guru.' });
      return;
    }

    const store = await readStore();
    sendJson(res, 200, {
      sessions: store.sessions,
      attempts: store.attempts,
    });
    return;
  }

  if (method === 'POST') {
    const body = await readJsonBody<{
      action?: string;
      code?: string;
      title?: string;
      className?: string;
      durationMinutes?: number;
      active?: boolean;
      attempt?: Partial<AssessmentAttempt>;
    }>(req);

    const postAction = body.action || 'submit';

    if (postAction === 'create-session') {
      const auth = verifyTeacherToken(req.headers.authorization);
      if (!auth.valid) {
        sendJson(res, 401, { error: 'Akses ditolak. Token guru tidak valid.' });
        return;
      }

      const code = sanitizeSessionCode(body.code);
      const title = typeof body.title === 'string' ? body.title.trim().slice(0, 80) : '';
      const className = typeof body.className === 'string' ? body.className.trim().toUpperCase().slice(0, 24) : undefined;
      const durationMinutes = clampInt(body.durationMinutes, 5, 60, 15);

      if (code.length < 3) {
        sendJson(res, 400, { error: 'Kode Sesi minimal 3 karakter huruf/angka.' });
        return;
      }

      const store = await readStore();
      const nextSession: AssessmentSessionConfig = {
        code,
        title: title || `Evaluasi ${code}`,
        className: className || undefined,
        durationMinutes,
        active: true,
        createdAt: new Date().toISOString(),
        source: 'teacher',
      };

      const existingIdx = store.sessions.findIndex((s) => s.code === code);
      if (existingIdx >= 0) {
        store.sessions[existingIdx] = nextSession;
      } else {
        store.sessions.unshift(nextSession);
      }

      await writeStore(store);
      sendJson(res, 200, { ok: true, session: nextSession, sessions: store.sessions });
      return;
    }

    if (postAction === 'toggle-session') {
      const auth = verifyTeacherToken(req.headers.authorization);
      if (!auth.valid) {
        sendJson(res, 401, { error: 'Akses ditolak. Token guru tidak valid.' });
        return;
      }

      const code = sanitizeSessionCode(body.code);
      const store = await readStore();
      const target = store.sessions.find((s) => s.code === code);
      if (!target) {
        sendJson(res, 404, { error: 'Kode Sesi tidak ditemukan.' });
        return;
      }
      target.active = typeof body.active === 'boolean' ? body.active : !target.active;
      await writeStore(store);
      sendJson(res, 200, { ok: true, session: target, sessions: store.sessions });
      return;
    }

    if (postAction === 'submit') {
      const raw = body.attempt;
      if (!raw || typeof raw !== 'object') {
        sendJson(res, 400, { error: 'Data hasil tes tidak valid.' });
        return;
      }

      const nama = typeof raw.nama === 'string' ? raw.nama.trim().slice(0, 60) : '';
      const noAbsen = typeof raw.noAbsen === 'string' ? raw.noAbsen.trim().slice(0, 12) : '';
      const kelas = typeof raw.kelas === 'string' ? raw.kelas.trim().toUpperCase().slice(0, 20) : '';
      const sessionCode = sanitizeSessionCode(raw.sessionCode) || 'SESI-MANDIRI';
      const kind = raw.kind === 'posttest' ? 'posttest' : 'pretest';

      if (!nama || !kelas) {
        sendJson(res, 400, { error: 'Identitas siswa wajib diisi sebelum mengumpulkan tes.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const submittedAt = normalizeIso(raw.submittedAt, nowIso);
      const startedAt = normalizeIso(raw.startedAt, submittedAt);

      const rawTp = (raw.tpScores || {}) as Partial<Record<TpKey, unknown>>;
      const tpScores: Record<TpKey, number> = {
        TP1: clampInt(rawTp.TP1, 0, 100, 0),
        TP2: clampInt(rawTp.TP2, 0, 100, 0),
        TP3: clampInt(rawTp.TP3, 0, 100, 0),
        TP4: clampInt(rawTp.TP4, 0, 100, 0),
        TP5: clampInt(rawTp.TP5, 0, 100, 0),
        TP6: clampInt(rawTp.TP6, 0, 100, 0),
      };

      const playerId =
        typeof raw.playerId === 'string' && raw.playerId.trim()
          ? raw.playerId.trim().slice(0, 120)
          : `${kelas.toLowerCase()}__${noAbsen.toLowerCase()}__${nama.toLowerCase().replace(/\s+/g, '_')}`;

      const safeAttempt: AssessmentAttempt = {
        id:
          typeof raw.id === 'string' && raw.id.trim()
            ? raw.id.trim().slice(0, 120)
            : `${playerId}__${sessionCode}__${kind}__${Date.now()}`,
        playerId,
        nama,
        noAbsen,
        kelas,
        sessionCode,
        kind,
        answers: Array.isArray(raw.answers)
          ? raw.answers.slice(0, 20).map((a) => clampInt(a, -1, 3, -1))
          : [],
        scorePercent: clampInt(raw.scorePercent, 0, 100, 0),
        correctCount: clampInt(raw.correctCount, 0, 20, 0),
        totalQuestions: 20,
        tpScores,
        startedAt,
        submittedAt,
        durationSeconds: clampInt(raw.durationSeconds, 0, 7200, 0),
        autoSubmitted: Boolean(raw.autoSubmitted),
      };

      const store = await readStore();
      store.attempts.unshift(safeAttempt);
      if (store.attempts.length > 1000) {
        store.attempts = store.attempts.slice(0, 1000);
      }
      await writeStore(store);
      sendJson(res, 200, { ok: true, attempt: safeAttempt });
      return;
    }
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}
