import test from 'node:test';
import assert from 'node:assert/strict';
import {
  BOARD_SIZE,
  createEmptyGrid,
  canPlacePiece,
  placePiece,
  canPlaceAnyPiece,
  findBestHint,
  computeStars,
  clearMostCrowdedLines,
} from './blockPuzzle';

test('placePiece places cells and clears full horizontal row', () => {
  const grid = createEmptyGrid();
  for (let c = 0; c < BOARD_SIZE - 1; c++) {
    grid[3][c] = 1;
  }
  const result = placePiece(grid, { id: 'p1', shape: [[1]], colorIndex: 2 }, 3, 9, 0);
  assert.equal(result.valid, true);
  assert.deepEqual(result.clearedRows, [3]);
  assert.equal(result.clearedCols.length, 0);
  assert.equal(result.nextGrid[3][0], 0);
  assert.equal(result.nextGrid[3][9], 0);
  assert.equal(result.nextCombo, 1);
  assert.ok(result.pointsGained > 100);
});

test('placePiece rejects overlapping placement', () => {
  const grid = createEmptyGrid();
  grid[0][0] = 3;
  assert.equal(canPlacePiece(grid, [[1, 1]], 0, 0), false);
  const result = placePiece(grid, { id: 'p2', shape: [[1, 1]], colorIndex: 1 }, 0, 0, 0);
  assert.equal(result.valid, false);
});

test('findBestHint prioritizes line-clearing move', () => {
  const grid = createEmptyGrid();
  for (let c = 0; c < BOARD_SIZE - 1; c++) grid[5][c] = 1;
  const hint = findBestHint(grid, [{ id: 'single', shape: [[1]], colorIndex: 1 }]);
  assert.ok(hint);
  assert.equal(hint.row, 5);
  assert.equal(hint.col, 9);
  assert.equal(hint.linesPotential, 1);
});

test('canPlaceAnyPiece detects game over when board is blocked', () => {
  const grid = createEmptyGrid();
  for (let r = 0; r < BOARD_SIZE; r++) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      grid[r][c] = 1;
    }
  }
  grid[0][0] = 0;
  assert.equal(canPlaceAnyPiece(grid, [{ id: 'sq', shape: [[1, 1], [1, 1]], colorIndex: 2 }]), false);
  assert.equal(canPlaceAnyPiece(grid, [{ id: 'dot', shape: [[1]], colorIndex: 2 }]), true);
});

test('computeStars and clearMostCrowdedLines behave accurately', () => {
  assert.equal(computeStars(99, [100, 200, 300]), 0);
  assert.equal(computeStars(100, [100, 200, 300]), 1);
  assert.equal(computeStars(250, [100, 200, 300]), 2);
  assert.equal(computeStars(320, [100, 200, 300]), 3);

  const grid = createEmptyGrid();
  for (let c = 0; c < 6; c++) grid[2][c] = 1;
  for (let c = 0; c < 4; c++) grid[7][c] = 2;
  const cleared = clearMostCrowdedLines(grid, 1);
  assert.equal(cleared.cleared, 6);
  assert.equal(cleared.nextGrid[2][0], 0);
  assert.equal(cleared.nextGrid[7][0], 2);
});
