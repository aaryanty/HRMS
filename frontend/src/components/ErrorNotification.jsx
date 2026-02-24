import { useState, useEffect } from 'react';

export default function ErrorNotification({ message, onRetry }) {
  const [isVisible, setIsVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setIsVisible(false);
    }, 5000);

    return () => clearTimeout(timer);
  }, [message]);

  if (!isVisible) return null;

  return (
    <div className="fixed top-4 right-4 z-40 max-w-sm animate-in slide-in-from-top fade-in">
      <div className="bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 rounded-lg p-4 shadow-lg">
        <div className="flex items-start gap-3">
          <span className="material-symbols-outlined text-red-600 dark:text-red-400 text-5xl flex-shrink-0">error</span>
          <div className="flex-1">
            <h3 className="font-semibold text-red-900 dark:text-red-200 mb-1">Connection Error</h3>
            <p className="text-sm text-red-700 dark:text-red-300 mb-3">{message}</p>
            <button
              onClick={onRetry}
              className="text-xs font-semibold text-red-600 dark:text-red-400 hover:text-red-800 dark:hover:text-red-300 underline"
            >
              Retry Now
            </button>
          </div>
          <button
            onClick={() => setIsVisible(false)}
            className="text-red-400 hover:text-red-600 dark:hover:text-red-300 flex-shrink-0"
          >
            <span className="material-symbols-outlined">close</span>
          </button>
        </div>
      </div>
    </div>
  );
}
