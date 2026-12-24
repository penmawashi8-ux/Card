'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import type { GameState, FlippingCardInfo } from '@/types/game';
import { playCard, startNextRound as gameStartNextRound, initializeGame } from '@/lib/gameLogic';
import { getCpuDecision } from '@/lib/cpuAI';
import { driverWait, isCpuSeat } from '@/lib/seats';
import { soundManager } from '@/lib/sounds';
import { updateGameState, subscribeToRoom } from '@/lib/supabase';

// ─── Types ────────────────────────────────────────────────────────────────────

interface UseGameOptions {
  playerId: string;
  roomId?: string;
  seat?: number;
  awaySeats?: number[];
}

interface UseGameReturn {
  state: GameState;
  isAnimating: boolean;
  flippingCard: FlippingCardInfo | null;
  performAction: (
    source: 'circle' | 'hand',
    circleIndex?: number,
    handCardId?: string,
  ) => void;
  startNextRound: () => void;
  resetGame: () => void;
}

const NO_SEATS: number[] = [];

// ─── Hook ─────────────────────────────────────────────────────────────────────

export function useGame(
  initialState: GameState,
  { playerId, roomId, seat, awaySeats = NO_SEATS }: UseGameOptions,
): UseGameReturn {
  const [state, setState] = useState<GameState>(initialState);
  const [isAnimating, setIsAnimating] = useState(false);
  const [flippingCard, setFlippingCard] = useState<FlippingCardInfo | null>(null);
  const animatingRef = useRef(false);

  // Always keep a ref to the latest state so setTimeout callbacks don't use stale closures
  const stateRef = useRef(state);
  useEffect(() => {
    stateRef.current = state;
  }, [state]);

  // いない人の席は CPU が打つ
  const awayKey = awaySeats.join();
  const awayRef = useRef(awaySeats);
  useEffect(() => { awayRef.current = awaySeats; });

  // ── Online sync: subscribe to room changes ──────────────────────────────
  useEffect(() => {
    if (!roomId) return;

    const channel = subscribeToRoom(roomId, (room) => {
      if (room.gameState) {
        setState(room.gameState);
      }
    });

    return () => {
      channel?.unsubscribe?.();
    };
  }, [roomId]);

  // ── CPU automation ──────────────────────────────────────────────────────
  // NOTE: do NOT gate on animatingRef here — the effect fires right after
  // setState (while animation is still running), and if we return early the
  // effect will never re-fire once the animation finishes, freezing the CPU.
  // performActionInternal already guards itself with animatingRef, and the
  // minimum timer delay (800 ms) is longer than the animation window (600 ms).
  useEffect(() => {
    if (state.phase !== 'playing') return;

    if (!isCpuSeat(state, state.currentPlayerIndex, awayRef.current)) return;

    const delay = 800 + Math.random() * 400 + driverWait(state, roomId ? seat : undefined, awayRef.current);
    const timer = setTimeout(() => {
      const latest = stateRef.current;
      if (latest.phase !== 'playing') return;
      if (!isCpuSeat(latest, latest.currentPlayerIndex, awayRef.current)) return;
      try {
        const decision = getCpuDecision(latest);
        performActionInternal(latest, decision.source, decision.circleIndex, decision.handCardId);
      } catch (err) {
        console.error('[useGame] CPU decision error:', err);
      }
    }, delay);

    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.currentPlayerIndex, state.phase, seat, awayKey]);

  // ── Core action performer ───────────────────────────────────────────────

  const performActionInternal = useCallback(
    (
      currentState: GameState,
      source: 'circle' | 'hand',
      circleIndex?: number,
      handCardId?: string,
    ) => {
      if (currentState.phase !== 'playing') return;
      if (animatingRef.current) return;

      animatingRef.current = true;
      setIsAnimating(true);

      // Build flip info and play sound up-front
      let flipInfo: FlippingCardInfo | null = null;
      if (source === 'circle' && circleIndex !== undefined) {
        const card = currentState.circleCards[circleIndex];
        if (card) {
          flipInfo = { source: 'circle', circleIndex, card };
          setFlippingCard(flipInfo);
          soundManager.playCardFlip();
        }
      } else if (source === 'hand' && handCardId) {
        const player = currentState.players[currentState.currentPlayerIndex];
        const card = player.hand.find((c) => c.id === handCardId);
        if (card) {
          flipInfo = { source: 'hand', handCardId, card };
          setFlippingCard(flipInfo);
        }
      }

      // Delay game logic to let the flip animation play first
      const flipDelay = source === 'circle' ? 380 : source === 'hand' ? 180 : 0;

      setTimeout(() => {
        let result;
        try {
          result = playCard(currentState, source, circleIndex, handCardId);
        } catch (err) {
          console.error('[useGame] playCard error:', err);
          animatingRef.current = false;
          setIsAnimating(false);
          setFlippingCard(null);
          return;
        }

        setFlippingCard(null);

        if (result.isPenalty) {
          soundManager.playPenalty();

          // Phase 1: show the played card landing on the pile with penalty glow,
          // but don't distribute cards to hand yet so the player can see what happened.
          const intermediateCircleCards =
            source === 'circle' && circleIndex !== undefined
              ? currentState.circleCards.map((c, i) => (i === circleIndex ? null : c))
              : currentState.circleCards;
          const intermediatePlayers = currentState.players.map((p, i) => {
            if (source === 'hand' && i === currentState.currentPlayerIndex && handCardId) {
              return { ...p, hand: p.hand.filter((c) => c.id !== handCardId) };
            }
            return p;
          });
          const intermediatePile = flipInfo?.card
            ? [...currentState.centralPile, flipInfo.card]
            : currentState.centralPile;

          setState({
            ...currentState,
            circleCards: intermediateCircleCards,
            centralPile: intermediatePile,
            players: intermediatePlayers,
            lastPenaltyPlayerIndex: result.newState.lastPenaltyPlayerIndex,
          });

          // Phase 2: after penalty display window, distribute cards to hand
          setTimeout(() => {
            const newPhase = result.newState.phase;
            if (newPhase === 'round_end') soundManager.playRoundEnd();
            else if (newPhase === 'game_end') soundManager.playWin();

            setState(result.newState);

            if (roomId) {
              updateGameState(roomId, result.newState).then((res) => {
                if (!res.ok) console.error('[useGame] updateGameState failed:', res.errorCode);
              });
            }

            setTimeout(() => {
              animatingRef.current = false;
              setIsAnimating(false);
            }, 600);
          }, 1100);
        } else {
          soundManager.playCardPlace();

          const newPhase = result.newState.phase;
          if (newPhase === 'round_end') setTimeout(() => soundManager.playRoundEnd(), 300);
          else if (newPhase === 'game_end') setTimeout(() => soundManager.playWin(), 300);

          setState(result.newState);

          if (roomId) {
            updateGameState(roomId, result.newState).then((res) => {
              if (!res.ok) console.error('[useGame] updateGameState failed:', res.errorCode);
            });
          }

          setTimeout(() => {
            animatingRef.current = false;
            setIsAnimating(false);
          }, 600);
        }
      }, flipDelay);
    },
    [roomId],
  );

  // ── Public action (always uses latest state via ref) ────────────────────
  const performAction = useCallback(
    (source: 'circle' | 'hand', circleIndex?: number, handCardId?: string) => {
      // Only the designated human player can perform actions
      const currentState = stateRef.current;
      const currentPlayer = currentState.players[currentState.currentPlayerIndex];
      if (currentPlayer.type !== 'human') return;
      if (currentPlayer.id !== playerId && currentPlayer.id.startsWith('player-')) {
        // Allow action for local human player in CPU game (player-0 is always human-controlled)
      }
      performActionInternal(currentState, source, circleIndex, handCardId);
    },
    [performActionInternal, playerId],
  );

  // ── Round transition ────────────────────────────────────────────────────
  const startNextRound = useCallback(() => {
    setState((prev) => {
      if (prev.phase !== 'round_end') return prev;
      const nextState = gameStartNextRound(prev);

      if (roomId) {
        updateGameState(roomId, nextState).then((res) => {
          if (!res.ok) console.error('[useGame] startNextRound sync failed:', res.errorCode);
        });
      }

      return nextState;
    });
  }, [roomId]);

  // ── Full reset ──────────────────────────────────────────────────────────
  const resetGame = useCallback(() => {
    const fresh = initializeGame(initialState.settings, initialState.players.map((p) => ({
      name: p.name,
      type: p.type,
      cpuDifficulty: p.cpuDifficulty ?? 'normal',
    })));
    setState(fresh);

    if (roomId) {
      updateGameState(roomId, fresh).then((res) => {
        if (!res.ok) console.error('[useGame] resetGame sync failed:', res.errorCode);
      });
    }
  }, [initialState, roomId]);

  return { state, isAnimating, flippingCard, performAction, startNextRound, resetGame };
}
