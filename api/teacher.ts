import type { IncomingMessage, ServerResponse } from 'http';
import crypto from 'crypto';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_LEADERBOARD_TABLE = 'leaderboard';

interface SupabaseLeaderboardRow {
  id: string;
  nama: string;
  no_absen: string;
  kelas: string;
  total_points: number;
  completed_stages_count: number;
  completed_scenes_count: number;
  collected_items_count: number;
  badges_count: number | null;
  hero_title: string | null;
  updated_at: string;
}

function getSupabaseClient(): SupabaseClient | null {
  const rawUrl = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const rawKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    ''
  ).trim();

  if (!rawUrl || !rawKey) return null;

  let normalizedUrl = rawUrl;
  try {
    const parsedUrl = new URL(rawUrl);
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      return null;
    }
    if (parsedUrl.hostname.endsWith('.supabase.co') || parsedUrl.hostname.endsWith('.supabase.in')) {
      normalizedUrl = parsedUrl.origin;
    } else {
      normalizedUrl = `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/+$/, '')}`;
    }
  } catch {
    return null;
  }

  return createClient(normalizedUrl, rawKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

function getEnvCredentials() {
  const envPin = (process.env.TEACHER_PIN || '').trim();
  const envClassCode = (process.env.TEACHER_CLASS_CODE || '').trim();
  return { envPin, envClassCode };
}

function getSigningSecret(): string | null {
  const explicit = (process.env.TEACHER_SESSION_SECRET || '').trim();
  if (explicit) return explicit;
  const { envPin, envClassCode } = getEnvCredentials();
  if (!envPin && !envClassCode) return null;
  return crypto
    .createHash('sha256')
    .update(`singasari-teacher-secret|${envPin}|${envClassCode}`)
    .digest('hex');
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function issueTeacherToken(via: 'pin' | 'class_code'): { token: string; expiresAt: number } | null {
  const secret = getSigningSecret();
  if (!secret) return null;
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000;
  const payload = Buffer.from(JSON.stringify({ role: 'teacher', via, exp: expiresAt })).toString('base64url');
  const sig = crypto.createHmac('sha256', secret).update(payload).digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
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

export default async function handler(
  req: IncomingMessage & { body?: unknown },
  res: ServerResponse
) {
  const method = (req.method || 'GET').toUpperCase();
  const parsedUrl = new URL(req.url || '/api/teacher', 'http://localhost');
  const subAction = (parsedUrl.searchParams.get('action') || '').trim();
  const { envPin, envClassCode } = getEnvCredentials();
  const configured = Boolean(envPin || envClassCode);

  if (method === 'GET' && (subAction === 'status' || parsedUrl.pathname.endsWith('/status'))) {
    sendJson(res, 200, {
      configured,
      envManaged: configured,
      hasClassCode: Boolean(envClassCode),
      requiresEnvOnVercel: !configured,
    });
    return;
  }

  if (method === 'POST') {
    const body = await readJsonBody<{ action?: string; credential?: string; pin?: string }>(req);
    const action = body.action || (parsedUrl.pathname.endsWith('/setup') ? 'setup' : 'login');

    if (action === 'setup') {
      sendJson(res, 400, {
        error:
          'Pada hosting Vercel serverless, silakan atur TEACHER_PIN (dan opsional TEACHER_CLASS_CODE) di Environment Variables proyek Vercel Anda.',
      });
      return;
    }

    if (!configured) {
      sendJson(res, 400, {
        error:
          'TEACHER_PIN atau TEACHER_CLASS_CODE belum diatur di Environment Variables server Vercel.',
      });
      return;
    }

    const input = typeof body.credential === 'string'
      ? body.credential.trim()
      : typeof body.pin === 'string'
        ? body.pin.trim()
        : '';

    if (!input) {
      sendJson(res, 400, { error: 'Masukkan PIN Guru atau Kode Kelas.' });
      return;
    }

    let matchedVia: 'pin' | 'class_code' | null = null;
    if (envPin && timingSafeCompareStrings(input, envPin)) {
      matchedVia = 'pin';
    } else if (envClassCode && timingSafeCompareStrings(input.toUpperCase(), envClassCode.toUpperCase())) {
      matchedVia = 'class_code';
    }

    if (!matchedVia) {
      sendJson(res, 401, { error: 'PIN Guru atau Kode Kelas tidak sesuai.' });
      return;
    }

    const issued = issueTeacherToken(matchedVia);
    if (!issued) {
      sendJson(res, 500, { error: 'Konfigurasi autentikasi server belum lengkap.' });
      return;
    }

    sendJson(res, 200, { ok: true, token: issued.token, expiresAt: issued.expiresAt, via: matchedVia });
    return;
  }

  if (method === 'GET') {
    const auth = verifyTeacherToken(req.headers.authorization);
    if (!auth.valid) {
      sendJson(res, 401, { error: 'Akses ditolak. Silakan masuk dengan PIN Guru atau Kode Kelas.' });
      return;
    }

    const db = getSupabaseClient();
    if (!db) {
      sendJson(res, 500, { error: 'Database Supabase belum terkonfigurasi.' });
      return;
    }

    const { data, error } = await db
      .from(SUPABASE_LEADERBOARD_TABLE)
      .select(
        'id, nama, no_absen, kelas, total_points, completed_stages_count, completed_scenes_count, collected_items_count, badges_count, hero_title, updated_at'
      )
      .order('total_points', { ascending: false })
      .limit(500);

    if (error) {
      sendJson(res, 500, { error: error.message });
      return;
    }

    const rows = Array.isArray(data) ? (data as SupabaseLeaderboardRow[]) : [];
    const students = rows.map((row) => {
      const stages = Number(row.completed_stages_count) || 0;
      const scenes = Number(row.completed_scenes_count) || 0;
      const items = Number(row.collected_items_count) || 0;
      const points = Number(row.total_points) || 0;
      const stageRatio = Math.min(1, stages / 8);
      const sceneRatio = Math.min(1, scenes / 23);
      const itemRatio = Math.min(1, items / 15);
      const stagePct = (threshold: number) =>
        stages >= threshold ? Math.round(75 + stageRatio * 25) : Math.round(sceneRatio * 45);

      return {
        id: String(row.id),
        nama: String(row.nama),
        noAbsen: String(row.no_absen),
        kelas: String(row.kelas),
        totalPoints: points,
        completedStagesCount: stages,
        completedScenesCount: scenes,
        collectedItemsCount: items,
        badgesCount: typeof row.badges_count === 'number' ? row.badges_count : 0,
        heroTitle: row.hero_title ? String(row.hero_title) : undefined,
        updatedAt: row.updated_at ? String(row.updated_at) : new Date().toISOString(),
        quizScore: Math.round(Math.min(450, Math.max(0, points * 0.45))),
        tpScores: {
          TP1: stages >= 3 ? 85 : stages >= 1 ? 65 : Math.round(sceneRatio * 35),
          TP2: stages >= 2 ? 85 : Math.round(sceneRatio * 40),
          TP3: stagePct(4),
          TP4: stagePct(6),
          TP5: Math.min(100, Math.round(itemRatio * 55 + (stages >= 7 ? 45 : 0))),
          TP6: stagePct(8),
        },
        tpEstimated: true,
      };
    });

    sendJson(res, 200, { students, storage: 'supabase', via: auth.via });
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}
