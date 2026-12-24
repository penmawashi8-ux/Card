// オンライン対戦の「席に人がいるか」。
//
// だれかが抜けたり電波が切れたりすると、その人の番でゲームが止まってしまう。
// そこで部屋のデータに away（席を外している人）を持たせ、
// いない人の番は CPU が代わりに打つ。戻ってきたら、また自分で打てる。

import { useEffect, useState } from 'react';
import { ref, set, onValue, onDisconnect, runTransaction, serverTimestamp } from 'firebase/database';
import { getDb, roomPath } from '@/lib/firebase';
import type { GameState, OnlinePlayer } from '@/types/game';

/** 電波が切れただけなら、これだけ待ってから CPU に代わる */
const GRACE_MS = 20_000;

/** 自分から退出したしるし。待たずに代わる */
const LEFT = 1;

export type Away = Record<string, number>;

/** 席にいる間よぶ。つながるたびに「いる」と書き、切れたらサーバーが「いない」と書く */
export function useMySeat(roomId: string, playerId: string, joined: boolean): void {
  useEffect(() => {
    const database = getDb();
    if (!database || !joined) return;
    const mine = ref(database, `${roomPath(roomId)}/away/${playerId}`);
    const stop = onValue(ref(database, '.info/connected'), (snap) => {
      if (snap.val() !== true) return;
      onDisconnect(mine).set(serverTimestamp())
        .then(() => set(mine, null))
        .catch((err) => console.error('[seats]', err));
    });
    // ブラウザの「戻る」などでこの画面だけ閉じたとき。つながりは残るので自分で書く
    return () => {
      stop();
      set(mine, serverTimestamp()).catch(() => {});
    };
  }, [roomId, playerId, joined]);
}

/** 対戦の途中で抜ける */
export async function leaveGame(roomId: string, playerId: string): Promise<void> {
  const database = getDb();
  if (!database) return;
  const mine = ref(database, `${roomPath(roomId)}/away/${playerId}`);
  try {
    await onDisconnect(mine).cancel();
    await set(mine, LEFT);
  } catch (err) {
    console.error('[seats] leaveGame:', err);
  }
}

/** 待合室から抜ける。部屋を作った人が抜けたら次の人に引きつぎ、だれもいなければ部屋を閉じる */
export async function leaveWaiting(roomId: string, playerId: string): Promise<void> {
  const database = getDb();
  if (!database) return;
  try {
    await onDisconnect(ref(database, `${roomPath(roomId)}/away/${playerId}`)).cancel();
    const result = await runTransaction(ref(database, `${roomPath(roomId)}/players`), (now) => {
      if (!now) return now;
      const rest = (Object.values(now) as OnlinePlayer[]).filter((p) => p && p.id !== playerId);
      if (rest.length && !rest.some((p) => p.isHost)) rest[0] = { ...rest[0], isHost: true };
      return rest;
    });
    if (!result.snapshot.exists()) await set(ref(database, `${roomPath(roomId)}/status`), 'finished');
  } catch (err) {
    console.error('[seats] leaveWaiting:', err);
  }
}

/** 部屋に自分を足す。2人が同時に入っても、どちらかが消えないようにする。満員なら null */
export async function addPlayer(roomId: string, player: OnlinePlayer, max: number): Promise<OnlinePlayer[] | null> {
  const database = getDb();
  if (!database) return null;
  const result = await runTransaction(ref(database, `${roomPath(roomId)}/players`), (now) => {
    const list = (now ? Object.values(now) : []) as OnlinePlayer[];
    if (list.some((p) => p.id === player.id)) return list;
    return list.length >= max ? undefined : [...list, player];
  });
  return result.committed ? (Object.values(result.snapshot.val() ?? {}) as OnlinePlayer[]) : null;
}

/** いま CPU が代わりに打つ席の番号。自分の席は入れない */
export function useAwaySeats(players: OnlinePlayer[], away: Away, playerId: string): number[] {
  const [gone, setGone] = useState<string[]>([]);
  const key = players.map((p) => `${p.id}=${away[p.id] ?? ''}`).join('&');
  useEffect(() => {
    const out = players.filter((p) => p.id !== playerId && away[p.id]);
    const left = out.filter((p) => away[p.id] === LEFT).map((p) => p.id);
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setGone((prev) => out.filter((p) => left.includes(p.id) || prev.includes(p.id)).map((p) => p.id));
    if (left.length === out.length) return;
    const timer = setTimeout(() => setGone(out.map((p) => p.id)), GRACE_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key, playerId]);
  return players.flatMap((p, i) => (gone.includes(p.id) ? [i] : []));
}

/** その席を CPU が打つか */
export function isCpuSeat(state: GameState, seat: number, awaySeats: number[]): boolean {
  return state.players[seat].type === 'cpu' || awaySeats.includes(seat);
}

/**
 * CPU の手や札引きは、画面を開いている全員のところで動く。全員が同時に書くと
 * 食いちがうので、席番号のいちばん小さい人だけがすぐ動き、ほかの人は少し待つ。
 * その人の画面が固まっていたときだけ、代わりに進める。
 */
export function driverWait(state: GameState, mySeat: number | undefined, awaySeats: number[]): number {
  if (mySeat === undefined) return 0;
  const first = state.players.findIndex((_, i) => !isCpuSeat(state, i, awaySeats));
  return first === mySeat || first < 0 ? 0 : 3000;
}

/** 参加できないわけを画面に出すためのエラー */
export class JoinError extends Error {
  name = 'JoinError';
}
