import { ImageResponse } from 'next/og';

export const runtime = 'edge';
export const alt = 'ぶたのしっぽ – 無料トランプゲーム';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OgImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#e4d6bb',
          fontFamily: 'sans-serif',
          position: 'relative',
          overflow: 'hidden',
        }}
      >
        {/* decorative card suits */}
        {['♠', '♥', '♦', '♣'].map((suit, i) => (
          <div
            key={suit}
            style={{
              position: 'absolute',
              fontSize: 180,
              opacity: 0.06,
              color: i % 2 === 0 ? '#4a3524' : '#c62f2f',
              top: i < 2 ? -20 : undefined,
              bottom: i >= 2 ? -20 : undefined,
              left: i === 0 || i === 2 ? 40 : undefined,
              right: i === 1 || i === 3 ? 40 : undefined,
            }}
          >
            {suit}
          </div>
        ))}

        {/* main content */}
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            gap: 16,
          }}
        >
          {/* ぶたの顔。OG画像はサーバーで描くので、絵文字ではなく図形で置く。
              端末まかせの絵文字だと、作られる画像の見た目が環境で変わる。 */}
          <svg width="104" height="104" viewBox="0 0 24 24" fill="none"
            stroke="#4a3524" strokeWidth={1.9} strokeLinecap="round" strokeLinejoin="round">
            <path d="M12 4.8c4.5 0 7.8 3 7.8 6.9 0 4.3-3.5 7.3-7.8 7.3s-7.8-3-7.8-7.3c0-3.9 3.3-6.9 7.8-6.9Z" />
            <path d="M6.9 6.2 4.4 3.8l-.2 3.8" />
            <path d="M17.1 6.2l2.5-2.4.2 3.8" />
            <ellipse cx="12" cy="13.4" rx="3.3" ry="2.4" />
            <circle cx="10.9" cy="13.4" r="0.7" fill="#4a3524" stroke="none" />
            <circle cx="13.1" cy="13.4" r="0.7" fill="#4a3524" stroke="none" />
            <circle cx="8.9" cy="9.6" r="0.85" fill="#4a3524" stroke="none" />
            <circle cx="15.1" cy="9.6" r="0.85" fill="#4a3524" stroke="none" />
          </svg>
          <div
            style={{
              fontSize: 72,
              fontWeight: 900,
              color: '#4a3524',
              letterSpacing: '-1px',
              textShadow: '0 4px 24px rgba(255, 243, 214, 0.5)',
            }}
          >
            ぶたのしっぽ
          </div>
          <div style={{ fontSize: 28, color: '#5c4733', letterSpacing: 2 }}>
            Pig&apos;s Tail Card Game
          </div>
          <div
            style={{
              display: 'flex',
              gap: 24,
              marginTop: 8,
            }}
          >
            {['3〜6人対応', 'CPU 3難易度', 'オンライン対戦'].map((tag) => (
              <div
                key={tag}
                style={{
                  background: 'rgba(74,53,36,0.29)',
                  border: '1px solid rgba(74,53,36,0.48)',
                  borderRadius: 999,
                  padding: '6px 20px',
                  color: '#5c4836',
                  fontSize: 22,
                }}
              >
                {tag}
              </div>
            ))}
          </div>
        </div>

        {/* bottom label */}
        <div
          style={{
            position: 'absolute',
            bottom: 32,
            fontSize: 20,
            color: '#5c4733',
            letterSpacing: 1,
          }}
        >
          無料ブラウザゲーム · スマホ対応
        </div>
      </div>
    ),
    { ...size },
  );
}
