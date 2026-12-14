import React, { useState } from 'react';
import {
  Volume2,
  Plus,
  Play,
  Wind,
  Sparkles,
  Bell,
  ChevronsUp,
  Trophy,
  Flame,
  Disc,
  Megaphone,
  HeartHandshake,
  Coins,
  Zap,
  AlertCircle,
} from 'lucide-react';
import { SFX_ITEMS } from '../data/sfxList';
import { SfxItem, SfxType } from '../types';
import { sfxSynthesizer } from '../utils/sfxSynthesizer';

interface SfxToolbarProps {
  onInsertTag: (tag: string) => void;
  onPreviewSfx?: (type: SfxType) => void;
}

const ICON_MAP: Record<string, React.ReactNode> = {
  Wind: <Wind className="w-3.5 h-3.5" />,
  Sparkles: <Sparkles className="w-3.5 h-3.5" />,
  Bell: <Bell className="w-3.5 h-3.5" />,
  ChevronsUp: <ChevronsUp className="w-3.5 h-3.5" />,
  Trophy: <Trophy className="w-3.5 h-3.5" />,
  Flame: <Flame className="w-3.5 h-3.5" />,
  Disc: <Disc className="w-3.5 h-3.5" />,
  Megaphone: <Megaphone className="w-3.5 h-3.5" />,
  HeartHandshake: <HeartHandshake className="w-3.5 h-3.5" />,
  Coins: <Coins className="w-3.5 h-3.5" />,
  Zap: <Zap className="w-3.5 h-3.5" />,
  AlertCircle: <AlertCircle className="w-3.5 h-3.5" />,
};

export const SfxToolbar: React.FC<SfxToolbarProps> = ({ onInsertTag, onPreviewSfx }) => {
  const [filter, setFilter] = useState<'all' | 'comic' | 'transicion' | 'revelacion' | 'social'>('all');
  const [activePreview, setActivePreview] = useState<string | null>(null);

  const filteredItems = SFX_ITEMS.filter((item) => {
    if (filter === 'all') return true;
    return item.category === filter;
  });

  const handlePreview = async (e: React.MouseEvent, sfx: SfxItem) => {
    e.stopPropagation();
    setActivePreview(sfx.id);
    await sfxSynthesizer.preview(sfx.id);
    if (onPreviewSfx) {
      onPreviewSfx(sfx.id);
    }
    setTimeout(() => {
      setActivePreview(null);
    }, 600);
  };

  return (
    <div className="bg-slate-900/80 backdrop-blur-md rounded-2xl p-4 border border-slate-800 shadow-xl">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 mb-3">
        <div>
          <h3 className="text-sm font-bold text-white flex items-center gap-2">
            <Volume2 className="w-4 h-4 text-amber-400" />
            Efectos de Sonido Dinámicos (SFX)
          </h3>
          <p className="text-xs text-slate-400">
            Haz clic en <span className="text-amber-400 font-semibold">+ Insertar</span> para añadirlo al guion, o en el icono de reproducción para escucharlo.
          </p>
        </div>

        {/* Category Filter Pills */}
        <div className="flex items-center gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800 text-[11px] overflow-x-auto max-w-full">
          <button
            onClick={() => setFilter('all')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'all'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Todos ({SFX_ITEMS.length})
          </button>
          <button
            onClick={() => setFilter('comic')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'comic'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Cómicos
          </button>
          <button
            onClick={() => setFilter('transicion')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'transicion'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Transición
          </button>
          <button
            onClick={() => setFilter('revelacion')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'revelacion'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Revelación
          </button>
          <button
            onClick={() => setFilter('social')}
            className={`px-2.5 py-1 rounded-lg font-medium transition-all ${
              filter === 'social'
                ? 'bg-amber-400 text-slate-950 font-bold shadow-sm'
                : 'text-slate-400 hover:text-white'
            }`}
          >
            Social
          </button>
        </div>
      </div>

      {/* SFX Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-2">
        {filteredItems.map((item) => {
          const isCurrentPreview = activePreview === item.id;
          return (
            <div
              key={item.id}
              onClick={() => onInsertTag(item.tag)}
              className="group relative bg-slate-950 hover:bg-slate-800/90 border border-slate-800 hover:border-amber-400/50 rounded-xl p-2.5 flex flex-col justify-between cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg shadow-black/30"
            >
              <div className="flex items-center justify-between mb-1.5">
                <div
                  className={`w-6 h-6 rounded-lg bg-gradient-to-br ${item.color} flex items-center justify-center text-white shadow-sm`}
                >
                  {ICON_MAP[item.iconName] || <Volume2 className="w-3.5 h-3.5" />}
                </div>

                {/* Instant Play Button */}
                <button
                  onClick={(e) => handlePreview(e, item)}
                  title={`Escuchar ${item.name}`}
                  className={`p-1 rounded-md transition-colors ${
                    isCurrentPreview
                      ? 'bg-amber-400 text-slate-950 scale-110'
                      : 'text-slate-400 hover:text-amber-400 hover:bg-slate-800'
                  }`}
                >
                  <Play className="w-3 h-3 fill-current" />
                </button>
              </div>

              <div>
                <span className="text-[10px] font-mono font-semibold px-1 py-0.5 rounded bg-slate-800 text-amber-300 block mb-0.5 truncate">
                  {item.tag}
                </span>
                <span className="text-xs font-bold text-slate-200 group-hover:text-white line-clamp-1">
                  {item.name}
                </span>
              </div>

              <div className="mt-1.5 pt-1.5 border-t border-slate-800/80 flex items-center justify-between text-[10px] text-slate-400 group-hover:text-amber-300">
                <span>Insertar</span>
                <Plus className="w-3 h-3" />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
