export interface LevelInfo {
  level: number;
  currentLevelXp: number;
  xpForNextLevel: number;
  progressPct: number;
  totalXp: number;
}

export interface AdConfig {
  coinsPerAd: number;
  fiveAdBonusCoins: number;
  tenAdMilestoneCoins: number;
  tenAdMilestoneDiamonds: number;
  hintCoinCost: number;
  undoCoinCost: number;
  extraMovesCoinCost: number;
  continueCoinCost: number;
  dailyAdCap: number;
  minAdCooldownSec: number;
}

export const AD_CONFIG: AdConfig = {
  coinsPerAd: 50,
  fiveAdBonusCoins: 150,
  tenAdMilestoneCoins: 400,
  tenAdMilestoneDiamonds: 15,
  hintCoinCost: 100,
  undoCoinCost: 75,
  extraMovesCoinCost: 120,
  continueCoinCost: 150,
  dailyAdCap: 25,
  minAdCooldownSec: 0,
};

export function xpRequiredForLevel(level: number): number {
  return 180 + (Math.max(1, level) - 1) * 90;
}

export function getLevelInfo(totalXp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(totalXp));
  let level = 1;
  let remaining = safeXp;
  let needed = xpRequiredForLevel(level);

  while (remaining >= needed) {
    remaining -= needed;
    level++;
    needed = xpRequiredForLevel(level);
  }

  return {
    level,
    currentLevelXp: remaining,
    xpForNextLevel: needed,
    progressPct: Math.min(100, Math.round((remaining / needed) * 100)),
    totalXp: safeXp,
  };
}

export function checkLevelUp(prevXp: number, addedXp: number): {
  leveledUp: boolean;
  oldLevel: number;
  newLevel: number;
  bonusCoins: number;
  bonusDiamonds: number;
} {
  const oldInfo = getLevelInfo(prevXp);
  const newInfo = getLevelInfo(prevXp + Math.max(0, addedXp));
  const levelsGained = newInfo.level - oldInfo.level;
  if (levelsGained <= 0) {
    return {
      leveledUp: false,
      oldLevel: oldInfo.level,
      newLevel: newInfo.level,
      bonusCoins: 0,
      bonusDiamonds: 0,
    };
  }
  return {
    leveledUp: true,
    oldLevel: oldInfo.level,
    newLevel: newInfo.level,
    bonusCoins: levelsGained * 120,
    bonusDiamonds: levelsGained * 5,
  };
}

export function spendBalance(current: number, cost: number): { ok: boolean; nextBalance: number } {
  const safeCost = Math.max(0, Math.floor(cost));
  if (current < safeCost) {
    return { ok: false, nextBalance: current };
  }
  return { ok: true, nextBalance: current - safeCost };
}

export function getAdMilestoneProgress(adsWatched: number): {
  nextFiveTarget: number;
  fiveProgress: number;
  nextTenTarget: number;
  tenProgress: number;
} {
  const count = Math.max(0, Math.floor(adsWatched));
  const fiveRemainder = count % 5;
  const tenRemainder = count % 10;
  return {
    nextFiveTarget: 5,
    fiveProgress: count > 0 && fiveRemainder === 0 ? 5 : fiveRemainder,
    nextTenTarget: 10,
    tenProgress: count > 0 && tenRemainder === 0 ? 10 : tenRemainder,
  };
}

export function getTodayKey(date: Date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function canClaimDailyReward(lastClaimKey: string, todayKey: string = getTodayKey()): boolean {
  return lastClaimKey !== todayKey;
}

export function getNextStreakDay(currentStreakDay: number): number {
  return currentStreakDay >= 7 ? 1 : Math.max(1, currentStreakDay + 1);
}

export const MYSTERY_CHEST_COOLDOWN_MS = 2 * 60 * 60 * 1000; // 2 hours

export interface MysteryChestReward {
  label: string;
  coins: number;
  diamonds: number;
  boosterId?: 'hint' | 'undo' | 'shuffle';
  boosterQty?: number;
}

export function getMysteryChestStatus(
  lastOpenedAt: number,
  now: number = Date.now()
): { ready: boolean; remainingMs: number } {
  if (!lastOpenedAt || lastOpenedAt <= 0) {
    return { ready: true, remainingMs: 0 };
  }
  const elapsed = Math.max(0, now - lastOpenedAt);
  const remainingMs = Math.max(0, MYSTERY_CHEST_COOLDOWN_MS - elapsed);
  return { ready: remainingMs === 0, remainingMs };
}

export function formatDurationCompact(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const h = String(Math.floor(totalSec / 3600)).padStart(2, '0');
  const m = String(Math.floor((totalSec % 3600) / 60)).padStart(2, '0');
  const s = String(totalSec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

export function rollMysteryChestReward(seedRatio: number): MysteryChestReward {
  const r = Math.max(0, Math.min(0.999999, seedRatio));
  if (r < 0.30) {
    return { label: '+150 Coins', coins: 150, diamonds: 0 };
  }
  if (r < 0.55) {
    return { label: '+120 Coins & +2 Gems', coins: 120, diamonds: 2 };
  }
  if (r < 0.75) {
    return {
      label: '+100 Coins & +1 Smart Hint',
      coins: 100,
      diamonds: 0,
      boosterId: 'hint',
      boosterQty: 1,
    };
  }
  if (r < 0.90) {
    return {
      label: '+180 Coins & +1 Fresh Tray',
      coins: 180,
      diamonds: 1,
      boosterId: 'shuffle',
      boosterQty: 1,
    };
  }
  return { label: 'Jackpot! +300 Coins & +5 Gems', coins: 300, diamonds: 5 };
}

export function getStreakMultiplier(dailyStreakDay: number): number {
  if (dailyStreakDay >= 6) return 1.5;
  if (dailyStreakDay >= 3) return 1.25;
  return 1;
}

