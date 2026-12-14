import React, { useEffect, useState } from 'react';
import { Sparkles, Volume2, Music, Radio, Smile, Star, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface MascotVisualizerProps {
  isPlaying: boolean;
  analyserNode: AnalyserNode | null;
  currentScriptText: string;
  activeSfxTrigger: string | null;
  mascotName?: string;
  voiceName?: string;
}

export const MascotVisualizer: React.FC<MascotVisualizerProps> = ({
  isPlaying,
  analyserNode,
  currentScriptText,
  activeSfxTrigger,
  mascotName = 'Arqui',
  voiceName = 'Puck',
}) => {
  const [audioLevel, setAudioLevel] = useState<number>(0);
  const [blink, setBlink] = useState<boolean>(false);
  const [reaction, setReaction] = useState<'idle' | 'wave' | 'jump' | 'cheer'>('idle');

  // Eye blinking cycle
  useEffect(() => {
    const blinkInterval = setInterval(() => {
      setBlink(true);
      setTimeout(() => setBlink(false), 180);
    }, 3800);
    return () => clearInterval(blinkInterval);
  }, []);

  // Audio frequency analysis for mascot lip-sync / bounce
  useEffect(() => {
    if (!isPlaying || !analyserNode) {
      setAudioLevel(0);
      return;
    }

    let animationFrameId: number;
    const dataArray = new Uint8Array(analyserNode.frequencyBinCount);

    const updateMeter = () => {
      analyserNode.getByteFrequencyData(dataArray);
      let sum = 0;
      // sample vocal voice range (~100Hz to 3kHz)
      const sampleCount = Math.min(32, dataArray.length);
      for (let i = 0; i < sampleCount; i++) {
        sum += dataArray[i];
      }
      const avg = sum / sampleCount;
      const normalized = Math.min(1, avg / 140);
      setAudioLevel(normalized);
      animationFrameId = requestAnimationFrame(updateMeter);
    };

    updateMeter();
    return () => cancelAnimationFrame(animationFrameId);
  }, [isPlaying, analyserNode]);

  // Trigger temporary celebration reaction when activeSfxTrigger appears
  useEffect(() => {
    if (activeSfxTrigger) {
      if (activeSfxTrigger === 'boing') setReaction('jump');
      else if (activeSfxTrigger === 'tada' || activeSfxTrigger === 'applause') setReaction('cheer');
      else if (activeSfxTrigger === 'whoosh') setReaction('wave');
      else setReaction('jump');

      const timer = setTimeout(() => setReaction('idle'), 1200);
      return () => clearTimeout(timer);
    }
  }, [activeSfxTrigger]);

  // Clean script text for speech bubble preview
  const displaySnippet = currentScriptText
    ? currentScriptText.replace(/\[\w+\]/g, '').trim()
    : '¡Hola! Escribe un texto o usa una plantilla viral para darme voz.';

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-blue-600 via-blue-700 to-indigo-900 p-6 shadow-2xl border border-blue-400/30 flex flex-col items-center justify-between min-h-[380px]">
      {/* Background visual ambience elements */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div className="absolute -top-12 -left-12 w-48 h-48 rounded-full bg-amber-400 blur-3xl animate-pulse" />
        <div className="absolute -bottom-12 -right-12 w-56 h-56 rounded-full bg-cyan-400 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(#ffffff_1px,transparent_1px)] [background-size:24px_24px] opacity-15" />
      </div>

      {/* Top Status Bar */}
      <div className="w-full relative z-10 flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          <span
            className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase shadow-sm transition-all ${
              isPlaying
                ? 'bg-rose-500 text-white animate-pulse shadow-rose-500/50'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-400/30'
            }`}
          >
            <span
              className={`w-2 h-2 rounded-full ${
                isPlaying ? 'bg-white' : 'bg-emerald-400'
              }`}
            />
            {isPlaying ? 'Al Aire • Hablando' : 'Estudio Listo'}
          </span>
          <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs bg-white/10 text-blue-100 backdrop-blur-sm border border-white/10">
            <Radio className="w-3 h-3 text-amber-300" />
            Voz: {voiceName}
          </span>
        </div>

        {/* Mascot Quick Reactions */}
        <div className="flex items-center gap-1.5 bg-black/20 backdrop-blur-md px-2 py-1 rounded-xl border border-white/10">
          <button
            onClick={() => {
              setReaction('jump');
              setTimeout(() => setReaction('idle'), 1000);
            }}
            title="Hacer rebotar a Arqui"
            className="p-1 rounded-lg hover:bg-white/20 text-blue-100 transition-colors"
          >
            <Zap className="w-3.5 h-3.5 text-amber-300" />
          </button>
          <button
            onClick={() => {
              setReaction('cheer');
              setTimeout(() => setReaction('idle'), 1000);
            }}
            title="Celebrar"
            className="p-1 rounded-lg hover:bg-white/20 text-blue-100 transition-colors"
          >
            <Star className="w-3.5 h-3.5 text-yellow-300" />
          </button>
          <button
            onClick={() => {
              setReaction('wave');
              setTimeout(() => setReaction('idle'), 1000);
            }}
            title="Saludar"
            className="p-1 rounded-lg hover:bg-white/20 text-blue-100 transition-colors"
          >
            <Smile className="w-3.5 h-3.5 text-cyan-300" />
          </button>
        </div>
      </div>

      {/* Comic Speech Bubble */}
      <div className="relative z-10 w-full max-w-md my-1">
        <motion.div
          animate={{
            scale: isPlaying ? [1, 1.02, 0.99, 1] : 1,
            y: isPlaying ? [0, -3, 0] : 0,
          }}
          transition={{ repeat: isPlaying ? Infinity : 0, duration: 1.2 }}
          className="bg-white/95 text-slate-900 rounded-2xl p-3.5 shadow-xl border-2 border-amber-300 relative text-center"
        >
          <p className="text-xs sm:text-sm font-bold line-clamp-2 leading-relaxed text-slate-800">
            "{displaySnippet}"
          </p>

          {/* Speech Bubble Arrow pointing down to mascot */}
          <div className="absolute -bottom-2.5 left-1/2 -translate-x-1/2 w-0 h-0 border-x-8 border-x-transparent border-t-8 border-t-amber-300" />
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-0 h-0 border-x-6 border-x-transparent border-t-6 border-t-white" />
        </motion.div>
      </div>

      {/* Mascot Visual Area with Audio Reactivity */}
      <div className="relative z-10 my-2 flex items-center justify-center">
        {/* SFX Explosion particle overlay */}
        <AnimatePresence>
          {activeSfxTrigger && (
            <motion.div
              initial={{ scale: 0, opacity: 0, y: 10 }}
              animate={{ scale: 1.2, opacity: 1, y: -20 }}
              exit={{ scale: 1.5, opacity: 0 }}
              transition={{ duration: 0.6 }}
              className="absolute -top-8 z-30 px-3 py-1 rounded-full bg-gradient-to-r from-amber-400 to-orange-500 text-slate-950 font-black text-xs shadow-lg uppercase tracking-wider flex items-center gap-1.5"
            >
              <Sparkles className="w-4 h-4 text-white" />
              ¡SFX: [{activeSfxTrigger.toUpperCase()}]!
            </motion.div>
          )}
        </AnimatePresence>

        {/* Audio Reactivity Aura Rings */}
        <div
          className="absolute rounded-full transition-transform duration-75 pointer-events-none"
          style={{
            width: '260px',
            height: '260px',
            background: 'radial-gradient(circle, rgba(251,191,36,0.25) 0%, transparent 70%)',
            transform: `scale(${1 + audioLevel * 0.45})`,
            opacity: isPlaying ? 0.8 : 0.2,
          }}
        />

        {/* Mascot Character Container */}
        <motion.div
          animate={{
            y:
              reaction === 'jump'
                ? [-25, 0, -12, 0]
                : reaction === 'cheer'
                ? [-10, 0, -10, 0]
                : isPlaying
                ? [0, -6 - audioLevel * 10, 0]
                : [0, -3, 0],
            rotate:
              reaction === 'wave'
                ? [0, -4, 4, -4, 0]
                : reaction === 'cheer'
                ? [-3, 3, -3, 3, 0]
                : isPlaying
                ? [-(audioLevel * 2), audioLevel * 2, 0]
                : 0,
            scale: reaction === 'jump' ? [1, 1.08, 0.96, 1] : 1,
          }}
          transition={{
            duration: reaction !== 'idle' ? 0.7 : isPlaying ? 0.28 : 2.8,
            repeat: reaction === 'idle' ? Infinity : 0,
            ease: 'easeInOut',
          }}
          className="relative w-48 h-48 sm:w-56 sm:h-56 cursor-pointer select-none group"
          onClick={() => {
            setReaction('jump');
            setTimeout(() => setReaction('idle'), 800);
          }}
        >
          {/* Real Mascot Image provided by User */}
          <div className="w-full h-full rounded-2xl overflow-hidden p-2 flex items-center justify-center filter drop-shadow-[0_12px_24px_rgba(0,0,0,0.45)]">
            <img
              src="/assets/aistudio/image_91daa18a.png"
              alt="Mascota Arqui - Arco Amarillo Animado"
              className="w-full h-full object-contain transform group-hover:scale-105 transition-transform duration-300"
            />
          </div>

          {/* Interactive Talking Mouth Overlay when speaking */}
          {isPlaying && (
            <motion.div
              animate={{
                scaleY: [0.6, 1.4 + audioLevel * 0.8, 0.8],
                scaleX: [0.9, 1.1, 0.95],
              }}
              transition={{ repeat: Infinity, duration: 0.18 }}
              className="absolute top-[28%] left-[48%] -translate-x-1/2 w-5 h-3 rounded-full bg-slate-900 border border-amber-300/40 pointer-events-none opacity-80"
            >
              <div className="w-full h-1/2 bg-rose-500 rounded-b-full mt-auto mx-auto" />
            </motion.div>
          )}

          {/* Blinking eyes simulation overlay */}
          {blink && !isPlaying && (
            <div className="absolute top-[20%] left-[36%] w-16 h-2 bg-amber-400 rounded-full pointer-events-none z-20" />
          )}
        </motion.div>
      </div>

      {/* Audio Reactive Waveform Indicator */}
      <div className="w-full relative z-10 flex items-center justify-between bg-slate-950/40 backdrop-blur-md rounded-2xl p-3 border border-white/10 mt-1">
        <div className="flex items-center gap-2">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center ${
              isPlaying ? 'bg-amber-400 text-slate-950' : 'bg-blue-900/60 text-blue-200'
            }`}
          >
            <Volume2 className="w-4 h-4" />
          </div>
          <div>
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{mascotName} The Arch</span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-amber-400/20 text-amber-300 font-semibold">
                3D Mascot
              </span>
            </div>
            <p className="text-[11px] text-blue-200">
              {isPlaying ? 'Modulando frecuencias de voz...' : 'Listo para grabar y descargar .WAV'}
            </p>
          </div>
        </div>

        {/* Live Audio Bars */}
        <div className="flex items-end gap-1 h-6 px-2">
          {[40, 75, 55, 90, 60, 85, 45, 95, 70, 50].map((h, i) => (
            <span
              key={i}
              className={`w-1 rounded-full transition-all duration-75 ${
                isPlaying ? 'bg-amber-400 shadow-sm shadow-amber-400/50' : 'bg-blue-400/30'
              }`}
              style={{
                height: isPlaying
                  ? `${Math.max(4, Math.min(24, (h / 100) * 24 * (0.3 + audioLevel * 1.4)))}px`
                  : '4px',
              }}
            />
          ))}
        </div>
      </div>
    </div>
  );
};
