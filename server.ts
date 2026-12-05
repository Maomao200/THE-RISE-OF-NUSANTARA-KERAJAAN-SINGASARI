import 'dotenv/config';
import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { handleTeacherLogin, handleTeacherRekap } from './api/_lib/teacherPortal';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');
const SUPABASE_LEADERBOARD_TABLE = 'leaderboard';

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
  updatedAt: string;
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

  // Teacher portal: PIN login and class recap
  app.post('/api/teacher/login', (req, res) => {
    void handleTeacherLogin(req, res);
  });
  app.get('/api/teacher/rekap', (req, res) => {
    void handleTeacherRekap(req, res);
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
