import React, { useRef, useState } from 'react';
import { motion } from 'motion/react';
import { EnginePuzzleSpec } from '../../types/game';
import { CartoonButton } from '../CartoonButton';
import { sound } from '../../utils/sound';

interface EnginePuzzleProps {
  spec: EnginePuzzleSpec;
  onWin: () => void;
  onWrong: (msg?: string) => void;
}

/* 1. Trick Choice Engine */
const TrickChoiceView: React.FC<{
  spec: Extract<EnginePuzzleSpec, { type: 'trick-choice' }>;
  onWin: () => void;
  onWrong: (msg?: string) => void;
}> = ({ spec, onWin, onWrong }) => {
  const [picked, setPicked] = useState<string | null>(null);

  const handleSelect = (id: string) => {
    setPicked(id);
    if (id === spec.correctId) {
      sound.playPop();
      setTimeout(onWin, 350);
    } else {
      onWrong('Not quite! Read the riddle carefully.');
      setTimeout(() => setPicked(null), 350);
    }
  };

  return (
    <div className="w-full min-h-[340px] rounded-3xl border-[3px] border-blue-200 bg-gradient-to-b from-sky-50 to-indigo-50 p-4 flex flex-col items-center justify-center gap-5">
      <div className="w-20 h-20 rounded-3xl bg-white border-4 border-blue-200 shadow-[0_6px_0_#bfdbfe] flex items-center justify-center text-5xl">
        {spec.sceneTag}
      </div>

      <div className={`w-full grid gap-3 ${spec.layout === 'list' ? 'grid-cols-1 max-w-xs' : 'grid-cols-2'}`}>
        {spec.options.map((opt) => {
          const isPicked = picked === opt.id;
          const isCorrect = isPicked && opt.id === spec.correctId;
          return (
            <button
              key={opt.id}
              type="button"
              onClick={() => handleSelect(opt.id)}
              className={`min-h-[64px] rounded-2xl border-3 px-3 py-3 font-display font-bold text-base shadow-[0_5px_0_#cbd5e1] active:translate-y-1 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                isCorrect
                  ? 'bg-emerald-400 border-emerald-600 text-white shadow-[0_5px_0_#047857]'
                  : opt.color || 'bg-white border-slate-300 text-slate-800 hover:bg-amber-50'
              }`}
            >
              {opt.emoji && <span className="text-2xl">{opt.emoji}</span>}
              <span className="leading-tight text-center">{opt.label}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* 2. Drag & Reveal Engine */
const DragRevealView: React.FC<{
  spec: Extract<EnginePuzzleSpec, { type: 'drag-reveal' }>;
  onWin: () => void;
  onWrong: (msg?: string) => void;
}> = ({ spec, onWin, onWrong }) => {
  const stageRef = useRef<HTMLDivElement>(null);
  const [coverPos, setCoverPos] = useState({ x: 50, y: 42 });
  const dragRef = useRef<{ active: boolean; sx: number; sy: number; ox: number; oy: number }>({
    active: false,
    sx: 0,
    sy: 0,
    ox: 50,
    oy: 42,
  });

  const onDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    dragRef.current = { active: true, sx: e.clientX, sy: e.clientY, ox: coverPos.x, oy: coverPos.y };
  };

  const onMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    const rect = stageRef.current?.getBoundingClientRect();
    if (!rect) return;
    const nx = Math.max(8, Math.min(92, dragRef.current.ox + ((e.clientX - dragRef.current.sx) / rect.width) * 100));
    const ny = Math.max(10, Math.min(88, dragRef.current.oy + ((e.clientY - dragRef.current.sy) / rect.height) * 100));
    setCoverPos({ x: nx, y: ny });
  };

  const onUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragRef.current.active) return;
    dragRef.current.active = false;
    sound.playDrop();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
  };

  return (
    <div
      ref={stageRef}
      className="relative w-full h-[340px] rounded-3xl overflow-hidden border-[3px] border-emerald-200 bg-gradient-to-b from-emerald-50 to-amber-50 select-none"
    >
      {/* Hidden items underneath */}
      <button
        type="button"
        onClick={() => {
          sound.playPop();
          onWin();
        }}
        style={{ left: '50%', top: '42%', transform: 'translate(-50%, -50%)' }}
        className="absolute z-10 w-24 h-24 rounded-3xl bg-white border-4 border-amber-400 shadow-[0_5px_0_#d97706] flex flex-col items-center justify-center cursor-pointer active:scale-95"
      >
        <span className="text-4xl">{spec.targetEmoji}</span>
        <span className="font-display text-xs font-bold text-slate-700">{spec.targetLabel}</span>
      </button>

      {/* Decoys */}
      {spec.decoys.map((decoy, i) => (
        <button
          key={decoy.id}
          type="button"
          onClick={() => onWrong(`That's a ${decoy.label}, not the ${spec.targetLabel}!`)}
          style={{ left: i === 0 ? '20%' : '80%', top: '72%', transform: 'translate(-50%, -50%)' }}
          className="absolute z-10 w-20 h-20 rounded-2xl bg-white border-3 border-slate-300 shadow-[0_4px_0_#cbd5e1] flex flex-col items-center justify-center cursor-pointer active:scale-95"
        >
          <span className="text-3xl">{decoy.emoji}</span>
          <span className="font-display text-[11px] font-bold text-slate-600">{decoy.label}</span>
        </button>
      ))}

      {/* Draggable cover */}
      <div
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        style={{ left: `${coverPos.x}%`, top: `${coverPos.y}%`, transform: 'translate(-50%, -50%)' }}
        className={`absolute z-20 w-36 h-28 rounded-3xl border-4 shadow-[0_6px_0_rgba(0,0,0,0.18)] flex flex-col items-center justify-center touch-none cursor-grab active:cursor-grabbing ${spec.coverColor}`}
      >
        <span className="text-5xl">{spec.coverEmoji}</span>
        <span className="font-display text-xs font-bold mt-1">{spec.coverLabel}</span>
      </div>
    </div>
  );
};

/* 3. Sequence Tap Engine */
const SequenceTapView: React.FC<{
  spec: Extract<EnginePuzzleSpec, { type: 'sequence-tap' }>;
  onWin: () => void;
  onWrong: (msg?: string) => void;
}> = ({ spec, onWin, onWrong }) => {
  const [step, setStep] = useState(0);

  const handleTap = (id: string) => {
    const expected = spec.correctOrder[step];
    if (id === expected) {
      sound.playPop();
      const next = step + 1;
      setStep(next);
      if (next >= spec.correctOrder.length) {
        setTimeout(onWin, 350);
      }
    } else {
      setStep(0);
      onWrong('Wrong order! Sequence reset—try from step 1.');
    }
  };

  return (
    <div className="w-full min-h-[340px] rounded-3xl border-[3px] border-violet-200 bg-gradient-to-b from-violet-50 to-sky-50 p-5 flex flex-col items-center justify-center gap-5">
      <div className="bg-white border-2 border-violet-200 rounded-2xl px-4 py-1.5 font-display text-sm font-bold text-violet-700 tabular-nums">
        Progress: {step} / {spec.correctOrder.length}
      </div>

      <div className="w-full grid grid-cols-2 gap-4 max-w-sm">
        {spec.items.map((item) => {
          const idxInOrder = spec.correctOrder.indexOf(item.id);
          const alreadyTapped = idxInOrder < step;
          return (
            <button
              key={item.id}
              type="button"
              disabled={alreadyTapped}
              onClick={() => handleTap(item.id)}
              className={`min-h-[78px] rounded-2xl border-4 font-display text-xl font-bold shadow-[0_6px_0_rgba(0,0,0,0.18)] active:translate-y-1 transition-all cursor-pointer flex items-center justify-center ${
                alreadyTapped
                  ? 'bg-slate-200 border-slate-300 text-slate-400 shadow-none scale-95 opacity-60'
                  : item.color
              }`}
            >
              {alreadyTapped ? '✓' : item.display}
            </button>
          );
        })}
      </div>
    </div>
  );
};

/* 4. Number Lock Engine */
const NumberLockView: React.FC<{
  spec: Extract<EnginePuzzleSpec, { type: 'number-lock' }>;
  onWin: () => void;
  onWrong: (msg?: string) => void;
}> = ({ spec, onWin, onWrong }) => {
  const [input, setInput] = useState('');

  const pressKey = (k: string) => {
    sound.playTap();
    if (k === 'DEL') {
      setInput((v) => v.slice(0, -1));
      return;
    }
    if (input.length < Math.max(spec.digits, 2)) {
      setInput((v) => v + k);
    }
  };

  const handleSubmit = () => {
    if (input === spec.answer) {
      sound.playPop();
      onWin();
    } else {
      onWrong('Nope! Think carefully about the trick in the question.');
      setInput('');
    }
  };

  return (
    <div className="w-full min-h-[340px] rounded-3xl border-[3px] border-amber-200 bg-gradient-to-b from-amber-50 to-orange-50 p-4 flex flex-col items-center justify-between gap-3">
      {/* Clues */}
      <div className="w-full grid grid-cols-2 gap-2.5">
        {spec.clues.map((c, idx) => (
          <div
            key={idx}
            className="rounded-2xl bg-white border-2 border-amber-200 px-3 py-2 text-center shadow-sm"
          >
            <div className="text-[11px] font-extrabold text-amber-700">{c.label}</div>
            <div className="font-display font-bold text-base text-slate-800">{c.value}</div>
          </div>
        ))}
      </div>

      {/* Display */}
      <div className="w-44 h-14 rounded-2xl bg-slate-900 border-4 border-slate-700 flex items-center justify-center font-display text-3xl font-bold text-amber-300 tracking-widest tabular-nums">
        {input || '—'}
      </div>

      {/* Keypad */}
      <div className="grid grid-cols-4 gap-2 w-full max-w-[300px]">
        {['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', 'DEL'].map((k) => (
          <button
            key={k}
            type="button"
            onClick={() => pressKey(k)}
            className={`min-h-[44px] rounded-xl border-2 font-display font-bold text-lg shadow-[0_3px_0_#cbd5e1] active:translate-y-0.5 cursor-pointer ${
              k === 'DEL'
                ? 'bg-rose-100 border-rose-300 text-rose-700 col-span-2'
                : 'bg-white border-slate-300 text-slate-800 hover:bg-amber-50'
            }`}
          >
            {k === 'DEL' ? '⌫ Clear' : k}
          </button>
        ))}
      </div>

      <CartoonButton variant="emerald" size="sm" onClick={handleSubmit} disabled={!input}>
        CHECK ANSWER
      </CartoonButton>
    </div>
  );
};

/* 5. Hidden Hunt Engine */
const HiddenHuntView: React.FC<{
  spec: Extract<EnginePuzzleSpec, { type: 'hidden-hunt' }>;
  onWin: () => void;
  onWrong: (msg?: string) => void;
}> = ({ spec, onWin, onWrong }) => {
  const [opened, setOpened] = useState<string[]>([]);
  const [foundCount, setFoundCount] = useState(0);

  const handleOpen = (p: (typeof spec.props)[number]) => {
    if (opened.includes(p.id)) return;
    const nextOpened = [...opened, p.id];
    setOpened(nextOpened);

    if (p.contains === 'target') {
      sound.playPop();
      const nextCount = foundCount + 1;
      setFoundCount(nextCount);
      if (nextCount >= spec.totalNeeded) {
        setTimeout(onWin, 450);
      }
    } else if (p.contains === 'decoy') {
      onWrong(`Oops! Just a ${p.decoyEmoji || 'critter'} hiding here!`);
    } else {
      sound.playTap();
    }
  };

  return (
    <div className="w-full min-h-[340px] rounded-3xl border-[3px] border-emerald-200 bg-gradient-to-b from-emerald-50 to-teal-50 p-4 flex flex-col items-center justify-between gap-4">
      <div className="bg-white border-2 border-emerald-300 rounded-2xl px-4 py-1.5 font-display font-bold text-sm text-emerald-800 tabular-nums">
        {spec.targetEmoji} {spec.targetName} Found: {foundCount} / {spec.totalNeeded}
      </div>

      <div className="w-full flex flex-wrap items-center justify-center gap-3 my-auto">
        {spec.props.map((p) => {
          const isOpened = opened.includes(p.id);
          return (
            <motion.button
              key={p.id}
              type="button"
              whileTap={{ scale: 0.92 }}
              onClick={() => handleOpen(p)}
              className={`w-24 h-24 rounded-3xl border-4 shadow-[0_5px_0_rgba(0,0,0,0.14)] flex flex-col items-center justify-center cursor-pointer transition-colors ${
                isOpened ? 'bg-white border-slate-300' : p.coverColor
              }`}
            >
              {isOpened ? (
                <>
                  <span className="text-4xl">
                    {p.contains === 'target'
                      ? spec.targetEmoji
                      : p.contains === 'decoy'
                        ? p.decoyEmoji
                        : '💨'}
                  </span>
                  <span className="font-display text-[11px] font-bold text-slate-600">
                    {p.contains === 'target' ? 'Found!' : p.contains === 'decoy' ? 'Oops!' : 'Empty'}
                  </span>
                </>
              ) : (
                <>
                  <span className="text-4xl">{p.coverEmoji}</span>
                  <span className="font-display text-[11px] font-bold text-slate-700 mt-0.5">
                    {p.coverLabel}
                  </span>
                </>
              )}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
};

/* 6. Balance & Mix Engine */
const BalanceMixView: React.FC<{
  spec: Extract<EnginePuzzleSpec, { type: 'balance-mix' }>;
  onWin: () => void;
  onWrong: (msg?: string) => void;
}> = ({ spec, onWin, onWrong }) => {
  const [selected, setSelected] = useState<string[]>([]);

  const currentTotal = spec.parts.reduce(
    (sum, part) => (selected.includes(part.id) ? sum + part.value : sum),
    0
  );

  const togglePart = (id: string) => {
    sound.playTap();
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleCheck = () => {
    if (currentTotal === spec.targetValue) {
      sound.playPop();
      onWin();
    } else if (currentTotal > spec.targetValue) {
      onWrong(`Too heavy! (${currentTotal} vs ${spec.targetValue})`);
    } else {
      onWrong(`Not enough yet! (${currentTotal} vs ${spec.targetValue})`);
    }
  };

  const pct = Math.min(100, Math.round((currentTotal / spec.targetValue) * 100));

  return (
    <div className="w-full min-h-[340px] rounded-3xl border-[3px] border-sky-200 bg-gradient-to-b from-sky-50 to-blue-50 p-4 flex flex-col items-center justify-between gap-4">
      {/* Meter */}
      <div className="w-full bg-white rounded-2xl border-2 border-sky-200 p-3">
        <div className="flex justify-between font-display font-bold text-sm text-slate-700 mb-1.5 tabular-nums">
          <span>Current: {currentTotal}</span>
          <span className="text-blue-600">{spec.targetLabel}</span>
        </div>
        <div className="w-full h-4 rounded-full bg-slate-200 overflow-hidden border border-slate-300">
          <motion.div
            animate={{ width: `${pct}%` }}
            className={`h-full transition-colors ${
              currentTotal === spec.targetValue
                ? 'bg-emerald-500'
                : currentTotal > spec.targetValue
                  ? 'bg-rose-500'
                  : 'bg-blue-500'
            }`}
          />
        </div>
      </div>

      {/* Selectable Parts */}
      <div className="grid grid-cols-2 gap-3 w-full max-w-xs">
        {spec.parts.map((part) => {
          const active = selected.includes(part.id);
          return (
            <button
              key={part.id}
              type="button"
              onClick={() => togglePart(part.id)}
              className={`min-h-[68px] rounded-2xl border-4 font-display font-bold text-lg shadow-[0_5px_0_rgba(0,0,0,0.16)] active:translate-y-1 transition-all cursor-pointer flex items-center justify-center gap-2 ${
                active
                  ? `${part.color} text-white ring-4 ring-amber-300`
                  : 'bg-white border-slate-300 text-slate-800'
              }`}
            >
              <span className="text-2xl">{part.emoji}</span>
              <span>{part.label}</span>
            </button>
          );
        })}
      </div>

      <CartoonButton variant="emerald" size="sm" onClick={handleCheck}>
        VERIFY MIX
      </CartoonButton>
    </div>
  );
};

export const EnginePuzzleRenderer: React.FC<EnginePuzzleProps> = ({ spec, onWin, onWrong }) => {
  switch (spec.type) {
    case 'trick-choice':
      return <TrickChoiceView spec={spec} onWin={onWin} onWrong={onWrong} />;
    case 'drag-reveal':
      return <DragRevealView spec={spec} onWin={onWin} onWrong={onWrong} />;
    case 'sequence-tap':
      return <SequenceTapView spec={spec} onWin={onWin} onWrong={onWrong} />;
    case 'number-lock':
      return <NumberLockView spec={spec} onWin={onWin} onWrong={onWrong} />;
    case 'hidden-hunt':
      return <HiddenHuntView spec={spec} onWin={onWin} onWrong={onWrong} />;
    case 'balance-mix':
      return <BalanceMixView spec={spec} onWin={onWin} onWrong={onWrong} />;
  }
};
