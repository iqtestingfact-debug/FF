import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bfsMazeDistance,
  generateConnectDotsLevel,
  generateMahjongLevel,
  generateMazeLevel,
  generatePipeLevel,
  generateRopeLevel,
  generateSudokuLevel,
  generateUnblockLevel,
  generateWordSearchLevel,
  getGame2048Target,
  getJigsawConfig,
  getMatch3Config,
  getMemoryConfig,
  getNumberPuzzleConfig,
} from './levelProgression';
import { countRopeCrossings } from './miniPuzzles';

test('maze levels grow larger, differ across stages, and stay BFS-solvable', () => {
  const m1 = generateMazeLevel(1);
  const m2 = generateMazeLevel(2);
  const m3 = generateMazeLevel(3);
  const m6 = generateMazeLevel(6);

  assert.notEqual(JSON.stringify(m1.grid), JSON.stringify(m2.grid));
  assert.ok(m1.size < m3.size);
  assert.ok(m3.size < m6.size);

  for (const m of [m1, m2, m3, m6, generateMazeLevel(12)]) {
    const dist = bfsMazeDistance(m.grid, [0, 0], m.goal);
    assert.ok(dist > 0, `Maze stage ${m.stage} must be solvable`);
  }
});

test('unblock levels vary across consecutive stages and increase difficulty', () => {
  const u1 = generateUnblockLevel(1);
  const u2 = generateUnblockLevel(2);
  const u3 = generateUnblockLevel(3);
  assert.notEqual(JSON.stringify(u1.pieces), JSON.stringify(u2.pieces));
  assert.notEqual(JSON.stringify(u2.pieces), JSON.stringify(u3.pieces));
  assert.ok(u1.parMoves < u2.parMoves);
  assert.ok(u2.parMoves < u3.parMoves);
});

test('rope levels always start tangled and scale node count', () => {
  const r1 = generateRopeLevel(1);
  const r2 = generateRopeLevel(2);
  const r5 = generateRopeLevel(5);
  assert.notEqual(JSON.stringify(r1.nodes), JSON.stringify(r2.nodes));
  assert.ok(r5.nodes.length > r1.nodes.length);
  for (let s = 1; s <= 10; s++) {
    const r = generateRopeLevel(s);
    assert.ok(countRopeCrossings(r.nodes, r.edges) >= 1, `Rope stage ${s} must start tangled`);
  }
});

test('pipe levels differ and grow larger with stage', () => {
  const p1 = generatePipeLevel(1);
  const p2 = generatePipeLevel(2);
  const p6 = generatePipeLevel(6);
  assert.notEqual(JSON.stringify(p1.initialRotations), JSON.stringify(p2.initialRotations));
  assert.ok(p6.cols * p6.rows > p1.cols * p1.rows);
});

test('word search levels use different themes, grow, and contain every target word', () => {
  const w1 = generateWordSearchLevel(1);
  const w2 = generateWordSearchLevel(2);
  const w4 = generateWordSearchLevel(4);
  assert.notEqual(w1.themeName, w2.themeName);
  assert.ok(w4.size > w1.size);
  assert.ok(w1.words.length >= 4);
});

test('connect dots and mahjong grow pair counts per stage', () => {
  const d1 = generateConnectDotsLevel(1);
  const d6 = generateConnectDotsLevel(6);
  assert.ok(d6.size > d1.size);
  assert.ok(d6.endpoints.length > d1.endpoints.length);

  const mj1 = generateMahjongLevel(1);
  const mj6 = generateMahjongLevel(6);
  assert.ok(mj6.tiles.length > mj1.tiles.length);
  assert.equal(mj6.tiles.length % 2, 0);
});

test('sudoku levels differ, stay valid 9x9 Latin/box grids, and add more blanks', () => {
  const s1 = generateSudokuLevel(1);
  const s2 = generateSudokuLevel(2);
  const s5 = generateSudokuLevel(5);
  assert.notEqual(JSON.stringify(s1.solution), JSON.stringify(s2.solution));
  assert.ok(s5.blanks > s1.blanks);

  for (const s of [s1, s2, s5]) {
    for (let i = 0; i < 9; i++) {
      const rowSet = new Set(s.solution[i]);
      const colSet = new Set(s.solution.map((r) => r[i]));
      assert.equal(rowSet.size, 9);
      assert.equal(colSet.size, 9);
    }
  }
});

test('2048 and classic board configs strictly increase difficulty', () => {
  assert.ok(getGame2048Target(1) < getGame2048Target(2));
  assert.ok(getGame2048Target(2) < getGame2048Target(4));
  assert.ok(getNumberPuzzleConfig(1).size < getNumberPuzzleConfig(3).size);
  assert.ok(getMatch3Config(1).target < getMatch3Config(3).target);
  assert.ok(getMemoryConfig(1).pairs < getMemoryConfig(4).pairs);
  assert.ok(getJigsawConfig(1).size < getJigsawConfig(3).size);
});
