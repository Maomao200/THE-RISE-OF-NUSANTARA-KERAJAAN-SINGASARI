import type { IncomingMessage, ServerResponse } from 'http';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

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

async function readJsonBody<T>(req: IncomingMessage & { body?: unknown }): Promise<T> {
  if (req.body && typeof req.body === 'object') {
    return req.body as T;
  }
  if (typeof req.body === 'string' && req.body.trim()) {
    return JSON.parse(req.body) as T;
  }

  const chunks: Buffer[] = [];
  let totalBytes = 0;
  const maxBytes = 1024 * 1024;

  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    totalBytes += buf.length;
    if (totalBytes > maxBytes) {
      throw new Error('Payload terlalu besar.');
    }
    chunks.push(buf);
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
  const db = getSupabaseClient();

  if (!db) {
    sendJson(res, 500, {
      error:
        'SUPABASE_URL dan SUPABASE_SERVICE_ROLE_KEY belum diatur di Environment Variables Vercel.',
    });
    return;
  }

  if (method === 'GET') {
    try {
      const entries = await fetchLeaderboardFromSupabase(db);
      sendJson(res, 200, { entries, storage: 'supabase' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      console.error('Vercel leaderboard read error:', msg);
      sendJson(res, 500, { error: `Gagal memuat papan ranking pemain (${msg}).` });
    }
    return;
  }

  if (method === 'POST') {
    try {
      const body = await readJsonBody<Partial<ServerLeaderboardEntry>>(req);
      const nama = typeof body.nama === 'string' ? body.nama.trim().slice(0, 60) : '';
      const noAbsen = typeof body.noAbsen === 'string' ? body.noAbsen.trim().slice(0, 12) : '';
      const kelas = typeof body.kelas === 'string' ? body.kelas.trim().toUpperCase().slice(0, 20) : '';

      if (!nama || !noAbsen || !kelas) {
        sendJson(res, 400, { error: 'Nama, nomor absen, dan kelas wajib diisi.' });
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
      sendJson(res, 200, { entry: nextEntry, entries: sorted, storage: 'supabase' });
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unknown error';
      console.error('Vercel leaderboard write error:', msg);
      sendJson(res, 500, { error: `Gagal menyimpan skor ke papan ranking (${msg}).` });
    }
    return;
  }

  sendJson(res, 405, { error: 'Method not allowed' });
}
