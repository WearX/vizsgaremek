import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';

const ToastContext = createContext(null);

const toastStyles = {
  success: {
    border: 'border-emerald-500/60',
    glow: 'shadow-emerald-500/20',
    title: 'Siker',
    bar: 'bg-emerald-400'
  },
  error: {
    border: 'border-red-500/60',
    glow: 'shadow-red-500/20',
    title: 'Hiba',
    bar: 'bg-red-400'
  },
  info: {
    border: 'border-purple-500/60',
    glow: 'shadow-purple-500/20',
    title: 'Infó',
    bar: 'bg-purple-400'
  }
};

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((toast) => toast.id !== id));
  }, []);

  const addToast = useCallback(({ message, type = 'info', duration = 4000 }) => {
    const id = crypto?.randomUUID ? crypto.randomUUID() : `${Date.now()}-${Math.random()}`;
    const toast = { id, message, type, duration };
    setToasts((prev) => [...prev, toast]);

    window.setTimeout(() => removeToast(id), duration);
  }, [removeToast]);

  const value = useMemo(() => ({ addToast }), [addToast]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="fixed top-6 right-6 z-50 flex flex-col gap-3">
        {toasts.map((toast) => {
          const style = toastStyles[toast.type] || toastStyles.info;
          return (
            <div
              key={toast.id}
              className={`w-72 overflow-hidden rounded-xl border bg-zinc-900/95 text-white shadow-lg ${style.border} ${style.glow}`}
            >
              <div className="flex items-start gap-3 px-4 py-3">
                <div className="flex-1">
                  <p className="text-xs uppercase tracking-wide text-zinc-400">{style.title}</p>
                  <p className="text-sm font-medium leading-snug">{toast.message}</p>
                </div>
                <button
                  onClick={() => removeToast(toast.id)}
                  className="text-zinc-400 transition hover:text-white"
                  aria-label="Értesítés bezárása"
                >
                  ✕
                </button>
              </div>
              <div className="h-1 w-full bg-zinc-800">
                <div
                  className={`toast-progress h-full ${style.bar}`}
                  style={{ animationDuration: `${toast.duration}ms` }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </ToastContext.Provider>
  );
};

export const useToast = () => {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast csak ToastProvideren belül használható');
  }
  return context;
};
