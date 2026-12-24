'use client';

import { useEffect, useState, useCallback, useRef, Dispatch, SetStateAction } from 'react';
import { Icon } from '@/components/Icon';
import { useRouter, useParams } from 'next/navigation';
import type { GameState, Room, GameSettings, PlayerSetupConfig } from '@/types/game';
import { initializeGame } from '@/lib/gameLogic';
import { useGame } from '@/hooks/useGame';
import {
  isSupabaseEnabled,
  getRoom,
  subscribeToRoom,
  updateGameState,
  finishRoom,
} from '@/lib/supabase';
import GameBoard from '@/components/GameBoard';
import RoundEndScreen from '@/components/RoundEndScreen';
import GameEndScreen from '@/components/GameEndScreen';
import SoundToggle from '@/components/SoundToggle';
import RulesSheet from '@/components/RulesSheet';
import { rememberPlayerId, recallPlayerId } from '@/lib/playerId';
import { leaveGame, leaveWaiting, useAwaySeats, useMySeat } from '@/lib/seats';

// ─── Page component ───────────────────────────────────────────────────────────

export default function OnlineRoomPage() {
  const router = useRouter();
  const params = useParams();
  const roomId = params?.roomId as string | undefined;

  const [room, setRoom] = useState<Room | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const playerIdRef = useRef<string>('');
  if (!playerIdRef.current) {
    // このタブ → ブラウザ全体 の順に探す。別タブで開いても席に戻れるように。
    playerIdRef.current =
      recallPlayerId() || `player-${Math.random().toString(36).slice(2, 9)}`;
  }
  const playerId = playerIdRef.current;

  // ── Fetch initial room data ─────────────────────────────────────────────
  useEffect(() => {
    if (!roomId) {
      setError('ルームIDが無効です。');
      setLoading(false);
      return;
    }
    if (!isSupabaseEnabled) {
      setError('オンライン機能が設定されていません。');
      setLoading(false);
      return;
    }

    let subscription: { unsubscribe: () => void } | null = null;

    async function fetchRoom() {
      try {
        const fetchedRoom = await getRoom(roomId!);
        if (!fetchedRoom) {
          setError('ルームが見つかりません。');
          setLoading(false);
          return;
        }
        setRoom(fetchedRoom);
        setLoading(false);

        subscription = subscribeToRoom(roomId!, (updatedRoom) => {
          setRoom(updatedRoom);
        });
      } catch (err) {
        console.error('[OnlineRoomPage] fetchRoom error:', err);
        setError('ルームの読み込みに失敗しました。');
        setLoading(false);
      }
    }

    fetchRoom();

    return () => {
      subscription?.unsubscribe();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [roomId]);

  const joined = !!room?.players.some((p) => p.id === playerId);
  useMySeat(roomId ?? '', playerId, joined);
  const awaySeats = useAwaySeats(room?.players ?? [], room?.away ?? {}, playerId);

  if (loading) {
    return (
      <div className="min-h-screen felt-table flex items-center justify-center">
        <div className="text-[#5c4733] text-lg animate-pulse">読み込み中…</div>
      </div>
    );
  }

  if (error || !room) {
    return (
      <div className="min-h-screen felt-table flex items-center justify-center p-4">
        <div className="glass p-8 max-w-sm w-full text-center">
          <Icon name="warn" size={40} className="mx-auto mb-4" />
          <p className="text-[#4a3524] mb-6">{error ?? 'ルームが見つかりません。'}</p>
          <button
            onClick={() => router.push('/online')}
            className="btn-primary w-full"
          >
            ロビーへ戻る
          </button>
        </div>
      </div>
    );
  }

  // ── Waiting lobby (game not started yet) ───────────────────────────────
  if (!room.gameState || room.status === 'waiting') {
    return (
      <WaitingRoom
        room={room}
        playerId={playerId}
        onStartGame={async (setStartError, setStarting) => {
          setStartError(null);
          setStarting(true);
          try {
            const humanConfigs: PlayerSetupConfig[] = room.players.map((rp) => ({
              name: rp.name,
              type: 'human',
              cpuDifficulty: 'normal',
            }));
            const cpuCount = Math.max(0, room.maxPlayers - room.players.length);
            const cpuConfigs: PlayerSetupConfig[] = Array.from({ length: cpuCount }, (_, i) => ({
              name: `CPU ${i + 1}`,
              type: 'cpu',
              cpuDifficulty: 'normal',
            }));
            const state = initializeGame(room.settings, [...humanConfigs, ...cpuConfigs]);
            const result = await updateGameState(room.id, state);
            if (!result.ok) {
              if (result.errorCode === 'PERMISSION_DENIED') {
                setStartError('Firebaseの書き込み権限がありません。セキュリティルールを確認してください。');
              } else {
                setStartError(`ゲームの開始に失敗しました (${result.errorCode ?? 'unknown'})。`);
              }
            }
          } catch (err) {
            console.error('[WaitingRoom] onStartGame error:', err);
            setStartError('ゲームの開始中にエラーが発生しました。');
          } finally {
            setStarting(false);
          }
        }}
        awaySeats={awaySeats}
        onLeave={() => {
          void leaveWaiting(room.id, playerId);
          router.push('/online');
        }}
      />
    );
  }

  // ── Active game ────────────────────────────────────────────────────────
  // 部屋の人でなければ、だれかの席に座らせずに断る
  const playerIndex = room.players.findIndex((rp) => rp.id === playerId);
  if (playerIndex < 0 || playerIndex >= room.gameState.players.length) {
    return (
      <div className="min-h-screen felt-table flex items-center justify-center p-4">
        <div className="glass p-8 max-w-sm w-full text-center">
          <p className="text-[#4a3524] mb-6">この部屋の対戦は、もう始まっています。</p>
          <button onClick={() => router.push('/online')} className="btn-primary w-full">
            ロビーへ戻る
          </button>
        </div>
      </div>
    );
  }

  return (
    <ActiveOnlineGame
      initialState={room.gameState}
      humanPlayerIndex={playerIndex}
      playerId={playerId}
      roomId={room.id}
      awaySeats={awaySeats}
      onReturnToLobby={() => {
        void leaveGame(room.id, playerId);
        router.push('/online');
      }}
    />
  );
}

// ─── Waiting room lobby ───────────────────────────────────────────────────────

interface WaitingRoomProps {
  room: Room;
  playerId: string;
  onStartGame: (
    setError: Dispatch<SetStateAction<string | null>>,
    setStarting: Dispatch<SetStateAction<boolean>>,
  ) => void;
  awaySeats: number[];
  onLeave: () => void;
}

function WaitingRoom({ room, playerId, onStartGame, awaySeats, onLeave }: WaitingRoomProps) {
  const isHost = room.players.find((p) => p.id === playerId)?.isHost ?? false;
  const [startError, setStartError] = useState<string | null>(null);
  const [isStarting, setIsStarting] = useState(false);

  return (
    <div className="min-h-screen felt-table flex flex-col items-center justify-center p-4">
      <div className="glass p-6 max-w-sm w-full">
        {/* Room code */}
        <div className="text-center mb-6">
          <p className="text-[#5c4733] text-xs mb-1">ルームコード</p>
          <div className="text-4xl font-mono font-bold text-[#5c4733] tracking-widest">
            {room.code}
          </div>
          <p className="text-[#5c4733] text-xs mt-1">友達にこのコードを共有してください</p>
        </div>

        {/* Players list */}
        <div className="mb-4">
          <p className="text-[#5c4733] text-xs uppercase tracking-wider mb-2">
            参加者 {room.players.length} / {room.maxPlayers}人
          </p>
          <div className="space-y-1.5">
            {room.players.map((p, seat) => (
              <div
                key={p.id}
                className="flex items-center gap-2 bg-[#fffaf0] rounded-lg px-3 py-2"
              >
                <Icon name={p.isHost ? 'crown' : 'user'} size={14} />
                <span className="text-[#4a3524] text-sm flex-1">{p.name}</span>
                {awaySeats.includes(seat) && <span className="text-xs text-[#5c4733]">切断中</span>}
                {p.id === playerId && (
                  <span className="text-xs text-[#5c4733]">あなた</span>
                )}
              </div>
            ))}
            {/* CPU placeholder slots */}
            {Array.from({ length: room.maxPlayers - room.players.length }).map((_, i) => (
              <div
                key={`cpu-${i}`}
                className="flex items-center gap-2 bg-[#fffaf0] rounded-lg px-3 py-2 opacity-50 border-2 border-dashed border-[#4a3524]"
              >
                <Icon name="cpu" size={14} />
                <span className="text-[#5c4733] text-sm flex-1">CPU {i + 1}（自動補完）</span>
              </div>
            ))}
          </div>
        </div>

        {/* Settings summary */}
        <div className="bg-[#fdeec9] rounded-xl px-4 py-3 mb-6 text-xs text-[#5c4733] space-y-1">
          <p>ラウンド数: <span className="text-[#4a3524]">{room.settings.rounds}回</span></p>
          <p>
            同数字ペナルティ:{' '}
            <span className="text-[#4a3524]">
              {room.settings.penaltyOnSameNumber ? 'あり' : 'なし'}
            </span>
          </p>
        </div>

        {startError && (
          <div className="mb-3 bg-[#e68078] border-2 border-[#4a3524] rounded-xl px-4 py-2 text-[#5c4733] text-sm text-center">
            {startError}
          </div>
        )}

        <div className="space-y-2">
          {isHost && (
            <button
              onClick={() => onStartGame(setStartError, setIsStarting)}
              disabled={isStarting}
              className="w-full py-3 bg-[#ffd277] hover:bg-[#ffdf9c] active:scale-95 disabled:opacity-60 disabled:cursor-not-allowed text-[#4a3524] font-bold rounded-xl transition-all"
            >
              {isStarting
                ? '開始中…'
                : `ゲームを開始する (${room.players.length + Math.max(0, room.maxPlayers - room.players.length)}人)`}
            </button>
          )}
          {!isHost && (
            <p className="text-center text-[#5c4733] text-sm py-2 animate-pulse">
              ホストがゲームを開始するのを待っています…
            </p>
          )}
          <button
            onClick={onLeave}
            className="w-full py-2 text-[#5c4733] hover:text-[#4a3524] text-sm transition-colors"
          >
            退出する
          </button>
        </div>
      </div>
    </div>
  );
}

// ─── Active online game ───────────────────────────────────────────────────────

interface ActiveOnlineGameProps {
  initialState: GameState;
  humanPlayerIndex: number;
  playerId: string;
  roomId: string;
  awaySeats: number[];
  onReturnToLobby: () => void;
}

function ActiveOnlineGame({
  initialState,
  humanPlayerIndex,
  playerId,
  roomId,
  awaySeats,
  onReturnToLobby,
}: ActiveOnlineGameProps) {
  const { state, isAnimating, flippingCard, performAction, startNextRound, resetGame } =
    useGame(initialState, { playerId, roomId, seat: humanPlayerIndex, awaySeats });

  // あそびかた。遊んでいる最中にも開けるようにしておく
  const [showRules, setShowRules] = useState(false);

  // Mark room as finished when game ends so it disappears from the room list
  useEffect(() => {
    if (state.phase === 'game_end') {
      finishRoom(roomId).catch(console.error);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state.phase]);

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
      {/* Top bar */}
      <div className="sticky top-0 z-30 flex items-center justify-between px-4 py-2 bg-[#fdeec9] border-b border-[#4a3524]">
        <div className="flex items-center gap-2">
          <span className="text-[#4a3524] font-bold text-lg hidden sm:block">
            ぶたのしっぽ
          </span>
          <span className="text-[#5c4733] text-xs bg-[#82b57e] px-2 py-0.5 rounded-full">
            オンライン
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
            onClick={onReturnToLobby}
            className="btn-secondary text-xs px-3 py-1.5"
          >
            退出
          </button>
        </div>
      </div>

      <RulesSheet
        open={showRules}
        onClose={() => setShowRules(false)}
        sameNumberPenalty={state.settings.penaltyOnSameNumber}
      />

      {awaySeats.length > 0 && state.phase !== 'game_end' && (
        <p role="status" className="shrink-0 bg-[#ffd277] text-[#4a3524] text-xs text-center px-3 py-1">
          {awaySeats.map((i) => state.players[i]?.name).filter(Boolean).join('、')}がいないので、CPUが代わりに打ちます
        </p>
      )}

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

      {state.phase === 'round_end' && (
        <RoundEndScreen state={state} onNextRound={startNextRound} />
      )}

      {state.phase === 'game_end' && (
        <GameEndScreen
          state={state}
          humanPlayerIndex={humanPlayerIndex}
          onPlayAgain={resetGame}
          onReturnToMenu={onReturnToLobby}
        />
      )}
    </div>
  );
}
