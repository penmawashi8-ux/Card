'use client';

import React, { useState } from 'react';
import { Icon } from '@/components/Icon';
import RulesSheet from '@/components/RulesSheet';
import type {
  GameSettings,
  PlayerSetupConfig,
  PlayerType,
  CpuDifficulty,
} from '@/types/game';

interface SetupScreenProps {
  onStart: (settings: GameSettings, players: PlayerSetupConfig[]) => void;
}

const DEFAULT_PLAYERS: PlayerSetupConfig[] = [
  { name: 'You', type: 'human', cpuDifficulty: 'normal' },
  { name: 'CPU 1', type: 'cpu', cpuDifficulty: 'normal' },
  { name: 'CPU 2', type: 'cpu', cpuDifficulty: 'normal' },
];

const DIFFICULTY_LABELS: Record<CpuDifficulty, string> = {
  easy: 'Easy',
  normal: 'Normal',
  hard: 'Hard',
};

export default function SetupScreen({ onStart }: SetupScreenProps) {
  const [settings, setSettings] = useState<GameSettings>({
    rounds: 3,
    penaltyOnSameNumber: false,
  });
  const [players, setPlayers] = useState<PlayerSetupConfig[]>(DEFAULT_PLAYERS);
  const [showRules, setShowRules] = useState(false);

  function addPlayer() {
    if (players.length >= 6) return;
    setPlayers((prev) => [
      ...prev,
      {
        name: `CPU ${prev.filter((p) => p.type === 'cpu').length + 1}`,
        type: 'cpu',
        cpuDifficulty: 'normal',
      },
    ]);
  }

  function removePlayer(index: number) {
    if (players.length <= 3) return;
    setPlayers((prev) => prev.filter((_, i) => i !== index));
  }

  function updatePlayer(
    index: number,
    key: keyof PlayerSetupConfig,
    value: string,
  ) {
    setPlayers((prev) =>
      prev.map((p, i) =>
        i === index ? { ...p, [key]: value } : p,
      ),
    );
  }

  function togglePlayerType(index: number) {
    setPlayers((prev) =>
      prev.map((p, i) => {
        if (i !== index) return p;
        const newType: PlayerType = p.type === 'human' ? 'cpu' : 'human';
        return {
          ...p,
          type: newType,
          name:
            newType === 'cpu'
              ? `CPU ${prev.filter((pl) => pl.type === 'cpu').length + 1}`
              : 'You',
        };
      }),
    );
  }

  function handleStart() {
    onStart(settings, players);
  }

  const humanCount = players.filter((p) => p.type === 'human').length;

  return (
    <div className="min-h-screen felt-table flex items-center justify-center p-4">
      <div className="w-full max-w-lg">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-[#4a3524] mb-1">
            Buta no Shippo
          </h1>
          <p className="text-[#5c4733]">豚のしっぽ · Pig&apos;s Tail Card Game</p>
        </div>

        <div className="glass p-6 space-y-6">
          {/* ── Game Settings ──────────────────────────────────────── */}
          <section>
            <h2 className="text-[#4a3524] font-semibold text-sm uppercase tracking-wider mb-3">
              Game Settings
            </h2>

            {/* Rounds */}
            <div className="mb-4">
              <label className="block text-[#5c4733] text-sm mb-2">
                Number of Rounds
              </label>
              <div className="flex gap-2">
                {([1, 3, 5, 10] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setSettings((s) => ({ ...s, rounds: r }))}
                    className={`flex-1 py-2 rounded-lg font-bold text-sm transition-all ${
                      settings.rounds === r
                        ? 'bg-[#ffd277] text-[#4a3524] border-2 border-[#4a3524]'
                        : 'bg-[#fffaf0] text-[#4a3524] hover:bg-[#fdeec9]'
                    }`}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            {/* Same number penalty */}
            <div className="flex items-center justify-between bg-[#fffaf0] rounded-xl px-4 py-3">
              <div>
                <p className="text-[#4a3524] text-sm font-medium">
                  Same Number Penalty
                </p>
                <p className="text-[#5c4733] text-xs mt-0.5">
                  Same number also triggers penalty (harder)
                </p>
              </div>
              <button
                type="button"
                onClick={() =>
                  setSettings((s) => ({
                    ...s,
                    penaltyOnSameNumber: !s.penaltyOnSameNumber,
                  }))
                }
                className={`relative w-12 h-6 rounded-full transition-colors ${
                  settings.penaltyOnSameNumber
                    ? 'bg-[#d8a01a]'
                    : 'bg-[#fdeec9]'
                }`}
              >
                <span
                  className={`absolute top-1 w-4 h-4 bg-[#fdeec9] rounded-full shadow transition-transform ${
                    settings.penaltyOnSameNumber
                      ? 'translate-x-7'
                      : 'translate-x-1'
                  }`}
                />
              </button>
            </div>
          </section>

          {/* ── Players ─────────────────────────────────────────────── */}
          <section>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-[#4a3524] font-semibold text-sm uppercase tracking-wider">
                Players ({players.length}/6)
              </h2>
              {players.length < 6 && (
                <button
                  type="button"
                  onClick={addPlayer}
                  className="text-[#5c4733] hover:text-[#5c4733] text-sm font-medium transition-colors"
                >
                  + Add Player
                </button>
              )}
            </div>

            <div className="space-y-2">
              {players.map((player, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 bg-[#fffaf0] rounded-xl px-3 py-2"
                >
                  {/* Type toggle */}
                  <button
                    type="button"
                    onClick={() => togglePlayerType(idx)}
                    className={`text-xs px-2 py-1 rounded-lg font-medium transition-all whitespace-nowrap ${
                      player.type === 'human'
                        ? 'bg-[#fffaf0] text-[#3069ac] border-2 border-[#4a3524]'
                        : 'bg-[#eec39f] text-[#5c4733] border-2 border-[#4a3524]'
                    }`}
                    title="Click to toggle human/CPU"
                  >
                    <span className="inline-flex items-center gap-1">
                      <Icon name={player.type === 'human' ? 'user' : 'cpu'} size={13} />
                      {player.type === 'human' ? 'Human' : 'CPU'}
                    </span>
                  </button>

                  {/* Name input */}
                  <input
                    type="text"
                    value={player.name}
                    onChange={(e) => updatePlayer(idx, 'name', e.target.value)}
                    className="flex-1 bg-[#fffaf0] text-[#4a3524] placeholder-[#8a7050] rounded-lg px-3 py-1.5 text-sm border-2 border-[#4a3524] focus:border-[#d8a01a] focus:outline-none"
                    maxLength={20}
                    placeholder="Player name"
                  />

                  {/* CPU difficulty */}
                  {player.type === 'cpu' && (
                    <select
                      value={player.cpuDifficulty}
                      onChange={(e) =>
                        updatePlayer(
                          idx,
 'cpuDifficulty',
                          e.target.value as CpuDifficulty,
                        )
                      }
                      className="bg-[#fffaf0] text-[#4a3524] rounded-lg px-2 py-1.5 text-xs border-2 border-[#4a3524] focus:outline-none"
                    >
                      {(
                        Object.entries(DIFFICULTY_LABELS) as [
                          CpuDifficulty,
                          string,
                        ][]
                      ).map(([val, label]) => (
                        <option key={val} value={val} className="bg-[#fff3d6]">
                          {label}
                        </option>
                      ))}
                    </select>
                  )}

                  {/* Remove button */}
                  {players.length > 3 && (
                    <button
                      type="button"
                      onClick={() => removePlayer(idx)}
                      className="text-[#5c4733] hover:text-[#5c4733] text-lg leading-none transition-colors"
                      title="Remove player"
                    >
                      ×
                    </button>
                  )}
                </div>
              ))}
            </div>

            {humanCount === 0 && (
              <p className="text-[#5c4733] text-xs mt-2 text-center">
                Add at least one human player to participate!
              </p>
            )}
          </section>

          {/* ── Start Button ────────────────────────────────────────── */}
          <button
            type="button"
            onClick={handleStart}
            disabled={players.length < 3}
            className="btn-primary w-full text-lg py-4"
          >
            Start Game
          </button>
        </div>

        {/* Rules summary */}
        <div className="mt-6 glass p-4 text-[#5c4733] text-xs space-y-1">
          <p className="font-semibold text-[#4a3524] mb-2">かんたんルール</p>
          <p>• 52枚のカードを裏向きの円形に並べます（これが「ぶたのしっぽ」）</p>
          <p>• 自分の番になったら、円から1枚めくって中央に重ねます</p>
          <p>• 台札と<strong className="text-[#4a3524]">マーク</strong>が同じならペナルティ。山をすべて引き取ります</p>
          <p>• 手札の中身が分かっているカードを代わりに出すこともできます</p>
          <p>• 最後に手札がいちばん少ない人の勝ちです</p>
          <button
            type="button"
            onClick={() => setShowRules(true)}
            className="btn-secondary mt-3 w-full text-xs py-2"
          >
            くわしいあそびかたを読む
          </button>
        </div>

        <RulesSheet open={showRules} onClose={() => setShowRules(false)} />
      </div>
    </div>
  );
}
