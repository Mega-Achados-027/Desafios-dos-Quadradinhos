import React, { useState } from 'react';
import {
  CheckCircle2,
  Download,
  Globe,
  PlusSquare,
  Share,
  Smartphone,
  WifiOff,
  X,
} from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';
import { usePWAInstall } from '../hooks/usePWAInstall';

type InstallTab = 'ios' | 'android';

const APK_DOWNLOAD_URL = '/desafio-dos-quadradinhos.apk';

export const PWAInstallButton: React.FC = () => {
  const { isInstallable, isInstalled, isIOS, isAndroid, install } = usePWAInstall();
  const [showModal, setShowModal] = useState(false);
  const [activeTab, setActiveTab] = useState<InstallTab>('ios');

  // Hide install controls only when already running in installed standalone mode
  if (isInstalled) {
    return null;
  }

  const openModalOn = (tab: InstallTab) => {
    setActiveTab(tab);
    setShowModal(true);
  };

  return (
    <>
      {isIOS ? (
        <button
          type="button"
          onClick={() => openModalOn('ios')}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200/90 dark:border-[#334155] bg-white dark:bg-[#1E293B] px-4 h-11 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 hover:text-emerald-700 dark:hover:text-emerald-400 active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <Smartphone className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Instalar no iPhone</span>
        </button>
      ) : isAndroid ? (
        <div className="flex flex-wrap items-center gap-2">
          <a
            href={APK_DOWNLOAD_URL}
            download
            className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200/90 dark:border-[#334155] bg-white dark:bg-[#1E293B] px-4 h-11 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 hover:text-emerald-700 dark:hover:text-emerald-400 active:scale-[0.98] transition-all whitespace-nowrap"
          >
            <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
            <span>Baixar App Android (.APK)</span>
          </a>

          <button
            type="button"
            onClick={() => openModalOn('ios')}
            className="rounded-xl px-2 py-1.5 text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400 underline underline-offset-2 transition-colors"
          >
            Usa iPhone?
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => openModalOn('ios')}
          className="inline-flex items-center justify-center gap-2 rounded-2xl border border-slate-200/90 dark:border-[#334155] bg-white dark:bg-[#1E293B] px-4 h-11 text-xs font-bold text-slate-700 dark:text-slate-200 hover:border-emerald-500/60 hover:text-emerald-700 dark:hover:text-emerald-400 active:scale-[0.98] transition-all whitespace-nowrap"
        >
          <Download className="h-4 w-4 text-emerald-600 dark:text-emerald-400 shrink-0" />
          <span>Instalar App</span>
        </button>
      )}

      {showModal && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/65 backdrop-blur-xs p-4"
          onClick={() => setShowModal(false)}
        >
          <div
            className="animate-modal-pop w-full max-w-sm max-h-[90dvh] overflow-y-auto rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200/80 dark:border-[#334155] p-5 sm:p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 dark:bg-emerald-500/15 text-emerald-600 dark:text-emerald-400">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <h3
                    id="pwa-guide-title"
                    className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white leading-tight"
                  >
                    {isIOS ? 'Instalar no iPhone' : 'Instalar no celular'}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400">
                    Use na tela inicial e 100% offline
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowModal(false)}
                aria-label="Fechar"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl text-slate-500 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Platform Tabs (shown for desktop/Android unified modal; hidden if direct iPhone-only flow) */}
            {!isIOS && (
              <div
                role="tablist"
                aria-label="Escolher sistema do celular"
                className="mt-4 grid grid-cols-2 gap-1.5 rounded-2xl bg-slate-100 dark:bg-[#0F172A] p-1 border border-slate-200/70 dark:border-[#334155]"
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'ios'}
                  onClick={() => setActiveTab('ios')}
                  className={`h-9 rounded-xl px-2 text-xs font-bold transition-all ${
                    activeTab === 'ios'
                      ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  iPhone / iPad
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={activeTab === 'android'}
                  onClick={() => setActiveTab('android')}
                  className={`h-9 rounded-xl px-2 text-xs font-bold transition-all ${
                    activeTab === 'android'
                      ? 'bg-white dark:bg-[#1E293B] text-slate-900 dark:text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-slate-200'
                  }`}
                >
                  Android (.APK)
                </button>
              </div>
            )}

            {/* Tab Content: iPhone / iPad */}
            {(isIOS || activeTab === 'ios') ? (
              <ol className="mt-4 space-y-2.5 text-slate-700 dark:text-slate-200 leading-relaxed">
                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/70 dark:border-[#334155] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-sky-100 dark:bg-sky-500/20 text-sky-600 dark:text-sky-400">
                    <Share className="h-4 w-4" />
                  </span>
                  <span className="text-xs sm:text-sm min-w-0">
                    <strong className="text-slate-900 dark:text-white">1.</strong> Toque no ícone de{' '}
                    <strong className="text-slate-900 dark:text-white">Compartilhar</strong> na barra
                    do Safari (quadrado com seta para cima).
                  </span>
                </li>

                <li className="flex items-start gap-3 rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/70 dark:border-[#334155] p-3">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-indigo-100 dark:bg-indigo-500/20 text-indigo-600 dark:text-indigo-400">
                    <PlusSquare className="h-4 w-4" />
                  </span>
                  <span className="text-xs sm:text-sm min-w-0">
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
                  <span className="text-xs sm:text-sm min-w-0">
                    <strong className="text-slate-900 dark:text-white">3.</strong> Toque em{' '}
                    <strong className="text-slate-900 dark:text-white">&ldquo;Adicionar&rdquo;</strong>{' '}
                    — o app aparecerá na sua tela sem precisar abrir o navegador.
                  </span>
                </li>
              </ol>
            ) : (
              /* Tab Content: Android (.APK) + Browser PWA option */
              <div className="mt-4 space-y-3">
                <a
                  href={APK_DOWNLOAD_URL}
                  download
                  className="flex w-full min-w-0 box-border items-center justify-center gap-2 rounded-2xl bg-[#059669] px-4 py-3 text-sm font-bold text-white shadow-sm shadow-emerald-600/25 hover:bg-emerald-700 active:scale-[0.98] transition-all text-center leading-snug"
                >
                  <Download className="h-4 w-4 shrink-0" />
                  <span>Baixar App Android (.APK)</span>
                </a>

                {isInstallable && (
                  <button
                    type="button"
                    onClick={async () => {
                      const accepted = await install();
                      if (accepted) setShowModal(false);
                    }}
                    className="flex w-full min-w-0 box-border items-center justify-center gap-2 rounded-2xl border border-emerald-200 dark:border-emerald-500/35 bg-emerald-50 dark:bg-emerald-500/15 px-4 py-3 text-sm font-bold text-emerald-800 dark:text-emerald-300 hover:bg-emerald-100 dark:hover:bg-emerald-500/25 active:scale-[0.98] transition-all text-center leading-snug"
                  >
                    <Globe className="h-4 w-4 shrink-0" />
                    <span>Instalar pelo navegador</span>
                  </button>
                )}

                <div className="rounded-2xl bg-slate-50 dark:bg-[#0F172A] border border-slate-200/70 dark:border-[#334155] p-3 text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                  Você também pode instalar direto pelo Chrome tocando no menu{' '}
                  <strong className="text-slate-900 dark:text-white">⋮</strong> e escolhendo{' '}
                  <strong className="text-slate-900 dark:text-white">Instalar aplicativo</strong> ou{' '}
                  <strong className="text-slate-900 dark:text-white">Adicionar à tela inicial</strong>.
                </div>
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowModal(false)}
              className="mt-5 w-full h-11 rounded-2xl bg-slate-900 dark:bg-slate-100 text-sm font-bold text-white dark:text-slate-900 hover:bg-slate-800 dark:hover:bg-white active:scale-[0.98] transition-all"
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
