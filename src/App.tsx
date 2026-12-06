import { useEffect, useState } from 'react';
import { SaveState, ScreenState } from './types/game';
import { loadSaveState, resetGameState, saveGameState } from './utils/storage';
import { sound } from './utils/sound';
import { HomeScreen } from './components/HomeScreen';
import { LevelSelectScreen } from './components/LevelSelectScreen';
import { GamePlayScreen } from './components/GamePlayScreen';

export default function App() {
  const [save, setSave] = useState<SaveState>(() => loadSaveState());
  const [screen, setScreen] = useState<ScreenState>('HOME');
  const [activeLevel, setActiveLevel] = useState<number>(() => save.unlockedLevel);

  useEffect(() => {
    sound.setMuted(save.muted);
    saveGameState(save);
  }, [save]);

  const handleToggleMute = () => {
    setSave((prev) => {
      const nextMuted = !prev.muted;
      sound.setMuted(nextMuted);
      if (!nextMuted) sound.playTap();
      return { ...prev, muted: nextMuted };
    });
  };

  const handleResetProgress = () => {
    const fresh = resetGameState();
    setSave(fresh);
    setActiveLevel(1);
    setScreen('HOME');
  };

  const handleUseHint = (): boolean => {
    if (save.hints <= 0) return false;
    setSave((prev) => ({ ...prev, hints: Math.max(0, prev.hints - 1) }));
    return true;
  };

  const handleLevelComplete = (levelId: number, stars: 1 | 2 | 3, pointsEarned: number) => {
    setSave((prev) => {
      const existing = prev.completedLevels[levelId];
      const isFirstClear = !existing;
      const bestStars = existing ? (Math.max(existing.stars, stars) as 1 | 2 | 3) : stars;
      const bestScore = existing ? Math.max(existing.bestScore, pointsEarned) : pointsEarned;
      const scoreDelta = isFirstClear ? pointsEarned : Math.max(0, pointsEarned - existing.bestScore);
      const nextUnlocked = Math.min(50, Math.max(prev.unlockedLevel, levelId + 1));
      const bonusHint = isFirstClear && levelId % 2 === 0 ? 1 : 0;

      return {
        ...prev,
        unlockedLevel: nextUnlocked,
        score: prev.score + scoreDelta,
        hints: prev.hints + bonusHint,
        completedLevels: {
          ...prev.completedLevels,
          [levelId]: { stars: bestStars, bestScore },
        },
      };
    });
  };

  const handleStartLevel = (levelId: number) => {
    setActiveLevel(levelId);
    setScreen('PLAYING');
  };

  return (
    <div className="min-h-[100dvh] w-full bg-cartoon-sky text-slate-900 overflow-x-hidden">
      {screen === 'HOME' && (
        <HomeScreen
          save={save}
          onPlay={() => handleStartLevel(save.unlockedLevel)}
          onOpenLevels={() => setScreen('LEVEL_SELECT')}
          onToggleMute={handleToggleMute}
          onResetProgress={handleResetProgress}
        />
      )}

      {screen === 'LEVEL_SELECT' && (
        <LevelSelectScreen
          save={save}
          onBack={() => setScreen('HOME')}
          onSelectLevel={handleStartLevel}
          onToggleMute={handleToggleMute}
        />
      )}

      {screen === 'PLAYING' && (
        <GamePlayScreen
          levelId={activeLevel}
          save={save}
          onBackHome={() => setScreen('HOME')}
          onOpenLevels={() => setScreen('LEVEL_SELECT')}
          onToggleMute={handleToggleMute}
          onUseHint={handleUseHint}
          onLevelComplete={handleLevelComplete}
          onSelectLevel={handleStartLevel}
        />
      )}
    </div>
  );
}
