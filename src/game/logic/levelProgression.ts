import type { PipeMask, Point2D } from './miniPuzzles';

export type DifficultyLabel = 'Easy' | 'Medium' | 'Hard' | 'Expert';

export function difficultyBadge(stage: number): DifficultyLabel {
  if (stage <= 2) return 'Easy';
  if (stage <= 5) return 'Medium';
  if (stage <= 9) return 'Hard';
  return 'Expert';
}

/** Deterministic seeded PRNG (Mulberry32). */
export function makeSeededRng(seed: number): () => number {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

export function seededShuffle<T>(items: T[], rng: () => number): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

// ============================================================
// 1. MAZE GENERATOR (7×7 -> 9×9 -> 11×11 -> 13×13, BFS-verified)
// ============================================================
export interface MazeLevel {
  stage: number;
  size: number;
  grid: number[][]; // 0 = open, 1 = wall
  goal: [number, number];
  parSteps: number;
  difficulty: DifficultyLabel;
}

export function bfsMazeDistance(
  grid: number[][],
  start: [number, number],
  goal: [number, number]
): number {
  const size = grid.length;
  const seen = Array.from({ length: size }, () => Array<boolean>(size).fill(false));
  const queue: Array<[number, number, number]> = [[start[0], start[1], 0]];
  seen[start[0]][start[1]] = true;
  const dirs = [
    [-1, 0],
    [1, 0],
    [0, -1],
    [0, 1],
  ];
  while (queue.length > 0) {
    const [r, c, d] = queue.shift()!;
    if (r === goal[0] && c === goal[1]) return d;
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && !seen[nr][nc] && grid[nr][nc] === 0) {
        seen[nr][nc] = true;
        queue.push([nr, nc, d + 1]);
      }
    }
  }
  return -1;
}

export function generateMazeLevel(stage: number): MazeLevel {
  const safeStage = Math.max(1, Math.floor(stage));
  const size = safeStage <= 2 ? 7 : safeStage <= 5 ? 9 : safeStage <= 9 ? 11 : 13;
  const goal: [number, number] = [size - 1, size - 1];
  const rng = makeSeededRng(safeStage * 8191 + 313);

  // Start all walls, carve a guaranteed winding perfect maze via randomized DFS on odd cells
  const grid = Array.from({ length: size }, () => Array<number>(size).fill(1));
  const carve = (r: number, c: number) => {
    grid[r][c] = 0;
    const dirs = seededShuffle(
      [
        [-2, 0],
        [2, 0],
        [0, -2],
        [0, 2],
      ],
      rng
    );
    for (const [dr, dc] of dirs) {
      const nr = r + dr;
      const nc = c + dc;
      if (nr >= 0 && nr < size && nc >= 0 && nc < size && grid[nr][nc] === 1) {
        grid[r + dr / 2][c + dc / 2] = 0;
        carve(nr, nc);
      }
    }
  };
  carve(0, 0);
  grid[0][0] = 0;
  grid[goal[0]][goal[1]] = 0;

  // On easy stages open 2-4 extra shortcuts; on harder stages keep corridors tighter
  const shortcuts = safeStage <= 2 ? 4 : safeStage <= 5 ? 2 : safeStage <= 9 ? 1 : 0;
  let opened = 0;
  for (let tries = 0; tries < 60 && opened < shortcuts; tries++) {
    const r = 1 + Math.floor(rng() * (size - 2));
    const c = 1 + Math.floor(rng() * (size - 2));
    if (grid[r][c] === 1) {
      grid[r][c] = 0;
      opened++;
    }
  }

  let dist = bfsMazeDistance(grid, [0, 0], goal);
  if (dist < 0) {
    // Safety fallback corridor if somehow unreachable
    for (let i = 0; i < size; i++) {
      grid[i][0] = 0;
      grid[size - 1][i] = 0;
    }
    dist = bfsMazeDistance(grid, [0, 0], goal);
  }

  return {
    stage: safeStage,
    size,
    grid,
    goal,
    parSteps: Math.max(dist, size),
    difficulty: difficultyBadge(safeStage),
  };
}

// ============================================================
// 2. UNBLOCK PUZZLE (Diverse guaranteed-solvable 6×6 levels)
// ============================================================
export interface UnblockPieceSpec {
  id: string;
  r: number;
  c: number;
  len: number;
  dir: 'h' | 'v';
  isTarget?: boolean;
}

export interface UnblockLevel {
  stage: number;
  pieces: UnblockPieceSpec[];
  parMoves: number;
  difficulty: DifficultyLabel;
}

const UNBLOCK_PRESETS: Array<{ par: number; pieces: UnblockPieceSpec[] }> = [
  {
    par: 6,
    pieces: [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', isTarget: true },
      { id: 'b1', r: 0, c: 2, len: 3, dir: 'v' },
      { id: 'b2', r: 3, c: 3, len: 2, dir: 'v' },
    ],
  },
  {
    par: 9,
    pieces: [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', isTarget: true },
      { id: 'b1', r: 0, c: 2, len: 3, dir: 'v' },
      { id: 'b2', r: 3, c: 2, len: 2, dir: 'v' },
      { id: 'b3', r: 0, c: 4, len: 3, dir: 'v' },
      { id: 'b4', r: 4, c: 3, len: 2, dir: 'h' },
    ],
  },
  {
    par: 12,
    pieces: [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', isTarget: true },
      { id: 'b1', r: 1, c: 2, len: 2, dir: 'v' },
      { id: 'b2', r: 3, c: 0, len: 2, dir: 'h' },
      { id: 'b3', r: 0, c: 3, len: 3, dir: 'v' },
      { id: 'b4', r: 3, c: 3, len: 3, dir: 'h' },
      { id: 'b5', r: 0, c: 5, len: 3, dir: 'v' },
    ],
  },
  {
    par: 15,
    pieces: [
      { id: 't', r: 2, c: 1, len: 2, dir: 'h', isTarget: true },
      { id: 'b1', r: 0, c: 0, len: 2, dir: 'h' },
      { id: 'b2', r: 1, c: 0, len: 3, dir: 'v' },
      { id: 'b3', r: 0, c: 3, len: 3, dir: 'v' },
      { id: 'b4', r: 3, c: 1, len: 3, dir: 'h' },
      { id: 'b5', r: 1, c: 4, len: 2, dir: 'v' },
      { id: 'b6', r: 3, c: 5, len: 3, dir: 'v' },
    ],
  },
  {
    par: 18,
    pieces: [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', isTarget: true },
      { id: 'b1', r: 0, c: 2, len: 2, dir: 'h' },
      { id: 'b2', r: 1, c: 2, len: 3, dir: 'v' },
      { id: 'b3', r: 0, c: 4, len: 3, dir: 'v' },
      { id: 'b4', r: 3, c: 3, len: 2, dir: 'h' },
      { id: 'b5', r: 4, c: 1, len: 2, dir: 'h' },
      { id: 'b6', r: 1, c: 5, len: 3, dir: 'v' },
      { id: 'b7', r: 5, c: 0, len: 3, dir: 'h' },
    ],
  },
  {
    par: 20,
    pieces: [
      { id: 't', r: 2, c: 0, len: 2, dir: 'h', isTarget: true },
      { id: 'b1', r: 0, c: 2, len: 3, dir: 'v' },
      { id: 'b2', r: 0, c: 3, len: 2, dir: 'h' },
      { id: 'b3', r: 1, c: 3, len: 2, dir: 'v' },
      { id: 'b4', r: 1, c: 4, len: 3, dir: 'v' },
      { id: 'b5', r: 3, c: 0, len: 2, dir: 'h' },
      { id: 'b6', r: 4, c: 2, len: 2, dir: 'v' },
      { id: 'b7', r: 4, c: 4, len: 2, dir: 'h' },
      { id: 'b8', r: 0, c: 5, len: 3, dir: 'v' },
    ],
  },
];

export function generateUnblockLevel(stage: number): UnblockLevel {
  const safeStage = Math.max(1, Math.floor(stage));
  const presetIdx = Math.min(
    UNBLOCK_PRESETS.length - 1,
    safeStage <= UNBLOCK_PRESETS.length
      ? safeStage - 1
      : (safeStage * 5 + 1) % UNBLOCK_PRESETS.length
  );
  const base = UNBLOCK_PRESETS[presetIdx];
  // Deterministically mirror vertically on higher stages so layouts feel fresh
  const flipV = safeStage > UNBLOCK_PRESETS.length && safeStage % 2 === 0;
  const pieces = base.pieces.map((p) => {
    if (!flipV) return { ...p };
    if (p.isTarget) return { ...p }; // keep hero on row 2 aligned to exit arrow
    if (p.dir === 'v') {
      const mirroredR = 6 - (p.r + p.len);
      return { ...p, r: mirroredR };
    }
    const mirroredR = p.r === 2 ? 2 : 5 - p.r;
    return { ...p, r: mirroredR };
  });

  // Avoid collision if vertical mirror overlapped target row 2
  const hero = pieces.find((p) => p.isTarget)!;
  const safePieces = pieces.map((p) => {
    if (p.isTarget) return p;
    if (flipV && p.dir === 'h' && p.r === hero.r && p.c < hero.c + hero.len) {
      return { ...p, r: Math.max(0, p.r - 1) };
    }
    return p;
  });

  return {
    stage: safeStage,
    pieces: safePieces,
    parMoves: base.par + Math.floor((safeStage - 1) / 3),
    difficulty: difficultyBadge(safeStage),
  };
}

// ============================================================
// 3. ROPE UNTANGLE (Planar cycles & wheels, always crossings > 0)
// ============================================================
export interface RopeLevel {
  stage: number;
  nodes: Point2D[];
  edges: Array<[number, number]>;
  difficulty: DifficultyLabel;
}

function segmentsCrossLocal(a: Point2D, b: Point2D, c: Point2D, d: Point2D): boolean {
  const ccw = (p1: Point2D, p2: Point2D, p3: Point2D) =>
    (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x);
  return ccw(a, c, d) !== ccw(b, c, d) && ccw(a, b, c) !== ccw(a, b, d);
}

function countCross(nodes: Point2D[], edges: Array<[number, number]>): number {
  let hits = 0;
  for (let i = 0; i < edges.length; i++) {
    for (let j = i + 1; j < edges.length; j++) {
      const [a, b] = edges[i];
      const [c, d] = edges[j];
      if (a === c || a === d || b === c || b === d) continue;
      if (segmentsCrossLocal(nodes[a], nodes[b], nodes[c], nodes[d])) hits++;
    }
  }
  return hits;
}

export function generateRopeLevel(stage: number): RopeLevel {
  const safeStage = Math.max(1, Math.floor(stage));
  const nodeCount = Math.min(10, 5 + Math.floor((safeStage - 1) / 2));
  const cx = 150;
  const cy = 150;
  const radius = 108;

  // Solved planar positions arranged cleanly on a circle
  const solved: Point2D[] = Array.from({ length: nodeCount }, (_, i) => {
    const angle = (Math.PI * 2 * i) / nodeCount - Math.PI / 2;
    return {
      x: Math.round(cx + Math.cos(angle) * radius),
      y: Math.round(cy + Math.sin(angle) * radius),
    };
  });

  // Planar outer ring + non-crossing fan chords scaling with stage
  const edges: Array<[number, number]> = [];
  for (let i = 0; i < nodeCount; i++) edges.push([i, (i + 1) % nodeCount]);
  const extraChords = Math.min(nodeCount - 3, 1 + Math.floor(safeStage / 2));
  for (let k = 0; k < extraChords; k++) {
    const target = 2 + k;
    if (target < nodeCount - 1) edges.push([0, target]);
  }

  // Permute positions deterministically so the puzzle ALWAYS starts tangled (crossings >= 1)
  const rng = makeSeededRng(safeStage * 977 + 43);
  let best = solved;
  let bestCross = 0;
  const targetMinCross = Math.min(6, 1 + Math.floor(safeStage / 2));
  for (let attempt = 0; attempt < 24; attempt++) {
    const perm = seededShuffle(solved, rng);
    const cr = countCross(perm, edges);
    if (cr > bestCross) {
      bestCross = cr;
      best = perm;
    }
    if (cr >= targetMinCross) break;
  }

  // Guarantee at least 1 crossing
  if (bestCross === 0) {
    const forced = [...solved];
    [forced[1], forced[2]] = [forced[2], forced[1]];
    best = forced;
  }

  return {
    stage: safeStage,
    nodes: best.map((p) => ({ ...p })),
    edges,
    difficulty: difficultyBadge(safeStage),
  };
}

// ============================================================
// 4. PIPE CONNECT (Growing grid + varied masks + seeded scrambles)
// ============================================================
export interface PipeLevel {
  stage: number;
  cols: number;
  rows: number;
  baseMasks: PipeMask[];
  initialRotations: number[];
  parMoves: number;
  difficulty: DifficultyLabel;
}

export function generatePipeLevel(stage: number): PipeLevel {
  const safeStage = Math.max(1, Math.floor(stage));
  const cols = safeStage <= 4 ? 4 : 5;
  const rows = safeStage <= 2 ? 3 : 4;
  const total = cols * rows;
  const rng = makeSeededRng(safeStage * 4099 + 127);

  // Build varied valid masks (avoid symmetric cross-only tiles so rotations always matter)
  const templates: PipeMask[] = [
    [true, false, true, false], // straight vertical
    [false, true, false, true], // straight horizontal
    [true, true, false, false], // corner NE
    [false, true, true, false], // corner SE
    [false, false, true, true], // corner SW
    [true, false, false, true], // corner NW
    [true, true, true, false], // T-junction E
    [true, true, false, true], // T-junction N
  ];

  const baseMasks: PipeMask[] = Array.from({ length: total }, () => {
    const pick = templates[Math.floor(rng() * templates.length)];
    return [...pick] as PipeMask;
  });

  // Ensure every tile starts misaligned by at least 1 turn on harder levels
  const activeCount = Math.min(total, 5 + safeStage * 2);
  const scrambledIndices = new Set(
    seededShuffle(
      Array.from({ length: total }, (_, i) => i),
      rng
    ).slice(0, activeCount)
  );
  const initialRotations = Array.from({ length: total }, (_, i) => {
    if (!scrambledIndices.has(i)) return 0;
    const isStraight =
      baseMasks[i][0] === baseMasks[i][2] && baseMasks[i][1] === baseMasks[i][3];
    if (isStraight) return 1; // 90 deg turn
    return 1 + Math.floor(rng() * 3); // 1, 2, or 3 turns
  });

  return {
    stage: safeStage,
    cols,
    rows,
    baseMasks,
    initialRotations,
    parMoves: Math.max(6, activeCount * 2),
    difficulty: difficultyBadge(safeStage),
  };
}

// ============================================================
// 5. WORD SEARCH (8 themed packs, growing grid, diagonals at Lv 3+)
// ============================================================
export interface WordSearchLevel {
  stage: number;
  size: number;
  themeName: string;
  grid: string[][];
  words: string[];
  difficulty: DifficultyLabel;
}

const WORD_PACKS: Array<{ theme: string; words: string[] }> = [
  { theme: 'Royal Gems', words: ['CROWN', 'GOLD', 'STAR', 'GEMS', 'RUBY'] },
  { theme: 'Zyntra Arcade', words: ['ZYNTRA', 'LEVEL', 'SCORE', 'COMBO', 'PLAY'] },
  { theme: 'Cosmic Sky', words: ['MOON', 'ORBIT', 'COMET', 'SOLAR', 'NOVA', 'ASTRAL'] },
  { theme: 'Nature Path', words: ['RIVER', 'FOREST', 'CLOUD', 'STONE', 'BLOOM', 'LEAF'] },
  { theme: 'Ocean Depths', words: ['CORAL', 'WHALE', 'SHARK', 'PEARL', 'TIDE', 'WAVE'] },
  { theme: 'Mind Forge', words: ['LOGIC', 'BRAIN', 'SOLVE', 'FOCUS', 'THINK', 'SMART'] },
  { theme: 'Ancient Myth', words: ['LOTUS', 'DRAGO', 'RELIC', 'RUNES', 'TORCH', 'TEMPLE'] },
  { theme: 'Neon Pulse', words: ['LASER', 'SPARK', 'PRISM', 'TURBO', 'PULSE', 'CYBER'] },
];

export function generateWordSearchLevel(stage: number): WordSearchLevel {
  const safeStage = Math.max(1, Math.floor(stage));
  const pack = WORD_PACKS[(safeStage - 1) % WORD_PACKS.length];
  const size = safeStage <= 2 ? 7 : safeStage <= 5 ? 8 : 9;
  const maxWords = Math.min(pack.words.length, safeStage <= 2 ? 4 : safeStage <= 4 ? 5 : 6);
  const targetWords = pack.words.slice(0, maxWords);
  const rng = makeSeededRng(safeStage * 6151 + 89);

  const grid = Array.from({ length: size }, () => Array<string>(size).fill(''));
  const allowDiag = safeStage >= 3;
  const allowReverse = safeStage >= 5;
  const dirs: Array<[number, number]> = [
    [0, 1],
    [1, 0],
    ...(allowDiag ? ([[1, 1], [1, -1]] as Array<[number, number]>) : []),
    ...(allowReverse ? ([[0, -1], [-1, 0]] as Array<[number, number]>) : []),
  ];

  const placed: string[] = [];
  for (const word of targetWords) {
    let ok = false;
    for (let tries = 0; tries < 80; tries++) {
      const [dr, dc] = dirs[Math.floor(rng() * dirs.length)];
      const r0 = Math.floor(rng() * size);
      const c0 = Math.floor(rng() * size);
      const endR = r0 + dr * (word.length - 1);
      const endC = c0 + dc * (word.length - 1);
      if (endR < 0 || endR >= size || endC < 0 || endC >= size) continue;
      let fits = true;
      for (let i = 0; i < word.length; i++) {
        const ch = grid[r0 + dr * i][c0 + dc * i];
        if (ch !== '' && ch !== word[i]) {
          fits = false;
          break;
        }
      }
      if (!fits) continue;
      for (let i = 0; i < word.length; i++) {
        grid[r0 + dr * i][c0 + dc * i] = word[i];
      }
      placed.push(word);
      ok = true;
      break;
    }
    if (!ok) {
      // Deterministic horizontal row fallback so word is guaranteed present
      const row = placed.length % size;
      const rowIsEmpty = grid[row].every((ch) => ch === '');
      if (rowIsEmpty) {
        for (let i = 0; i < word.length && i < size; i++) grid[row][i] = word[i];
        placed.push(word);
      }
    }
  }

  const alphabet = 'ABCDEFGHJKLMNOPRSTUVWXYZ';
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      if (grid[r][c] === '') {
        grid[r][c] = alphabet[Math.floor(rng() * alphabet.length)];
      }
    }
  }

  return {
    stage: safeStage,
    size,
    themeName: pack.theme,
    grid,
    words: placed,
    difficulty: difficultyBadge(safeStage),
  };
}

// ============================================================
// 6. CONNECT DOTS (5×5 4 pairs -> 6×6 5 pairs -> 7×7 6 pairs)
// ============================================================
export interface DotEndpointSpec {
  color: string;
  pair: [[number, number], [number, number]];
}

export interface ConnectDotsLevel {
  stage: number;
  size: number;
  endpoints: DotEndpointSpec[];
  difficulty: DifficultyLabel;
}

const DOT_COLORS = ['#ef4444', '#38bdf8', '#10b981', '#f59e0b', '#a855f7', '#ec4899'];

export function generateConnectDotsLevel(stage: number): ConnectDotsLevel {
  const safeStage = Math.max(1, Math.floor(stage));
  const size = safeStage <= 2 ? 5 : safeStage <= 5 ? 6 : 7;
  const pairCount = safeStage <= 2 ? 4 : safeStage <= 5 ? 5 : 6;
  const rng = makeSeededRng(safeStage * 3571 + 59);

  const cells: Array<[number, number]> = [];
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) cells.push([r, c]);
  }
  const picked = seededShuffle(cells, rng);
  const endpoints: DotEndpointSpec[] = [];
  let cursor = 0;
  for (let i = 0; i < pairCount; i++) {
    const a = picked[cursor++];
    const b = picked[cursor++];
    endpoints.push({
      color: DOT_COLORS[i % DOT_COLORS.length],
      pair: [a, b],
    });
  }

  return {
    stage: safeStage,
    size,
    endpoints,
    difficulty: difficultyBadge(safeStage),
  };
}

// ============================================================
// 7. MAHJONG (Growing pair count + seeded deal)
// ============================================================
const ALL_MAHJONG_GLYPHS = ['🀇', '🀈', '🀉', '🀐', '🀑', '🀒', '🀙', '🀚', '🀛', '🀀', '🀁', '🀂'];

export function generateMahjongLevel(stage: number): {
  stage: number;
  cols: number;
  tiles: Array<{ id: number; glyph: string; removed: boolean }>;
  difficulty: DifficultyLabel;
} {
  const safeStage = Math.max(1, Math.floor(stage));
  const pairCount = safeStage <= 2 ? 6 : safeStage <= 4 ? 8 : safeStage <= 7 ? 10 : 12;
  const rng = makeSeededRng(safeStage * 5003 + 11);
  const chosenGlyphs = seededShuffle(ALL_MAHJONG_GLYPHS, rng).slice(0, pairCount);
  const deck = seededShuffle([...chosenGlyphs, ...chosenGlyphs], rng);
  return {
    stage: safeStage,
    cols: 4,
    tiles: deck.map((glyph, id) => ({ id, glyph, removed: false })),
    difficulty: difficultyBadge(safeStage),
  };
}

// ============================================================
// 8. SUDOKU (Unique valid grid per stage via band/digit perm)
// ============================================================
const BASE_SUDOKU: number[][] = [
  [5, 3, 4, 6, 7, 8, 9, 1, 2],
  [6, 7, 2, 1, 9, 5, 3, 4, 8],
  [1, 9, 8, 3, 4, 2, 5, 6, 7],
  [8, 5, 9, 7, 6, 1, 4, 2, 3],
  [4, 2, 6, 8, 5, 3, 7, 9, 1],
  [7, 1, 3, 9, 2, 4, 8, 5, 6],
  [9, 6, 1, 5, 3, 7, 2, 8, 4],
  [2, 8, 7, 4, 1, 9, 6, 3, 5],
  [3, 4, 5, 2, 8, 6, 1, 7, 9],
];

export interface SudokuLevel {
  stage: number;
  solution: number[][];
  puzzle: number[][];
  blanks: number;
  difficulty: DifficultyLabel;
}

export function generateSudokuLevel(stage: number): SudokuLevel {
  const safeStage = Math.max(1, Math.floor(stage));
  const rng = makeSeededRng(safeStage * 12289 + 73);

  // Permute digits 1..9
  const digitOrder = seededShuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rng);
  const digitMap = (n: number) => digitOrder[n - 1];

  // Permute rows inside each band & bands themselves
  const bandOrderR = seededShuffle([0, 1, 2], rng);
  const rowOrder: number[] = [];
  for (const b of bandOrderR) {
    for (const offset of seededShuffle([0, 1, 2], rng)) rowOrder.push(b * 3 + offset);
  }

  // Permute cols inside each stack & stacks themselves
  const bandOrderC = seededShuffle([0, 1, 2], rng);
  const colOrder: number[] = [];
  for (const b of bandOrderC) {
    for (const offset of seededShuffle([0, 1, 2], rng)) colOrder.push(b * 3 + offset);
  }

  let solution = rowOrder.map((r) => colOrder.map((c) => digitMap(BASE_SUDOKU[r][c])));
  if (safeStage % 2 === 0) {
    // Transpose for even stages
    solution = solution[0].map((_, c) => solution.map((row) => row[c]));
  }

  const blanks = Math.min(50, 14 + safeStage * 4);
  const coords = seededShuffle(
    Array.from({ length: 81 }, (_, i) => i),
    rng
  );
  const blankSet = new Set(coords.slice(0, blanks));
  const puzzle = solution.map((row, r) =>
    row.map((val, c) => (blankSet.has(r * 9 + c) ? 0 : val))
  );

  return {
    stage: safeStage,
    solution,
    puzzle,
    blanks,
    difficulty: difficultyBadge(safeStage),
  };
}

// ============================================================
// 9. 2048 & CLASSIC BOARD LEVEL CONFIGS
// ============================================================
export function getGame2048Target(stage: number): number {
  if (stage <= 1) return 256;
  if (stage === 2) return 512;
  if (stage === 3) return 1024;
  if (stage === 4) return 2048;
  return 4096;
}

export function getNumberPuzzleConfig(stage: number): {
  stage: number;
  size: 3 | 4;
  shuffleSteps: number;
  difficulty: DifficultyLabel;
} {
  const safeStage = Math.max(1, Math.floor(stage));
  const size: 3 | 4 = safeStage <= 2 ? 3 : 4;
  const shuffleSteps = size === 3 ? 18 + safeStage * 10 : 35 + safeStage * 12;
  return { stage: safeStage, size, shuffleSteps, difficulty: difficultyBadge(safeStage) };
}

export function getMatch3Config(stage: number): {
  stage: number;
  target: number;
  moves: number;
  colors: number;
  difficulty: DifficultyLabel;
} {
  const safeStage = Math.max(1, Math.floor(stage));
  return {
    stage: safeStage,
    target: 280 + safeStage * 95,
    moves: Math.min(26, 16 + Math.floor(safeStage / 2)),
    colors: safeStage <= 2 ? 4 : safeStage <= 5 ? 5 : 6,
    difficulty: difficultyBadge(safeStage),
  };
}

export function getMemoryConfig(stage: number): {
  stage: number;
  pairs: number;
  cols: number;
  difficulty: DifficultyLabel;
} {
  const safeStage = Math.max(1, Math.floor(stage));
  if (safeStage <= 2) return { stage: safeStage, pairs: 6, cols: 4, difficulty: 'Easy' };
  if (safeStage <= 5) return { stage: safeStage, pairs: 8, cols: 4, difficulty: 'Medium' };
  if (safeStage <= 8) return { stage: safeStage, pairs: 10, cols: 4, difficulty: 'Hard' };
  return { stage: safeStage, pairs: 12, cols: 4, difficulty: 'Expert' };
}

export function getJigsawConfig(stage: number): {
  stage: number;
  size: 3 | 4;
  difficulty: DifficultyLabel;
} {
  const safeStage = Math.max(1, Math.floor(stage));
  return {
    stage: safeStage,
    size: safeStage <= 2 ? 3 : 4,
    difficulty: difficultyBadge(safeStage),
  };
}
