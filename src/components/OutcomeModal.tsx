import React from 'react';
import { Home, Play, RotateCcw, Sparkles } from 'lucide-react';
import { useGameStore } from '../game/store';
import { AdBanner } from './AdBanner';
import { CoinIcon, StarGemIcon } from './LogoAndIcons';

interface VictoryModalProps {
  title: string;
  score: number;
  bestScore: number;
  stars: number;
  coinsEarned: number;
  xpEarned: number;
  onClaimNormal: () => void;
  onClaimTriple: () => void;
  onNextStage?: () => void;
  onHome: () => void;
}

export const VictoryModal: React.FC<VictoryModalProps> = ({
  title,
  score,
  bestScore,
  stars,
  coinsEarned,
  xpEarned,
  onClaimNormal,
  onClaimTriple,
  onNextStage,
  onHome,
}) => {
  const { requestRewardedAd, consumePendingInterstitial } = useGameStore();
  const [claimed, setClaimed] = React.useState<'none' | 'normal' | 'double' | 'triple'>('none');
  const [tripleAdsWatched, setTripleAdsWatched] = React.useState<0 | 1 | 2>(0);

  const displayCoins =
    claimed === 'triple' ? coinsEarned * 3 : claimed === 'double' ? coinsEarned * 2 : coinsEarned;
  const displayXp = claimed === 'triple' ? xpEarned * 2 : claimed === 'double' ? Math.round(xpEarned * 1.5) : xpEarned;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Victory"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80"
    >
      <div className="w-full max-w-[355px] rounded-3xl zyntra-surface p-5 flex flex-col items-center text-center gap-3 border-amber-400/50 animate-zyntra-pop">
        <p className="text-xs font-bold uppercase tracking-widest text-amber-300">
          Stage Complete
        </p>
        <h2 className="font-display text-2xl font-extrabold text-white">{title}</h2>

        <div className="flex items-center justify-center gap-2 py-0.5">
          {[1, 2, 3].map((n) => (
            <div
              key={n}
              className="animate-zyntra-star"
              style={{ animationDelay: `${n * 110}ms` }}
            >
              <StarGemIcon filled={stars >= n} className="w-10 h-10" />
            </div>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-2.5 w-full">
          <div className="rounded-xl bg-black/35 p-2.5 border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-violet-200/70">Score</p>
            <p className="font-mono text-xl font-extrabold text-white tabular-nums">
              {score.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl bg-black/35 p-2.5 border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-violet-200/70">Best</p>
            <p className="font-mono text-xl font-extrabold text-amber-300 tabular-nums">
              {bestScore.toLocaleString()}
            </p>
          </div>
        </div>

        <div className="flex items-center justify-center gap-5 text-sm font-bold">
          <span className="flex items-center gap-1.5 text-amber-200 tabular-nums">
            <CoinIcon className="w-5 h-5" />+{displayCoins}
          </span>
          <span className="flex items-center gap-1.5 text-cyan-200 tabular-nums">
            <Sparkles className="w-4 h-4 text-cyan-300" />+{displayXp} XP
          </span>
        </div>

        {claimed === 'none' ? (
          <div className="flex flex-col gap-2 w-full">
            <button
              type="button"
              onClick={() => {
                const nextStep = tripleAdsWatched === 0 ? 1 : 2;
                requestRewardedAd({
                  placement: `Victory 3X Reward (Ad ${nextStep}/2)`,
                  rewardLabel:
                    nextStep === 1
                      ? 'Progress 1/2 — Watch 1 more ad for 3X!'
                      : `+${coinsEarned * 2} Bonus Coins (3X Total!)`,
                  coinsAwarded: nextStep === 2 ? coinsEarned * 2 : 0,
                  onVerified: () => {
                    if (nextStep === 1) {
                      setTripleAdsWatched(1);
                    } else {
                      setTripleAdsWatched(2);
                      setClaimed('triple');
                      onClaimTriple();
                    }
                  },
                });
              }}
              className="zyntra-shimmer w-full h-11 rounded-xl zyntra-btn-gold font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>
                {tripleAdsWatched === 0
                  ? 'Watch 2 Ads – Get 3X Reward (0/2)'
                  : 'Watch 2nd Ad – Unlock 3X! (1/2)'}
              </span>
            </button>

            <button
              type="button"
              onClick={() =>
                requestRewardedAd({
                  placement: 'Victory 2X Reward (1 Ad)',
                  rewardLabel: `+${coinsEarned} Bonus Coins (2X Total)`,
                  coinsAwarded: coinsEarned,
                  onVerified: () => {
                    setClaimed('double');
                    onClaimNormal();
                  },
                })
              }
              className="zyntra-shimmer w-full h-11 rounded-xl zyntra-btn-cyan font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Watch 1 Ad – Get 2X Reward</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setClaimed('normal');
                onClaimNormal();
              }}
              className="w-full h-10 rounded-xl zyntra-btn-primary text-white font-bold text-xs cursor-pointer"
            >
              Claim Normal Reward
            </button>
          </div>
        ) : (
          <div className="flex gap-2 w-full">
            <button
              type="button"
              onClick={() => {
                onHome();
                consumePendingInterstitial();
              }}
              className="flex-1 h-12 rounded-xl bg-white/10 text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Home className="w-4 h-4" />
              <span>Home</span>
            </button>
            {onNextStage && (
              <button
                type="button"
                data-start="true"
                onClick={() => {
                  onNextStage();
                  consumePendingInterstitial();
                }}
                className="flex-1 h-12 rounded-xl zyntra-btn-emerald font-bold text-sm cursor-pointer"
              >
                Next Stage
              </button>
            )}
          </div>
        )}

        <div className="w-full -mx-2">
          <AdBanner placement="Victory Screen" compact />
        </div>
      </div>
    </div>
  );
};

interface GameOverModalProps {
  score: number;
  bestScore: number;
  continueCoinCost: number;
  onContinueWithAd: () => void;
  onContinueWithCoins: () => void;
  onRetry: () => void;
  onHome: () => void;
}

export const GameOverModal: React.FC<GameOverModalProps> = ({
  score,
  bestScore,
  continueCoinCost,
  onContinueWithAd,
  onContinueWithCoins,
  onRetry,
  onHome,
}) => {
  const { consumePendingInterstitial } = useGameStore();

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Game Over"
      className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80"
    >
      <div className="w-full max-w-[355px] rounded-3xl zyntra-surface p-5 flex flex-col items-center text-center gap-3.5 border-rose-400/40 animate-zyntra-pop">
        <p className="text-xs font-bold uppercase tracking-widest text-rose-300">
          Stuck? Keep Going!
        </p>
        <h2 className="font-display text-2xl font-extrabold text-white">Game Over</h2>

        <div className="grid grid-cols-2 gap-2.5 w-full">
          <div className="rounded-xl bg-black/35 p-2.5 border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-violet-200/70">Final Score</p>
            <p className="font-mono text-xl font-extrabold text-white tabular-nums">
              {score.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl bg-black/35 p-2.5 border border-white/10">
            <p className="text-[10px] uppercase tracking-wider text-violet-200/70">Best</p>
            <p className="font-mono text-xl font-extrabold text-amber-300 tabular-nums">
              {bestScore.toLocaleString()}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onContinueWithAd}
          className="w-full h-12 rounded-xl zyntra-btn-gold font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Watch Ad &amp; Continue</span>
        </button>

        <button
          type="button"
          onClick={onContinueWithCoins}
          className="w-full h-11 rounded-xl zyntra-btn-primary text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <CoinIcon className="w-4 h-4" />
          <span>Continue · {continueCoinCost} Coins</span>
        </button>

        <div className="flex gap-2 w-full">
          <button
            type="button"
            onClick={() => {
              onRetry();
              consumePendingInterstitial();
            }}
            data-start="true"
            className="flex-1 h-11 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" />
            <span>Retry</span>
          </button>
          <button
            type="button"
            onClick={() => {
              onHome();
              consumePendingInterstitial();
            }}
            className="flex-1 h-11 rounded-xl bg-white/10 hover:bg-white/15 text-white font-bold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Home className="w-4 h-4" />
            <span>Home</span>
          </button>
        </div>

        <div className="w-full -mx-2">
          <AdBanner placement="Game Over Screen" compact />
        </div>
      </div>
    </div>
  );
};
