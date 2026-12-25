import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getLevelInfo,
  checkLevelUp,
  spendBalance,
  getAdMilestoneProgress,
  canClaimDailyReward,
  getNextStreakDay,
  getMysteryChestStatus,
  MYSTERY_CHEST_COOLDOWN_MS,
  rollMysteryChestReward,
  getStreakMultiplier,
} from './economy';

test('getLevelInfo calculates separate account level curve', () => {
  const lv1 = getLevelInfo(0);
  assert.equal(lv1.level, 1);
  assert.equal(lv1.xpForNextLevel, 180);

  const lv2 = getLevelInfo(180);
  assert.equal(lv2.level, 2);
  assert.equal(lv2.currentLevelXp, 0);
});

test('checkLevelUp awards coins and diamonds on level threshold crossing', () => {
  const res = checkLevelUp(170, 30);
  assert.equal(res.leveledUp, true);
  assert.equal(res.oldLevel, 1);
  assert.equal(res.newLevel, 2);
  assert.ok(res.bonusCoins > 0);
  assert.ok(res.bonusDiamonds > 0);
});

test('spendBalance prevents overdrafts', () => {
  assert.deepEqual(spendBalance(50, 100), { ok: false, nextBalance: 50 });
  assert.deepEqual(spendBalance(120, 75), { ok: true, nextBalance: 45 });
});

test('ad milestone progress and daily streak wrap properly', () => {
  assert.deepEqual(getAdMilestoneProgress(5), {
    nextFiveTarget: 5,
    fiveProgress: 5,
    nextTenTarget: 10,
    tenProgress: 5,
  });
  assert.deepEqual(getAdMilestoneProgress(10), {
    nextFiveTarget: 5,
    fiveProgress: 5,
    nextTenTarget: 10,
    tenProgress: 10,
  });
  assert.equal(canClaimDailyReward('2026-12-21', '2026-12-22'), true);
  assert.equal(canClaimDailyReward('2026-12-22', '2026-12-22'), false);
  assert.equal(getNextStreakDay(6), 7);
  assert.equal(getNextStreakDay(7), 1);
});

test('Mystery Chest cooldown, reward tiers, and streak multiplier work accurately', () => {
  const now = 1_700_000_000_000;
  assert.deepEqual(getMysteryChestStatus(0, now), { ready: true, remainingMs: 0 });
  const half = getMysteryChestStatus(now - MYSTERY_CHEST_COOLDOWN_MS / 2, now);
  assert.equal(half.ready, false);
  assert.equal(half.remainingMs, MYSTERY_CHEST_COOLDOWN_MS / 2);
  assert.equal(getMysteryChestStatus(now - MYSTERY_CHEST_COOLDOWN_MS, now).ready, true);

  assert.equal(rollMysteryChestReward(0.1).coins, 150);
  assert.equal(rollMysteryChestReward(0.95).diamonds, 5);
  assert.equal(getStreakMultiplier(1), 1);
  assert.equal(getStreakMultiplier(3), 1.25);
  assert.equal(getStreakMultiplier(6), 1.5);
});

