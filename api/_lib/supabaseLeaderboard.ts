import type { IncomingMessage, ServerResponse } from 'http';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

export const SUPABASE_LEADERBOARD_TABLE = 'leaderboard';

export interface ServerLeaderboardEntry {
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

export function sortLeaderboard(entries: ServerLeaderboardEntry[]): ServerLeaderboardEntry[] {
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

export function rowToEntry(row: SupabaseLeaderboardRow): ServerLeaderboardEntry {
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

export function entryToRow(entry: ServerLeaderboardEntry): SupabaseLeaderboardRow {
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

export function getSupabaseClient(): SupabaseClient | null {
  const rawUrl = (process.env.SUPABASE_URL || '').trim();
  const rawKey = (
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY ||
    ''
  ).trim();

  if (!rawUrl || !rawKey) {
    return null;
  }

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

export async function fetchLeaderboardFromSupabase(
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

export async function readJsonBody<T>(req: IncomingMessage & { body?: unknown }): Promise<T> {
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

export function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.end(JSON.stringify(data));
}
