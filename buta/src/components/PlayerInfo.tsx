'use client';

import type { Player } from '@/types/game';
import { Icon } from '@/components/Icon';

interface PlayerInfoProps {
  player: Player;
  isCurrentTurn: boolean;
  position?: 'top' | 'left' | 'right' | 'bottom';
}

export function PlayerInfo({ player, isCurrentTurn }: PlayerInfoProps) {
  return (
    <div
      className={[
 'rounded-lg p-2 text-center transition-all duration-300 min-w-[80px]',
        isCurrentTurn
          ? 'bg-[#ffd277] border-2 border-[#4a3524] scale-105'
          : 'bg-[#fdeec9]',
      ].join(' ')}
    >
      {/* Name row */}
      <div className="flex items-center justify-center gap-1 mb-1">
        <Icon name={player.type === 'cpu' ? 'cpu' : 'user'} size={14} />
        <span className="text-xs font-bold text-[#4a3524] truncate max-w-[80px]">
          {player.name}
        </span>
      </div>

      {/* Hand count */}
      <div className="text-xs text-[#5c4733]">
        手札:{' '}
        <span
          className={`font-bold ${
            player.hand.length > 5 ? 'text-[#5c4733]' : 'text-[#4a3524]'
          }`}
        >
          {player.hand.length}枚
        </span>
      </div>

      {/* Total penalty */}
      <div className="text-xs text-[#5c4733]">合計: {player.totalPenaltyCount}枚</div>

      {/* Turn indicator */}
      {isCurrentTurn && (
        <div className="text-xs text-[#5c4733] font-bold mt-1 animate-pulse">
          ← 番
        </div>
      )}
    </div>
  );
}
