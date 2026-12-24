'use client';

import { useState } from 'react';
import { Icon } from '@/components/Icon';
import Link from 'next/link';
import type { GameSettings } from '@/types/game';
import { nameError } from '@/lib/ngName';

const RANDOM_NAME_PREFIXES = ['ぶた', 'パンダ', 'ネコ', 'キツネ', 'タヌキ', 'クマ', 'ウサギ', 'ライオン'];

function generateRandomName(): string {
  const prefix = RANDOM_NAME_PREFIXES[Math.floor(Math.random() * RANDOM_NAME_PREFIXES.length)];
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}${num}`;
}

interface RoomLobbyProps {
  onCreateRoom: (playerName: string, settings: GameSettings, maxPlayers: number, password?: string) => void;
  onJoinRoom: (code: string, playerName: string, password?: string) => void;
  isSupabaseEnabled: boolean;
}

type Tab = 'create' | 'join';

export function RoomLobby({
  onCreateRoom,
  onJoinRoom,
  isSupabaseEnabled,
}: RoomLobbyProps) {
  const [activeTab, setActiveTab] = useState<Tab>('create');

  // Create room form state
  const [createName, setCreateName] = useState('');
  const [maxPlayers, setMaxPlayers] = useState(4);
  const [password, setPassword] = useState('');
  const [createSettings, setCreateSettings] = useState<GameSettings>({
    rounds: 3,
    penaltyOnSameNumber: false,
  });

  // Join by code (fallback)
  const [joinCode, setJoinCode] = useState('');
  const [joinName, setJoinName] = useState('');
  const [joinPassword, setJoinPassword] = useState('');

  // 下ネタの名前は、同じ部屋の人の画面にそのまま出てしまうので入力の時点で止める
  const createNg = nameError(createName);
  const joinNg = nameError(joinName);


  if (!isSupabaseEnabled) {
    return (
      <div className="bg-[#fffaf0] border-2 border-[#4a3524] rounded-2xl p-6 max-w-md mx-auto text-center">
        <Icon name="warn" size={40} className="mx-auto mb-3" />
        <h3 className="text-[#4a3524] font-bold text-lg mb-2">
          オンラインプレイには設定が必要です
        </h3>
        <p className="text-[#5c4733] text-sm mb-4">
          Vercel の環境変数に Firebase の設定を追加してください。
        </p>
        <div className="bg-[#fdeec9] rounded-xl p-4 text-left text-xs text-[#5c4733] space-y-2">
          <p className="text-[#4a3524] font-semibold text-sm mb-2">設定手順:</p>
          <p>1. <a href="https://console.firebase.google.com" target="_blank" rel="noreferrer" className="text-[#3069ac] underline">console.firebase.google.com</a> でプロジェクト作成</p>
          <p>2. <strong className="text-[#4a3524]">Database → Realtime Database</strong> を作成（テストモード）</p>
          <p>3. プロジェクト設定 → マイアプリ → Config をコピー</p>
          <p>4. Vercel の <strong className="text-[#4a3524]">Environment Variables</strong> に追加:</p>
          <div className="bg-[#fdeec9] rounded p-2 mt-1 text-[#5c4733] font-mono text-xs break-all">
            <p>NEXT_PUBLIC_FIREBASE_API_KEY</p>
            <p>NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN</p>
            <p>NEXT_PUBLIC_FIREBASE_DATABASE_URL</p>
            <p>NEXT_PUBLIC_FIREBASE_PROJECT_ID</p>
            <p>NEXT_PUBLIC_FIREBASE_APP_ID</p>
          </div>
          <p className="mt-2">5. Vercel で Redeploy</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-[#fffaf0] border-2 border-[#4a3524] rounded-2xl p-5 max-w-md mx-auto">
      {/* Tabs */}
      <div className="flex gap-1 bg-[#fdeec9] rounded-xl p-1 mb-5">
        {(['create', 'join'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setActiveTab(tab)}
            className={[
 'flex-1 py-2 rounded-lg text-sm font-medium transition-all',
              activeTab === tab
                ? 'bg-[#fdeec9] text-[#4a3524] shadow'
                : 'text-[#5c4733] hover:text-[#4a3524]',
            ].join(' ')}
          >
            {tab === 'create' ? 'ルームを作る' : 'ルームに入る'}
          </button>
        ))}
      </div>

      {/* Create room tab */}
      {activeTab === 'create' && (
        <div className="space-y-4">
          <div>
            <label className="block text-[#5c4733] text-xs mb-1.5">あなたの名前</label>
            <input
              type="text"
              value={createName}
              onChange={(e) => setCreateName(e.target.value)}
              maxLength={16}
              placeholder="名前を入力..."
              className="w-full bg-[#fffaf0] text-[#4a3524] placeholder-[#8a7050] rounded-lg px-3 py-2 text-sm border-2 border-[#4a3524] focus:border-[#d8a01a] focus:outline-none"
            />
          </div>

          {/* Max players */}
          <div>
            <label className="block text-[#5c4733] text-xs mb-1.5">
              プレイヤー数（{maxPlayers}人）
              <span className="text-[#5c4733] ml-1">— 足りない枠はCPUが埋めます</span>
            </label>
            <div className="flex gap-2">
              {[3, 4, 5, 6].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setMaxPlayers(n)}
                  className={[
 'flex-1 py-2 rounded-lg font-bold text-sm transition-all',
                    maxPlayers === n
                      ? 'bg-[#ffd277] text-[#4a3524] border-2 border-[#4a3524]'
                      : 'bg-[#fffaf0] text-[#4a3524] hover:bg-[#fdeec9]',
                  ].join(' ')}
                >
                  {n}人
                </button>
              ))}
            </div>
          </div>

          {/* Rounds */}
          <div>
            <label className="block text-[#5c4733] text-xs mb-1.5">ラウンド数</label>
            <div className="flex gap-2">
              {([1, 3, 5, 10] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setCreateSettings((s) => ({ ...s, rounds: r }))}
                  className={[
 'flex-1 py-2 rounded-lg font-bold text-sm transition-all',
                    createSettings.rounds === r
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
          <div className="flex items-center justify-between bg-[#fffaf0] rounded-xl px-3 py-2.5">
            <div>
              <p className="text-[#4a3524] text-sm">同じ数字もペナルティ</p>
              <p className="text-[#5c4733] text-xs">難しいモード</p>
            </div>
            <button
              type="button"
              onClick={() =>
                setCreateSettings((s) => ({
                  ...s,
                  penaltyOnSameNumber: !s.penaltyOnSameNumber,
                }))
              }
              role="switch"
              aria-checked={createSettings.penaltyOnSameNumber}
              className={[
 'relative w-11 h-6 rounded-full transition-colors shrink-0 shadow-[inset_0_0_0_2px_#4a3524]',
                createSettings.penaltyOnSameNumber ? 'bg-[#d8a01a]' : 'bg-[#fdeec9]',
              ].join(' ')}
            >
              <span
                className={[
 'absolute left-0 top-1 w-4 h-4 bg-[#fffaf0] rounded-full shadow-[inset_0_0_0_1.5px_#4a3524] transition-transform',
                  createSettings.penaltyOnSameNumber ? 'translate-x-6' : 'translate-x-1',
                ].join(' ')}
              />
            </button>
          </div>

          {/* Password */}
          <div>
            <label className="block text-[#5c4733] text-xs mb-1.5">
              パスワード
              <span className="text-[#5c4733] ml-1">— 空白で公開ルーム</span>
            </label>
            <input
              type="text"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              maxLength={20}
              placeholder="設定しない場合は空白のまま"
              className="w-full bg-[#fffaf0] text-[#4a3524] placeholder-[#8a7050] rounded-lg px-3 py-2 text-sm border-2 border-[#4a3524] focus:border-[#d8a01a] focus:outline-none"
            />
          </div>

          {createNg && (
            <p className="text-[#c0392f] text-xs leading-relaxed">{createNg}</p>
          )}

          <button
            type="button"
            disabled={!!createNg}
            onClick={() =>
              onCreateRoom(
                createName.trim() || generateRandomName(),
                createSettings,
                maxPlayers,
                password.trim() || undefined,
              )
            }
            className="w-full py-3 bg-[#2f8c43] hover:bg-[#246b33] active:scale-95 text-[#fffaf0] font-bold rounded-xl transition-all"
          >
            ルームを作成する
          </button>
        </div>
      )}

      {/* Join tab — room list + code fallback */}
      {activeTab === 'join' && (
        <div className="space-y-4">
          {/* Primary: room list */}
          <Link
            href="/online/rooms"
            className="flex items-center justify-between w-full px-4 py-4 bg-[#3069ac] hover:bg-[#245685] active:scale-95 text-white font-bold rounded-xl border-2 border-[#4a3524] transition-all"
          >
            <span>募集中のルーム一覧を見る</span>
            <span className="text-xl">→</span>
          </Link>

          <div className="flex items-center gap-3 text-[#5c4733] text-xs">
            <div className="flex-1 h-px bg-[#fffaf0]" />
            コードで直接入る
            <div className="flex-1 h-px bg-[#fffaf0]" />
          </div>

          {/* Fallback: join by code */}
          <div>
            <label className="block text-[#5c4733] text-xs mb-1.5">ルームコード</label>
            <input
              type="text"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value.toUpperCase().slice(0, 6))}
              placeholder="例: ABC123"
              className="w-full bg-[#fffaf0] text-[#4a3524] placeholder-[#8a7050] rounded-lg px-3 py-2 text-sm border-2 border-[#4a3524] focus:border-[#d8a01a] focus:outline-none font-mono tracking-widest text-center text-lg"
            />
          </div>

          <div>
            <label className="block text-[#5c4733] text-xs mb-1.5">あなたの名前</label>
            <input
              type="text"
              value={joinName}
              onChange={(e) => setJoinName(e.target.value)}
              maxLength={16}
              placeholder="名前を入力..."
              className="w-full bg-[#fffaf0] text-[#4a3524] placeholder-[#8a7050] rounded-lg px-3 py-2 text-sm border-2 border-[#4a3524] focus:border-[#d8a01a] focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[#5c4733] text-xs mb-1.5">
              パスワード<span className="ml-1">— ある部屋だけ</span>
            </label>
            <input
              type="text"
              value={joinPassword}
              onChange={(e) => setJoinPassword(e.target.value)}
              maxLength={20}
              placeholder="なければ空白のまま"
              className="w-full bg-[#fffaf0] text-[#4a3524] placeholder-[#8a7050] rounded-lg px-3 py-2 text-sm border-2 border-[#4a3524] focus:border-[#d8a01a] focus:outline-none"
            />
          </div>

          {joinNg && (
            <p className="text-[#c0392f] text-xs leading-relaxed">{joinNg}</p>
          )}

          <button
            type="button"
            onClick={() =>
              joinCode.length >= 4 &&
              onJoinRoom(joinCode, joinName.trim() || generateRandomName(), joinPassword.trim() || undefined)
            }
            disabled={joinCode.length < 4 || !!joinNg}
            className="w-full py-3 bg-[#fdeec9] hover:bg-[#fdeec9] active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed text-[#4a3524] font-bold rounded-xl transition-all"
          >
            コードで参加する
          </button>
        </div>
      )}
    </div>
  );
}
