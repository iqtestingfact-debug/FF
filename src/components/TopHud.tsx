import React from 'react';
import { ChevronLeft, Plus, Volume2, VolumeX } from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { useGameStore } from '../game/store';
import { sfx } from '../game/sound';
import { CoinIcon, DiamondIcon } from './LogoAndIcons';

interface TopHudProps {
  onOpenCoinCenter: () => void;
  onOpenDiamondCenter: () => void;
  onOpenProfile: () => void;
  onBack?: () => void;
  title?: string;
}

export const TopHud: React.FC<TopHudProps> = ({
  onOpenCoinCenter,
  onOpenDiamondCenter,
  onOpenProfile,
  onBack,
  title,
}) => {
  const { state, levelInfo, updateSettings } = useGameStore();

  const toggleSound = () => {
    updateSettings({ soundEnabled: !state.settings.soundEnabled });
  };

  return (
    <header className="relative z-20 flex items-center justify-between gap-1.5 sm:gap-2 px-2.5 sm:px-3 pt-2.5 pb-2 bg-[#0d0821]/85 border-b border-violet-300/15 shrink-0">
      {onBack ? (
        <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onBack();
            }}
            aria-label="Go back"
            className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl zyntra-surface flex items-center justify-center text-violet-100 hover:brightness-110 active:scale-95 transition shrink-0"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          {title && (
            <h1 className="font-display text-[15px] sm:text-base font-bold tracking-tight text-white whitespace-nowrap truncate">
              {title}
            </h1>
          )}
        </div>
      ) : (
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onOpenProfile();
          }}
          aria-label={`Open Profile, Account Level ${levelInfo.level}`}
          className="flex items-center gap-2 pr-2 rounded-xl hover:bg-white/5 transition min-w-0 shrink"
        >
          <div className="relative w-10 h-10 rounded-full overflow-hidden border-2 border-amber-400/80 shrink-0 bg-[#1a103b]">
            <img
              src={GAME_ASSETS.avatarRoyal}
              alt="Player avatar"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <span className="sr-only">Level {levelInfo.level}</span>
          </div>
          <div className="flex flex-col items-start min-w-0">
            <div className="flex items-center gap-1.5 text-[11px] font-bold text-amber-300 leading-none">
              <span className="font-mono tabular-nums">LV {levelInfo.level}</span>
              <span className="text-violet-200/70 font-normal truncate max-w-[74px]">
                {levelInfo.currentLevelXp}/{levelInfo.xpForNextLevel}
              </span>
            </div>
            <div className="w-20 h-2 mt-1 rounded-full bg-[#1f1645] border border-violet-400/25 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-violet-500 via-cyan-400 to-amber-300 transition-transform duration-200 origin-left"
                style={{ transform: `scaleX(${Math.max(0.06, levelInfo.progressPct / 100)})` }}
              />
            </div>
          </div>
        </button>
      )}

      <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
        {/* Coins balance + plus button */}
        <div className="flex items-center h-8 sm:h-9 rounded-xl bg-[#1a1238] border border-amber-400/35 pl-1.5 sm:pl-2 pr-0.5 sm:pr-1 gap-1 sm:gap-1.5">
          <CoinIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span
            data-testid="hud-coins"
            className="font-mono text-[11px] sm:text-xs font-bold text-amber-200 tabular-nums"
          >
            {Math.round(state.coins).toLocaleString()}
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenCoinCenter();
            }}
            aria-label="Open Coin Center"
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg zyntra-btn-gold flex items-center justify-center shrink-0"
          >
            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
          </button>
        </div>

        {/* Diamonds balance + plus button */}
        <div className="flex items-center h-8 sm:h-9 rounded-xl bg-[#121a38] border border-cyan-400/35 pl-1.5 sm:pl-2 pr-0.5 sm:pr-1 gap-1 sm:gap-1.5">
          <DiamondIcon className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
          <span
            data-testid="hud-diamonds"
            className="font-mono text-[11px] sm:text-xs font-bold text-cyan-200 tabular-nums"
          >
            {Math.round(state.diamonds).toLocaleString()}
          </span>
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onOpenDiamondCenter();
            }}
            aria-label="Open Diamond Center"
            className="w-5 h-5 sm:w-6 sm:h-6 rounded-md sm:rounded-lg zyntra-btn-cyan flex items-center justify-center shrink-0"
          >
            <Plus className="w-3 h-3 sm:w-3.5 sm:h-3.5 stroke-[3]" />
          </button>
        </div>

        <button
          type="button"
          onClick={toggleSound}
          aria-label={state.settings.soundEnabled ? 'Mute sound' : 'Unmute sound'}
          className="w-7 h-8 sm:w-8 sm:h-9 rounded-xl bg-[#1a1238] border border-violet-300/20 flex items-center justify-center text-violet-200 hover:bg-violet-500/20 transition shrink-0"
        >
          {state.settings.soundEnabled ? (
            <Volume2 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
          ) : (
            <VolumeX className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-slate-400" />
          )}
        </button>
      </div>
    </header>
  );
};
