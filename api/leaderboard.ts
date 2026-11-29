import type { IncomingMessage, ServerResponse } from 'http';
import {
  entryToRow,
  fetchLeaderboardFromSupabase,
  getSupabaseClient,
  readJsonBody,
  rowToEntry,
  sendJson,
  ServerLeaderboardEntry,
  SUPABASE_LEADERBOARD_TABLE,
} from './_lib/supabaseLeaderboard';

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

      const existing = existingData
        ? rowToEntry(existingData as Parameters<typeof rowToEntry>[0])
        : null;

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
