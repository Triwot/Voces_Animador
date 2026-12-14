import React, { useState } from 'react';
import {
  Sparkles,
  X,
  Send,
  Loader2,
  Check,
  Copy,
  Lightbulb,
  ArrowRight,
  Flame,
  Radio,
} from 'lucide-react';
import { VoiceId } from '../types';

interface AiDirectorModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyScript: (script: string, suggestedVoice?: VoiceId) => void;
  mascotName?: string;
}

export const AiDirectorModal: React.FC<AiDirectorModalProps> = ({
  isOpen,
  onClose,
  onApplyScript,
  mascotName = 'Arqui',
}) => {
  const [rawIdea, setRawIdea] = useState<string>('');
  const [goal, setGoal] = useState<string>('tiktok_viral');
  const [mood, setMood] = useState<string>('hyper_fun');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [result, setResult] = useState<{
    enhancedScript?: string;
    cleanSpokenText?: string;
    hooks?: string[];
    sfxPlaced?: string[];
    caption?: string;
    voiceRecommendation?: string;
  } | null>(null);
  const [copiedCaption, setCopiedCaption] = useState<boolean>(false);

  if (!isOpen) return null;

  const handleGenerate = async () => {
    if (!rawIdea.trim()) return;
    setIsLoading(true);

    try {
      const res = await fetch('/api/script-director', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          rawText: rawIdea,
          goal,
          mood,
          mascotName,
        }),
      });

      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error('Error generating script with AI Director:', err);
      // Fallback
      setResult({
        enhancedScript: `¡¡Hey amigooos!! [whoosh] Soy ${mascotName} y tienen que escuchar esto: ${rawIdea} [ding] ¡Está increíble! [tada]`,
        hooks: [`¡Alto ahí! [whoosh] Mira esto...`, `¿Sabías que ${mascotName} tiene una noticia? [pop]`],
        caption: `¡Noticia bomba con ${mascotName}! 🚀✨ Comenta y dale like. #${mascotName} #Viral`,
        voiceRecommendation: 'Puck',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleApply = () => {
    if (result?.enhancedScript) {
      onApplyScript(
        result.enhancedScript,
        (result.voiceRecommendation as VoiceId) || 'Puck'
      );
      onClose();
    }
  };

  const handleCopyCaption = () => {
    if (result?.caption) {
      navigator.clipboard.writeText(result.caption);
      setCopiedCaption(true);
      setTimeout(() => setCopiedCaption(false), 2000);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl shadow-2xl overflow-hidden max-h-[90vh] flex flex-col">
        {/* Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between bg-gradient-to-r from-blue-950 via-slate-900 to-indigo-950">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-400 text-slate-950 flex items-center justify-center shadow-lg shadow-amber-400/20">
              <Sparkles className="w-5 h-5 fill-current" />
            </div>
            <div>
              <h2 className="text-base font-bold text-white flex items-center gap-2">
                Director de Guiones Virales (Gemini 3.8)
              </h2>
              <p className="text-xs text-blue-200">
                Transforma cualquier idea seria en un guion súper dinámico para {mascotName}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Idea Input */}
          <div>
            <label className="text-xs font-bold text-slate-300 block mb-1.5">
              ¿Qué quieres comunicar o vender con {mascotName}?
            </label>
            <textarea
              value={rawIdea}
              onChange={(e) => setRawIdea(e.target.value)}
              placeholder="Ej: Lanzamos una promoción de 2x1 en entradas este viernes y queremos que todos compartan el video antes de que se acaben los cupos."
              rows={3}
              className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all"
            />
          </div>

          {/* Format & Mood Selectors */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Formato Social Media:
              </label>
              <select
                value={goal}
                onChange={(e) => setGoal(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
              >
                <option value="tiktok_viral">🔥 TikTok / Reels (Gancho de 3s)</option>
                <option value="oferta_bomba">💥 Oferta / Anuncio Promocional</option>
                <option value="comedia_meme">😂 Comedia & Humor de Mascota</option>
                <option value="dato_curioso">🧠 Dato Curioso / Sabías Qué</option>
                <option value="reto_comunidad">🏆 Reto & Llamado a la Acción</option>
              </select>
            </div>

            <div>
              <label className="text-xs font-semibold text-slate-400 block mb-1">
                Personalidad / Energía:
              </label>
              <select
                value={mood}
                onChange={(e) => setMood(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-400"
              >
                <option value="hyper_fun">🌟 Súper Alegre y Enérgico (Recomendado)</option>
                <option value="mischievous">😏 Travieso y Juguetón</option>
                <option value="epic_hype">⚡ Modo Hype / Euforia Máxima</option>
                <option value="mysterious">🕵️ Misterioso con Revelación</option>
              </select>
            </div>
          </div>

          {/* Quick Idea Starters */}
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-500 flex items-center gap-1">
              <Lightbulb className="w-3.5 h-3.5 text-amber-400" />
              Ideas rápidas:
            </span>
            {[
              'Promoción de fin de semana',
              'Pregunta interactiva para comentarios',
              'Consejo rápido con humor',
              'Agradecimiento a los 10k seguidores',
            ].map((starter, i) => (
              <button
                key={i}
                onClick={() => setRawIdea(starter)}
                className="px-2.5 py-1 rounded-lg bg-slate-800/80 hover:bg-slate-700 text-slate-300 text-[11px] transition-colors"
              >
                {starter}
              </button>
            ))}
          </div>

          {/* Generate Button */}
          <button
            onClick={handleGenerate}
            disabled={isLoading || !rawIdea.trim()}
            className="w-full py-3 px-4 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-sm flex items-center justify-center gap-2 shadow-lg shadow-amber-400/20 disabled:opacity-50 transition-all"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                El Director IA está creando el guion y colocando los efectos SFX...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generar Guion Viral con Efectos de Sonido
              </>
            )}
          </button>

          {/* Result Section */}
          {result && (
            <div className="bg-slate-950 rounded-2xl p-4 border border-amber-400/30 space-y-4">
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <Flame className="w-4 h-4 text-amber-400" />
                    Guion Optimizado con SFX
                  </span>
                  {result.voiceRecommendation && (
                    <span className="text-[11px] px-2 py-0.5 rounded bg-amber-400/20 text-amber-300 font-mono">
                      Voz sugerida: {result.voiceRecommendation}
                    </span>
                  )}
                </div>
                <div className="bg-slate-900 rounded-xl p-3 text-sm text-slate-100 font-medium leading-relaxed border border-slate-800 whitespace-pre-wrap">
                  {result.enhancedScript}
                </div>
              </div>

              {/* Alternative Hooks */}
              {result.hooks && result.hooks.length > 0 && (
                <div>
                  <span className="text-[11px] font-bold text-slate-400 block mb-1">
                    Ganchos alternativos de 3 segundos:
                  </span>
                  <div className="space-y-1.5">
                    {result.hooks.map((h, idx) => (
                      <div
                        key={idx}
                        className="text-xs bg-slate-900/80 p-2 rounded-lg text-slate-300 border border-slate-800 flex items-center justify-between"
                      >
                        <span>{h}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Caption Ready to Copy */}
              {result.caption && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-[11px] font-bold text-slate-400">
                      Copy / Caption para Redes Sociales:
                    </span>
                    <button
                      onClick={handleCopyCaption}
                      className="text-[11px] text-amber-400 hover:text-amber-300 flex items-center gap-1 font-semibold"
                    >
                      {copiedCaption ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      {copiedCaption ? '¡Copiado!' : 'Copiar Copy'}
                    </button>
                  </div>
                  <div className="text-xs bg-slate-900/60 p-2.5 rounded-lg text-slate-400 italic border border-slate-800">
                    {result.caption}
                  </div>
                </div>
              )}

              {/* Apply Button */}
              <button
                onClick={handleApply}
                className="w-full py-2.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-2 shadow-md transition-all"
              >
                <Check className="w-4 h-4" />
                Cargar este Guion en el Estudio de Grabación
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
