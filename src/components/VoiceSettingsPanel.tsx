import React from 'react';
import {
  Mic,
  Sliders,
  Music,
  Volume2,
  Wand2,
  Radio,
  Sparkles,
  Zap,
} from 'lucide-react';
import { BgmTrack, VoiceId, VoiceModPreset } from '../types';
import { VOICE_OPTIONS } from '../data/sfxList';

interface VoiceSettingsPanelProps {
  selectedVoice: VoiceId;
  onSelectVoice: (id: VoiceId) => void;
  voiceMod: VoiceModPreset;
  onChangeVoiceMod: (mod: VoiceModPreset) => void;
  bgmTrack: BgmTrack;
  onChangeBgmTrack: (bgm: BgmTrack) => void;
  voiceVolume: number;
  onChangeVoiceVolume: (val: number) => void;
  sfxVolume: number;
  onChangeSfxVolume: (val: number) => void;
  bgmVolume: number;
  onChangeBgmVolume: (val: number) => void;
  stylePrompt: string;
  onChangeStylePrompt: (str: string) => void;
  geminiActive?: boolean;
}

export const VoiceSettingsPanel: React.FC<VoiceSettingsPanelProps> = ({
  selectedVoice,
  onSelectVoice,
  voiceMod,
  onChangeVoiceMod,
  bgmTrack,
  onChangeBgmTrack,
  voiceVolume,
  onChangeVoiceVolume,
  sfxVolume,
  onChangeSfxVolume,
  bgmVolume,
  onChangeBgmVolume,
  stylePrompt,
  onChangeStylePrompt,
  geminiActive = false,
}) => {
  return (
    <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-5 border border-slate-800 shadow-xl space-y-5">
      {/* Gemini Engine Status Banner */}
      {!geminiActive && (
        <div className="p-3.5 rounded-xl bg-amber-400/10 border border-amber-400/30 text-amber-200 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-amber-300">
                ¿Quieres la voz juvenil masculina real de Puck / Fenrir sin robótica?
              </span>
              <p className="text-[11px] text-amber-200/80 mt-0.5 leading-relaxed">
                Selecciona tu clave de API en el panel lateral de AI Studio en{' '}
                <span className="font-mono bg-amber-400/20 px-1.5 py-0.5 rounded text-amber-300 font-bold">
                  Settings &gt; Secrets
                </span>{' '}
                para activar las voces oficiales de Gemini en alta definición (24kHz HD).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* 1. Voice Persona Selection */}
      <div>
        <div className="flex items-center justify-between mb-3">
          <label className="text-sm font-bold text-white flex items-center gap-2">
            <Mic className="w-4 h-4 text-amber-400" />
            Voz Masculina de Arquito (Gemini Studio TTS)
          </label>
          <span
            className={`text-xs font-semibold px-2.5 py-0.5 rounded-full border ${
              geminiActive
                ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'
                : 'bg-amber-400/10 text-amber-300 border-amber-400/30'
            }`}
          >
            {geminiActive ? '🟢 Gemini HD Activo' : 'Puck / Fenrir'}
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
          {VOICE_OPTIONS.map((v) => {
            const isSelected = selectedVoice === v.id;
            return (
              <div
                key={v.id}
                onClick={() => onSelectVoice(v.id)}
                className={`p-3 rounded-xl border cursor-pointer transition-all ${
                  isSelected
                    ? 'bg-amber-400/10 border-amber-400 shadow-md shadow-amber-400/10 ring-1 ring-amber-400'
                    : 'bg-slate-950 hover:bg-slate-800 border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-black text-white flex items-center gap-1.5">
                    {v.id}
                    {v.id === 'Puck' && (
                      <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-400 text-slate-950 font-black">
                        ⭐ FAVORITO
                      </span>
                    )}
                  </span>
                  <span className="text-[10px] text-slate-400">{v.gender}</span>
                </div>
                <p className="text-xs font-semibold text-amber-300/90 line-clamp-1">{v.tagline}</p>
                <p className="text-[11px] text-slate-400 mt-1 line-clamp-2 leading-tight">
                  {v.description}
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Character Voice Modulator */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-bold text-white flex items-center gap-2">
            <Wand2 className="w-4 h-4 text-cyan-400" />
            Modulador de Carácter
          </label>
          <span className="text-xs text-slate-400">Efectos de EQ & Pitch para la Mascota</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {[
            {
              id: 'cartoon_arqui' as VoiceModPreset,
              label: '🌟 Arqui Caricatura',
              desc: 'Brillo y presencia cómica',
            },
            {
              id: 'mini_chipmunk' as VoiceModPreset,
              label: '🐿️ Ardillita / Mini',
              desc: 'Tono súper agudo y rápido',
            },
            {
              id: 'epic_trailer' as VoiceModPreset,
              label: '🎙️ Locutor de Cine',
              desc: 'Voz profunda y con graves',
            },
            {
              id: 'megaphone' as VoiceModPreset,
              label: '📢 Megáfono Social',
              desc: 'Efecto radio / walkie talkie',
            },
            {
              id: 'natural' as VoiceModPreset,
              label: '🎧 Estudio Natural',
              desc: 'Sonido cristalino puro',
            },
          ].map((item) => {
            const active = voiceMod === item.id;
            return (
              <button
                key={item.id}
                onClick={() => onChangeVoiceMod(item.id)}
                className={`p-2.5 rounded-xl text-left border transition-all ${
                  active
                    ? 'bg-cyan-500/10 border-cyan-400 text-white ring-1 ring-cyan-400 shadow-sm'
                    : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                }`}
              >
                <div className="text-xs font-bold truncate">{item.label}</div>
                <div className="text-[10px] text-slate-400 truncate mt-0.5">{item.desc}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Background Music Beat Layer */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <label className="text-sm font-bold text-white flex items-center gap-2">
            <Music className="w-4 h-4 text-pink-400" />
            Música de Fondo (BGM Beat Procedural)
          </label>
          <span className="text-xs text-slate-400">Atenuación automática bajo la voz</span>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
          {[
            { id: 'pop_beat' as BgmTrack, label: '🔥 Pop Bouncy Viral', tempo: '124 BPM' },
            { id: 'cartoon_bouncy' as BgmTrack, label: '🎪 Slapstick Cartoon', tempo: '135 BPM' },
            { id: 'arcade_8bit' as BgmTrack, label: '🕹️ 8-Bit Arcade Fun', tempo: '140 BPM' },
            { id: 'lofi_chill' as BgmTrack, label: '☕ Lo-Fi Mascot Chill', tempo: '84 BPM' },
            { id: 'none' as BgmTrack, label: '🚫 Sin Música', tempo: 'Solo voz + SFX' },
          ].map((b) => {
            const active = bgmTrack === b.id;
            return (
              <button
                key={b.id}
                onClick={() => onChangeBgmTrack(b.id)}
                className={`p-2.5 rounded-xl text-left border transition-all ${
                  active
                    ? 'bg-pink-500/10 border-pink-400 text-white ring-1 ring-pink-400'
                    : 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-300'
                }`}
              >
                <div className="text-xs font-bold truncate">{b.label}</div>
                <div className="text-[10px] text-pink-300 font-mono mt-0.5">{b.tempo}</div>
              </button>
            );
          })}
        </div>
      </div>

      {/* 4. Multi-Track Volume Mixer */}
      <div className="bg-slate-950 p-4 rounded-xl border border-slate-800 space-y-3">
        <div className="flex items-center gap-2 text-xs font-bold text-slate-300">
          <Sliders className="w-3.5 h-3.5 text-amber-400" />
          Consola de Mezcla Multi-Pista (Voice • SFX • BGM)
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Voice Track */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Volumen de Voz Mascota</span>
              <span className="font-mono text-amber-400">{Math.round(voiceVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0.2"
              max="1.5"
              step="0.05"
              value={voiceVolume}
              onChange={(e) => onChangeVoiceVolume(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* SFX Track */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Volumen Efectos de Sonido</span>
              <span className="font-mono text-amber-400">{Math.round(sfxVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={sfxVolume}
              onChange={(e) => onChangeSfxVolume(parseFloat(e.target.value))}
              className="w-full accent-amber-400 cursor-pointer"
            />
          </div>

          {/* BGM Track */}
          <div>
            <div className="flex items-center justify-between text-xs text-slate-400 mb-1">
              <span>Volumen Música de Fondo</span>
              <span className="font-mono text-pink-400">{Math.round(bgmVolume * 100)}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="0.8"
              step="0.05"
              value={bgmVolume}
              disabled={bgmTrack === 'none'}
              onChange={(e) => onChangeBgmVolume(parseFloat(e.target.value))}
              className="w-full accent-pink-400 cursor-pointer disabled:opacity-30"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
