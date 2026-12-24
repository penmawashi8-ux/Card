'use client';

import { useState, useId } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { GameSettings } from '@/types/game';
import { RoomLobby } from '@/components/RoomLobby';
import { isFirebaseEnabled, createRoom, joinRoom } from '@/lib/firebase';
import { JoinError } from '@/lib/seats';
import { rememberPlayerId, recallPlayerId } from '@/lib/playerId';

export default function OnlinePage() {
  const router = useRouter();
  const hostId = useId();
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function handleCreateRoom(playerName: string, settings: GameSettings, password?: string) {
    setErrorMsg(null);
    setLoading(true);
    try {
      const playerConfig = [{ name: playerName, type: 'human' as const }];
      const room = await createRoom(hostId, settings, playerConfig, password);
      if (!room) {
        setErrorMsg('ルームの作成に失敗しました。もう一度お試しください。');
        return;
      }
      rememberPlayerId(hostId);
      router.push(`/online/${room.id}`);
    } catch (err) {
      console.error('[OnlinePage] createRoom error:', err);
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(`ルームの作成中にエラーが発生しました。\n${msg}`);
    } finally {
      setLoading(false);
    }
  }

  async function handleJoinRoom(code: string, playerName: string, password?: string) {
    setErrorMsg(null);
    setLoading(true);
    try {
      const playerId = `player-${Math.random().toString(36).slice(2, 9)}`;
      const room = await joinRoom(code, playerId, playerName, password);
      if (!room) {
        setErrorMsg('ルームが見つかりません。コードを確認してください。');
        return;
      }
      rememberPlayerId(playerId);
      router.push(`/online/${room.id}`);
    } catch (err) {
      if (err instanceof JoinError) {
        setErrorMsg(err.message);
        return;
      }
      console.error('[OnlinePage] joinRoom error:', err);
      const msg = err instanceof Error ? err.message : String(err);
      setErrorMsg(`ルームへの参加中にエラーが発生しました。\n${msg}`);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen felt-table flex flex-col items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link
          href="/"
          className="inline-flex items-center gap-1 text-[#5c4733] hover:text-[#4a3524] text-sm mb-6 transition-colors"
        >
          ← ホームへ戻る
        </Link>

        <div className="text-center mb-6">
          <h1 className="text-2xl font-bold text-[#4a3524] mb-1">オンライン対戦</h1>
          <p className="text-[#5c4733] text-sm">ルームコードを共有して友達と遊ぼう</p>
        </div>

        {errorMsg && (
          <div className="mb-4 bg-[#e68078] border-2 border-[#4a3524] rounded-xl px-4 py-3 text-[#5c4733] text-sm text-center whitespace-pre-wrap break-all">
            {errorMsg}
          </div>
        )}

        {loading && (
          <div className="mb-4 bg-[#fdeec9] rounded-xl px-4 py-3 text-[#5c4733] text-sm text-center animate-pulse">
            処理中…
          </div>
        )}

        <RoomLobby
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          isFirebaseEnabled={isFirebaseEnabled}
        />
      </div>
    </div>
  );
}
