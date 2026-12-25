import React, { useEffect, useState } from 'react';
import { CheckCircle2, Clock, Flame, Gift, History, Sparkles } from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { DAILY_REWARDS } from '../game/constants';
import {
  formatDurationCompact,
  getMysteryChestStatus,
  getStreakMultiplier,
} from '../game/logic/economy';
import { useGameStore } from '../game/store';
import { AdBanner } from './AdBanner';
import { CoinIcon, DiamondIcon } from './LogoAndIcons';
import { TopHud } from './TopHud';

interface DailyRewardsScreenProps {
  onBack: () => void;
  onOpenCoins: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
}

function getCountdownToMidnight(): string {
  const now = new Date();
  const next = new Date(now);
  next.setHours(24, 0, 0, 0);
  const diff = Math.max(0, Math.floor((next.getTime() - now.getTime()) / 1000));
  const h = String(Math.floor(diff / 3600)).padStart(2, '0');
  const m = String(Math.floor((diff % 3600) / 60)).padStart(2, '0');
  const s = String(diff % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export const DailyRewardsScreen: React.FC<DailyRewardsScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state, canClaimDaily, claimDailyReward, openMysteryChest } = useGameStore();
  const [countdown, setCountdown] = useState(getCountdownToMidnight());
  const [nowMs, setNowMs] = useState(() => Date.now());

  useEffect(() => {
    const id = window.setInterval(() => {
      setCountdown(getCountdownToMidnight());
      setNowMs(Date.now());
    }, 1000);
    return () => window.clearInterval(id);
  }, []);

  const currentTargetDay = state.dailyStreakDay >= 7 ? 1 : state.dailyStreakDay + 1;
  const streakMult = getStreakMultiplier(state.dailyStreakDay);
  const chestStatus = getMysteryChestStatus(state.lastMysteryChestAt ?? 0, nowMs);

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#291746] via-[#150c2b] to-[#0a0616]">
      <TopHud
        title="Daily Rewards"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 space-y-3.5 min-h-0">
        {/* Animated Chest Header */}
        <section className="rounded-2xl zyntra-surface p-4 flex items-center gap-3.5 border-amber-400/40">
          <img
            src={GAME_ASSETS.treasureChest}
            alt="Day 7 Grand Treasure Chest"
            referrerPolicy="no-referrer"
            className="w-20 h-20 rounded-2xl object-cover shrink-0 animate-zyntra-float border border-amber-300/40"
          />
          <div className="flex-1 min-w-0">
            <p className="text-[11px] font-bold uppercase tracking-wider text-amber-300">
              7-Day Streak Calendar
            </p>
            <h2 className="font-display text-xl font-extrabold text-white tabular-nums">
              Day {state.dailyStreakDay}/7 Claimed
            </h2>
            <p className="text-[11px] text-violet-200/80 flex items-center gap-1 mt-1 font-mono tabular-nums">
              <Clock className="w-3.5 h-3.5 text-amber-300" />
              Next reset: {countdown}
            </p>
            <p className="text-[10px] font-bold text-emerald-300 flex items-center gap-1 mt-1">
              <Flame className="w-3.5 h-3.5 text-amber-300" />
              {streakMult > 1
                ? `Active Streak Boost: ${streakMult}x Coins on every game!`
                : 'Reach Day 3+ for 1.25x & Day 6+ for 1.5x Coin Boost!'}
            </p>
          </div>
        </section>

        {/* Lucky Chest Quick Bonus */}
        <section className="rounded-2xl zyntra-surface-soft px-3.5 py-2.5 flex items-center justify-between gap-2 border border-cyan-300/25">
          <div className="min-w-0">
            <p className="text-xs font-extrabold text-cyan-200 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>Bonus Treasure Box</span>
            </p>
            <p className="text-[10px] text-slate-300 tabular-nums">
              {chestStatus.ready
                ? 'Free chest ready to open!'
                : `Next free chest in ${formatDurationCompact(chestStatus.remainingMs)}`}
            </p>
          </div>
          <button
            type="button"
            onClick={() => openMysteryChest(chestStatus.ready ? 'free' : 'ad')}
            className={`px-3 h-8 rounded-xl text-[11px] font-extrabold cursor-pointer shrink-0 ${
              chestStatus.ready ? 'zyntra-btn-gold' : 'zyntra-btn-primary text-white'
            }`}
          >
            {chestStatus.ready ? 'Open Free' : 'Open · AD'}
          </button>
        </section>

        {/* 7-Day Grid */}
        <section className="grid grid-cols-2 gap-2.5">
          {DAILY_REWARDS.map((slot) => {
            const isClaimed = slot.day <= state.dailyStreakDay;
            const isToday = canClaimDaily && slot.day === currentTargetDay;
            return (
              <div
                key={slot.day}
                className={`rounded-2xl p-3 border flex flex-col items-center text-center gap-1.5 ${
                  slot.isGrandChest ? 'col-span-2 py-4' : ''
                } ${
                  isToday
                    ? 'bg-gradient-to-br from-amber-500/25 to-violet-700/35 border-amber-300/80'
                    : isClaimed
                      ? 'bg-emerald-950/35 border-emerald-400/35'
                      : 'zyntra-surface-soft'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[11px] font-bold text-amber-300">Day {slot.day}</span>
                  {isClaimed && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </div>
                <div className="flex items-center justify-center gap-2 my-1">
                  <div className="flex items-center gap-1 font-mono text-sm font-bold text-amber-200 tabular-nums">
                    <CoinIcon className="w-5 h-5" />
                    <span>+{slot.coins}</span>
                  </div>
                  {slot.diamonds > 0 && (
                    <div className="flex items-center gap-1 font-mono text-sm font-bold text-cyan-200 tabular-nums">
                      <DiamondIcon className="w-5 h-5" />
                      <span>+{slot.diamonds}</span>
                    </div>
                  )}
                </div>
                <p className="text-[11px] text-violet-200/80">{slot.label}</p>
              </div>
            );
          })}
        </section>

        <button
          type="button"
          disabled={!canClaimDaily}
          onClick={() => claimDailyReward()}
          className={`w-full h-13 rounded-2xl font-display font-extrabold text-base flex items-center justify-center gap-2 ${
            canClaimDaily ? 'zyntra-btn-gold' : 'bg-white/10 text-slate-400 cursor-not-allowed'
          }`}
        >
          <Gift className="w-5 h-5" />
          <span>{canClaimDaily ? `Claim Day ${currentTargetDay} Reward` : 'Already Claimed Today'}</span>
        </button>

        {/* Reward History */}
        <section className="flex flex-col gap-1.5">
          <div className="flex items-center gap-1.5 text-xs font-bold text-violet-200">
            <History className="w-4 h-4 text-amber-300" />
            <span>Claim History</span>
          </div>
          {state.dailyHistory.length === 0 ? (
            <p className="text-xs text-violet-200/65 text-center py-3 rounded-xl zyntra-surface-soft">
              Claim your first daily reward above to begin your streak log.
            </p>
          ) : (
            state.dailyHistory.slice(0, 6).map((h, i) => (
              <div
                key={`${h.timestamp}-${i}`}
                className="rounded-xl zyntra-surface-soft px-3 py-2 flex items-center justify-between text-xs"
              >
                <span className="font-semibold text-white">Day {h.day}</span>
                <span className="text-amber-200">{h.label}</span>
              </div>
            ))
          )}
        </section>
      </main>

      <AdBanner placement="Daily Rewards" compact />
    </div>
  );
};
