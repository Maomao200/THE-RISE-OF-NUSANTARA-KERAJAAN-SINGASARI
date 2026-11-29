import React from 'react';
import { AlertTriangle, CheckCircle2, Database, RefreshCw, X } from 'lucide-react';
import { audioEngine } from '../utils/audio';

export interface DatabaseToastState {
  id: number;
  variant: 'error' | 'success';
  operation: 'fetch' | 'sync';
  title: string;
  message: string;
  detail?: string;
}

interface DatabaseStatusToastProps {
  toast: DatabaseToastState | null;
  retrying: boolean;
  onRetry: () => void;
  onDismiss: () => void;
}

export const DatabaseStatusToast: React.FC<DatabaseStatusToastProps> = ({
  toast,
  retrying,
  onRetry,
  onDismiss,
}) => {
  if (!toast) return null;

  const isError = toast.variant === 'error';

  return (
    <div
      role="alert"
      aria-live="assertive"
      className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-[430px] z-[60] pointer-events-auto"
    >
      <div
        className={`rounded-2xl border-4 shadow-2xl overflow-hidden transition-all ${
          isError
            ? 'border-[#7c2d12] bg-[#fdf4e7]'
            : 'border-emerald-700 bg-[#ecfdf5]'
        }`}
      >
        {/* Header Bar */}
        <div
          className={`px-4 py-2.5 flex items-center justify-between gap-2 text-white ${
            isError ? 'bg-[#7c2d12]' : 'bg-emerald-700'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            {isError ? (
              <AlertTriangle className="w-4 h-4 text-amber-300 shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-emerald-200 shrink-0" />
            )}
            <span className="font-display font-bold text-sm truncate">
              {toast.title}
            </span>
          </div>

          <button
            type="button"
            onClick={() => {
              audioEngine.playSfx('click');
              onDismiss();
            }}
            aria-label="Tutup notifikasi koneksi database"
            className="p-1 rounded-lg hover:bg-white/15 cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-4 space-y-3">
          <div className="flex items-start gap-3">
            <div
              className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border ${
                isError
                  ? 'bg-amber-100 border-amber-300 text-[#9a3412]'
                  : 'bg-emerald-100 border-emerald-300 text-emerald-800'
              }`}
            >
              <Database className="w-4 h-4" />
            </div>

            <div className="min-w-0 flex-1 space-y-1.5">
              <p className="text-xs sm:text-sm font-medium text-[#2b1d12] leading-relaxed">
                {toast.message}
              </p>

              {toast.detail && (
                <div
                  className={`rounded-lg px-2.5 py-1.5 text-[11px] font-mono break-words border ${
                    isError
                      ? 'bg-amber-50/90 border-amber-200 text-[#7c2d12]'
                      : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                  }`}
                >
                  Detail: {toast.detail}
                </div>
              )}
            </div>
          </div>

          {isError && (
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => {
                  audioEngine.playSfx('click');
                  onDismiss();
                }}
                className="px-3 py-1.5 rounded-xl border border-[#cfb68d] bg-white hover:bg-amber-50 text-xs font-bold text-[#432c19] cursor-pointer"
              >
                Tutup
              </button>
              <button
                type="button"
                disabled={retrying}
                onClick={() => {
                  audioEngine.playSfx('click');
                  onRetry();
                }}
                className="px-3.5 py-1.5 rounded-xl bg-[#9a3412] hover:bg-[#7c2d12] disabled:opacity-60 text-white text-xs font-bold flex items-center gap-1.5 cursor-pointer shadow-sm"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${retrying ? 'animate-spin' : ''}`} />
                <span>{retrying ? 'Menghubungkan...' : 'Coba Hubungkan Ulang'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
