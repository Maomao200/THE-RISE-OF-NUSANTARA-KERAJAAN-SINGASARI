import type { IncomingMessage, ServerResponse } from 'http';
import { GoogleGenAI } from '@google/genai';

const DEFAULT_NARRATOR_VOICE_PROFILE = {
  voiceName: 'Zephyr' as 'Zephyr' | 'Kore' | 'Puck' | 'Charon' | 'Fenrir',
  stylePrompt:
    'Warm, gentle, clear Indonesian storyteller, calm and unhurried pace, clear Bahasa Indonesia pronunciation for elementary school children',
  summary:
    'Suara narator sejarah berbahasa Indonesia yang jelas, hangat, dan mudah diikuti oleh siswa.',
};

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
  if ((req.method || 'GET').toUpperCase() !== 'POST') {
    sendJson(res, 405, { error: 'Method not allowed' });
    return;
  }

  try {
    const { text, styleOverride, voiceNameOverride } = await readJsonBody<{
      text?: string;
      styleOverride?: string;
      voiceNameOverride?: string;
    }>(req);

    if (!text || !text.trim()) {
      sendJson(res, 400, { error: 'Teks narasi tidak boleh kosong.' });
      return;
    }

    const apiKey = (process.env.GEMINI_API_KEY || '').trim();
    if (!apiKey) {
      sendJson(res, 500, {
        error: 'GEMINI_API_KEY belum tersedia di Environment Variables Vercel.',
      });
      return;
    }

    const ai = new GoogleGenAI({ apiKey, apiVersion: 'v1beta' });
    const voiceName = voiceNameOverride || DEFAULT_NARRATOR_VOICE_PROFILE.voiceName;
    const style = styleOverride || DEFAULT_NARRATOR_VOICE_PROFILE.stylePrompt;

    const response = await ai.models.generateContent({
      model: 'gemini-3.8-flash-tts',
      contents: [
        {
          role: 'user',
          parts: [
            {
              text: text.trim(),
              speechMetadata: { style },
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
      sendJson(res, 502, { error: 'Model TTS tidak mengembalikan data audio.' });
      return;
    }

    sendJson(res, 200, {
      audioBase64: base64Audio,
      mimeType: 'audio/wav',
      cached: false,
      profile: DEFAULT_NARRATOR_VOICE_PROFILE,
    });
  } catch (error) {
    const msg = error instanceof Error ? error.message : 'Gagal membuat suara narasi.';
    console.error('Vercel narrate TTS error:', msg);
    sendJson(res, 500, { error: msg });
  }
}
