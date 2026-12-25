import React, { useEffect, useState } from 'react';
import { RefreshCw, WifiOff } from 'lucide-react';
import { sfx } from '../game/sound';

export const OnlineGuard: React.FC = () => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const recheckConnection = async () => {
    sfx.click();
    setChecking(true);
    try {
      if (!navigator.onLine) {
        setIsOnline(false);
        return;
      }
      // Lightweight same-origin reachability ping (no external tracking or Firebase)
      await fetch(`${window.location.origin}/?ping=${Date.now()}`, {
        method: 'HEAD',
        cache: 'no-store',
      });
      setIsOnline(true);
    } catch {
      setIsOnline(navigator.onLine);
    } finally {
      window.setTimeout(() => setChecking(false), 350);
    }
  };

  if (isOnline) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Internet connection required"
      className="fixed inset-0 z-[9500] flex items-center justify-center p-5 bg-[#050311]/95 backdrop-blur-md"
    >
      <div className="w-full max-w-[330px] rounded-3xl zyntra-surface p-6 flex flex-col items-center text-center gap-4 border border-rose-400/35 shadow-[0_24px_60px_rgba(0,0,0,0.85)]">
        <div className="w-16 h-16 rounded-2xl bg-rose-500/20 border border-rose-400/50 flex items-center justify-center text-rose-300 animate-pulse">
          <WifiOff className="w-8 h-8" />
        </div>
        <div>
          <h2 className="font-display text-xl font-extrabold text-white">
            Internet Required
          </h2>
          <p className="text-xs text-slate-300 mt-1.5 leading-relaxed">
            Zyntra Puzzles requires an active internet connection to continue playing and loading rewards. Your progress is safely saved.
          </p>
        </div>
        <button
          type="button"
          disabled={checking}
          onClick={recheckConnection}
          className="zyntra-shimmer w-full h-12 rounded-2xl zyntra-btn-emerald font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
        >
          <RefreshCw className={`w-4 h-4 ${checking ? 'animate-spin' : ''}`} />
          <span>{checking ? 'Checking...' : 'Retry Connection'}</span>
        </button>
      </div>
    </div>
  );
};
