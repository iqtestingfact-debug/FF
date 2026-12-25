import test from 'node:test';
import assert from 'node:assert/strict';
import {
  canAutoFinishWaterSort,
  countCompletedBottles,
  findAutoFinishPour,
  findWaterSortHint,
  generateWaterSortLevel,
  getWaterColorSymbol,
  TOTAL_WATER_SORT_LEVELS,
  verifyWaterSortIntegrity,
} from './waterSortLevels';
import { isSortSolved, pourTube } from './miniPuzzles';

test('all 520 generated Water Sort levels pass bottle and color integrity invariants', () => {
  assert.ok(TOTAL_WATER_SORT_LEVELS >= 500);
  for (let lvl = 1; lvl <= TOTAL_WATER_SORT_LEVELS; lvl++) {
    const data = generateWaterSortLevel(lvl);
    const check = verifyWaterSortIntegrity(data.tubes, data.colorCount);
    assert.equal(check.valid, true, `Level ${lvl} failed: ${check.error}`);
    assert.equal(isSortSolved(data.tubes), false, `Level ${lvl} should not start solved`);
    assert.ok(data.totalBottles >= data.colorCount + 2, `Level ${lvl} needs >=2 empty buffers`);
  }
});

test('Water Sort smart hint prioritizes completing a full uniform bottle', () => {
  const tubes = [
    ['c0', 'c1', 'c1', 'c1'],
    ['c0', 'c0', 'c0'],
    ['c1'],
    [],
  ];
  const hint = findWaterSortHint(tubes);
  assert.ok(hint);
  // Pouring c1 from tube 0 -> tube 2 completes pure bottle c1 OR c0 from 1 -> empty? Wait: tube 0 top is c1 (3 units) -> tube 2 (1 unit) = 4 units!
  assert.equal(hint.from, 0);
  assert.equal(hint.to, 2);
  const res = pourTube(tubes, hint.from, hint.to);
  assert.equal(res.valid, true);
  assert.equal(countCompletedBottles(res.nextTubes), 1);
});

test('verifyWaterSortIntegrity catches missing liquid units and overflow', () => {
  assert.equal(verifyWaterSortIntegrity([['c0', 'c0', 'c0']]).valid, false);
  assert.equal(verifyWaterSortIntegrity([['c0', 'c0', 'c0', 'c0', 'c0']]).valid, false);
});

test('Water Sort colorblind symbols are distinct and auto-finish detects pure split tubes', () => {
  const syms = new Set(Array.from({ length: 10 }, (_, i) => getWaterColorSymbol(`c${i}`)));
  assert.equal(syms.size, 10);

  // Mixed bottle cannot auto-finish
  assert.equal(canAutoFinishWaterSort([['c0', 'c1'], ['c0', 'c0', 'c0'], ['c1', 'c1', 'c1'], []]), false);

  // Pure split tubes can auto-finish cleanly
  const pureTubes = [['c0', 'c0'], ['c0', 'c0'], ['c1', 'c1', 'c1'], ['c1']];
  assert.equal(canAutoFinishWaterSort(pureTubes), true);
  const step = findAutoFinishPour(pureTubes);
  assert.ok(step);
  const poured = pourTube(pureTubes, step.from, step.to);
  assert.equal(poured.valid, true);
});

