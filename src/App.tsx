import React, { useEffect, useRef, useState } from 'react';
import {
  Sparkles,
  Volume2,
  FileAudio,
  Radio,
  Sliders,
  Play,
  RotateCcw,
  Download,
  Share2,
  Info,
  Layers,
  Wand2,
  HelpCircle,
  ExternalLink,
} from 'lucide-react';
import { BgmTrack, GeneratedAudioResult, ScriptTemplate, SfxType, VoiceId, VoiceModPreset } from './types';
import { SCRIPT_TEMPLATES } from './data/sfxList';
import { MascotVisualizer } from './components/MascotVisualizer';
import { ScriptEditor } from './components/ScriptEditor';
import { SfxToolbar } from './components/SfxToolbar';
import { VoiceSettingsPanel } from './components/VoiceSettingsPanel';
import { AudioPlayerControls } from './components/AudioPlayerControls';
import { AiDirectorModal } from './components/AiDirectorModal';
import {
  decodeBase64WavToAudioBuffer,
  mixAudioProject,
} from './utils/audioMixer';
import { sfxSynthesizer } from './utils/sfxSynthesizer';

export default function App() {
  const mascotName = 'Arquito';

  // Active Script State
  const [script, setScript] = useState<string>(
    '¡¡Ey amigos!! [whoosh] Soy Arquito y les tengo una noticia bomba: [pop] ¡Miren cómo vivimos la Expo Experiencia Imagina tu Ciudad en el stand del Cementerio General! [record_scratch] ¡Hubo sorpresas increíbles! [sparkle] ¡Acompáñenme a revivirlo! [tada]'
  );

  // Audio & Voice Engine Settings (Default to Puck + Estudio Natural for crystal clear youth male voice)
  const [selectedVoice, setSelectedVoice] = useState<VoiceId>('Puck');
  const [voiceMod, setVoiceMod] = useState<VoiceModPreset>('natural');
  const [bgmTrack, setBgmTrack] = useState<BgmTrack>('pop_beat');
  const [voiceVolume, setVoiceVolume] = useState<number>(1.0);
  const [sfxVolume, setSfxVolume] = useState<number>(0.85);
  const [bgmVolume, setBgmVolume] = useState<number>(0.22);
  const [stylePrompt, setStylePrompt] = useState<string>(
    'Joven masculino súper enérgico, carismático y alegre para TikTok y Reels'
  );

  // Generation & Results
  const [isGenerating, setIsGenerating] = useState<boolean>(false);
  const [currentAudio, setCurrentAudio] = useState<GeneratedAudioResult | null>(null);
  const [audioHistory, setAudioHistory] = useState<GeneratedAudioResult[]>([]);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);

  // Playback & Visualization
  const [isPlaying, setIsPlaying] = useState<boolean>(false);
  const [currentTime, setCurrentTime] = useState<number>(0);
  const [duration, setDuration] = useState<number>(0);
  const [activeSfxTrigger, setActiveSfxTrigger] = useState<string | null>(null);

  // AI Script Director Modal & Gemini Status
  const [isAiModalOpen, setIsAiModalOpen] = useState<boolean>(false);
  const [geminiActive, setGeminiActive] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/engine-status')
      .then((res) => res.json())
      .then((data) => setGeminiActive(Boolean(data.geminiActive)))
      .catch(() => {});
  }, []);

  // Robust Native Web Audio Graph (Zero crash, direct AudioBuffer playback)
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const startTimeRef = useRef<number>(0);
  const pauseOffsetRef = useRef<number>(0);

  const getAudioContext = (): AudioContext => {
    if (!audioContextRef.current || audioContextRef.current.state === 'closed') {
      const AudioCtxClass = window.AudioContext || (window as any).webkitAudioContext;
      audioContextRef.current = new AudioCtxClass();
      const analyser = audioContextRef.current.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
    }
    if (audioContextRef.current.state === 'suspended') {
      audioContextRef.current.resume().catch(() => {});
    }
    return audioContextRef.current;
  };

  // Stop currently playing source safely
  const stopPlayback = () => {
    if (activeSourceRef.current) {
      try {
        activeSourceRef.current.onended = null;
        activeSourceRef.current.stop();
      } catch (e) {
        // Already stopped
      }
      activeSourceRef.current = null;
    }
    setIsPlaying(false);
  };

  // Play audio buffer from specific offset
  const playBufferAt = (buffer: AudioBuffer, offsetSec: number = 0) => {
    stopPlayback();
    const ctx = getAudioContext();

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    if (!analyserRef.current) {
      const analyser = ctx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;
    }

    source.connect(analyserRef.current);
    analyserRef.current.connect(ctx.destination);

    const safeOffset = Math.max(0, Math.min(buffer.duration - 0.05, offsetSec));
    startTimeRef.current = ctx.currentTime - safeOffset;
    pauseOffsetRef.current = safeOffset;

    source.onended = () => {
      setIsPlaying(false);
      setCurrentTime(0);
      pauseOffsetRef.current = 0;
      setActiveSfxTrigger(null);
    };

    source.start(0, safeOffset);
    activeSourceRef.current = source;
    setIsPlaying(true);
  };

  // Playhead time tracking animation loop
  useEffect(() => {
    let animId: number;
    const updateTime = () => {
      if (isPlaying && audioContextRef.current && currentAudio) {
        const elapsed = audioContextRef.current.currentTime - startTimeRef.current;
        if (elapsed >= currentAudio.duration) {
          setIsPlaying(false);
          setCurrentTime(0);
          pauseOffsetRef.current = 0;
          setActiveSfxTrigger(null);
        } else {
          setCurrentTime(elapsed);
          pauseOffsetRef.current = elapsed;

          // Check for active SFX marker trigger to animate mascot
          const hit = currentAudio.sfxTimestamps.find(
            (m) => Math.abs(m.timeSec - elapsed) < 0.25
          );
          if (hit && activeSfxTrigger !== hit.sfx) {
            setActiveSfxTrigger(hit.sfx);
          } else if (!hit && activeSfxTrigger) {
            setActiveSfxTrigger(null);
          }
        }
      }
      animId = requestAnimationFrame(updateTime);
    };

    animId = requestAnimationFrame(updateTime);
    return () => cancelAnimationFrame(animId);
  }, [isPlaying, currentAudio, activeSfxTrigger]);

  // Main Audio Generation Flow
  const handleGenerateAudio = async () => {
    if (!script.trim()) return;
    setIsGenerating(true);
    stopPlayback();
    setStatusMessage(`Sintetizando voz de ${selectedVoice} en Gemini Studio TTS...`);

    try {
      // 1. Clean script by removing [sfx] tags to get spoken text for vocal model
      const cleanText = script.replace(/\[\w+\]/g, '').replace(/\s+/g, ' ').trim();

      // 2. Request voice from server with 60s timeout
      const abortCtrl = new AbortController();
      const timeoutId = setTimeout(() => abortCtrl.abort(), 60000);

      const response = await fetch('/api/generate-voice', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: abortCtrl.signal,
        body: JSON.stringify({
          text: cleanText,
          voiceName: selectedVoice,
          style: stylePrompt,
        }),
      });
      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(
          errorData.error || `Error ${response.status}: No se pudo generar la voz con el servidor.`
        );
      }

      const data = await response.json();
      if (!data.audioBase64) {
        throw new Error('El servidor no devolvió datos de audio.');
      }

      setStatusMessage('Decodificando voz oficial y preparando efectos de sonido...');
      const voiceBuffer = await decodeBase64WavToAudioBuffer(data.audioBase64);

      // 3. Multi-track Audio Mixing (Voice + Procedural SFX + Procedural BGM Beat)
      setStatusMessage('Mezclando pistas de voz, efectos SFX y música de fondo...');
      const result = await mixAudioProject({
        scriptWithSfx: script,
        cleanText,
        voiceBuffer,
        sfxVolume,
        voiceVolume,
        bgmTrack,
        bgmVolume,
        voiceMod,
      });

      // 4. Update Current Audio & History
      setCurrentAudio(result);
      setAudioHistory((prev) => [result, ...prev.slice(0, 6)]);
      setDuration(result.duration);
      setCurrentTime(0);
      pauseOffsetRef.current = 0;

      // Automatically play the generated take
      playBufferAt(result.buffer, 0);

      setStatusMessage(`¡Voz de ${selectedVoice} generada con éxito con efectos SFX!`);
      setTimeout(() => setStatusMessage(null), 3500);
    } catch (err: any) {
      console.error('Error generating audio:', err);
      const msg =
        err.name === 'AbortError'
          ? 'La solicitud tardó más de 60 segundos. Por favor intenta con un texto más corto.'
          : err.message || 'Hubo un error al generar el audio.';
      setStatusMessage(`⚠️ ${msg}`);
      setTimeout(() => setStatusMessage(null), 6000);
    } finally {
      setIsGenerating(false);
    }
  };

  // Play / Pause Toggle
  const handlePlayPause = () => {
    if (!currentAudio) return;

    if (isPlaying) {
      stopPlayback();
    } else {
      playBufferAt(currentAudio.buffer, pauseOffsetRef.current);
    }
  };

  // Seek bar
  const handleSeek = (seconds: number) => {
    if (!currentAudio) return;
    pauseOffsetRef.current = seconds;
    setCurrentTime(seconds);
    if (isPlaying) {
      playBufferAt(currentAudio.buffer, seconds);
    }
  };

  // Insert tag into script from toolbar
  const handleInsertTag = (tag: string) => {
    setScript((prev) => prev + ' ' + tag);
  };

  // Preview SFX trigger
  const handlePreviewSfx = (type: SfxType) => {
    setActiveSfxTrigger(type);
    setTimeout(() => setActiveSfxTrigger(null), 1000);
  };

  // Apply Pre-made Template
  const handleApplyTemplate = (tmpl: ScriptTemplate) => {
    setScript(tmpl.scriptWithSfx);
    if (tmpl.recommendedVoice) setSelectedVoice(tmpl.recommendedVoice);
    if (tmpl.recommendedBgm) setBgmTrack(tmpl.recommendedBgm);
  };

  // Apply AI Director Script
  const handleApplyAiScript = (newScript: string, suggestedVoice?: VoiceId) => {
    setScript(newScript);
    if (suggestedVoice) {
      setSelectedVoice(suggestedVoice);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex flex-col font-['Plus_Jakarta_Sans',sans-serif]">
      {/* Top Studio Navigation Bar */}
      <header className="border-b border-slate-800/80 bg-slate-900/60 backdrop-blur-xl sticky top-0 z-40 px-4 sm:px-6 py-3.5 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-400 p-1 flex items-center justify-center shadow-lg shadow-amber-400/20 overflow-hidden">
            <img
              src="/assets/aistudio/image_91daa18a.png"
              alt="Mascota Arqui"
              className="w-full h-full object-contain"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-white tracking-tight">
                ArquiVoice Studio
              </h1>
              <span className="hidden sm:inline-block px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-400 text-slate-950">
                WAV PRO
              </span>
            </div>
            <p className="text-[11px] text-blue-300">
              Generador de audios virales y dinámicos para redes sociales (TikTok & Reels)
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* AI Director Trigger Button */}
          <button
            onClick={() => setIsAiModalOpen(true)}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-amber-400 to-yellow-400 hover:from-amber-300 hover:to-yellow-300 text-slate-950 font-bold text-xs shadow-md shadow-amber-400/20 transition-all hover:scale-102"
          >
            <Sparkles className="w-3.5 h-3.5 fill-current" />
            <span className="hidden sm:inline">Director IA</span>
            <span>(Gemini)</span>
          </button>
        </div>
      </header>

      {/* Main Studio Workspace */}
      <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-6 lg:p-8 space-y-6">
        {/* Toast / Notification Banner */}
        {statusMessage && (
          <div className="p-3 rounded-2xl bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-xs font-bold shadow-lg flex items-center justify-between animate-fade-in">
            <span className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-300 animate-spin" />
              {statusMessage}
            </span>
          </div>
        )}

        {/* Studio Grid: Mascot & Player on left, Script & Controls on right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Column: Mascot Visualizer & Master Audio Player (5 cols) */}
          <div className="lg:col-span-5 space-y-6 lg:sticky lg:top-20">
            {/* 3D Mascot Character Stage */}
            <MascotVisualizer
              isPlaying={isPlaying}
              analyserNode={analyserRef.current}
              currentScriptText={script}
              activeSfxTrigger={activeSfxTrigger}
              mascotName={mascotName}
              voiceName={selectedVoice}
            />

            {/* Master WAV Audio Player & Download Deck */}
            <AudioPlayerControls
              currentAudio={currentAudio}
              audioHistory={audioHistory}
              onSelectFromHistory={(item) => {
                setCurrentAudio(item);
                playBufferAt(item.buffer, 0);
              }}
              isPlaying={isPlaying}
              onPlayPause={handlePlayPause}
              onSeek={handleSeek}
              currentTime={currentTime}
              duration={duration}
              mascotName={mascotName}
            />
          </div>

          {/* Right Column: Script Editor, SFX Toolbar, Voice Mixer (7 cols) */}
          <div className="lg:col-span-7 space-y-6">
            {/* 1. Dynamic Script Editor */}
            <ScriptEditor
              script={script}
              onChangeScript={setScript}
              onOpenAiDirector={() => setIsAiModalOpen(true)}
              onGenerateAudio={handleGenerateAudio}
              isGenerating={isGenerating}
              onApplyTemplate={handleApplyTemplate}
              mascotName={mascotName}
            />

            {/* 2. Sound Effects (SFX) Toolbar */}
            <SfxToolbar
              onInsertTag={handleInsertTag}
              onPreviewSfx={handlePreviewSfx}
            />

            {/* 3. Voice Settings & Multi-Track Console Mixer */}
            <VoiceSettingsPanel
              selectedVoice={selectedVoice}
              onSelectVoice={setSelectedVoice}
              voiceMod={voiceMod}
              onChangeVoiceMod={setVoiceMod}
              bgmTrack={bgmTrack}
              onChangeBgmTrack={setBgmTrack}
              voiceVolume={voiceVolume}
              onChangeVoiceVolume={setVoiceVolume}
              sfxVolume={sfxVolume}
              onChangeSfxVolume={setSfxVolume}
              bgmVolume={bgmVolume}
              onChangeBgmVolume={setBgmVolume}
              stylePrompt={stylePrompt}
              onChangeStylePrompt={setStylePrompt}
              geminiActive={geminiActive}
            />
          </div>
        </div>
      </main>

      {/* AI Script Director Modal */}
      <AiDirectorModal
        isOpen={isAiModalOpen}
        onClose={() => setIsAiModalOpen(false)}
        onApplyScript={handleApplyAiScript}
        mascotName={mascotName}
      />

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 py-4 px-6 text-center text-xs text-slate-500">
        <p>
          ArquiVoice Studio • Voces dinámicas para redes sociales • 12 Efectos de sonido SFX • Descarga en formato WAV (.wav)
        </p>
      </footer>
    </div>
  );
}
