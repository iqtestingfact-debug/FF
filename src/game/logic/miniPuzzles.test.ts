import test from 'node:test';
import assert from 'node:assert/strict';
import {
  slideRowLeft,
  moveBoard2048,
  hasMoves2048,
  pourTube,
  isSortSolved,
  isValidSudokuPlacement,
  findMatch3Cells,
  canSlideTile,
  isSlidingSolved,
  countRopeCrossings,
  rotatePipeMask,
  extractWordFromLine,
} from './miniPuzzles';

test('2048 merges adjacent equal tiles once per move', () => {
  const res = slideRowLeft([2, 2, 4, 4]);
  assert.deepEqual(res.row, [4, 8, 0, 0]);
  assert.equal(res.gained, 12);
  assert.equal(res.moved, true);

  const board = [
    [2, 2, 0, 0],
    [0, 4, 0, 0],
    [0, 0, 8, 0],
    [0, 0, 0, 16],
  ];
  const moved = moveBoard2048(board, 'left');
  assert.equal(moved.board[0][0], 4);
  assert.equal(hasMoves2048(moved.board), true);
});

test('Water Sort pour moves contiguous top colors and detects solved state', () => {
  const tubes = [
    ['a', 'a', 'b', 'b'],
    ['b', 'b'],
    ['a', 'a'],
  ];
  const res = pourTube(tubes, 0, 1);
  assert.equal(res.valid, true);
  assert.equal(res.pouredCount, 2);
  assert.equal(isSortSolved(res.nextTubes), false);
  const res2 = pourTube(res.nextTubes, 0, 2);
  assert.equal(res2.valid, true);
  assert.equal(isSortSolved(res2.nextTubes), true);
});

test('Sudoku placement validation enforces row, col, and 3x3 box', () => {
  const grid = Array.from({ length: 9 }, () => Array<number>(9).fill(0));
  grid[0][0] = 5;
  assert.equal(isValidSudokuPlacement(grid, 0, 4, 5), false);
  assert.equal(isValidSudokuPlacement(grid, 4, 0, 5), false);
  assert.equal(isValidSudokuPlacement(grid, 1, 1, 5), false);
  assert.equal(isValidSudokuPlacement(grid, 1, 3, 5), true);
});

test('Match-3, Sliding, Rope, Pipe, and Word Search helpers work accurately', () => {
  const m3 = [
    [1, 1, 1, 2],
    [3, 4, 2, 2],
    [3, 5, 6, 7],
  ];
  assert.equal(findMatch3Cells(m3).length, 3);

  const sliding = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 0, 15];
  assert.equal(canSlideTile(sliding, 15, 4), true);
  assert.equal(canSlideTile(sliding, 0, 4), false);
  const solved = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
  assert.equal(isSlidingSolved(solved), true);

  const crossings = countRopeCrossings(
    [
      { x: 0, y: 0 },
      { x: 100, y: 100 },
      { x: 100, y: 0 },
      { x: 0, y: 100 },
    ],
    [
      [0, 1],
      [2, 3],
    ]
  );
  assert.equal(crossings, 1);

  assert.deepEqual(rotatePipeMask([true, false, false, false], 1), [false, true, false, false]);

  const ws = [
    ['Z', 'Y', 'N'],
    ['A', 'B', 'C'],
    ['D', 'E', 'F'],
  ];
  assert.equal(extractWordFromLine(ws, [0, 0], [0, 2])?.word, 'ZYN');
});
