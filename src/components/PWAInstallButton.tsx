import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showGuide, setShowGuide] = useState(false);

  // Already running as installed app (standalone) -> hide all install buttons
  if (isInstalled) {
    return null;
  }

  const handleClick = async () => {
    if (isIOS) {
      setShowGuide(true);
      return;
    }
    if (isInstallable) {
      await install();
      return;
    }
    setShowGuide(true);
  };

  return (
    <>
      <button
        type="button"
        onClick={handleClick}
        className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200/90 dark:border-[#334155] bg-white dark:bg-[#1E293B] px-4 h-11 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 hover:text-emerald-700 dark:hover:text-emerald-400 active:scale-[0.98] transition-all whitespace-nowrap"
      >
        {isIOS ? (
          <>
            <Smartphone className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Instalar no iPhone</span>
          </>
        ) : isAndroid ? (
          <>
            <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Baixar App Android (.APK)</span>
          </>
        ) : (
          <>
            <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Instalar App</span>
          </>
        )}
      </button>

      {showGuide && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4"
          onClick={() => setShowGuide(false)}
        >
          <div
            className="animate-modal-pop w-full max-w-sm rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                <Smartphone className="h-5 w-5" />
              </div>
              <button
                type="button"
                onClick={() => setShowGuide(false)}
                aria-label="Fechar"
                className="flex h-9 w-9 items-center justify-center rounded-xl text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <h3
              id="pwa-guide-title"
              className="mt-3 text-lg font-extrabold text-slate-900 dark:text-white"
            >
              {isIOS ? 'Instalar no iPhone' : 'Instalar na tela inicial'}
            </h3>

            {isIOS ? (
              <ol className="mt-4 space-y-3 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/70 dark:border-[#334155] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400">
                    <Share className="h-4 w-4" />
                  </span>
                  <span className="text-xs sm:text-sm">
                    <strong className="text-slate-900 dark:text-white">1.</strong> Toque no ícone de{' '}
                    <strong className="text-slate-900 dark:text-white">Compartilhar</strong> na barra
                    do Safari (quadrado com seta para cima).
                  </span>
                </li>

                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/70 dark:border-[#334155] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                    <PlusSquare className="h-4 w-4" />
                  </span>
                  <span className="text-xs sm:text-sm">
                    <strong className="text-slate-900 dark:text-white">2.</strong> Role para baixo e
                    toque em{' '}
                    <strong className="text-slate-900 dark:text-white">
                      &ldquo;Adicionar à Tela de Início&rdquo;
                    </strong>
                    .
                  </span>
                </li>

                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/70 dark:border-[#334155] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-100 dark:bg-emerald-500/20 text-emerald-600 dark:text-emerald-400">
                    <CheckCircle2 className="h-4 w-4" />
                  </span>
                  <span className="text-xs sm:text-sm">
                    <strong className="text-slate-900 dark:text-white">3.</strong> Toque em{' '}
                    <strong className="text-slate-900 dark:text-white">&ldquo;Adicionar&rdquo;</strong>{' '}
                    — o app aparecerá na sua tela sem precisar abrir o navegador.
                  </span>
                </li>
              </ol>
            ) : (
              <ol className="mt-3 space-y-2 text-sm text-slate-600 dark:text-slate-300 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">1.</span>
                  <span>
                    Abra o menu do navegador (ícone <strong>⋮</strong> no canto superior do Chrome).
                  </span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="font-bold text-emerald-600 dark:text-emerald-400">2.</span>
                  <span>
                    Toque em <strong>Instalar aplicativo</strong> ou{' '}
                    <strong>Adicionar à tela inicial</strong> para usar 100% offline.
                  </span>
                </li>
              </ol>
            )}

            <button
              type="button"
              onClick={() => setShowGuide(false)}
              className="mt-5 w-full h-11 rounded-2xl bg-[#059669] text-sm font-bold text-white hover:bg-emerald-700 active:scale-[0.98] transition-all"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
};

export const OfflineIndicator: React.FC = () => {
  const isOnline = useOnlineStatus();

  if (isOnline) return null;

  return (
    <div
      role="status"
      className="fixed bottom-4 left-4 z-40 flex items-center gap-2 rounded-2xl bg-slate-900 dark:bg-slate-800 border border-slate-700 px-3.5 py-2 text-xs font-semibold text-white shadow-lg"
    >
      <WifiOff className="h-3.5 w-3.5 text-amber-400 shrink-0" />
      <span>Modo offline — progresso salvo localmente</span>
    </div>
  );
};
