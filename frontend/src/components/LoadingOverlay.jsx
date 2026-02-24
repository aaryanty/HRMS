import { useState, useEffect } from 'react';

export default function LoadingOverlay({ isVisible }) {
  const [dots, setDots] = useState('');

  useEffect(() => {
    if (!isVisible) return;

    const interval = setInterval(() => {
      setDots(prev => {
        if (prev === '') return '.';
        if (prev === '.') return '..';
        if (prev === '..') return '...';
        return '';
      });
    }, 500);

    return () => clearInterval(interval);
  }, [isVisible]);

  if (!isVisible) return null;

  return (
    <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50">
      {/* Card */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl p-8 max-w-md mx-4">
        {/* Spinner */}
        <div className="flex justify-center mb-6">
          <div className="relative w-16 h-16">
            {/* Outer ring */}
            <div className="absolute inset-0 rounded-full border-4 border-gray-200 dark:border-gray-700"></div>
            
            {/* Animated spinning ring */}
            <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-blue-500 border-r-blue-500 border-b-transparent animate-spin"></div>
            
            {/* Inner rotating ring (counter-clockwise) */}
            <div className="absolute inset-2 rounded-full border-2 border-transparent border-l-purple-500 animate-spin-reverse"></div>
          </div>
        </div>

        {/* Loading Text */}
        <div className="text-center">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
            Connecting to Server
          </h2>
          <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
            <span>Initializing backend</span>
            <span className="inline-block w-12 text-left ml-1 h-5">{dots}</span>
          </p>
          <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed">
            The backend is hosted on Render and may take up to 30 seconds to start.
          </p>
        </div>

        {/* Progress indicator */}
        <div className="mt-6 w-full bg-gray-200 dark:bg-gray-700 rounded-full h-1 overflow-hidden">
          <div className="bg-gradient-to-r from-blue-500 via-purple-500 to-blue-500 h-full animate-pulse"></div>
        </div>
      </div>
    </div>
  );
}
