'use client';

import type { GameState } from '@/types/game';
import { Icon } from '@/components/Icon';

interface GameResultsProps {
  state: GameState;
  onNextRound: () => void;
  onNewGame: () => void;
}

export function GameResults({ state, onNextRound, onNewGame }: GameResultsProps) {
  const isGameEnd = state.phase === 'game_end';

  const sorted = [...state.players].sort((a, b) =>
    isGameEnd
      ? a.totalPenaltyCount - b.totalPenaltyCount
      : a.penaltyCountThisRound - b.penaltyCountThisRound,
  );
  const winner = sorted[0];

  return (
    <div className="fixed inset-0 bg-[#4a3524]/55 flex items-center justify-center z-50 p-4">
      <div className="bg-[#fffaf0] border-2 border-[#4a3524] rounded-2xl p-6 max-w-md w-full shadow-2xl">
        {/* Header */}
        <div className="text-center mb-5">
          {isGameEnd ? (
            <h2 className="text-2xl font-bold text-[#5c4733]">ゲーム終了！</h2>
          ) : (
            <h2 className="text-xl font-bold text-[#4a3524]">
              ラウンド {state.currentRound} 終了
            </h2>
          )}
          <p className="text-[#5c4733] mt-2 text-sm">
            優勝:{' '}
            <span className="text-[#5c4733] font-bold">{winner.name}</span>
          </p>
        </div>

        {/* Rankings table */}
        <div className="space-y-2 mb-5">
          {/* Header row */}
          <div className="grid grid-cols-4 text-xs text-[#5c4733] px-3 pb-1 border-b border-[#2f8c43]">
            <span>順位</span>
            <span>名前</span>
            <span className="text-center">今回</span>
            <span className="text-center">合計</span>
          </div>

          {sorted.map((player, i) => (
            <div
              key={player.id}
              className={[
 'grid grid-cols-4 items-center rounded-lg px-3 py-2 text-sm',
                i === 0
                  ? 'bg-[#ffd277] border-2 border-[#4a3524] text-[#5c4733]'
                  : 'bg-[#fdeec9] text-[#4a3524]',
              ].join(' ')}
            >
              <span className="font-bold text-base">
                {i + 1}位
              </span>
              <span className="truncate text-xs">
                <Icon name={player.type === 'cpu' ? 'cpu' : 'user'} size={13}
                  className="inline-block align-[-2px] mr-1" />
                {player.name}
              </span>
              <span className="text-center font-medium">
                {player.penaltyCountThisRound}枚
              </span>
              <span className="text-center font-bold">
                {player.totalPenaltyCount}枚
              </span>
            </div>
          ))}
        </div>

        {/* Rounds remaining notice */}
        {!isGameEnd && (
          <p className="text-center text-xs text-[#5c4733] mb-4">
            残り {state.settings.rounds - state.currentRound} ラウンド
          </p>
        )}

        {/* Action buttons */}
        <div className="flex gap-3">
          {!isGameEnd && (
            <button
              onClick={onNextRound}
              className="flex-1 bg-[#2f8c43] hover:bg-[#246b33] active:scale-95 text-[#fffaf0] font-bold py-3 rounded-xl transition-all"
            >
              次のラウンドへ →
            </button>
          )}
          <button
            onClick={onNewGame}
            className={[
              isGameEnd ? 'flex-1' : '',
 'bg-[#fffaf0] hover:bg-[#fffaf0] active:scale-95 text-[#4a3524] font-bold py-3 px-4 rounded-xl transition-all',
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {isGameEnd
              ? <><Icon name="refresh" size={15} className="inline-block align-[-3px] mr-1.5" />もう一度</>
              : 'やめる'}
          </button>
        </div>
      </div>
    </div>
  );
}
