export function toCents(value: number): number {
  return Math.round(value * 100);
}

export function formatBRL(value: number): string {
  const cents = toCents(value);
  const hasCents = Math.abs(cents % 100) !== 0;
  const amount = cents / 100;
  return `R$ ${amount.toLocaleString('pt-BR', {
    minimumFractionDigits: hasCents ? 2 : 0,
    maximumFractionDigits: hasCents ? 2 : 0,
  })}`;
}

export function formatBRLCompact(value: number): string {
  return formatBRL(value);
}

export const DAYS_OF_WEEK = [
  { value: 0, label: 'Domingo', preposition: 'no domingo' },
  { value: 1, label: 'Segunda-feira', preposition: 'na segunda' },
  { value: 2, label: 'Terça-feira', preposition: 'na terça' },
  { value: 3, label: 'Quarta-feira', preposition: 'na quarta' },
  { value: 4, label: 'Quinta-feira', preposition: 'na quinta' },
  { value: 5, label: 'Sexta-feira', preposition: 'na sexta' },
  { value: 6, label: 'Sábado', preposition: 'no sábado' },
];

export function formatReminderSummary(dayOfWeek: number, time: string): string {
  const dayObj = DAYS_OF_WEEK.find((d) => d.value === dayOfWeek) ?? DAYS_OF_WEEK[0];
  const [hh, mm] = time.split(':');
  const formattedHour = mm === '00' ? `${parseInt(hh, 10)}h` : `${parseInt(hh, 10)}h${mm}`;
  return `Lembrete às ${formattedHour} ${dayObj.preposition}, se você ainda não guardou na semana`;
}

/**
 * Checks whether an ISO timestamp falls inside the current calendar week (Sunday 00:00 -> Saturday 23:59).
 */
export function isTimestampInCurrentWeek(iso: string): boolean {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return false;

  const now = new Date();
  const startOfWeek = new Date(now);
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(now.getDate() - now.getDay());

  const endOfWeek = new Date(startOfWeek);
  endOfWeek.setDate(startOfWeek.getDate() + 7);

  return date >= startOfWeek && date < endOfWeek;
}

/**
 * Soft pastel row palettes for Light Mode & translucent high-contrast tones for Dark Mode.
 */
export const ROW_PALETTES = [
  {
    light:
      'bg-emerald-50 border-emerald-200/80 text-emerald-950 hover:bg-emerald-100/80 active:bg-emerald-100',
    dark: 'dark:bg-emerald-500/12 dark:border-emerald-400/25 dark:text-emerald-200 dark:hover:bg-emerald-500/20',
  },
  {
    light:
      'bg-sky-50 border-sky-200/80 text-sky-950 hover:bg-sky-100/80 active:bg-sky-100',
    dark: 'dark:bg-sky-500/12 dark:border-sky-400/25 dark:text-sky-200 dark:hover:bg-sky-500/20',
  },
  {
    light:
      'bg-indigo-50 border-indigo-200/80 text-indigo-950 hover:bg-indigo-100/80 active:bg-indigo-100',
    dark: 'dark:bg-indigo-500/12 dark:border-indigo-400/25 dark:text-indigo-200 dark:hover:bg-indigo-500/20',
  },
  {
    light:
      'bg-amber-50 border-amber-200/80 text-amber-950 hover:bg-amber-100/80 active:bg-amber-100',
    dark: 'dark:bg-amber-500/12 dark:border-amber-400/25 dark:text-amber-200 dark:hover:bg-amber-500/20',
  },
  {
    light:
      'bg-rose-50 border-rose-200/80 text-rose-950 hover:bg-rose-100/80 active:bg-rose-100',
    dark: 'dark:bg-rose-500/12 dark:border-rose-400/25 dark:text-rose-200 dark:hover:bg-rose-500/20',
  },
];
