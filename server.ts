import 'dotenv/config';
import express from 'express';
import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DATA_DIR = path.resolve(__dirname, 'data');
const LEADERBOARD_FILE = path.join(DATA_DIR, 'leaderboard.json');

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

  // Health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, voiceProfile: cachedVoiceProfile });
  });

  await fs.mkdir(DATA_DIR, { recursive: true });

  // Get sorted leaderboard entries
  app.get('/api/leaderboard', async (_req, res) => {
    try {
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
      const entries = await readLeaderboardFile();
      res.json({ entries });
    } catch (error) {
      console.error('Leaderboard read error:', error);
      res.status(500).json({ error: 'Gagal memuat papan ranking pemain.' });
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
      res.json({ entry: nextEntry, entries: sorted });
    } catch (error) {
      console.error('Leaderboard write error:', error);
      res.status(500).json({ error: 'Gagal menyimpan skor ke papan ranking.' });
    }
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

  const PORT = 3000;
  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
