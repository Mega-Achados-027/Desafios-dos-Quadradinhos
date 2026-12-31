import React from 'react';
import { Check, ChevronDown, ChevronUp, Dices } from 'lucide-react';
import { ROW_PALETTES, formatBRLCompact } from '../utils/format';

interface SquaresGridProps {
  values: number[];
  completedMap: Record<number, string>;
  isExpanded: boolean;
  isSpinning: boolean;
  highlightedIndex: number | null;
  justCompletedIndex: number | null;
  hasPending: boolean;
  onToggleExpand: () => void;
  onSpinRoulette: () => void;
  onSelectSquare: (index: number) => void;
}

export const SquaresGrid: React.FC<SquaresGridProps> = ({
  values,
  completedMap,
  isExpanded,
  isSpinning,
  highlightedIndex,
  justCompletedIndex,
  hasPending,
  onToggleExpand,
  onSpinRoulette,
  onSelectSquare,
}) => {
  return (
    <section className="mt-4 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-4 shadow-xs transition-colors">
      {/* Toolbar above grid */}
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onToggleExpand}
          aria-expanded={isExpanded}
          className="inline-flex items-center gap-1.5 rounded-xl px-2.5 h-11 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800/80 transition-colors whitespace-nowrap"
        >
          <span>{isExpanded ? 'Recolher quadradinhos' : 'Mostrar quadradinhos'}</span>
          {isExpanded ? (
            <ChevronUp className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          ) : (
            <ChevronDown className="h-4 w-4 text-slate-500 dark:text-slate-400" />
          )}
        </button>

        <button
          type="button"
          onClick={onSpinRoulette}
          disabled={!hasPending || isSpinning}
          className={`inline-flex items-center gap-1.5 rounded-2xl px-3.5 h-11 text-xs sm:text-sm font-bold transition-all active:scale-95 whitespace-nowrap shrink-0 ${
            !hasPending
              ? 'bg-slate-100 dark:bg-slate-800 text-slate-400 dark:text-slate-500 cursor-not-allowed'
              : isSpinning
                ? 'bg-amber-500 text-slate-950 shadow-sm shadow-amber-500/30'
                : 'bg-emerald-50 dark:bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-200/80 dark:border-emerald-500/30 hover:bg-emerald-100 dark:hover:bg-emerald-500/25'
          }`}
        >
          <Dices className={`h-4 w-4 ${isSpinning ? 'animate-dice-spin' : ''}`} />
          <span>{isSpinning ? 'Sorteando...' : 'Sortear'}</span>
        </button>
      </div>

      {/* 5-Column Grid */}
      {isExpanded && (
        <div className="mt-3.5">
          <div className="grid grid-cols-5 gap-2 sm:gap-2.5">
            {values.map((val, index) => {
              const isCompleted = Boolean(completedMap[index]);
              const isHighlighted = highlightedIndex === index;
              const isJustDone = justCompletedIndex === index;
              const rowPalette = ROW_PALETTES[Math.floor(index / 5) % ROW_PALETTES.length];
              const hasCents = Math.round(val * 100) % 100 !== 0;
              const isCompactText = val >= 1000 || hasCents;

              return (
                <button
                  key={index}
                  id={`square-tile-${index}`}
                  type="button"
                  disabled={isSpinning}
                  onClick={() => onSelectSquare(index)}
                  aria-label={
                    isCompleted
                      ? `Quadradinho ${index + 1}, valor ${formatBRLCompact(val)}, concluído`
                      : `Quadradinho ${index + 1}, valor ${formatBRLCompact(val)}, pendente`
                  }
                  className={`relative flex flex-col items-center justify-center rounded-2xl border min-h-[56px] sm:min-h-[62px] px-1 py-2 font-extrabold tabular-nums transition-all duration-150 select-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
                    isCompleted
                      ? 'bg-[#059669] border-[#047857] text-white shadow-xs shadow-emerald-700/20'
                      : `${rowPalette.light} ${rowPalette.dark}`
                  } ${
                    isHighlighted
                      ? 'z-10 scale-[1.09] ring-3 ring-amber-400 border-amber-400 shadow-lg shadow-amber-400/35 !bg-amber-100 dark:!bg-amber-500/30 !text-slate-950 dark:!text-white'
                      : 'active:scale-95'
                  } ${isJustDone ? 'animate-square-pop' : ''}`}
                >
                  <span
                    className={`leading-none tracking-tight whitespace-nowrap ${
                      isCompactText ? 'text-[10.5px] sm:text-xs' : 'text-xs sm:text-sm'
                    }`}
                  >
                    {formatBRLCompact(val)}
                  </span>

                  {/* Circular yellow check seal on completed squares */}
                  {isCompleted && (
                    <span
                      aria-hidden="true"
                      className="absolute -right-1.5 -top-1.5 flex h-5 w-5 items-center justify-center rounded-full bg-amber-400 text-slate-950 shadow-sm ring-2 ring-white dark:ring-[#1E293B]"
                    >
                      <Check className="h-3 w-3 stroke-[3.2]" />
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400 leading-relaxed px-1">
            Toque no quadradinho quando guardar ou use o sorteio. Cada um soma automaticamente na
            sua meta.
          </p>
        </div>
      )}
    </section>
  );
};
