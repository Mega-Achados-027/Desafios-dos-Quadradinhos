import { Challenge, CustomDistribution, SalaryBracket, SalaryBracketId } from '../types';

function repeatValues(groups: Array<[number, number]>): number[] {
  const result: number[] = [];
  for (const [count, value] of groups) {
    for (let i = 0; i < count; i++) {
      result.push(value);
    }
  }
  return result;
}

function sequence(count: number, start: number, step: number): number[] {
  return Array.from({ length: count }, (_, idx) => start + idx * step);
}

/**
 * Generates an exact sequence of BRL values using integer centavos to avoid floating-point drift.
 */
function sequenceCents(count: number, startCents: number, stepCents: number): number[] {
  return Array.from({ length: count }, (_, idx) => (startCents + idx * stepCents) / 100);
}

export const SALARY_BRACKETS: SalaryBracket[] = [
  {
    id: 'faixa-1',
    label: 'Até R$ 1.800',
    shortLabel: 'Até R$ 1.800',
    min: 0,
    max: 1800,
    referenceSalary: 1600,
    safeRangeLabel: 'R$ 140 a R$ 360/mês',
  },
  {
    id: 'faixa-2',
    label: 'De R$ 1.801 a R$ 3.500',
    shortLabel: 'R$ 1.801 – R$ 3.500',
    min: 1801,
    max: 3500,
    referenceSalary: 2650,
    safeRangeLabel: 'R$ 180 a R$ 700/mês',
  },
  {
    id: 'faixa-3',
    label: 'De R$ 3.501 a R$ 6.000',
    shortLabel: 'R$ 3.501 – R$ 6.000',
    min: 3501,
    max: 6000,
    referenceSalary: 4750,
    safeRangeLabel: 'R$ 350 a R$ 1.200/mês',
  },
  {
    id: 'faixa-4',
    label: 'Acima de R$ 6.000',
    shortLabel: 'Acima de R$ 6.000',
    min: 6001,
    max: null,
    referenceSalary: 8000,
    safeRangeLabel: 'R$ 600 a R$ 1.600+/mês',
  },
];

export const PRESET_CHALLENGES: Challenge[] = [
  // =========================================================================
  // FAIXA 1 — Até R$ 1.800
  // =========================================================================
  {
    id: 'f1-100-depositos-light',
    name: 'Desafio 100 Depósitos Light',
    bracketIds: ['faixa-1'],
    totalGoal: 1262.5,
    rhythm: 'Flexível (2 a 3x por semana)',
    description:
      '100 quadradinhos de R$ 0,25 em R$ 0,25 (de R$ 0,25 até R$ 25,00). Leve para começar sem pesar no bolso.',
    estimatedMonthly: 130,
    values: sequenceCents(100, 25, 25),
  },
  {
    id: 'f1-200-depositos-light',
    name: 'Desafio 200 Depósitos Light',
    bracketIds: ['faixa-1'],
    totalGoal: 2000,
    rhythm: 'Flexível',
    description:
      '200 quadradinhos usando notas reais: 50x R$ 2, 60x R$ 5, 50x R$ 10, 30x R$ 20 e 10x R$ 50.',
    estimatedMonthly: 170,
    values: repeatValues([
      [50, 2],
      [60, 5],
      [50, 10],
      [30, 20],
      [10, 50],
    ]),
  },
  {
    id: 'f1-meta-2mil-2027',
    name: 'Meta R$ 2 Mil em 2027',
    bracketIds: ['faixa-1'],
    totalGoal: 2016,
    rhythm: '1 a 2x por semana',
    description:
      '63 quadradinhos sequenciais de R$ 1 até R$ 63 para construir sua reserva ao longo do ano.',
    estimatedMonthly: 168,
    values: sequence(63, 1, 1),
  },
  {
    id: 'f1-500',
    name: 'Desafio R$ 500',
    bracketIds: ['faixa-1'],
    totalGoal: 500,
    rhythm: '1x por semana',
    description:
      'Opção rápida: 5x R$ 10, 5x R$ 20, 5x R$ 30 e 5x R$ 40 para criar o hábito rapidamente.',
    estimatedMonthly: 100,
    values: repeatValues([
      [5, 10],
      [5, 20],
      [5, 30],
      [5, 40],
    ]),
  },

  // =========================================================================
  // FAIXA 2 — De R$ 1.801 a R$ 3.500
  // =========================================================================
  {
    id: 'f2-100-depositos-medio',
    name: 'Desafio 100 Depósitos Médio',
    bracketIds: ['faixa-2'],
    totalGoal: 2525,
    rhythm: 'Flexível (2 a 3x por semana)',
    description:
      '100 quadradinhos de R$ 0,50 em R$ 0,50 (de R$ 0,50 até R$ 50,00) no seu ritmo.',
    estimatedMonthly: 255,
    values: sequenceCents(100, 50, 50),
  },
  {
    id: 'f2-200-depositos-medio',
    name: 'Desafio 200 Depósitos Médio',
    bracketIds: ['faixa-2'],
    totalGoal: 5000,
    rhythm: 'Flexível',
    description:
      '200 quadradinhos: 50x R$ 5, 50x R$ 10, 50x R$ 20, 35x R$ 50 e 15x R$ 100.',
    estimatedMonthly: 420,
    values: repeatValues([
      [50, 5],
      [50, 10],
      [50, 20],
      [35, 50],
      [15, 100],
    ]),
  },
  {
    id: 'f2-meta-4mil-2027',
    name: 'Meta R$ 4 Mil em 2027',
    bracketIds: ['faixa-2'],
    totalGoal: 4095,
    rhythm: '2x por semana',
    description:
      '90 quadradinhos sequenciais de R$ 1 até R$ 90 para chegar a mais de R$ 4 mil no ano.',
    estimatedMonthly: 345,
    values: sequence(90, 1, 1),
  },
  {
    id: 'f2-1500',
    name: 'Desafio R$ 1.500',
    bracketIds: ['faixa-2'],
    totalGoal: 1500,
    rhythm: '1x por semana',
    description:
      '5x R$ 20, 5x R$ 40, 5x R$ 60, 5x R$ 80 e 5x R$ 100. Equilibrado e muito satisfatório.',
    estimatedMonthly: 240,
    values: repeatValues([
      [5, 20],
      [5, 40],
      [5, 60],
      [5, 80],
      [5, 100],
    ]),
  },

  // =========================================================================
  // FAIXA 3 — De R$ 3.501 a R$ 6.000
  // =========================================================================
  {
    id: 'f3-100-envelopes',
    name: 'Desafio 100 Depósitos Clássico',
    bracketIds: ['faixa-3'],
    totalGoal: 5050,
    rhythm: 'Flexível (2 a 3x por semana)',
    description: '100 quadradinhos sequenciais de R$ 1 até R$ 100 para evoluir no seu ritmo.',
    estimatedMonthly: 505,
    values: sequence(100, 1, 1),
  },

  // =========================================================================
  // FAIXA 4 — Acima de R$ 6.000 (100 Depósitos Turbo primeiro na lista)
  // =========================================================================
  {
    id: 'f4-100-envelopes-dobrado',
    name: 'Desafio 100 Depósitos Turbo',
    bracketIds: ['faixa-4'],
    totalGoal: 10100,
    rhythm: 'Flexível (2 a 3x por semana)',
    description:
      '100 quadradinhos de R$ 2 em R$ 2 (de R$ 2 até R$ 200) para juntar mais de R$ 10 mil.',
    estimatedMonthly: 1010,
    values: sequence(100, 2, 2),
  },

  // =========================================================================
  // FAIXA 3 e FAIXA 4 — 200 Depósitos Clássico (sem duplicação, 2º em ambas)
  // =========================================================================
  {
    id: 'classic-200-depositos',
    name: 'Desafio 200 Depósitos Clássico',
    bracketIds: ['faixa-3', 'faixa-4'],
    totalGoal: 10000,
    rhythm: 'Flexível (conforme sobrar no mês)',
    description:
      '200 quadradinhos: 20x R$ 5, 50x R$ 10, 45x R$ 20, 40x R$ 50, 25x R$ 100 e 20x R$ 200.',
    estimatedMonthly: 835,
    values: repeatValues([
      [20, 5],
      [50, 10],
      [45, 20],
      [40, 50],
      [25, 100],
      [20, 200],
    ]),
  },
  {
    id: 'f3-meta-7mil-2027',
    name: 'Meta R$ 7 Mil em 2027',
    bracketIds: ['faixa-3'],
    totalGoal: 7021,
    rhythm: '2 a 3x por semana',
    description:
      '118 quadradinhos sequenciais de R$ 1 até R$ 118 para acumular R$ 7.021 durante o ano.',
    estimatedMonthly: 585,
    values: sequence(118, 1, 1),
  },
  {
    id: 'f4-10mil-2027',
    name: 'Meta R$ 10 Mil em 2027',
    bracketIds: ['faixa-4'],
    totalGoal: 10011,
    rhythm: '2 a 3x por semana durante o ano',
    description:
      '141 quadradinhos sequenciais de R$ 1 até R$ 141 para fechar o ano com R$ 10.011.',
    estimatedMonthly: 835,
    values: sequence(141, 1, 1),
  },

  // =========================================================================
  // Legacy presets kept without bracketIds so existing localStorage sessions remain valid
  // =========================================================================
  {
    id: 'f1-52-semanas-leve',
    name: 'Desafio 52 Semanas Leve',
    totalGoal: 1378,
    rhythm: '1x por semana',
    description: '52 quadradinhos progressivos de R$ 1 a R$ 52 ao longo de 1 ano.',
    estimatedMonthly: 115,
    values: sequence(52, 1, 1),
  },
  {
    id: 'f1-30-dias-rapido',
    name: 'Desafio 30 Dias Rápido',
    totalGoal: 465,
    rhythm: 'Diário',
    description: '30 quadradinhos de R$ 1 a R$ 30 para ver resultado já no primeiro mês.',
    estimatedMonthly: 465,
    values: sequence(30, 1, 1),
  },
  {
    id: 'f2-2080-13-semanas',
    name: 'Desafio R$ 2.080 em 13 Semanas',
    totalGoal: 2080,
    rhythm: '1x por semana',
    description: '13 quadradinhos trimestrais aumentando R$ 10 por semana (R$ 100 a R$ 220).',
    estimatedMonthly: 640,
    values: sequence(13, 100, 10),
  },
  {
    id: 'f2-52-semanas-base-2',
    name: 'Desafio 52 Semanas Base R$ 2',
    totalGoal: 2756,
    rhythm: '1x por semana',
    description: '52 quadradinhos de R$ 2 a R$ 104 para construir uma reserva sólida no ano.',
    estimatedMonthly: 230,
    values: sequence(52, 2, 2),
  },
  {
    id: 'f3-5000',
    name: 'Desafio R$ 5.000',
    totalGoal: 5000,
    rhythm: 'Quinzenal / Semanal',
    description: '25 quadradinhos: 5x R$100, 5x R$150, 5x R$200, 5x R$250 e 5x R$300.',
    estimatedMonthly: 600,
    values: repeatValues([
      [5, 100],
      [5, 150],
      [5, 200],
      [5, 250],
      [5, 300],
    ]),
  },
  {
    id: 'f3-52-semanas-base-5',
    name: 'Desafio 52 Semanas Base R$ 5',
    totalGoal: 6890,
    rhythm: '1x por semana',
    description: '52 quadradinhos de R$ 5 a R$ 260 com evolução constante semana a semana.',
    estimatedMonthly: 575,
    values: sequence(52, 5, 5),
  },
  {
    id: 'f4-10000',
    name: 'Desafio R$ 10.000',
    totalGoal: 10000,
    rhythm: 'Semanal',
    description: '25 quadradinhos: 5x R$200, 5x R$300, 5x R$400, 5x R$500 e 5x R$600.',
    estimatedMonthly: 1600,
    values: repeatValues([
      [5, 200],
      [5, 300],
      [5, 400],
      [5, 500],
      [5, 600],
    ]),
  },
  {
    id: 'f4-52-semanas-base-10',
    name: 'Desafio 52 Semanas Base R$ 10',
    totalGoal: 13780,
    rhythm: '1x por semana',
    description: '52 quadradinhos de R$ 10 a R$ 520 para metas ambiciosas no ano.',
    estimatedMonthly: 1150,
    values: sequence(52, 10, 10),
  },
];

export function getBracketForSalary(salary: number): SalaryBracketId {
  if (salary <= 1800) return 'faixa-1';
  if (salary <= 3500) return 'faixa-2';
  if (salary <= 6000) return 'faixa-3';
  return 'faixa-4';
}

export function getChallengesByBracket(bracketId: SalaryBracketId): Challenge[] {
  return PRESET_CHALLENGES.filter((c) => c.bracketIds?.includes(bracketId));
}

/**
 * Generates an exact array of square values that sums precisely to `totalGoal`.
 */
export function buildCustomSquareValues(
  totalGoal: number,
  count: number,
  distribution: CustomDistribution
): number[] {
  const safeCount = Math.max(5, Math.min(100, Math.round(count)));
  const safeGoal = Math.max(safeCount, Math.round(totalGoal));

  if (distribution === 'igual') {
    const base = Math.floor(safeGoal / safeCount);
    const remainder = safeGoal - base * safeCount;
    return Array.from({ length: safeCount }, (_, i) => (i >= safeCount - remainder ? base + 1 : base));
  }

  if (distribution === 'progressivo') {
    // Linear ramp from ~0.5x avg to ~1.5x avg
    const weights = Array.from({ length: safeCount }, (_, i) =>
      safeCount === 1 ? 1 : 0.4 + (1.2 * i) / (safeCount - 1)
    );
    const weightSum = weights.reduce((acc, w) => acc + w, 0);
    const raw = weights.map((w) => Math.max(1, Math.round((w / weightSum) * safeGoal)));
    let diff = safeGoal - raw.reduce((acc, v) => acc + v, 0);
    let idx = safeCount - 1;
    while (diff !== 0) {
      if (diff > 0) {
        raw[idx] += 1;
        diff -= 1;
      } else if (raw[idx] > 1) {
        raw[idx] -= 1;
        diff += 1;
      }
      idx = idx > 0 ? idx - 1 : safeCount - 1;
    }
    return raw;
  }

  // 'escalonado': grouped in rows of 5 with ascending tier values
  const rows = Math.ceil(safeCount / 5);
  const rowWeights = Array.from({ length: rows }, (_, r) => r + 1);
  const perSquareWeights: number[] = [];
  for (let i = 0; i < safeCount; i++) {
    perSquareWeights.push(rowWeights[Math.floor(i / 5)]);
  }
  const totalWeight = perSquareWeights.reduce((a, b) => a + b, 0);
  const raw = perSquareWeights.map((w) => Math.max(1, Math.round((w / totalWeight) * safeGoal)));

  // Normalize so sum equals safeGoal while preserving row cleanliness as much as possible
  let diff = safeGoal - raw.reduce((a, b) => a + b, 0);
  let idx = safeCount - 1;
  while (diff !== 0) {
    if (diff > 0) {
      raw[idx] += 1;
      diff -= 1;
    } else if (raw[idx] > 1) {
      raw[idx] -= 1;
      diff += 1;
    }
    idx = idx > 0 ? idx - 1 : safeCount - 1;
  }
  return raw;
}
