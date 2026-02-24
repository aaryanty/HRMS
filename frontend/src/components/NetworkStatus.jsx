import { useState, useEffect } from 'react';

export default function NetworkStatus() {
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [showNotification, setShowNotification] = useState(false);

  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      setShowNotification(true);
      setTimeout(() => setShowNotification(false), 3000);
    };

    const handleOffline = () => {
      setIsOnline(false);
      setShowNotification(true);
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  if (!showNotification) return null;

  return (
    <div
      className={`fixed bottom-4 left-4 z-40 animate-in slide-in-from-bottom fade-in rounded-lg px-4 py-3 shadow-lg ${
        isOnline
          ? 'bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800'
          : 'bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800'
      }`}
    >
      <div className="flex items-center gap-2">
        <span
          className={`material-symbols-outlined text-sm ${
            isOnline ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'
          }`}
        >
          {isOnline ? 'cloud_done' : 'cloud_off'}
        </span>
        <p className={`text-sm font-medium ${
          isOnline ? 'text-green-900 dark:text-green-200' : 'text-red-900 dark:text-red-200'
        }`}>
          {isOnline ? 'Connected to server' : 'No internet connection'}
        </p>
      </div>
    </div>
  );
}
