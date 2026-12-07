'use client';

import { useState } from 'react';
import { Icon } from '@/components/Icon';
import type {
  GameSettings,
  PlayerSetupConfig,
  PlayerType,
  CpuDifficulty,
} from '@/types/game';

interface GameSetupProps {
  onStart: (settings: GameSettings, players: PlayerSetupConfig[]) => void;
}

const DIFFICULTY_LABELS: Record<CpuDifficulty, string> = {
  easy: '弱い',
  normal: '普通',
  hard: '強い',
};

function buildDefaultPlayers(count: number): PlayerSetupConfig[] {
  const configs: PlayerSetupConfig[] = [];
  for (let i = 0; i < count; i++) {
    if (i === 0) {
      configs.push({ name: 'あなた', type: 'human', cpuDifficulty: 'normal' });
    } else {
      configs.push({ name: `CPU ${i}`, type: 'cpu', cpuDifficulty: 'normal' });
    }
  }
  return configs;
}

export function GameSetup({ onStart }: GameSetupProps) {
  const [totalPlayers, setTotalPlayers] = useState(3);
  const [playerConfigs, setPlayerConfigs] = useState<PlayerSetupConfig[]>(
    buildDefaultPlayers(3),
  );
  const [settings, setSettings] = useState<GameSettings>({
    rounds: 3,
    penaltyOnSameNumber: false,
  });

  function handleTotalPlayersChange(count: number) {
    setTotalPlayers(count);
    setPlayerConfigs((prev) => {
      if (count > prev.length) {
        const extras: PlayerSetupConfig[] = [];
        for (let i = prev.length; i < count; i++) {
          const cpuNum = prev.filter((p) => p.type === 'cpu').length + extras.filter((p) => p.type === 'cpu').length + 1;
          extras.push({ name: `CPU ${cpuNum}`, type: 'cpu', cpuDifficulty: 'normal' });
        }
        return [...prev, ...extras];
      }
      return prev.slice(0, count);
    });
  }

  function updatePlayer(
    index: number,
    updates: Partial<PlayerSetupConfig>,
  ) {
    setPlayerConfigs((prev) =>
      prev.map((p, i) => (i === index ? { ...p, ...updates } : p)),
    );
  }

  function togglePlayerType(index: number) {
    setPlayerConfigs((prev) =>
      prev.map((p, i) => {
        if (i !== index) return p;
        const newType: PlayerType = p.type === 'human' ? 'cpu' : 'human';
        const cpuCount = prev.filter((pl, pi) => pi !== index && pl.type === 'cpu').length + 1;
        return {
          ...p,
          type: newType,
          name: newType === 'cpu' ? `CPU ${cpuCount}` : `プレイヤー ${index + 1}`,
        };
      }),
    );
  }

  function handleStart() {
    const valid = playerConfigs.every((p) => p.name.trim().length > 0);
    if (!valid) return;
    onStart(settings, playerConfigs);
  }

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Title */}
      <div className="text-center mb-6">
        <h2 className="text-2xl font-bold text-[#4a3524] mb-1">ぶたのしっぽ 設定</h2>
        <p className="text-[#5c4733] text-sm">3〜6人でプレイできます</p>
      </div>

      <div className="bg-[#fffaf0] border-2 border-[#4a3524] rounded-2xl p-5 space-y-5">

        {/* ── Player count ──────────────────────────────────────────── */}
        <section>
          <h3 className="text-[#4a3524] text-xs font-semibold uppercase tracking-wider mb-2">
            プレイヤー人数
          </h3>
          <div className="flex gap-2">
            {[3, 4, 5, 6].map((n) => (
              <button
                key={n}
                type="button"
                onClick={() => handleTotalPlayersChange(n)}
                className={[
 'flex-1 py-2.5 rounded-xl font-bold text-sm transition-all',
                  totalPlayers === n
                    ? 'bg-[#ffd277] text-[#4a3524] border-2 border-[#4a3524]'
                    : 'bg-[#fffaf0] text-[#4a3524] hover:bg-[#fdeec9]',
                ].join(' ')}
              >
                {n}人
              </button>
            ))}
          </div>
        </section>

        {/* ── Player configs ────────────────────────────────────────── */}
        <section>
          <h3 className="text-[#4a3524] text-xs font-semibold uppercase tracking-wider mb-2">
            プレイヤー設定
          </h3>
          <div className="space-y-2">
            {playerConfigs.map((player, idx) => (
              <div
                key={idx}
                className="flex items-center gap-2 bg-[#fffaf0] border-2 border-[#4a3524] rounded-xl px-3 py-2"
              >
                {/* Slot number */}
                <span className="text-[#5c4733] text-xs w-5 shrink-0 text-center font-mono">
                  {idx + 1}
                </span>

                {/* Type toggle (players 2+ can be toggled; player 1 is always human) */}
                <button
                  type="button"
                  onClick={() => idx > 0 && togglePlayerType(idx)}
                  disabled={idx === 0}
                  title={idx === 0 ? 'あなたは人間です' : 'クリックして切り替え'}
                  className={[
 'text-xs px-2 py-1 rounded-lg font-medium transition-all whitespace-nowrap shrink-0',
                    idx === 0
                      ? 'bg-[#fffaf0] text-[#3069ac] border-2 border-[#4a3524] cursor-default'
                      : player.type === 'human'
                      ? 'bg-[#fffaf0] text-[#3069ac] border-2 border-[#4a3524] hover:bg-[#98aec1]'
                      : 'bg-[#eec39f] text-[#5c4733] border-2 border-[#4a3524] hover:bg-[#e2a27b]',
                  ].join(' ')}
                >
                  <span className="inline-flex items-center gap-1">
                      <Icon name={player.type === 'human' ? 'user' : 'cpu'} size={13} />
                      {player.type === 'human' ? '人間' : 'CPU'}
                    </span>
                </button>

                {/* Name input */}
                <input
                  type="text"
                  value={player.name}
                  onChange={(e) => updatePlayer(idx, { name: e.target.value })}
                  maxLength={16}
                  placeholder="名前"
                  className="flex-1 min-w-0 bg-[#fffaf0] text-[#4a3524] placeholder-[#8a7050] rounded-lg px-2 py-1.5 text-sm border-2 border-[#4a3524] focus:border-[#d8a01a] focus:outline-none"
                />

                {/* CPU difficulty */}
                {player.type === 'cpu' && (
                  <select
                    value={player.cpuDifficulty}
                    onChange={(e) =>
                      updatePlayer(idx, {
                        cpuDifficulty: e.target.value as CpuDifficulty,
                      })
                    }
                    className="bg-[#fffaf0] text-[#4a3524] rounded-lg px-2 py-1.5 text-xs border-2 border-[#4a3524] focus:outline-none shrink-0"
                  >
                    {(Object.entries(DIFFICULTY_LABELS) as [CpuDifficulty, string][]).map(
                      ([val, label]) => (
                        <option key={val} value={val} className="bg-[#fff3d6]">
                          {label}
                        </option>
                      ),
                    )}
                  </select>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* ── Game settings ─────────────────────────────────────────── */}
        <section>
          <h3 className="text-[#4a3524] text-xs font-semibold uppercase tracking-wider mb-2">
            ゲーム設定
          </h3>

          {/* Rounds */}
          <div className="mb-3">
            <label className="block text-[#5c4733] text-xs mb-2">ラウンド数</label>
            <div className="flex gap-2">
              {([1, 3, 5, 10] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setSettings((s) => ({ ...s, rounds: r }))}
                  className={[
 'flex-1 py-2 rounded-lg font-bold text-sm transition-all',
                    settings.rounds === r
                      ? 'bg-[#ffd277] text-[#4a3524] border-2 border-[#4a3524]'
                      : 'bg-[#fffaf0] text-[#4a3524] hover:bg-[#fdeec9]',
                  ].join(' ')}
                >
                  {r}回
                </button>
              ))}
            </div>
          </div>

          {/* Penalty on same number */}
          <div className="flex items-center justify-between bg-[#fffaf0] rounded-xl px-4 py-3">
            <div>
              <p className="text-[#4a3524] text-sm font-medium">同じ数字もペナルティ</p>
              <p className="text-[#5c4733] text-xs mt-0.5">スートに加え、数字が同じでもペナルティ（難しい）</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setSettings((s) => ({
                  ...s,
                  penaltyOnSameNumber: !s.penaltyOnSameNumber,
                }))
              }
              className={[
 'relative w-11 h-6 rounded-full transition-colors shrink-0 shadow-[inset_0_0_0_2px_#4a3524]',
                settings.penaltyOnSameNumber ? 'bg-[#d8a01a]' : 'bg-[#fdeec9]',
              ].join(' ')}
              aria-checked={settings.penaltyOnSameNumber}
              role="switch"
            >
              <span
                className={[
 'absolute left-0 top-1 w-4 h-4 bg-[#fffaf0] rounded-full shadow-[inset_0_0_0_1.5px_#4a3524] transition-transform',
                  settings.penaltyOnSameNumber ? 'translate-x-6' : 'translate-x-1',
                ].join(' ')}
              />
            </button>
          </div>
        </section>

        {/* ── Start button ──────────────────────────────────────────── */}
        <button
          type="button"
          onClick={handleStart}
          disabled={playerConfigs.some((p) => !p.name.trim())}
          className="w-full py-3.5 bg-[#ffd277] hover:bg-[#ffdf9c] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-[#4a3524] font-bold text-lg rounded-xl transition-all shadow-lg "
        >
          ゲーム開始
        </button>
      </div>
    </div>
  );
}
