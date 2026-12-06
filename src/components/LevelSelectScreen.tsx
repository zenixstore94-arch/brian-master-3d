import React, { useState } from 'react';
import { ArrowLeft, Lock, Star, Volume2, VolumeX } from 'lucide-react';
import { SaveState } from '../types/game';
import { ALL_LEVELS_META } from '../data/allLevels';
import { CartoonButton } from './CartoonButton';

interface LevelSelectScreenProps {
  save: SaveState;
  onBack: () => void;
  onSelectLevel: (levelId: number) => void;
  onToggleMute: () => void;
}

const CHAPTERS = [
  { id: 0, label: '1–10', range: [1, 10] },
  { id: 1, label: '11–20', range: [11, 20] },
  { id: 2, label: '21–30', range: [21, 30] },
  { id: 3, label: '31–40', range: [31, 40] },
  { id: 4, label: '41–50', range: [41, 50] },
];

export const LevelSelectScreen: React.FC<LevelSelectScreenProps> = ({
  save,
  onBack,
  onSelectLevel,
  onToggleMute,
}) => {
  const initialChapter = Math.min(4, Math.floor((save.unlockedLevel - 1) / 10));
  const [chapter, setChapter] = useState(initialChapter);

  const [minLvl, maxLvl] = CHAPTERS[chapter].range;
  const visibleLevels = ALL_LEVELS_META.filter((l) => l.id >= minLvl && l.id <= maxLvl);

  const totalStars = Object.values(save.completedLevels).reduce((sum, l) => sum + l.stars, 0);

  return (
    <div className="min-h-[100dvh] w-full flex flex-col max-w-4xl mx-auto px-4 pt-safe pb-safe">
      {/* Compact Sticky Top Bar */}
      <header className="flex items-center justify-between gap-3 py-3">
        <CartoonButton variant="white" size="sm" onClick={onBack} aria-label="Back to home">
          <ArrowLeft className="w-5 h-5" />
          <span>Home</span>
        </CartoonButton>

        <div className="text-center">
          <h1 className="font-display font-bold text-xl sm:text-2xl text-slate-900">
            Select Level
          </h1>
          <p className="text-xs font-extrabold text-slate-500 tabular-nums">
            Unlocked {save.unlockedLevel}/50 · {totalStars} Stars
          </p>
        </div>

        <CartoonButton
          variant="white"
          size="sm"
          onClick={onToggleMute}
          aria-label={save.muted ? 'Unmute' : 'Mute'}
        >
          {save.muted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5 text-blue-600" />}
        </CartoonButton>
      </header>

      {/* Chapter Segmented Tabs */}
      <nav aria-label="Level chapters" className="flex items-center gap-1.5 p-1.5 bg-white/90 border-2 border-blue-200 rounded-2xl shadow-sm overflow-x-auto">
        {CHAPTERS.map((ch) => {
          const active = chapter === ch.id;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => setChapter(ch.id)}
              className={`flex-1 min-w-[60px] min-h-[44px] rounded-xl font-display font-bold text-sm whitespace-nowrap shrink-0 transition-all cursor-pointer tabular-nums ${
                active
                  ? 'bg-blue-600 text-white shadow-[0_3px_0_#1e40af]'
                  : 'text-slate-600 hover:bg-blue-50'
              }`}
            >
              {ch.label}
            </button>
          );
        })}
      </nav>

      {/* Level Cards Grid */}
      <main className="flex-1 py-4 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5 content-start">
        {visibleLevels.map((lvl) => {
          const progress = save.completedLevels[lvl.id];
          const isUnlocked = lvl.id <= save.unlockedLevel;
          const isCurrent = lvl.id === save.unlockedLevel;

          return (
            <button
              key={lvl.id}
              type="button"
              disabled={!isUnlocked}
              onClick={() => onSelectLevel(lvl.id)}
              className={`relative rounded-3xl p-3.5 border-[3px] flex flex-col items-center justify-between min-h-[124px] transition-all text-center ${
                isUnlocked
                  ? isCurrent
                    ? 'bg-gradient-to-b from-amber-300 to-amber-400 border-amber-600 shadow-[0_6px_0_#b45309] active:translate-y-1 cursor-pointer'
                    : 'bg-white border-blue-200 shadow-[0_6px_0_#cbd5e1] hover:border-blue-400 active:translate-y-1 cursor-pointer'
                  : 'bg-slate-100 border-slate-300 opacity-70 cursor-not-allowed'
              }`}
            >
              <div className="w-full flex items-center justify-between text-xs font-extrabold text-slate-500 tabular-nums">
                <span>#{lvl.id}</span>
                {!isUnlocked && <Lock className="w-3.5 h-3.5 text-slate-400" />}
              </div>

              <div className="my-1">
                <div
                  className={`font-display font-bold text-2xl tabular-nums ${
                    isCurrent ? 'text-slate-900' : isUnlocked ? 'text-blue-600' : 'text-slate-400'
                  }`}
                >
                  {lvl.id}
                </div>
                <div className="text-xs font-extrabold text-slate-700 line-clamp-1">
                  {lvl.title}
                </div>
              </div>

              {/* Stars Row */}
              <div className="flex items-center gap-1" aria-label={`${progress?.stars ?? 0} of 3 stars`}>
                {[1, 2, 3].map((s) => (
                  <Star
                    key={s}
                    className={`w-4 h-4 ${
                      progress && s <= progress.stars
                        ? 'text-amber-500 fill-amber-400'
                        : 'text-slate-300 fill-slate-200'
                    }`}
                  />
                ))}
              </div>
            </button>
          );
        })}
      </main>
    </div>
  );
};
