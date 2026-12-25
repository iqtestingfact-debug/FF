import React, { useEffect, useState } from 'react';
import { Smartphone } from 'lucide-react';
import {
  isMultiTouchGesture,
  isZoomShortcutKey,
  shouldShowPortraitRotateGuard,
} from '../game/logic/viewportLock';

export const ViewportLockGuard: React.FC = () => {
  const [rotateBlocked, setRotateBlocked] = useState(false);

  useEffect(() => {
    const tryLockPortrait = () => {
      try {
        window.screen?.orientation?.lock?.('portrait')?.catch(() => {});
      } catch {
        // Browsers outside fullscreen/PWA may decline orientation lock silently
      }
    };

    const checkOrientation = () => {
      const isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
      const blocked = shouldShowPortraitRotateGuard({
        width: window.innerWidth,
        height: window.innerHeight,
        isCoarsePointer,
        maxTouchPoints: navigator.maxTouchPoints ?? 0,
      });
      setRotateBlocked(blocked);
    };

    tryLockPortrait();
    checkOrientation();

    const onTouchStartOrMove = (e: TouchEvent) => {
      if (isMultiTouchGesture(e.touches.length)) {
        e.preventDefault();
      }
    };

    const onGesture = (e: Event) => {
      e.preventDefault();
    };

    const onWheel = (e: WheelEvent) => {
      if (e.ctrlKey || e.metaKey) {
        e.preventDefault();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (isZoomShortcutKey(e)) {
        e.preventDefault();
      }
    };

    const onOrientationChange = () => {
      tryLockPortrait();
      checkOrientation();
    };

    document.addEventListener('touchstart', onTouchStartOrMove, { passive: false });
    document.addEventListener('touchmove', onTouchStartOrMove, { passive: false });
    document.addEventListener('gesturestart', onGesture, { passive: false });
    document.addEventListener('gesturechange', onGesture, { passive: false });
    document.addEventListener('gestureend', onGesture, { passive: false });
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', checkOrientation);
    window.addEventListener('orientationchange', onOrientationChange);

    return () => {
      document.removeEventListener('touchstart', onTouchStartOrMove);
      document.removeEventListener('touchmove', onTouchStartOrMove);
      document.removeEventListener('gesturestart', onGesture);
      document.removeEventListener('gesturechange', onGesture);
      document.removeEventListener('gestureend', onGesture);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', checkOrientation);
      window.removeEventListener('orientationchange', onOrientationChange);
    };
  }, []);

  if (!rotateBlocked) return null;

  return (
    <div
      role="alertdialog"
      aria-modal="true"
      aria-label="Portrait Mode Required"
      data-testid="portrait-lock-overlay"
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center p-6 text-center bg-[#070514]/98 backdrop-blur-md"
    >
      <div className="w-16 h-16 rounded-2xl bg-violet-500/20 border border-cyan-300/45 flex items-center justify-center mb-4 animate-zyntra-wiggle">
        <Smartphone className="w-9 h-9 text-cyan-300" />
      </div>
      <h2 className="font-display text-xl font-extrabold text-white">
        Portrait Mode Locked
      </h2>
      <p className="text-xs text-slate-300 max-w-[260px] mt-2 leading-relaxed">
        Rotate your phone vertically to continue playing Zyntra Puzzles comfortably in Portrait mode.
      </p>
    </div>
  );
};
