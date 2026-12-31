import React, { useMemo } from 'react';
import { formatBRL } from '../utils/format';

export interface CelebrationBurst {
  id: number;
  amount: number;
  isGoalComplete?: boolean;
}

interface CelebrationOverlayProps {
  burst: CelebrationBurst | null;
}

const CONFETTI_COLORS = [
  '#059669',
  '#10B981',
  '#FBBF24',
  '#38BDF8',
  '#FB7185',
  '#A78BFA',
  '#34D399',
];

export const CelebrationOverlay: React.FC<CelebrationOverlayProps> = ({ burst }) => {
  const particles = useMemo(() => {
    if (!burst) return [];
    const count = burst.isGoalComplete ? 46 : 28;
    return Array.from({ length: count }, (_, i) => {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.45;
      const dist = (burst.isGoalComplete ? 150 : 95) + Math.random() * 115;
      const tx = Math.round(Math.cos(angle) * dist);
      const ty = Math.round(Math.sin(angle) * dist + 90);
      const rot = Math.round((Math.random() - 0.5) * 720);
      const dur = (0.95 + Math.random() * 0.65).toFixed(2) + 's';
      const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      const isCoin = i % 5 === 0;
      const size = isCoin ? 20 : 7 + (i % 5);
      return { id: i, tx, ty, rot, dur, color, isCoin, size };
    });
  }, [burst]);

  if (!burst) return null;

  return (
    <div
      key={burst.id}
      aria-live="polite"
      className="pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {/* Floating +R$ X Text */}
      <div
        className="animate-float-up-value fixed left-1/2 top-[44%] z-10 flex flex-col items-center"
      >
        <span className="rounded-2xl bg-emerald-600 px-5 py-2 text-2xl font-extrabold text-white shadow-xl shadow-emerald-600/35 tabular-nums whitespace-nowrap">
          +{formatBRL(burst.amount)}
        </span>
        {burst.isGoalComplete && (
          <span className="mt-2 rounded-full bg-amber-400 px-3.5 py-1 text-xs font-extrabold text-slate-900 shadow-md whitespace-nowrap">
            Meta 100% concluída!
          </span>
        )}
      </div>

      {/* Confetti & Golden SVG Coins */}
      <div className="fixed left-1/2 top-[45%]">
        {particles.map((p) =>
          p.isCoin ? (
            <div
              key={p.id}
              className="animate-coin-pop absolute -left-2.5 -top-2.5"
              style={
                {
                  '--tx': `${p.tx}px`,
                  '--ty': `${p.ty}px`,
                  '--dur': p.dur,
                } as React.CSSProperties
              }
            >
              <svg
                width={p.size}
                height={p.size}
                viewBox="0 0 24 24"
                fill="none"
                aria-hidden="true"
              >
                <circle cx="12" cy="12" r="10" fill="#FBBF24" stroke="#D97706" strokeWidth="2" />
                <text
                  x="12"
                  y="16"
                  textAnchor="middle"
                  fontSize="11"
                  fontWeight="800"
                  fill="#78350F"
                >
                  $
                </text>
              </svg>
            </div>
          ) : (
            <span
              key={p.id}
              className="animate-confetti-fall absolute rounded-xs"
              style={
                {
                  width: `${p.size}px`,
                  height: `${Math.round(p.size * 1.45)}px`,
                  backgroundColor: p.color,
                  '--tx': `${p.tx}px`,
                  '--ty': `${p.ty}px`,
                  '--rot': `${p.rot}deg`,
                  '--dur': p.dur,
                } as React.CSSProperties
              }
            />
          )
        )}
      </div>
    </div>
  );
};
