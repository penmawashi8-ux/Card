import type { GameState, Card, Suit } from '@/types/game';
import {
  getCircleCardIndices,
  canPlayFromHand,
  getTopCard,
  checkPenalty,
} from '@/lib/gameLogic';

export type CpuDecision =
  | { source: 'circle'; circleIndex: number; handCardId?: undefined }
  | { source: 'hand'; handCardId: string; circleIndex?: undefined };

// ─── Public entry point ───────────────────────────────────────────────────────

export function getCpuDecision(state: GameState): CpuDecision {
  const player = state.players[state.currentPlayerIndex];
  const difficulty = player.cpuDifficulty ?? 'normal';

  switch (difficulty) {
    case 'easy':
      return easyDecision(state);
    case 'normal':
      return normalDecision(state);
    case 'hard':
      return hardDecision(state);
  }
}

// ─── Easy AI ─────────────────────────────────────────────────────────────────
// 30 % chance to play from hand (random card), 70 % flip random circle card.

function easyDecision(state: GameState): CpuDecision {
  const hasHand = canPlayFromHand(state);
  const circleIndices = getCircleCardIndices(state);

  if (hasHand && Math.random() < 0.3) {
    const player = state.players[state.currentPlayerIndex];
    const randomCard = player.hand[Math.floor(Math.random() * player.hand.length)];
    return { source: 'hand', handCardId: randomCard.id };
  }

  if (circleIndices.length === 0) {
    // Forced to play from hand
    const player = state.players[state.currentPlayerIndex];
    const randomCard = player.hand[Math.floor(Math.random() * player.hand.length)];
    return { source: 'hand', handCardId: randomCard.id };
  }

  const randomCircleIdx =
    circleIndices[Math.floor(Math.random() * circleIndices.length)];
  return { source: 'circle', circleIndex: randomCircleIdx };
}

// ─── Normal AI ────────────────────────────────────────────────────────────────
// If the player has any safe hand card (different suit from top pile card),
// play the first one found; otherwise flip a random circle card.

function normalDecision(state: GameState): CpuDecision {
  const player = state.players[state.currentPlayerIndex];
  const topCard = getTopCard(state);
  const circleIndices = getCircleCardIndices(state);

  if (canPlayFromHand(state) && topCard) {
    const safeHandCard = player.hand.find(
      (c) => !checkPenalty(c, topCard, state.settings),
    );
    if (safeHandCard) {
      return { source: 'hand', handCardId: safeHandCard.id };
    }
  }

  if (circleIndices.length > 0) {
    const idx = circleIndices[Math.floor(Math.random() * circleIndices.length)];
    return { source: 'circle', circleIndex: idx };
  }

  // No circle cards – must play from hand (even if it's risky)
  const fallback = player.hand[0];
  return { source: 'hand', handCardId: fallback.id };
}

// ─── Hard AI ─────────────────────────────────────────────────────────────────
// 1. 手札の枚数がだれよりも少ないか同じなら、輪からめくってラウンドの終わりを早める。
// 2. そうでなければ、いま出して安全な手札を出す。どのマークから出すかは、
//    次の人の手札が空なら（次の人は必ずめくるので）輪にいちばん多く残っているマーク、
//    手札があるなら自分の手札にいちばん多いマーク。
// 3. 安全な手札がなければめくる。
// どの手がどれだけ勝つかは SKULL リポジトリの hub/analysis/pig-tail で数えている。
// 見ているのは、表向きになった札だけ（輪の中身や並びは見ていない）。

function hardDecision(state: GameState): CpuDecision {
  const n = state.players.length;
  const player = state.players[state.currentPlayerIndex];
  const topCard = getTopCard(state);
  const circleIndices = getCircleCardIndices(state);

  const others = state.players.filter((_, i) => i !== state.currentPlayerIndex);
  const isLowest = others.every((p) => player.hand.length <= p.hand.length);

  if (!isLowest || circleIndices.length === 0) {
    const safeCards = player.hand.filter(
      (c) => !checkPenalty(c, topCard, state.settings),
    );
    if (safeCards.length > 0) {
      const next = state.players[(state.currentPlayerIndex + 1) % n];
      const score =
        next.hand.length === 0 ? countLeftInCircle(state) : countSuits(player.hand);
      const top = Math.max(...safeCards.map((c) => score[c.suit]));
      const best = safeCards.filter((c) => score[c.suit] === top);
      return { source: 'hand', handCardId: best[Math.floor(Math.random() * best.length)].id };
    }
  }

  if (circleIndices.length > 0) {
    const idx = circleIndices[Math.floor(Math.random() * circleIndices.length)];
    return { source: 'circle', circleIndex: idx };
  }

  if (player.hand.length > 0) {
    return { source: 'hand', handCardId: player.hand[0].id };
  }

  // Should never reach here in a valid game state
  throw new Error('CPU hard: no valid move found.');
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function countSuits(cards: Card[]): Record<Suit, number> {
  const count: Record<Suit, number> = { hearts: 0, diamonds: 0, clubs: 0, spades: 0 };
  for (const c of cards) count[c.suit]++;
  return count;
}

/** 輪に残っているマークごとの枚数。表に出た札（中央の山と全員の手札）を13枚から引いて求める。 */
function countLeftInCircle(state: GameState): Record<Suit, number> {
  const seen = countSuits([...state.centralPile, ...state.players.flatMap((p) => p.hand)]);
  return {
    hearts: 13 - seen.hearts,
    diamonds: 13 - seen.diamonds,
    clubs: 13 - seen.clubs,
    spades: 13 - seen.spades,
  };
}
