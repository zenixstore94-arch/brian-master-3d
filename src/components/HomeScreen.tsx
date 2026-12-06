import React, { useState } from 'react';
import { Volume2, VolumeX, RotateCcw, Grid3X3, Play, Star, Lightbulb, Trophy } from 'lucide-react';
import { SaveState } from '../types/game';
import { BrainMascot } from './BrainMascot';
import { CartoonButton } from './CartoonButton';

interface HomeScreenProps {
  save: SaveState;
  onPlay: () => void;
  onOpenLevels: () => void;
  onToggleMute: () => void;
  onResetProgress: () => void;
}

export const HomeScreen: React.FC<HomeScreenProps> = ({
  save,
  onPlay,
  onOpenLevels,
  onToggleMute,
  onResetProgress,
}) => {
  const [confirmReset, setConfirmReset] = useState(false);

  const totalStars = Object.values(save.completedLevels).reduce((acc, item) => acc + item.stars, 0);
  const completedCount = Object.keys(save.completedLevels).length;

  return (
    <div className="min-h-[100dvh] w-full flex flex-col justify-between px-4 pt-safe pb-safe max-w-4xl mx-auto">
      {/* Compact Top Utility Row */}
      <header className="flex items-center justify-between gap-4 py-3">
        <div className="flex items-center gap-3 text-sm font-extrabold text-slate-700 tabular-nums">
          <span className="inline-flex items-center gap-1">
            <Trophy className="w-4 h-4 text-amber-500" />
            {save.score} pts
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="inline-flex items-center gap-1">
            <Star className="w-4 h-4 text-amber-500 fill-amber-400" />
            {totalStars}/150
          </span>
          <span aria-hidden="true" className="text-slate-300">·</span>
          <span className="inline-flex items-center gap-1">
            <Lightbulb className="w-4 h-4 text-sky-500" />
            {save.hints}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <CartoonButton
            variant="white"
            size="sm"
            onClick={onToggleMute}
            aria-label={save.muted ? 'Unmute sound' : 'Mute sound'}
          >
            {save.muted ? <VolumeX className="w-5 h-5 text-rose-500" /> : <Volume2 className="w-5 h-5 text-blue-600" />}
          </CartoonButton>
          <CartoonButton
            variant="white"
            size="sm"
            onClick={() => setConfirmReset(true)}
            aria-label="Reset progress"
          >
            <RotateCcw className="w-4 h-4 text-slate-600" />
            <span className="hidden sm:inline">Reset</span>
          </CartoonButton>
        </div>
      </header>

      {/* Main Hero Area */}
      <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-6 lg:gap-14 py-4">
        {/* Mascot Showcase */}
        <div className="flex flex-col items-center">
          <BrainMascot
            mood="happy"
            size="lg"
            speech={
              completedCount === 0
                ? 'Tap me! Ready to test your brain?'
                : `Awesome! ${completedCount}/50 levels solved!`
            }
          />
        </div>

        {/* Title & Primary Actions */}
        <div className="w-full max-w-sm flex flex-col items-center lg:items-start text-center lg:text-left">
          <h1 className="font-display font-bold text-4xl sm:text-5xl tracking-tight text-slate-900 leading-[1.08] text-balance">
            BRAIN MASTER{' '}
            <span className="inline-block text-blue-600 drop-shadow-[0_3px_0_#bfdbfe]">3D</span>
          </h1>
          <p className="mt-2.5 text-base font-bold text-slate-600 max-w-xs">
            50 tricky cartoon puzzles packed with drag-and-drop twists, hidden objects, and optical illusions.
          </p>

          <div className="mt-6 w-full flex flex-col gap-3.5">
            <CartoonButton variant="emerald" size="xl" fullWidth onClick={onPlay}>
              <Play className="w-6 h-6 fill-white" />
              <span>{completedCount > 0 ? `PLAY LEVEL ${save.unlockedLevel}` : 'PLAY NOW'}</span>
            </CartoonButton>

            <div className="grid grid-cols-2 gap-3">
              <CartoonButton variant="amber" size="md" onClick={onOpenLevels}>
                <Grid3X3 className="w-5 h-5" />
                <span>50 LEVELS</span>
              </CartoonButton>

              <CartoonButton
                variant="white"
                size="md"
                onClick={() => setConfirmReset(true)}
              >
                <RotateCcw className="w-4 h-4 text-rose-500" />
                <span>RESET</span>
              </CartoonButton>
            </div>
          </div>
        </div>
      </main>

      {/* Clean Quiet Footer */}
      <footer className="py-3 text-center text-xs font-bold text-slate-500">
        Offline ready · Progress saved automatically · Tap mascot for a giggle
      </footer>

      {/* Reset Confirmation Modal */}
      {confirmReset && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="reset-title"
        >
          <div className="card-3d rounded-3xl w-full max-w-xs p-6 text-center">
            <div className="text-4xl mb-2">⚠️</div>
            <h2 id="reset-title" className="font-display text-2xl font-bold text-slate-900">
              Reset Progress?
            </h2>
            <p className="mt-2 text-sm font-bold text-slate-600">
              This will clear all unlocked levels, stars, and brain points back to Level 1.
            </p>
            <div className="mt-5 grid grid-cols-2 gap-3">
              <CartoonButton variant="white" size="sm" onClick={() => setConfirmReset(false)}>
                Cancel
              </CartoonButton>
              <CartoonButton
                variant="coral"
                size="sm"
                onClick={() => {
                  onResetProgress();
                  setConfirmReset(false);
                }}
              >
                Reset All
              </CartoonButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
