import { createContext, useContext, useRef, useState } from 'react';

const ToastContext = createContext(null);

// Same pattern as AuthContext: the provider wraps the app, any page calls useToast().
// The provider sits above the routes, so a toast survives a page change
// (e.g. "Issue reported" still shows after we navigate to the new issue).
export function ToastProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  function showToast(message, type = 'success') {
    setToast({ message, type, id: Date.now() });
    // a new toast restarts the 3-second timer instead of being cut short by the old one
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setToast(null), 3000);
  }

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      {toast && (
        <div
          key={toast.id}
          role="status"
          className={`toast-in fixed bottom-6 left-1/2 z-[2000] flex items-center gap-2.5 rounded-lg px-5 py-3 text-sm font-medium shadow-xl ${
            toast.type === 'error'
              ? 'bg-red-600 text-white'
              : 'bg-stone-900 text-white dark:bg-white dark:text-stone-900'
          }`}
        >
          <span>{toast.type === 'error' ? '✕' : '✓'}</span>
          {toast.message}
        </div>
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  return useContext(ToastContext);
}
