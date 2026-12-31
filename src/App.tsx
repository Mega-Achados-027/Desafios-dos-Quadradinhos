import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeftRight,
  Bell,
  BellRing,
  CalendarClock,
  CalendarPlus,
  CheckCircle2,
  ChevronDown,
  Moon,
  PiggyBank,
  Plus,
  RotateCcw,
  Sun,
  Trophy,
} from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { CelebrationBurst, CelebrationOverlay } from './components/CelebrationOverlay';
import { CloudSyncBar, SyncStatus } from './components/CloudSyncBar';
import {
  CreateCustomChallengeModal,
  DepositModal,
  ReminderModal,
  ResetConfirmModal,
  UnmarkModal,
} from './components/Modals';
import { OfflineIndicator, PWAInstallButton } from './components/PWAInstallButton';
import { SalaryPickerView } from './components/SalaryPickerView';
import { SquaresGrid } from './components/SquaresGrid';
import { SignOutModal, SyncConflictModal } from './components/SyncModals';
import { PRESET_CHALLENGES } from './data/challenges';
import { useLocalStorageState } from './hooks/useLocalStorageState';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import { useTheme } from './hooks/useTheme';
import {
  buildProgressFingerprint,
  fetchCloudUserState,
  hasMeaningfulProgress,
  sanitizeSyncPayload,
  saveCloudUserState,
  UserSyncPayload,
} from './lib/cloudSync';
import {
  auth,
  isFirebaseConfigured,
  signInWithGoogleSmart,
  signOutFromGoogle,
} from './lib/firebase';
import {
  Challenge,
  ChallengeProgress,
  DepositPaceId,
  ReminderConfig,
  SalaryBracketId,
} from './types';
import {
  formatBRL,
  formatReminderSummary,
  isTimestampInCurrentWeek,
  toCents,
} from './utils/format';
import {
  calculatePaceForecast,
  DEPOSIT_PACE_OPTIONS,
  getDefaultPaceForChallenge,
  getPaceOption,
} from './utils/pace';
import { downloadReminderICS } from './utils/calendar';

const DEFAULT_REMINDER: ReminderConfig = {
  enabled: false,
  dayOfWeek: 0, // Domingo
  time: '19:00',
};

export default function App() {
  const { theme, setTheme, toggleTheme } = useTheme();
  const isOnline = useOnlineStatus();

  // Persistent offline states
  const [selectedBracket, setSelectedBracket] = useLocalStorageState<SalaryBracketId>(
    'desafio-quadradinhos:bracket',
    'faixa-1'
  );
  const [exactSalary, setExactSalary] = useLocalStorageState<string>(
    'desafio-quadradinhos:exact-salary',
    ''
  );
  const [activeChallengeId, setActiveChallengeId] = useLocalStorageState<string | null>(
    'desafio-quadradinhos:active-challenge',
    null
  );
  const [customChallenges, setCustomChallenges] = useLocalStorageState<Challenge[]>(
    'desafio-quadradinhos:custom-challenges',
    []
  );
  const [progressMap, setProgressMap] = useLocalStorageState<
    Record<string, ChallengeProgress>
  >('desafio-quadradinhos:progress', {});
  const [reminder, setReminder] = useLocalStorageState<ReminderConfig>(
    'desafio-quadradinhos:reminder',
    DEFAULT_REMINDER
  );
  const [paceMap, setPaceMap] = useLocalStorageState<Record<string, DepositPaceId>>(
    'desafio-quadradinhos:pace-map',
    {}
  );

  // Firebase Auth & Cloud Sync states
  const [user, setUser] = useState<User | null>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(false);
  const [authMessage, setAuthMessage] = useState<string | null>(null);
  const [syncStatus, setSyncStatus] = useState<SyncStatus>('idle');
  const [syncReady, setSyncReady] = useState<boolean>(false);
  const [pendingCloudConflict, setPendingCloudConflict] = useState<UserSyncPayload | null>(null);
  const [conflictBusy, setConflictBusy] = useState<boolean>(false);
  const [showSignOutModal, setShowSignOutModal] = useState<boolean>(false);

  const cloudDocExistsRef = useRef<boolean>(false);
  const lastSyncedJsonRef = useRef<string>('');

  // UI view & modal states
  const [showPicker, setShowPicker] = useState<boolean>(() => activeChallengeId === null);
  const [isPaceSelectorOpen, setIsPaceSelectorOpen] = useState<boolean>(false);
  const [isGridExpanded, setIsGridExpanded] = useState<boolean>(true);
  const [depositTarget, setDepositTarget] = useState<{
    index: number;
    fromRoulette: boolean;
  } | null>(null);
  const [unmarkIndex, setUnmarkIndex] = useState<number | null>(null);
  const [showResetConfirm, setShowResetConfirm] = useState<boolean>(false);
  const [showReminderModal, setShowReminderModal] = useState<boolean>(false);
  const [showCustomModal, setShowCustomModal] = useState<boolean>(false);
  const [calendarFeedback, setCalendarFeedback] = useState<boolean>(false);

  // Roulette & celebration states
  const [isSpinning, setIsSpinning] = useState<boolean>(false);
  const [highlightedIndex, setHighlightedIndex] = useState<number | null>(null);
  const [justCompletedIndex, setJustCompletedIndex] = useState<number | null>(null);
  const [celebration, setCelebration] = useState<CelebrationBurst | null>(null);

  const rouletteTimersRef = useRef<number[]>([]);
  const celebrationTimerRef = useRef<number | null>(null);

  // Snapshot of current local state for cloud sync
  const currentLocalPayload: UserSyncPayload = useMemo(
    () =>
      sanitizeSyncPayload({
        faixaSalarial: selectedBracket,
        salarioExato: exactSalary,
        desafioAtivoId: activeChallengeId,
        progressoDesafios: progressMap,
        desafiosPersonalizados: customChallenges,
        ritmoPorDesafio: paceMap,
        preferenciasLembrete: reminder,
        tema: theme,
      }),
    [
      selectedBracket,
      exactSalary,
      activeChallengeId,
      progressMap,
      customChallenges,
      paceMap,
      reminder,
      theme,
    ]
  );

  const serializedLocalPayload = useMemo(
    () => JSON.stringify(currentLocalPayload),
    [currentLocalPayload]
  );

  const latestLocalPayloadRef = useRef<UserSyncPayload>(currentLocalPayload);
  latestLocalPayloadRef.current = currentLocalPayload;

  const applyCloudStateToLocal = useCallback(
    (cloud: UserSyncPayload) => {
      setSelectedBracket(cloud.faixaSalarial);
      setExactSalary(cloud.salarioExato);
      setActiveChallengeId(cloud.desafioAtivoId);
      setProgressMap(cloud.progressoDesafios);
      setCustomChallenges(cloud.desafiosPersonalizados);
      setPaceMap(cloud.ritmoPorDesafio);
      setReminder(cloud.preferenciasLembrete);
      setTheme(cloud.tema);
      if (cloud.desafioAtivoId) {
        setShowPicker(false);
      }
    },
    [
      setSelectedBracket,
      setExactSalary,
      setActiveChallengeId,
      setProgressMap,
      setCustomChallenges,
      setPaceMap,
      setReminder,
      setTheme,
    ]
  );

  // Subscribe to Firebase Auth & reconcile local vs cloud state on login
  useEffect(() => {
    if (!auth || !isFirebaseConfigured) return;

    let cancelled = false;
    const unsubscribe = onAuthStateChanged(auth, async (nextUser) => {
      if (cancelled) return;

      if (!nextUser) {
        setUser(null);
        setSyncReady(false);
        setSyncStatus('idle');
        setPendingCloudConflict(null);
        cloudDocExistsRef.current = false;
        lastSyncedJsonRef.current = '';
        return;
      }

      setUser(nextUser);
      setAuthMessage(null);
      setSyncReady(false);
      setSyncStatus(navigator.onLine ? 'syncing' : 'offline');

      const localSnapshot = latestLocalPayloadRef.current;

      try {
        const cloudDoc = await fetchCloudUserState(nextUser.uid);
        if (cancelled) return;

        if (!cloudDoc) {
          cloudDocExistsRef.current = false;
          if (hasMeaningfulProgress(localSnapshot) || localSnapshot.desafioAtivoId !== null) {
            await saveCloudUserState(nextUser.uid, localSnapshot, false);
            if (cancelled) return;
            cloudDocExistsRef.current = true;
            lastSyncedJsonRef.current = JSON.stringify(sanitizeSyncPayload(localSnapshot));
          } else {
            lastSyncedJsonRef.current = JSON.stringify(sanitizeSyncPayload(localSnapshot));
          }
          setSyncStatus('synced');
          setSyncReady(true);
          return;
        }

        cloudDocExistsRef.current = true;
        const cloudClean = sanitizeSyncPayload(cloudDoc);
        const localHasProgress = hasMeaningfulProgress(localSnapshot);
        const cloudHasProgress = hasMeaningfulProgress(cloudClean);

        if (!localHasProgress && (cloudHasProgress || cloudClean.desafioAtivoId !== null)) {
          applyCloudStateToLocal(cloudClean);
          lastSyncedJsonRef.current = JSON.stringify(cloudClean);
          setSyncStatus('synced');
          setSyncReady(true);
          return;
        }

        if (
          localHasProgress &&
          cloudHasProgress &&
          buildProgressFingerprint(localSnapshot) !== buildProgressFingerprint(cloudClean)
        ) {
          setPendingCloudConflict(cloudClean);
          setSyncStatus('synced');
          return;
        }

        // Identical progress or cloud has no progress while local does
        if (localHasProgress && !cloudHasProgress) {
          await saveCloudUserState(nextUser.uid, localSnapshot, true);
          if (cancelled) return;
          lastSyncedJsonRef.current = JSON.stringify(sanitizeSyncPayload(localSnapshot));
        } else {
          lastSyncedJsonRef.current = JSON.stringify(sanitizeSyncPayload(localSnapshot));
        }
        setSyncStatus('synced');
        setSyncReady(true);
      } catch {
        if (cancelled) return;
        setSyncStatus('offline');
        setSyncReady(true);
      }
    });

    return () => {
      cancelled = true;
      unsubscribe();
    };
  }, [applyCloudStateToLocal]);

  // Debounced offline-first auto-sync to Firestore (650ms)
  useEffect(() => {
    if (!user || !syncReady || pendingCloudConflict) return;

    if (serializedLocalPayload === lastSyncedJsonRef.current) {
      if (isOnline) {
        setSyncStatus((prev) => (prev === 'offline' ? 'synced' : prev));
      }
      return;
    }

    if (!isOnline) {
      setSyncStatus('offline');
      return;
    }

    setSyncStatus('syncing');
    const timer = window.setTimeout(async () => {
      try {
        await saveCloudUserState(
          user.uid,
          latestLocalPayloadRef.current,
          cloudDocExistsRef.current
        );
        cloudDocExistsRef.current = true;
        lastSyncedJsonRef.current = serializedLocalPayload;
        setSyncStatus('synced');
      } catch {
        setSyncStatus('offline');
      }
    }, 650);

    return () => window.clearTimeout(timer);
  }, [user, syncReady, pendingCloudConflict, isOnline, serializedLocalPayload]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      rouletteTimersRef.current.forEach((id) => window.clearTimeout(id));
      if (celebrationTimerRef.current) {
        window.clearTimeout(celebrationTimerRef.current);
      }
    };
  }, []);

  const allChallenges = useMemo(
    () => [...PRESET_CHALLENGES, ...customChallenges],
    [customChallenges]
  );

  const activeChallenge = useMemo(() => {
    if (!activeChallengeId) return null;
    return allChallenges.find((c) => c.id === activeChallengeId) ?? null;
  }, [activeChallengeId, allChallenges]);

  // If saved activeChallengeId was deleted or missing, open picker
  const isShowingPicker = showPicker || !activeChallenge;

  const activeProgress: ChallengeProgress = useMemo(() => {
    if (!activeChallenge) return { completed: {} };
    return progressMap[activeChallenge.id] ?? { completed: {} };
  }, [activeChallenge, progressMap]);

  // Derived financial stats
  const stats = useMemo(() => {
    if (!activeChallenge) {
      return {
        savedAmount: 0,
        remainingAmount: 0,
        completedCount: 0,
        totalCount: 0,
        percentage: 0,
        weeklyDepositsCount: 0,
        weeklySavedAmount: 0,
        pendingIndices: [] as number[],
      };
    }

    const completedMap = activeProgress.completed;
    let savedCents = 0;
    let completedCount = 0;
    let weeklyDepositsCount = 0;
    let weeklySavedCents = 0;
    const pendingIndices: number[] = [];

    activeChallenge.values.forEach((val, idx) => {
      const ts = completedMap[idx];
      if (ts) {
        const valCents = toCents(val);
        savedCents += valCents;
        completedCount += 1;
        if (isTimestampInCurrentWeek(ts)) {
          weeklyDepositsCount += 1;
          weeklySavedCents += valCents;
        }
      } else {
        pendingIndices.push(idx);
      }
    });

    const totalCount = activeChallenge.values.length;
    const goalCents = toCents(activeChallenge.totalGoal);
    const remainingCents = Math.max(0, goalCents - savedCents);
    const savedAmount = savedCents / 100;
    const remainingAmount = remainingCents / 100;
    const weeklySavedAmount = weeklySavedCents / 100;
    const percentage =
      goalCents > 0 ? Math.min(100, Math.round((savedCents / goalCents) * 100)) : 0;

    return {
      savedAmount,
      remainingAmount,
      completedCount,
      totalCount,
      percentage,
      weeklyDepositsCount,
      weeklySavedAmount,
      pendingIndices,
    };
  }, [activeChallenge, activeProgress]);

  const activePaceId: DepositPaceId = useMemo(() => {
    if (!activeChallenge) return '1x_week';
    return paceMap[activeChallenge.id] ?? getDefaultPaceForChallenge(activeChallenge.rhythm);
  }, [activeChallenge, paceMap]);

  const activePaceOption = useMemo(() => getPaceOption(activePaceId), [activePaceId]);

  const paceForecast = useMemo(
    () => calculatePaceForecast(stats.pendingIndices.length, activePaceId),
    [stats.pendingIndices.length, activePaceId]
  );

  const handleSelectPace = (paceId: DepositPaceId) => {
    if (!activeChallenge) return;
    setPaceMap((prev) => ({
      ...prev,
      [activeChallenge.id]: paceId,
    }));
  };

  const handleExportCalendarAlert = (configToUse: ReminderConfig = reminder) => {
    if (!activeChallenge) return;
    downloadReminderICS({
      challengeName: activeChallenge.name,
      reminder: configToUse,
      paceId: activePaceId,
    });
    if (!configToUse.enabled) {
      setReminder({ ...configToUse, enabled: true });
    }
    setCalendarFeedback(true);
    window.setTimeout(() => setCalendarFeedback(false), 4000);
  };

  const handleSignIn = async () => {
    if (!isFirebaseConfigured) {
      setAuthMessage('Configure as chaves do Firebase para ativar o login.');
      return;
    }
    setAuthLoading(true);
    setAuthMessage(null);
    const result = await signInWithGoogleSmart();
    setAuthLoading(false);
    if (result.message) {
      setAuthMessage(result.message);
    }
  };

  const handleResolveConflictUseCloud = () => {
    if (!pendingCloudConflict) return;
    applyCloudStateToLocal(pendingCloudConflict);
    lastSyncedJsonRef.current = JSON.stringify(sanitizeSyncPayload(pendingCloudConflict));
    setPendingCloudConflict(null);
    setSyncStatus('synced');
    setSyncReady(true);
  };

  const handleResolveConflictUseLocal = async () => {
    if (!user) return;
    setConflictBusy(true);
    try {
      const localSnap = latestLocalPayloadRef.current;
      await saveCloudUserState(user.uid, localSnap, cloudDocExistsRef.current);
      cloudDocExistsRef.current = true;
      lastSyncedJsonRef.current = JSON.stringify(sanitizeSyncPayload(localSnap));
      setSyncStatus('synced');
    } catch {
      setSyncStatus('offline');
    } finally {
      setConflictBusy(false);
      setPendingCloudConflict(null);
      setSyncReady(true);
    }
  };

  const handleSignOutKeepLocal = async () => {
    setShowSignOutModal(false);
    await signOutFromGoogle();
  };

  const handleSignOutClearLocal = async () => {
    setShowSignOutModal(false);
    await signOutFromGoogle();
    setSelectedBracket('faixa-1');
    setExactSalary('');
    setActiveChallengeId(null);
    setCustomChallenges([]);
    setProgressMap({});
    setPaceMap({});
    setReminder(DEFAULT_REMINDER);
    setShowPicker(true);
  };

  const clearRouletteTimers = useCallback(() => {
    rouletteTimersRef.current.forEach((id) => window.clearTimeout(id));
    rouletteTimersRef.current = [];
  }, []);

  const handleSelectChallenge = (challengeId: string) => {
    clearRouletteTimers();
    setIsSpinning(false);
    setHighlightedIndex(null);
    setActiveChallengeId(challengeId);
    setShowPicker(false);
    setIsPaceSelectorOpen(false);
    setIsGridExpanded(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCreateCustomChallenge = (challenge: Challenge) => {
    setCustomChallenges((prev) => [challenge, ...prev]);
    handleSelectChallenge(challenge.id);
  };

  const handleDeleteCustomChallenge = (challengeId: string) => {
    setCustomChallenges((prev) => prev.filter((c) => c.id !== challengeId));
    setProgressMap((prev) => {
      const next = { ...prev };
      delete next[challengeId];
      return next;
    });
    if (activeChallengeId === challengeId) {
      setActiveChallengeId(null);
      setShowPicker(true);
    }
  };

  const handleTapSquare = (index: number) => {
    if (!activeChallenge || isSpinning) return;
    const isCompleted = Boolean(activeProgress.completed[index]);
    if (isCompleted) {
      setUnmarkIndex(index);
    } else {
      setDepositTarget({ index, fromRoulette: false });
    }
  };

  const handleConfirmDeposit = () => {
    if (!activeChallenge || depositTarget === null) return;
    const { index } = depositTarget;
    const amount = activeChallenge.values[index] ?? 0;
    const willCompleteGoal = stats.pendingIndices.length === 1 && stats.pendingIndices[0] === index;

    setProgressMap((prev) => {
      const current = prev[activeChallenge.id] ?? { completed: {} };
      return {
        ...prev,
        [activeChallenge.id]: {
          completed: {
            ...current.completed,
            [index]: new Date().toISOString(),
          },
        },
      };
    });

    setDepositTarget(null);
    setHighlightedIndex(null);
    setJustCompletedIndex(index);
    window.setTimeout(() => setJustCompletedIndex(null), 450);

    // Fire confetti + floating +R$ animation
    if (celebrationTimerRef.current) {
      window.clearTimeout(celebrationTimerRef.current);
    }
    setCelebration({
      id: Date.now(),
      amount,
      isGoalComplete: willCompleteGoal,
    });
    celebrationTimerRef.current = window.setTimeout(() => {
      setCelebration(null);
    }, 1650);
  };

  const handleConfirmUnmark = () => {
    if (!activeChallenge || unmarkIndex === null) return;
    setProgressMap((prev) => {
      const current = prev[activeChallenge.id] ?? { completed: {} };
      const nextCompleted = { ...current.completed };
      delete nextCompleted[unmarkIndex];
      return {
        ...prev,
        [activeChallenge.id]: {
          completed: nextCompleted,
        },
      };
    });
    setUnmarkIndex(null);
  };

  const handleConfirmReset = () => {
    if (!activeChallenge) return;
    setProgressMap((prev) => ({
      ...prev,
      [activeChallenge.id]: { completed: {} },
    }));
    setShowResetConfirm(false);
  };

  const handleSpinRoulette = () => {
    if (!activeChallenge || isSpinning || stats.pendingIndices.length === 0) return;

    // Ensure grid is visible so the user watches the roulette animation
    if (!isGridExpanded) {
      setIsGridExpanded(true);
    }

    const pending = stats.pendingIndices;
    if (pending.length === 1) {
      const winner = pending[0];
      setHighlightedIndex(winner);
      const t = window.setTimeout(() => {
        setDepositTarget({ index: winner, fromRoulette: true });
      }, 280);
      rouletteTimersRef.current = [t];
      return;
    }

    clearRouletteTimers();
    setIsSpinning(true);

    // ~1 second decelerating roulette sequence (11 hops)
    const delays = [0, 70, 140, 215, 295, 385, 485, 595, 715, 850, 1000];
    const winner = pending[Math.floor(Math.random() * pending.length)];

    let lastPicked = -1;
    const sequenceIndices = delays.map((_, step) => {
      if (step === delays.length - 1) return winner;
      let candidate = pending[Math.floor(Math.random() * pending.length)];
      if (pending.length > 1 && candidate === lastPicked) {
        candidate = pending[(pending.indexOf(candidate) + 1) % pending.length];
      }
      lastPicked = candidate;
      return candidate;
    });

    delays.forEach((delay, step) => {
      const timerId = window.setTimeout(() => {
        const picked = sequenceIndices[step];
        setHighlightedIndex(picked);

        if (step === delays.length - 1) {
          // Scroll winning square smoothly into view if outside viewport
          const el = document.getElementById(`square-tile-${picked}`);
          if (el) {
            el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          }

          const openTimer = window.setTimeout(() => {
            setIsSpinning(false);
            setDepositTarget({ index: picked, fromRoulette: true });
          }, 220);
          rouletteTimersRef.current.push(openTimer);
        }
      }, delay);
      rouletteTimersRef.current.push(timerId);
    });
  };

  const syncBarElement = (
    <CloudSyncBar
      user={user}
      authLoading={authLoading}
      syncStatus={syncStatus}
      authMessage={authMessage}
      onSignIn={handleSignIn}
      onRequestSignOut={() => setShowSignOutModal(true)}
      onDismissMessage={() => setAuthMessage(null)}
    />
  );

  if (isShowingPicker) {
    return (
      <>
        <SalaryPickerView
          selectedBracket={selectedBracket}
          exactSalary={exactSalary}
          activeChallengeId={activeChallengeId}
          customChallenges={customChallenges}
          progressMap={progressMap}
          isInitialSetup={activeChallenge === null}
          theme={theme}
          onToggleTheme={toggleTheme}
          onChangeBracket={setSelectedBracket}
          onChangeExactSalary={setExactSalary}
          onSelectChallenge={handleSelectChallenge}
          onDeleteCustomChallenge={handleDeleteCustomChallenge}
          onOpenCreateCustom={() => setShowCustomModal(true)}
          onClose={activeChallenge ? () => setShowPicker(false) : undefined}
          syncBar={syncBarElement}
        />

        <CreateCustomChallengeModal
          isOpen={showCustomModal}
          onClose={() => setShowCustomModal(false)}
          onCreate={handleCreateCustomChallenge}
        />

        <SyncConflictModal
          isOpen={pendingCloudConflict !== null}
          localState={currentLocalPayload}
          cloudState={pendingCloudConflict}
          isBusy={conflictBusy}
          onUseLocal={handleResolveConflictUseLocal}
          onUseCloud={handleResolveConflictUseCloud}
        />

        <SignOutModal
          isOpen={showSignOutModal}
          onCancel={() => setShowSignOutModal(false)}
          onSignOutKeepLocal={handleSignOutKeepLocal}
          onSignOutClearLocal={handleSignOutClearLocal}
        />

        <OfflineIndicator />
      </>
    );
  }

  return (
    <div className="min-h-dvh bg-[#F8FAFC] dark:bg-[#0F172A] text-slate-900 dark:text-slate-100 transition-colors">
      {/* Centered mobile-first app column */}
      <div className="mx-auto w-full max-w-lg px-4 pt-safe pb-28">
        {/* ================================================================
         * HEADER
         * ============================================================== */}
        <header className="pt-2 pb-1">
          <div className="flex items-start justify-between gap-2.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#059669] text-white shadow-sm shadow-emerald-600/25">
                <PiggyBank className="h-6 w-6" />
              </div>
              <div className="min-w-0">
                <h1 className="text-[11px] font-extrabold tracking-wider uppercase text-emerald-700 dark:text-emerald-400">
                  DESAFIO DOS QUADRADINHOS
                </h1>
                <p className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate leading-tight mt-0.5">
                  {activeChallenge.name}
                </p>
              </div>
            </div>

            {/* Right controls: Theme Toggle */}
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === 'dark' ? 'Ativar modo claro' : 'Ativar modo escuro'}
              className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] text-slate-700 dark:text-amber-300 shadow-2xs active:scale-95 transition-transform"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>

          {/* Discreet Google Login & Cloud Sync status bar */}
          {syncBarElement}

          {/* Sub-header row: Progress counter + Switch Challenge + Reset */}
          <div className="mt-3 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => setShowPicker(true)}
              className="inline-flex items-center gap-1.5 rounded-xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] px-3 h-10 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 hover:text-emerald-700 dark:hover:text-emerald-400 active:scale-[0.98] transition-all whitespace-nowrap"
            >
              <ArrowLeftRight className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400 shrink-0" />
              <span>Trocar Desafio / Faixa Salarial</span>
            </button>

            <div className="flex items-center gap-2 shrink-0">
              <span
                aria-label={`${stats.completedCount} de ${stats.totalCount} quadradinhos concluídos`}
                className="inline-flex items-center justify-center rounded-xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200/70 dark:border-emerald-500/30 px-2.5 h-10 text-xs font-extrabold text-emerald-700 dark:text-emerald-300 tabular-nums whitespace-nowrap"
              >
                {stats.completedCount}/{stats.totalCount}
              </span>

              <button
                type="button"
                onClick={() => setShowResetConfirm(true)}
                disabled={stats.completedCount === 0}
                className={`inline-flex items-center gap-1 rounded-xl border px-2.5 h-10 text-xs font-bold transition-all whitespace-nowrap ${
                  stats.completedCount === 0
                    ? 'border-slate-200/60 dark:border-slate-800 bg-slate-100/60 dark:bg-slate-800/40 text-slate-400 dark:text-slate-600 cursor-not-allowed'
                    : 'border-slate-200/80 dark:border-[#334155] bg-white dark:bg-[#1E293B] text-slate-600 dark:text-slate-300 hover:border-rose-300 hover:text-rose-600 dark:hover:text-rose-400 active:scale-95'
                }`}
              >
                <RotateCcw className="h-3.5 w-3.5" />
                <span>Recomeçar</span>
              </button>
            </div>
          </div>
        </header>

        {/* ================================================================
         * FINANCIAL SUMMARY & PROGRESS CARD
         * ============================================================== */}
        <section className="mt-3.5 rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-5 shadow-xs transition-colors">
          <div className="flex items-baseline justify-between gap-2 flex-wrap">
            <div className="flex items-baseline gap-2 flex-wrap">
              <span className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[#059669] dark:text-emerald-400 tabular-nums">
                {formatBRL(stats.savedAmount)}
              </span>
              <span className="text-sm sm:text-base font-semibold text-slate-500 dark:text-slate-400 tabular-nums">
                de {formatBRL(activeChallenge.totalGoal)}
              </span>
            </div>
          </div>

          {/* Colored Status Badges (Pills) */}
          <div className="mt-3.5 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center rounded-full bg-emerald-100/90 dark:bg-emerald-500/20 px-3 py-1 text-xs font-bold text-emerald-800 dark:text-emerald-300 tabular-nums">
              Feito {stats.percentage}%
            </span>
            <span className="inline-flex items-center rounded-full bg-amber-100/90 dark:bg-amber-500/20 px-3 py-1 text-xs font-bold text-amber-800 dark:text-amber-300 tabular-nums">
              Faltam {formatBRL(stats.remainingAmount)}
            </span>
            <button
              type="button"
              onClick={() => setIsPaceSelectorOpen((prev) => !prev)}
              aria-expanded={isPaceSelectorOpen}
              aria-controls="pace-selector-panel"
              className="inline-flex items-center gap-1 rounded-full bg-sky-100/90 dark:bg-sky-500/20 hover:bg-sky-200/80 dark:hover:bg-sky-500/30 px-3 py-1 text-xs font-bold text-sky-800 dark:text-sky-300 transition-colors active:scale-95"
            >
              <span>Ritmo: {activePaceOption.label}</span>
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform duration-150 ${
                  isPaceSelectorOpen ? 'rotate-180' : ''
                }`}
              />
            </button>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-xs font-bold tabular-nums ${
                stats.weeklyDepositsCount > 0
                  ? 'bg-indigo-100/90 dark:bg-indigo-500/20 text-indigo-800 dark:text-indigo-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300'
              }`}
            >
              {stats.weeklyDepositsCount > 0 ? (
                <>
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  Semana: {stats.weeklyDepositsCount}{' '}
                  {stats.weeklyDepositsCount === 1 ? 'aporte' : 'aportes'} (
                  {formatBRL(stats.weeklySavedAmount)})
                </>
              ) : (
                'Semana: 0 aportes'
              )}
            </span>
          </div>

          {/* Expandable Preferred Pace Selector */}
          {isPaceSelectorOpen && (
            <div
              id="pace-selector-panel"
              className="mt-3 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/80 dark:border-[#334155] p-3"
            >
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                  Escolha seu ritmo de depósitos
                </span>
                <button
                  type="button"
                  onClick={() => setIsPaceSelectorOpen(false)}
                  className="text-[11px] font-bold text-emerald-600 dark:text-emerald-400 hover:underline"
                >
                  Pronto
                </button>
              </div>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5" role="radiogroup" aria-label="Frequência de depósito">
                {DEPOSIT_PACE_OPTIONS.map((opt) => {
                  const isSelected = opt.id === activePaceId;
                  return (
                    <button
                      key={opt.id}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      onClick={() => handleSelectPace(opt.id)}
                      className={`flex flex-col items-start rounded-xl border px-2.5 py-2 text-left transition-all active:scale-[0.98] ${
                        isSelected
                          ? 'bg-sky-600 border-sky-600 text-white shadow-xs'
                          : 'bg-white dark:bg-[#1E293B] border-slate-200/90 dark:border-[#334155] text-slate-700 dark:text-slate-200 hover:border-sky-400 dark:hover:border-sky-400/60'
                      }`}
                    >
                      <span className="text-xs font-bold leading-tight whitespace-nowrap">
                        {opt.label}
                      </span>
                      <span
                        className={`mt-0.5 text-[10px] font-medium ${
                          isSelected
                            ? 'text-sky-100'
                            : 'text-slate-400 dark:text-slate-400'
                        }`}
                      >
                        {opt.helper}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {/* Dynamic Completion Forecast Row */}
          <div className="mt-3.5 flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-2xl bg-slate-50/90 dark:bg-[#0F172A]/70 border border-slate-200/70 dark:border-[#334155]/80 px-3.5 py-2.5 text-xs">
            <div className="flex items-center gap-2 min-w-0">
              <CalendarClock className="h-4 w-4 shrink-0 text-emerald-600 dark:text-emerald-400" />
              <span className="font-bold text-slate-800 dark:text-slate-100 tabular-nums">
                {paceForecast.timeRemainingLabel}
              </span>
            </div>
            {paceForecast.estimatedDateLabel ? (
              <span className="font-semibold text-slate-500 dark:text-slate-400 tabular-nums whitespace-nowrap">
                Previsão:{' '}
                <strong className="font-extrabold text-emerald-700 dark:text-emerald-400">
                  {paceForecast.estimatedDateLabel}
                </strong>
              </span>
            ) : (
              <span className="font-extrabold text-emerald-700 dark:text-emerald-400 whitespace-nowrap">
                Meta concluída
              </span>
            )}
          </div>

          {/* Progress Bar with 25%, 50%, 75% Markers */}
          <div className="mt-5">
            <div
              role="progressbar"
              aria-valuenow={stats.percentage}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Progresso da meta"
              className="relative h-3.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800"
            >
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#059669] to-emerald-400 transition-all duration-500 ease-out"
                style={{ width: `${stats.percentage}%` }}
              />

              {/* Milestone vertical divider lines at 25%, 50%, 75% */}
              {[25, 50, 75].map((mark) => (
                <span
                  key={mark}
                  aria-hidden="true"
                  className="pointer-events-none absolute top-0 bottom-0 w-0.5 bg-white/80 dark:bg-[#1E293B]/80"
                  style={{ left: `${mark}%` }}
                />
              ))}
            </div>

            {/* Milestone labels */}
            <div className="relative mt-1.5 h-4 text-[10px] font-bold text-slate-400 dark:text-slate-500 tabular-nums select-none">
              <span className="absolute left-0">0%</span>
              <span
                className={`absolute -translate-x-1/2 ${
                  stats.percentage >= 25 ? 'text-emerald-600 dark:text-emerald-400' : ''
                }`}
                style={{ left: '25%' }}
              >
                25%
              </span>
              <span
                className={`absolute -translate-x-1/2 ${
                  stats.percentage >= 50 ? 'text-emerald-600 dark:text-emerald-400' : ''
                }`}
                style={{ left: '50%' }}
              >
                50%
              </span>
              <span
                className={`absolute -translate-x-1/2 ${
                  stats.percentage >= 75 ? 'text-emerald-600 dark:text-emerald-400' : ''
                }`}
                style={{ left: '75%' }}
              >
                75%
              </span>
              <span
                className={`absolute right-0 ${
                  stats.percentage === 100 ? 'text-emerald-600 dark:text-emerald-400' : ''
                }`}
              >
                100%
              </span>
            </div>
          </div>

          {/* 100% Completion Celebration Banner */}
          {stats.percentage === 100 && (
            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 border border-emerald-200 dark:border-emerald-500/30 p-3.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-400 text-slate-950">
                  <Trophy className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-emerald-900 dark:text-emerald-200">
                    Parabéns! Meta concluída!
                  </p>
                  <p className="text-xs text-emerald-700 dark:text-emerald-300/90">
                    Você juntou {formatBRL(activeChallenge.totalGoal)} com sucesso.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowPicker(true)}
                className="shrink-0 rounded-xl bg-[#059669] px-3 py-2 text-xs font-bold text-white hover:bg-emerald-700"
              >
                Novo desafio
              </button>
            </div>
          )}
        </section>

        {/* ================================================================
         * SQUARES GRID + OPTIONAL ROULETTE DRAW
         * ============================================================== */}
        <SquaresGrid
          values={activeChallenge.values}
          completedMap={activeProgress.completed}
          isExpanded={isGridExpanded}
          isSpinning={isSpinning}
          highlightedIndex={highlightedIndex}
          justCompletedIndex={justCompletedIndex}
          hasPending={stats.pendingIndices.length > 0}
          onToggleExpand={() => setIsGridExpanded((prev) => !prev)}
          onSpinRoulette={handleSpinRoulette}
          onSelectSquare={handleTapSquare}
        />

        {/* ================================================================
         * REMINDER FOOTER CARD
         * ============================================================== */}
        <section className="mt-4 w-full overflow-hidden box-border rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-4 shadow-xs transition-colors">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                reminder.enabled
                  ? 'bg-emerald-100 dark:bg-emerald-500/20 text-emerald-700 dark:text-emerald-300'
                  : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
              }`}
            >
              {reminder.enabled ? (
                <BellRing className="h-5 w-5" />
              ) : (
                <Bell className="h-5 w-5" />
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs sm:text-sm font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                {formatReminderSummary(reminder.dayOfWeek, reminder.time)}
              </p>
              <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                {reminder.enabled
                  ? stats.weeklyDepositsCount > 0
                    ? 'Ativado · Você já fez um aporte nesta semana!'
                    : 'Ativado · Vamos te lembrar no horário escolhido.'
                  : 'Ative para manter a constância sem esquecer.'}
              </p>
            </div>
          </div>

          <div className="flex flex-col gap-2.5 w-full mt-4 min-w-0">
            <button
              type="button"
              onClick={() => setShowReminderModal(true)}
              className={`flex w-full min-w-0 box-border items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-2xl whitespace-normal text-center leading-snug transition-all active:scale-[0.98] ${
                reminder.enabled
                  ? 'border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-slate-800 text-slate-800 dark:text-slate-100 hover:bg-slate-100 dark:hover:bg-slate-700'
                  : 'bg-slate-900 dark:bg-slate-100 text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white'
              }`}
            >
              {reminder.enabled ? 'Lembrete ativo · Alterar horário' : 'Ativar lembrete'}
            </button>

            <button
              type="button"
              onClick={() => handleExportCalendarAlert(reminder)}
              className="flex w-full min-w-0 box-border items-center justify-center gap-2 px-4 py-3 text-sm font-semibold rounded-2xl border border-emerald-200 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-500/15 text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 whitespace-normal text-center leading-snug transition-all active:scale-[0.98]"
            >
              <CalendarPlus className="h-4 w-4 shrink-0" />
              <span>Adicionar ao Calendário</span>
            </button>
          </div>

          {calendarFeedback && (
            <p
              role="status"
              className="mt-2.5 flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400"
            >
              <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
              <span>
                Arquivo .ics gerado! Abra para salvar o alerta recorrente no Calendário do celular.
              </span>
            </p>
          )}
        </section>

        {/* ================================================================
         * FOOTER ACTIONS (PWA Install Button + Offline Info)
         * ============================================================== */}
        <footer className="mt-5 flex flex-wrap items-center justify-between gap-3 px-1">
          <PWAInstallButton />
          <span className="text-xs text-slate-400 dark:text-slate-500">
            Salvo no seu aparelho · 100% offline
          </span>
        </footer>
      </div>

      {/* ================================================================
       * FLOATING ACTION BUTTON (+) FOR CUSTOM CHALLENGE
       * ============================================================== */}
      <button
        type="button"
        onClick={() => setShowCustomModal(true)}
        aria-label="Criar desafio personalizado"
        title="Criar desafio personalizado"
        className="bottom-safe-fab fixed right-5 z-30 flex h-14 w-14 items-center justify-center rounded-full bg-[#059669] text-white shadow-lg shadow-emerald-700/35 hover:bg-emerald-700 active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-3 focus-visible:ring-emerald-400"
      >
        <Plus className="h-7 w-7 stroke-[2.5]" />
      </button>

      {/* ================================================================
       * MODALS & ANIMATION OVERLAYS
       * ============================================================== */}
      <DepositModal
        isOpen={depositTarget !== null}
        value={
          depositTarget !== null ? (activeChallenge.values[depositTarget.index] ?? 0) : 0
        }
        challengeName={activeChallenge.name}
        fromRoulette={depositTarget?.fromRoulette ?? false}
        onCancel={() => {
          setDepositTarget(null);
          setHighlightedIndex(null);
        }}
        onConfirm={handleConfirmDeposit}
      />

      <UnmarkModal
        isOpen={unmarkIndex !== null}
        value={unmarkIndex !== null ? (activeChallenge.values[unmarkIndex] ?? 0) : 0}
        onCancel={() => setUnmarkIndex(null)}
        onConfirm={handleConfirmUnmark}
      />

      <ResetConfirmModal
        isOpen={showResetConfirm}
        challengeName={activeChallenge.name}
        onCancel={() => setShowResetConfirm(false)}
        onConfirm={handleConfirmReset}
      />

      <ReminderModal
        isOpen={showReminderModal}
        config={reminder}
        onClose={() => setShowReminderModal(false)}
        onSave={setReminder}
        onAddToCalendar={(nextConfig) => handleExportCalendarAlert(nextConfig)}
      />

      <CreateCustomChallengeModal
        isOpen={showCustomModal}
        onClose={() => setShowCustomModal(false)}
        onCreate={handleCreateCustomChallenge}
      />

      <SyncConflictModal
        isOpen={pendingCloudConflict !== null}
        localState={currentLocalPayload}
        cloudState={pendingCloudConflict}
        isBusy={conflictBusy}
        onUseLocal={handleResolveConflictUseLocal}
        onUseCloud={handleResolveConflictUseCloud}
      />

      <SignOutModal
        isOpen={showSignOutModal}
        onCancel={() => setShowSignOutModal(false)}
        onSignOutKeepLocal={handleSignOutKeepLocal}
        onSignOutClearLocal={handleSignOutClearLocal}
      />

      <CelebrationOverlay burst={celebration} />
      <OfflineIndicator />
    </div>
  );
}
