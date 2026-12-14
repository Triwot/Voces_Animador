import { BgmTrack } from '../types';

/**
 * Procedural Background Music (BGM) Beat Synthesizer.
 * Generates rhythmic beat loops directly into memory without heavy OfflineAudioContext overhead.
 */
class BgmSynthesizer {
  private cache = new Map<string, AudioBuffer>();

  public async generateBgmBuffer(
    track: BgmTrack,
    targetDuration: number,
    sampleRate: number = 44100
  ): Promise<AudioBuffer | null> {
    if (track === 'none' || targetDuration <= 0) return null;

    const safeDuration = Math.max(1, targetDuration + 0.3);
    const len = Math.floor(sampleRate * safeDuration);

    const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
    const dummyCtx = new AudioCtxClass();
    const buffer = dummyCtx.createBuffer(2, len, sampleRate);
    const left = buffer.getChannelData(0);
    const right = buffer.getChannelData(1);

    switch (track) {
      case 'pop_beat':
        this.renderPopBeat(left, right, safeDuration, sampleRate);
        break;
      case 'cartoon_bouncy':
        this.renderCartoonBeat(left, right, safeDuration, sampleRate);
        break;
      case 'lofi_chill':
        this.renderLofiBeat(left, right, safeDuration, sampleRate);
        break;
      case 'arcade_8bit':
        this.renderArcadeBeat(left, right, safeDuration, sampleRate);
        break;
      default:
        return null;
    }

    return buffer;
  }

  // 1. Pop Beat (124 BPM)
  private renderPopBeat(L: Float32Array, R: Float32Array, dur: number, sr: number) {
    const bpm = 124;
    const beatSec = 60 / bpm;
    const totalBeats = Math.ceil(dur / beatSec);

    for (let beat = 0; beat < totalBeats; beat++) {
      const beatTime = beat * beatSec;
      const beatIdx = Math.floor(beatTime * sr);
      const beatInBar = beat % 4;

      // Kick on 1 and 3
      if (beatInBar === 0 || beatInBar === 2) {
        const kickLen = Math.floor(0.14 * sr);
        for (let i = 0; i < kickLen; i++) {
          const idx = beatIdx + i;
          if (idx >= L.length) break;
          const t = i / sr;
          const freq = 120 * Math.exp(-t * 22) + 38;
          const s = Math.sin(2 * Math.PI * freq * t) * (1 - t / 0.14) * 0.45;
          L[idx] += s;
          R[idx] += s;
        }
      }

      // Snare on 2 and 4
      if (beatInBar === 1 || beatInBar === 3) {
        const snareLen = Math.floor(0.15 * sr);
        for (let i = 0; i < snareLen; i++) {
          const idx = beatIdx + i;
          if (idx >= L.length) break;
          const t = i / sr;
          const noise = (Math.random() * 2 - 1) * Math.exp(-t * 20) * 0.28;
          L[idx] += noise;
          R[idx] += noise;
        }
      }

      // Hi-hat on 8th notes
      const hatLen = Math.floor(0.04 * sr);
      for (let i = 0; i < hatLen; i++) {
        const idx = beatIdx + i;
        if (idx >= L.length) break;
        const noise = (Math.random() * 2 - 1) * 0.08;
        L[idx] += noise;
        R[idx] += noise;
      }

      // Bouncy Bassline
      const bassFreqs = [174.61, 207.65, 233.08, 261.63];
      const freq = bassFreqs[beat % bassFreqs.length];
      const bassLen = Math.floor(beatSec * 0.4 * sr);
      for (let i = 0; i < bassLen; i++) {
        const idx = beatIdx + i;
        if (idx >= L.length) break;
        const t = i / sr;
        const bass = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 6) * 0.18;
        L[idx] += bass;
        R[idx] += bass;
      }
    }
  }

  // 2. Cartoon Bouncy (135 BPM)
  private renderCartoonBeat(L: Float32Array, R: Float32Array, dur: number, sr: number) {
    const bpm = 135;
    const beatSec = 60 / bpm;
    const totalBeats = Math.ceil(dur / beatSec);

    for (let beat = 0; beat < totalBeats; beat++) {
      const beatTime = beat * beatSec;
      const beatIdx = Math.floor(beatTime * sr);
      const isOom = beat % 2 === 0;

      // Oom-pah comic tuba bass
      const freq = isOom ? 130.81 : 196.0;
      const tubaLen = Math.floor(beatSec * 0.45 * sr);
      for (let i = 0; i < tubaLen; i++) {
        const idx = beatIdx + i;
        if (idx >= L.length) break;
        const t = i / sr;
        const s = Math.sin(2 * Math.PI * freq * t) * Math.exp(-t * 7) * 0.25;
        L[idx] += s;
        R[idx] += s;
      }

      // Woodblock clack on offbeat
      if (!isOom) {
        const wbLen = Math.floor(0.04 * sr);
        for (let i = 0; i < wbLen; i++) {
          const idx = beatIdx + i;
          if (idx >= L.length) break;
          const t = i / sr;
          const wb = Math.sin(2 * Math.PI * 880 * t) * Math.exp(-t * 40) * 0.22;
          L[idx] += wb;
          R[idx] += wb;
        }
      }
    }
  }

  // 3. Lo-Fi Chill (84 BPM)
  private renderLofiBeat(L: Float32Array, R: Float32Array, dur: number, sr: number) {
    const bpm = 84;
    const beatSec = 60 / bpm;
    const totalBeats = Math.ceil(dur / beatSec);
    const chords = [
      [261.63, 329.63, 392.0], // C
      [220.0, 261.63, 329.63], // Am
      [174.61, 220.0, 261.63], // F
      [196.0, 246.94, 293.66], // G
    ];

    for (let beat = 0; beat < totalBeats; beat++) {
      const beatTime = beat * beatSec;
      const beatIdx = Math.floor(beatTime * sr);

      if (beat % 4 === 0) {
        const chord = chords[Math.floor(beat / 4) % chords.length];
        const chordLen = Math.floor(beatSec * 3.8 * sr);
        for (let i = 0; i < chordLen; i++) {
          const idx = beatIdx + i;
          if (idx >= L.length) break;
          const t = i / sr;
          let s = 0;
          for (const f of chord) {
            s += Math.sin(2 * Math.PI * f * t);
          }
          const env = Math.exp(-t * 1.2) * 0.08;
          L[idx] += s * env;
          R[idx] += s * env;
        }
      }

      // Soft kick on 0 & 2
      if (beat % 2 === 0) {
        const kLen = Math.floor(0.12 * sr);
        for (let i = 0; i < kLen; i++) {
          const idx = beatIdx + i;
          if (idx >= L.length) break;
          const t = i / sr;
          const k = Math.sin(2 * Math.PI * 60 * t) * Math.exp(-t * 18) * 0.3;
          L[idx] += k;
          R[idx] += k;
        }
      }
    }
  }

  // 4. Arcade 8-Bit (140 BPM)
  private renderArcadeBeat(L: Float32Array, R: Float32Array, dur: number, sr: number) {
    const bpm = 140;
    const beatSec = 60 / bpm;
    const totalSteps = Math.ceil(dur / (beatSec / 4));
    const arp = [523.25, 659.25, 783.99, 1046.5];

    for (let s = 0; s < totalSteps; s++) {
      const stepTime = s * (beatSec / 4);
      const stepIdx = Math.floor(stepTime * sr);
      const freq = arp[s % arp.length];
      const stepLen = Math.floor((beatSec / 5) * sr);

      for (let i = 0; i < stepLen; i++) {
        const idx = stepIdx + i;
        if (idx >= L.length) break;
        const t = i / sr;
        const sqr = Math.sin(2 * Math.PI * freq * t) >= 0 ? 0.08 : -0.08;
        L[idx] += sqr * (1 - t / (beatSec / 5));
        R[idx] += sqr * (1 - t / (beatSec / 5));
      }
    }
  }
}

export const bgmSynthesizer = new BgmSynthesizer();
