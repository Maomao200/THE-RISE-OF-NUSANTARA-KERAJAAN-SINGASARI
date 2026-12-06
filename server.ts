import 'dotenv/config';
import crypto from 'crypto';
import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');
const TEACHER_RECORDS_FILE = path.join(DATA_DIR, 'teacher_records.json');
const TEACHER_AUTH_FILE = path.join(DATA_DIR, 'teacher-auth.json');
const ASSESSMENT_SESSIONS_FILE = path.join(DATA_DIR, 'assessment_sessions.json');
const ASSESSMENT_ATTEMPTS_FILE = path.join(DATA_DIR, 'assessment_attempts.json');
const SUPABASE_LEADERBOARD_TABLE = 'leaderboard';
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

interface ServerLeaderboardEntry {
  id: string;
  nama: string;
  noAbsen: string;
  kelas: string;
  totalPoints: number;
  completedStagesCount: number;
  completedScenesCount: number;
  collectedItemsCount: number;
  badgesCount?: number;
  heroTitle?: string;
  quizScore?: number;
  tpScores?: Partial<Record<TpKey, number>>;
  updatedAt: string;
}

interface TeacherTelemetryRecord {
  id: string;
  quizScore: number;
  tpScores: Record<TpKey, number>;
  updatedAt: string;
}

interface StoredTeacherAuth {
  pinSalt: string;
  pinHash: string;
  classCodeSalt?: string;
  classCodeHash?: string;
  createdAt: string;
}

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

function sortLeaderboard(entries: ServerLeaderboardEntry[]): ServerLeaderboardEntry[] {
  return [...entries].sort((a, b) => {
    if (b.totalPoints !== a.totalPoints) return b.totalPoints - a.totalPoints;
    if (b.completedStagesCount !== a.completedStagesCount) {
      return b.completedStagesCount - a.completedStagesCount;
    }
    if (b.completedScenesCount !== a.completedScenesCount) {
      return b.completedScenesCount - a.completedScenesCount;
    }
    if (b.collectedItemsCount !== a.collectedItemsCount) {
      return b.collectedItemsCount - a.collectedItemsCount;
    }
    return a.updatedAt.localeCompare(b.updatedAt);
  });
}

function rowToEntry(row: SupabaseLeaderboardRow): ServerLeaderboardEntry {
  return {
    id: String(row.id),
    nama: String(row.nama),
    noAbsen: String(row.no_absen),
    kelas: String(row.kelas),
    totalPoints: Number(row.total_points) || 0,
    completedStagesCount: Number(row.completed_stages_count) || 0,
    completedScenesCount: Number(row.completed_scenes_count) || 0,
    collectedItemsCount: Number(row.collected_items_count) || 0,
    badgesCount: typeof row.badges_count === 'number' ? row.badges_count : 0,
    heroTitle: row.hero_title ? String(row.hero_title) : undefined,
    updatedAt: row.updated_at ? String(row.updated_at) : new Date().toISOString(),
  };
}

function entryToRow(entry: ServerLeaderboardEntry): SupabaseLeaderboardRow {
  return {
    id: entry.id,
    nama: entry.nama,
    no_absen: entry.noAbsen,
    kelas: entry.kelas,
    total_points: entry.totalPoints,
    completed_stages_count: entry.completedStagesCount,
    completed_scenes_count: entry.completedScenesCount,
    collected_items_count: entry.collectedItemsCount,
    badges_count: entry.badgesCount ?? 0,
    hero_title: entry.heroTitle ?? null,
    updated_at: entry.updatedAt,
  };
}

let cachedSupabaseClient: SupabaseClient | null | undefined;

function getSupabaseClient(): SupabaseClient | null {
  if (cachedSupabaseClient !== undefined) {
    return cachedSupabaseClient;
  }

  const rawUrl = (process.env.SUPABASE_URL || '').trim();
  const rawKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();

  if (!rawUrl || !rawKey) {
    cachedSupabaseClient = null;
    return null;
  }

  let normalizedUrl = rawUrl;
  try {
    const parsedUrl = new URL(rawUrl);
    if (parsedUrl.protocol !== 'https:' && parsedUrl.protocol !== 'http:') {
      console.error('Invalid SUPABASE_URL protocol');
      cachedSupabaseClient = null;
      return null;
    }
    if (parsedUrl.hostname.endsWith('.supabase.co') || parsedUrl.hostname.endsWith('.supabase.in')) {
      normalizedUrl = parsedUrl.origin;
    } else {
      normalizedUrl = `${parsedUrl.origin}${parsedUrl.pathname.replace(/\/+$/, '')}`;
    }
  } catch {
    console.error('Invalid SUPABASE_URL format');
    cachedSupabaseClient = null;
    return null;
  }

  cachedSupabaseClient = createClient(normalizedUrl, rawKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedSupabaseClient;
}

let writeQueue: Promise<void> = Promise.resolve();

async function readLeaderboardFile(): Promise<ServerLeaderboardEntry[]> {
  try {
    const raw = await fs.readFile(LEADERBOARD_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? sortLeaderboard(parsed) : [];
  } catch {
    return [];
  }
}

async function writeLeaderboardFile(entries: ServerLeaderboardEntry[]): Promise<void> {
  const runWrite = async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const uniqueSuffix = `${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
    const tempPath = `${LEADERBOARD_FILE}.${uniqueSuffix}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(entries, null, 2), 'utf-8');
    await fs.rename(tempPath, LEADERBOARD_FILE);
  };
  writeQueue = writeQueue.then(runWrite, runWrite);
  return writeQueue;
}

async function readTeacherTelemetryMap(): Promise<Record<string, TeacherTelemetryRecord>> {
  try {
    const raw = await fs.readFile(TEACHER_RECORDS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? (parsed as Record<string, TeacherTelemetryRecord>) : {};
  } catch {
    return {};
  }
}

async function upsertTeacherTelemetry(record: TeacherTelemetryRecord): Promise<void> {
  const runWrite = async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const current = await readTeacherTelemetryMap();
    const prev = current[record.id];
    const mergedTp: Record<TpKey, number> = {
      TP1: Math.max(prev?.tpScores?.TP1 ?? 0, record.tpScores.TP1 ?? 0),
      TP2: Math.max(prev?.tpScores?.TP2 ?? 0, record.tpScores.TP2 ?? 0),
      TP3: Math.max(prev?.tpScores?.TP3 ?? 0, record.tpScores.TP3 ?? 0),
      TP4: Math.max(prev?.tpScores?.TP4 ?? 0, record.tpScores.TP4 ?? 0),
      TP5: Math.max(prev?.tpScores?.TP5 ?? 0, record.tpScores.TP5 ?? 0),
      TP6: Math.max(prev?.tpScores?.TP6 ?? 0, record.tpScores.TP6 ?? 0),
    };
    current[record.id] = {
      id: record.id,
      quizScore: Math.max(prev?.quizScore ?? 0, record.quizScore),
      tpScores: mergedTp,
      updatedAt: record.updatedAt,
    };
    const uniqueSuffix = `${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
    const tempPath = `${TEACHER_RECORDS_FILE}.${uniqueSuffix}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(current, null, 2), 'utf-8');
    await fs.rename(tempPath, TEACHER_RECORDS_FILE);
  };
  writeQueue = writeQueue.then(runWrite, runWrite);
  return writeQueue;
}

function sanitizeSessionCode(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  return raw
    .trim()
    .toUpperCase()
    .replace(/[^A-Z0-9_-]/g, '')
    .slice(0, 32);
}

function clampAssessmentInt(val: unknown, min: number, max: number, fallback: number): number {
  const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : fallback;
  return Math.max(min, Math.min(max, n));
}

function normalizeAssessmentIso(raw: unknown, fallbackIso: string): string {
  if (typeof raw === 'string' && raw.trim()) {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toISOString();
    }
  }
  return fallbackIso;
}

async function readAssessmentSessionsFile(): Promise<AssessmentSessionConfig[]> {
  try {
    const raw = await fs.readFile(ASSESSMENT_SESSIONS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AssessmentSessionConfig[]) : [];
  } catch {
    return [];
  }
}

async function writeAssessmentSessionsFile(sessions: AssessmentSessionConfig[]): Promise<void> {
  const runWrite = async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const uniqueSuffix = `${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
    const tempPath = `${ASSESSMENT_SESSIONS_FILE}.${uniqueSuffix}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(sessions, null, 2), 'utf-8');
    await fs.rename(tempPath, ASSESSMENT_SESSIONS_FILE);
  };
  writeQueue = writeQueue.then(runWrite, runWrite);
  return writeQueue;
}

async function readAssessmentAttemptsFile(): Promise<AssessmentAttempt[]> {
  try {
    const raw = await fs.readFile(ASSESSMENT_ATTEMPTS_FILE, 'utf-8');
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as AssessmentAttempt[]) : [];
  } catch {
    return [];
  }
}

async function writeAssessmentAttemptsFile(attempts: AssessmentAttempt[]): Promise<void> {
  const runWrite = async () => {
    await fs.mkdir(DATA_DIR, { recursive: true });
    const uniqueSuffix = `${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
    const tempPath = `${ASSESSMENT_ATTEMPTS_FILE}.${uniqueSuffix}.tmp`;
    await fs.writeFile(tempPath, JSON.stringify(attempts, null, 2), 'utf-8');
    await fs.rename(tempPath, ASSESSMENT_ATTEMPTS_FILE);
  };
  writeQueue = writeQueue.then(runWrite, runWrite);
  return writeQueue;
}

function resolveBuiltinAssessmentSession(code: string): AssessmentSessionConfig | null {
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

function estimateTeacherFields(entry: ServerLeaderboardEntry, telemetry?: TeacherTelemetryRecord) {
  if (telemetry) {
    return {
      quizScore: telemetry.quizScore,
      tpScores: telemetry.tpScores,
      tpEstimated: false,
    };
  }
  const stageRatio = Math.min(1, entry.completedStagesCount / 8);
  const sceneRatio = Math.min(1, entry.completedScenesCount / 23);
  const itemRatio = Math.min(1, entry.collectedItemsCount / 15);
  const stagePct = (threshold: number) =>
    entry.completedStagesCount >= threshold ? Math.round(75 + stageRatio * 25) : Math.round(sceneRatio * 45);
  return {
    quizScore: Math.round(Math.min(450, Math.max(0, entry.totalPoints * 0.45))),
    tpScores: {
      TP1: entry.completedStagesCount >= 3 ? 85 : entry.completedStagesCount >= 1 ? 65 : Math.round(sceneRatio * 35),
      TP2: entry.completedStagesCount >= 2 ? 85 : Math.round(sceneRatio * 40),
      TP3: stagePct(4),
      TP4: stagePct(6),
      TP5: Math.min(100, Math.round(itemRatio * 55 + (entry.completedStagesCount >= 7 ? 45 : 0))),
      TP6: stagePct(8),
    },
    tpEstimated: true,
  };
}

const EPHEMERAL_TEACHER_SECRET = crypto.randomBytes(32).toString('hex');
const loginAttemptLog = new Map<string, { count: number; resetAt: number }>();

function getTeacherSigningSecret(): string {
  return (process.env.TEACHER_SESSION_SECRET || '').trim() || EPHEMERAL_TEACHER_SECRET;
}

function hashSecretWithSalt(value: string, saltHex?: string): { salt: string; hash: string } {
  const salt = saltHex || crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(value, salt, 64).toString('hex');
  return { salt, hash };
}

function verifySecretHash(input: string, saltHex: string, expectedHashHex: string): boolean {
  try {
    const derived = crypto.scryptSync(input, saltHex, 64);
    const expected = Buffer.from(expectedHashHex, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function timingSafeCompareStrings(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

async function readStoredTeacherAuth(): Promise<StoredTeacherAuth | null> {
  try {
    const raw = await fs.readFile(TEACHER_AUTH_FILE, 'utf-8');
    const parsed = JSON.parse(raw) as Partial<StoredTeacherAuth>;
    if (parsed.pinSalt && parsed.pinHash) {
      return parsed as StoredTeacherAuth;
    }
    return null;
  } catch {
    return null;
  }
}

async function writeStoredTeacherAuth(auth: StoredTeacherAuth): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const uniqueSuffix = `${process.pid}.${Date.now()}.${Math.random().toString(36).slice(2, 8)}`;
  const tempPath = `${TEACHER_AUTH_FILE}.${uniqueSuffix}.tmp`;
  await fs.writeFile(tempPath, JSON.stringify(auth, null, 2), { encoding: 'utf-8', mode: 0o600 });
  await fs.rename(tempPath, TEACHER_AUTH_FILE);
}

function issueTeacherToken(via: 'pin' | 'class_code'): { token: string; expiresAt: number } {
  const expiresAt = Date.now() + 8 * 60 * 60 * 1000; // 8 jam
  const payload = Buffer.from(JSON.stringify({ role: 'teacher', via, exp: expiresAt })).toString('base64url');
  const sig = crypto
    .createHmac('sha256', getTeacherSigningSecret())
    .update(payload)
    .digest('base64url');
  return { token: `${payload}.${sig}`, expiresAt };
}

function verifyTeacherToken(authHeader: string | undefined): { valid: boolean; via?: string } {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return { valid: false };
  const rawToken = authHeader.slice(7).trim();
  const parts = rawToken.split('.');
  if (parts.length !== 2) return { valid: false };
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return { valid: false };

  const expectedSig = crypto
    .createHmac('sha256', getTeacherSigningSecret())
    .update(payloadB64)
    .digest('base64url');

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

async function fetchLeaderboardFromSupabase(
  supabase: SupabaseClient
): Promise<ServerLeaderboardEntry[]> {
  const { data, error } = await supabase
    .from(SUPABASE_LEADERBOARD_TABLE)
    .select(
      'id, nama, no_absen, kelas, total_points, completed_stages_count, completed_scenes_count, collected_items_count, badges_count, hero_title, updated_at'
    )
    .order('total_points', { ascending: false })
    .order('completed_stages_count', { ascending: false })
    .order('completed_scenes_count', { ascending: false })
    .order('collected_items_count', { ascending: false })
    .order('updated_at', { ascending: true })
    .limit(500);

  if (error) {
    throw new Error(error.message);
  }

  const rows = Array.isArray(data) ? (data as SupabaseLeaderboardRow[]) : [];
  return sortLeaderboard(rows.map(rowToEntry));
}

let seededLocalToSupabase = false;

async function ensureSupabaseSeededFromLocal(supabase: SupabaseClient): Promise<void> {
  if (seededLocalToSupabase) return;
  seededLocalToSupabase = true;
  try {
    const { count, error: countError } = await supabase
      .from(SUPABASE_LEADERBOARD_TABLE)
      .select('id', { count: 'exact', head: true });

    if (countError) {
      seededLocalToSupabase = false;
      console.error('Supabase initial count check failed:', countError.message);
      return;
    }

    if ((count ?? 0) === 0) {
      const localEntries = await readLeaderboardFile();
      if (localEntries.length > 0) {
        const { error: seedError } = await supabase
          .from(SUPABASE_LEADERBOARD_TABLE)
          .upsert(localEntries.map(entryToRow), { onConflict: 'id' });
        if (seedError) {
          console.error('Supabase initial seed failed:', seedError.message);
        }
      }
    }
  } catch (err) {
    seededLocalToSupabase = false;
    console.error('Supabase seed check error:', err);
  }
}

const DEFAULT_NARRATOR_VOICE_PROFILE = {
  voiceName: 'Zephyr' as 'Zephyr' | 'Kore' | 'Puck' | 'Charon' | 'Fenrir',
  stylePrompt:
    'Warm, gentle, clear Indonesian storyteller, calm and unhurried pace, clear Bahasa Indonesia pronunciation for elementary school children',
  summary:
    'Suara narator sejarah berbahasa Indonesia yang jelas, hangat, dan mudah diikuti oleh siswa.',
};

const cachedVoiceProfile = { ...DEFAULT_NARRATOR_VOICE_PROFILE };
const ttsCache = new Map<string, string>();

function getAiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    apiVersion: 'v1beta',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  const supabase = getSupabaseClient();
  if (supabase) {
    await ensureSupabaseSeededFromLocal(supabase);
  }

  // Health check
  app.get('/api/health', async (_req, res) => {
    const db = getSupabaseClient();
    let supabaseStatus: 'not_configured' | 'connected' | 'error' = 'not_configured';
    let supabaseMessage: string | undefined;

    if (db) {
      try {
        const { error } = await db
          .from(SUPABASE_LEADERBOARD_TABLE)
          .select('id')
          .limit(1);
        if (error) {
          supabaseStatus = 'error';
          supabaseMessage = error.message;
        } else {
          supabaseStatus = 'connected';
        }
      } catch (err) {
        supabaseStatus = 'error';
        supabaseMessage = err instanceof Error ? err.message : 'Unknown connection error';
      }
    }

    res.json({
      ok: true,
      leaderboardStorage: db ? 'supabase' : 'local-file',
      supabaseStatus,
      supabaseMessage,
      voiceProfile: cachedVoiceProfile,
    });
  });

  await fs.mkdir(DATA_DIR, { recursive: true });

  // Get sorted leaderboard entries
  app.get('/api/leaderboard', async (_req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      const db = getSupabaseClient();
      if (db) {
        await ensureSupabaseSeededFromLocal(db);
        const entries = await fetchLeaderboardFromSupabase(db);
        res.json({ entries, storage: 'supabase' });
        return;
      }
      const entries = await readLeaderboardFile();
      res.json({ entries, storage: 'local-file' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      console.error('Leaderboard read error:', msg);
      res.status(500).json({ error: `Gagal memuat papan ranking pemain (${msg}).` });
    }
  });

  // Upsert player score & progress to leaderboard
  app.post('/api/leaderboard', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    try {
      const body = req.body as Partial<ServerLeaderboardEntry>;
      const nama = typeof body.nama === 'string' ? body.nama.trim().slice(0, 60) : '';
      const noAbsen = typeof body.noAbsen === 'string' ? body.noAbsen.trim().slice(0, 12) : '';
      const kelas = typeof body.kelas === 'string' ? body.kelas.trim().toUpperCase().slice(0, 20) : '';

      if (!nama || !noAbsen || !kelas) {
        res.status(400).json({ error: 'Nama, nomor absen, dan kelas wajib diisi.' });
        return;
      }

      const id =
        typeof body.id === 'string' && body.id.trim()
          ? body.id.trim().slice(0, 120)
          : `${kelas.toLowerCase()}__${noAbsen.toLowerCase()}__${nama.toLowerCase().replace(/\s+/g, '_')}`;

      const clampInt = (val: unknown, max: number) => {
        const n = typeof val === 'number' && Number.isFinite(val) ? Math.floor(val) : 0;
        return Math.max(0, Math.min(max, n));
      };

      const totalPoints = clampInt(body.totalPoints, 100000);
      const completedStagesCount = clampInt(body.completedStagesCount, 8);
      const completedScenesCount = clampInt(body.completedScenesCount, 23);
      const collectedItemsCount = clampInt(body.collectedItemsCount, 15);
      const badgesCount = clampInt(body.badgesCount, 10);
      const heroTitle =
        typeof body.heroTitle === 'string' && body.heroTitle.trim()
          ? body.heroTitle.trim().slice(0, 60)
          : undefined;
      const nowIso = new Date().toISOString();

      // Simpan rincian skor kuis & TP1-TP6 di penyimpanan sidecar guru tanpa mengubah skema Supabase
      const hasQuizOrTp = typeof body.quizScore === 'number' || (body.tpScores && typeof body.tpScores === 'object');
      if (hasQuizOrTp) {
        const rawTp = (body.tpScores || {}) as Partial<Record<TpKey, unknown>>;
        const sanitizedTp: Record<TpKey, number> = {
          TP1: clampInt(rawTp.TP1, 100),
          TP2: clampInt(rawTp.TP2, 100),
          TP3: clampInt(rawTp.TP3, 100),
          TP4: clampInt(rawTp.TP4, 100),
          TP5: clampInt(rawTp.TP5, 100),
          TP6: clampInt(rawTp.TP6, 100),
        };
        await upsertTeacherTelemetry({
          id,
          quizScore: clampInt(body.quizScore, 10000),
          tpScores: sanitizedTp,
          updatedAt: nowIso,
        });
      }

      const db = getSupabaseClient();
      if (db) {
        const { data: existingData, error: lookupError } = await db
          .from(SUPABASE_LEADERBOARD_TABLE)
          .select(
            'id, nama, no_absen, kelas, total_points, completed_stages_count, completed_scenes_count, collected_items_count, badges_count, hero_title, updated_at'
          )
          .eq('id', id)
          .maybeSingle();

        if (lookupError) {
          throw new Error(lookupError.message);
        }

        const existing = existingData ? rowToEntry(existingData as SupabaseLeaderboardRow) : null;

        const nextEntry: ServerLeaderboardEntry = {
          id,
          nama,
          noAbsen,
          kelas,
          totalPoints: existing ? Math.max(existing.totalPoints, totalPoints) : totalPoints,
          completedStagesCount: existing
            ? Math.max(existing.completedStagesCount, completedStagesCount)
            : completedStagesCount,
          completedScenesCount: existing
            ? Math.max(existing.completedScenesCount, completedScenesCount)
            : completedScenesCount,
          collectedItemsCount: existing
            ? Math.max(existing.collectedItemsCount, collectedItemsCount)
            : collectedItemsCount,
          badgesCount: existing
            ? Math.max(existing.badgesCount || 0, badgesCount)
            : badgesCount,
          heroTitle: heroTitle || existing?.heroTitle,
          updatedAt: nowIso,
        };

        const { error: upsertError } = await db
          .from(SUPABASE_LEADERBOARD_TABLE)
          .upsert(entryToRow(nextEntry), { onConflict: 'id' });

        if (upsertError) {
          throw new Error(upsertError.message);
        }

        const sorted = await fetchLeaderboardFromSupabase(db);
        res.json({ entry: nextEntry, entries: sorted, storage: 'supabase' });
        return;
      }

      const currentEntries = await readLeaderboardFile();
      const existingIdx = currentEntries.findIndex((item) => item.id === id);

      const nextEntry: ServerLeaderboardEntry = {
        id,
        nama,
        noAbsen,
        kelas,
        totalPoints:
          existingIdx >= 0 ? Math.max(currentEntries[existingIdx].totalPoints, totalPoints) : totalPoints,
        completedStagesCount:
          existingIdx >= 0
            ? Math.max(currentEntries[existingIdx].completedStagesCount, completedStagesCount)
            : completedStagesCount,
        completedScenesCount:
          existingIdx >= 0
            ? Math.max(currentEntries[existingIdx].completedScenesCount, completedScenesCount)
            : completedScenesCount,
        collectedItemsCount:
          existingIdx >= 0
            ? Math.max(currentEntries[existingIdx].collectedItemsCount, collectedItemsCount)
            : collectedItemsCount,
        badgesCount:
          existingIdx >= 0
            ? Math.max(currentEntries[existingIdx].badgesCount || 0, badgesCount)
            : badgesCount,
        heroTitle: heroTitle || (existingIdx >= 0 ? currentEntries[existingIdx].heroTitle : undefined),
        updatedAt: nowIso,
      };

      if (existingIdx >= 0) {
        currentEntries[existingIdx] = nextEntry;
      } else {
        currentEntries.push(nextEntry);
      }

      const sorted = sortLeaderboard(currentEntries);
      await writeLeaderboardFile(sorted);
      res.json({ entry: nextEntry, entries: sorted, storage: 'local-file' });
    } catch (error) {
      console.error('Leaderboard write error:', error);
      res.status(500).json({ error: 'Gagal menyimpan skor ke papan ranking.' });
    }
  });

  // --- PORTAL GURU (Dilindungi PIN Guru / Kode Kelas) ---
  app.get('/api/teacher/status', async (_req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const envPin = (process.env.TEACHER_PIN || '').trim();
    const envClassCode = (process.env.TEACHER_CLASS_CODE || '').trim();
    const stored = await readStoredTeacherAuth();
    const configured = Boolean(envPin || envClassCode || stored?.pinHash);
    res.json({
      configured,
      envManaged: Boolean(envPin || envClassCode),
      hasClassCode: Boolean(envClassCode || stored?.classCodeHash),
      requiresEnvOnVercel: false,
    });
  });

  app.post('/api/teacher/setup', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const envPin = (process.env.TEACHER_PIN || '').trim();
    const envClassCode = (process.env.TEACHER_CLASS_CODE || '').trim();
    const existing = await readStoredTeacherAuth();
    if (envPin || envClassCode || existing?.pinHash) {
      res.status(409).json({
        error: 'PIN Guru sudah dikonfigurasi. Silakan masuk menggunakan PIN Guru atau Kode Kelas.',
      });
      return;
    }

    const body = req.body as { pin?: string; classCode?: string };
    const pin = typeof body.pin === 'string' ? body.pin.trim() : '';
    const classCode = typeof body.classCode === 'string' ? body.classCode.trim() : '';

    if (pin.length < 4 || pin.length > 32) {
      res.status(400).json({ error: 'PIN Guru harus terdiri dari 4 hingga 32 karakter.' });
      return;
    }
    if (classCode && (classCode.length < 4 || classCode.length > 32)) {
      res.status(400).json({ error: 'Kode Kelas opsional harus terdiri dari 4 hingga 32 karakter.' });
      return;
    }

    const pinHashed = hashSecretWithSalt(pin);
    const classHashed = classCode ? hashSecretWithSalt(classCode.toUpperCase()) : undefined;

    await writeStoredTeacherAuth({
      pinSalt: pinHashed.salt,
      pinHash: pinHashed.hash,
      classCodeSalt: classHashed?.salt,
      classCodeHash: classHashed?.hash,
      createdAt: new Date().toISOString(),
    });

    const { token, expiresAt } = issueTeacherToken('pin');
    res.json({ ok: true, token, expiresAt, via: 'pin' });
  });

  app.post('/api/teacher/login', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const clientIp = req.ip || 'local';
    const now = Date.now();
    const attempt = loginAttemptLog.get(clientIp);
    if (attempt && attempt.resetAt > now && attempt.count >= 10) {
      res.status(429).json({
        error: 'Terlalu banyak percobaan login gagal. Coba kembali dalam beberapa menit.',
      });
      return;
    }

    const body = req.body as { credential?: string; pin?: string };
    const input = typeof body.credential === 'string'
      ? body.credential.trim()
      : typeof body.pin === 'string'
        ? body.pin.trim()
        : '';

    if (!input) {
      res.status(400).json({ error: 'Masukkan PIN Guru atau Kode Kelas.' });
      return;
    }

    const envPin = (process.env.TEACHER_PIN || '').trim();
    const envClassCode = (process.env.TEACHER_CLASS_CODE || '').trim();
    const stored = await readStoredTeacherAuth();

    if (!envPin && !envClassCode && !stored?.pinHash) {
      res.status(400).json({
        error: 'PIN Guru belum dibuat. Silakan atur PIN Guru terlebih dahulu.',
      });
      return;
    }

    let matchedVia: 'pin' | 'class_code' | null = null;
    if (envPin && timingSafeCompareStrings(input, envPin)) {
      matchedVia = 'pin';
    } else if (envClassCode && timingSafeCompareStrings(input.toUpperCase(), envClassCode.toUpperCase())) {
      matchedVia = 'class_code';
    } else if (stored) {
      if (verifySecretHash(input, stored.pinSalt, stored.pinHash)) {
        matchedVia = 'pin';
      } else if (
        stored.classCodeSalt &&
        stored.classCodeHash &&
        verifySecretHash(input.toUpperCase(), stored.classCodeSalt, stored.classCodeHash)
      ) {
        matchedVia = 'class_code';
      }
    }

    if (!matchedVia) {
      const currentAttempt = attempt && attempt.resetAt > now ? attempt : { count: 0, resetAt: now + 5 * 60 * 1000 };
      currentAttempt.count += 1;
      loginAttemptLog.set(clientIp, currentAttempt);
      res.status(401).json({ error: 'PIN Guru atau Kode Kelas tidak sesuai.' });
      return;
    }

    loginAttemptLog.delete(clientIp);
    const { token, expiresAt } = issueTeacherToken(matchedVia);
    res.json({ ok: true, token, expiresAt, via: matchedVia });
  });

  app.get('/api/teacher/students', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const authCheck = verifyTeacherToken(req.headers.authorization);
    if (!authCheck.valid) {
      res.status(401).json({ error: 'Akses ditolak. Silakan masuk dengan PIN Guru atau Kode Kelas.' });
      return;
    }

    try {
      const db = getSupabaseClient();
      const baseEntries = db
        ? await fetchLeaderboardFromSupabase(db)
        : await readLeaderboardFile();
      const telemetryMap = await readTeacherTelemetryMap();

      const students = baseEntries.map((entry) => {
        const extra = estimateTeacherFields(entry, telemetryMap[entry.id]);
        return {
          ...entry,
          quizScore: extra.quizScore,
          tpScores: extra.tpScores,
          tpEstimated: extra.tpEstimated,
        };
      });

      res.json({
        students,
        storage: db ? 'supabase' : 'local-file',
        via: authCheck.via,
      });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      console.error('Teacher students read error:', msg);
      res.status(500).json({ error: `Gagal memuat rekap siswa (${msg}).` });
    }
  });

  // Unified /api/teacher endpoint for parity with Vercel serverless /api/teacher.ts
  app.get('/api/teacher', async (req, res) => {
    const action = typeof req.query.action === 'string' ? req.query.action.trim() : '';
    if (action === 'status') {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      const envPin = (process.env.TEACHER_PIN || '').trim();
      const envClassCode = (process.env.TEACHER_CLASS_CODE || '').trim();
      const stored = await readStoredTeacherAuth();
      const configured = Boolean(envPin || envClassCode || stored?.pinHash);
      res.json({
        configured,
        envManaged: Boolean(envPin || envClassCode),
        hasClassCode: Boolean(envClassCode || stored?.classCodeHash),
        requiresEnvOnVercel: false,
      });
      return;
    }

    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const authCheck = verifyTeacherToken(req.headers.authorization);
    if (!authCheck.valid) {
      res.status(401).json({ error: 'Akses ditolak. Silakan masuk dengan PIN Guru atau Kode Kelas.' });
      return;
    }

    try {
      const db = getSupabaseClient();
      const baseEntries = db ? await fetchLeaderboardFromSupabase(db) : await readLeaderboardFile();
      const telemetryMap = await readTeacherTelemetryMap();
      const students = baseEntries.map((entry) => {
        const extra = estimateTeacherFields(entry, telemetryMap[entry.id]);
        return {
          ...entry,
          quizScore: extra.quizScore,
          tpScores: extra.tpScores,
          tpEstimated: extra.tpEstimated,
        };
      });
      res.json({ students, storage: db ? 'supabase' : 'local-file', via: authCheck.via });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      res.status(500).json({ error: `Gagal memuat rekap siswa (${msg}).` });
    }
  });

  app.post('/api/teacher', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const body = req.body as { action?: string; pin?: string; classCode?: string; credential?: string };
    const action = body.action || 'login';

    if (action === 'setup') {
      const envPin = (process.env.TEACHER_PIN || '').trim();
      const envClassCode = (process.env.TEACHER_CLASS_CODE || '').trim();
      const existing = await readStoredTeacherAuth();
      if (envPin || envClassCode || existing?.pinHash) {
        res.status(409).json({
          error: 'PIN Guru sudah dikonfigurasi. Silakan masuk menggunakan PIN Guru atau Kode Kelas.',
        });
        return;
      }

      const pin = typeof body.pin === 'string' ? body.pin.trim() : '';
      const classCode = typeof body.classCode === 'string' ? body.classCode.trim() : '';
      if (pin.length < 4 || pin.length > 32) {
        res.status(400).json({ error: 'PIN Guru harus terdiri dari 4 hingga 32 karakter.' });
        return;
      }
      if (classCode && (classCode.length < 4 || classCode.length > 32)) {
        res.status(400).json({ error: 'Kode Kelas opsional harus terdiri dari 4 hingga 32 karakter.' });
        return;
      }

      const pinHashed = hashSecretWithSalt(pin);
      const classHashed = classCode ? hashSecretWithSalt(classCode.toUpperCase()) : undefined;
      await writeStoredTeacherAuth({
        pinSalt: pinHashed.salt,
        pinHash: pinHashed.hash,
        classCodeSalt: classHashed?.salt,
        classCodeHash: classHashed?.hash,
        createdAt: new Date().toISOString(),
      });
      const { token, expiresAt } = issueTeacherToken('pin');
      res.json({ ok: true, token, expiresAt, via: 'pin' });
      return;
    }

    const clientIp = req.ip || 'local';
    const now = Date.now();
    const attempt = loginAttemptLog.get(clientIp);
    if (attempt && attempt.resetAt > now && attempt.count >= 10) {
      res.status(429).json({
        error: 'Terlalu banyak percobaan login gagal. Coba kembali dalam beberapa menit.',
      });
      return;
    }

    const input = typeof body.credential === 'string'
      ? body.credential.trim()
      : typeof body.pin === 'string'
        ? body.pin.trim()
        : '';

    if (!input) {
      res.status(400).json({ error: 'Masukkan PIN Guru atau Kode Kelas.' });
      return;
    }

    const envPin = (process.env.TEACHER_PIN || '').trim();
    const envClassCode = (process.env.TEACHER_CLASS_CODE || '').trim();
    const stored = await readStoredTeacherAuth();

    if (!envPin && !envClassCode && !stored?.pinHash) {
      res.status(400).json({
        error: 'PIN Guru belum dibuat. Silakan atur PIN Guru terlebih dahulu.',
      });
      return;
    }

    let matchedVia: 'pin' | 'class_code' | null = null;
    if (envPin && timingSafeCompareStrings(input, envPin)) {
      matchedVia = 'pin';
    } else if (envClassCode && timingSafeCompareStrings(input.toUpperCase(), envClassCode.toUpperCase())) {
      matchedVia = 'class_code';
    } else if (stored) {
      if (verifySecretHash(input, stored.pinSalt, stored.pinHash)) {
        matchedVia = 'pin';
      } else if (
        stored.classCodeSalt &&
        stored.classCodeHash &&
        verifySecretHash(input.toUpperCase(), stored.classCodeSalt, stored.classCodeHash)
      ) {
        matchedVia = 'class_code';
      }
    }

    if (!matchedVia) {
      const currentAttempt = attempt && attempt.resetAt > now ? attempt : { count: 0, resetAt: now + 5 * 60 * 1000 };
      currentAttempt.count += 1;
      loginAttemptLog.set(clientIp, currentAttempt);
      res.status(401).json({ error: 'PIN Guru atau Kode Kelas tidak sesuai.' });
      return;
    }

    loginAttemptLog.delete(clientIp);
    const { token, expiresAt } = issueTeacherToken(matchedVia);
    res.json({ ok: true, token, expiresAt, via: matchedVia });
  });

  // --- PRETEST & POSTTEST TERINTEGRASI KODE SESI ---
  app.get('/api/assessments', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const action = typeof req.query.action === 'string' ? req.query.action.trim() : '';

    if (action === 'verify-session') {
      const code = sanitizeSessionCode(req.query.code);
      if (!code || code.length < 3) {
        res.status(400).json({
          valid: false,
          error: 'Masukkan Kode Sesi minimal 3 karakter (contoh: SESI-MANDIRI).',
        });
        return;
      }

      const sessions = await readAssessmentSessionsFile();
      const matched = sessions.find((s) => s.code === code);
      if (matched) {
        if (!matched.active) {
          res.json({
            valid: false,
            error: `Sesi "${code}" saat ini sedang ditutup oleh guru.`,
          });
          return;
        }
        res.json({ valid: true, session: matched });
        return;
      }

      const builtin = resolveBuiltinAssessmentSession(code);
      if (builtin) {
        res.json({ valid: true, session: builtin });
        return;
      }

      res.json({
        valid: false,
        error: `Kode Sesi "${code}" belum terdaftar. Periksa kembali kode dari guru atau gunakan SESI-MANDIRI.`,
      });
      return;
    }

    if (action === 'teacher-list') {
      const authCheck = verifyTeacherToken(req.headers.authorization);
      if (!authCheck.valid) {
        res.status(401).json({ error: 'Akses ditolak. Silakan masuk melalui Portal Guru.' });
        return;
      }
      const [sessions, attempts] = await Promise.all([
        readAssessmentSessionsFile(),
        readAssessmentAttemptsFile(),
      ]);
      res.json({ sessions, attempts });
      return;
    }

    res.status(400).json({ error: 'Parameter action tidak dikenali.' });
  });

  app.post('/api/assessments', async (req, res) => {
    res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
    const body = req.body as {
      action?: string;
      code?: string;
      title?: string;
      className?: string;
      durationMinutes?: number;
      active?: boolean;
      attempt?: Partial<AssessmentAttempt>;
    };
    const action = body.action || 'submit';

    if (action === 'create-session') {
      const authCheck = verifyTeacherToken(req.headers.authorization);
      if (!authCheck.valid) {
        res.status(401).json({ error: 'Akses ditolak. Token guru tidak valid.' });
        return;
      }

      const code = sanitizeSessionCode(body.code);
      const title = typeof body.title === 'string' ? body.title.trim().slice(0, 80) : '';
      const className =
        typeof body.className === 'string' ? body.className.trim().toUpperCase().slice(0, 24) : undefined;
      const durationMinutes = clampAssessmentInt(body.durationMinutes, 5, 60, 15);

      if (code.length < 3) {
        res.status(400).json({ error: 'Kode Sesi minimal 3 karakter huruf/angka.' });
        return;
      }

      const sessions = await readAssessmentSessionsFile();
      const nextSession: AssessmentSessionConfig = {
        code,
        title: title || `Evaluasi ${code}`,
        className: className || undefined,
        durationMinutes,
        active: true,
        createdAt: new Date().toISOString(),
        source: 'teacher',
      };

      const existingIdx = sessions.findIndex((s) => s.code === code);
      if (existingIdx >= 0) {
        sessions[existingIdx] = nextSession;
      } else {
        sessions.unshift(nextSession);
      }

      await writeAssessmentSessionsFile(sessions);
      res.json({ ok: true, session: nextSession, sessions });
      return;
    }

    if (action === 'toggle-session') {
      const authCheck = verifyTeacherToken(req.headers.authorization);
      if (!authCheck.valid) {
        res.status(401).json({ error: 'Akses ditolak. Token guru tidak valid.' });
        return;
      }

      const code = sanitizeSessionCode(body.code);
      const sessions = await readAssessmentSessionsFile();
      const target = sessions.find((s) => s.code === code);
      if (!target) {
        res.status(404).json({ error: 'Kode Sesi tidak ditemukan.' });
        return;
      }
      target.active = typeof body.active === 'boolean' ? body.active : !target.active;
      await writeAssessmentSessionsFile(sessions);
      res.json({ ok: true, session: target, sessions });
      return;
    }

    if (action === 'submit') {
      const raw = body.attempt;
      if (!raw || typeof raw !== 'object') {
        res.status(400).json({ error: 'Data hasil tes tidak valid.' });
        return;
      }

      const nama = typeof raw.nama === 'string' ? raw.nama.trim().slice(0, 60) : '';
      const noAbsen = typeof raw.noAbsen === 'string' ? raw.noAbsen.trim().slice(0, 12) : '';
      const kelas = typeof raw.kelas === 'string' ? raw.kelas.trim().toUpperCase().slice(0, 20) : '';
      const sessionCode = sanitizeSessionCode(raw.sessionCode) || 'SESI-MANDIRI';
      const kind = raw.kind === 'posttest' ? 'posttest' : 'pretest';

      if (!nama || !kelas) {
        res.status(400).json({ error: 'Identitas siswa wajib diisi sebelum mengumpulkan tes.' });
        return;
      }

      const nowIso = new Date().toISOString();
      const submittedAt = normalizeAssessmentIso(raw.submittedAt, nowIso);
      const startedAt = normalizeAssessmentIso(raw.startedAt, submittedAt);

      const rawTp = (raw.tpScores || {}) as Partial<Record<TpKey, unknown>>;
      const tpScores: Record<TpKey, number> = {
        TP1: clampAssessmentInt(rawTp.TP1, 0, 100, 0),
        TP2: clampAssessmentInt(rawTp.TP2, 0, 100, 0),
        TP3: clampAssessmentInt(rawTp.TP3, 0, 100, 0),
        TP4: clampAssessmentInt(rawTp.TP4, 0, 100, 0),
        TP5: clampAssessmentInt(rawTp.TP5, 0, 100, 0),
        TP6: clampAssessmentInt(rawTp.TP6, 0, 100, 0),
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
          ? raw.answers.slice(0, 20).map((a) => clampAssessmentInt(a, -1, 3, -1))
          : [],
        scorePercent: clampAssessmentInt(raw.scorePercent, 0, 100, 0),
        correctCount: clampAssessmentInt(raw.correctCount, 0, 20, 0),
        totalQuestions: 20,
        tpScores,
        startedAt,
        submittedAt,
        durationSeconds: clampAssessmentInt(raw.durationSeconds, 0, 7200, 0),
        autoSubmitted: Boolean(raw.autoSubmitted),
      };

      const attempts = await readAssessmentAttemptsFile();
      const updated = [safeAttempt, ...attempts.filter((item) => item.id !== safeAttempt.id)].slice(0, 1500);
      await writeAssessmentAttemptsFile(updated);
      res.json({ ok: true, attempt: safeAttempt });
      return;
    }

    res.status(400).json({ error: 'Aksi tidak valid.' });
  });

  // Synthesize Indonesian narration with standard storyteller voice
  app.post('/api/narrate', async (req, res) => {
    try {
      const { text, styleOverride, voiceNameOverride } = req.body as {
        text?: string;
        styleOverride?: string;
        voiceNameOverride?: string;
      };

      if (!text || !text.trim()) {
        res.status(400).json({ error: 'Teks narasi tidak boleh kosong.' });
        return;
      }

      const ai = getAiClient();
      if (!ai) {
        res.status(500).json({
          error: 'GEMINI_API_KEY belum tersedia di server. Periksa panel Settings > Secrets.',
        });
        return;
      }

      const voiceName = voiceNameOverride || cachedVoiceProfile.voiceName;
      const style = styleOverride || cachedVoiceProfile.stylePrompt;
      const cacheKey = `${voiceName}::${style}::${text.trim()}`;

      const cached = ttsCache.get(cacheKey);
      if (cached) {
        res.json({ audioBase64: cached, mimeType: 'audio/wav', cached: true, profile: cachedVoiceProfile });
        return;
      }

      const response = await ai.models.generateContent({
        model: 'gemini-3.8-flash-tts',
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: text.trim(),
                speechMetadata: {
                  style,
                },
              },
            ],
          },
        ],
        config: {
          responseModalities: ['AUDIO'],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (!base64Audio) {
        res.status(502).json({ error: 'Model TTS tidak mengembalikan data audio.' });
        return;
      }

      if (ttsCache.size > 80) {
        const firstKey = ttsCache.keys().next().value;
        if (firstKey) ttsCache.delete(firstKey);
      }
      ttsCache.set(cacheKey, base64Audio);

      res.json({
        audioBase64: base64Audio,
        mimeType: 'audio/wav',
        cached: false,
        profile: cachedVoiceProfile,
      });
    } catch (error) {
      console.error('Narrate TTS error:', error);
      res.status(500).json({
        error: error instanceof Error ? error.message : 'Gagal membuat suara narasi.',
      });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  const PORT = process.env.NODE_ENV === 'production' ? Number(process.env.PORT) || 3000 : 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
