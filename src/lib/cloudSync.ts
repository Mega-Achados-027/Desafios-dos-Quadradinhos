import {
  doc,
  getDoc,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from 'firebase/firestore';
import {
  Challenge,
  ChallengeProgress,
  DepositPaceId,
  ReminderConfig,
  SalaryBracketId,
  ThemeMode,
} from '../types';
import { db, handleFirestoreError, OperationType } from './firebase';

export interface UserSyncPayload {
  faixaSalarial: SalaryBracketId;
  salarioExato: string;
  desafioAtivoId: string | null;
  progressoDesafios: Record<string, ChallengeProgress>;
  desafiosPersonalizados: Challenge[];
  ritmoPorDesafio: Record<string, DepositPaceId>;
  preferenciasLembrete: ReminderConfig;
  tema: ThemeMode;
}

export interface CloudSyncDocument extends UserSyncPayload {
  uid: string;
  createdAt?: Timestamp;
  updatedAt?: Timestamp;
}

const VALID_BRACKETS: SalaryBracketId[] = ['faixa-1', 'faixa-2', 'faixa-3', 'faixa-4'];
const VALID_PACES: DepositPaceId[] = [
  'daily',
  'weekdays',
  '3x_week',
  '2x_week',
  '1x_week',
  'biweekly',
];
const ID_REGEX = /^[a-zA-Z0-9_-]{1,80}$/;

/**
 * Sanitizes outgoing payload to strictly conform to firebase-blueprint.json & firestore.rules bounds.
 */
export function sanitizeSyncPayload(payload: UserSyncPayload): UserSyncPayload {
  const faixaSalarial: SalaryBracketId = VALID_BRACKETS.includes(payload.faixaSalarial)
    ? payload.faixaSalarial
    : 'faixa-1';

  const salarioExato = String(payload.salarioExato ?? '')
    .replace(/\D/g, '')
    .slice(0, 20);

  const desafioAtivoId =
    payload.desafioAtivoId && ID_REGEX.test(payload.desafioAtivoId)
      ? payload.desafioAtivoId
      : null;

  // Bound progress entries to max 50 challenges
  const progressoEntries = Object.entries(payload.progressoDesafios || {}).slice(0, 50);
  const progressoDesafios: Record<string, ChallengeProgress> = {};
  for (const [cid, prog] of progressoEntries) {
    if (!ID_REGEX.test(cid) || !prog || typeof prog !== 'object') continue;
    const completed: Record<number, string> = {};
    if (prog.completed && typeof prog.completed === 'object') {
      for (const [idxKey, ts] of Object.entries(prog.completed)) {
        const idx = Number(idxKey);
        if (Number.isInteger(idx) && idx >= 0 && idx < 500 && typeof ts === 'string') {
          completed[idx] = ts.slice(0, 40);
        }
      }
    }
    progressoDesafios[cid] = { completed };
  }

  // Bound custom challenges to max 25 items
  const desafiosPersonalizados: Challenge[] = (payload.desafiosPersonalizados || [])
    .slice(0, 25)
    .filter((c) => c && typeof c === 'object' && ID_REGEX.test(c.id))
    .map((c) => ({
      id: c.id,
      name: String(c.name || 'Desafio Personalizado').slice(0, 60),
      isCustom: true,
      totalGoal: Number(c.totalGoal) || 0,
      rhythm: String(c.rhythm || 'Flexível').slice(0, 50),
      description: String(c.description || '').slice(0, 200),
      estimatedMonthly: Number(c.estimatedMonthly) || 0,
      values: Array.isArray(c.values)
        ? c.values.slice(0, 250).map((v) => Number(v) || 0)
        : [],
    }));

  // Bound pace map to max 50 entries
  const ritmoEntries = Object.entries(payload.ritmoPorDesafio || {}).slice(0, 50);
  const ritmoPorDesafio: Record<string, DepositPaceId> = {};
  for (const [cid, pace] of ritmoEntries) {
    if (ID_REGEX.test(cid) && VALID_PACES.includes(pace)) {
      ritmoPorDesafio[cid] = pace;
    }
  }

  const rawRem = payload.preferenciasLembrete;
  const preferenciasLembrete: ReminderConfig = {
    enabled: Boolean(rawRem?.enabled),
    dayOfWeek:
      typeof rawRem?.dayOfWeek === 'number' &&
      Number.isInteger(rawRem.dayOfWeek) &&
      rawRem.dayOfWeek >= 0 &&
      rawRem.dayOfWeek <= 6
        ? rawRem.dayOfWeek
        : 0,
    time:
      typeof rawRem?.time === 'string' && rawRem.time.length >= 4 && rawRem.time.length <= 10
        ? rawRem.time
        : '19:00',
  };

  const tema: ThemeMode = payload.tema === 'dark' ? 'dark' : 'light';

  return {
    faixaSalarial,
    salarioExato,
    desafioAtivoId,
    progressoDesafios,
    desafiosPersonalizados,
    ritmoPorDesafio,
    preferenciasLembrete,
    tema,
  };
}

export function countTotalCompletedSquares(
  progressMap: Record<string, ChallengeProgress>
): number {
  let total = 0;
  for (const prog of Object.values(progressMap || {})) {
    if (prog && prog.completed) {
      total += Object.keys(prog.completed).length;
    }
  }
  return total;
}

export function hasMeaningfulProgress(payload: UserSyncPayload): boolean {
  return (
    countTotalCompletedSquares(payload.progressoDesafios) > 0 ||
    (payload.desafiosPersonalizados?.length ?? 0) > 0
  );
}

/**
 * Deterministic fingerprint to compare whether local and cloud states differ meaningfully.
 */
export function buildProgressFingerprint(payload: UserSyncPayload): string {
  const sortedProgress: Record<string, string[]> = {};
  for (const cid of Object.keys(payload.progressoDesafios || {}).sort()) {
    const keys = Object.keys(payload.progressoDesafios[cid]?.completed || {}).sort();
    if (keys.length > 0) {
      sortedProgress[cid] = keys;
    }
  }

  const sortedCustomIds = (payload.desafiosPersonalizados || [])
    .map((c) => `${c.id}:${c.totalGoal}:${c.values.length}`)
    .sort();

  return JSON.stringify({
    p: sortedProgress,
    c: sortedCustomIds,
  });
}

export async function fetchCloudUserState(uid: string): Promise<CloudSyncDocument | null> {
  if (!db) return null;
  const path = `users/${uid}`;
  try {
    const snap = await getDoc(doc(db, 'users', uid));
    if (!snap.exists()) return null;
    const raw = snap.data() as Partial<CloudSyncDocument>;
    const sanitized = sanitizeSyncPayload({
      faixaSalarial: raw.faixaSalarial ?? 'faixa-1',
      salarioExato: raw.salarioExato ?? '',
      desafioAtivoId: raw.desafioAtivoId ?? null,
      progressoDesafios: raw.progressoDesafios ?? {},
      desafiosPersonalizados: raw.desafiosPersonalizados ?? [],
      ritmoPorDesafio: raw.ritmoPorDesafio ?? {},
      preferenciasLembrete: raw.preferenciasLembrete ?? {
        enabled: false,
        dayOfWeek: 0,
        time: '19:00',
      },
      tema: raw.tema ?? 'light',
    });
    return {
      ...sanitized,
      uid,
      createdAt: raw.createdAt,
      updatedAt: raw.updatedAt,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.GET, path);
  }
}

export async function saveCloudUserState(
  uid: string,
  payload: UserSyncPayload,
  docExistsHint: boolean
): Promise<void> {
  if (!db) return;
  const path = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const clean = sanitizeSyncPayload(payload);

  if (docExistsHint) {
    try {
      await updateDoc(ref, {
        ...clean,
        updatedAt: serverTimestamp(),
      });
      return;
    } catch (error: unknown) {
      const code =
        typeof error === 'object' && error !== null && 'code' in error
          ? String((error as { code?: string }).code)
          : '';
      if (code !== 'not-found') {
        handleFirestoreError(error, OperationType.UPDATE, path);
      }
      // Fall through to create if document does not exist
    }
  }

  try {
    await setDoc(ref, {
      uid,
      ...clean,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, path);
  }
}
