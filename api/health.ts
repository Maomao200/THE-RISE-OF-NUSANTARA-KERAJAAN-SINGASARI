import type { IncomingMessage, ServerResponse } from 'http';
import {
  getSupabaseClient,
  sendJson,
  SUPABASE_LEADERBOARD_TABLE,
} from './_lib/supabaseLeaderboard';

const DEFAULT_VOICE_PROFILE = {
  voiceName: 'Zephyr' as const,
  stylePrompt:
    'Warm, gentle, clear Indonesian storyteller, calm and unhurried pace, clear Bahasa Indonesia pronunciation for elementary school children',
  summary:
    'Suara narator sejarah berbahasa Indonesia yang jelas, hangat, dan mudah diikuti oleh siswa.',
};

export default async function handler(_req: IncomingMessage, res: ServerResponse) {
  const db = getSupabaseClient();
  let supabaseStatus: 'not_configured' | 'connected' | 'error' = 'not_configured';
  let supabaseMessage: string | undefined;

  if (db) {
    try {
      const { error } = await db.from(SUPABASE_LEADERBOARD_TABLE).select('id').limit(1);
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

  sendJson(res, 200, {
    ok: true,
    leaderboardStorage: db ? 'supabase' : 'not_configured',
    supabaseStatus,
    supabaseMessage,
    voiceProfile: DEFAULT_VOICE_PROFILE,
  });
}
