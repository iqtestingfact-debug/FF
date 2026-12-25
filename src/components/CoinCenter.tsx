import React from 'react';
import { Gift, History, Play, CheckCircle2 } from 'lucide-react';
import { AD_SETTINGS } from '../game/adConfig';
import { AD_CONFIG, getAdMilestoneProgress } from '../game/logic/economy';
import { useGameStore } from '../game/store';
import { AdBanner } from './AdBanner';
import { CoinIcon, DiamondIcon } from './LogoAndIcons';
import { TopHud } from './TopHud';

interface CoinCenterProps {
  onBack: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
}

export const CoinCenter: React.FC<CoinCenterProps> = ({
  onBack,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state, requestRewardedAd, claimAdMilestone } = useGameStore();
  const milestones = getAdMilestoneProgress(state.adsWatchedTotal);

  const canClaim5 = state.adsWatchedTotal >= 5 && !state.claimedAdMilestones.includes(5);
  const claimed5 = state.claimedAdMilestones.includes(5);
  const canClaim10 = state.adsWatchedTotal >= 10 && !state.claimedAdMilestones.includes(10);
  const claimed10 = state.claimedAdMilestones.includes(10);

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#1f133b] via-[#120b26] to-[#0a0616]">
      <TopHud
        title="Coin Center"
        onBack={onBack}
        onOpenCoinCenter={() => {}}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-3.5">
        {/* Coin Balance Showcase */}
        <section className="rounded-2xl zyntra-surface p-4 flex items-center justify-between border-amber-400/35">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              Coin Balance
            </p>
            <div className="flex items-center gap-2 mt-1">
              <CoinIcon className="w-8 h-8" />
              <span className="font-mono text-3xl font-extrabold text-white tabular-nums">
                {state.coins.toLocaleString()}
              </span>
            </div>
            <p className="text-[11px] text-violet-200/75 mt-1">
              For Hints, Undo, Extra Moves, Boosters &amp; Common Themes
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] uppercase tracking-wider text-violet-200/70">Ads Today</p>
            <p className="font-mono text-lg font-bold text-amber-200 tabular-nums">
              {state.adsTodayCount}/{AD_CONFIG.dailyAdCap}
            </p>
          </div>
        </section>

        {/* Next Reward Progress */}
        <section className="rounded-2xl zyntra-surface-soft p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-bold text-white">Progress to 10-Ad Milestone</span>
            <span className="font-mono text-amber-300 tabular-nums">
              {milestones.tenProgress}/10
            </span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/40 border border-amber-400/20 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-amber-500 to-yellow-300 transition-transform duration-300 origin-left"
              style={{ transform: `scaleX(${Math.max(0.03, milestones.tenProgress / 10)})` }}
            />
          </div>
          <p className="text-[11px] text-violet-200/70">
            Total verified ads completed: <strong className="text-white tabular-nums">{state.adsWatchedTotal}</strong>
          </p>
        </section>

        {/* Watch 1, Watch 5, Watch 10 Rewards */}
        <section className="flex flex-col gap-2.5">
          {/* Watch 1 Ad */}
          <div className="rounded-2xl zyntra-surface p-3.5 flex items-center justify-between gap-3 border-amber-300/40">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-white">
                WATCH AD – GET {AD_SETTINGS.coinsPerRewardedAd} COINS
              </p>
              <p className="text-[11px] text-amber-200/85 mt-0.5 tabular-nums">
                Verified reward: +{AD_SETTINGS.coinsPerRewardedAd} Coins
              </p>
            </div>
            <button
              type="button"
              onClick={() =>
                requestRewardedAd({
                  placement: 'Coin Center (Single Ad)',
                  rewardLabel: `+${AD_SETTINGS.coinsPerRewardedAd} Coins`,
                  coinsAwarded: AD_SETTINGS.coinsPerRewardedAd,
                  onVerified: () => {},
                })
              }
              className="px-3.5 h-11 rounded-xl zyntra-btn-gold text-xs font-extrabold flex items-center gap-1.5 shrink-0"
            >
              <Play className="w-3.5 h-3.5 fill-current" />
              <span>+{AD_SETTINGS.coinsPerRewardedAd}</span>
            </button>
          </div>

          {/* Watch 5 Ads */}
          <div className="rounded-2xl zyntra-surface p-3.5 flex items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-white">Watch 5 Ads – Bonus Coins</p>
              <p className="text-[11px] text-violet-200/75 mt-0.5 tabular-nums">
                {Math.min(5, state.adsWatchedTotal)}/5 completed · +{AD_CONFIG.fiveAdBonusCoins} Coins
              </p>
            </div>
            {claimed5 ? (
              <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                Claimed
              </span>
            ) : (
              <button
                type="button"
                disabled={!canClaim5}
                onClick={() => claimAdMilestone(5)}
                className={`px-3.5 h-11 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 ${
                  canClaim5 ? 'zyntra-btn-emerald' : 'bg-white/10 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>{canClaim5 ? 'Claim' : `${Math.min(5, state.adsWatchedTotal)}/5`}</span>
              </button>
            )}
          </div>

          {/* Watch 10 Ads */}
          <div className="rounded-2xl zyntra-surface p-3.5 flex items-center justify-between gap-3 border-amber-400/35">
            <div className="min-w-0">
              <p className="font-display text-sm font-bold text-amber-200">
                Watch 10 Ads – Milestone Bonus
              </p>
              <p className="text-[11px] text-violet-200/80 mt-0.5 flex items-center gap-1.5 tabular-nums">
                <span>{Math.min(10, state.adsWatchedTotal)}/10 ·</span>
                <CoinIcon className="w-3.5 h-3.5" />+{AD_CONFIG.tenAdMilestoneCoins}
                <DiamondIcon className="w-3.5 h-3.5" />+{AD_CONFIG.tenAdMilestoneDiamonds}
              </p>
            </div>
            {claimed10 ? (
              <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 shrink-0">
                <CheckCircle2 className="w-4 h-4" />
                Claimed
              </span>
            ) : (
              <button
                type="button"
                disabled={!canClaim10}
                onClick={() => claimAdMilestone(10)}
                className={`px-3.5 h-11 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 ${
                  canClaim10 ? 'zyntra-btn-gold' : 'bg-white/10 text-slate-400 cursor-not-allowed'
                }`}
              >
                <Gift className="w-3.5 h-3.5" />
                <span>{canClaim10 ? 'Claim' : `${Math.min(10, state.adsWatchedTotal)}/10`}</span>
              </button>
            )}
          </div>
        </section>

        {/* Ad Reward History */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-violet-200">
            <History className="w-4 h-4 text-amber-300" />
            <span>Ad Reward History</span>
          </div>
          {state.adHistory.length === 0 ? (
            <div className="rounded-xl zyntra-surface-soft p-4 text-center text-xs text-violet-200/70">
              Complete a rewarded ad preview to record your bonus history.
            </div>
          ) : (
            <div className="flex flex-col gap-1.5">
              {state.adHistory.slice(0, 8).map((entry) => (
                <div
                  key={entry.id}
                  className="rounded-xl zyntra-surface-soft px-3 py-2 flex items-center justify-between text-xs"
                >
                  <div className="min-w-0">
                    <p className="font-semibold text-white truncate">{entry.placement}</p>
                    <p className="text-[10px] text-violet-200/60">
                      {new Date(entry.timestamp).toLocaleTimeString([], {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>
                  <span className="font-mono font-bold text-amber-300 shrink-0">
                    {entry.rewardLabel}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>

      <AdBanner placement="Coin Center" compact />
    </div>
  );
};
