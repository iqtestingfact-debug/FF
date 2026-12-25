export type ArrowDir = 'UP' | 'DOWN' | 'LEFT' | 'RIGHT';

export type ArrowDifficulty = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export interface ArrowTile {
  id: number;
  row: number;
  col: number;
  dir: ArrowDir;
  colorIndex: number;
}

export interface ArrowBoard {
  level: number;
  rows: number;
  cols: number;
  difficulty: ArrowDifficulty;
  arrows: ArrowTile[];
  initialCount: number;
  coinReward: number;
  xpReward: number;
}

export interface ArrowExitResult {
  canExit: boolean;
  blockerId: number | null;
  blockerRow: number;
  blockerCol: number;
}

export const ARROW_MAX_LIVES = 3;

export const DIR_VECTOR: Record<ArrowDir, { dr: number; dc: number; label: string }> = {
  UP: { dr: -1, dc: 0, label: 'Up' },
  DOWN: { dr: 1, dc: 0, label: 'Down' },
  LEFT: { dr: 0, dc: -1, label: 'Left' },
  RIGHT: { dr: 0, dc: 1, label: 'Right' },
};

const ALL_DIRS: ArrowDir[] = ['UP', 'DOWN', 'LEFT', 'RIGHT'];

/** Deterministic seeded PRNG (Mulberry32) so every level is identical across runs. */
function makeRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export function difficultyForArrowLevel(level: number): ArrowDifficulty {
  if (level <= 5) return 'Easy';
  if (level <= 15) return 'Medium';
  if (level <= 30) return 'Hard';
  return 'Expert';
}

export function boardSizeForArrowLevel(level: number): { rows: number; cols: number } {
  if (level <= 3) return { rows: 5, cols: 5 };
  if (level <= 8) return { rows: 6, cols: 6 };
  if (level <= 18) return { rows: 7, cols: 7 };
  if (level <= 32) return { rows: 8, cols: 8 };
  return { rows: 9, cols: 9 };
}

function targetArrowCount(level: number, rows: number, cols: number): number {
  const totalCells = rows * cols;
  let raw: number;
  if (level <= 5) raw = 7 + level * 2;
  else if (level <= 15) raw = 16 + (level - 5) * 2;
  else if (level <= 30) raw = 30 + (level - 15);
  else raw = 44 + Math.min(20, Math.floor((level - 30) / 2));
  return Math.max(7, Math.min(raw, Math.max(8, Math.floor(totalCells * 0.78))));
}

function rayLengthToBorder(rows: number, cols: number, r: number, c: number, dir: ArrowDir): number {
  if (dir === 'UP') return r;
  if (dir === 'DOWN') return rows - 1 - r;
  if (dir === 'LEFT') return c;
  return cols - 1 - c;
}

function isRayClear(
  occupied: boolean[][],
  rows: number,
  cols: number,
  startR: number,
  startC: number,
  dir: ArrowDir
): boolean {
  const { dr, dc } = DIR_VECTOR[dir];
  let r = startR + dr;
  let c = startC + dc;
  while (r >= 0 && r < rows && c >= 0 && c < cols) {
    if (occupied[r][c]) return false;
    r += dr;
    c += dc;
  }
  return true;
}

/** Exact ray-cast check from an arrow along its facing direction. */
export function checkArrowExit(
  arrows: ArrowTile[],
  rows: number,
  cols: number,
  arrowId: number
): ArrowExitResult {
  const target = arrows.find((a) => a.id === arrowId);
  if (!target) {
    return { canExit: false, blockerId: null, blockerRow: -1, blockerCol: -1 };
  }
  const byPos = new Map<number, ArrowTile>();
  for (const a of arrows) {
    byPos.set(a.row * cols + a.col, a);
  }
  const { dr, dc } = DIR_VECTOR[target.dir];
  let r = target.row + dr;
  let c = target.col + dc;
  while (r >= 0 && r < rows && c >= 0 && c < cols) {
    const hit = byPos.get(r * cols + c);
    if (hit) {
      return { canExit: false, blockerId: hit.id, blockerRow: hit.row, blockerCol: hit.col };
    }
    r += dr;
    c += dc;
  }
  return { canExit: true, blockerId: null, blockerRow: -1, blockerCol: -1 };
}

/** Removes an arrow only when its path to the edge is completely clear. */
export function removeArrowIfClear(
  arrows: ArrowTile[],
  rows: number,
  cols: number,
  arrowId: number
): { result: ArrowExitResult; nextArrows: ArrowTile[] } {
  const result = checkArrowExit(arrows, rows, cols, arrowId);
  if (!result.canExit) return { result, nextArrows: arrows };
  return { result, nextArrows: arrows.filter((a) => a.id !== arrowId) };
}

/** Returns the first arrow whose exit ray is completely clear. */
export function findArrowHint(
  arrows: ArrowTile[],
  rows: number,
  cols: number
): ArrowTile | null {
  return arrows.find((a) => checkArrowExit(arrows, rows, cols, a.id).canExit) ?? null;
}

/** Greedy peel solver proving 100% of arrows can exit without deadlock. */
export function isArrowBoardSolvable(
  arrows: ArrowTile[],
  rows: number,
  cols: number
): boolean {
  const remaining = [...arrows];
  while (remaining.length > 0) {
    const idx = remaining.findIndex((a) => checkArrowExit(remaining, rows, cols, a.id).canExit);
    if (idx === -1) return false;
    remaining.splice(idx, 1);
  }
  return true;
}

/** Counts how many arrows can exit immediately on the current turn. */
export function countReadyArrows(arrows: ArrowTile[], rows: number, cols: number): number {
  let count = 0;
  for (const a of arrows) {
    if (checkArrowExit(arrows, rows, cols, a.id).canExit) count++;
  }
  return count;
}

/**
 * Generates a deterministic Arrow Puzzle level using reverse-removal placement
 * and verifies solvability with the forward greedy peel solver.
 */
export function generateArrowLevel(level: number): ArrowBoard {
  const safeLevel = Math.max(1, Math.floor(level));
  const difficulty = difficultyForArrowLevel(safeLevel);
  const { rows, cols } = boardSizeForArrowLevel(safeLevel);
  const targetCount = targetArrowCount(safeLevel, rows, cols);

  const coinReward =
    difficulty === 'Easy'
      ? 16 + safeLevel
      : difficulty === 'Medium'
        ? 22 + safeLevel
        : difficulty === 'Hard'
          ? 30 + Math.floor(safeLevel / 2)
          : 42 + Math.floor(safeLevel / 2);

  const xpReward =
    difficulty === 'Easy'
      ? 65 + safeLevel * 4
      : difficulty === 'Medium'
        ? 95 + safeLevel * 4
        : difficulty === 'Hard'
          ? 130 + safeLevel * 3
          : 170 + safeLevel * 3;

  let bestBoard: ArrowTile[] | null = null;
  let bestScore = -1;
  const maxFreeRatio =
    difficulty === 'Easy'
      ? 0.58
      : difficulty === 'Medium'
        ? 0.45
        : difficulty === 'Hard'
          ? 0.35
          : 0.28;

  for (let attempt = 0; attempt < 28; attempt++) {
    const rng = makeRng(safeLevel * 7919 + attempt * 104729 + 17);
    const occupied: boolean[][] = Array.from({ length: rows }, () =>
      Array.from({ length: cols }, () => false)
    );
    const placed: ArrowTile[] = [];
    const baseCells: Array<[number, number]> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) baseCells.push([r, c]);
    }
    const allCells = shuffle(baseCells, rng);

    let idSeq = 1;
    let passes = 0;
    while (placed.length < targetCount && passes < 4) {
      const order = passes === 0 ? allCells : shuffle(allCells, rng);
      for (const [r, c] of order) {
        if (placed.length >= targetCount) break;
        if (occupied[r][c]) continue;

        const dirs = shuffle(ALL_DIRS, rng);
        const scored = dirs
          .filter((d) => isRayClear(occupied, rows, cols, r, c, d))
          .map((d) => ({
            dir: d,
            score: rayLengthToBorder(rows, cols, r, c, d) * 2 + Math.floor(rng() * 3),
          }))
          .sort((a, b) => b.score - a.score);

        if (scored.length === 0) continue;
        const chosen = scored[0].dir;
        occupied[r][c] = true;
        const dirOrd = ALL_DIRS.indexOf(chosen);
        placed.push({
          id: idSeq++,
          row: r,
          col: c,
          dir: chosen,
          colorIndex: (placed.length + dirOrd + safeLevel) % 6,
        });
      }
      passes++;
    }

    if (placed.length >= 6 && isArrowBoardSolvable(placed, rows, cols)) {
      const ready = countReadyArrows(placed, rows, cols);
      const blockedCount = placed.length - ready;
      const freeRatio = ready / placed.length;
      const bonus = freeRatio <= maxFreeRatio ? 100 : 0;
      const candidateScore = bonus + blockedCount * 5 + placed.length;
      if (candidateScore > bestScore) {
        bestScore = candidateScore;
        bestBoard = placed;
      }
    }
  }

  if (bestBoard) {
    return {
      level: safeLevel,
      rows,
      cols,
      difficulty,
      arrows: bestBoard,
      initialCount: bestBoard.length,
      coinReward,
      xpReward,
    };
  }

  // Deterministic always-solvable fallback
  const fallback: ArrowTile[] = [];
  let id = 1;
  for (let r = 0; r < rows; r++) {
    fallback.push({ id: id++, row: r, col: 0, dir: 'LEFT', colorIndex: r % 6 });
    fallback.push({ id: id++, row: r, col: cols - 1, dir: 'RIGHT', colorIndex: (r + 2) % 6 });
  }
  return {
    level: safeLevel,
    rows,
    cols,
    difficulty,
    arrows: fallback,
    initialCount: fallback.length,
    coinReward,
    xpReward,
  };
}
