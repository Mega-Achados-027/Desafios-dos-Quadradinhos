import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Check,
  ChevronRight,
  Grid2x2,
  Moon,
  PiggyBank,
  Plus,
  Repeat,
  ShieldCheck,
  Sun,
  Trash2,
  Wallet,
} from 'lucide-react';
import {
  getBracketForSalary,
  getChallengesByBracket,
  SALARY_BRACKETS,
} from '../data/challenges';
import { Challenge, ChallengeProgress, SalaryBracketId, ThemeMode } from '../types';
import { formatBRL } from '../utils/format';

interface SalaryPickerViewProps {
  selectedBracket: SalaryBracketId;
  exactSalary: string;
  activeChallengeId: string | null;
  customChallenges: Challenge[];
  progressMap: Record<string, ChallengeProgress>;
  isInitialSetup: boolean;
  theme: ThemeMode;
  onToggleTheme: () => void;
  onChangeBracket: (bracket: SalaryBracketId) => void;
  onChangeExactSalary: (rawValue: string) => void;
  onSelectChallenge: (challengeId: string) => void;
  onDeleteCustomChallenge: (challengeId: string) => void;
  onOpenCreateCustom: () => void;
  onClose?: () => void;
  syncBar?: React.ReactNode;
}

export const SalaryPickerView: React.FC<SalaryPickerViewProps> = ({
  selectedBracket,
  exactSalary,
  activeChallengeId,
  customChallenges,
  progressMap,
  isInitialSetup,
  theme,
  onToggleTheme,
  onChangeBracket,
  onChangeExactSalary,
  onSelectChallenge,
  onDeleteCustomChallenge,
  onOpenCreateCustom,
  onClose,
  syncBar,
}) => {
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);

  const numericSalary = useMemo(() => {
    const digits = exactSalary.replace(/\D/g, '');
    if (!digits) return null;
    const val = parseInt(digits, 10);
    return Number.isFinite(val) && val > 0 ? val : null;
  }, [exactSalary]);

  const activeBracketObj = useMemo(
    () => SALARY_BRACKETS.find((b) => b.id === selectedBracket) ?? SALARY_BRACKETS[0],
    [selectedBracket]
  );

  const recommendedChallenges = useMemo(
    () => getChallengesByBracket(selectedBracket),
    [selectedBracket]
  );

  const safeMin = numericSalary ? Math.round(numericSalary * 0.1) : null;
  const safeMax = numericSalary ? Math.round(numericSalary * 0.2) : null;

  // Keep selected salary bracket automatically synchronized whenever exact salary changes
  useEffect(() => {
    if (numericSalary !== null) {
      const matchedBracket = getBracketForSalary(numericSalary);
      if (matchedBracket !== selectedBracket) {
        onChangeBracket(matchedBracket);
      }
    }
  }, [numericSalary, selectedBracket, onChangeBracket]);

  const handleSelectBracketCard = (bracketId: SalaryBracketId) => {
    if (numericSalary !== null && getBracketForSalary(numericSalary) !== bracketId) {
      onChangeExactSalary('');
    }
    onChangeBracket(bracketId);
  };

  const handleSalaryInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    // Strip decimal centavos if pasted (e.g. "2.756,00" -> "2756")
    const withoutCents = e.target.value.split(',')[0] ?? '';
    const digits = withoutCents.replace(/\D/g, '').slice(0, 7);
    onChangeExactSalary(digits);
    if (digits) {
      const parsed = parseInt(digits, 10);
      if (parsed > 0) {
        onChangeBracket(getBracketForSalary(parsed));
      }
    }
  };

  const formattedSalaryInput = numericSalary
    ? numericSalary.toLocaleString('pt-BR')
    : '';

  return (
    <div className="min-h-dvh bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 transition-colors">
      <div className="mx-auto w-full max-w-lg px-4 pt-safe pb-12">
        {/* Top bar */}
        <header className="flex items-center justify-between gap-3 py-3">
          <div className="flex items-center gap-2.5 min-w-0">
            {!isInitialSetup && onClose ? (
              <button
                type="button"
                onClick={onClose}
                aria-label="Voltar para o desafio"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] text-slate-700 dark:text-slate-200 active:scale-95 transition-transform"
              >
                <ArrowLeft className="h-5 w-5" />
              </button>
            ) : (
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-sm shadow-emerald-600/20">
                <PiggyBank className="h-6 w-6" />
              </div>
            )}
            <div className="min-w-0">
              <p className="text-[11px] font-bold tracking-wider uppercase text-emerald-600 dark:text-emerald-400">
                Desafio dos Quadradinhos
              </p>
              <h1 className="text-base font-bold text-slate-900 dark:text-white truncate">
                {isInitialSetup ? 'Escolha sua faixa salarial' : 'Trocar desafio'}
              </h1>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] text-slate-700 dark:text-amber-300 active:scale-95 transition-transform"
          >
            {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </button>
        </header>

        {syncBar}

        {/* Intro message */}
        <section className="mt-2 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-5 shadow-xs">
          <div className="flex items-start gap-3">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              <Wallet className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-900 dark:text-white leading-snug">
                Qual é a sua renda mensal?
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                Recomendamos desafios que respeitam{' '}
                <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                  10% a 20% da sua renda
                </span>{' '}
                para você juntar dinheiro sem apertar o orçamento.
              </p>
            </div>
          </div>

          {/* 4 Salary Brackets */}
          <div className="mt-4 grid grid-cols-2 gap-2.5" role="radiogroup" aria-label="Faixa salarial mensal">
            {SALARY_BRACKETS.map((bracket) => {
              const isSelected = bracket.id === selectedBracket;
              return (
                <button
                  key={bracket.id}
                  type="button"
                  role="radio"
                  aria-checked={isSelected}
                  onClick={() => handleSelectBracketCard(bracket.id)}
                  className={`relative flex flex-col items-start rounded-2xl border p-3.5 text-left transition-all active:scale-[0.98] min-h-[68px] ${
                    isSelected
                      ? 'border-emerald-600 bg-emerald-50/80 dark:bg-emerald-500/15 dark:border-emerald-400 ring-2 ring-emerald-500/20'
                      : 'border-slate-200 dark:border-[#334155] bg-slate-50/60 dark:bg-slate-800/40 hover:border-slate-300 dark:hover:border-slate-600'
                  }`}
                >
                  <div className="flex w-full items-center justify-between gap-1">
                    <span
                      className={`text-xs font-bold leading-tight ${
                        isSelected
                          ? 'text-emerald-800 dark:text-emerald-300'
                          : 'text-slate-800 dark:text-slate-200'
                      }`}
                    >
                      {bracket.shortLabel}
                    </span>
                    {isSelected && (
                      <span className="flex h-4 w-4 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
                        <Check className="h-2.5 w-2.5 stroke-[3]" />
                      </span>
                    )}
                  </div>
                  <span className="mt-1 text-[11px] text-slate-500 dark:text-slate-400 tabular-nums">
                    Margem: {bracket.safeRangeLabel}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Optional exact salary calculator */}
          <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-700/70">
            <label
              htmlFor="exact-salary-input"
              className="block text-xs font-semibold text-slate-600 dark:text-slate-300"
            >
              Ou informe seu salário exato (opcional)
            </label>
            <div className="mt-1.5 relative flex items-center">
              <span className="pointer-events-none absolute left-3.5 text-sm font-bold text-slate-400 dark:text-slate-500">
                R$
              </span>
              <input
                id="exact-salary-input"
                type="text"
                inputMode="numeric"
                value={formattedSalaryInput}
                onChange={handleSalaryInput}
                placeholder="Ex: 2.800"
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-[#0F172A] pl-10 pr-16 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-500 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 tabular-nums"
              />
              {exactSalary && (
                <button
                  type="button"
                  onClick={() => onChangeExactSalary('')}
                  className="absolute right-2.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
                >
                  Limpar
                </button>
              )}
            </div>

            {safeMin !== null && safeMax !== null ? (
              <div className="mt-2.5 flex items-start gap-2 rounded-xl bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/25 px-3 py-2 text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
                <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400 mt-0.5" />
                <div>
                  <p>
                    Faixa selecionada automaticamente:{' '}
                    <strong>{activeBracketObj.shortLabel}</strong>
                  </p>
                  <p className="mt-0.5">
                    Margem segura (10% a 20%):{' '}
                    <strong className="tabular-nums">
                      {formatBRL(safeMin)} a {formatBRL(safeMax)}/mês
                    </strong>
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
                Faixa ativa: <strong className="text-slate-700 dark:text-slate-200">{activeBracketObj.label}</strong> ({activeBracketObj.safeRangeLabel}).
              </p>
            )}
          </div>
        </section>

        {/* Recommended Challenges */}
        <section className="mt-5">
          <div className="flex items-center justify-between px-1 mb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              {recommendedChallenges.length} desafios recomendados para você
            </h3>
            <span className="text-xs font-medium text-emerald-600 dark:text-emerald-400">
              {activeBracketObj.shortLabel}
            </span>
          </div>

          <div className="space-y-3">
            {recommendedChallenges.map((challenge) => {
              const isActive = challenge.id === activeChallengeId;
              const progress = progressMap[challenge.id];
              const doneCount = progress ? Object.keys(progress.completed).length : 0;
              const totalCount = challenge.values.length;
              const donePct = Math.round((doneCount / totalCount) * 100);

              return (
                <div
                  key={challenge.id}
                  className={`rounded-3xl bg-white dark:bg-[#1E293B] border p-4 transition-all ${
                    isActive
                      ? 'border-emerald-500 dark:border-emerald-400 ring-2 ring-emerald-500/15'
                      : 'border-slate-200/80 dark:border-[#334155]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="inline-flex items-center gap-1 rounded-full bg-emerald-50 dark:bg-emerald-500/15 px-2.5 py-0.5 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                        <Award className="h-3.5 w-3.5" />
                        Ideal para sua renda
                      </div>
                      <h4 className="mt-2 text-base font-extrabold text-slate-900 dark:text-white">
                        {challenge.name}
                      </h4>
                    </div>
                    <div className="text-right shrink-0">
                      <span className="block text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        Meta total
                      </span>
                      <span className="text-lg font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                        {formatBRL(challenge.totalGoal)}
                      </span>
                    </div>
                  </div>

                  <p className="mt-2 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                    {challenge.description}
                  </p>

                  <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs font-medium text-slate-600 dark:text-slate-300">
                    <span className="inline-flex items-center gap-1.5 tabular-nums">
                      <Grid2x2 className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                      {totalCount} quadradinhos
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <Repeat className="h-3.5 w-3.5 text-slate-400 dark:text-slate-500" />
                      Ritmo: {challenge.rhythm}
                    </span>
                  </div>

                  {doneCount > 0 && (
                    <div className="mt-3 flex items-center justify-between text-xs text-emerald-700 dark:text-emerald-300 bg-emerald-50/70 dark:bg-emerald-500/10 rounded-xl px-3 py-1.5 tabular-nums">
                      <span>Progresso salvo: {doneCount}/{totalCount}</span>
                      <span className="font-bold">{donePct}%</span>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => onSelectChallenge(challenge.id)}
                    className={`mt-3.5 flex w-full h-11 items-center justify-center gap-2 rounded-2xl text-sm font-bold transition-all active:scale-[0.98] ${
                      isActive
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-slate-900 dark:bg-emerald-600 text-white hover:bg-slate-800 dark:hover:bg-emerald-500'
                    }`}
                  >
                    {isActive ? 'Continuar este desafio' : 'Começar este desafio'}
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              );
            })}
          </div>
        </section>

        {/* Custom Challenges Section */}
        <section className="mt-6">
          <div className="flex items-center justify-between px-1 mb-3">
            <h3 className="text-sm font-bold text-slate-800 dark:text-slate-100">
              Desafios personalizados
            </h3>
            <button
              type="button"
              onClick={onOpenCreateCustom}
              className="inline-flex items-center gap-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 hover:underline py-1"
            >
              <Plus className="h-3.5 w-3.5" />
              Criar novo
            </button>
          </div>

          {customChallenges.length === 0 ? (
            <button
              type="button"
              onClick={onOpenCreateCustom}
              className="flex w-full items-center justify-between rounded-3xl border border-dashed border-slate-300 dark:border-slate-700 bg-white/70 dark:bg-[#1E293B]/60 p-4 text-left hover:border-emerald-500 dark:hover:border-emerald-400 transition-colors active:scale-[0.99]"
            >
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-emerald-600 dark:text-emerald-400">
                  <Plus className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    Criar desafio personalizado
                  </p>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Defina sua própria meta em R$ e quantidade de quadradinhos
                  </p>
                </div>
              </div>
              <ChevronRight className="h-4 w-4 text-slate-400 shrink-0" />
            </button>
          ) : (
            <div className="space-y-2.5">
              {customChallenges.map((challenge) => {
                const isActive = challenge.id === activeChallengeId;
                const progress = progressMap[challenge.id];
                const doneCount = progress ? Object.keys(progress.completed).length : 0;

                return (
                  <div
                    key={challenge.id}
                    className={`rounded-3xl bg-white dark:bg-[#1E293B] border p-4 ${
                      isActive
                        ? 'border-emerald-500 dark:border-emerald-400 ring-2 ring-emerald-500/15'
                        : 'border-slate-200/80 dark:border-[#334155]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <h4 className="text-sm font-extrabold text-slate-900 dark:text-white truncate">
                          {challenge.name}
                        </h4>
                        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                          Meta {formatBRL(challenge.totalGoal)} · {challenge.values.length} quadradinhos · {doneCount} feitos
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {confirmDeleteId === challenge.id ? (
                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteCustomChallenge(challenge.id);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded-xl bg-rose-600 px-2.5 py-1.5 text-xs font-bold text-white"
                            >
                              Excluir
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded-xl bg-slate-100 dark:bg-slate-700 px-2.5 py-1.5 text-xs font-semibold text-slate-600 dark:text-slate-300"
                            >
                              Não
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(challenge.id)}
                              aria-label={`Excluir ${challenge.name}`}
                              className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-rose-50 hover:text-rose-600 dark:hover:bg-rose-500/10 dark:hover:text-rose-400 transition-colors"
                            >
                              <Trash2 className="h-4 w-4" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onSelectChallenge(challenge.id)}
                              className="rounded-xl bg-emerald-600 px-3.5 h-10 text-xs font-bold text-white hover:bg-emerald-700 active:scale-95 transition-transform"
                            >
                              {isActive ? 'Ativo' : 'Abrir'}
                            </button>
                          </>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};
