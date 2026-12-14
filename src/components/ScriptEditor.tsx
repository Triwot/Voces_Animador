import React, { useRef } from 'react';
import {
  Sparkles,
  Wand2,
  FileText,
  Play,
  RotateCcw,
  Zap,
  Clock,
  LayoutTemplate,
  HelpCircle,
} from 'lucide-react';
import { SCRIPT_TEMPLATES } from '../data/sfxList';
import { ScriptTemplate } from '../types';

interface ScriptEditorProps {
  script: string;
  onChangeScript: (val: string) => void;
  onOpenAiDirector: () => void;
  onGenerateAudio: () => void;
  isGenerating: boolean;
  onApplyTemplate: (template: ScriptTemplate) => void;
  mascotName?: string;
}

export const ScriptEditor: React.FC<ScriptEditorProps> = ({
  script,
  onChangeScript,
  onOpenAiDirector,
  onGenerateAudio,
  isGenerating,
  onApplyTemplate,
  mascotName = 'Arqui',
}) => {
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  // Analyze script for tags and metrics
  const sfxTags = (script.match(/\[(whoosh|pop|ding|boing|tada|sparkle|record_scratch|horn|applause|cash|level_up|dramatic)\]/gi) || []);
  const cleanSpoken = script.replace(/\[\w+\]/g, '').replace(/\s+/g, ' ').trim();
  const words = cleanSpoken ? cleanSpoken.split(/\s+/).length : 0;
  // Average speaking pace for high-energy social media mascot: ~165 words per minute
  const estimatedSeconds = Math.max(1, Math.round((words / 165) * 60 + sfxTags.length * 0.4));

  const insertTagAtCursor = (tag: string) => {
    const el = textareaRef.current;
    if (!el) {
      onChangeScript(script + ' ' + tag);
      return;
    }

    const start = el.selectionStart;
    const end = el.selectionEnd;
    const newText = script.substring(0, start) + ' ' + tag + ' ' + script.substring(end);
    onChangeScript(newText);

    setTimeout(() => {
      el.focus();
      const pos = start + tag.length + 2;
      el.setSelectionRange(pos, pos);
    }, 50);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-5 border border-slate-800 shadow-xl space-y-4">
      {/* Top action bar: Templates & AI Assistant */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-amber-400 text-slate-950 flex items-center justify-center font-bold">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              Guion Dinámico de la Mascota
            </h3>
            <p className="text-xs text-slate-400">
              Escribe el texto e inserta etiquetas <span className="font-mono text-amber-300">[sfx]</span> para efectos de sonido
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* AI Script Director Button */}
          <button
            onClick={onOpenAiDirector}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold text-xs shadow-md shadow-blue-500/20 transition-all hover:scale-102"
          >
            <Sparkles className="w-3.5 h-3.5 text-amber-300" />
            <span>Hacerlo Viral con IA (Gemini)</span>
          </button>
        </div>
      </div>

      {/* Pre-made Templates Dropdown Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs">
        <span className="text-slate-500 text-[11px] font-semibold whitespace-nowrap flex items-center gap-1">
          <LayoutTemplate className="w-3.5 h-3.5" />
          Plantillas Virales:
        </span>
        {SCRIPT_TEMPLATES.map((tmpl) => (
          <button
            key={tmpl.id}
            onClick={() => onApplyTemplate(tmpl)}
            className="px-2.5 py-1 rounded-lg bg-slate-950 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-amber-400/40 text-[11px] whitespace-nowrap flex items-center gap-1.5 transition-all"
          >
            <span>{tmpl.emoji}</span>
            <span>{tmpl.title}</span>
          </button>
        ))}
      </div>

      {/* Main Textarea */}
      <div className="relative">
        <textarea
          ref={textareaRef}
          value={script}
          onChange={(e) => onChangeScript(e.target.value)}
          placeholder={`Escribe aquí lo que ${mascotName} dirá...\nEjemplo:\n¡¡Hola amigos!! [whoosh] ¿Sabías que hoy tenemos sorpresas épicas? [ding] ¡Quédate hasta el final! [tada]`}
          rows={5}
          className="w-full bg-slate-950 border border-slate-800 rounded-2xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-amber-400 focus:ring-1 focus:ring-amber-400 transition-all font-medium leading-relaxed resize-y"
        />

        {/* Floating Quick SFX inserts on bottom-right */}
        <div className="absolute bottom-3 right-3 flex items-center gap-1 bg-slate-900/90 backdrop-blur-md px-2 py-1 rounded-xl border border-slate-700/80 text-[11px]">
          <span className="text-slate-400 text-[10px] mr-1">Rápidos:</span>
          {['[whoosh]', '[pop]', '[ding]', '[boing]', '[tada]'].map((tag) => (
            <button
              key={tag}
              onClick={() => insertTagAtCursor(tag)}
              className="px-1.5 py-0.5 rounded bg-slate-800 hover:bg-amber-400 hover:text-slate-950 text-amber-300 font-mono text-[10px] transition-colors"
            >
              {tag}
            </button>
          ))}
        </div>
      </div>

      {/* Script Metrics & Tags detected */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400 pt-1">
        <div className="flex items-center gap-4">
          <span className="flex items-center gap-1">
            <span className="font-bold text-slate-200">{words}</span> palabras
          </span>
          <span className="flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Estimado: <span className="font-bold text-amber-300 font-mono">{estimatedSeconds}s</span> (Reel ideal)
          </span>
          <span className="flex items-center gap-1">
            <Zap className="w-3.5 h-3.5 text-cyan-400" />
            Efectos SFX: <span className="font-bold text-cyan-300 font-mono">{sfxTags.length}</span>
          </span>
        </div>

        {/* Generate Audio Button */}
        <button
          onClick={onGenerateAudio}
          disabled={isGenerating || !cleanSpoken}
          className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 hover:from-amber-300 hover:to-amber-400 text-slate-950 font-black text-xs sm:text-sm shadow-xl shadow-amber-400/20 disabled:opacity-40 transition-all hover:scale-102 active:scale-98 flex items-center justify-center gap-2"
        >
          {isGenerating ? (
            <>
              <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
              <span>Sintetizando Voz y Mezclando SFX...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 fill-current" />
              <span>Generar Audio de {mascotName} (.WAV)</span>
            </>
          )}
        </button>
      </div>

      {/* Detected tags preview badges */}
      {sfxTags.length > 0 && (
        <div className="flex items-center gap-1.5 flex-wrap bg-slate-950/60 p-2.5 rounded-xl border border-slate-800/80">
          <span className="text-[11px] text-slate-500 font-semibold mr-1">Efectos detectados en orden:</span>
          {sfxTags.map((t, idx) => (
            <span
              key={idx}
              className="px-2 py-0.5 rounded-md bg-amber-400/10 text-amber-300 font-mono text-[10px] border border-amber-400/20"
            >
              {t}
            </span>
          ))}
        </div>
      )}
    </div>
  );
};
