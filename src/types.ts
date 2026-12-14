export type VoiceId = 'Puck' | 'Kore' | 'Fenrir' | 'Zephyr' | 'Charon';

export interface VoiceOption {
  id: VoiceId;
  name: string;
  tagline: string;
  gender: string;
  description: string;
  badge: string;
  pitch: number;
}

export type SfxType =
  | 'whoosh'
  | 'pop'
  | 'ding'
  | 'boing'
  | 'tada'
  | 'sparkle'
  | 'record_scratch'
  | 'horn'
  | 'applause'
  | 'cash'
  | 'level_up'
  | 'dramatic';

export interface SfxItem {
  id: SfxType;
  tag: string;
  name: string;
  iconName: string;
  description: string;
  color: string;
  category: 'comic' | 'transicion' | 'revelacion' | 'social';
}

export type VoiceModPreset =
  | 'natural'
  | 'cartoon_arqui'
  | 'mini_chipmunk'
  | 'epic_trailer'
  | 'megaphone';

export type BgmTrack = 'none' | 'pop_beat' | 'cartoon_bouncy' | 'lofi_chill' | 'arcade_8bit';

export interface GeneratedAudioResult {
  blobUrl: string;
  wavBlob: Blob;
  duration: number;
  buffer: AudioBuffer;
  sfxTimestamps: { sfx: SfxType; timeSec: number }[];
  script: string;
  title: string;
  date: string;
}

export interface ScriptTemplate {
  id: string;
  title: string;
  category: string;
  emoji: string;
  rawText: string;
  scriptWithSfx: string;
  recommendedVoice: VoiceId;
  recommendedBgm: BgmTrack;
  caption: string;
}
