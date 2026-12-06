'use client';

import type { Trick, Player } from '@/types/game';
import { SUIT_SYMBOLS, SUIT_NAMES_JP } from '@/types/game';
import { CardComponent } from './CardComponent';

interface TrickAreaProps {
  trick: Trick;
  players: Player[];
  phase: string;
}

const PLAYER_COLORS = [
 'bg-[#2f86b8]',
 'bg-[#2e9e62]',
 'bg-[#7b4fc0]',
 'bg-[#c93b63]',
];

export default function TrickArea({ trick, players, phase }: TrickAreaProps) {
  const effectiveSuit = trick.declaredSuit ?? trick.leadSuit;
  const isResult = phase === 'trick_result';

  return (
    <div className="flex flex-col items-center gap-2">
      {/* Lead suit indicator */}
      {effectiveSuit && (
        <div className="flex items-center gap-1.5 glass px-3 py-1 rounded-full whitespace-nowrap">
          <span className="text-[#5c4733] text-xs">リードスート</span>
          <span
            className={`font-bold text-base ${
              effectiveSuit === 'hearts' || effectiveSuit === 'diamonds'
                ? 'text-[#5c4733]'
                : 'text-[#4a3524]'
            }`}
          >
            {SUIT_SYMBOLS[effectiveSuit]}
          </span>
          <span className="text-[#4a3524] text-xs">{SUIT_NAMES_JP[effectiveSuit]}</span>
        </div>
      )}

      {/* Trick cards */}
      <div className="flex gap-3 items-end justify-center">
        {trick.cards.length === 0 ? (
          <div className="text-[#5c4733] text-sm py-4">カードなし</div>
        ) : (
          trick.cards.map((trickCard) => {
            const playerIdx = players.findIndex((p) => p.id === trickCard.playerId);
            const player = players[playerIdx];
            const isWinner = isResult && trickCard.playerId === trick.winnerId;
            const color = PLAYER_COLORS[playerIdx % PLAYER_COLORS.length];
            return (
              <div key={trickCard.card.id} className="flex flex-col items-center gap-1">
                <span
                  className={`text-xs px-2 py-0.5 rounded-full text-[#4a3524] font-semibold whitespace-nowrap ${color}`}
                >
                  {player?.name ?? '?'}
                </span>
                <CardComponent
                  card={trickCard.card}
                  size="sm"
                  className={isWinner ? 'ring-2 ring-[#d8a01a] scale-105' : ''}
                />
                {isWinner && (
                  <span className="text-[#5c4733] text-xs font-bold">勝ち!</span>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Winner announcement */}
      {isResult && trick.winnerId && (
        <div className="glass px-3 py-1.5 rounded-lg text-center animate-bounce-in">
          <span className="text-[#5c4733] font-bold text-sm">
            {players.find((p) => p.id === trick.winnerId)?.name} のトリック勝ち！
          </span>
        </div>
      )}
    </div>
  );
}
