'use client';

import React from 'react';
import type { Player, Card } from '@/types/game';
import CardFace from './CardFace';
import CardBack from './CardBack';

interface PlayerHandProps {
  player: Player;
  isCurrentPlayer: boolean;
  isHumanControlled: boolean;
  onPlayFromHand: (cardId: string) => void;
  isAnimating: boolean;
  topPileCard: Card | null;
  penaltyOnSameNumber: boolean;
  showPenaltyHighlight?: boolean;
  flippingCardId?: string;
}

/**
 * Shows a player's penalty hand. Human hands are face-up (interactive),
 * CPU hands are shown as face-down card backs with count.
 */
export default function PlayerHand({
  player,
  isCurrentPlayer,
  isHumanControlled,
  onPlayFromHand,
  isAnimating,
  topPileCard,
  penaltyOnSameNumber,
  showPenaltyHighlight = false,
  flippingCardId,
}: PlayerHandProps) {
  const hasCards = player.hand.length > 0;

  function isSafeToPlay(card: Card): boolean {
    if (!topPileCard) return true;
    if (card.suit === topPileCard.suit) return false;
    if (penaltyOnSameNumber && card.value === topPileCard.value) return false;
    return true;
  }

  return (
    <div
      className={[
 'rounded-xl p-3 transition-all duration-300',
        isCurrentPlayer
          ? 'bg-[#ffd277] border-2 border-[#4a3524]  shadow-lg'
          : 'bg-[#fffaf0] border-2 border-[#4a3524]',
        showPenaltyHighlight ? 'animate-penalty-shake' : '',
      ].join(' ')}
    >
      {/* Player header */}
      <div className="flex items-center justify-between mb-2">
        <div className="flex items-center gap-2">
          {isCurrentPlayer && (
            <span className="w-2 h-2 rounded-full bg-[#d8a01a] animate-pulse" />
          )}
          <span
            className={`font-semibold text-sm ${
              isCurrentPlayer ? 'text-[#5c4733]' : 'text-[#4a3524]'
            }`}
          >
            {player.name}
          </span>
          {player.type === 'cpu' && (
            <span className="text-xs text-[#5c4733] bg-[#fffaf0] px-1.5 py-0.5 rounded">
              CPU
            </span>
          )}
        </div>
        <div className="flex items-center gap-2 text-xs text-[#5c4733]">
          <span>今回 {player.hand.length}枚</span>
          <span className="text-[#5c4733]">|</span>
          <span>累計 {player.totalPenaltyCount}枚</span>
        </div>
      </div>

      {/* Hand cards */}
      {!hasCards ? (
        <div className="text-[#5c4733] text-xs italic py-1">ペナルティなし</div>
      ) : isHumanControlled ? (
        /* Human player – show cards face-up */
        <div className="flex flex-wrap gap-1.5">
          {player.hand.map((card) => {
            const safe = isSafeToPlay(card);
            const canPlay = isCurrentPlayer && !isAnimating;
            return (
              <div
                key={card.id}
                className={[
 'relative',
                  flippingCardId === card.id ? 'animate-card-lift' : '',
                ].join(' ')}
              >
                <CardFace
                  card={card}
                  size="sm"
                  onClick={canPlay ? () => onPlayFromHand(card.id) : undefined}
                  disabled={!canPlay}
                  highlighted={canPlay && safe}
                />
                {canPlay && !safe && (
                  <span
                    className="absolute -top-1 -right-1 w-3.5 h-3.5 bg-[#c22f2a] rounded-full
                               border border-[#4a3524]
                               flex items-center justify-center text-white text-[8px] font-bold"
                    title="Playing this card will cause a penalty"
                  >
                    !
                  </span>
                )}
              </div>
            );
          })}
        </div>
      ) : (
        /* CPU player – show face-down with count */
        <div className="flex items-center gap-1.5">
          <div className="flex -space-x-3">
            {Array.from({ length: Math.min(player.hand.length, 5) }).map(
              (_, i) => (
                <CardBack key={i} size="sm" className="relative" />
              ),
            )}
          </div>
          {player.hand.length > 5 && (
            <span className="text-[#5c4733] text-sm font-bold">
              +{player.hand.length - 5}
            </span>
          )}
          <span className="ml-1 text-[#5c4733] text-xs">
            （{player.hand.length}枚）
          </span>
        </div>
      )}
    </div>
  );
}
