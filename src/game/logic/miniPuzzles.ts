// Pure logic helpers for the collection of 15 additional puzzle games

// 1. 2048 Logic
export type Direction = 'up' | 'down' | 'left' | 'right';

export function slideRowLeft(row: number[]): { row: number[]; gained: number; moved: boolean } {
  const nonZero = row.filter((v) => v !== 0);
  const result: number[] = [];
  let gained = 0;

  for (let i = 0; i < nonZero.length; i++) {
    if (i + 1 < nonZero.length && nonZero[i] === nonZero[i + 1]) {
      const merged = nonZero[i] * 2;
      result.push(merged);
      gained += merged;
      i++;
    } else {
      result.push(nonZero[i]);
    }
  }

  while (result.length < row.length) result.push(0);
  const moved = result.some((val, idx) => val !== row[idx]);
  return { row: result, gained, moved };
}

export function moveBoard2048(
  board: number[][],
  dir: Direction
): { board: number[][]; gained: number; moved: boolean } {
  const size = board.length;
  const next = board.map((r) => [...r]);
  let gained = 0;
  let moved = false;

  const getLine = (idx: number): number[] => {
    if (dir === 'left') return [...next[idx]];
    if (dir === 'right') return [...next[idx]].reverse();
    if (dir === 'up') return next.map((r) => r[idx]);
    return next.map((r) => r[idx]).reverse();
  };

  const setLine = (idx: number, line: number[]) => {
    const applied = dir === 'right' || dir === 'down' ? [...line].reverse() : line;
    if (dir === 'left' || dir === 'right') {
      next[idx] = applied;
    } else {
      for (let r = 0; r < size; r++) next[r][idx] = applied[r];
    }
  };

  for (let i = 0; i < size; i++) {
    const res = slideRowLeft(getLine(i));
    if (res.moved) moved = true;
    gained += res.gained;
    setLine(i, res.row);
  }

  return { board: next, gained, moved };
}

export function hasMoves2048(board: number[][]): boolean {
  const size = board.length;
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (board[r][c] === 0) return true;
      if (c + 1 < size && board[r][c] === board[r][c + 1]) return true;
      if (r + 1 < size && board[r][c] === board[r + 1][c]) return true;
    }
  }
  return false;
}

// 2. Water Sort & Color Sort Tube Logic
export const TUBE_CAPACITY = 4;

export function canPourTube(from: string[], to: string[], capacity = TUBE_CAPACITY): boolean {
  if (from.length === 0 || to.length >= capacity) return false;
  const topColor = from[from.length - 1];
  if (to.length > 0 && to[to.length - 1] !== topColor) return false;
  // Don't bother pouring a full uniform tube into an empty tube
  if (to.length === 0 && from.every((c) => c === topColor)) return false;
  return true;
}

export function pourTube(
  tubes: string[][],
  fromIdx: number,
  toIdx: number,
  capacity = TUBE_CAPACITY
): { valid: boolean; nextTubes: string[][]; pouredCount: number } {
  if (fromIdx === toIdx) return { valid: false, nextTubes: tubes, pouredCount: 0 };
  const from = tubes[fromIdx];
  const to = tubes[toIdx];
  if (!from || !to || !canPourTube(from, to, capacity)) {
    return { valid: false, nextTubes: tubes, pouredCount: 0 };
  }
  const nextTubes = tubes.map((t) => [...t]);
  const color = nextTubes[fromIdx][nextTubes[fromIdx].length - 1];
  let pouredCount = 0;
  while (
    nextTubes[fromIdx].length > 0 &&
    nextTubes[fromIdx][nextTubes[fromIdx].length - 1] === color &&
    nextTubes[toIdx].length < capacity
  ) {
    nextTubes[toIdx].push(nextTubes[fromIdx].pop()!);
    pouredCount++;
  }
  return { valid: true, nextTubes, pouredCount };
}

export function isSortSolved(tubes: string[][], capacity = TUBE_CAPACITY): boolean {
  return tubes.every((tube) => tube.length === 0 || (tube.length === capacity && tube.every((c) => c === tube[0])));
}

// 3. Sudoku Validation
export function isValidSudokuPlacement(grid: number[][], row: number, col: number, val: number): boolean {
  if (val < 1 || val > 9) return false;
  for (let i = 0; i < 9; i++) {
    if (i !== col && grid[row][i] === val) return false;
    if (i !== row && grid[i][col] === val) return false;
  }
  const br = Math.floor(row / 3) * 3;
  const bc = Math.floor(col / 3) * 3;
  for (let r = br; r < br + 3; r++) {
    for (let c = bc; c < bc + 3; c++) {
      if ((r !== row || c !== col) && grid[r][c] === val) return false;
    }
  }
  return true;
}

export function isSudokuComplete(grid: number[][]): boolean {
  for (let r = 0; r < 9; r++) {
    for (let c = 0; c < 9; c++) {
      const val = grid[r][c];
      if (val === 0 || !isValidSudokuPlacement(grid, r, c, val)) return false;
    }
  }
  return true;
}

// 4. Match-3 Match Finder
export function findMatch3Cells(grid: number[][]): Array<[number, number]> {
  const rows = grid.length;
  const cols = grid[0].length;
  const matched = new Set<string>();

  // Horizontal
  for (let r = 0; r < rows; r++) {
    let runStart = 0;
    for (let c = 1; c <= cols; c++) {
      if (c < cols && grid[r][c] !== -1 && grid[r][c] === grid[r][runStart]) continue;
      if (c - runStart >= 3 && grid[r][runStart] !== -1) {
        for (let k = runStart; k < c; k++) matched.add(`${r},${k}`);
      }
      runStart = c;
    }
  }

  // Vertical
  for (let c = 0; c < cols; c++) {
    let runStart = 0;
    for (let r = 1; r <= rows; r++) {
      if (r < rows && grid[r][c] !== -1 && grid[r][c] === grid[runStart][c]) continue;
      if (r - runStart >= 3 && grid[runStart][c] !== -1) {
        for (let k = runStart; k < r; k++) matched.add(`${k},${c}`);
      }
      runStart = r;
    }
  }

  return Array.from(matched).map((s) => {
    const [r, c] = s.split(',').map(Number);
    return [r, c] as [number, number];
  });
}

// 5. Sliding Number Puzzle (4x4 15-puzzle)
export function isSlidingSolved(tiles: number[]): boolean {
  for (let i = 0; i < tiles.length - 1; i++) {
    if (tiles[i] !== i + 1) return false;
  }
  return tiles[tiles.length - 1] === 0;
}

export function canSlideTile(tiles: number[], tileIndex: number, size = 4): boolean {
  const emptyIdx = tiles.indexOf(0);
  const tr = Math.floor(tileIndex / size);
  const tc = tileIndex % size;
  const er = Math.floor(emptyIdx / size);
  const ec = emptyIdx % size;
  return Math.abs(tr - er) + Math.abs(tc - ec) === 1;
}

// 6. Rope Untangle Crossing Checker
export interface Point2D {
  x: number;
  y: number;
}

export function segmentsIntersect(a: Point2D, b: Point2D, c: Point2D, d: Point2D): boolean {
  const ccw = (p1: Point2D, p2: Point2D, p3: Point2D) =>
    (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}

export function countRopeCrossings(nodes: Point2D[], edges: Array<[number, number]>): number {
  let crossings = 0;
  for (let i = 0; i < edges.length; i++) {
    const [a1, a2] = edges[i];
    for (let j = i + 1; j < edges.length; j++) {
      const [b1, b2] = edges[j];
      if (a1 === b1 || a1 === b2 || a2 === b1 || a2 === b2) continue;
      if (segmentsIntersect(nodes[a1], nodes[a2], nodes[b1], nodes[b2])) crossings++;
    }
  }
  return crossings;
}

// 7. Pipe Connect Rotation Helpers
export type PipeMask = [boolean, boolean, boolean, boolean]; // [top, right, bottom, left]

export function rotatePipeMask(mask: PipeMask, steps: number): PipeMask {
  const s = ((steps % 4) + 4) % 4;
  let cur: PipeMask = [...mask];
  for (let i = 0; i < s; i++) {
    cur = [cur[3], cur[0], cur[1], cur[2]];
  }
  return cur;
}

// 8. Word Search line check
export function extractWordFromLine(
  grid: string[][],
  start: [number, number],
  end: [number, number]
): { word: string; coords: Array<[number, number]> } | null {
  const dr = end[0] - start[0];
  const dc = end[1] - start[1];
  const steps = Math.max(Math.abs(dr), Math.abs(dc));
  if (steps === 0) return null;
  if (dr !== 0 && dc !== 0 && Math.abs(dr) !== Math.abs(dc)) return null;
  const sr = Math.sign(dr);
  const sc = Math.sign(dc);
  const coords: Array<[number, number]> = [];
  let word = '';
  for (let i = 0; i <= steps; i++) {
    const r = start[0] + sr * i;
    const c = start[1] + sc * i;
    coords.push([r, c]);
    word += grid[r][c];
  }
  return { word, coords };
}
