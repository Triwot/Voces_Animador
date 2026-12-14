import { BgmTrack, GeneratedAudioResult, SfxType, VoiceId, VoiceModPreset } from '../types';
import { bgmSynthesizer } from './bgmSynthesizer';
import { sfxSynthesizer } from './sfxSynthesizer';
import { audioBufferToWav } from './wavEncoder';

interface SfxMarker {
  sfx: SfxType;
  charIndex: number;
  timeSec: number;
}

export interface MixOptions {
  scriptWithSfx: string;
  cleanText: string;
  voiceBuffer: AudioBuffer;
  sfxVolume: number; // 0.0 to 1.0
  voiceVolume: number; // 0.0 to 1.5
  bgmTrack: BgmTrack;
  bgmVolume: number; // 0.0 to 1.0
  voiceMod: VoiceModPreset;
}

/**
 * Extracts [sfx_tag] markers and computes their proportional placement across the duration of speech.
 * Uses matchAll to guarantee safe, single-pass iteration with zero risk of infinite loops.
 */
export function parseSfxMarkers(script: string, totalDuration: number): SfxMarker[] {
  const matches = Array.from(
    script.matchAll(
      /\[(whoosh|pop|ding|boing|tada|sparkle|record_scratch|horn|applause|cash|level_up|dramatic)\]/gi
    )
  );

  const cleanLength = script.replace(/\[\w+\]/g, '').length || 1;

  return matches.map((match) => {
    const sfx = match[1].toLowerCase() as SfxType;
    const matchIndex = match.index ?? 0;
    const textBeforeTag = script.substring(0, matchIndex).replace(/\[\w+\]/g, '');
    const ratio = Math.max(0, Math.min(0.96, textBeforeTag.length / cleanLength));
    const timeSec = Number((ratio * totalDuration).toFixed(2));

    return {
      sfx,
      charIndex: matchIndex,
      timeSec,
    };
  });
}

/**
 * High-performance, crash-proof multi-track mixer.
 * Operates purely on Float32 PCM sample buffers in memory.
 * Combines Mascot Voice + Timed SFX + Background Music without thread overhead.
 */
export async function mixAudioProject(options: MixOptions): Promise<GeneratedAudioResult> {
  const {
    scriptWithSfx,
    voiceBuffer,
    sfxVolume = 0.85,
    voiceVolume = 1.0,
    bgmTrack = 'none',
    bgmVolume = 0.22,
    voiceMod = 'natural',
  } = options;

  const sr = voiceBuffer.sampleRate || 44100;
  const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
  const dummyCtx = new AudioCtxClass();

  // Speed factor based on VoiceModPreset (1.0 for studio natural)
  let speedFactor = 1.0;
  if (voiceMod === 'cartoon_arqui') speedFactor = 1.05;
  else if (voiceMod === 'mini_chipmunk') speedFactor = 1.25;
  else if (voiceMod === 'epic_trailer') speedFactor = 0.90;

  const effectiveVoiceDur = voiceBuffer.duration / speedFactor;
  const markers = parseSfxMarkers(scriptWithSfx, effectiveVoiceDur);

  // Calculate master duration with safe tail
  const maxSfxTime = markers.reduce((acc, m) => Math.max(acc, m.timeSec + 1.4), 0);
  const masterDuration = Math.max(effectiveVoiceDur + 0.35, maxSfxTime, 1.2);
  const totalSamples = Math.floor(sr * masterDuration);

  // Create master stereo AudioBuffer
  const masterBuffer = dummyCtx.createBuffer(2, totalSamples, sr);
  const left = masterBuffer.getChannelData(0);
  const right = masterBuffer.getChannelData(1);

  // 1. MIX VOICE TRACK WITH SMOOTH LINEAR INTERPOLATION (NO ALIASING/ROBOTIC CHATTER)
  const voiceL = voiceBuffer.getChannelData(0);
  const voiceR = voiceBuffer.numberOfChannels > 1 ? voiceBuffer.getChannelData(1) : voiceL;

  const sampleRatio = speedFactor;
  const voiceSampleCount = Math.floor(voiceL.length / sampleRatio);

  for (let i = 0; i < totalSamples; i++) {
    const srcIndexExact = i * sampleRatio;
    if (srcIndexExact >= voiceL.length - 1) break;

    const idx0 = Math.floor(srcIndexExact);
    const idx1 = Math.min(voiceL.length - 1, idx0 + 1);
    const frac = srcIndexExact - idx0;

    // Pristine interpolated sample
    let sampleL = (voiceL[idx0] * (1 - frac) + voiceL[idx1] * frac) * voiceVolume;
    let sampleR = (voiceR[idx0] * (1 - frac) + voiceR[idx1] * frac) * voiceVolume;

    if (voiceMod === 'megaphone') {
      sampleL = Math.max(-0.55, Math.min(0.55, sampleL * 1.3));
      sampleR = Math.max(-0.55, Math.min(0.55, sampleR * 1.3));
    }

    left[i] += sampleL;
    right[i] += sampleR;
  }

  // 2. MIX PROCEDURAL SFX TRACKS AT EXACT TIMESTAMPS
  if (sfxVolume > 0 && markers.length > 0) {
    for (const marker of markers) {
      try {
        const sfxBuffer = await sfxSynthesizer.generateSfxBuffer(marker.sfx, sr);
        const sfxData = sfxBuffer.getChannelData(0);
        const startSample = Math.floor(marker.timeSec * sr);

        for (let s = 0; s < sfxData.length; s++) {
          const destIdx = startSample + s;
          if (destIdx >= totalSamples) break;
          const sfxVal = sfxData[s] * sfxVolume;
          left[destIdx] += sfxVal;
          right[destIdx] += sfxVal;
        }
      } catch (e) {
        console.warn('Error mixing SFX:', e);
      }
    }
  }

  // 3. MIX BACKGROUND MUSIC BEAT TRACK WITH AUTOMATIC DUCKING
  if (bgmTrack !== 'none' && bgmVolume > 0) {
    try {
      const bgmBuffer = await bgmSynthesizer.generateBgmBuffer(bgmTrack, masterDuration, sr);
      if (bgmBuffer) {
        const bgmL = bgmBuffer.getChannelData(0);
        const bgmR = bgmBuffer.numberOfChannels > 1 ? bgmBuffer.getChannelData(1) : bgmL;
        const bgmLen = Math.min(totalSamples, bgmL.length);

        for (let i = 0; i < bgmLen; i++) {
          // Voice Ducking
          const isVoiceActive = i < voiceSampleCount;
          const currentBgmVol = isVoiceActive ? bgmVolume * 0.6 : bgmVolume;

          left[i] += bgmL[i] * currentBgmVol;
          right[i] += bgmR[i] * currentBgmVol;
        }
      }
    } catch (e) {
      console.warn('Error mixing BGM:', e);
    }
  }

  // 4. SOFT-LIMITING TO PREVENT CLIPPING
  for (let i = 0; i < totalSamples; i++) {
    left[i] = Math.tanh(left[i]);
    right[i] = Math.tanh(right[i]);
  }

  // 5. ENCODE TO LOSSLESS 16-BIT WAV BLOB
  const wavBlob = audioBufferToWav(masterBuffer);
  const blobUrl = URL.createObjectURL(wavBlob);

  return {
    blobUrl,
    wavBlob,
    duration: masterDuration,
    buffer: masterBuffer,
    sfxTimestamps: markers.map((m) => ({ sfx: m.sfx, timeSec: m.timeSec })),
    script: scriptWithSfx,
    title: `Arqui_Audio_${new Date().toISOString().slice(11, 19).replace(/:/g, '-')}`,
    date: new Date().toLocaleTimeString(),
  };
}

/**
 * Decodes base64 WAV string from Gemini TTS into AudioBuffer.
 * Uses native decodeAudioData and falls back to direct RIFF PCM parsing to handle any metadata chunks (e.g. C2PA).
 */
export async function decodeBase64WavToAudioBuffer(base64Audio: string): Promise<AudioBuffer> {
  const binaryString = atob(base64Audio);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }

  const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
  const ctx = new AudioCtxClass();

  // 1. Try native Web Audio decoder
  try {
    const decoded = await ctx.decodeAudioData(bytes.buffer.slice(0));
    return decoded;
  } catch (decodeErr) {
    console.warn('Native decodeAudioData bypass, parsing RIFF PCM directly:', decodeErr);
  }

  // 2. Direct RIFF PCM parser (rock-solid for 16-bit PCM WAV with extra metadata)
  const view = new DataView(bytes.buffer);
  const riff = String.fromCharCode(view.getUint8(0), view.getUint8(1), view.getUint8(2), view.getUint8(3));
  if (riff !== 'RIFF') {
    throw new Error('El formato devuelto no es RIFF WAV válido.');
  }

  const numChannels = view.getUint16(22, true);
  const sampleRate = view.getUint32(24, true);
  const bitsPerSample = view.getUint16(34, true);

  // Search for 'data' chunk
  let pos = 12;
  let dataOffset = -1;
  let dataSize = 0;
  while (pos < bytes.length - 8) {
    const chunkId = String.fromCharCode(
      view.getUint8(pos),
      view.getUint8(pos + 1),
      view.getUint8(pos + 2),
      view.getUint8(pos + 3)
    );
    const chunkSize = view.getUint32(pos + 4, true);
    if (chunkId === 'data') {
      dataOffset = pos + 8;
      dataSize = chunkSize;
      break;
    }
    pos += 8 + chunkSize;
  }

  if (dataOffset === -1) {
    throw new Error('Chunk de datos de audio no encontrado.');
  }

  const bytesPerSample = bitsPerSample / 8;
  const totalSamples = Math.floor(dataSize / (bytesPerSample * numChannels));
  const audioBuffer = ctx.createBuffer(numChannels, totalSamples, sampleRate);

  if (bitsPerSample === 16) {
    for (let ch = 0; ch < numChannels; ch++) {
      const channelData = audioBuffer.getChannelData(ch);
      for (let i = 0; i < totalSamples; i++) {
        const sampleByteOffset = dataOffset + (i * numChannels + ch) * 2;
        if (sampleByteOffset + 1 < bytes.length) {
          const int16 = view.getInt16(sampleByteOffset, true);
          channelData[i] = int16 < 0 ? int16 / 32768 : int16 / 32767;
        }
      }
    }
    return audioBuffer;
  }

  throw new Error(`Profundidad de bits ${bitsPerSample} no soportada`);
}
