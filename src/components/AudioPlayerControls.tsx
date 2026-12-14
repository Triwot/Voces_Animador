import React, { useEffect, useRef, useState } from 'react';
import {
  Play,
  Pause,
  RotateCcw,
  Download,
  Share2,
  Check,
  Music2,
  FileAudio,
  Volume2,
  Sparkles,
  History,
} from 'lucide-react';
import { GeneratedAudioResult } from '../types';

interface AudioPlayerControlsProps {
  currentAudio: GeneratedAudioResult | null;
  audioHistory: GeneratedAudioResult[];
  onSelectFromHistory: (item: GeneratedAudioResult) => void;
  isPlaying: boolean;
  onPlayPause: () => void;
  onSeek: (seconds: number) => void;
  currentTime: number;
  duration: number;
  mascotName?: string;
}

export const AudioPlayerControls: React.FC<AudioPlayerControlsProps> = ({
  currentAudio,
  audioHistory,
  onSelectFromHistory,
  isPlaying,
  onPlayPause,
  onSeek,
  currentTime,
  duration,
  mascotName = 'Arqui',
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [downloadSuccess, setDownloadSuccess] = useState<boolean>(false);
  const [copiedLink, setCopiedLink] = useState<boolean>(false);

  // Draw Audio Waveform from currentAudio.buffer
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    ctx.clearRect(0, 0, width, height);

    if (!currentAudio || !currentAudio.buffer) {
      // Draw placeholder idle wave
      ctx.fillStyle = '#1e293b';
      const barCount = 64;
      const barWidth = width / barCount;
      for (let i = 0; i < barCount; i++) {
        const h = 4 + Math.sin(i * 0.2) * 2;
        ctx.fillRect(i * barWidth + 1, height / 2 - h / 2, barWidth - 2, h);
      }
      return;
    }

    const buffer = currentAudio.buffer;
    const channelData = buffer.getChannelData(0);
    const barCount = 70;
    const step = Math.floor(channelData.length / barCount);
    const barWidth = width / barCount;

    const playheadRatio = duration > 0 ? currentTime / duration : 0;

    for (let i = 0; i < barCount; i++) {
      let max = 0;
      for (let j = 0; j < step; j++) {
        const val = Math.abs(channelData[i * step + j] || 0);
        if (val > max) max = val;
      }

      const barHeight = Math.max(4, max * height * 0.88);
      const x = i * barWidth;
      const y = (height - barHeight) / 2;

      const barProgress = i / barCount;
      if (barProgress <= playheadRatio) {
        // Played section: vibrant yellow/amber
        ctx.fillStyle = '#fbbf24';
      } else {
        // Unplayed section: sleek slate-blue
        ctx.fillStyle = '#334155';
      }

      // Draw rounded bar
      ctx.beginPath();
      ctx.roundRect(x + 1, y, Math.max(2, barWidth - 2), barHeight, 3);
      ctx.fill();
    }
  }, [currentAudio, currentTime, duration]);

  const handleDownload = () => {
    if (!currentAudio) return;
    const link = document.createElement('a');
    link.href = currentAudio.blobUrl;
    link.download = `${mascotName.toLowerCase()}_audio_viral_${Date.now()}.wav`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setDownloadSuccess(true);
    setTimeout(() => setDownloadSuccess(false), 2500);
  };

  const formatTime = (secs: number) => {
    const mins = Math.floor(secs / 60);
    const remaining = Math.floor(secs % 60);
    const ms = Math.floor((secs % 1) * 10);
    return `${mins.toString().padStart(2, '0')}:${remaining.toString().padStart(2, '0')}.${ms}`;
  };

  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (!canvasRef.current || duration <= 0) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const ratio = Math.max(0, Math.min(1, clickX / rect.width));
    onSeek(ratio * duration);
  };

  return (
    <div className="bg-slate-900/90 backdrop-blur-md rounded-2xl p-5 border border-slate-800 shadow-2xl space-y-4">
      {/* Header bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
            <FileAudio className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Audio Master Final (WAV 16-Bit)
              {currentAudio && (
                <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
                  Listo para Descarga
                </span>
              )}
            </h3>
            <p className="text-xs text-slate-400">
              Voz de la Mascota + Efectos SFX sincronizados + Música de Fondo
            </p>
          </div>
        </div>

        {/* Download WAV Button */}
        {currentAudio && (
          <button
            onClick={handleDownload}
            className="flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-white font-black text-xs shadow-lg shadow-emerald-500/20 transition-all hover:scale-102 active:scale-98"
          >
            {downloadSuccess ? (
              <>
                <Check className="w-4 h-4" />
                ¡Archivo WAV Descargado!
              </>
            ) : (
              <>
                <Download className="w-4 h-4" />
                Descargar Audio WAV (.wav)
              </>
            )}
          </button>
        )}
      </div>

      {/* Interactive Waveform Canvas */}
      <div className="relative bg-slate-950 rounded-2xl p-3 border border-slate-800">
        <canvas
          ref={canvasRef}
          width={800}
          height={68}
          onClick={handleCanvasClick}
          className="w-full h-16 cursor-pointer rounded-xl"
        />

        {/* Time counter overlay */}
        <div className="flex items-center justify-between text-xs font-mono text-slate-400 mt-2 px-1">
          <span className="text-amber-400 font-bold">{formatTime(currentTime)}</span>
          <span className="text-[11px] text-slate-500">
            {currentAudio
              ? `${currentAudio.sfxTimestamps.length} Efectos SFX colocados`
              : 'Genera un audio para visualizar'}
          </span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>

      {/* Playback Controls Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <div className="flex items-center gap-2">
          {/* Play/Pause */}
          <button
            onClick={onPlayPause}
            disabled={!currentAudio}
            className={`w-11 h-11 rounded-2xl flex items-center justify-center font-bold transition-all shadow-md ${
              currentAudio
                ? isPlaying
                  ? 'bg-rose-500 hover:bg-rose-600 text-white shadow-rose-500/30'
                  : 'bg-amber-400 hover:bg-amber-300 text-slate-950 shadow-amber-400/30 hover:scale-105'
                : 'bg-slate-800 text-slate-600 cursor-not-allowed'
            }`}
          >
            {isPlaying ? (
              <Pause className="w-5 h-5 fill-current" />
            ) : (
              <Play className="w-5 h-5 fill-current ml-0.5" />
            )}
          </button>

          {/* Replay */}
          <button
            onClick={() => onSeek(0)}
            disabled={!currentAudio}
            title="Reiniciar reproducción"
            className="p-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 disabled:opacity-40 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>

        {/* SFX Markers Pills */}
        {currentAudio && currentAudio.sfxTimestamps.length > 0 && (
          <div className="flex items-center gap-1.5 overflow-x-auto max-w-full py-1 text-[11px]">
            <span className="text-slate-500 text-[10px] font-semibold uppercase">Pistas SFX:</span>
            {currentAudio.sfxTimestamps.map((item, idx) => (
              <span
                key={idx}
                className="px-2 py-0.5 rounded-md bg-slate-800 text-amber-300 font-mono text-[10px] border border-slate-700"
              >
                [{item.sfx}] @ {item.timeSec}s
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Audio History Drawer / Previous Takes */}
      {audioHistory.length > 1 && (
        <div className="pt-3 border-t border-slate-800">
          <div className="flex items-center gap-1.5 text-xs font-bold text-slate-400 mb-2">
            <History className="w-3.5 h-3.5 text-amber-400" />
            Tomas Anteriores Grabadas ({audioHistory.length}):
          </div>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {audioHistory.map((item, i) => {
              const isSelected = currentAudio?.blobUrl === item.blobUrl;
              return (
                <button
                  key={i}
                  onClick={() => onSelectFromHistory(item)}
                  className={`flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-medium border transition-all whitespace-nowrap ${
                    isSelected
                      ? 'bg-amber-400/20 text-amber-300 border-amber-400'
                      : 'bg-slate-950 hover:bg-slate-800 text-slate-400 border-slate-800'
                  }`}
                >
                  <Play className="w-3 h-3" />
                  <span>Toma #{audioHistory.length - i}</span>
                  <span className="text-[10px] text-slate-500 font-mono">
                    {Math.round(item.duration)}s
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
};
