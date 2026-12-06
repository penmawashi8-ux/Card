'use client';

interface DrawPileProps {
  drawCount: number;
  discardCount: number;
  isDrawing: boolean;
}

const CARD_BG =
 'repeating-linear-gradient(45deg, #cf4b3c 0px, #cf4b3c 8px, #b43a2d 8px, #b43a2d 16px)';

export default function DrawPile({ drawCount, discardCount, isDrawing }: DrawPileProps) {
  return (
    <div className="flex flex-col items-center gap-2">
      {/* Draw pile */}
      <div className="flex flex-col items-center gap-1">
        <div
          className={`relative w-12 h-16 rounded-lg border-2 flex items-center justify-center
            ${isDrawing ? 'border-[#d8a01a] animate-pulse shadow-lg ' : 'border-[#4a3524]'}`}
          style={{ backgroundImage: CARD_BG }}
        >
          {drawCount > 0 && (
            <div
              className="absolute -bottom-0.5 -right-0.5 w-12 h-16 rounded-lg border-2 border-[#4a3524] -z-10"
              style={{ backgroundImage: CARD_BG }}
            />
          )}
          <span className="text-[#4a3524] font-bold text-xs z-10">
            {drawCount > 0 ? drawCount : '空'}
          </span>
        </div>
        <span className="text-[#5c4733] text-[10px]">山札</span>
      </div>

      {/* Discard pile */}
      <div className="flex flex-col items-center gap-1">
        <div className="w-12 h-16 rounded-lg border-2 border-[#4a3524] bg-[#fffaf0] flex items-center justify-center">
          <span className="text-[#5c4733] font-bold text-xs">{discardCount}</span>
        </div>
        <span className="text-[#5c4733] text-[10px]">捨て札</span>
      </div>
    </div>
  );
}
