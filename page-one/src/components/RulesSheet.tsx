'use client';

import { useEffect } from 'react';

/**
 * あそびかた。
 *
 * 説明が設定画面の「ルール概要」にしか無く、始まってしまうと
 * 「ジョーカーって最後に出していいんだっけ」を確かめる先が無かった。
 * 同じ中身をゲーム中の「？」からも開けるようにする。
 */

type Section = { title: string; lines: string[] };

const SECTIONS: Section[] = [
  {
    title: 'ひとことで言うと',
    lines: [
      '場に出たカードと同じマークを出し合い、いちばん強い札を出した人が次の親になります。' +
        '手札を先に0枚にした人がそのラウンドの勝ちです。',
    ],
  },
  {
    title: 'はじめの形',
    lines: [
      '52枚にジョーカー1枚を足した53枚を使います。',
      '1人4枚ずつ配り、残りは山札になります。',
    ],
  },
  {
    title: '1周の流れ',
    lines: [
      '親が好きな札を1枚出します。この札のマークが、その周のマークになります。',
      'ほかの人は同じマークの札を1枚出します。',
      '全員が出し終わったら、いちばん強い札を出した人の勝ちです。その人が次の親になります。',
    ],
  },
  {
    title: 'カードの強さ',
    lines: [
      '同じマークの中では、弱いほうから 2・3・4・5・6・7・8・9・10・J・Q・K・A の順です。Aがいちばん強く、2がいちばん弱い札です。',
      'ジョーカーはどの札よりも強く、マークに関係なく出せます。',
    ],
  },
  {
    title: '出せる札が無いとき',
    lines: [
      'そのマークの札もジョーカーも持っていないときは、山札から引きます。',
      '出せる札を引くまで引き続け、引けたらそれを出します。山札が尽きたら、捨て札をまぜ直して使います。',
    ],
  },
  {
    title: 'ジョーカー',
    lines: [
      'どのマークの周でも出せて、必ずその周に勝ちます。',
      'ジョーカーで勝ったら、次の周のマークを自分で決められます。',
    ],
  },
  {
    title: '「ページワン！」',
    lines: [
      '手札が残り1枚になったら「ページワン！」を宣言します。',
      '宣言を忘れたまま次へ進んでしまうと、罰として山札から5枚引くことになります。',
      '設定で自動宣言にしておけば、押し忘れても罰は起きません。',
    ],
  },
  {
    title: '勝ち',
    lines: [
      '手札を先に0枚にした人がそのラウンドの勝ちです。',
      '決めたラウンド数だけ繰り返し、合計の成績で順位を決めます。',
    ],
  },
  {
    title: 'こつ',
    lines: [
      'Aを握っていると強い周を取れますが、親になった周でマークを選ばされます。' +
        '手札が1色に寄っているなら、早めにAを切って自分の得意なマークに持ち込むほうが楽です。',
      '出せない札ばかりだと山札から引かされて手札が増えます。' +
        'マークがかたよってきたら、弱い札でもいいので手持ちのマークを散らしておきます。',
    ],
  },
];

export default function RulesSheet({
  open,
  onClose,
  banJokerWin,
  autoPageOne,
}: {
  open: boolean;
  onClose: () => void;
  /** ジョーカー上がり禁止を入れているか */
  banJokerWin?: boolean;
  /** 「ページワン！」の自動宣言を入れているか */
  autoPageOne?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const notes: string[] = [];
  if (banJokerWin) notes.push('ジョーカーでは上がれません。最後の1枚にジョーカーを出すと、山札から2枚引かされます。');
  if (autoPageOne) notes.push('「ページワン！」は自動で宣言されます。押し忘れの罰はありません。');

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[rgba(74,53,36,0.55)] p-4"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label="あそびかた"
        className="w-full max-w-md max-h-[86vh] overflow-y-auto rounded-2xl bg-[#fdeec9] border-[3px] border-[#4a3524] p-5 text-[#4a3524]"
        style={{ boxShadow: '6px 6px 0 #4a3524' }}
        onClick={e => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-bold">あそびかた</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="あそびかたを閉じる"
            className="btn-secondary text-xs px-3 py-1.5"
          >
            閉じる
          </button>
        </div>

        {notes.length > 0 && (
          <div className="mb-4 rounded-xl border-2 border-[#4a3524] bg-[#ffd277] px-3 py-2 text-sm">
            <p className="font-bold mb-1">いまの設定</p>
            {notes.map(n => (
              <p key={n} className="leading-relaxed">{n}</p>
            ))}
          </div>
        )}

        <div className="space-y-4">
          {SECTIONS.map(sec => (
            <div key={sec.title}>
              <p className="font-bold text-sm mb-1 border-l-[5px] border-[#4a3524] pl-2">
                {sec.title}
              </p>
              {sec.lines.map((line, i) => (
                <p key={i} className="text-sm leading-relaxed text-[#5c4733] mb-1">
                  {line}
                </p>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
