/**
 * 画面で使う線画アイコン。
 *
 * 以前はボタンや見出しに絵文字（🤖 👤 👑 🔄 🔒 🔊 ⚠️ など）を直接置いていたが、
 * 絵文字の見た目は端末まかせで、iOS・Android・PC でまったく別の絵になる。
 * 線の太さも色も揃わず、サイト全体で同じ画面に見えない。
 *
 * 形と線の太さはボドゲ広場の共通アイコン（hub/public/play/lib/icons.js）に
 * 合わせてある。viewBox 24、塗りなし、太さ 1.9、角と端は丸。
 * 色は currentColor なので、置いた場所の文字色にそのまま従う。
 *
 * トランプのマーク（♠♥♦♣）と joker の ★ は絵文字ではなく文字なので
 * そのまま使っている。どの端末でも同じ形に出る。
 */
const P = {
  // あそびかた
  help:
 '<circle cx="12" cy="12" r="8.8"/>' +
 '<path d="M9.5 9.4a2.6 2.6 0 1 1 3.4 2.5c-.6.2-.9.8-.9 1.4v.6"/><circle cx="12" cy="17" r="1"/>',
  // CPU
  cpu:
 '<rect x="6" y="6" width="12" height="12" rx="2.5"/><rect x="10" y="10" width="4" height="4" rx="1"/>' +
 '<path d="M9.5 3.5v2.5"/><path d="M14.5 3.5v2.5"/><path d="M9.5 18v2.5"/><path d="M14.5 18v2.5"/>' +
 '<path d="M3.5 9.5H6"/><path d="M3.5 14.5H6"/><path d="M18 9.5h2.5"/><path d="M18 14.5h2.5"/>',
  // 人
  user: '<circle cx="12" cy="8" r="3.4"/><path d="M5.2 20a6.8 6.8 0 0 1 13.6 0"/>',
  // 部屋主
  crown: '<path d="M4 17.4 2.9 7.3l4.8 3.3L12 4.4l4.3 6.2 4.8-3.3-1.1 10.1Z"/><path d="M4.6 20.2h14.8"/>',
  // やり直す・更新
  refresh:
 '<path d="M4 12a8 8 0 0 1 13.7-5.6L21 9"/><path d="M21 4v5h-5"/>' +
 '<path d="M20 12a8 8 0 0 1-13.7 5.6L3 15"/><path d="M3 20v-5h5"/>',
  // 合言葉つきの部屋
  lock: '<rect x="4.5" y="10.5" width="15" height="10" rx="2.2"/><path d="M8 10.5V7.8a4 4 0 0 1 8 0v2.7"/>',
  // 音
  sound:
 '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M16 9.2a4 4 0 0 1 0 5.6"/>' +
 '<path d="M18.8 6.4a8 8 0 0 1 0 11.2"/>',
  mute: '<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4Z"/><path d="M16.5 10l5 4"/><path d="M21.5 10l-5 4"/>',
  // 札の束
  cards:
 '<rect x="3" y="6" width="11" height="15" rx="2"/>' +
 '<path d="M8 3.6 17.6 2a2 2 0 0 1 2.3 1.6l1.9 11"/>',
  // そうなっている
  check: '<path d="M5 12.5l4.5 4.5L19 7"/>',
  // 気をつけること・つながらない
  warn:
 '<path d="M12 3.6 1.8 20.4h20.4Z"/><path d="M12 9.6v4.8"/>' +
 '<circle cx="12" cy="17.6" r="1" fill="currentColor" stroke="none"/>',
  // 空いている部屋
  open: '<circle cx="12" cy="12" r="7"/><circle cx="12" cy="12" r="3" fill="currentColor" stroke="none"/>',
  // ぶた（このゲームの目印）
  pig:
 '<path d="M12 4.8c4.5 0 7.8 3 7.8 6.9 0 4.3-3.5 7.3-7.8 7.3s-7.8-3-7.8-7.3c0-3.9 3.3-6.9 7.8-6.9Z"/>' +
 '<path d="M6.9 6.2 4.4 3.8l-.2 3.8"/><path d="M17.1 6.2l2.5-2.4.2 3.8"/>' +
 '<ellipse cx="12" cy="13.4" rx="3.3" ry="2.4"/>' +
 '<circle cx="10.9" cy="13.4" r=".7" fill="currentColor" stroke="none"/>' +
 '<circle cx="13.1" cy="13.4" r=".7" fill="currentColor" stroke="none"/>' +
 '<circle cx="8.9" cy="9.6" r=".85" fill="currentColor" stroke="none"/>' +
 '<circle cx="15.1" cy="9.6" r=".85" fill="currentColor" stroke="none"/>',
} as const;

export type IconName = keyof typeof P;

type Props = {
  name: IconName;
  size?: number;
  className?: string;
  style?: React.CSSProperties;
};

export function Icon({ name, size = 18, className, style }: Props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width={size}
      height={size}
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      className={className}
      style={style}
      dangerouslySetInnerHTML={{ __html: P[name] }}
    />
  );
}

export default Icon;
