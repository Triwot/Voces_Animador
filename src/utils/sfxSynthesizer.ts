import { SfxType } from '../types';

/**
 * Ultra-safe, zero-crash Sound Effects Synthesizer.
 * Generates audio samples directly in memory without spawning nested OfflineAudioContexts.
 * Results are cached in memory for instantaneous reuse.
 */
class SfxSynthesizer {
  private cache = new Map<string, AudioBuffer>();
  private audioCtx: AudioContext | null = null;

  private getAudioContext(): AudioContext {
    if (!this.audioCtx || this.audioCtx.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      this.audioCtx = new AudioCtxClass();
    }
    if (this.audioCtx.state === 'suspended') {
      this.audioCtx.resume().catch(() => {});
    }
    return this.audioCtx;
  }

  public async generateSfxBuffer(type: SfxType, sampleRate: number = 44100): Promise<AudioBuffer> {
    const cacheKey = `${type}_${sampleRate}`;
    if (this.cache.has(cacheKey)) {
      return this.cache.get(cacheKey)!;
    }

    const ctx = this.getAudioContext();
    let buffer: AudioBuffer;

    switch (type) {
      case 'whoosh':
        buffer = this.makeWhoosh(ctx, sampleRate);
        break;
      case 'pop':
        buffer = this.makePop(ctx, sampleRate);
        break;
      case 'ding':
        buffer = this.makeDing(ctx, sampleRate);
        break;
      case 'boing':
        buffer = this.makeBoing(ctx, sampleRate);
        break;
      case 'tada':
        buffer = this.makeTada(ctx, sampleRate);
        break;
      case 'sparkle':
        buffer = this.makeSparkle(ctx, sampleRate);
        break;
      case 'record_scratch':
        buffer = this.makeRecordScratch(ctx, sampleRate);
        break;
      case 'horn':
        buffer = this.makeHorn(ctx, sampleRate);
        break;
      case 'applause':
        buffer = this.makeApplause(ctx, sampleRate);
        break;
      case 'cash':
        buffer = this.makeCash(ctx, sampleRate);
        break;
      case 'level_up':
        buffer = this.makeLevelUp(ctx, sampleRate);
        break;
      case 'dramatic':
        buffer = this.makeDramatic(ctx, sampleRate);
        break;
      default:
        buffer = this.makePop(ctx, sampleRate);
    }

    this.cache.set(cacheKey, buffer);
    return buffer;
  }

  /**
   * Fast playback preview using AudioBufferSourceNode
   */
  public async preview(type: SfxType, volume: number = 0.8): Promise<void> {
    try {
      const ctx = this.getAudioContext();
      const buffer = await this.generateSfxBuffer(type, ctx.sampleRate);
      const source = ctx.createBufferSource();
      const gain = ctx.createGain();

      source.buffer = buffer;
      gain.gain.value = Math.max(0, Math.min(1, volume));

      source.connect(gain);
      gain.connect(ctx.destination);
      source.start();
    } catch (e) {
      console.warn('Error previewing SFX:', e);
    }
  }

  // --- DIRECT BUFFER SYNTHESIS METHODS (NO THREAD CRASHES) ---

  private makeWhoosh(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.4;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    let filterState = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      // Bell envelope
      const env = Math.sin(t * Math.PI) ** 2;
      // Resonant frequency sweeps from 250Hz -> 2400Hz -> 300Hz
      const cutoff = 250 + Math.sin(t * Math.PI) * 2150;
      const alpha = (2 * Math.PI * cutoff) / sr;
      const noise = (Math.random() * 2 - 1);
      filterState += alpha * (noise - filterState);
      out[i] = filterState * env * 0.95;
    }
    return buf;
  }

  private makePop(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.12;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    let phase = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      // Frequency drops fast from 950Hz to 120Hz
      const freq = 950 * Math.exp(-t * 24) + 120;
      phase += (2 * Math.PI * freq) / sr;
      const env = Math.exp(-t * 32);
      out[i] = Math.sin(phase) * env * 0.95;
    }
    return buf;
  }

  private makeDing(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.9;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    const f1 = 2093; // C7
    const f2 = 4186; // C8
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const env1 = Math.exp(-t * 4.5);
      const env2 = Math.exp(-t * 9.0);
      const s1 = Math.sin(2 * Math.PI * f1 * t) * env1 * 0.65;
      const s2 = Math.sin(2 * Math.PI * f2 * t) * env2 * 0.35;
      out[i] = s1 + s2;
    }
    return buf;
  }

  private makeBoing(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.55;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    let phase = 0;
    for (let i = 0; i < len; i++) {
      const t = i / sr;
      // Spring bounce upward sweep + rapid wobble LFO
      const wobble = Math.sin(2 * Math.PI * 18 * t) * 60;
      const baseFreq = 180 + (t / dur) * 320;
      const freq = Math.max(80, baseFreq + wobble);
      phase += (2 * Math.PI * freq) / sr;
      const env = (1 - t / dur) * Math.sin(Math.min(1, t * 25) * (Math.PI / 2));
      // Triangle wave approximation
      const tri = (Math.asin(Math.sin(phase)) * 2) / Math.PI;
      out[i] = tri * env * 0.88;
    }
    return buf;
  }

  private makeTada(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 1.3;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    const notes = [
      { f: 523.25, start: 0.0, end: 0.14 },
      { f: 659.25, start: 0.13, end: 0.27 },
      { f: 783.99, start: 0.26, end: 0.4 },
      // Final triumphant chord
      { f: 523.25, start: 0.39, end: 1.25 },
      { f: 659.25, start: 0.39, end: 1.25 },
      { f: 783.99, start: 0.39, end: 1.25 },
      { f: 1046.5, start: 0.39, end: 1.25 },
    ];

    for (const n of notes) {
      const startIdx = Math.floor(n.start * sr);
      const endIdx = Math.min(len, Math.floor(n.end * sr));
      const noteDur = n.end - n.start;

      for (let i = startIdx; i < endIdx; i++) {
        const t = (i - startIdx) / sr;
        const env = Math.sin(Math.min(1, t / 0.03) * (Math.PI / 2)) * Math.exp(-t * (1.8 / noteDur));
        const s = Math.sin(2 * Math.PI * n.f * t) * 0.24 * env;
        out[i] = (out[i] || 0) + s;
      }
    }
    return buf;
  }

  private makeSparkle(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.85;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    const freqs = [1567.98, 1760.0, 2093.0, 2349.32, 2793.83, 3135.96, 3520.0];
    freqs.forEach((freq, idx) => {
      const start = idx * 0.06;
      const startIdx = Math.floor(start * sr);
      const noteLen = Math.floor(0.3 * sr);

      for (let i = 0; i < noteLen; i++) {
        const destIdx = startIdx + i;
        if (destIdx >= len) break;
        const t = i / sr;
        const env = Math.exp(-t * 9);
        out[destIdx] = (out[destIdx] || 0) + Math.sin(2 * Math.PI * freq * t) * env * 0.25;
      }
    });
    return buf;
  }

  private makeRecordScratch(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.35;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    let filterVal = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const noise = (Math.random() * 2 - 1) * Math.sin(i * 0.08);
      const cutoff = 3200 * (1 - t) + 120;
      const alpha = (2 * Math.PI * cutoff) / sr;
      filterVal += alpha * (noise - filterVal);
      const env = Math.sin(t * Math.PI) * 0.9;
      out[i] = filterVal * env;
    }
    return buf;
  }

  private makeHorn(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.45;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    const honks = [
      { start: 0.0, dur: 0.16 },
      { start: 0.2, dur: 0.22 },
    ];

    for (const h of honks) {
      const startIdx = Math.floor(h.start * sr);
      const hLen = Math.floor(h.dur * sr);

      for (let i = 0; i < hLen; i++) {
        const dest = startIdx + i;
        if (dest >= len) break;
        const t = i / sr;
        const s1 = Math.sin(2 * Math.PI * 260 * t);
        const s2 = Math.sin(2 * Math.PI * 325 * t);
        const env = Math.sin(Math.min(1, t / 0.02) * (Math.PI / 2)) * (1 - t / h.dur);
        out[dest] = (out[dest] || 0) + (s1 * 0.4 + s2 * 0.4) * env;
      }
    }
    return buf;
  }

  private makeApplause(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 1.4;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    let filterVal = 0;
    for (let i = 0; i < len; i++) {
      const t = i / len;
      const claps = (Math.random() * 2 - 1) * (Math.sin(i * 0.002) * 0.4 + 0.6);
      const alpha = (2 * Math.PI * 1400) / sr;
      filterVal += alpha * (claps - filterVal);
      const env = Math.sin(t * Math.PI) * 0.75;
      out[i] = filterVal * env;
    }
    return buf;
  }

  private makeCash(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.75;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      let s = 0;
      if (t < 0.1) {
        s = (Math.random() * 2 - 1) * Math.exp(-t * 40) * 0.4;
      }
      if (t >= 0.08) {
        const bellT = t - 0.08;
        const env = Math.exp(-bellT * 5);
        s += (Math.sin(2 * Math.PI * 2400 * bellT) * 0.5 + Math.sin(2 * Math.PI * 3600 * bellT) * 0.3) * env;
      }
      out[i] = s;
    }
    return buf;
  }

  private makeLevelUp(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 0.6;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    const notes = [523.25, 659.25, 783.99, 1046.5];
    const stepDur = 0.12;

    notes.forEach((f, idx) => {
      const startIdx = Math.floor(idx * stepDur * sr);
      const noteLen = Math.floor(stepDur * sr);
      for (let i = 0; i < noteLen; i++) {
        const dest = startIdx + i;
        if (dest >= len) break;
        const t = i / sr;
        // 8-bit square wave
        const sqr = Math.sin(2 * Math.PI * f * t) >= 0 ? 0.3 : -0.3;
        const env = 1 - t / stepDur;
        out[dest] = sqr * env;
      }
    });
    return buf;
  }

  private makeDramatic(ctx: AudioContext, sr: number): AudioBuffer {
    const dur = 1.4;
    const len = Math.floor(sr * dur);
    const buf = ctx.createBuffer(1, len, sr);
    const out = buf.getChannelData(0);

    for (let i = 0; i < len; i++) {
      const t = i / sr;
      const env = Math.exp(-t * 2.2);
      const sub = Math.sin(2 * Math.PI * 65 * t);
      const mid = Math.sin(2 * Math.PI * 130 * t) * 0.5;
      out[i] = (sub + mid) * env * 0.85;
    }
    return buf;
  }
}

export const sfxSynthesizer = new SfxSynthesizer();
