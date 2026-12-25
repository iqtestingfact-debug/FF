import React, { useEffect, useState } from 'react';
import { Volume2, VolumeX } from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { isAudioUnlocked, sfx, unlockAudioAndPlayIntro } from '../game/sound';
import { useGameStore } from '../game/store';

interface LoadingScreenProps {
  onComplete: () => void;
}

const LOADING_MESSAGES = [
  'Preparing Your Puzzle World...',
  'Loading Game Assets...',
  'Setting Up Your Challenge...',
  'Almost Ready!',
];

const LIQUID_PARTICLES = [
  { left: '12%', bottom: '18%', size: 12, color: '#22d3ee', delay: '0s', duration: '3.8s' },
  { left: '26%', bottom: '10%', size: 9, color: '#f472b6', delay: '0.6s', duration: '4.2s' },
  { left: '42%', bottom: '22%', size: 8, color: '#facc15', delay: '1.1s', duration: '3.4s' },
  { left: '60%', bottom: '14%', size: 11, color: '#34d399', delay: '0.3s', duration: '4.5s' },
  { left: '78%', bottom: '20%', size: 13, color: '#a78bfa', delay: '0.9s', duration: '3.9s' },
  { left: '88%', bottom: '12%', size: 8, color: '#38bdf8', delay: '1.4s', duration: '4.1s' },
];

export const LoadingScreen: React.FC<LoadingScreenProps> = ({ onComplete }) => {
  const { state } = useGameStore();
  const [progress, setProgress] = useState(10);
  const [msgIndex, setMsgIndex] = useState(0);
  const [audioActive, setAudioActive] = useState(() => isAudioUnlocked());

  const handleEnableAudio = () => {
    unlockAudioAndPlayIntro();
    setAudioActive(true);
  };

  useEffect(() => {
    let cancelled = false;
    const updateProgress = (pct: number, idx: number) => {
      if (!cancelled) {
        setProgress((prev) => Math.max(prev, pct));
        setMsgIndex(idx);
      }
    };

    const bootstrap = async () => {
      // 1. Validate local saved progress
      try {
        window.localStorage.getItem('zyntra_puzzles_save_v1');
      } catch {
        // Local browser storage optional
      }
      updateProgress(26, 0);

      // 2. Preload primary visual assets (bounded timeouts prevent freezing)
      const preload = (src: string) =>
        new Promise<void>((resolve) => {
          const img = new Image();
          const done = () => resolve();
          img.onload = done;
          img.onerror = done;
          img.src = src;
          window.setTimeout(done, 900);
        });

      await preload(GAME_ASSETS.loadingHero);
      updateProgress(56, 1);

      await Promise.all([preload(GAME_ASSETS.appIcon), preload(GAME_ASSETS.heroBg)]);
      updateProgress(80, 2);

      // 3. Wait for fonts briefly
      if ('fonts' in document) {
        await Promise.race([
          document.fonts.ready,
          new Promise<void>((resolve) => window.setTimeout(resolve, 650)),
        ]);
      }
      updateProgress(100, 3);

      window.setTimeout(() => {
        if (!cancelled) {
          sfx.intro();
          onComplete();
        }
      }, 260);
    };

    bootstrap();

    // Safety cap: never trap player on loading screen
    const safety = window.setTimeout(() => {
      if (!cancelled) onComplete();
    }, 3600);

    return () => {
      cancelled = true;
      window.clearTimeout(safety);
    };
  }, [onComplete]);

  return (
    <div
      onPointerDown={() => {
        if (!audioActive) handleEnableAudio();
      }}
      className="relative w-full h-full flex flex-col items-center justify-between px-6 py-10 overflow-hidden bg-[#060412] select-none"
      style={{
        backgroundImage: `radial-gradient(circle at 50% 34%, rgba(56,189,248,0.18) 0%, rgba(124,58,237,0.2) 32%, rgba(6,4,18,0.96) 72%), linear-gradient(180deg, rgba(6,4,18,0.68) 0%, rgba(8,5,24,0.88) 65%, rgba(5,3,15,0.98) 100%), url(${GAME_ASSETS.loadingHero})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
    >
      {/* Animated floating puzzle blocks & colorful liquid particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {/* Soft aura glows */}
        <div className="absolute top-[18%] left-1/2 -translate-x-1/2 w-72 h-72 rounded-full bg-cyan-400/15 blur-3xl animate-pulse" />
        <div className="absolute bottom-[12%] left-1/2 -translate-x-1/2 w-64 h-40 rounded-full bg-fuchsia-500/15 blur-3xl" />

        {/* Floating beveled puzzle blocks */}
        <div className="absolute top-20 left-6 w-10 h-10 rounded-xl bg-gradient-to-br from-amber-300 to-orange-600 opacity-85 rotate-12 animate-zyntra-float zyntra-block-bevel shadow-[0_0_24px_rgba(251,191,36,0.45)]" />
        <div
          className="absolute top-32 right-7 w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-300 to-blue-600 opacity-85 -rotate-12 animate-zyntra-float zyntra-block-bevel shadow-[0_0_22px_rgba(56,189,248,0.45)]"
          style={{ animationDelay: '0.5s' }}
        />
        <div
          className="absolute bottom-44 left-8 w-8 h-8 rounded-lg bg-gradient-to-br from-emerald-300 to-teal-600 opacity-80 rotate-45 animate-zyntra-float zyntra-block-bevel shadow-[0_0_18px_rgba(52,211,153,0.4)]"
          style={{ animationDelay: '1s' }}
        />
        <div
          className="absolute bottom-52 right-9 w-9 h-9 rounded-xl bg-gradient-to-br from-fuchsia-400 to-purple-700 opacity-80 -rotate-6 animate-zyntra-float zyntra-block-bevel shadow-[0_0_20px_rgba(192,132,252,0.4)]"
          style={{ animationDelay: '1.5s' }}
        />

        {/* Rising colorful liquid droplets */}
        {LIQUID_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className="absolute rounded-full animate-zyntra-bubble opacity-80"
            style={{
              left: p.left,
              bottom: p.bottom,
              width: p.size,
              height: p.size,
              background: `radial-gradient(circle at 30% 30%, #ffffff 0%, ${p.color} 60%, transparent 100%)`,
              boxShadow: `0 0 12px ${p.color}`,
              animationDelay: p.delay,
              animationDuration: p.duration,
            }}
          />
        ))}
      </div>

      {/* Top Brand Credit & Interactive Sound Visualizer */}
      <div className="relative z-10 w-full flex items-center justify-between">
        <p className="text-[11px] font-semibold tracking-[0.2em] uppercase text-cyan-200/80">
          Dev Zyntra Puzzles
        </p>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            handleEnableAudio();
          }}
          aria-label={audioActive ? 'Loading music active' : 'Tap to enable loading music'}
          className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-bold transition cursor-pointer ${
            audioActive
              ? 'bg-emerald-500/20 border-emerald-300/60 text-emerald-200'
              : 'bg-black/40 border-cyan-300/40 text-cyan-100 hover:bg-white/10'
          }`}
        >
          {audioActive ? (
            <>
              <span className="flex items-end gap-[2px] h-3" aria-hidden="true">
                {[0, 0.2, 0.4, 0.15].map((delay, i) => (
                  <span
                    key={i}
                    className="w-[2.5px] h-full rounded-full bg-emerald-300 animate-zyntra-eq"
                    style={{ animationDelay: `${delay}s` }}
                  />
                ))}
              </span>
              <Volume2 className="w-3.5 h-3.5" />
            </>
          ) : (
            <>
              <VolumeX className="w-3.5 h-3.5 text-amber-300" />
              <span>Sound</span>
            </>
          )}
        </button>
      </div>

      {/* Center Animated Glowing Emblem & Lockup */}
      <div className="relative z-10 flex flex-col items-center gap-5 text-center">
        <div className="relative flex items-center justify-center">
          <div
            aria-hidden="true"
            className="absolute w-40 h-40 rounded-full border border-dashed border-cyan-300/40 animate-zyntra-orbit"
          />
          <div
            aria-hidden="true"
            className="absolute w-36 h-36 rounded-full border border-amber-300/30 animate-ping"
            style={{ animationDuration: '2.6s' }}
          />
          <div
            aria-hidden="true"
            className="absolute w-34 h-34 rounded-[34px] bg-gradient-to-tr from-cyan-400/40 via-purple-500/35 to-amber-400/40 blur-xl"
          />
          <div className="relative flex items-center gap-3 animate-zyntra-float">
            <img
              src={state.settings.customLogoDataUrl || GAME_ASSETS.altIcon}
              alt="Zyntra Crown Z icon"
              referrerPolicy="no-referrer"
              className="w-22 h-22 rounded-[22px] border-2 border-amber-300/90 shadow-[0_0_32px_rgba(251,191,36,0.4),0_14px_28px_rgba(0,0,0,0.7)] object-cover"
            />
            <img
              src={GAME_ASSETS.appIcon}
              alt="Zyntra Puzzles logo"
              referrerPolicy="no-referrer"
              className="w-22 h-22 rounded-[22px] border-2 border-cyan-300/90 shadow-[0_0_32px_rgba(56,189,248,0.42),0_14px_28px_rgba(0,0,0,0.7)] object-cover"
            />
          </div>
        </div>

        <div className="flex flex-col items-center">
          <h1 className="font-display text-[48px] font-extrabold leading-[0.94] tracking-tight text-transparent bg-clip-text bg-gradient-to-b from-yellow-100 via-amber-400 to-orange-500 drop-shadow-[0_6px_18px_rgba(0,0,0,0.95)]">
            ZYNTRA
          </h1>
          <h2 className="font-display text-[28px] font-extrabold leading-tight tracking-[0.14em] text-transparent bg-clip-text bg-gradient-to-b from-cyan-100 via-sky-300 to-blue-500 drop-shadow-[0_4px_12px_rgba(0,0,0,0.95)]">
            PUZZLES
          </h2>
          <p className="mt-2 text-[10px] font-bold tracking-[0.22em] text-amber-200/90 uppercase">
            Play · Solve · Unlock · Explore
          </p>
        </div>
      </div>

      {/* Bottom Progress Bar, Percentage & Status */}
      <div className="relative z-10 w-full max-w-[310px] flex flex-col items-center gap-3">
        <div className="w-full flex items-center justify-between text-[11px] font-semibold text-cyan-100/90 px-0.5">
          <span>{LOADING_MESSAGES[msgIndex]}</span>
          <span className="font-mono font-bold text-amber-300 tabular-nums">{progress}%</span>
        </div>

        <div
          role="progressbar"
          aria-valuenow={progress}
          aria-valuemin={0}
          aria-valuemax={100}
          aria-label="Loading Zyntra Puzzles"
          className="w-full h-3.5 rounded-full bg-[#0e1028]/90 border border-cyan-300/40 p-0.5 shadow-[0_0_24px_rgba(34,211,238,0.22)] overflow-hidden"
        >
          <div
            className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-violet-400 to-amber-300 transition-transform duration-300 ease-out origin-left"
            style={{ transform: `scaleX(${Math.max(0.06, progress / 100)})` }}
          />
        </div>

        <button
          type="button"
          onClick={() => {
            unlockAudioAndPlayIntro();
            sfx.click();
            onComplete();
          }}
          className="mt-1 px-4 py-1.5 text-[11px] font-bold text-cyan-200/85 hover:text-white transition cursor-pointer"
        >
          {audioActive ? 'Tap to skip' : 'Tap anywhere for music · Skip'}
        </button>
      </div>
    </div>
  );
};
