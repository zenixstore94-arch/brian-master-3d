import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { CartoonButton } from '../CartoonButton';
import { sound } from '../../utils/sound';

export interface PuzzleProps {
  onWin: () => void;
  onWrong: (msg?: string) => void;
}

/* ==========================================================================
   Reusable Draggable Wrapper (Pointer Events, smooth touch + mouse support)
   ========================================================================== */
interface DraggableProps {
  x: number;
  y: number;
  onMove: (x: number, y: number) => void;
  onDrop?: (x: number, y: number) => void;
  onTap?: () => void;
  disabled?: boolean;
  className?: string;
  children: React.ReactNode;
  stageRef: React.RefObject<HTMLDivElement | null>;
}

const DraggableItem: React.FC<DraggableProps> = ({
  x,
  y,
  onMove,
  onDrop,
  onTap,
  disabled = false,
  className = '',
  children,
  stageRef,
}) => {
  const dragState = useRef<{
    active: boolean;
    startClientX: number;
    startClientY: number;
    origX: number;
    origY: number;
    moved: boolean;
  }>({
    active: false,
    startClientX: 0,
    startClientY: 0,
    origX: x,
    origY: y,
    moved: false,
  });

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (disabled) return;
    e.stopPropagation();
    e.currentTarget.setPointerCapture(e.pointerId);
    dragState.current = {
      active: true,
      startClientX: e.clientX,
      startClientY: e.clientY,
      origX: x,
      origY: y,
      moved: false,
    };
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active || disabled) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const dxPx = e.clientX - dragState.current.startClientX;
    const dyPx = e.clientY - dragState.current.startClientY;
    if (Math.abs(dxPx) > 4 || Math.abs(dyPx) > 4) {
      dragState.current.moved = true;
    }
    const dxPct = (dxPx / rect.width) * 100;
    const dyPct = (dyPx / rect.height) * 100;
    const nx = Math.max(4, Math.min(96, dragState.current.origX + dxPct));
    const ny = Math.max(6, Math.min(94, dragState.current.origY + dyPct));
    onMove(nx, ny);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    if (!dragState.current.moved) {
      onTap?.();
    } else {
      sound.playDrop();
      onDrop?.(x, y);
    }
  };

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translate(-50%, -50%)',
      }}
      className={`absolute touch-none select-none ${
        disabled ? 'pointer-events-none' : 'cursor-grab active:cursor-grabbing active:scale-105'
      } transition-transform duration-75 ${className}`}
    >
      {children}
    </div>
  );
};

/* ==========================================================================
   LEVEL 1: Wake up the sleepy owl (drag sun down to turn day -> night)
   ========================================================================== */
const Level1: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [sunPos, setSunPos] = useState({ x: 24, y: 22 });
  const [isNight, setIsNight] = useState(false);

  const handleSunMove = (nx: number, ny: number) => {
    setSunPos({ x: nx, y: ny });
    if (ny > 68 && !isNight) {
      setIsNight(true);
      sound.playPop();
      setTimeout(onWin, 650);
    }
  };

  return (
    <div
      ref={stageRef}
      className={`relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] transition-colors duration-500 select-none ${
        isNight
          ? 'bg-gradient-to-b from-indigo-950 via-indigo-900 to-slate-900 border-indigo-400'
          : 'bg-gradient-to-b from-sky-300 via-sky-200 to-amber-100 border-sky-300'
      }`}
    >
      {/* Stars & Moon when night */}
      {isNight && (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="absolute inset-0 pointer-events-none">
          <div className="absolute top-6 left-10 text-xl">✨</div>
          <div className="absolute top-12 right-16 text-lg">⭐</div>
          <div className="absolute top-20 left-1/2 text-sm">✨</div>
          <div className="absolute top-6 right-7 text-5xl drop-shadow-[0_0_16px_rgba(254,240,138,0.8)]">🌙</div>
        </motion.div>
      )}

      {/* Rolling hills */}
      <div
        className={`absolute -bottom-10 -left-10 w-[75%] h-32 rounded-[50%] transition-colors duration-500 ${
          isNight ? 'bg-emerald-950' : 'bg-emerald-400'
        }`}
      />
      <div
        className={`absolute -bottom-12 -right-8 w-[65%] h-36 rounded-[50%] transition-colors duration-500 ${
          isNight ? 'bg-emerald-900' : 'bg-emerald-500'
        }`}
      />

      {/* Tree branch */}
      <div className="absolute right-0 top-[54%] w-[64%] h-5 bg-amber-800 rounded-l-full border-b-4 border-amber-950 shadow-md" />

      {/* Sleepy / Awake Owl */}
      <button
        type="button"
        onClick={() => {
          if (!isNight) onWrong('Zzz... too bright! Owls hate daytime.');
        }}
        className="absolute right-[18%] top-[30%] flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
        aria-label="Owl"
      >
        {!isNight && (
          <motion.span
            animate={{ y: [0, -10, 0], opacity: [0.5, 1, 0.5] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="font-display font-bold text-slate-700 bg-white/80 px-2 py-0.5 rounded-lg text-xs mb-1"
          >
            Zzz...
          </motion.span>
        )}
        <div className="relative w-24 h-24 rounded-full bg-gradient-to-b from-amber-600 to-amber-800 border-4 border-amber-950 shadow-[0_6px_0_rgba(0,0,0,0.2)] flex flex-col items-center justify-center">
          <div className="flex gap-3">
            {isNight ? (
              <>
                <div className="w-7 h-7 rounded-full bg-amber-200 border-2 border-slate-900 flex items-center justify-center">
                  <div className="w-3.5 h-3.5 rounded-full bg-slate-900" />
                </div>
                <div className="w-7 h-7 rounded-full bg-amber-200 border-2 border-slate-900 flex items-center justify-center">
                  <div className="w-3.5 h-3.5 rounded-full bg-slate-900" />
                </div>
              </>
            ) : (
              <>
                <div className="w-6 h-3 border-b-4 border-slate-900 rounded-b-full" />
                <div className="w-6 h-3 border-b-4 border-slate-900 rounded-b-full" />
              </>
            )}
          </div>
          <div className="mt-1 w-0 h-0 border-l-[6px] border-r-[6px] border-t-[10px] border-l-transparent border-r-transparent border-t-orange-400" />
        </div>
        {isNight && (
          <span className="mt-1 font-display text-sm font-bold text-amber-300">Hoot! Good evening!</span>
        )}
      </button>

      {/* Draggable Sun */}
      {!isNight && (
        <DraggableItem
          stageRef={stageRef}
          x={sunPos.x}
          y={sunPos.y}
          onMove={handleSunMove}
          onTap={() => sound.playTap()}
          className="z-20"
        >
          <div className="w-20 h-20 rounded-full bg-gradient-to-b from-yellow-300 to-amber-500 border-4 border-amber-600 shadow-[0_0_28px_rgba(251,191,36,0.9),0_5px_0_#b45309] flex items-center justify-center text-3xl">
            ☀️
          </div>
        </DraggableItem>
      )}
    </div>
  );
};

/* ==========================================================================
   LEVEL 2: Put the elephant inside the fridge!
   ========================================================================== */
const Level2: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [doorOpen, setDoorOpen] = useState(false);
  const [elephantPos, setElephantPos] = useState({ x: 24, y: 60 });
  const [inside, setInside] = useState(false);

  const handleDrop = (nx: number, ny: number) => {
    const inFridgeZone = nx > 56 && nx < 92 && ny > 25 && ny < 86;
    if (inFridgeZone) {
      if (!doorOpen) {
        onWrong('Bonk! Open the fridge door first!');
        setElephantPos({ x: 24, y: 60 });
      } else {
        setInside(true);
        setElephantPos({ x: 74, y: 58 });
        sound.playPop();
        setTimeout(onWin, 550);
      }
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-sky-200 bg-gradient-to-b from-sky-50 to-amber-50 select-none"
    >
      {/* Kitchen floor */}
      <div className="absolute bottom-0 inset-x-0 h-20 bg-amber-200 border-t-4 border-amber-300" />

      {/* 3D Cartoon Fridge */}
      <div
        onClick={() => {
          if (!inside) {
            sound.playPop();
            setDoorOpen((prev) => !prev);
          }
        }}
        role="button"
        tabIndex={0}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            if (!inside) {
              sound.playPop();
              setDoorOpen((prev) => !prev);
            }
          }
        }}
        aria-label={doorOpen ? 'Close fridge door' : 'Open fridge door'}
        className="absolute right-[8%] top-[16%] w-[36%] h-[68%] cursor-pointer"
      >
        {/* Fridge Cabinet Interior */}
        <div className="w-full h-full rounded-2xl bg-sky-100 border-4 border-slate-500 shadow-[0_8px_0_#94a3b8] p-2 flex flex-col justify-between">
          <div className="h-1.5 w-full bg-sky-300 rounded-full mt-8" />
          <div className="h-1.5 w-full bg-sky-300 rounded-full mb-8" />
        </div>

        {/* Fridge Door */}
        <div
          className={`absolute inset-0 rounded-2xl bg-gradient-to-b from-white to-slate-200 border-4 border-slate-400 transition-transform duration-300 origin-right flex items-center ${
            doorOpen ? 'translate-x-[72%] scale-x-50 opacity-85' : 'translate-x-0'
          }`}
        >
          <div className="ml-2 w-2.5 h-16 rounded-full bg-slate-400 border border-slate-500" />
          {!doorOpen && (
            <span className="mx-auto font-display text-xs font-bold text-slate-500">TAP DOOR</span>
          )}
        </div>
      </div>

      {/* Draggable Elephant */}
      <DraggableItem
        stageRef={stageRef}
        x={elephantPos.x}
        y={elephantPos.y}
        onMove={(nx, ny) => setElephantPos({ x: nx, y: ny })}
        onDrop={handleDrop}
        disabled={inside}
        className="z-20"
      >
        <div
          className={`transition-transform duration-300 ${
            inside ? 'scale-75' : 'scale-100'
          } w-28 h-24 rounded-3xl bg-gradient-to-b from-slate-300 to-slate-400 border-4 border-slate-600 shadow-[0_6px_0_#475569] flex flex-col items-center justify-center`}
        >
          <span className="text-5xl leading-none">🐘</span>
          <span className="font-display text-[11px] font-bold text-slate-700 mt-0.5">
            {inside ? 'Chillin!' : 'Drag me'}
          </span>
        </div>
      </DraggableItem>
    </div>
  );
};

/* ==========================================================================
   LEVEL 3: Find all 5 hidden stars!
   ========================================================================== */
const Level3: React.FC<PuzzleProps> = ({ onWin }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [found, setFound] = useState<number[]>([]);
  const [cloudPos, setCloudPos] = useState({ x: 26, y: 24 });
  const [bushPos, setBushPos] = useState({ x: 74, y: 72 });
  const [rockPos, setRockPos] = useState({ x: 30, y: 76 });

  const collectStar = (id: number) => {
    if (found.includes(id)) return;
    sound.playPop();
    const next = [...found, id];
    setFound(next);
    if (next.length >= 5) {
      setTimeout(onWin, 450);
    }
  };

  const stars = [
    { id: 1, x: 74, y: 22 },
    { id: 2, x: 52, y: 50 },
    { id: 3, x: 16, y: 56 },
    { id: 4, x: 26, y: 24 }, // Hidden behind cloud
    { id: 5, x: 74, y: 72 }, // Hidden behind bush
  ];

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-emerald-200 bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-200 select-none"
    >
      {/* Counter */}
      <div className="absolute top-3 left-1/2 -translate-x-1/2 z-30 bg-white/95 border-2 border-amber-300 rounded-2xl px-4 py-1 font-display font-bold text-sm text-amber-700 shadow-sm tabular-nums">
        Stars Found: {found.length} / 5
      </div>

      {/* Grass floor */}
      <div className="absolute bottom-0 inset-x-0 h-28 bg-emerald-400 border-t-4 border-emerald-500" />

      {/* Stars */}
      {stars.map((s) => {
        const isDone = found.includes(s.id);
        return (
          <button
            key={s.id}
            type="button"
            onClick={() => collectStar(s.id)}
            style={{ left: `${s.x}%`, top: `${s.y}%`, transform: 'translate(-50%, -50%)' }}
            className={`absolute z-10 w-12 h-12 rounded-2xl flex items-center justify-center text-3xl transition-all cursor-pointer ${
              isDone
                ? 'scale-0 opacity-0 pointer-events-none'
                : 'hover:scale-110 active:scale-90 drop-shadow-[0_4px_0_rgba(180,83,9,0.35)]'
            }`}
            aria-label={`Star ${s.id}`}
          >
            ⭐
          </button>
        );
      })}

      {/* Decoy Snail behind rock */}
      <div
        style={{ left: '30%', top: '76%', transform: 'translate(-50%, -50%)' }}
        className="absolute z-10 text-3xl pointer-events-none"
      >
        🐌
      </div>

      {/* Draggable Cloud covering star 4 */}
      <DraggableItem
        stageRef={stageRef}
        x={cloudPos.x}
        y={cloudPos.y}
        onMove={(nx, ny) => setCloudPos({ x: nx, y: ny })}
        className="z-20"
      >
        <div className="w-28 h-16 rounded-full bg-white border-4 border-sky-200 shadow-[0_6px_0_#bae6fd] flex items-center justify-center text-3xl">
          ☁️
        </div>
      </DraggableItem>

      {/* Draggable Rock */}
      <DraggableItem
        stageRef={stageRef}
        x={rockPos.x}
        y={rockPos.y}
        onMove={(nx, ny) => setRockPos({ x: nx, y: ny })}
        className="z-20"
      >
        <div className="w-20 h-16 rounded-3xl bg-slate-400 border-4 border-slate-600 shadow-[0_5px_0_#334155] flex items-center justify-center text-3xl">
          🪨
        </div>
      </DraggableItem>

      {/* Draggable Bush covering star 5 */}
      <DraggableItem
        stageRef={stageRef}
        x={bushPos.x}
        y={bushPos.y}
        onMove={(nx, ny) => setBushPos({ x: nx, y: ny })}
        className="z-20"
      >
        <div className="w-28 h-20 rounded-full bg-emerald-600 border-4 border-emerald-800 shadow-[0_6px_0_#064e3b] flex items-center justify-center text-4xl">
          🌳
        </div>
      </DraggableItem>
    </div>
  );
};

/* ==========================================================================
   LEVEL 4: Tap the TALLEST kid! (Remove wooden crates trick)
   ========================================================================== */
const Level4: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const [crateRemoved, setCrateRemoved] = useState({ sam: false, leo: false });

  const handlePick = (kid: 'sam' | 'leo' | 'mia') => {
    if (kid === 'mia') {
      sound.playPop();
      onWin();
    } else {
      onWrong(
        kid === 'sam' && !crateRemoved.sam
          ? 'Look down! Sam is standing on crates!'
          : 'Not the tallest! Tap the crates to remove them.'
      );
    }
  };

  return (
    <div className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-amber-200 bg-gradient-to-b from-amber-50 to-orange-50 select-none flex flex-col justify-end pb-8 px-4">
      {/* Ground line */}
      <div className="absolute bottom-0 inset-x-0 h-8 bg-emerald-400 border-t-4 border-emerald-600" />

      <div className="relative z-10 grid grid-cols-3 items-end gap-3 h-[260px]">
        {/* Sam: Short kid on 2 crates */}
        <div className="flex flex-col items-center justify-end">
          <button
            type="button"
            onClick={() => handlePick('sam')}
            className="flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-14 h-14 rounded-full bg-sky-200 border-4 border-sky-600 flex items-center justify-center text-3xl">
              👦🏽
            </div>
            <div className="w-10 h-14 bg-blue-500 rounded-xl border-2 border-blue-700 mt-1" />
            <span className="font-display text-xs font-bold text-slate-700 mt-1">Sam</span>
          </button>
          {!crateRemoved.sam && (
            <button
              type="button"
              onClick={() => {
                sound.playDrop();
                setCrateRemoved((c) => ({ ...c, sam: true }));
              }}
              className="mt-1 w-20 h-16 bg-amber-600 border-4 border-amber-800 rounded-xl shadow-[0_4px_0_#78350f] flex items-center justify-center text-white font-display text-xs font-bold cursor-pointer hover:brightness-105"
            >
              TAP CRATE
            </button>
          )}
        </div>

        {/* Mia: Actually tallest! */}
        <div className="flex flex-col items-center justify-end">
          <button
            type="button"
            onClick={() => handlePick('mia')}
            className="flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-14 h-14 rounded-full bg-rose-200 border-4 border-rose-600 flex items-center justify-center text-3xl">
              👧🏻
            </div>
            <div className="w-11 h-28 bg-rose-500 rounded-xl border-2 border-rose-700 mt-1" />
            <span className="font-display text-xs font-bold text-slate-700 mt-1">Mia</span>
          </button>
        </div>

        {/* Leo: Medium kid on 1 crate */}
        <div className="flex flex-col items-center justify-end">
          <button
            type="button"
            onClick={() => handlePick('leo')}
            className="flex flex-col items-center cursor-pointer active:scale-95 transition-transform"
          >
            <div className="w-14 h-14 rounded-full bg-emerald-200 border-4 border-emerald-600 flex items-center justify-center text-3xl">
              👦🏼
            </div>
            <div className="w-10 h-20 bg-emerald-500 rounded-xl border-2 border-emerald-700 mt-1" />
            <span className="font-display text-xs font-bold text-slate-700 mt-1">Leo</span>
          </button>
          {!crateRemoved.leo && (
            <button
              type="button"
              onClick={() => {
                sound.playDrop();
                setCrateRemoved((c) => ({ ...c, leo: true }));
              }}
              className="mt-1 w-20 h-10 bg-amber-600 border-4 border-amber-800 rounded-xl shadow-[0_4px_0_#78350f] flex items-center justify-center text-white font-display text-xs font-bold cursor-pointer hover:brightness-105"
            >
              TAP CRATE
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

/* ==========================================================================
   LEVEL 5: Fix 5 + 3 = 2 by dragging the vertical stick off the + sign
   ========================================================================== */
const Level5: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [stickPos, setStickPos] = useState({ x: 35, y: 45 });
  const [solved, setSolved] = useState(false);

  const handleStickDrop = (nx: number, ny: number) => {
    const dist = Math.hypot(nx - 35, ny - 45);
    if (dist > 18 && !solved) {
      setSolved(true);
      sound.playPop();
      setTimeout(onWin, 550);
    } else {
      setStickPos({ x: 35, y: 45 });
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-violet-200 bg-gradient-to-b from-violet-50 to-indigo-50 select-none flex flex-col items-center justify-center"
    >
      <div className="flex items-center gap-3 sm:gap-5 font-display font-bold text-5xl sm:text-6xl text-slate-800">
        <button
          type="button"
          onClick={() => onWrong('Leave the 5 alone!')}
          className="w-16 h-20 rounded-2xl bg-white border-4 border-slate-300 shadow-[0_5px_0_#cbd5e1] flex items-center justify-center cursor-pointer"
        >
          5
        </button>

        {/* Minus base */}
        <div className="w-14 h-20 flex items-center justify-center relative">
          <div className="w-11 h-3 rounded-full bg-amber-500 border-2 border-amber-700" />
        </div>

        <button
          type="button"
          onClick={() => onWrong('3 is fine where it is!')}
          className="w-16 h-20 rounded-2xl bg-white border-4 border-slate-300 shadow-[0_5px_0_#cbd5e1] flex items-center justify-center cursor-pointer"
        >
          3
        </button>

        <span className="text-slate-500">=</span>

        <button
          type="button"
          onClick={() => onWrong('2 is already the right answer after fixing the sign!')}
          className="w-16 h-20 rounded-2xl bg-white border-4 border-slate-300 shadow-[0_5px_0_#cbd5e1] flex items-center justify-center cursor-pointer"
        >
          2
        </button>
      </div>

      <p className="mt-8 text-sm font-bold text-slate-500">
        {solved ? '5 - 3 = 2! Genius!' : 'Drag any extra piece away'}
      </p>

      {/* Draggable vertical bar positioned right over the minus sign at (35%, 45%) */}
      {!solved && (
        <DraggableItem
          stageRef={stageRef}
          x={stickPos.x}
          y={stickPos.y}
          onMove={(nx, ny) => setStickPos({ x: nx, y: ny })}
          onDrop={handleStickDrop}
          className="z-20"
        >
          <div className="w-7 h-16 flex items-center justify-center">
            <div className="w-3.5 h-12 rounded-full bg-amber-500 border-2 border-amber-700 shadow-sm" />
          </div>
        </DraggableItem>
      )}
    </div>
  );
};

/* ==========================================================================
   LEVEL 6: Help the red car cross the broken bridge!
   ========================================================================== */
const Level6: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [treePos, setTreePos] = useState({ x: 22, y: 36 });
  const [plankPos, setPlankPos] = useState({ x: 20, y: 42 });
  const [bridgeFixed, setBridgeFixed] = useState(false);
  const [driving, setDriving] = useState(false);

  const handlePlankDrop = (nx: number, ny: number) => {
    if (nx > 36 && nx < 68 && ny > 54 && ny < 86) {
      setBridgeFixed(true);
      setPlankPos({ x: 52, y: 69 });
      sound.playPop();
    }
  };

  const handleDrive = () => {
    if (!bridgeFixed) {
      onWrong('Whoa! The bridge is broken—find something to cover the gap!');
      return;
    }
    if (driving) return;
    setDriving(true);
    sound.playPop();
    setTimeout(onWin, 850);
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-sky-200 bg-gradient-to-b from-sky-200 via-sky-100 to-sky-300 select-none"
    >
      {/* Left Cliff */}
      <div className="absolute bottom-0 left-0 w-[39%] h-28 bg-emerald-500 border-t-8 border-emerald-600 rounded-tr-xl" />
      {/* Right Cliff */}
      <div className="absolute bottom-0 right-0 w-[35%] h-28 bg-emerald-500 border-t-8 border-emerald-600 rounded-tl-xl" />
      {/* River below gap */}
      <div className="absolute bottom-0 left-[38%] w-[28%] h-14 bg-blue-500 border-t-4 border-blue-400 flex items-center justify-center text-xl">
        🌊
      </div>

      {/* Finish Flag */}
      <div className="absolute right-6 bottom-28 text-5xl">🏁</div>

      {/* Hidden Wooden Plank (behind tree) */}
      <DraggableItem
        stageRef={stageRef}
        x={plankPos.x}
        y={plankPos.y}
        onMove={(nx, ny) => setPlankPos({ x: nx, y: ny })}
        onDrop={handlePlankDrop}
        disabled={bridgeFixed}
        className="z-10"
      >
        <div className="w-28 h-6 rounded-lg bg-amber-600 border-2 border-amber-900 shadow-[0_4px_0_#78350f] flex items-center justify-center text-[10px] font-display font-bold text-amber-100">
          PLANK
        </div>
      </DraggableItem>

      {/* Draggable Tree hiding the plank */}
      <DraggableItem
        stageRef={stageRef}
        x={treePos.x}
        y={treePos.y}
        onMove={(nx, ny) => setTreePos({ x: nx, y: ny })}
        className="z-20"
      >
        <div className="text-7xl drop-shadow-[0_6px_0_rgba(0,0,0,0.15)]">🌲</div>
      </DraggableItem>

      {/* Car + Go Button */}
      <motion.button
        type="button"
        onClick={handleDrive}
        animate={driving ? { x: 225 } : { x: 0 }}
        transition={{ duration: 0.75, ease: 'easeInOut' }}
        className="absolute left-4 bottom-28 z-30 flex flex-col items-center cursor-pointer active:scale-95"
      >
        <span className="px-2.5 py-0.5 rounded-lg bg-emerald-500 text-white font-display text-xs font-bold border-2 border-emerald-700 mb-0.5">
          TAP TO GO
        </span>
        <span className="text-5xl transform -scale-x-100 inline-block">🚗</span>
      </motion.button>
    </div>
  );
};

/* ==========================================================================
   LEVEL 7: Build a 3-scoop ice cream and feed the monster!
   ========================================================================== */
const Level7: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [scoopsOnCone, setScoopsOnCone] = useState<string[]>([]);
  const [menuPos, setMenuPos] = useState({ x: 80, y: 24 });
  const [conePos, setConePos] = useState({ x: 26, y: 74 });
  const [fed, setFed] = useState(false);

  const [scoopPositions, setScoopPositions] = useState<Record<string, { x: number; y: number }>>({
    strawberry: { x: 20, y: 28 },
    chocolate: { x: 48, y: 26 },
    mint: { x: 80, y: 24 }, // hidden behind menu!
  });

  const handleScoopDrop = (id: string, nx: number, ny: number) => {
    const dist = Math.hypot(nx - conePos.x, ny - (conePos.y - 12));
    if (dist < 22 && !scoopsOnCone.includes(id)) {
      sound.playPop();
      setScoopsOnCone((prev) => [...prev, id]);
    }
  };

  const handleConeDrop = (nx: number, ny: number) => {
    if (nx > 62 && ny > 45) {
      if (scoopsOnCone.length < 3) {
        onWrong(`Monster wants ALL 3 scoops! (${scoopsOnCone.length}/3 stacked)`);
        setConePos({ x: 26, y: 74 });
      } else {
        setFed(true);
        sound.playPop();
        setTimeout(onWin, 550);
      }
    }
  };

  const scoopColors: Record<string, string> = {
    strawberry: 'bg-rose-400 border-rose-600',
    chocolate: 'bg-amber-800 border-amber-950',
    mint: 'bg-emerald-400 border-emerald-600',
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-pink-200 bg-gradient-to-b from-pink-50 to-amber-50 select-none"
    >
      {/* Counter */}
      <div className="absolute bottom-0 inset-x-0 h-20 bg-amber-200 border-t-4 border-amber-300" />

      {/* Monster */}
      <div className="absolute right-4 bottom-16 flex flex-col items-center">
        <div className="w-24 h-24 rounded-3xl bg-gradient-to-b from-purple-400 to-purple-600 border-4 border-purple-800 shadow-[0_6px_0_#4c1d95] flex flex-col items-center justify-center">
          <span className="text-4xl">{fed ? '😋' : '👾'}</span>
          <span className="font-display text-[10px] font-bold text-white">
            {fed ? 'YUMMY!' : '3 SCOOPS!'}
          </span>
        </div>
      </div>

      {/* Loose Scoops */}
      {(['strawberry', 'chocolate', 'mint'] as const).map((id) => {
        if (scoopsOnCone.includes(id)) return null;
        return (
          <DraggableItem
            key={id}
            stageRef={stageRef}
            x={scoopPositions[id].x}
            y={scoopPositions[id].y}
            onMove={(nx, ny) => setScoopPositions((p) => ({ ...p, [id]: { x: nx, y: ny } }))}
            onDrop={(nx, ny) => handleScoopDrop(id, nx, ny)}
            className="z-10"
          >
            <div
              className={`w-14 h-12 rounded-t-full rounded-b-xl border-4 shadow-[0_4px_0_rgba(0,0,0,0.2)] ${scoopColors[id]}`}
            />
          </DraggableItem>
        );
      })}

      {/* Menu Card hiding Mint scoop */}
      <DraggableItem
        stageRef={stageRef}
        x={menuPos.x}
        y={menuPos.y}
        onMove={(nx, ny) => setMenuPos({ x: nx, y: ny })}
        className="z-20"
      >
        <div className="w-24 h-20 rounded-2xl bg-white border-4 border-amber-400 shadow-[0_5px_0_#d97706] flex flex-col items-center justify-center p-1">
          <span className="text-xl">🍨</span>
          <span className="font-display text-xs font-bold text-amber-700">MENU</span>
        </div>
      </DraggableItem>

      {/* Waffle Cone */}
      <DraggableItem
        stageRef={stageRef}
        x={conePos.x}
        y={conePos.y}
        onMove={(nx, ny) => setConePos({ x: nx, y: ny })}
        onDrop={handleConeDrop}
        disabled={fed}
        className="z-30"
      >
        <div className="flex flex-col items-center">
          {/* Stacked scoops */}
          <div className="flex flex-col-reverse items-center -mb-2">
            {scoopsOnCone.map((s) => (
              <div
                key={s}
                className={`w-12 h-9 -mb-2 rounded-t-full rounded-b-lg border-3 ${scoopColors[s]}`}
              />
            ))}
          </div>
          {/* Cone */}
          <div className="w-0 h-0 border-l-[24px] border-r-[24px] border-t-[48px] border-l-transparent border-r-transparent border-t-amber-500 drop-shadow-[0_4px_0_#b45309]" />
        </div>
      </DraggableItem>
    </div>
  );
};

/* ==========================================================================
   LEVEL 8: Crack the Secret Safe! (Sticky note hides 7-2-9)
   ========================================================================== */
const Level8: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [digits, setDigits] = useState([0, 0, 0]);
  const [notePos, setNotePos] = useState({ x: 50, y: 24 });

  const cycleDigit = (idx: number) => {
    sound.playTap();
    setDigits((prev) => prev.map((d, i) => (i === idx ? (d + 1) % 10 : d)));
  };

  const handleOpen = () => {
    if (digits[0] === 7 && digits[1] === 2 && digits[2] === 9) {
      sound.playPop();
      onWin();
    } else {
      onWrong('Wrong code! Did you check underneath the sticky note?');
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-slate-300 bg-gradient-to-b from-slate-100 to-slate-200 select-none flex items-center justify-center"
    >
      {/* Safe Box */}
      <div className="w-[82%] max-w-[300px] rounded-3xl bg-gradient-to-b from-slate-600 to-slate-800 border-4 border-slate-900 shadow-[0_10px_0_#1e293b] p-5 flex flex-col items-center">
        {/* Engraved Code underneath sticky note */}
        <div className="w-full py-2 px-4 rounded-xl bg-slate-900/70 border-2 border-slate-500 text-center font-display font-bold text-xl tracking-widest text-amber-300 mb-4">
          7 - 2 - 9
        </div>

        {/* 3 Tumblers */}
        <div className="flex gap-3 mb-4">
          {digits.map((val, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => cycleDigit(idx)}
              className="w-14 h-16 rounded-2xl bg-white border-4 border-slate-300 shadow-[0_5px_0_#94a3b8] active:translate-y-1 font-display text-3xl font-bold text-slate-900 flex items-center justify-center cursor-pointer tabular-nums"
            >
              {val}
            </button>
          ))}
        </div>

        <CartoonButton variant="emerald" size="sm" onClick={handleOpen}>
          OPEN SAFE
        </CartoonButton>
      </div>

      {/* Draggable Sticky Note covering engraved code */}
      <DraggableItem
        stageRef={stageRef}
        x={notePos.x}
        y={notePos.y}
        onMove={(nx, ny) => setNotePos({ x: nx, y: ny })}
        className="z-20"
      >
        <div className="w-40 h-14 rounded-xl bg-yellow-300 border-3 border-amber-500 shadow-[0_4px_0_#d97706] -rotate-2 flex items-center justify-center font-display font-bold text-sm text-amber-950 px-2">
          📌 Code: 4 - ? - ?
        </div>
      </DraggableItem>
    </div>
  );
};

/* ==========================================================================
   LEVEL 9: Rescue the Duckling from the Well!
   ========================================================================== */
const Level9: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [waterLevel, setWaterLevel] = useState(0); // 0 to 100
  const [bucketUsed, setBucketUsed] = useState(false);
  const [cloudPos, setCloudPos] = useState({ x: 78, y: 20 });
  const [rainTaps, setRainTaps] = useState(0);

  const handleBucket = () => {
    if (bucketUsed) return;
    sound.playPop();
    setBucketUsed(true);
    setWaterLevel(40);
  };

  const handleCloudTap = () => {
    const overWell = cloudPos.x > 25 && cloudPos.x < 68;
    if (!overWell) {
      onWrong('Drag the cloud directly above the well first!');
      return;
    }
    sound.playPop();
    const nextTaps = rainTaps + 1;
    setRainTaps(nextTaps);
    const nextWater = Math.min(100, (bucketUsed ? 40 : 0) + nextTaps * 20);
    setWaterLevel(nextWater);
    if (nextWater >= 100) {
      setTimeout(onWin, 550);
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-sky-200 bg-gradient-to-b from-sky-200 to-emerald-100 select-none"
    >
      {/* Grass */}
      <div className="absolute bottom-0 inset-x-0 h-20 bg-emerald-400 border-t-4 border-emerald-600" />

      {/* Well */}
      <div className="absolute left-[42%] -translate-x-1/2 bottom-10 w-36 h-44 rounded-b-3xl bg-slate-800 border-4 border-stone-600 overflow-hidden shadow-inner">
        {/* Water rising */}
        <motion.div
          animate={{ height: `${waterLevel}%` }}
          transition={{ duration: 0.35 }}
          className="absolute bottom-0 inset-x-0 bg-sky-400/90 border-t-4 border-sky-200"
        />
        {/* Floating Duck */}
        <motion.div
          animate={{ bottom: `${Math.max(8, waterLevel - 14)}%` }}
          transition={{ duration: 0.35 }}
          className="absolute left-1/2 -translate-x-1/2 text-4xl"
        >
          🐥
        </motion.div>
      </div>

      {/* Water Bucket */}
      <button
        type="button"
        onClick={handleBucket}
        disabled={bucketUsed}
        className={`absolute right-6 bottom-12 w-20 h-20 rounded-2xl border-4 flex flex-col items-center justify-center cursor-pointer transition-all ${
          bucketUsed
            ? 'bg-slate-200 border-slate-300 opacity-50'
            : 'bg-blue-500 border-blue-700 shadow-[0_5px_0_#1e40af] active:translate-y-1 text-white'
        }`}
      >
        <span className="text-3xl">🪣</span>
        <span className="font-display text-[10px] font-bold">{bucketUsed ? 'EMPTY' : 'POUR'}</span>
      </button>

      {/* Draggable & Tappable Rain Cloud */}
      <DraggableItem
        stageRef={stageRef}
        x={cloudPos.x}
        y={cloudPos.y}
        onMove={(nx, ny) => setCloudPos({ x: nx, y: ny })}
        onTap={handleCloudTap}
        className="z-20"
      >
        <div className="w-32 h-16 rounded-full bg-slate-200 border-4 border-slate-400 shadow-[0_5px_0_#64748b] flex items-center justify-center gap-1 cursor-pointer">
          <span className="text-3xl">🌧️</span>
          <span className="font-display text-[11px] font-bold text-slate-700">TAP</span>
        </div>
      </DraggableItem>
    </div>
  );
};

/* ==========================================================================
   LEVEL 10: Tickle the Dragon to open the Treasure Chest!
   ========================================================================== */
const Level10: React.FC<PuzzleProps> = ({ onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [dragonMoved, setDragonMoved] = useState(false);
  const [chestOpened, setChestOpened] = useState(false);

  const [swordPos, setSwordPos] = useState({ x: 20, y: 82 });
  const [shieldPos, setShieldPos] = useState({ x: 50, y: 82 });
  const [featherPos, setFeatherPos] = useState({ x: 80, y: 82 });

  const handleToolDrop = (tool: 'sword' | 'shield' | 'feather', nx: number, ny: number) => {
    const nearDragon = nx > 28 && nx < 72 && ny > 20 && ny < 65;
    if (nearDragon && !dragonMoved) {
      if (tool === 'feather') {
        sound.playPop();
        setDragonMoved(true);
      } else if (tool === 'sword') {
        onWrong('Clang! Dragon scales are way too tough for a sword!');
        setSwordPos({ x: 20, y: 82 });
      } else {
        onWrong('The dragon is sleepy, not attacking!');
        setShieldPos({ x: 50, y: 82 });
      }
    }
  };

  const handleChestClick = () => {
    if (!dragonMoved) {
      onWrong('The dragon is sitting right on the chest! Move it gently.');
      return;
    }
    setChestOpened(true);
    sound.playPop();
    setTimeout(onWin, 550);
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-amber-300 bg-gradient-to-b from-slate-800 via-indigo-950 to-amber-950 select-none"
    >
      {/* Treasure Chest */}
      <button
        type="button"
        onClick={handleChestClick}
        className="absolute left-1/2 -translate-x-1/2 top-[34%] w-28 h-24 rounded-2xl bg-gradient-to-b from-amber-400 to-amber-600 border-4 border-amber-800 shadow-[0_6px_0_#78350f] flex flex-col items-center justify-center cursor-pointer active:scale-95"
      >
        <span className="text-4xl">{chestOpened ? '💎' : '🧰'}</span>
        <span className="font-display text-[10px] font-bold text-amber-950">
          {chestOpened ? 'TREASURE!' : 'CHEST'}
        </span>
      </button>

      {/* Cute Guarding Dragon */}
      <motion.div
        animate={dragonMoved ? { x: 115, y: -15, rotate: 12 } : { x: 0, y: 0, rotate: 0 }}
        transition={{ type: 'spring', stiffness: 180, damping: 14 }}
        className="absolute left-1/2 -translate-x-1/2 top-[22%] z-10 pointer-events-none flex flex-col items-center"
      >
        <span className="text-7xl drop-shadow-[0_6px_0_rgba(0,0,0,0.4)]">🐉</span>
        {dragonMoved && (
          <span className="bg-white rounded-xl px-2 py-0.5 text-xs font-display font-bold text-emerald-700">
            Hehehe! Tickles!
          </span>
        )}
      </motion.div>

      {/* 3 Tools */}
      <DraggableItem
        stageRef={stageRef}
        x={swordPos.x}
        y={swordPos.y}
        onMove={(nx, ny) => setSwordPos({ x: nx, y: ny })}
        onDrop={(nx, ny) => handleToolDrop('sword', nx, ny)}
        className="z-20"
      >
        <div className="w-16 h-16 rounded-2xl bg-white/95 border-3 border-slate-300 shadow-[0_4px_0_#94a3b8] flex items-center justify-center text-3xl">
          ⚔️
        </div>
      </DraggableItem>

      <DraggableItem
        stageRef={stageRef}
        x={shieldPos.x}
        y={shieldPos.y}
        onMove={(nx, ny) => setShieldPos({ x: nx, y: ny })}
        onDrop={(nx, ny) => handleToolDrop('shield', nx, ny)}
        className="z-20"
      >
        <div className="w-16 h-16 rounded-2xl bg-white/95 border-3 border-slate-300 shadow-[0_4px_0_#94a3b8] flex items-center justify-center text-3xl">
          🛡️
        </div>
      </DraggableItem>

      <DraggableItem
        stageRef={stageRef}
        x={featherPos.x}
        y={featherPos.y}
        onMove={(nx, ny) => setFeatherPos({ x: nx, y: ny })}
        onDrop={(nx, ny) => handleToolDrop('feather', nx, ny)}
        className="z-20"
      >
        <div className="w-16 h-16 rounded-2xl bg-amber-100 border-3 border-amber-400 shadow-[0_4px_0_#d97706] flex items-center justify-center text-3xl">
          🪶
        </div>
      </DraggableItem>
    </div>
  );
};

export const FIRST_TEN_COMPONENTS: Record<number, React.FC<PuzzleProps>> = {
  1: Level1,
  2: Level2,
  3: Level3,
  4: Level4,
  5: Level5,
  6: Level6,
  7: Level7,
  8: Level8,
  9: Level9,
  10: Level10,
};
