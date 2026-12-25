import React from 'react';
import { Play } from 'lucide-react';
import { AD_SETTINGS } from '../game/adConfig';
import { useGameStore } from '../game/store';
import { CoinIcon } from './LogoAndIcons';

interface AdBannerProps {
  placement: string;
  compact?: boolean;
}

export const AdBanner: React.FC<AdBannerProps> = ({ placement, compact = false }) => {
  const { requestRewardedAd } = useGameStore();

  if (!AD_SETTINGS.adsEnabled) return null;

  return (
    <div
      aria-label={`Ad placement ${placement}`}
      className={`relative z-10 shrink-0 mx-3 rounded-xl bg-gradient-to-r from-[#13183b] via-[#1c1340] to-[#13183b] border border-amber-300/35 shadow-[0_4px_16px_rgba(0,0,0,0.45)] flex items-center justify-between gap-2 ${
        compact ? 'px-2.5 py-1.5 mb-2' : 'px-3 py-2 my-2'
      }`}
    >
      <div className="flex items-center gap-2 min-w-0">
        <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[9px] font-black tracking-wider text-slate-950 uppercase shrink-0">
          Ad
        </span>
        <span className="text-[11px] font-semibold text-cyan-100 truncate">
          Watch Ad · Earn +{AD_SETTINGS.coinsPerBannerAd} Coins
        </span>
      </div>
      <button
        type="button"
        onClick={() =>
          requestRewardedAd({
            placement,
            rewardLabel: `+${AD_SETTINGS.coinsPerBannerAd} Coins`,
            coinsAwarded: AD_SETTINGS.coinsPerBannerAd,
            onVerified: () => {},
          })
        }
        className="zyntra-shimmer flex items-center gap-1 px-2.5 py-1.5 rounded-lg zyntra-btn-gold text-[11px] font-black whitespace-nowrap shrink-0 cursor-pointer"
      >
        <Play className="w-3 h-3 fill-current" />
        <CoinIcon className="w-3.5 h-3.5" />
        <span>+{AD_SETTINGS.coinsPerBannerAd}</span>
      </button>
    </div>
  );
};
