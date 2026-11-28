import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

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
