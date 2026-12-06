import React, { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Lightbulb,
  RotateCcw,
  Star,
  Volume2,
  VolumeX,
  ArrowRight,
  Grid3X3,
} from 'lucide-react';
import { MascotMood, SaveState } from '../types/game';
import { getEngineSpec, getLevelMeta } from '../data/allLevels';
import { FIRST_TEN_COMPONENTS } from './puzzles/FirstTenPuzzles';
import { EnginePuzzleRenderer } from './puzzles/EnginePuzzles';
import { BrainMascot } from './BrainMascot';
import { CartoonButton } from './CartoonButton';
import { sound } from '../utils/sound';

interface GamePlayScreenProps {
  levelId: number;
  save: SaveState;
  onBackHome: () => void;
  onOpenLevels: () => void;
  onToggleMute: () => void;
  onUseHint: () => boolean;
  onLevelComplete: (levelId: number, stars: 1 | 2 | 3, pointsEarned: number) => void;
  onSelectLevel: (levelId: number) => void;
}

export const GamePlayScreen: React.FC<GamePlayScreenProps> = ({
  levelId,
  save,
  onBackHome,
  onOpenLevels,
  onToggleMute,
  onUseHint,
  onLevelComplete,
  onSelectLevel,
}) => {
  const meta = getLevelMeta(levelId);
  const engineSpec = getEngineSpec(levelId);
  const CustomPuzzle = FIRST_TEN_COMPONENTS[levelId];

  const [resetSeed, setResetSeed] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [hintShown, setHintShown] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [mascotMood, setMascotMood] = useState<MascotMood>('thinking');
  const [victoryData, setVictoryData] = useState<{
    stars: 1 | 2 | 3;
    points: number;
  } | null>(null);

  // Reset local puzzle state when changing levels
  useEffect(() => {
    setResetSeed((s) => s + 1);
    setMistakes(0);
    setHintShown(false);
    setFeedback(null);
    setMascotMood('thinking');
    setVictoryData(null);
  }, [levelId]);

  const handleRestartPuzzle = () => {
    setResetSeed((s) => s + 1);
    setFeedback(null);
    setMascotMood('thinking');
  };

  const handleHintClick = () => {
    if (hintShown) {
      sound.playHint();
      return;
    }
    const ok = onUseHint();
    if (ok) {
      sound.playHint();
      setHintShown(true);
      setMascotMood('wink');
      setFeedback(null);
    } else {
      sound.playError();
      setMascotMood('oops');
      setFeedback('No hints left! Complete levels to earn more hints.');
    }
  };

  const handleWrong = (msg?: string) => {
    sound.playError();
    setMistakes((m) => m + 1);
    setMascotMood('oops');
    setFeedback(msg || 'Hmm, not quite! Try thinking outside the box.');
  };

  const handleWin = () => {
    if (victoryData) return;
    sound.playSuccess();
    setMascotMood('celebrate');
    const penalty = mistakes + (hintShown ? 1 : 0);
    const stars: 1 | 2 | 3 = penalty === 0 ? 3 : penalty <= 2 ? 2 : 1;
    const points = 100 + stars * 50;
    setVictoryData({ stars, points });
    onLevelComplete(levelId, stars, points);
  };

  return (
    <div className="min-h-[100dvh] w-full flex flex-col justify-between max-w-xl mx-auto px-3.5 pt-safe pb-safe">
      {/* Compact Top HUD (<=15% height) */}
      <header className="flex items-center justify-between gap-2 py-2.5">
        <div className="flex items-center gap-2">
          <CartoonButton variant="white" size="sm" onClick={onBackHome} aria-label="Home">
            <ArrowLeft className="w-5 h-5" />
          </CartoonButton>
          <CartoonButton variant="white" size="sm" onClick={onOpenLevels} aria-label="Levels">
            <Grid3X3 className="w-5 h-5 text-blue-600" />
          </CartoonButton>
        </div>

        <div className="text-center">
          <div className="font-display font-bold text-lg text-slate-900 tabular-nums leading-tight">
            Level {levelId} <span className="text-slate-400 text-sm">/ 50</span>
          </div>
          <div className="text-[11px] font-extrabold text-slate-500">
            {meta.category} · {save.score} pts
          </div>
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

      {/* Puzzle Question & Stage */}
      <main className="flex-1 flex flex-col justify-center gap-3 py-1">
        {/* Question Header Card + Mascot */}
        <div className="card-3d rounded-3xl px-4 py-3 flex items-center gap-3">
          <div className="shrink-0">
            <BrainMascot mood={mascotMood} size="sm" />
          </div>
          <div className="min-w-0 flex-1">
            <div className="text-xs font-extrabold text-blue-600">
              {meta.title}
            </div>
            <h2 className="font-display font-bold text-lg sm:text-xl text-slate-900 leading-snug text-balance">
              {meta.question}
            </h2>
          </div>
        </div>

        {/* Interactive Puzzle Canvas */}
        <div key={`${levelId}-${resetSeed}`} className={feedback ? 'animate-shake-x' : ''}>
          {CustomPuzzle ? (
            <CustomPuzzle onWin={handleWin} onWrong={handleWrong} />
          ) : engineSpec ? (
            <EnginePuzzleRenderer spec={engineSpec} onWin={handleWin} onWrong={handleWrong} />
          ) : null}
        </div>

        {/* Live Feedback or Hint Banner */}
        {(feedback || hintShown) && (
          <div
            className={`rounded-2xl border-2 px-4 py-2.5 text-sm font-bold ${
              hintShown && !feedback
                ? 'bg-amber-50 border-amber-300 text-amber-900'
                : 'bg-rose-50 border-rose-300 text-rose-800'
            }`}
          >
            {feedback ? feedback : `💡 Hint: ${meta.hint}`}
          </div>
        )}
      </main>

      {/* Thumb-Friendly Bottom Action Dock */}
      <footer className="py-2.5 grid grid-cols-2 gap-3">
        <CartoonButton variant="white" size="md" onClick={handleRestartPuzzle}>
          <RotateCcw className="w-4 h-4 text-slate-700" />
          <span>Retry</span>
        </CartoonButton>

        <CartoonButton variant="amber" size="md" onClick={handleHintClick}>
          <Lightbulb className="w-5 h-5" />
          <span className="tabular-nums">
            {hintShown ? 'Hint Active' : `Hint (${save.hints})`}
          </span>
        </CartoonButton>
      </footer>

      {/* Level Complete Victory Modal */}
      {victoryData && (
        <div
          className="fixed inset-0 z-50 bg-slate-900/55 backdrop-blur-xs flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="victory-title"
        >
          <div className="card-3d rounded-3xl w-full max-w-sm p-6 text-center flex flex-col items-center">
            <BrainMascot mood="celebrate" size="md" interactive={false} />

            <h2 id="victory-title" className="mt-2 font-display text-3xl font-bold text-slate-900">
              {levelId === 50 ? 'BRAIN MASTER!' : 'GENIUS!'}
            </h2>

            {/* Earned Stars */}
            <div className="mt-2 flex items-center gap-2">
              {[1, 2, 3].map((s) => (
                <Star
                  key={s}
                  className={`w-9 h-9 transition-transform ${
                    s <= victoryData.stars
                      ? 'text-amber-500 fill-amber-400 scale-110'
                      : 'text-slate-300 fill-slate-200'
                  }`}
                />
              ))}
            </div>

            <p className="mt-3 text-sm font-bold text-slate-700 bg-emerald-50 border-2 border-emerald-200 rounded-2xl px-3.5 py-2.5">
              {meta.explanation}
            </p>

            <div className="mt-2 text-xs font-extrabold text-blue-600 tabular-nums">
              +{victoryData.points} Brain Points Earned
            </div>

            <div className="mt-5 w-full flex flex-col gap-2.5">
              {levelId < 50 ? (
                <CartoonButton
                  variant="emerald"
                  size="lg"
                  fullWidth
                  onClick={() => onSelectLevel(levelId + 1)}
                >
                  <span>NEXT LEVEL</span>
                  <ArrowRight className="w-5 h-5" />
                </CartoonButton>
              ) : (
                <CartoonButton variant="amber" size="lg" fullWidth onClick={onOpenLevels}>
                  <span>ALL 50 COMPLETE!</span>
                </CartoonButton>
              )}

              <CartoonButton variant="white" size="sm" fullWidth onClick={onOpenLevels}>
                Level Map
              </CartoonButton>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
