import test from 'node:test';
import assert from 'node:assert/strict';
import {
  ARROW_MAX_LIVES,
  checkArrowExit,
  countReadyArrows,
  difficultyForArrowLevel,
  findArrowHint,
  generateArrowLevel,
  isArrowBoardSolvable,
  removeArrowIfClear,
} from './arrowPuzzle';

test('max lives is strictly 3', () => {
  assert.equal(ARROW_MAX_LIVES, 3);
});

test('difficulty scales Easy -> Medium -> Hard -> Expert', () => {
  assert.equal(difficultyForArrowLevel(1), 'Easy');
  assert.equal(difficultyForArrowLevel(5), 'Easy');
  assert.equal(difficultyForArrowLevel(6), 'Medium');
  assert.equal(difficultyForArrowLevel(15), 'Medium');
  assert.equal(difficultyForArrowLevel(16), 'Hard');
  assert.equal(difficultyForArrowLevel(30), 'Hard');
  assert.equal(difficultyForArrowLevel(31), 'Expert');
  assert.equal(difficultyForArrowLevel(60), 'Expert');
});

test('levels 1 to 60 are all solvable and strictly increase in board size & arrow density', () => {
  for (let lvl = 1; lvl <= 60; lvl++) {
    const board = generateArrowLevel(lvl);
    assert.ok(board.arrows.length >= 6, `level ${lvl} should have >= 6 arrows`);
    assert.equal(
      isArrowBoardSolvable(board.arrows, board.rows, board.cols),
      true,
      `level ${lvl} must be solvable`
    );
    assert.ok(
      countReadyArrows(board.arrows, board.rows, board.cols) >= 1,
      `level ${lvl} must have at least one ready arrow`
    );
  }
  const easy = generateArrowLevel(1);
  const easy2 = generateArrowLevel(2);
  const medium = generateArrowLevel(6);
  const hard = generateArrowLevel(16);
  const expert = generateArrowLevel(35);
  assert.notEqual(
    easy.arrows.map((a) => `${a.row},${a.col},${a.dir}`).join('|'),
    easy2.arrows.map((a) => `${a.row},${a.col},${a.dir}`).join('|'),
    'consecutive arrow levels must have unique layouts'
  );
  assert.ok(easy.rows < medium.rows);
  assert.ok(medium.rows < hard.rows);
  assert.ok(hard.rows < expert.rows);
  assert.ok(easy.arrows.length < medium.arrows.length);
  assert.ok(medium.arrows.length < hard.arrows.length);
  assert.ok(hard.arrows.length < expert.arrows.length);
});

test('ray-cast blocker detection accurately blocks and unblocks arrows', () => {
  const arrows = [
    { id: 1, row: 2, col: 1, dir: 'RIGHT' as const, colorIndex: 0 },
    { id: 2, row: 2, col: 3, dir: 'RIGHT' as const, colorIndex: 1 },
  ];
  const blocked = checkArrowExit(arrows, 5, 5, 1);
  assert.equal(blocked.canExit, false);
  assert.equal(blocked.blockerId, 2);

  const afterTryBlocked = removeArrowIfClear(arrows, 5, 5, 1);
  assert.equal(afterTryBlocked.nextArrows.length, 2);

  const hint = findArrowHint(arrows, 5, 5);
  assert.equal(hint?.id, 2);

  const afterClear = removeArrowIfClear(arrows, 5, 5, 2);
  assert.equal(afterClear.result.canExit, true);
  assert.equal(afterClear.nextArrows.length, 1);

  const unblocked = checkArrowExit(afterClear.nextArrows, 5, 5, 1);
  assert.equal(unblocked.canExit, true);
});
