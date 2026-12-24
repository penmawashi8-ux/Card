'use client';

import { useEffect, useState, useCallback, useId } from 'react';
import { Icon } from '@/components/Icon';
import { useRouter } from 'next/navigation';
import type { GameState, GameSettings, PlayerSetupConfig } from '@/types/game';
import { initializeGame } from '@/lib/gameLogic';
import { useGame } from '@/hooks/useGame';
import GameBoard from '@/components/GameBoard';
import RoundEndScreen from '@/components/RoundEndScreen';
import GameEndScreen from '@/components/GameEndScreen';
import SoundToggle from '@/components/SoundToggle';
import RulesSheet from '@/components/RulesSheet';

// ─── Config shape stored in localStorage ─────────────────────────────────────

interface StoredConfig {
  settings: GameSettings;
  players: PlayerSetupConfig[];
}

const STORAGE_KEY = 'buta_game_config';

// ─── Page component ───────────────────────────────────────────────────────────

export default function GamePage() {
  const router = useRouter();
  const [initialState, setInitialState] = useState<GameState | null>(null);
  const [error, setError] = useState<string | null>(null);
  const playerId = useId();

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) {
        setError('ゲーム設定が見つかりません。ホームページから設定してください。');
        return;
      }
      const config: StoredConfig = JSON.parse(raw);
      const state = initializeGame(config.settings, config.players);
      setInitialState(state);
    } catch (err) {
      console.error('[GamePage] Failed to load config:', err);
      setError('ゲームの読み込みに失敗しました。もう一度お試しください。');
    }
  }, []);

  if (error) {
    return (
      <div className="min-h-screen felt-table flex items-center justify-center p-4">
        <div className="glass p-8 max-w-sm w-full text-center">
          <Icon name="warn" size={40} className="mx-auto mb-4" />
          <p className="text-[#4a3524] mb-6">{error}</p>
          <button
            onClick={() => router.push('/')}
            className="btn-primary w-full"
          >
            ホームへ戻る
          </button>
        </div>
      </div>
    );
  }

  if (!initialState) {
    return (
      <div className="min-h-screen felt-table flex items-center justify-center">
        <div className="text-[#5c4733] text-lg animate-pulse">読み込み中…</div>
      </div>
    );
  }

  return (
    <ActiveGame
      initialState={initialState}
      playerId={playerId}
      onReturnToMenu={() => router.push('/')}
    />
  );
}

// ─── Active game (owns the useGame hook) ─────────────────────────────────────

interface ActiveGameProps {
  initialState: GameState;
  playerId: string;
  onReturnToMenu: () => void;
}

function ActiveGame({ initialState, playerId, onReturnToMenu }: ActiveGameProps) {
  const { state, isAnimating, flippingCard, performAction, startNextRound, resetGame } =
    useGame(initialState, { playerId });

  // 設定で2人目以降も「人間」にできる（1台を回して遊ぶ）。そのときは、いま番の人が
  // 操作できるようにする。0番に固定していたので、2人目の番で何も押せず止まっていた。
  // このゲームの手札は引き取った札で、もともと全員に見えているので、隠す画面は要らない。
  const several = state.players.filter((p) => p.type === 'human').length > 1;
  const humanPlayerIndex =
    several && state.players[state.currentPlayerIndex].type === 'human'
      ? state.currentPlayerIndex
      : 0;

  // あそびかた。遊んでいる最中にも開けるようにしておく
  const [showRules, setShowRules] = useState(false);

  const handleFlipCircleCard = useCallback(
    (index: number) => performAction('circle', index),
    [performAction],
  );

  const handlePlayFromHand = useCallback(
    (cardId: string) => performAction('hand', undefined, cardId),
    [performAction],
  );

  return (
    <div className="min-h-screen felt-table relative">
      {/* ── Top bar ──────────────────────────────────────────────────── */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2 bg-[#fdeec9] border-b border-[#4a3524]">
        <div className="flex items-center gap-2">
          <span className="text-[#4a3524] font-bold text-lg hidden sm:block">
            ぶたのしっぽ
          </span>
          <span className="text-[#5c4733] text-sm">
            ラウンド{' '}
            <span className="text-[#5c4733] font-bold">{state.currentRound}</span>
            {' '}/{' '}{state.settings.rounds}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <SoundToggle />
          {/* 遊んでいる最中でもルールを読めるように */}
          <button
            type="button"
            onClick={() => setShowRules(true)}
            aria-label="あそびかた"
            title="あそびかた"
            className="btn-secondary text-xs px-2 py-1.5"
          >
            <Icon name="help" size={16} />
          </button>
          <button
            type="button"
            onClick={onReturnToMenu}
            className="btn-secondary text-xs px-3 py-1.5"
          >
            メニュー
          </button>
        </div>
      </div>

      <RulesSheet
        open={showRules}
        onClose={() => setShowRules(false)}
        sameNumberPenalty={state.settings.penaltyOnSameNumber}
      />

      {/* ── Game board ───────────────────────────────────────────────── */}
      <main>
        <GameBoard
          state={state}
          humanPlayerIndex={humanPlayerIndex}
          onFlipCircleCard={handleFlipCircleCard}
          onPlayFromHand={handlePlayFromHand}
          isAnimating={isAnimating}
          flippingCard={flippingCard}
        />
      </main>

      {/* ── Round end overlay ────────────────────────────────────────── */}
      {state.phase === 'round_end' && (
        <RoundEndScreen state={state} onNextRound={startNextRound} />
      )}

      {/* ── Game end overlay ─────────────────────────────────────────── */}
      {state.phase === 'game_end' && (
        <GameEndScreen
          state={state}
          humanPlayerIndex={several ? -1 : 0}
          onPlayAgain={resetGame}
          onReturnToMenu={onReturnToMenu}
        />
      )}
    </div>
  );
}
