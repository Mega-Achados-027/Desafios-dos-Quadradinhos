import { DepositPaceId } from '../types';

export interface DepositPaceOption {
  id: DepositPaceId;
  label: string;
  helper: string;
  depositsPerWeek: number;
}

export const DEPOSIT_PACE_OPTIONS: DepositPaceOption[] = [
  { id: 'daily', label: '1x por dia', helper: '7/sem', depositsPerWeek: 7 },
  { id: 'weekdays', label: '5x por semana', helper: 'dias úteis', depositsPerWeek: 5 },
  { id: '3x_week', label: '3x por semana', helper: '3/sem', depositsPerWeek: 3 },
  { id: '2x_week', label: '2x por semana', helper: '2/sem', depositsPerWeek: 2 },
  { id: '1x_week', label: '1x por semana', helper: '1/sem', depositsPerWeek: 1 },
  { id: 'biweekly', label: 'A cada 15 dias', helper: '0,5/sem', depositsPerWeek: 0.5 },
];

const MONTHS_PT = [
  'Jan',
  'Fev',
  'Mar',
  'Abr',
  'Mai',
  'Jun',
  'Jul',
  'Ago',
  'Set',
  'Out',
  'Nov',
  'Dez',
];

export function getPaceOption(id: DepositPaceId): DepositPaceOption {
  return (
    DEPOSIT_PACE_OPTIONS.find((opt) => opt.id === id) ??
    DEPOSIT_PACE_OPTIONS[4] // 1x por semana fallback
  );
}

export function getDefaultPaceForChallenge(rhythm: string): DepositPaceId {
  const lower = rhythm.toLowerCase();
  if (lower.includes('diário') || lower.includes('diario') || lower.includes('1x por dia')) {
    return 'daily';
  }
  if (lower.includes('5x')) return 'weekdays';
  if (lower.includes('2 a 3x') || lower.includes('3x')) return '3x_week';
  if (lower.includes('2x') || lower.includes('flexível') || lower.includes('flexivel')) {
    return '2x_week';
  }
  if (lower.includes('quinzenal') || lower.includes('15 dias')) return 'biweekly';
  return '1x_week';
}

export interface PaceForecast {
  remainingDays: number;
  timeRemainingLabel: string;
  estimatedDateLabel: string | null;
  isCompleted: boolean;
}

function formatDurationPt(days: number): string {
  if (days <= 0) return 'Concluído!';

  if (days < 7) {
    return days === 1 ? 'Falta ~1 dia' : `Faltam ~${days} dias`;
  }

  if (days < 30) {
    const weeks = Math.floor(days / 7);
    const extraDays = days % 7;
    if (extraDays === 0) {
      return weeks === 1 ? 'Falta ~1 semana' : `Faltam ~${weeks} semanas`;
    }
    const wText = weeks === 1 ? '1 semana' : `${weeks} semanas`;
    const dText = extraDays === 1 ? '1 dia' : `${extraDays} dias`;
    return weeks === 1 ? `Falta ~${wText} e ${dText}` : `Faltam ~${wText} e ${dText}`;
  }

  if (days < 365) {
    let months = Math.floor(days / 30);
    let weeks = Math.round((days % 30) / 7);

    if (weeks >= 4) {
      months += 1;
      weeks = 0;
    }

    if (months >= 12) {
      return 'Falta ~1 ano';
    }

    if (weeks === 0) {
      return months === 1 ? 'Falta ~1 mês' : `Faltam ~${months} meses`;
    }

    const mText = months === 1 ? '1 mês' : `${months} meses`;
    const wText = weeks === 1 ? '1 semana' : `${weeks} semanas`;
    return months === 1 ? `Falta ~${mText} e ${wText}` : `Faltam ~${mText} e ${wText}`;
  }

  let years = Math.floor(days / 365);
  let months = Math.round((days % 365) / 30.4375);

  if (months >= 12) {
    years += 1;
    months = 0;
  }

  if (months === 0) {
    return years === 1 ? 'Falta ~1 ano' : `Faltam ~${years} anos`;
  }

  const yText = years === 1 ? '1 ano' : `${years} anos`;
  const mText = months === 1 ? '1 mês' : `${months} meses`;
  return years === 1 ? `Falta ~${yText} e ${mText}` : `Faltam ~${yText} e ${mText}`;
}

export function calculatePaceForecast(
  remainingSquares: number,
  paceId: DepositPaceId,
  baseDate: Date = new Date()
): PaceForecast {
  if (remainingSquares <= 0) {
    return {
      remainingDays: 0,
      timeRemainingLabel: 'Concluído!',
      estimatedDateLabel: null,
      isCompleted: true,
    };
  }

  const pace = getPaceOption(paceId);
  const remainingDays = Math.ceil((remainingSquares / pace.depositsPerWeek) * 7);

  const targetDate = new Date(baseDate.getTime());
  targetDate.setDate(targetDate.getDate() + remainingDays);

  const day = String(targetDate.getDate()).padStart(2, '0');
  const month = MONTHS_PT[targetDate.getMonth()];
  const year = targetDate.getFullYear();

  const estimatedDateLabel =
    remainingDays < 60 ? `${day}/${month}` : `${month}/${year}`;

  return {
    remainingDays,
    timeRemainingLabel: formatDurationPt(remainingDays),
    estimatedDateLabel,
    isCompleted: false,
  };
}
