export const BOARD_SIZE = 10;

export interface BlockPiece {
  id: string;
  shape: number[][];
  colorIndex: number;
}

export interface BlockSnapshot {
  grid: number[][];
  score: number;
  combo: number;
  linesCleared: number;
  tray: Array<BlockPiece | null>;
}

export interface PlacementResult {
  valid: boolean;
  nextGrid: number[][];
  clearedRows: number[];
  clearedCols: number[];
  cellsPlaced: number;
  pointsGained: number;
  nextCombo: number;
  clearedCells: Array<[number, number]>;
}

export interface HintMove {
  trayIndex: number;
  row: number;
  col: number;
  linesPotential: number;
  scoreEstimate: number;
}

export const PIECE_TEMPLATES: number[][][] = [
  // Single & lines
  [[1]],
  [[1, 1]],
  [[1], [1]],
  [[1, 1, 1]],
  [[1], [1], [1]],
  [[1, 1, 1, 1]],
  [[1], [1], [1], [1]],
  [[1, 1, 1, 1, 1]],
  [[1], [1], [1], [1], [1]],
  // Squares
  [[1, 1], [1, 1]],
  [[1, 1, 1], [1, 1, 1], [1, 1, 1]],
  // Small corners
  [[1, 0], [1, 1]],
  [[0, 1], [1, 1]],
  [[1, 1], [1, 0]],
  [[1, 1], [0, 1]],
  // Large L shapes
  [[1, 0, 0], [1, 0, 0], [1, 1, 1]],
  [[0, 0, 1], [0, 0, 1], [1, 1, 1]],
  [[1, 1, 1], [1, 0, 0], [1, 0, 0]],
  [[1, 1, 1], [0, 0, 1], [0, 0, 1]],
  // T & Z shapes
  [[1, 1, 1], [0, 1, 0]],
  [[0, 1, 0], [1, 1, 1]],
  [[1, 1, 0], [0, 1, 1]],
  [[0, 1, 1], [1, 1, 0]],
  // 2x3 rect
  [[1, 1, 1], [1, 1, 1]],
  [[1, 1], [1, 1], [1, 1]],
];

export function createEmptyGrid(): number[][] {
  return Array.from({ length: BOARD_SIZE }, () => Array<number>(BOARD_SIZE).fill(0));
}

export function cloneGrid(grid: number[][]): number[][] {
  return grid.map((row) => [...row]);
}

export function canPlacePiece(grid: number[][], shape: number[][], startRow: number, startCol: number): boolean {
  if (startRow < 0 || startCol < 0) return false;
  for (let r = 0; r < shape.length; r++) {
    for (let c = 0; c < shape[r].length; c++) {
      if (shape[r][c] === 0) continue;
      const gr = startRow + r;
      const gc = startCol + c;
      if (gr < 0 || gr >= BOARD_SIZE || gc < 0 || gc >= BOARD_SIZE) return false;
      if (grid[gr][gc] !== 0) return false;
    }
  }
  return true;
}

export function placePiece(
  grid: number[][],
  piece: BlockPiece,
  startRow: number,
  startCol: number,
  currentCombo: number
): PlacementResult {
  if (!canPlacePiece(grid, piece.shape, startRow, startCol)) {
    return {
      valid: false,
      nextGrid: grid,
      clearedRows: [],
      clearedCols: [],
      cellsPlaced: 0,
      pointsGained: 0,
      nextCombo: currentCombo,
      clearedCells: [],
    };
  }

  const nextGrid = cloneGrid(grid);
  let cellsPlaced = 0;

  for (let r = 0; r < piece.shape.length; r++) {
    for (let c = 0; c < piece.shape[r].length; c++) {
      if (piece.shape[r][c] !== 0) {
        nextGrid[startRow + r][startCol + c] = piece.colorIndex;
        cellsPlaced++;
      }
    }
  }

  const clearedRows: number[] = [];
  const clearedCols: number[] = [];

  for (let r = 0; r < BOARD_SIZE; r++) {
    if (nextGrid[r].every((cell) => cell !== 0)) {
      clearedRows.push(r);
    }
  }

  for (let c = 0; c < BOARD_SIZE; c++) {
    let full = true;
    for (let r = 0; r < BOARD_SIZE; r++) {
      if (nextGrid[r][c] === 0) {
        full = false;
        break;
      }
    }
    if (full) clearedCols.push(c);
  }

  const clearedSet = new Set<string>();
  const clearedCells: Array<[number, number]> = [];
  for (const r of clearedRows) {
    for (let c = 0; c < BOARD_SIZE; c++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        clearedCells.push([r, c]);
      }
    }
  }
  for (const c of clearedCols) {
    for (let r = 0; r < BOARD_SIZE; r++) {
      const key = `${r},${c}`;
      if (!clearedSet.has(key)) {
        clearedSet.add(key);
        clearedCells.push([r, c]);
      }
    }
  }

  for (const [r, c] of clearedCells) {
    nextGrid[r][c] = 0;
  }

  const linesTotal = clearedRows.length + clearedCols.length;
  const nextCombo = linesTotal > 0 ? currentCombo + 1 : 0;
  const lineBonus = linesTotal === 0 ? 0 : linesTotal * 100 + (linesTotal - 1) * 60;
  const comboMultiplier = linesTotal > 0 ? 1 + (nextCombo - 1) * 0.5 : 1;
  const allClearBonus =
    linesTotal > 0 && nextGrid.every((row) => row.every((cell) => cell === 0)) ? 300 : 0;

  const pointsGained = Math.round(cellsPlaced * 10 + lineBonus * comboMultiplier + allClearBonus);

  return {
    valid: true,
    nextGrid,
    clearedRows,
    clearedCols,
    cellsPlaced,
    pointsGained,
    nextCombo,
    clearedCells,
  };
}

export function canPlaceAnyPiece(grid: number[][], tray: Array<BlockPiece | null>): boolean {
  for (const piece of tray) {
    if (!piece) continue;
    for (let r = 0; r <= BOARD_SIZE - piece.shape.length; r++) {
      for (let c = 0; c <= BOARD_SIZE - piece.shape[0].length; c++) {
        if (canPlacePiece(grid, piece.shape, r, c)) {
          return true;
        }
      }
    }
  }
  return false;
}

export function findBestHint(grid: number[][], tray: Array<BlockPiece | null>): HintMove | null {
  let best: HintMove | null = null;

  for (let i = 0; i < tray.length; i++) {
    const piece = tray[i];
    if (!piece) continue;
    for (let r = 0; r <= BOARD_SIZE - piece.shape.length; r++) {
      for (let c = 0; c <= BOARD_SIZE - piece.shape[0].length; c++) {
        if (!canPlacePiece(grid, piece.shape, r, c)) continue;
        const sim = placePiece(grid, piece, r, c, 0);
        const linesPotential = sim.clearedRows.length + sim.clearedCols.length;
        // Favor line clears, then clustering near edges & existing blocks
        let adjacency = 0;
        for (let pr = 0; pr < piece.shape.length; pr++) {
          for (let pc = 0; pc < piece.shape[pr].length; pc++) {
            if (!piece.shape[pr][pc]) continue;
            const gr = r + pr;
            const gc = c + pc;
            if (gr === 0 || gr === BOARD_SIZE - 1) adjacency += 1;
            if (gc === 0 || gc === BOARD_SIZE - 1) adjacency += 1;
            if (gr > 0 && grid[gr - 1][gc] !== 0) adjacency += 2;
            if (gr < BOARD_SIZE - 1 && grid[gr + 1][gc] !== 0) adjacency += 2;
            if (gc > 0 && grid[gr][gc - 1] !== 0) adjacency += 2;
            if (gc < BOARD_SIZE - 1 && grid[gr][gc + 1] !== 0) adjacency += 2;
          }
        }
        const scoreEstimate = linesPotential * 1000 + sim.pointsGained + adjacency * 5;
        if (!best || scoreEstimate > best.scoreEstimate) {
          best = { trayIndex: i, row: r, col: c, linesPotential, scoreEstimate };
        }
      }
    }
  }

  return best;
}

export function clearCenterArea(grid: number[][], radius = 1): { nextGrid: number[][]; cleared: number } {
  const nextGrid = cloneGrid(grid);
  const start = Math.max(0, Math.floor(BOARD_SIZE / 2) - radius);
  const end = Math.min(BOARD_SIZE - 1, Math.floor(BOARD_SIZE / 2) + radius);
  let cleared = 0;
  for (let r = start; r <= end; r++) {
    for (let c = start; c <= end; c++) {
      if (nextGrid[r][c] !== 0) {
        nextGrid[r][c] = 0;
        cleared++;
      }
    }
  }
  return { nextGrid, cleared };
}

export function clearMostCrowdedLines(grid: number[][], count = 2): { nextGrid: number[][]; cleared: number } {
  const nextGrid = cloneGrid(grid);
  const scores: Array<{ type: 'row' | 'col'; index: number; filled: number }> = [];
  for (let r = 0; r < BOARD_SIZE; r++) {
    const filled = nextGrid[r].filter((v) => v !== 0).length;
    if (filled > 0) scores.push({ type: 'row', index: r, filled });
  }
  for (let c = 0; c < BOARD_SIZE; c++) {
    let filled = 0;
    for (let r = 0; r < BOARD_SIZE; r++) if (nextGrid[r][c] !== 0) filled++;
    if (filled > 0) scores.push({ type: 'col', index: c, filled });
  }
  scores.sort((a, b) => b.filled - a.filled);
  let cleared = 0;
  for (const item of scores.slice(0, count)) {
    if (item.type === 'row') {
      for (let c = 0; c < BOARD_SIZE; c++) {
        if (nextGrid[item.index][c] !== 0) {
          nextGrid[item.index][c] = 0;
          cleared++;
        }
      }
    } else {
      for (let r = 0; r < BOARD_SIZE; r++) {
        if (nextGrid[r][item.index] !== 0) {
          nextGrid[r][item.index] = 0;
          cleared++;
        }
      }
    }
  }
  return { nextGrid, cleared };
}

export function computeStars(score: number, thresholds: [number, number, number]): number {
  if (score >= thresholds[2]) return 3;
  if (score >= thresholds[1]) return 2;
  if (score >= thresholds[0]) return 1;
  return 0;
}

export function generateTray(seedRandom: () => number = Math.random, paletteLength = 6): BlockPiece[] {
  const batch: BlockPiece[] = [];
  for (let i = 0; i < 3; i++) {
    const idx = Math.floor(seedRandom() * PIECE_TEMPLATES.length);
    const colorIndex = 1 + Math.floor(seedRandom() * Math.max(1, paletteLength));
    batch.push({
      id: `piece-${Date.now()}-${i}-${Math.floor(seedRandom() * 99999)}`,
      shape: PIECE_TEMPLATES[idx].map((row) => [...row]),
      colorIndex,
    });
  }
  return batch;
}

export function buildPrefilledGrid(coords: Array<[number, number, number]>): number[][] {
  const grid = createEmptyGrid();
  for (const [r, c, color] of coords) {
    if (r >= 0 && r < BOARD_SIZE && c >= 0 && c < BOARD_SIZE) {
      grid[r][c] = color;
    }
  }
  return grid;
}
