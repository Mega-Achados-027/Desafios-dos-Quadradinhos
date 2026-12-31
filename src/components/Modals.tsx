import React, { useEffect, useMemo, useState } from 'react';
import { Bell, BellOff, CalendarPlus, Dices, PiggyBank, RotateCcw, Undo2, X } from 'lucide-react';
import { buildCustomSquareValues } from '../data/challenges';
import { Challenge, CustomDistribution, ReminderConfig } from '../types';
import { DAYS_OF_WEEK, formatBRL, formatReminderSummary } from '../utils/format';

/* ============================================================================
 * 1. Deposit Confirmation Modal ("Você guardou?")
 * ========================================================================== */
interface DepositModalProps {
  isOpen: boolean;
  value: number;
  challengeName: string;
  fromRoulette: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export const DepositModal: React.FC<DepositModalProps> = ({
  isOpen,
  value,
  challengeName,
  fromRoulette,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="deposit-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onCancel}
    >
      <div
        className="animate-modal-pop w-full max-w-sm rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
          {fromRoulette ? <Dices className="h-6 w-6" /> : <PiggyBank className="h-6 w-6" />}
        </div>

        {fromRoulette && (
          <p className="mt-2.5 text-xs font-bold uppercase tracking-wider text-amber-600 dark:text-amber-400">
            Quadradinho sorteado!
          </p>
        )}

        <h2
          id="deposit-modal-title"
          className="mt-2 text-xl font-extrabold text-slate-900 dark:text-white"
        >
          Você guardou?
        </h2>

        <p className="mt-3 text-4xl font-extrabold tracking-tight text-[#059669] dark:text-emerald-400 tabular-nums">
          {formatBRL(value)}
        </p>

        <p className="mt-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Vamos lançar um aporte de{' '}
          <strong className="text-slate-900 dark:text-white tabular-nums">{formatBRL(value)}</strong>{' '}
          na sua caixinha{' '}
          <strong className="text-slate-900 dark:text-white">&apos;{challengeName}&apos;</strong>. O
          saldo da meta sobe junto.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-2xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-[0.98] transition-all"
          >
            Ainda não
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-12 rounded-2xl bg-[#059669] text-sm font-bold text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700 active:scale-[0.98] transition-all"
          >
            Guardei!
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Unmark Completed Square Modal
 * ========================================================================== */
interface UnmarkModalProps {
  isOpen: boolean;
  value: number;
  onCancel: () => void;
  onConfirm: () => void;
}

export const UnmarkModal: React.FC<UnmarkModalProps> = ({
  isOpen,
  value,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="unmark-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onCancel}
    >
      <div
        className="animate-modal-pop w-full max-w-sm rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
          <Undo2 className="h-6 w-6" />
        </div>

        <h2
          id="unmark-modal-title"
          className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white"
        >
          Desmarcar quadradinho?
        </h2>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Marcou por engano? Vamos remover{' '}
          <strong className="text-slate-900 dark:text-white tabular-nums">{formatBRL(value)}</strong>{' '}
          do saldo guardado e liberar esse quadradinho novamente.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-2xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-[0.98] transition-all"
          >
            Manter
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-12 rounded-2xl bg-rose-600 text-sm font-bold text-white hover:bg-rose-700 active:scale-[0.98] transition-all"
          >
            Desmarcar
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 3. Reset Challenge Confirmation Modal
 * ========================================================================== */
interface ResetConfirmModalProps {
  isOpen: boolean;
  challengeName: string;
  onCancel: () => void;
  onConfirm: () => void;
}

export const ResetConfirmModal: React.FC<ResetConfirmModalProps> = ({
  isOpen,
  challengeName,
  onCancel,
  onConfirm,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reset-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onCancel}
    >
      <div
        className="animate-modal-pop w-full max-w-sm rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-50 dark:bg-rose-500/15 text-rose-600 dark:text-rose-400">
          <RotateCcw className="h-6 w-6" />
        </div>

        <h2
          id="reset-modal-title"
          className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white"
        >
          Recomeçar desafio?
        </h2>

        <p className="mt-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Todos os quadradinhos marcados em{' '}
          <strong className="text-slate-900 dark:text-white">{challengeName}</strong> voltarão para
          zero. Você poderá começar do início quando quiser.
        </p>

        <div className="mt-6 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="h-12 rounded-2xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-[0.98] transition-all"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="h-12 rounded-2xl bg-rose-600 text-sm font-bold text-white hover:bg-rose-700 active:scale-[0.98] transition-all"
          >
            Recomeçar
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 4. Reminder Configuration Modal
 * ========================================================================== */
interface ReminderModalProps {
  isOpen: boolean;
  config: ReminderConfig;
  onClose: () => void;
  onSave: (next: ReminderConfig) => void;
  onAddToCalendar: (next: ReminderConfig) => void;
}

export const ReminderModal: React.FC<ReminderModalProps> = ({
  isOpen,
  config,
  onClose,
  onSave,
  onAddToCalendar,
}) => {
  const [enabled, setEnabled] = useState(config.enabled);
  const [dayOfWeek, setDayOfWeek] = useState(config.dayOfWeek);
  const [time, setTime] = useState(config.time);
  const [notifNote, setNotifNote] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setEnabled(config.enabled);
      setDayOfWeek(config.dayOfWeek);
      setTime(config.time);
      setNotifNote(null);
    }
  }, [isOpen, config.enabled, config.dayOfWeek, config.time]);

  if (!isOpen) return null;

  const handleSave = async () => {
    if (enabled && typeof window !== 'undefined' && 'Notification' in window) {
      try {
        if (Notification.permission === 'default') {
          const result = await Notification.requestPermission();
          if (result === 'denied') {
            setNotifNote('Lembrete salvo no app! Para avisos fora do app, permita notificações no navegador.');
          }
        }
      } catch {
        // Offline / restricted environment fallback
      }
    }
    onSave({ enabled, dayOfWeek, time });
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="reminder-modal-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up w-full max-w-md rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#1E293B] border-t sm:border border-slate-200/80 dark:border-[#334155] p-6 pb-safe shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-600 sm:hidden" />

        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
              {enabled ? <Bell className="h-5 w-5" /> : <BellOff className="h-5 w-5" />}
            </div>
            <div>
              <h2
                id="reminder-modal-title"
                className="text-base font-extrabold text-slate-900 dark:text-white"
              >
                Lembrete semanal
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Escolha o melhor dia e horário para guardar
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Toggle Switch */}
        <div className="mt-5 flex items-center justify-between rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/70 dark:border-[#334155] px-4 py-3">
          <span className="text-sm font-bold text-slate-800 dark:text-slate-100">
            Ativar lembrete
          </span>
          <button
            type="button"
            role="switch"
            aria-checked={enabled}
            onClick={() => setEnabled((prev) => !prev)}
            className={`relative inline-flex h-7 w-12 items-center rounded-full transition-colors ${
              enabled ? 'bg-[#059669]' : 'bg-slate-300 dark:bg-slate-600'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition-transform ${
                enabled ? 'translate-x-6' : 'translate-x-1'
              }`}
            />
          </button>
        </div>

        {/* Day Picker */}
        <div className="mt-4">
          <label className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-2">
            Dia da semana
          </label>
          <div className="grid grid-cols-4 gap-2">
            {DAYS_OF_WEEK.map((day) => {
              const selected = dayOfWeek === day.value;
              return (
                <button
                  key={day.value}
                  type="button"
                  onClick={() => {
                    setDayOfWeek(day.value);
                    setEnabled(true);
                  }}
                  className={`h-10 rounded-xl text-xs font-bold border transition-all ${
                    selected
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 dark:bg-[#0F172A] border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-300 hover:border-emerald-400'
                  }`}
                >
                  {day.label.slice(0, 3)}
                </button>
              );
            })}
          </div>
        </div>

        {/* Time Picker */}
        <div className="mt-4">
          <label
            htmlFor="reminder-time"
            className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
          >
            Horário
          </label>
          <input
            id="reminder-time"
            type="time"
            value={time}
            onChange={(e) => {
              setTime(e.target.value || '19:00');
              setEnabled(true);
            }}
            className="w-full h-11 rounded-xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-[#0F172A] px-3.5 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 tabular-nums"
          />
        </div>

        {/* Live preview */}
        <p className="mt-4 rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/70 dark:border-emerald-500/25 px-3.5 py-2.5 text-xs text-emerald-800 dark:text-emerald-300 leading-relaxed">
          {formatReminderSummary(dayOfWeek, time)}
        </p>

        {notifNote && (
          <p className="mt-2 text-xs text-amber-600 dark:text-amber-400">{notifNote}</p>
        )}

        <button
          type="button"
          onClick={() => {
            const nextConfig: ReminderConfig = { enabled: true, dayOfWeek, time };
            onSave(nextConfig);
            onAddToCalendar(nextConfig);
            onClose();
          }}
          className="mt-4 flex w-full h-11 items-center justify-center gap-2 rounded-2xl border border-emerald-200 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-500/15 text-xs sm:text-sm font-bold text-emerald-700 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 active:scale-[0.98] transition-all"
        >
          <CalendarPlus className="h-4 w-4 shrink-0" />
          <span>Adicionar alerta ao Calendário (.ics)</span>
        </button>

        <div className="mt-3 grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onClose}
            className="h-12 rounded-2xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200"
          >
            Cancelar
          </button>
          <button
            type="button"
            onClick={handleSave}
            className="h-12 rounded-2xl bg-[#059669] text-sm font-bold text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700 active:scale-[0.98] transition-all"
          >
            Salvar lembrete
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 5. Create Custom Challenge Modal (FAB +)
 * ========================================================================== */
interface CreateCustomChallengeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (challenge: Challenge) => void;
}

const RHYTHM_OPTIONS = ['1x por semana', 'Diário', 'Quinzenal', 'Flexível'];

export const CreateCustomChallengeModal: React.FC<CreateCustomChallengeModalProps> = ({
  isOpen,
  onClose,
  onCreate,
}) => {
  const [name, setName] = useState('');
  const [goalRaw, setGoalRaw] = useState('1000');
  const [squareCount, setSquareCount] = useState(20);
  const [distribution, setDistribution] = useState<CustomDistribution>('escalonado');
  const [rhythm, setRhythm] = useState('1x por semana');
  const [error, setError] = useState<string | null>(null);

  const parsedGoal = useMemo(() => {
    const digits = goalRaw.replace(/\D/g, '');
    const n = parseInt(digits, 10);
    return Number.isFinite(n) ? n : 0;
  }, [goalRaw]);

  const previewValues = useMemo(() => {
    if (parsedGoal < squareCount) return [];
    return buildCustomSquareValues(parsedGoal, squareCount, distribution);
  }, [parsedGoal, squareCount, distribution]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim() || `Desafio ${formatBRL(parsedGoal)}`;
    if (parsedGoal < squareCount) {
      setError(`A meta precisa ser de pelo menos ${formatBRL(squareCount)} para ${squareCount} quadradinhos.`);
      return;
    }
    if (parsedGoal > 1000000) {
      setError('Informe uma meta de até R$ 1.000.000.');
      return;
    }

    const values = buildCustomSquareValues(parsedGoal, squareCount, distribution);
    const totalGoal = values.reduce((acc, v) => acc + v, 0);

    const newChallenge: Challenge = {
      id: `custom-${Date.now()}`,
      name: trimmedName,
      isCustom: true,
      totalGoal,
      rhythm,
      description: `Desafio personalizado com ${values.length} quadradinhos (${distribution}).`,
      estimatedMonthly: Math.round(totalGoal / Math.max(1, Math.ceil(values.length / 4))),
      values,
    };

    onCreate(newChallenge);
    setName('');
    setGoalRaw('1000');
    setSquareCount(20);
    setDistribution('escalonado');
    setError(null);
    onClose();
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="custom-challenge-title"
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-slate-950/60 backdrop-blur-xs p-0 sm:p-4"
      onClick={onClose}
    >
      <div
        className="animate-sheet-up w-full max-w-md max-h-[92dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-white dark:bg-[#1E293B] border-t sm:border border-slate-200/80 dark:border-[#334155] p-6 pb-safe shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-slate-300 dark:bg-slate-600 sm:hidden" />

        <div className="flex items-center justify-between">
          <div>
            <h2
              id="custom-challenge-title"
              className="text-lg font-extrabold text-slate-900 dark:text-white"
            >
              Novo desafio personalizado
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Monte sua própria caixinha do seu jeito
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar"
            className="flex h-10 w-10 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-4 space-y-4">
          {/* Name */}
          <div>
            <label
              htmlFor="custom-name"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Nome do desafio
            </label>
            <input
              id="custom-name"
              type="text"
              maxLength={48}
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex: Viagem de Férias, Reserva de Emergência"
              className="w-full h-11 rounded-xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-[#0F172A] px-3.5 text-sm font-semibold text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
            />
          </div>

          {/* Target Goal */}
          <div>
            <label
              htmlFor="custom-goal"
              className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5"
            >
              Meta total (R$)
            </label>
            <div className="relative flex items-center">
              <span className="pointer-events-none absolute left-3.5 text-sm font-bold text-slate-400">
                R$
              </span>
              <input
                id="custom-goal"
                type="text"
                inputMode="numeric"
                value={parsedGoal > 0 ? parsedGoal.toLocaleString('pt-BR') : ''}
                onChange={(e) => {
                  setGoalRaw(e.target.value.replace(/\D/g, '').slice(0, 7));
                  setError(null);
                }}
                placeholder="1.000"
                className="w-full h-11 rounded-xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-[#0F172A] pl-10 pr-3.5 text-sm font-bold text-slate-900 dark:text-white focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/20 tabular-nums"
              />
            </div>
          </div>

          {/* Number of squares */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label
                htmlFor="custom-count"
                className="text-xs font-bold text-slate-600 dark:text-slate-300"
              >
                Quantidade de quadradinhos
              </label>
              <span className="text-sm font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                {squareCount} quadradinhos
              </span>
            </div>
            <input
              id="custom-count"
              type="range"
              min={5}
              max={100}
              step={5}
              value={squareCount}
              onChange={(e) => {
                setSquareCount(Number(e.target.value));
                setError(null);
              }}
              className="w-full accent-emerald-600 cursor-pointer"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400 tabular-nums">
              <span>5</span>
              <span>25</span>
              <span>50</span>
              <span>75</span>
              <span>100</span>
            </div>
          </div>

          {/* Distribution Mode */}
          <div>
            <span className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Distribuição dos valores
            </span>
            <div className="grid grid-cols-3 gap-2">
              {(
                [
                  { id: 'escalonado', label: 'Por linhas' },
                  { id: 'igual', label: 'Iguais' },
                  { id: 'progressivo', label: 'Progressivo' },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setDistribution(opt.id)}
                  className={`h-10 rounded-xl border text-xs font-bold transition-all ${
                    distribution === opt.id
                      ? 'bg-emerald-600 border-emerald-600 text-white'
                      : 'bg-slate-50 dark:bg-[#0F172A] border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Rhythm */}
          <div>
            <span className="block text-xs font-bold text-slate-600 dark:text-slate-300 mb-1.5">
              Ritmo sugerido
            </span>
            <div className="grid grid-cols-2 gap-2">
              {RHYTHM_OPTIONS.map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRhythm(r)}
                  className={`h-10 rounded-xl border text-xs font-bold transition-all ${
                    rhythm === r
                      ? 'bg-slate-900 dark:bg-emerald-600 border-slate-900 dark:border-emerald-600 text-white'
                      : 'bg-slate-50 dark:bg-[#0F172A] border-slate-200 dark:border-[#334155] text-slate-700 dark:text-slate-300'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          {/* Live preview of generated values */}
          {previewValues.length > 0 && (
            <div className="rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/70 dark:border-[#334155] p-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-semibold text-slate-500 dark:text-slate-400">
                  Prévia dos quadradinhos
                </span>
                <span className="font-extrabold text-emerald-600 dark:text-emerald-400 tabular-nums">
                  {formatBRL(Math.min(...previewValues))} a {formatBRL(Math.max(...previewValues))}
                </span>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {previewValues.slice(0, 6).map((v, i) => (
                  <span
                    key={i}
                    className="rounded-lg bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-bold text-slate-700 dark:text-slate-200 tabular-nums"
                  >
                    {formatBRL(v)}
                  </span>
                ))}
                {previewValues.length > 6 && (
                  <span className="rounded-lg px-1.5 py-1 text-[11px] font-semibold text-slate-400">
                    +{previewValues.length - 6} ...
                  </span>
                )}
              </div>
            </div>
          )}

          {error && <p className="text-xs font-semibold text-rose-600 dark:text-rose-400">{error}</p>}

          <div className="pt-1 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="h-12 rounded-2xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-slate-800 text-sm font-bold text-slate-700 dark:text-slate-200"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="h-12 rounded-2xl bg-[#059669] text-sm font-bold text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700 active:scale-[0.98] transition-all"
            >
              Criar desafio
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
