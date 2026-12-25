import React, { useEffect, useRef, useState } from 'react';
import { sfx } from '../game/sound';

interface TapRipple {
  id: number;
  x: number;
  y: number;
  isInteractive: boolean;
}

const MAX_RIPPLES = 6;

const SPARK_ANGLES = [0, 72, 144, 216, 288];

export const GlobalTapFeedback: React.FC = () => {
  const [ripples, setRipples] = useState<TapRipple[]>([]);
  const idRef = useRef(1);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as HTMLElement | null;
      const isInteractive = Boolean(
        target?.closest('button, a, [role="button"], input[type="range"], select')
      );

      // Play tactile click sound on interactive controls or crisp droplet tick anywhere else
      if (isInteractive) {
        sfx.click();
      } else {
        sfx.screenTap();
      }

      const id = idRef.current++;
      setRipples((prev) => [
        ...prev.slice(-(MAX_RIPPLES - 1)),
        { id, x: e.clientX, y: e.clientY, isInteractive },
      ]);

      const t = window.setTimeout(() => {
        setRipples((prev) => prev.filter((r) => r.id !== id));
      }, 460);
      timersRef.current.push(t);
    };

    window.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', onPointerDown, { capture: true });
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  if (ripples.length === 0) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[9999] overflow-hidden"
    >
      {ripples.map((r) => (
        <div
          key={r.id}
          className="absolute"
          style={{ left: r.x, top: r.y, transform: 'translate(-50%, -50%)' }}
        >
          {/* Expanding luminous shockwave ring */}
          <span
            className={`block rounded-full border-2 animate-zyntra-tap-ring ${
              r.isInteractive
                ? 'w-12 h-12 border-amber-300/90 shadow-[0_0_16px_rgba(251,191,36,0.65)]'
                : 'w-9 h-9 border-cyan-300/80 shadow-[0_0_12px_rgba(34,211,238,0.55)]'
            }`}
          />
          {/* Core flash dot */}
          <span
            className={`absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full animate-zyntra-tap-dot ${
              r.isInteractive ? 'w-3 h-3 bg-amber-200' : 'w-2 h-2 bg-cyan-200'
            }`}
          />
          {/* Micro-spark burst on interactive clicks */}
          {r.isInteractive &&
            SPARK_ANGLES.map((deg) => (
              <span
                key={deg}
                className="absolute left-1/2 top-1/2 w-1.5 h-1.5 -ml-[3px] -mt-[3px] rounded-full bg-gradient-to-tr from-amber-300 to-cyan-200 animate-zyntra-tap-spark"
                style={{ '--spark-deg': `${deg}deg` } as React.CSSProperties}
              />
            ))}
        </div>
      ))}
    </div>
  );
};
