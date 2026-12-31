import React, { useState } from 'react';
import { User } from 'firebase/auth';
import { CloudCheck, CloudOff, Loader2, LogOut, X } from 'lucide-react';

export type SyncStatus = 'idle' | 'syncing' | 'synced' | 'offline';

interface CloudSyncBarProps {
  user: User | null;
  authLoading: boolean;
  syncStatus: SyncStatus;
  authMessage: string | null;
  onSignIn: () => void;
  onRequestSignOut: () => void;
  onDismissMessage: () => void;
}

const GoogleLogoIcon: React.FC<{ className?: string }> = ({ className = 'h-4 w-4' }) => (
  <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
    <path
      fill="#4285F4"
      d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
    />
    <path
      fill="#34A853"
      d="M12 24c3.24 0 5.95-1.07 7.94-2.91l-3.88-3.02c-1.07.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.96H1.28v3.12A12 12 0 0 0 12 24Z"
    />
    <path
      fill="#FBBC05"
      d="M5.28 14.26A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.55.38-2.26V6.62H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.38l4-3.12Z"
    />
    <path
      fill="#EA4335"
      d="M12 4.78c1.76 0 3.34.61 4.59 1.79l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.62l4 3.12c.95-2.85 3.6-4.96 6.72-4.96Z"
    />
  </svg>
);

export const CloudSyncBar: React.FC<CloudSyncBarProps> = ({
  user,
  authLoading,
  syncStatus,
  authMessage,
  onSignIn,
  onRequestSignOut,
  onDismissMessage,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const firstName =
    user?.displayName?.trim().split(/\s+/)[0] ||
    user?.email?.split('@')[0] ||
    'Conta';

  const initialLetter = firstName.charAt(0).toUpperCase();

  return (
    <div className="mt-2.5">
      {user ? (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] px-3 py-2 shadow-2xs">
          <div className="flex items-center gap-2.5 min-w-0">
            {user.photoURL && !imgFailed ? (
              <img
                src={user.photoURL}
                alt={`Foto de ${firstName}`}
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="h-8 w-8 shrink-0 rounded-full object-cover ring-2 ring-emerald-500/20"
              />
            ) : (
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-xs font-extrabold text-white">
                {initialLetter}
              </div>
            )}

            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-900 dark:text-white truncate leading-tight">
                Olá, {firstName}
              </p>
              <div className="mt-0.5 flex items-center gap-1 text-[11px] font-semibold">
                {syncStatus === 'syncing' ? (
                  <>
                    <Loader2 className="h-3 w-3 animate-spin text-sky-600 dark:text-sky-400 shrink-0" />
                    <span className="text-sky-700 dark:text-sky-300 truncate">
                      Sincronizando...
                    </span>
                  </>
                ) : syncStatus === 'offline' ? (
                  <>
                    <CloudOff className="h-3 w-3 text-amber-600 dark:text-amber-400 shrink-0" />
                    <span className="text-amber-700 dark:text-amber-300 truncate">
                      Offline — salvo no aparelho
                    </span>
                  </>
                ) : (
                  <>
                    <CloudCheck className="h-3 w-3 text-emerald-600 dark:text-emerald-400 shrink-0" />
                    <span className="text-emerald-700 dark:text-emerald-400 truncate">
                      Sincronizado
                    </span>
                  </>
                )}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onRequestSignOut}
            className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-xl border border-slate-200/80 dark:border-[#334155] bg-slate-50 dark:bg-slate-800/80 px-2.5 text-xs font-bold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:border-rose-300/80 active:scale-95 transition-all whitespace-nowrap"
          >
            <LogOut className="h-3.5 w-3.5" />
            <span>Sair</span>
          </button>
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 rounded-2xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] px-3 py-2 shadow-2xs">
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800 dark:text-slate-100 leading-tight truncate">
              Sincronize seu progresso
            </p>
            <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate mt-0.5">
              Opcional · continue em qualquer celular
            </p>
          </div>

          <button
            type="button"
            onClick={onSignIn}
            disabled={authLoading}
            className="inline-flex h-9 shrink-0 items-center gap-2 rounded-xl border border-slate-200 dark:border-[#334155] bg-slate-50 dark:bg-[#0F172A] px-3 text-xs font-bold text-slate-800 dark:text-slate-100 hover:border-emerald-500/60 hover:bg-emerald-50/50 dark:hover:bg-slate-800 active:scale-95 transition-all whitespace-nowrap disabled:opacity-60"
          >
            {authLoading ? (
              <Loader2 className="h-4 w-4 animate-spin text-emerald-600" />
            ) : (
              <GoogleLogoIcon className="h-4 w-4 shrink-0" />
            )}
            <span>Entrar com Google</span>
          </button>
        </div>
      )}

      {authMessage && (
        <div
          role="status"
          className="mt-2 flex items-start justify-between gap-2 rounded-xl bg-amber-50 dark:bg-amber-500/12 border border-amber-200/80 dark:border-amber-500/30 px-3 py-2 text-xs font-medium text-amber-900 dark:text-amber-200"
        >
          <span>{authMessage}</span>
          <button
            type="button"
            onClick={onDismissMessage}
            aria-label="Fechar aviso"
            className="shrink-0 rounded-md p-0.5 text-amber-700 dark:text-amber-300 hover:bg-amber-200/50 dark:hover:bg-amber-500/20"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}
    </div>
  );
};
