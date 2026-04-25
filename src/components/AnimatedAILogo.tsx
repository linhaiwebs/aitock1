import { useEffect, useState } from 'react';

const aiStockTerms = [
  { name: 'AI分析', code: '1' },
  { name: 'データ傾向', code: '2' },
  { name: '情報分析', code: '3' },
  { name: 'リスク', code: '4' },
  { name: '参考情報', code: '5' },
  { name: '市場動向', code: '6' },
];

export default function AnimatedAILogo() {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const radius = 140;
  const logoPositions = aiStockTerms.map((_, index) => {
    const angle = (index * 360) / aiStockTerms.length;
    const radian = (angle * Math.PI) / 180;
    const x = radius * Math.cos(radian);
    const y = radius * Math.sin(radian);
    return { x, y, angle };
  });

  return (
    <div className="relative w-full h-full flex items-center justify-center">
      <div className="relative w-[400px] h-[400px] flex items-center justify-center">
        <svg
          className="absolute inset-0 w-full h-full"
          viewBox="-220 -220 440 440"
          style={{ transform: 'rotate(-90deg)' }}
        >
          <circle
            cx="0"
            cy="0"
            r="80"
            fill="none"
            stroke="rgba(255, 255, 255, 0.45)"
            strokeWidth="1.5"
            opacity="0.8"
          />
          <circle
            cx="0"
            cy="0"
            r="140"
            fill="none"
            stroke="rgba(255, 255, 255, 0.3)"
            strokeWidth="1.5"
            opacity="0.6"
          />
          <circle
            cx="0"
            cy="0"
            r="200"
            fill="none"
            stroke="rgba(255, 255, 255, 0.18)"
            strokeWidth="1.5"
            opacity="0.4"
          />
        </svg>

        <div
          className={`absolute inset-0 transition-opacity duration-1000 ${
            mounted ? 'opacity-100' : 'opacity-0'
          }`}
          style={{
            animation: 'rotateClockwise 30s linear infinite',
          }}
        >
          {logoPositions.map((pos, index) => (
            <div
              key={index}
              className="absolute top-1/2 left-1/2"
              style={{
                transform: `translate(-50%, -50%) translate(${pos.x}px, ${pos.y}px)`,
              }}
            >
              <div
                className="relative"
                style={{
                  animation: 'rotateCounterClockwise 30s linear infinite',
                }}
              >
                <div className="w-12 h-12 rounded-full bg-transparent flex items-center justify-center border-2 border-white">
                  <span className="text-xs font-black text-white leading-tight text-center px-1">
                    {aiStockTerms[index].name}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 z-10">
          <div
            className="relative w-32 h-32 rounded-full flex items-center justify-center"
            style={{
              background: 'radial-gradient(circle, #FFD700 0%, #FFC700 50%, #FFB300 100%)',
              boxShadow: `
                0 0 20px rgba(255, 215, 0, 0.6),
                0 0 40px rgba(255, 215, 0, 0.4),
                0 0 60px rgba(255, 215, 0, 0.2),
                0 0 80px rgba(255, 215, 0, 0.1)
              `,
              animation: 'pulse 3s ease-in-out infinite',
            }}
          >
            <div className="text-white font-black text-5xl tracking-wider" style={{
              textShadow: '2px 2px 4px rgba(0,0,0,0.2), -1px -1px 2px rgba(255,255,255,0.3)',
              fontFamily: 'system-ui, -apple-system, sans-serif',
              fontWeight: 900,
            }}>
              AI
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes rotateClockwise {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(360deg);
          }
        }

        @keyframes rotateCounterClockwise {
          from {
            transform: rotate(0deg);
          }
          to {
            transform: rotate(-360deg);
          }
        }

        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.02);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          * {
            animation-duration: 0.01ms !important;
            animation-iteration-count: 1 !important;
          }
        }
      `}</style>
    </div>
  );
}
