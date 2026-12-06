import React, { useState } from 'react';
import { motion } from 'motion/react';
import { MascotMood } from '../types/game';
import { sound } from '../utils/sound';

interface BrainMascotProps {
  mood?: MascotMood;
  size?: 'sm' | 'md' | 'lg';
  interactive?: boolean;
  speech?: string;
}

const SIZE_MAP = {
  sm: 72,
  md: 118,
  lg: 168,
};

export const BrainMascot: React.FC<BrainMascotProps> = ({
  mood = 'happy',
  size = 'lg',
  interactive = true,
  speech,
}) => {
  const [pokeCount, setPokeCount] = useState(0);
  const [isBouncing, setIsBouncing] = useState(false);

  const px = SIZE_MAP[size];

  const handlePoke = () => {
    if (!interactive) return;
    sound.playMascot();
    setPokeCount((c) => c + 1);
    setIsBouncing(true);
    setTimeout(() => setIsBouncing(false), 450);
  };

  const activeMood: MascotMood = isBouncing ? 'celebrate' : mood;

  return (
    <div className="relative inline-flex flex-col items-center select-none">
      {speech && (
        <motion.div
          key={speech}
          initial={{ opacity: 0, y: 6, scale: 0.94 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          className="mb-2 max-w-[260px] rounded-2xl border-2 border-blue-200 bg-white px-3.5 py-2 text-center text-xs font-extrabold text-slate-700 shadow-[0_4px_0_#dbeafe]"
        >
          {speech}
        </motion.div>
      )}

      <motion.button
        type="button"
        onClick={handlePoke}
        disabled={!interactive}
        aria-label="Brain Mascot"
        animate={
          isBouncing
            ? { scale: [1, 1.16, 0.92, 1.05, 1], rotate: [0, -8, 8, -4, 0] }
            : activeMood === 'celebrate'
              ? { y: [0, -10, 0], rotate: [0, -4, 4, 0] }
              : activeMood === 'oops'
                ? { x: [0, -6, 6, -4, 4, 0] }
                : { y: [0, -7, 0] }
        }
        transition={
          isBouncing
            ? { duration: 0.45 }
            : {
                duration: activeMood === 'celebrate' ? 0.9 : 2.8,
                repeat: Infinity,
                ease: 'easeInOut',
              }
        }
        whileTap={interactive ? { scale: 0.92 } : undefined}
        className={`relative focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300 rounded-full ${
          interactive ? 'cursor-pointer' : 'cursor-default'
        }`}
        style={{ width: px, height: px }}
      >
        <svg
          viewBox="0 0 200 200"
          width={px}
          height={px}
          className="overflow-visible drop-shadow-[0_10px_14px_rgba(219,39,119,0.22)]"
        >
          <defs>
            {/* 3D Clay Brain Gradients */}
            <radialGradient id="brainMainGrad" cx="38%" cy="30%" r="68%">
              <stop offset="0%" stopColor="#ffc2dc" />
              <stop offset="45%" stopColor="#ff7eb6" />
              <stop offset="85%" stopColor="#ec4899" />
              <stop offset="100%" stopColor="#be185d" />
            </radialGradient>
            <radialGradient id="brainLobeGrad" cx="35%" cy="25%" r="70%">
              <stop offset="0%" stopColor="#ffd6e8" />
              <stop offset="60%" stopColor="#ff8fc0" />
              <stop offset="100%" stopColor="#db2777" />
            </radialGradient>
            <linearGradient id="capGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#60a5fa" />
              <stop offset="100%" stopColor="#1d4ed8" />
            </linearGradient>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="0%" y2="100%">
              <stop offset="0%" stopColor="#fde047" />
              <stop offset="100%" stopColor="#d97706" />
            </linearGradient>
          </defs>

          {/* Ground shadow */}
          <ellipse cx="100" cy="186" rx="54" ry="10" fill="rgba(30, 58, 138, 0.14)" />

          {/* Little Cartoon Legs */}
          <path d="M74 152 L70 174" stroke="#db2777" strokeWidth="10" strokeLinecap="round" />
          <path d="M126 152 L130 174" stroke="#db2777" strokeWidth="10" strokeLinecap="round" />
          {/* 3D Sneakers */}
          <ellipse cx="64" cy="176" rx="16" ry="9" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" />
          <ellipse cx="136" cy="176" rx="16" ry="9" fill="#2563eb" stroke="#1e3a8a" strokeWidth="3" />
          <ellipse cx="62" cy="173" rx="7" ry="3" fill="#93c5fd" opacity="0.7" />
          <ellipse cx="134" cy="173" rx="7" ry="3" fill="#93c5fd" opacity="0.7" />

          {/* Left Arm */}
          <motion.g
            animate={
              activeMood === 'celebrate'
                ? { rotate: [-15, 25, -15] }
                : { rotate: [0, 8, 0] }
            }
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '42px 116px' }}
          >
            <path d="M44 116 Q20 108 22 88" fill="none" stroke="#db2777" strokeWidth="10" strokeLinecap="round" />
            <circle cx="22" cy="85" r="11" fill="#ffffff" stroke="#cbd5e1" strokeWidth="3" />
          </motion.g>

          {/* Right Arm */}
          <motion.g
            animate={
              activeMood === 'thinking'
                ? { rotate: [0, -6, 0] }
                : activeMood === 'celebrate'
                  ? { rotate: [15, -25, 15] }
                  : { rotate: [0, -8, 0] }
            }
            transition={{ duration: 1.4, repeat: Infinity, ease: 'easeInOut' }}
            style={{ transformOrigin: '158px 116px' }}
          >
            <path
              d={activeMood === 'thinking' ? 'M156 116 Q178 128 160 144' : 'M156 116 Q180 104 178 84'}
              fill="none"
              stroke="#db2777"
              strokeWidth="10"
              strokeLinecap="round"
            />
            <circle
              cx={activeMood === 'thinking' ? 158 : 178}
              cy={activeMood === 'thinking' ? 145 : 81}
              r="11"
              fill="#ffffff"
              stroke="#cbd5e1"
              strokeWidth="3"
            />
          </motion.g>

          {/* Main 3D Brain Body */}
          <path
            d="M42 110 C32 84, 48 52, 76 48 C84 36, 116 36, 124 48 C152 52, 168 84, 158 110 C166 132, 148 156, 122 156 C112 162, 88 162, 78 156 C52 156, 34 132, 42 110 Z"
            fill="url(#brainMainGrad)"
            stroke="#9d174d"
            strokeWidth="4.5"
          />

          {/* 3D Brain Folds & Highlights */}
          <path
            d="M52 94 C48 76, 60 62, 76 62"
            fill="none"
            stroke="#fbcfe8"
            strokeWidth="5"
            strokeLinecap="round"
            opacity="0.85"
          />
          <path
            d="M98 44 C100 56, 98 66, 100 74"
            fill="none"
            stroke="#be185d"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.45"
          />
          <path
            d="M54 78 Q72 86 78 72"
            fill="none"
            stroke="#be185d"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.42"
          />
          <path
            d="M146 78 Q128 86 122 72"
            fill="none"
            stroke="#be185d"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.42"
          />
          <path
            d="M46 118 Q62 126 68 114"
            fill="none"
            stroke="#be185d"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.38"
          />
          <path
            d="M154 118 Q138 126 132 114"
            fill="none"
            stroke="#be185d"
            strokeWidth="4"
            strokeLinecap="round"
            opacity="0.38"
          />

          {/* Glossy Clay Specular Highlight */}
          <ellipse
            cx="74"
            cy="58"
            rx="16"
            ry="7"
            transform="rotate(-18 74 58)"
            fill="url(#brainLobeGrad)"
            opacity="0.7"
          />
          <ellipse cx="66" cy="54" rx="7" ry="3" transform="rotate(-18 66 54)" fill="#ffffff" opacity="0.75" />

          {/* Smart Graduation / Genius Cap */}
          <g transform="translate(100, 38) rotate(-8)">
            <polygon points="0,-20 34,-8 0,4 -34,-8" fill="url(#capGrad)" stroke="#1e3a8a" strokeWidth="3" strokeLinejoin="round" />
            <path d="M-16,-2 L-16,10 Q0,16 16,10 L16,-2" fill="#1d4ed8" stroke="#1e3a8a" strokeWidth="2.5" />
            <circle cx="0" cy="-8" r="4" fill="url(#goldGrad)" />
            <path d="M0,-8 Q24,-4 28,12" fill="none" stroke="#f59e0b" strokeWidth="3" strokeLinecap="round" />
            <circle cx="28" cy="14" r="4" fill="#fbbf24" />
          </g>

          {/* Expressive Cartoon Face */}
          {/* Cheeks */}
          <ellipse cx="64" cy="120" rx="8" ry="5" fill="#fb7185" opacity="0.55" />
          <ellipse cx="136" cy="120" rx="8" ry="5" fill="#fb7185" opacity="0.55" />

          {/* Eyes */}
          {activeMood === 'celebrate' ? (
            <>
              <path d="M68 104 Q78 92 88 104" fill="none" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
              <path d="M112 104 Q122 92 132 104" fill="none" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
            </>
          ) : activeMood === 'wink' ? (
            <>
              <ellipse cx="78" cy="102" rx="10" ry="12" fill="#ffffff" stroke="#1e293b" strokeWidth="3" />
              <circle cx="80" cy="103" r="6" fill="#0f172a" />
              <circle cx="82" cy="99" r="2.3" fill="#ffffff" />
              <path d="M112 104 Q122 95 132 104" fill="none" stroke="#1e293b" strokeWidth="5" strokeLinecap="round" />
            </>
          ) : (
            <>
              {/* Left Eye */}
              <ellipse cx="78" cy="102" rx="11" ry="13" fill="#ffffff" stroke="#1e293b" strokeWidth="3" />
              <circle cx={activeMood === 'thinking' ? 81 : 79} cy={activeMood === 'thinking' ? 98 : 103} r="6.5" fill="#0f172a" />
              <circle cx={activeMood === 'thinking' ? 83 : 81} cy={activeMood === 'thinking' ? 95 : 100} r="2.5" fill="#ffffff" />

              {/* Right Eye */}
              <ellipse cx="122" cy="102" rx="11" ry="13" fill="#ffffff" stroke="#1e293b" strokeWidth="3" />
              <circle cx={activeMood === 'thinking' ? 125 : 121} cy={activeMood === 'thinking' ? 98 : 103} r="6.5" fill="#0f172a" />
              <circle cx={activeMood === 'thinking' ? 127 : 123} cy={activeMood === 'thinking' ? 95 : 100} r="2.5" fill="#ffffff" />
            </>
          )}

          {/* Eyebrows */}
          {activeMood === 'thinking' && (
            <>
              <path d="M68 84 Q78 78 88 84" fill="none" stroke="#831843" strokeWidth="4" strokeLinecap="round" />
              <path d="M112 87 Q122 86 132 82" fill="none" stroke="#831843" strokeWidth="4" strokeLinecap="round" />
            </>
          )}
          {activeMood === 'oops' && (
            <>
              <path d="M68 82 L88 88" fill="none" stroke="#831843" strokeWidth="4" strokeLinecap="round" />
              <path d="M132 82 L112 88" fill="none" stroke="#831843" strokeWidth="4" strokeLinecap="round" />
            </>
          )}

          {/* Mouth */}
          {activeMood === 'celebrate' ? (
            <path d="M84 124 Q100 144 116 124 Z" fill="#991b1b" stroke="#1e293b" strokeWidth="3" strokeLinejoin="round" />
          ) : activeMood === 'oops' ? (
            <ellipse cx="100" cy="130" rx="8" ry="10" fill="#991b1b" stroke="#1e293b" strokeWidth="3" />
          ) : activeMood === 'thinking' ? (
            <path d="M90 128 Q100 124 110 129" fill="none" stroke="#1e293b" strokeWidth="4" strokeLinecap="round" />
          ) : (
            <path d="M86 124 Q100 138 114 124" fill="none" stroke="#1e293b" strokeWidth="4.5" strokeLinecap="round" />
          )}

          {/* Floating Lightbulb when thinking or poked */}
          {(activeMood === 'thinking' || pokeCount > 0) && (
            <g transform="translate(154, 24)">
              <circle cx="14" cy="14" r="14" fill="#fef08a" stroke="#f59e0b" strokeWidth="3" />
              <rect x="9" y="25" width="10" height="6" rx="2" fill="#94a3b8" stroke="#475569" strokeWidth="2" />
              <path d="M14 8 L14 18 M9 13 L19 13" stroke="#d97706" strokeWidth="2.5" strokeLinecap="round" />
            </g>
          )}
        </svg>
      </motion.button>
    </div>
  );
};
