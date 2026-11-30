import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { LeaderboardEntry } from '../types/game';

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

let cachedClient: SupabaseClient | null | undefined;

function getViteSupabaseConfig(): { url: string; anonKey: string } | null {
  const rawUrl = (import.meta.env.VITE_SUPABASE_URL || '').trim();
  const rawKey = (
    import.meta.env.VITE_SUPABASE_ANON_KEY ||
    import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY ||
    ''
  ).trim();

  if (!rawUrl || !rawKey) return null;

  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const url =
      parsed.hostname.endsWith('.supabase.co') || parsed.hostname.endsWith('.supabase.in')
        ? parsed.origin
        : `${parsed.origin}${parsed.pathname.replace(/\/+$/, '')}`;
    return { url, anonKey: rawKey };
  } catch {
    return null;
  }
}

function getClient(): SupabaseClient | null {
  if (cachedClient !== undefined) return cachedClient;
  const cfg = getViteSupabaseConfig();
  if (!cfg) {
    cachedClient = null;
    return null;
  }
  cachedClient = createClient(cfg.url, cfg.anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
  return cachedClient;
}

export function isViteSupabaseConfigured(): boolean {
  return getClient() !== null;
}

function sortLeaderboard(entries: LeaderboardEntry[]): LeaderboardEntry[] {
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

function rowToEntry(row: SupabaseLeaderboardRow): LeaderboardEntry {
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

export async function fetchLeaderboardViaViteClient(): Promise<LeaderboardEntry[]> {
  const client = getClient();
  if (!client) {
    throw new Error('Variabel Vite Supabase (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) belum diatur.');
  }

  const { data, error } = await client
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

export async function upsertLeaderboardViaViteClient(payload: {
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
}): Promise<LeaderboardEntry[]> {
  const client = getClient();
  if (!client) {
    throw new Error('Variabel Vite Supabase (VITE_SUPABASE_URL & VITE_SUPABASE_ANON_KEY) belum diatur.');
  }

  const clampInt = (val: number, max: number) =>
    Math.max(0, Math.min(max, Number.isFinite(val) ? Math.floor(val) : 0));

  const { data: existingData, error: lookupError } = await client
    .from(SUPABASE_LEADERBOARD_TABLE)
    .select(
      'id, nama, no_absen, kelas, total_points, completed_stages_count, completed_scenes_count, collected_items_count, badges_count, hero_title, updated_at'
    )
    .eq('id', payload.id)
    .maybeSingle();

  if (lookupError) {
    throw new Error(lookupError.message);
  }

  const existing = existingData ? rowToEntry(existingData as SupabaseLeaderboardRow) : null;
  const nowIso = new Date().toISOString();

  const row: SupabaseLeaderboardRow = {
    id: payload.id.trim().slice(0, 120),
    nama: payload.nama.trim().slice(0, 60),
    no_absen: payload.noAbsen.trim().slice(0, 12),
    kelas: payload.kelas.trim().toUpperCase().slice(0, 20),
    total_points: Math.max(existing?.totalPoints || 0, clampInt(payload.totalPoints, 100000)),
    completed_stages_count: Math.max(
      existing?.completedStagesCount || 0,
      clampInt(payload.completedStagesCount, 8)
    ),
    completed_scenes_count: Math.max(
      existing?.completedScenesCount || 0,
      clampInt(payload.completedScenesCount, 23)
    ),
    collected_items_count: Math.max(
      existing?.collectedItemsCount || 0,
      clampInt(payload.collectedItemsCount, 15)
    ),
    badges_count: Math.max(existing?.badgesCount || 0, clampInt(payload.badgesCount || 0, 10)),
    hero_title: payload.heroTitle?.trim().slice(0, 60) || existing?.heroTitle || null,
    updated_at: nowIso,
  };

  const { error: upsertError } = await client
    .from(SUPABASE_LEADERBOARD_TABLE)
    .upsert(row, { onConflict: 'id' });

  if (upsertError) {
    throw new Error(upsertError.message);
  }

  return fetchLeaderboardViaViteClient();
}
