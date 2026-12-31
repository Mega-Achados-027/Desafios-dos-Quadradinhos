import React from 'react';
import { Cloud, CloudDownload, LogOut, Smartphone, Trash2 } from 'lucide-react';
import { countTotalCompletedSquares, UserSyncPayload } from '../lib/cloudSync';

/* ============================================================================
 * 1. Sync Conflict Resolution Modal
 * ========================================================================== */
interface SyncConflictModalProps {
  isOpen: boolean;
  localState: UserSyncPayload;
  cloudState: UserSyncPayload | null;
  isBusy: boolean;
  onUseLocal: () => void;
  onUseCloud: () => void;
}

export const SyncConflictModal: React.FC<SyncConflictModalProps> = ({
  isOpen,
  localState,
  cloudState,
  isBusy,
  onUseLocal,
  onUseCloud,
}) => {
  if (!isOpen || !cloudState) return null;

  const localSquares = countTotalCompletedSquares(localState.progressoDesafios);
  const cloudSquares = countTotalCompletedSquares(cloudState.progressoDesafios);
  const localCustomCount = localState.desafiosPersonalizados.length;
  const cloudCustomCount = cloudState.desafiosPersonalizados.length;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="sync-conflict-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
    >
      <div className="animate-modal-pop w-full max-w-sm rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-6 shadow-2xl">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-sky-50 dark:bg-sky-500/15 text-sky-600 dark:text-sky-400">
          <Cloud className="h-6 w-6" />
        </div>

        <h2
          id="sync-conflict-title"
          className="mt-3 text-center text-lg font-extrabold text-slate-900 dark:text-white"
        >
          Encontramos dois progressos
        </h2>

        <p className="mt-2 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Este aparelho e sua conta Google têm marcações diferentes. Escolha qual progresso você
          prefere manter:
        </p>

        <div className="mt-4 grid grid-cols-2 gap-2.5 text-center">
          <div className="rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/80 dark:border-[#334155] p-3">
            <Smartphone className="mx-auto h-4 w-4 text-slate-500 dark:text-slate-400" />
            <p className="mt-1 text-[11px] font-bold text-slate-500 dark:text-slate-400">
              Neste aparelho
            </p>
            <p className="mt-1 text-base font-extrabold text-slate-900 dark:text-white tabular-nums">
              {localSquares} {localSquares === 1 ? 'quadradinho' : 'quadradinhos'}
            </p>
            {localCustomCount > 0 && (
              <p className="mt-0.5 text-[10px] text-slate-500 dark:text-slate-400">
                +{localCustomCount} {localCustomCount === 1 ? 'personalizado' : 'personalizados'}
              </p>
            )}
          </div>

          <div className="rounded-2xl bg-emerald-50/70 dark:bg-emerald-500/10 border border-emerald-200/80 dark:border-emerald-500/30 p-3">
            <CloudDownload className="mx-auto h-4 w-4 text-emerald-600 dark:text-emerald-400" />
            <p className="mt-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
              Conta Google
            </p>
            <p className="mt-1 text-base font-extrabold text-emerald-800 dark:text-emerald-200 tabular-nums">
              {cloudSquares} {cloudSquares === 1 ? 'quadradinho' : 'quadradinhos'}
            </p>
            {cloudCustomCount > 0 && (
              <p className="mt-0.5 text-[10px] text-emerald-700/80 dark:text-emerald-300/80">
                +{cloudCustomCount} {cloudCustomCount === 1 ? 'personalizado' : 'personalizados'}
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            disabled={isBusy}
            onClick={onUseCloud}
            className="w-full h-12 rounded-2xl bg-[#059669] px-4 text-xs sm:text-sm font-bold text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700 active:scale-[0.98] transition-all disabled:opacity-60"
          >
            Carregar progresso da conta Google
          </button>

          <button
            type="button"
            disabled={isBusy}
            onClick={onUseLocal}
            className="w-full h-12 rounded-2xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-slate-800 px-4 text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-700 active:scale-[0.98] transition-all disabled:opacity-60"
          >
            Usar progresso deste aparelho (sobrescrever nuvem)
          </button>
        </div>
      </div>
    </div>
  );
};

/* ============================================================================
 * 2. Sign-Out Confirmation Modal (Keep or Clear Local Data)
 * ========================================================================== */
interface SignOutModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onSignOutKeepLocal: () => void;
  onSignOutClearLocal: () => void;
}

export const SignOutModal: React.FC<SignOutModalProps> = ({
  isOpen,
  onCancel,
  onSignOutKeepLocal,
  onSignOutClearLocal,
}) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="signout-modal-title"
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
      onClick={onCancel}
    >
      <div
        className="animate-modal-pop w-full max-w-sm rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-6 text-center shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200">
          <LogOut className="h-5 w-5" />
        </div>

        <h2
          id="signout-modal-title"
          className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white"
        >
          Sair da conta Google?
        </h2>

        <p className="mt-2 text-xs sm:text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
          Seu progresso continua salvo com segurança na sua conta Google. O que deseja fazer com os
          dados salvos neste aparelho?
        </p>

        <div className="mt-5 space-y-2.5">
          <button
            type="button"
            onClick={onSignOutKeepLocal}
            className="w-full h-11 rounded-2xl bg-[#059669] px-4 text-xs sm:text-sm font-bold text-white hover:bg-emerald-700 active:scale-[0.98] transition-all"
          >
            Sair e manter dados neste aparelho
          </button>

          <button
            type="button"
            onClick={onSignOutClearLocal}
            className="inline-flex w-full h-11 items-center justify-center gap-1.5 rounded-2xl border border-rose-200 dark:border-rose-500/35 bg-rose-50 dark:bg-rose-500/10 px-4 text-xs sm:text-sm font-bold text-rose-700 dark:text-rose-300 hover:bg-rose-100 dark:hover:bg-rose-500/20 active:scale-[0.98] transition-all"
          >
            <Trash2 className="h-4 w-4" />
            <span>Sair e limpar dados deste aparelho</span>
          </button>

          <button
            type="button"
            onClick={onCancel}
            className="w-full h-10 rounded-2xl text-xs font-bold text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-200"
          >
            Cancelar
          </button>
        </div>
      </div>
    </div>
  );
};
