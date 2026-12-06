'use client';

import type { Card } from '@/types/game';

const SUIT_SYMBOLS: Record<string, string> = {
  hearts: '♥',
  diamonds: '♦',
  clubs: '♣',
  spades: '♠',
};

const SUIT_COLORS: Record<string, string> = {
  hearts: 'text-[#c22f2a]',
  diamonds: 'text-[#c22f2a]',
  clubs: 'text-[#4a3524]',
  spades: 'text-[#4a3524]',
};

function getValueLabel(value: number): string {
  if (value === 1) return 'A';
  if (value === 11) return 'J';
  if (value === 12) return 'Q';
  if (value === 13) return 'K';
  return String(value);
}

const SIZES = {
  xs: { w: 32, h: 44, text: 'text-[9px]', symbol: 'text-xs', jokerText: 'text-[7px]' },
  sm: { w: 44, h: 62, text: 'text-xs', symbol: 'text-sm', jokerText: 'text-[9px]' },
  md: { w: 60, h: 84, text: 'text-sm', symbol: 'text-xl', jokerText: 'text-xs' },
  lg: { w: 80, h: 112, text: 'text-base', symbol: 'text-3xl', jokerText: 'text-sm' },
};

interface CardComponentProps {
  card?: Card;         // undefined = card back (face-down)
  size?: 'xs' | 'sm' | 'md' | 'lg';
  onClick?: () => void;
  selected?: boolean;
  disabled?: boolean;
  className?: string;
  highlight?: boolean; // glow highlight for playable cards
}

export function CardComponent({
  card,
  size = 'md',
  onClick,
  selected = false,
  disabled = false,
  className = '',
  highlight = false,
}: CardComponentProps) {
  const s = SIZES[size];

  const baseClasses = [
 'relative rounded-lg border-2 inline-flex flex-col justify-between p-1 select-none transition-all duration-150',
    selected ? 'border-[#d8a01a] -translate-y-3 shadow-lg  ring-2 ring-[#d8a01a]' : '',
    highlight && !selected ? 'border-[#2f8c43] shadow-md ' : '',
    !selected && !highlight ? 'border-[#4a3524]' : '',
    disabled
      ? 'opacity-40 cursor-not-allowed'
      : onClick
      ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg active:scale-95'
      : 'cursor-default',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') onClick?.();
  };

  if (!card) {
    // Card back
    return (
      <div
        className={`${baseClasses} bg-[#cf4b3c] border-2 border-[#4a3524]`}
        style={{
          width: s.w,
          height: s.h,
          backgroundImage:
 'repeating-linear-gradient(45deg, #cf4b3c 0px, #cf4b3c 8px, #b43a2d 8px, #b43a2d 16px)',
          boxShadow: '2px 2px 0 #4a3524',
        }}
        onClick={disabled ? undefined : onClick}
        role={onClick && !disabled ? 'button' : undefined}
        tabIndex={onClick && !disabled ? 0 : undefined}
        onKeyDown={onClick && !disabled ? handleKey : undefined}
        aria-label="Card (face-down)"
      >
        <div className="absolute inset-1 rounded border border-[#fff3d6]/60 flex items-center justify-center">
          <span className="text-[#fff3d6] font-bold text-xs">P1</span>
        </div>
      </div>
    );
  }

  // Joker
  if (card.isJoker) {
    return (
      <div
        className={`${baseClasses} bg-[#fffaf0] border-2 border-[#4a3524]`}
        style={{
          width: s.w,
          height: s.h,
          boxShadow: '2px 2px 0 #4a3524',
        }}
        onClick={disabled ? undefined : onClick}
        role={onClick && !disabled ? 'button' : undefined}
        tabIndex={onClick && !disabled ? 0 : undefined}
        onKeyDown={onClick && !disabled ? handleKey : undefined}
        aria-label="Joker"
      >
        <div className={`${s.text} font-bold leading-none text-[#7b4fc0]`}>J</div>
        <div className="absolute inset-0 flex items-center justify-center flex-col gap-0.5">
          <span className="text-[#7b4fc0] font-black" style={{ fontSize: s.w * 0.32 }}>★</span>
        </div>
        <div className={`${s.jokerText} font-bold leading-none text-[#7b4fc0] self-end rotate-180`}>
          JOKER
        </div>
      </div>
    );
  }

  const color = card.suit ? SUIT_COLORS[card.suit] : 'text-[#4a3524]';
  const symbol = card.suit ? SUIT_SYMBOLS[card.suit] : '';
  const label = card.value ? getValueLabel(card.value) : '';

  return (
    <div
      className={`${baseClasses} bg-[#fffaf0] border-2 border-[#4a3524]`}
      style={{
        width: s.w,
        height: s.h,
        boxShadow: '2px 2px 0 #4a3524',
      }}
      onClick={disabled ? undefined : onClick}
      role={onClick && !disabled ? 'button' : undefined}
      tabIndex={onClick && !disabled ? 0 : undefined}
      onKeyDown={onClick && !disabled ? handleKey : undefined}
      aria-label={`${label} of ${card.suit}`}
    >
      {/* Top-left corner */}
      <div className={`${s.text} font-bold leading-none ${color}`}>
        <div>{label}</div>
        <div>{symbol}</div>
      </div>

      {/* Centre suit symbol */}
      <div
        className={`absolute inset-0 flex items-center justify-center ${color} ${s.symbol} font-bold pointer-events-none`}
      >
        {symbol}
      </div>

      {/* Bottom-right corner (rotated 180°) */}
      <div className={`${s.text} font-bold leading-none ${color} self-end rotate-180`}>
        <div>{label}</div>
        <div>{symbol}</div>
      </div>
    </div>
  );
}
