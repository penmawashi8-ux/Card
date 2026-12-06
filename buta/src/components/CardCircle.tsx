'use client';

import type { Card } from '@/types/game';
import { Icon } from '@/components/Icon';

interface CardCircleProps {
  circleCards: (Card | null)[];
  onCardClick: (index: number) => void;
  disabled: boolean;
}

export function CardCircle({ circleCards, onCardClick, disabled }: CardCircleProps) {
  const remaining = circleCards.filter((c) => c !== null).length;

  // Ellipse parameters – sized to fit inside a 320×280 container
  const cx = 160; // centre x
  const cy = 140; // centre y
  const rx = 145; // horizontal radius
  const ry = 115; // vertical radius

  // Card half-dimensions (sm size: 40×56)
  const halfW = 20;
  const halfH = 28;

  return (
    <div className="relative" style={{ width: 320, height: 280 }}>
      {circleCards.map((card, i) => {
        const angle = (i / 52) * 2 * Math.PI - Math.PI / 2;
        const x = cx + rx * Math.cos(angle) - halfW;
        const y = cy + ry * Math.sin(angle) - halfH;
        // Rotate each card so it "faces" outward from center
        const rotation = (i / 52) * 360;

        if (card === null) {
          // Empty slot – faded dashed outline
          return (
            <div
              key={i}
              className="absolute rounded border-2 border-dashed border-[#4a3524]"
              style={{
                width: 40,
                height: 56,
                left: x,
                top: y,
                transform: `rotate(${rotation}deg)`,
                transformOrigin: 'center',
              }}
            />
          );
        }

        return (
          <div
            key={i}
            role="button"
            tabIndex={disabled ? -1 : 0}
            aria-label={`場札 ${i + 1}枚目`}
            className={[
 'absolute rounded-md border-2 transition-all duration-150',
 'bg-[#cf4b3c] border-2 border-[#4a3524]',
              disabled
                ? 'opacity-60 cursor-not-allowed'
                : 'cursor-pointer hover:brightness-125 hover:z-10 hover:scale-110 active:scale-95',
            ].join(' ')}
            style={{
              width: 40,
              height: 56,
              left: x,
              top: y,
              transform: `rotate(${rotation}deg)`,
              transformOrigin: 'center',
              boxShadow: '1px 1px 0 #4a3524',
              backgroundImage:
 'repeating-linear-gradient(45deg, #cf4b3c 0px, #cf4b3c 8px, #b43a2d 8px, #b43a2d 16px)',
            }}
            onClick={() => !disabled && onCardClick(i)}
            onKeyDown={(e) => {
              if (!disabled && (e.key === 'Enter' || e.key === ' ')) onCardClick(i);
            }}
          >
            <div className="w-full h-full flex items-center justify-center">
              <Icon name="pig" size={13} className="text-[#5c4733] opacity-70" />
            </div>
          </div>
        );
      })}

      {/* Centre info */}
      <div
        className="absolute flex flex-col items-center justify-center pointer-events-none"
        style={{ left: cx - 36, top: cy - 36, width: 72, height: 72 }}
      >
        <Icon name="pig" size={30} className="text-[#4a3524]" />
        <div className="text-xs font-bold text-[#5c4733] mt-1">{remaining}枚</div>
      </div>
    </div>
  );
}
