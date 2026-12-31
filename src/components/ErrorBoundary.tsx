import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('Application boundary caught error:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-dvh flex items-center justify-center bg-[#F8FAFC] dark:bg-[#0F172A] p-4 text-slate-900 dark:text-slate-100">
          <div className="w-full max-w-sm rounded-3xl bg-white dark:bg-[#1E293B] border border-slate-200 dark:border-[#334155] p-6 text-center shadow-lg">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-50 dark:bg-amber-500/15 text-amber-600 dark:text-amber-400">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h1 className="mt-3 text-lg font-extrabold">Algo inesperado aconteceu</h1>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Seus dados locais continuam salvos no aparelho. Recarregue para continuar.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="mt-5 inline-flex w-full h-11 items-center justify-center gap-2 rounded-2xl bg-[#059669] text-sm font-bold text-white hover:bg-emerald-700"
            >
              <RotateCcw className="h-4 w-4" />
              Recarregar app
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
