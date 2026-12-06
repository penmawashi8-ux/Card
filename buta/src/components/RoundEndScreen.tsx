'use client';

import React from 'react';
import { Icon } from '@/components/Icon';
import type { GameState } from '@/types/game';
import { getStandings } from '@/lib/gameLogic';

interface RoundEndScreenProps {
  state: GameState;
  onNextRound: () => void;
}

export default function RoundEndScreen({
  state,
  onNextRound,
}: RoundEndScreenProps) {
  const standings = getStandings(state.players);

  return (
    <div className="fixed inset-0 bg-[#4a3524]/55 flex items-center justify-center z-50 p-4">
      <div className="glass max-w-md w-full p-8 text-center animate-bounce-in">
        <h2 className="text-2xl font-bold text-[#5c4733] mb-1">
          ラウンド {state.currentRound} 終了！
        </h2>
        <p className="text-[#5c4733] text-sm mb-6">
          残り {state.settings.rounds - state.currentRound} ラウンド
        </p>

        {/* Standings */}
        <div className="bg-[#fdeec9] rounded-xl p-4 mb-6">
          <h3 className="text-[#5c4733] text-xs uppercase tracking-wide mb-3">
            ラウンド順位
          </h3>
          <div className="space-y-2">
            {standings.map((player, rank) => (
              <div
                key={player.id}
                className={`flex items-center justify-between px-3 py-2 rounded-lg ${
                  rank === 0
                    ? 'bg-[#ffd277] border-2 border-[#4a3524]'
                    : 'bg-[#fffaf0]'
                }`}
              >
                <div className="flex items-center gap-2">
                  <span className="text-[#5c4733] text-sm w-4">
                    {rank === 0 ? <Icon name="crown" size={15} /> : `${rank + 1}.`}
                  </span>
                  <span
                    className={`font-medium text-sm ${
                      rank === 0 ? 'text-[#5c4733]' : 'text-[#4a3524]'
                    }`}
                  >
                    {player.name}
                  </span>
                  {player.type === 'cpu' && (
                    <span className="text-xs text-[#5c4733]">CPU</span>
                  )}
                </div>
                <div className="text-right">
                  <span
                    className={`font-bold text-sm ${
                      rank === 0 ? 'text-[#5c4733]' : 'text-[#4a3524]'
                    }`}
                  >
                    {player.penaltyCountThisRound}
                  </span>
                  <span className="text-[#5c4733] text-xs ml-1">
                    this round
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        <button
          onClick={onNextRound}
          className="btn-primary w-full text-lg"
        >
          次のラウンドへ →
        </button>
      </div>
    </div>
  );
}
