import type { Metadata } from 'next';
import './globals.css';
import { UpdateBanner } from '@/components/UpdateBanner';
import { HandoffBridge } from '@/components/HandoffBridge';

import { Zen_Kaku_Gothic_New, Zen_Maru_Gothic } from 'next/font/google';

// サイト共通の書体。next/font は取得したファイルを自前で配信するので、
// 表示のときに Google へ取りに行かず、文字の入れ替わり（ちらつき）も出ない。
// 日本語フォントは文字の範囲ごとに百個以上に分かれていて、先読みすると開くたびに
// 全部（2書体で359個）を取りに行き、画面が出るまで数秒かかる。使う文字のぶんだけにする。
// 本文は角ゴシック、見出しは丸ゴシック。駄菓子屋の値札の字に寄せている。
const bodyFont = Zen_Kaku_Gothic_New({
  weight: ['400', '500', '700'],
  subsets: ['latin'],
  preload: false,
  variable: '--font-body',
  display: 'swap',
});
const headFont = Zen_Maru_Gothic({
  weight: ['700', '900'],
  subsets: ['latin'],
  preload: false,
  variable: '--font-head',
  display: 'swap',
});

import { SITE_URL as siteUrl } from '@/lib/siteUrl';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'ページワン – 無料トリックテイキングカードゲーム | CPU・オンライン対戦対応',
    template: '%s | ページワン',
  },
  description:
 'ページワン（Page One）を無料でブラウザプレイ！53枚を使うトリックテイキングゲーム。3〜4人対応、CPU対戦、オンライン対戦対応。手札1枚で「ページワン！」宣言を忘れずに。スマホでもすぐ遊べます。',
  keywords: [
 'ページワン',
 'ページワン ゲーム',
 'Page One',
 'ページワン カードゲーム',
 'トリックテイキング',
 'トランプゲーム',
 '無料カードゲーム',
 'オンラインカードゲーム',
 'CPU対戦',
 'ブラウザゲーム',
  ],
  openGraph: {
    type: 'website',
    url: siteUrl,
    siteName: 'ページワン',
    title: 'ページワン – 無料トリックテイキングカードゲーム | CPU・オンライン対戦',
    description:
 'ページワンを無料でブラウザプレイ！53枚を使うトリックテイキングゲーム。3〜4人対応、CPU対戦、オンライン対戦対応。スマホでもすぐ遊べます。',
    images: [
      {
        url: '/opengraph-image',
        width: 1200,
        height: 630,
        alt: 'ページワン – 無料トリックテイキングカードゲーム',
      },
    ],
    locale: 'ja_JP',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'ページワン – 無料トリックテイキングカードゲーム',
    description:
 'ページワンを無料でブラウザプレイ！53枚を使うトリックテイキングゲーム。3〜4人対応、CPU対戦、オンライン対戦対応。',
    images: ['/opengraph-image'],
  },
  // このサブドメインはゲーム本体で、クローラーが読める本文が140字ほどしかない。
  // 審査対象ドメイン boardgamecat.com に本文のないページを並べることになり、
  // AdSense の「screens without publisher-content」に当たるため
  // 検索インデックスから外す。説明文を持つ正規のページは
  // https://boardgamecat.com/games/page-one 側。
  // follow は残し、トップへ戻るリンクの評価は渡す。
  robots: {
    index: false,
    follow: true,
    googleBot: {
      index: false,
      follow: true,
    },
  },
  alternates: {
    canonical: siteUrl,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className={`h-full ${bodyFont.variable} ${headFont.variable}`}>
      <body className="h-full antialiased">
        {/*
          ボドゲ広場の /games/page-one は、このアプリを iframe で埋め込んだうえで
          親ページ側に「ページワン」の見出しを出している。枠の中でも同じ見出しを
          出すと二重になるので、枠の中にいるときだけ目印を付けて隠す。
          本文より先に実行させて、一瞬見えてから消えるのを防いでいる。
          （別ドメインからの埋め込みでは window.top を読むと例外になるので、
            その場合も「枠の中」として扱う）
        */}
        <script
          dangerouslySetInnerHTML={{
            __html:
              "try{if(window.self!==window.top)document.documentElement.setAttribute('data-embed','1')}catch(e){document.documentElement.setAttribute('data-embed','1')}",
          }}
        />
        {children}
        <UpdateBanner />
        <HandoffBridge />
      </body>
    </html>
  );
}
