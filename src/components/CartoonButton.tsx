import React from 'react';
import { sound } from '../utils/sound';

interface CartoonButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'emerald' | 'amber' | 'cobalt' | 'coral' | 'violet' | 'white';
  size?: 'sm' | 'md' | 'lg' | 'xl';
  fullWidth?: boolean;
  silent?: boolean;
}

const VARIANT_CLASSES: Record<NonNullable<CartoonButtonProps['variant']>, string> = {
  emerald:
    'bg-gradient-to-b from-emerald-400 to-emerald-500 text-white border-emerald-600 shadow-[0_6px_0_#047857,0_10px_20px_rgba(5,150,105,0.28)] active:shadow-[0_2px_0_#047857]',
  amber:
    'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-900 border-amber-600 shadow-[0_6px_0_#b45309,0_10px_20px_rgba(217,119,6,0.26)] active:shadow-[0_2px_0_#b45309]',
  cobalt:
    'bg-gradient-to-b from-blue-400 to-blue-600 text-white border-blue-700 shadow-[0_6px_0_#1e40af,0_10px_20px_rgba(37,99,235,0.28)] active:shadow-[0_2px_0_#1e40af]',
  coral:
    'bg-gradient-to-b from-rose-400 to-rose-500 text-white border-rose-600 shadow-[0_6px_0_#be123c,0_10px_20px_rgba(225,29,72,0.28)] active:shadow-[0_2px_0_#be123c]',
  violet:
    'bg-gradient-to-b from-violet-400 to-violet-600 text-white border-violet-700 shadow-[0_6px_0_#5b21b6,0_10px_20px_rgba(124,58,237,0.28)] active:shadow-[0_2px_0_#5b21b6]',
  white:
    'bg-gradient-to-b from-white to-slate-100 text-slate-800 border-slate-300 shadow-[0_5px_0_#cbd5e1,0_8px_16px_rgba(15,23,42,0.08)] active:shadow-[0_2px_0_#cbd5e1]',
};

const SIZE_CLASSES: Record<NonNullable<CartoonButtonProps['size']>, string> = {
  sm: 'min-h-[44px] px-3.5 py-2 text-sm rounded-2xl border-2',
  md: 'min-h-[48px] px-5 py-2.5 text-base rounded-2xl border-2',
  lg: 'min-h-[54px] px-7 py-3 text-lg rounded-3xl border-[3px]',
  xl: 'min-h-[62px] px-8 py-3.5 text-xl rounded-3xl border-[3px]',
};

export const CartoonButton: React.FC<CartoonButtonProps> = ({
  variant = 'cobalt',
  size = 'md',
  fullWidth = false,
  silent = false,
  className = '',
  children,
  onClick,
  disabled,
  ...rest
}) => {
  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (!disabled && !silent) {
      sound.playTap();
    }
    onClick?.(e);
  };

  return (
    <button
      type="button"
      disabled={disabled}
      onClick={handleClick}
      className={`
        relative inline-flex items-center justify-center gap-2 font-display font-bold tracking-wide
        whitespace-nowrap shrink-0 select-none cursor-pointer
        transition-all duration-100 ease-out
        active:translate-y-[4px]
        focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-amber-300
        disabled:opacity-50 disabled:pointer-events-none
        ${VARIANT_CLASSES[variant]}
        ${SIZE_CLASSES[size]}
        ${fullWidth ? 'w-full' : ''}
        ${className}
      `}
      {...rest}
    >
      {/* Subtle 3D glossy top rim */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-3 top-1 h-1.5 rounded-full bg-white/35"
      />
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
    </button>
  );
};
