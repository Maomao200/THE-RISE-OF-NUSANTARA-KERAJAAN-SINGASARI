import type { IncomingMessage, ServerResponse } from 'http';
import { createClient, SupabaseClient } from '@supabase/supabase-js';

const SUPABASE_LEADERBOARD_TABLE = 'leaderboard';

const DEFAULT_VOICE_PROFILE = {
  voiceName: 'Zephyr' as const,
  stylePrompt:
    'Warm, gentle, clear Indonesian storyteller, calm and unhurried pace, clear Bahasa Indonesia pronunciation for elementary school children',
  summary:
    'Suara narator sejarah berbahasa Indonesia yang jelas, hangat, dan mudah diikuti oleh siswa.',
};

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

function sendJson(res: ServerResponse, statusCode: number, data: unknown): void {
  res.statusCode = statusCode;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  res.end(JSON.stringify(data));
}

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
