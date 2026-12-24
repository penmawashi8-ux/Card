'use client';

import { useEffect, useRef, useState } from 'react';
import type { GameState, Suit } from '@/types/game';
import { canPlayCard } from '@/lib/gameLogic';
import { CardComponent } from './CardComponent';
import TrickArea from './TrickArea';
import DrawPile from './DrawPile';
import SuitPicker from './SuitPicker';
import SoundToggle from './SoundToggle';
import RulesSheet from './RulesSheet';
import Icon from './Icon';

interface GameBoardProps {
  state: GameState;
  humanPlayerIndex: number;
  onPlayCard: (cardId: string) => void;
  onDeclareJokerSuit: (suit: Suit) => void;
  onDeclarePageOne: () => void;
  isOnline?: boolean;
  myPlayerId?: string;
}

export default function GameBoard({
  state,
  humanPlayerIndex,
  onPlayCard,
  onDeclareJokerSuit,
  onDeclarePageOne,
}: GameBoardProps) {
  // あそびかた。遊んでいる最中にも開けるようにしておく
  const [showRules, setShowRules] = useState(false);

  const currentPlayer = state.players[state.currentPlayerIndex];
  const human = state.players[humanPlayerIndex];
  const isHumanTurn =
    currentPlayer.type === 'human' &&
    state.currentPlayerIndex === humanPlayerIndex;

  const canPlay =
    isHumanTurn &&
    (state.phase === 'leading' || state.phase === 'following');
  const isLeading = state.phase === 'leading';

  // 手札が多いと、出せる札が画面の外に隠れる。引いてきた札は右はしに付くので、
  // 見えている札が全部薄く、何も押せないように見えてしまう。
  // 自分の番で出せる札が1枚も見えていなければ、見えるところまで動かす。
  const handRef = useRef<HTMLDivElement>(null);
  const handSize = human.hand.length;
  useEffect(() => {
    const strip = handRef.current;
    if (!canPlay || !strip) return;
    const cards = [...strip.querySelectorAll<HTMLElement>('[role="button"]')];
    if (!cards.length) return;
    const box = strip.getBoundingClientRect();
    const seen = cards.some((el) => {
      const r = el.getBoundingClientRect();
      return r.left >= box.left - 2 && r.right <= box.right + 2;
    });
    if (seen) return;
    const r = cards[0].getBoundingClientRect();
    strip.scrollBy({ left: r.left - box.left - (box.width - r.width) / 2, behavior: 'smooth' });
  }, [canPlay, handSize, state.currentTrick]);

  const showPageOneButton =
    state.phase === 'page_one_pending' &&
    state.currentPlayerIndex === humanPlayerIndex;

  const showSuitPicker =
    state.phase === 'joker_suit_declare' && isHumanTurn;

  const opponents = state.players
    .map((p, i) => ({ player: p, idx: i }))
    .filter(({ idx }) => idx !== humanPlayerIndex);

  return (
    <div className="h-full flex flex-col felt-table overflow-hidden select-none">

      {/* ── Top bar ─────────────────────────────────────────────── */}
      <div className="shrink-0 flex items-center justify-between px-3 py-1.5 bg-[#fdeec9] gap-2">
        <span className="text-[#5c4733] text-xs font-mono shrink-0">
          R<span className="text-[#5c4733] font-bold">{state.round}</span>/{state.totalRounds}
        </span>
        <span className={`text-xs font-medium text-center truncate flex-1 ${isHumanTurn ? 'text-[#5c4733]' : 'text-[#4a3524]'}`}>
          {state.message}
        </span>
        <SoundToggle />
        {/* 遊んでいる最中でもルールを読めるように */}
        <button
          type="button"
          onClick={() => setShowRules(true)}
          aria-label="あそびかた"
          title="あそびかた"
          className="shrink-0 text-[#4a3524] px-1.5 py-1"
        >
          <Icon name="help" size={17} />
        </button>
      </div>

      <RulesSheet
        open={showRules}
        onClose={() => setShowRules(false)}
        banJokerWin={state.settings.banJokerWin}
        autoPageOne={state.settings.autoPageOne}
      />

      {/* ── Opponents ───────────────────────────────────────────── */}
      <div className="shrink-0 flex justify-around items-center px-2 py-1.5 gap-1 bg-[#fffaf0]">
        {opponents.map(({ player: p, idx }) => {
          const isCurrent = state.currentPlayerIndex === idx;
          return (
            <div
              key={idx}
              className={`flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold transition-all ${
                isCurrent
                  ? 'bg-[#ffd277] text-[#4a3524] border-2 border-[#4a3524]'
                  : 'glass text-[#4a3524]'
              }`}
            >
              {isCurrent && (
                <span className="w-1.5 h-1.5 rounded-full bg-[#fff3d6] animate-pulse shrink-0" />
              )}
              <span className="truncate max-w-[5rem]">{p.name}</span>
              <span
                className={`px-1.5 py-0.5 rounded-full text-[10px] shrink-0 ${
                  isCurrent ? 'bg-[#fff3d6]' : 'bg-[#fdeec9]'
                }`}
              >
                {p.hand.length}枚
              </span>
              {p.pageOneDeclared && (
                <span className="bg-[#c55220] text-[#fffaf0] px-1 rounded text-[10px] font-bold shrink-0">
                  P1
                </span>
              )}
              <span className="text-[10px] opacity-60 shrink-0">
                {p.score > 0 ? '+' : ''}{p.score}
              </span>
            </div>
          );
        })}
      </div>

      {/* ── Center: trick + draw pile ────────────────────────────── */}
      <div className="flex-1 flex items-center justify-center gap-4 px-3 py-2 min-h-0">
        <TrickArea
          trick={state.currentTrick}
          players={state.players}
          phase={state.phase}
        />
        <DrawPile
          drawCount={state.drawPile.length}
          discardCount={state.discardPile.length}
          isDrawing={state.phase === 'auto_drawing'}
        />
      </div>

      {/* ── Human player ─────────────────────────────────────────── */}
      <div className="shrink-0 bg-[#fdeec9] px-3 pt-2 pb-3">
        {/* Info row */}
        <div className="flex items-center justify-between mb-1.5">
          <div
            className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-sm font-semibold transition-all ${
              isHumanTurn
                ? 'bg-[#ffd277] text-[#4a3524] border-2 border-[#4a3524]'
                : 'glass text-[#4a3524]'
            }`}
          >
            {isHumanTurn && (
              <span className="w-1.5 h-1.5 rounded-full bg-[#fff3d6] animate-pulse" />
            )}
            <span>{human.name}</span>
            <span
              className={`text-xs px-1.5 py-0.5 rounded-full ${
                isHumanTurn ? 'bg-[#fff3d6]' : 'bg-[#fffaf0]'
              }`}
            >
              {human.hand.length}枚
            </span>
            {human.pageOneDeclared && (
              <span className="bg-[#c55220] text-[#fffaf0] px-1 py-0.5 rounded text-xs font-bold">
                P1
              </span>
            )}
          </div>
          <span className="text-xs text-[#5c4733]">
            スコア:{' '}
            <span
              className={`font-bold ${
                human.score >= 0 ? 'text-[#5c4733]' : 'text-[#5c4733]'
              }`}
            >
              {human.score > 0 ? '+' : ''}
              {human.score}
            </span>
          </span>
        </div>

        {/* Page One button */}
        {showPageOneButton && (
          <button
            type="button"
            onClick={onDeclarePageOne}
            className="w-full mb-2 py-2 bg-[#c55220] hover:bg-[#a8471a] active:scale-95 text-[#fffaf0] font-bold text-base rounded-xl transition-all shadow-lg "
          >
            ページワン！宣言
          </button>
        )}

        {/* Hand */}
        <div ref={handRef} className="flex gap-1.5 overflow-x-auto pb-0.5">
          {human.hand.length === 0 ? (
            <div className="text-[#5c4733] text-sm py-3 w-full text-center">
              手札なし
            </div>
          ) : (
            human.hand.map((card) => {
              const isPlayable =
                canPlay &&
                (isLeading || canPlayCard(card, state.currentTrick));
              return (
                <CardComponent
                  key={card.id}
                  card={card}
                  size="sm"
                  onClick={isPlayable ? () => onPlayCard(card.id) : undefined}
                  disabled={canPlay && !isPlayable}
                  highlight={isPlayable}
                  className="shrink-0"
                />
              );
            })
          )}
        </div>
      </div>

      {/* ── Overlays ────────────────────────────────────────────── */}
      {showSuitPicker && <SuitPicker onSelect={onDeclareJokerSuit} />}
    </div>
  );
}
