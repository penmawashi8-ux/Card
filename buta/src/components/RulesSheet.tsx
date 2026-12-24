'use client';

import { useEffect } from 'react';

/**
 * あそびかた。
 *
 * これまで説明は設定画面の「かんたんルール」だけで、ゲームが始まると
 * 「マークが同じだとダメなんだっけ、数字だっけ」を確かめる先が無かった。
 * 同じ中身をゲーム中の「？」からも開けるようにする。
 */

type Section = { title: string; lines: (string | JSX.Element)[] };

const SECTIONS: Section[] = [
  {
    title: 'ひとことで言うと',
    lines: [
      '円に並べたカードを1枚ずつめくって中央に重ねていき、' +
        '前のカードとマークがぶつかった人が、たまった山を全部引き取ります。' +
        '最後に手札がいちばん少ない人の勝ちです。',
    ],
  },
  {
    title: 'はじめの形',
    lines: [
      'トランプ52枚を裏向きのまま、輪になるように並べます。この輪が「ぶたのしっぽ」です。',
      '中央には何も置かれていません。ここに札を重ねていきます。',
    ],
  },
  {
    title: '自分の番にすること',
    lines: [
      '輪から好きな1枚をめくり、中央に重ねます。どれをめくるかは自由です。',
      'めくった札が、いま中央のいちばん上にある札と同じマークだったら失敗。中央の山をすべて自分の手札として引き取ります。',
      'ちがうマークなら何も起きません。次の人の番です。',
    ],
  },
  {
    title: '手札から出す',
    lines: [
      '引き取った札は自分の手札になります。中身は自分に見えているので、' +
        '輪からめくるかわりに、手札から安全な札を出すこともできます。',
      '出せる札に決まりはありません。ただしマークがぶつかれば、輪からめくったときと同じように山を引き取ります。' +
        '中身が見えているぶん、安全な札を選んで出せるのが手札の強みです。',
    ],
  },
  {
    title: '終わりと勝ち',
    lines: [
      '輪のカードが無くなったらラウンド終了です。',
      '手札の枚数がそのまま点になり、少ないほど上位。設定したラウンド数だけ繰り返して、合計が少ない人の勝ちです。',
    ],
  },
  {
    title: 'こつ',
    lines: [
      '手札の枚数がいちばん少ないときは、めくるのが得です。輪が早く減れば、追いつかれる前にラウンドが終わります。',
      '負けているときは、マークのちがう手札を出して、1枚ずつ確実に減らしましょう。',
      '次の人の手札が空なら、その人は必ずめくります。輪に多く残っているマークを出しておくと、ぶつかりやすくなります。' +
        '同じマークは13枚なので、見えた枚数を引けば残りが分かります。',
    ],
  },
];

export default function RulesSheet({
  open,
  onClose,
  sameNumberPenalty,
}: {
  open: boolean;
  onClose: () => void;
  /** 「同じ数字でもペナルティ」を入れているか。入れていればその旨を足す */
  sameNumberPenalty?: boolean;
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

        {sameNumberPenalty && (
          <p className="mb-4 rounded-xl border-2 border-[#4a3524] bg-[#f2baa7] px-3 py-2 text-sm font-semibold">
            いまは「同じ数字でもペナルティ」を入れています。マークだけでなく、
            中央の札と数字が同じでも山を引き取ります。
          </p>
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
