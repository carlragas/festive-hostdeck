import { createContext, useContext, useState, useCallback, useEffect, useRef } from 'react';
import { AlertTriangle, Trash2, X } from 'lucide-react';

const ConfirmContext = createContext(null);

export function ConfirmProvider({ children }) {
  const [modal, setModal] = useState(null);
  const resolverRef = useRef(null);

  const confirm = useCallback(
    ({
      title = 'Are you sure?',
      message = '',
      confirmText = 'Confirm',
      cancelText = 'Cancel',
      variant = 'warning', // 'warning' | 'danger'
    } = {}) => {
      return new Promise((resolve) => {
        resolverRef.current = resolve;
        setModal({ title, message, confirmText, cancelText, variant });
      });
    },
    []
  );

  const closeWith = useCallback((result) => {
    setModal(null);
    if (resolverRef.current) {
      resolverRef.current(result);
      resolverRef.current = null;
    }
  }, []);

  useEffect(() => {
    if (!modal) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') closeWith(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [modal, closeWith]);

  const isDanger = modal?.variant === 'danger';

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}

      {modal && (
        <div
          className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-modal-title"
          onClick={() => closeWith(false)}
        >
          <div
            className="animate-tile-zoom festive-card rounded-3xl max-w-md w-full p-6 border-2 border-amber-300/45 shadow-2xl space-y-5 relative"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => closeWith(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl text-emerald-300/80 hover:text-white hover:bg-emerald-900/80 cursor-pointer transition"
              aria-label="Close"
            >
              <X className="w-4 h-4" />
            </button>

            <div className="flex items-start gap-3.5 pr-6">
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 border ${
                  isDanger
                    ? 'bg-red-600/25 border-red-400/50 text-red-300'
                    : 'bg-amber-400/20 border-amber-300/50 text-amber-300'
                }`}
              >
                {isDanger ? (
                  <Trash2 className="w-6 h-6" />
                ) : (
                  <AlertTriangle className="w-6 h-6" />
                )}
              </div>
              <div className="space-y-1">
                <h2
                  id="confirm-modal-title"
                  className="font-display text-xl font-bold text-white leading-snug"
                >
                  {modal.title}
                </h2>
                {modal.message && (
                  <p className="text-sm text-emerald-200/85 leading-relaxed">{modal.message}</p>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => closeWith(false)}
                className="min-h-[44px] px-4 py-2.5 rounded-2xl bg-emerald-900/85 hover:bg-emerald-800 border border-emerald-700 text-emerald-100 font-display font-bold text-sm cursor-pointer transition"
              >
                {modal.cancelText}
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => closeWith(true)}
                className={`min-h-[44px] px-4 py-2.5 rounded-2xl font-display font-bold text-sm shadow-lg cursor-pointer transition ${
                  isDanger
                    ? 'bg-gradient-to-r from-red-600 to-red-500 hover:brightness-110 text-white'
                    : 'bg-gradient-to-r from-amber-400 to-yellow-400 hover:brightness-110 text-emerald-950'
                }`}
              >
                {modal.confirmText}
              </button>
            </div>
          </div>
        </div>
      )}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error('useConfirm must be used inside ConfirmProvider');
  }
  return ctx;
}
