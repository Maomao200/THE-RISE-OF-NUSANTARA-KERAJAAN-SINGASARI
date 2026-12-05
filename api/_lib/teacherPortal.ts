import { createHash, createHmac, timingSafeEqual } from 'crypto';
import type { IncomingMessage, ServerResponse } from 'http';
import {
  fetchLeaderboardFromSupabase,
  getSupabaseClient,
  readJsonBody,
  sendJson,
} from './supabaseLeaderboard';

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;
const FAILED_LOGIN_DELAY_MS = 800;

type TeacherRequest = IncomingMessage & { body?: unknown };

function getTeacherPin(): string {
  return (process.env.TEACHER_PIN || '').trim();
}

function digest(value: string): Buffer {
  return createHash('sha256').update(value, 'utf-8').digest();
}

function secureEquals(a: string, b: string): boolean {
  return timingSafeEqual(digest(a), digest(b));
}

function sessionSigningKey(pin: string): string {
  // Keyed with a server-only secret so a leaked session token cannot be used to brute-force the short PIN offline.
  const serverSecret = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_SECRET_KEY || '';
  return `${pin}:${serverSecret}`;
}

function createSessionToken(pin: string, expiresAt: number): string {
  const signature = createHmac('sha256', sessionSigningKey(pin))
    .update(`teacher-session:${expiresAt}`)
    .digest('base64url');
  return `${expiresAt}.${signature}`;
}

function isValidSessionToken(token: string, pin: string): boolean {
  const [expiresPart] = token.split('.');
  const expiresAt = Number(expiresPart);
  if (!Number.isFinite(expiresAt) || expiresAt <= Date.now()) return false;
  return secureEquals(token, createSessionToken(pin, expiresAt));
}

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function handleTeacherLogin(req: TeacherRequest, res: ServerResponse): Promise<void> {
  if ((req.method || 'GET').toUpperCase() !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const pin = getTeacherPin();
  if (!pin) {
    sendJson(res, 500, { error: 'TEACHER_PIN belum diatur di Environment Variables Vercel.' });
    return;
  }

  let submittedPin = '';
  try {
    const body = await readJsonBody<{ pin?: unknown }>(req);
    submittedPin = typeof body.pin === 'string' ? body.pin.trim() : '';
  } catch {
    sendJson(res, 400, { error: 'Permintaan login tidak valid.' });
    return;
  }

  if (!submittedPin || !secureEquals(submittedPin, pin)) {
    await wait(FAILED_LOGIN_DELAY_MS);
    sendJson(res, 401, { error: 'PIN guru tidak sesuai.' });
    return;
  }

  const expiresAt = Date.now() + SESSION_TTL_MS;
  sendJson(res, 200, { token: createSessionToken(pin, expiresAt), expiresAt });
}

export async function handleTeacherRekap(req: TeacherRequest, res: ServerResponse): Promise<void> {
  if ((req.method || 'GET').toUpperCase() !== 'GET') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  const pin = getTeacherPin();
  if (!pin) {
    sendJson(res, 500, { error: 'TEACHER_PIN belum diatur di Environment Variables Vercel.' });
    return;
  }

  const authorization = req.headers.authorization || '';
  const token = authorization.startsWith('Bearer ')
    ? authorization.slice('Bearer '.length).trim()
    : '';
  if (!token || !isValidSessionToken(token, pin)) {
    sendJson(res, 401, { error: 'Sesi guru tidak valid atau sudah berakhir. Silakan masuk kembali.' });
    return;
  }

  const db = getSupabaseClient();
  if (!db) {
    sendJson(res, 500, {
      error:
        'SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur di Environment Variables Vercel.',
    });
    return;
  }

  try {
    const entries = await fetchLeaderboardFromSupabase(db);
    sendJson(res, 200, { entries, generatedAt: new Date().toISOString() });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Unknown error';
    console.error('Teacher recap read error:', msg);
    sendJson(res, 500, { error: `Gagal memuat rekap nilai (${msg}).` });
  }
}
