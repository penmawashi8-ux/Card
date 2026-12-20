'use client';

import { useState } from 'react';
import { Icon } from '@/components/Icon';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { GameSettings, PlayerSetupConfig } from '@/types/game';
import { GameSetup } from '@/components/GameSetup';
import RulesSheet from '@/components/RulesSheet';

const STORAGE_KEY = 'buta_game_config';

export default function Home() {
  const router = useRouter();
  const [showSetup, setShowSetup] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [showRules, setShowRules] = useState(false);

  function handleStartGame(settings: GameSettings, players: PlayerSetupConfig[]) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({ settings, players }));
    router.push('/game');
  }

  if (showSetup) {
    return (
      <div className="min-h-screen felt-table flex flex-col items-center justify-center p-4">
        <button
          type="button"
          onClick={() => setShowSetup(false)}
          className="self-start mb-4 text-[#5c4733] hover:text-[#4a3524] text-sm flex items-center gap-1 transition-colors"
        >
          ← 戻る
        </button>
        <GameSetup onStart={handleStartGame} />
      </div>
    );
  }

  return (
    <div className="min-h-screen felt-table flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-sm">

        {/* Title */}
        <div className="text-center mb-8" data-embed-hide>
          <h1 className="text-4xl font-bold text-[#4a3524] mb-1 tracking-tight">
            ぶたのしっぽ
          </h1>
          <p className="text-[#5c4733] text-sm">
            Buta no Shippo · Pig&apos;s Tail Card Game
          </p>
        </div>

        {/* Mode buttons */}
        <div className="space-y-3 mb-6">
          {/* CPU battle */}
          <button
            type="button"
            onClick={() => setShowSetup(true)}
            className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl bg-[#fffaf0] hover:bg-[#fdeec9] active:scale-95 border-2 border-[#4a3524] hover:border-[#4a3524] transition-all group"
          >
            <div className="text-left">
              <div className="text-[#4a3524] font-bold text-base group-hover:text-[#5c4733] transition-colors">
                CPU対戦
              </div>
              <div className="text-[#5c4733] text-xs">
                1人でCPUと対戦（3〜6人）
              </div>
            </div>
            <span className="ml-auto text-[#5c4733] group-hover:text-[#5c4733]">›</span>
          </button>

          {/* Online */}
          <Link
            href="/online"
            className="w-full flex items-center gap-4 px-5 py-4 rounded-2xl bg-[#fffaf0] hover:bg-[#fdeec9] active:scale-95 border-2 border-[#4a3524] hover:border-[#4a3524] transition-all group"
          >
            <div className="text-left">
              <div className="text-[#4a3524] font-bold text-base group-hover:text-[#5c4733] transition-colors">
                オンライン対戦
              </div>
              <div className="text-[#5c4733] text-xs">
                友達と対戦・空き枠はCPU自動補完
              </div>
            </div>
            <span className="ml-auto text-[#5c4733] group-hover:text-[#5c4733]">›</span>
          </Link>
        </div>

        {/* Rules accordion */}
        <div className="bg-[#fffaf0] border-2 border-[#4a3524] rounded-2xl overflow-hidden">
          <button
            type="button"
            onClick={() => setRulesOpen((v) => !v)}
            className="w-full flex items-center justify-between px-5 py-3 text-[#4a3524] hover:text-[#4a3524] text-sm font-medium transition-colors"
          >
            <span>どんなゲーム？</span>
            <span className={`transition-transform duration-200 ${rulesOpen ? 'rotate-180' : ''}`}>
              ▾
            </span>
          </button>

          {rulesOpen && (
            <div className="px-5 pb-4 text-[#5c4733] text-xs space-y-2 border-t border-[#4a3524] pt-3">
              <p className="text-[#4a3524] font-semibold text-sm mb-1">ぶたのしっぽとは？</p>
              <p>52枚のカードを輪になるように伏せて並べます（ぶたのしっぽ）。</p>
              <p>自分の番になったら、輪の中の1枚を表向きにして中央の山（台札）に積みます。</p>
              <p>
                <strong className="text-[#4a3524]">ペナルティ：</strong>
                めくったカードが台札の一番上と<strong className="text-[#4a3524]">スートが同じ</strong>なら、台札の全カードをもらって手札に加えます。
              </p>
              <p>手札からカードを出すことも可能です（戦略的に！）。</p>
              <p>
                <strong className="text-[#4a3524]">勝利条件：</strong>
                全カードが使われたとき、手札が最も少ないプレイヤーの勝ち！
              </p>
              <button
                type="button"
                onClick={() => setShowRules(true)}
                className="btn-secondary mt-2 w-full text-xs py-2"
              >
                くわしいあそびかたを読む
              </button>
            </div>
          )}
        </div>

        <RulesSheet open={showRules} onClose={() => setShowRules(false)} />

        <p className="text-center text-[#5c4733] text-xs mt-6">
          3〜6人対応 · CPU 3難易度 · オンライン対応
        </p>

        <div className="mt-4 text-center">
          <a
            href="https://www.boardgamecat.com"
            target="_top"
            className="text-[#5c4733] hover:text-[#4a3524] text-xs transition-colors"
          >
            ← ボドゲ広場へもどる
          </a>
        </div>
      </div>
    </div>
  );
}
