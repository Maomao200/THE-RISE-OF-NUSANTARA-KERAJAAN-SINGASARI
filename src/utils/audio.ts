import { AudioSettings, VoiceProfile } from '../types/game';

export type NarrationStatus = 'idle' | 'loading' | 'playing' | 'error';

export interface NarrationState {
  status: NarrationStatus;
  sourceLabel?: string;
  errorMessage?: string;
}

class NusantaraAudioEngine {
  private ctx: AudioContext | null = null;
  private bgmTimer: number | null = null;
  private tenseTimer: number | null = null;
  private tenseIntroTimer: number | null = null;
  private stepIndex = 0;
  private currentAudio: HTMLAudioElement | null = null;
  private currentObjectUrl: string | null = null;
  private ttsClientCache = new Map<string, string>();
  private activeAbortController: AbortController | null = null;
  private narrationListeners = new Set<(state: NarrationState) => void>();

  private settings: AudioSettings = {
    bgmEnabled: false,
    sfxEnabled: true,
    narrationEnabled: true,
    narrationSource: 'ai',
    volume: 0.7,
  };

  private voiceProfile: VoiceProfile = {
    voiceName: 'Zephyr',
    stylePrompt:
      'Warm, gentle, clear Indonesian storyteller, calm and unhurried pace, clear Bahasa Indonesia pronunciation for elementary school children',
    summary:
      'Suara narator sejarah berbahasa Indonesia yang jelas, hangat, dan mudah diikuti oleh siswa.',
  };

  public subscribeNarration(listener: (state: NarrationState) => void): () => void {
    this.narrationListeners.add(listener);
    return () => {
      this.narrationListeners.delete(listener);
    };
  }

  private emitNarration(state: NarrationState) {
    this.narrationListeners.forEach((fn) => fn(state));
  }

  public getVoiceProfile(): VoiceProfile {
    return this.voiceProfile;
  }

  public setVoiceProfile(profile: VoiceProfile) {
    this.voiceProfile = profile;
    this.ttsClientCache.clear();
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public updateSettings(next: AudioSettings) {
    const prevBgm = this.settings.bgmEnabled;
    this.settings = next;
    if (this.currentAudio) {
      this.currentAudio.volume = Math.min(1, Math.max(0.1, next.volume));
    }
    if (next.bgmEnabled && !prevBgm) {
      this.startBgm();
    } else if (!next.bgmEnabled && prevBgm) {
      this.stopBgm();
    }
    if (!next.narrationEnabled) {
      this.stopNarration();
    }
    if (!next.sfxEnabled) {
      this.stopTenseAmbience();
    }
  }

  public startBgm() {
    if (!this.settings.bgmEnabled) return;
    if (this.bgmTimer !== null) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const melody = [
      293.66, 329.63, 349.23, 440.0, 466.16, 440.0, 349.23, 329.63, 293.66, 440.0, 587.33, 440.0,
    ];
    const bass = [146.83, 146.83, 174.61, 174.61, 220.0, 220.0, 174.61, 146.83];

    this.bgmTimer = window.setInterval(() => {
      if (!this.settings.bgmEnabled) return;
      const c = this.ensureContext();
      if (!c) return;

      const now = c.currentTime;
      const note = melody[this.stepIndex % melody.length];
      const masterVol = Math.max(0.02, this.settings.volume * 0.11);

      const osc = c.createOscillator();
      const gain = c.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(note, now);
      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(masterVol, now + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + 0.85);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.9);

      if (this.stepIndex % 2 === 0) {
        const bNote = bass[(this.stepIndex / 2) % bass.length];
        const bOsc = c.createOscillator();
        const bGain = c.createGain();
        bOsc.type = 'triangle';
        bOsc.frequency.setValueAtTime(bNote, now);
        bGain.gain.setValueAtTime(0.001, now);
        bGain.gain.exponentialRampToValueAtTime(masterVol * 0.42, now + 0.05);
        bGain.gain.exponentialRampToValueAtTime(0.0008, now + 1.3);
        bOsc.connect(bGain);
        bGain.connect(c.destination);
        bOsc.start(now);
        bOsc.stop(now + 1.35);
      }

      this.stepIndex++;
    }, 620);
  }

  public stopBgm() {
    if (this.bgmTimer !== null) {
      window.clearInterval(this.bgmTimer);
      this.bgmTimer = null;
    }
  }

  public playSfx(
    type:
      | 'click'
      | 'collect'
      | 'correct'
      | 'wrong'
      | 'sword'
      | 'forge'
      | 'meteor'
      | 'victory'
      | 'wind'
      | 'baby_cry'
      | 'thunder'
      | 'tension'
  ) {
    if (!this.settings.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const vol = Math.max(0.05, this.settings.volume * 0.25);

    if (type === 'click') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(680, now + 0.06);
      gain.gain.setValueAtTime(vol * 0.6, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.09);
    } else if (type === 'baby_cry') {
      [0, 0.36].forEach((offset) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(560, now + offset);
        osc.frequency.exponentialRampToValueAtTime(740, now + offset + 0.09);
        osc.frequency.exponentialRampToValueAtTime(510, now + offset + 0.28);
        gain.gain.setValueAtTime(0.001, now + offset);
        gain.gain.linearRampToValueAtTime(vol * 0.48, now + offset + 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.3);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + offset);
        osc.stop(now + offset + 0.31);
      });
    } else if (type === 'collect' || type === 'correct') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(vol * 0.8, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.28);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.3);
      });
    } else if (type === 'wrong') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.linearRampToValueAtTime(150, now + 0.22);
      gain.gain.setValueAtTime(vol * 0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.26);
    } else if (type === 'forge') {
      [880, 1320, 1760].forEach((freq) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(vol * 0.5, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.46);
      });
    } else if (type === 'sword') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(920, now);
      osc.frequency.exponentialRampToValueAtTime(240, now + 0.16);
      gain.gain.setValueAtTime(vol * 0.45, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.19);
    } else if (type === 'meteor' || type === 'wind') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(type === 'meteor' ? 760 : 320, now);
      osc.frequency.exponentialRampToValueAtTime(type === 'meteor' ? 140 : 480, now + 0.45);
      gain.gain.setValueAtTime(vol * 0.5, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.5);
    } else if (type === 'victory') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.1);
        gain.gain.setValueAtTime(vol * 0.85, now + i * 0.1);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.1 + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.1);
        osc.stop(now + i * 0.1 + 0.46);
      });
    } else if (type === 'thunder') {
      // Initial sharp lightning crackle + deep rolling thunder rumble
      const bufferSize = Math.floor(ctx.sampleRate * 1.45);
      const noiseBuffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const output = noiseBuffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        output[i] = Math.random() * 2 - 1;
      }

      const crack = ctx.createBufferSource();
      crack.buffer = noiseBuffer;
      const crackFilter = ctx.createBiquadFilter();
      crackFilter.type = 'bandpass';
      crackFilter.frequency.setValueAtTime(1600, now);
      crackFilter.Q.setValueAtTime(1.1, now);
      const crackGain = ctx.createGain();
      crackGain.gain.setValueAtTime(vol * 0.72, now);
      crackGain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
      crack.connect(crackFilter);
      crackFilter.connect(crackGain);
      crackGain.connect(ctx.destination);
      crack.start(now);
      crack.stop(now + 0.24);

      const rumble = ctx.createBufferSource();
      rumble.buffer = noiseBuffer;
      const rumbleFilter = ctx.createBiquadFilter();
      rumbleFilter.type = 'lowpass';
      rumbleFilter.frequency.setValueAtTime(480, now + 0.05);
      rumbleFilter.frequency.exponentialRampToValueAtTime(85, now + 1.4);
      const rumbleGain = ctx.createGain();
      rumbleGain.gain.setValueAtTime(0.001, now);
      rumbleGain.gain.linearRampToValueAtTime(vol * 0.65, now + 0.12);
      rumbleGain.gain.exponentialRampToValueAtTime(0.001, now + 1.42);
      rumble.connect(rumbleFilter);
      rumbleFilter.connect(rumbleGain);
      rumbleGain.connect(ctx.destination);
      rumble.start(now);
      rumble.stop(now + 1.45);

      const subOsc = ctx.createOscillator();
      const subGain = ctx.createGain();
      subOsc.type = 'triangle';
      subOsc.frequency.setValueAtTime(88, now + 0.06);
      subOsc.frequency.exponentialRampToValueAtTime(36, now + 1.15);
      subGain.gain.setValueAtTime(0.001, now);
      subGain.gain.linearRampToValueAtTime(vol * 0.42, now + 0.12);
      subGain.gain.exponentialRampToValueAtTime(0.001, now + 1.2);
      subOsc.connect(subGain);
      subGain.connect(ctx.destination);
      subOsc.start(now + 0.04);
      subOsc.stop(now + 1.22);
    } else if (type === 'tension') {
      // Suspenseful low minor-second chord + heartbeat pulse
      [73.42, 77.78, 110.0].forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = idx === 2 ? 'triangle' : 'sawtooth';
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(420, now);
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(vol * (idx === 2 ? 0.34 : 0.2), now + 0.18);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 1.35);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 1.38);
      });

      // Double heartbeat thump
      [0, 0.24].forEach((offset) => {
        const beatOsc = ctx.createOscillator();
        const beatGain = ctx.createGain();
        beatOsc.type = 'sine';
        beatOsc.frequency.setValueAtTime(64, now + offset);
        beatOsc.frequency.exponentialRampToValueAtTime(38, now + offset + 0.16);
        beatGain.gain.setValueAtTime(0.001, now + offset);
        beatGain.gain.linearRampToValueAtTime(vol * 0.48, now + offset + 0.03);
        beatGain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
        beatOsc.connect(beatGain);
        beatGain.connect(ctx.destination);
        beatOsc.start(now + offset);
        beatOsc.stop(now + offset + 0.2);
      });
    }
  }

  public startTenseAmbience(withThunder: boolean) {
    this.stopTenseAmbience();
    if (!this.settings.sfxEnabled) return;

    this.playSfx('tension');
    if (withThunder) {
      this.tenseIntroTimer = window.setTimeout(() => {
        if (this.settings.sfxEnabled) {
          this.playSfx('thunder');
        }
      }, 320);
    }

    let pulseStep = 0;
    this.tenseTimer = window.setInterval(() => {
      if (!this.settings.sfxEnabled) return;
      pulseStep++;
      if (withThunder && pulseStep % 2 === 1) {
        this.playSfx('thunder');
      } else {
        this.playSfx('tension');
      }
    }, 5200);
  }

  public stopTenseAmbience() {
    if (this.tenseIntroTimer !== null) {
      window.clearTimeout(this.tenseIntroTimer);
      this.tenseIntroTimer = null;
    }
    if (this.tenseTimer !== null) {
      window.clearInterval(this.tenseTimer);
      this.tenseTimer = null;
    }
  }

  public async playAudioUrl(url: string, label: string, revokeAfter = false): Promise<void> {
    this.stopNarration();
    const audio = new Audio(url);
    audio.volume = Math.min(1, Math.max(0.1, this.settings.volume));
    this.currentAudio = audio;
    if (revokeAfter) {
      this.currentObjectUrl = url;
    }

    audio.onended = () => {
      if (this.currentAudio === audio) {
        this.cleanupAudioElement();
        this.emitNarration({ status: 'idle' });
      }
    };
    audio.onerror = () => {
      if (this.currentAudio === audio) {
        this.cleanupAudioElement();
        this.emitNarration({ status: 'error', errorMessage: 'Gagal memutar file audio.' });
      }
    };

    this.emitNarration({ status: 'playing', sourceLabel: label });
    try {
      await audio.play();
    } catch (err) {
      if ((err as Error).name === 'NotAllowedError') {
        this.cleanupAudioElement();
        this.emitNarration({ status: 'idle', sourceLabel: 'Klik Bacakan Narasi untuk memutar' });
        return;
      }
      throw err;
    }
  }

  public async speak(
    text: string,
    audioUrl?: string,
    sourceLabel?: string,
    forcePlay = false
  ): Promise<void> {
    if (!forcePlay && !this.settings.narrationEnabled) {
      return;
    }
    this.stopNarration();

    // 0. Play matched recorded narrator audio file when provided
    if (audioUrl) {
      try {
        await this.playAudioUrl(audioUrl, sourceLabel || 'Suara Narator Asli');
        return;
      } catch {
        // Fall through to AI/browser speech only if local audio fails unexpectedly
      }
    }

    // 1. Use Gemini AI Narrator Voice
    if (this.settings.narrationSource !== 'browser') {
      const cacheKey = `${this.voiceProfile.voiceName}::${text.trim()}`;
      const cachedBase64 = this.ttsClientCache.get(cacheKey);
      if (cachedBase64) {
        await this.playAudioUrl(
          `data:audio/wav;base64,${cachedBase64}`,
          `Suara Narator AI (${this.voiceProfile.voiceName})`
        );
        return;
      }

      const controller = new AbortController();
      this.activeAbortController = controller;
      this.emitNarration({ status: 'loading', sourceLabel: 'Menyiapkan suara narator...' });

      try {
        const resp = await fetch('/api/narrate', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            text,
            voiceNameOverride: this.voiceProfile.voiceName,
            styleOverride: this.voiceProfile.stylePrompt,
          }),
          signal: controller.signal,
        });

        if (!resp.ok) {
          const errBody = (await resp.json().catch(() => ({}))) as { error?: string };
          throw new Error(errBody.error || `HTTP ${resp.status}`);
        }

        const data = (await resp.json()) as { audioBase64: string };
        if (controller.signal.aborted) return;

        this.ttsClientCache.set(cacheKey, data.audioBase64);
        await this.playAudioUrl(
          `data:audio/wav;base64,${data.audioBase64}`,
          `Suara Narator AI (${this.voiceProfile.voiceName})`
        );
        return;
      } catch (err) {
        if ((err as Error).name === 'AbortError') return;
        const msg = err instanceof Error ? err.message : 'Gagal terhubung ke layanan suara AI.';
        this.emitNarration({ status: 'error', errorMessage: msg });
        // Fall back to browser speech synthesis so children still hear narration
        this.speakBrowserFallback(text);
        return;
      }
    }

    // 2. Browser speech synthesis fallback
    this.speakBrowserFallback(text);
  }

  private speakBrowserFallback(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utterance = new SpeechSynthesisUtterance(text);
      utterance.lang = 'id-ID';
      utterance.rate = 0.96;
      utterance.pitch = 1.05;
      utterance.volume = Math.min(1, Math.max(0.2, this.settings.volume));
      const voices = window.speechSynthesis.getVoices();
      const idVoice = voices.find((v) => v.lang.toLowerCase().startsWith('id'));
      if (idVoice) utterance.voice = idVoice;
      window.speechSynthesis.speak(utterance);
    } catch {
      // Ignore speech synthesis errors on restricted browsers
    }
  }

  private cleanupAudioElement() {
    if (this.currentAudio) {
      this.currentAudio.pause();
      this.currentAudio.onended = null;
      this.currentAudio.onerror = null;
      this.currentAudio = null;
    }
    if (this.currentObjectUrl) {
      URL.revokeObjectURL(this.currentObjectUrl);
      this.currentObjectUrl = null;
    }
  }

  public stopNarration() {
    if (this.activeAbortController) {
      this.activeAbortController.abort();
      this.activeAbortController = null;
    }
    this.cleanupAudioElement();
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    this.emitNarration({ status: 'idle' });
  }
}

export const audioEngine = new NusantaraAudioEngine();
