import assert from 'node:assert/strict';
import test from 'node:test';
import {
  computeTotalStarsAcrossProgress,
  generateEndlessLevel,
  getEndlessDifficulty,
  getMilestoneType,
  getPlayerTitle,
} from './endlessLevels.ts';

test('endless level generator scales deterministically up to level 10000+', () => {
  const l1 = generateEndlessLevel(1);
  const l100 = generateEndlessLevel(100);
  const l500 = generateEndlessLevel(500);
  const l1000 = generateEndlessLevel(1000);
  const l10000 = generateEndlessLevel(10000);

  assert.equal(l1.difficulty, 'Easy');
  assert.equal(l100.milestone, 'legendary');
  assert.equal(l500.milestone, 'legendary');
  assert.equal(l1000.milestone, 'legendary');
  assert.equal(l10000.difficulty, 'Extreme');
  assert.ok(l10000.targetScore > l1000.targetScore);
  assert.ok(l1000.targetScore > l100.targetScore);
  assert.deepEqual(generateEndlessLevel(250), generateEndlessLevel(250));
});

test('milestones repeat indefinitely every 10, 25, 50, and 100 levels', () => {
  assert.equal(getMilestoneType(10).type, 'special');
  assert.equal(getMilestoneType(25).type, 'rare');
  assert.equal(getMilestoneType(50).type, 'boss');
  assert.equal(getMilestoneType(100).type, 'legendary');
  assert.equal(getMilestoneType(1010).type, 'special');
  assert.equal(getMilestoneType(1050).type, 'boss');
  assert.equal(getEndlessDifficulty(15), 'Normal');
  assert.equal(getEndlessDifficulty(60), 'Medium');
  assert.equal(getEndlessDifficulty(150), 'Hard');
  assert.equal(getEndlessDifficulty(400), 'Expert');
  assert.equal(getEndlessDifficulty(900), 'Legendary');
});

test('unlimited cumulative stars and player titles calculate accurately', () => {
  const total = computeTotalStarsAcrossProgress({
    block: { 1: { stars: 3 }, 2: { stars: 2 } },
    'water-sort': { 1: { stars: 3 }, 10: { stars: 3 } },
  });
  assert.equal(total, 11);
  assert.equal(getPlayerTitle(0, 1), 'Puzzle Rookie');
  assert.equal(getPlayerTitle(50, 12), 'Brain Master');
  assert.equal(getPlayerTitle(300, 35), 'Legendary Solver');
});
