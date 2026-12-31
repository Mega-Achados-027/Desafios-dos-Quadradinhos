export type SalaryBracketId = 'faixa-1' | 'faixa-2' | 'faixa-3' | 'faixa-4';

export interface SalaryBracket {
  id: SalaryBracketId;
  label: string;
  shortLabel: string;
  min: number;
  max: number | null;
  referenceSalary: number;
  safeRangeLabel: string;
}

export interface Challenge {
  id: string;
  name: string;
  bracketIds?: SalaryBracketId[];
  isCustom?: boolean;
  totalGoal: number;
  rhythm: string;
  description: string;
  estimatedMonthly: number;
  values: number[];
}

export interface ChallengeProgress {
  /** Maps square index (0-based) to ISO timestamp string when deposited */
  completed: Record<number, string>;
}

export interface ReminderConfig {
  enabled: boolean;
  /** 0 = Domingo, 1 = Segunda, ..., 6 = Sábado */
  dayOfWeek: number;
  /** HH:mm format, e.g., "19:00" */
  time: string;
}

export type ThemeMode = 'light' | 'dark';

export type CustomDistribution = 'escalonado' | 'igual' | 'progressivo';

export type DepositPaceId =
  | 'daily'
  | 'weekdays'
  | '3x_week'
  | '2x_week'
  | '1x_week'
  | 'biweekly';
