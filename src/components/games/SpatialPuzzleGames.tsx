import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronLeft, Palette, RotateCcw } from 'lucide-react';
import { countRopeCrossings, PipeMask, Point2D, rotatePipeMask } from '../../game/logic/miniPuzzles';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ExitDialog } from '../Dialogs';
import { VictoryModal } from '../OutcomeModal';

interface CommonProps {
  onExitHome: () => void;
  onOpenThemeShop: () => void;
}

// 1. MAZE
const MAZE_GRID = [
  [0, 0, 1, 0, 0, 0, 0],
  [1, 0, 1, 0, 1, 1, 0],
  [0, 0, 0, 0, 1, 0, 0],
  [0, 1, 1, 0, 1, 0, 1],
  [0, 1, 0, 0, 0, 0, 0],
  [0, 1, 0, 1, 1, 1, 0],
  [0, 0, 0, 1, 0, 0, 0],
];

export const MazeGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('maze');
  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [steps, setSteps] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (paused || won) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [paused, won]);

  const move = (dr: number, dc: number) => {
    if (won || paused) return;
    const nr = pos[0] + dr;
    const nc = pos[1] + dc;
    if (nr < 0 || nr >= 7 || nc < 0 || nc >= 7 || MAZE_GRID[nr][nc] === 1) {
      sfx.invalid();
      return;
    }
    setPos([nr, nc]);
    setSteps((s) => s + 1);
    sfx.click(theme.soundProfile);
    if (nr === 6 && nc === 6) {
      const score = Math.max(200, 800 - steps * 10 - seconds * 3);
      recordGameFinish({
        gameId: 'maze',
        stage: 1,
        score,
        stars: steps <= 18 ? 3 : 2,
        outcome: 'victory',
        coinsEarned: 70,
        xpEarned: 85,
        durationSec: seconds,
      });
      sfx.victory();
      setWon(true);
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') move(-1, 0);
      if (e.key === 'ArrowDown' || e.key === 's') move(1, 0);
      if (e.key === 'ArrowLeft' || e.key === 'a') move(0, -1);
      if (e.key === 'ArrowRight' || e.key === 'd') move(0, 1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Maze" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Maze</p>
          <p className="font-mono text-xs text-emerald-200 tabular-nums">Steps {steps} · {seconds}s</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Maze Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-emerald-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-5">
        <div className="w-full max-w-[322px] aspect-square rounded-2xl p-2 grid grid-cols-7 grid-rows-7 gap-1 border-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
          {MAZE_GRID.map((row, r) =>
            row.map((cell, c) => {
              const isPlayer = pos[0] === r && pos[1] === c;
              const isGoal = r === 6 && c === 6;
              return (
                <div
                  key={`${r}-${c}`}
                  className={`rounded-md flex items-center justify-center text-lg font-bold ${
                    cell === 1 ? 'bg-slate-900/90 border border-white/10' : ''
                  }`}
                  style={{ background: cell === 1 ? undefined : theme.cellEmptyBg }}
                >
                  {isPlayer ? (
                    <span className="w-6 h-6 rounded-full bg-cyan-400 border-2 border-white shadow-[0_0_12px_#22d3ee]" />
                  ) : isGoal ? (
                    <span className="text-amber-300">★</span>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 w-[198px]">
          <div />
          <button type="button" onClick={() => move(-1, 0)} aria-label="Move up" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white"><ArrowUp className="w-5 h-5" /></button>
          <button type="button" onClick={() => { setPos([0, 0]); setSteps(0); setSeconds(0); setWon(false); }} aria-label="Reset Maze" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-emerald-300"><RotateCcw className="w-4 h-4" /></button>
          <button type="button" onClick={() => move(0, -1)} aria-label="Move left" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white"><ArrowLeft className="w-5 h-5" /></button>
          <button type="button" onClick={() => move(1, 0)} aria-label="Move down" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white"><ArrowDown className="w-5 h-5" /></button>
          <button type="button" onClick={() => move(0, 1)} aria-label="Move right" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white"><ArrowRight className="w-5 h-5" /></button>
        </div>
      </main>
      <AdBanner placement="Maze Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title="Exit Reached!"
          score={Math.max(200, 800 - steps * 10 - seconds * 3)}
          bestScore={Math.max(state.bestScores.maze ?? 0, 200)}
          stars={steps <= 18 ? 3 : 2}
          coinsEarned={70}
          xpEarned={85}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(85)}
          onNextStage={() => { setPos([0, 0]); setSteps(0); setSeconds(0); setWon(false); }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 2. UNBLOCK PUZZLE
interface UnblockPiece {
  id: string;
  r: number;
  c: number;
  len: number;
  dir: 'h' | 'v';
  isTarget?: boolean;
}

const INITIAL_UNBLOCK: UnblockPiece[] = [
  { id: 't', r: 2, c: 0, len: 2, dir: 'h', isTarget: true },
  { id: 'b1', r: 0, c: 2, len: 3, dir: 'v' },
  { id: 'b2', r: 3, c: 2, len: 2, dir: 'v' },
  { id: 'b3', r: 0, c: 4, len: 3, dir: 'v' },
  { id: 'b4', r: 4, c: 3, len: 2, dir: 'h' },
];

export const UnblockGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('unblock');
  const [pieces, setPieces] = useState<UnblockPiece[]>(() => INITIAL_UNBLOCK.map((p) => ({ ...p })));
  const [moves, setMoves] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  const occupancy = (list: UnblockPiece[], ignoreId: string) => {
    const set = new Set<string>();
    for (const p of list) {
      if (p.id === ignoreId) continue;
      for (let i = 0; i < p.len; i++) {
        set.add(p.dir === 'h' ? `${p.r},${p.c + i}` : `${p.r + i},${p.c}`);
      }
    }
    return set;
  };

  const nudge = (id: string, delta: -1 | 1) => {
    if (won) return;
    const target = pieces.find((p) => p.id === id);
    if (!target) return;
    const occ = occupancy(pieces, id);
    const nr = target.dir === 'v' ? target.r + delta : target.r;
    const nc = target.dir === 'h' ? target.c + delta : target.c;
    if (nr < 0 || nc < 0 || (target.dir === 'h' && nc + target.len > 6) || (target.dir === 'v' && nr + target.len > 6)) {
      sfx.invalid();
      return;
    }
    for (let i = 0; i < target.len; i++) {
      const key = target.dir === 'h' ? `${nr},${nc + i}` : `${nr + i},${nc}`;
      if (occ.has(key)) {
        sfx.invalid();
        return;
      }
    }
    const next = pieces.map((p) => (p.id === id ? { ...p, r: nr, c: nc } : p));
    setPieces(next);
    setMoves((m) => m + 1);
    sfx.place(theme.soundProfile);

    const hero = next.find((p) => p.isTarget)!;
    if (hero.c + hero.len === 6) {
      const score = Math.max(200, 850 - moves * 18);
      recordGameFinish({
        gameId: 'unblock',
        stage: 1,
        score,
        stars: moves <= 10 ? 3 : 2,
        outcome: 'victory',
        coinsEarned: 80,
        xpEarned: 90,
        durationSec: 30,
      });
      sfx.victory();
      setWon(true);
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Unblock" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Unblock Puzzle</p>
          <p className="font-mono text-xs text-orange-200 tabular-nums">Moves: {moves}</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Unblock Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-orange-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-xs text-orange-100/80">Slide blocks to move the golden core to the right exit.</p>
        <div className="relative w-full max-w-[324px] aspect-square rounded-2xl border-2 p-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
          <div className="w-full h-full grid grid-cols-6 grid-rows-6 gap-1">
            {Array.from({ length: 36 }).map((_, i) => (
              <div key={i} className="rounded-md" style={{ background: theme.cellEmptyBg }} />
            ))}
          </div>
          {pieces.map((p) => (
            <div
              key={p.id}
              className="absolute p-0.5 flex items-center justify-between gap-0.5"
              style={{
                left: `calc(${(p.c / 6) * 100}% + 6px)`,
                top: `calc(${(p.r / 6) * 100}% + 6px)`,
                width: `calc(${((p.dir === 'h' ? p.len : 1) / 6) * 100}% - 12px)`,
                height: `calc(${((p.dir === 'v' ? p.len : 1) / 6) * 100}% - 12px)`,
              }}
            >
              <div
                className={`w-full h-full rounded-xl zyntra-block-bevel flex ${
                  p.dir === 'h' ? 'flex-row' : 'flex-col'
                } items-center justify-between px-1 py-1`}
                style={{ background: p.isTarget ? '#f59e0b' : theme.palette[2] }}
              >
                <button
                  type="button"
                  onClick={() => nudge(p.id, -1)}
                  aria-label={`Slide ${p.id} back`}
                  className="w-6 h-6 rounded-md bg-black/30 text-white text-xs font-bold flex items-center justify-center"
                >
                  {p.dir === 'h' ? '‹' : 'ˆ'}
                </button>
                <button
                  type="button"
                  onClick={() => nudge(p.id, 1)}
                  aria-label={`Slide ${p.id} forward`}
                  className="w-6 h-6 rounded-md bg-black/30 text-white text-xs font-bold flex items-center justify-center"
                >
                  {p.dir === 'h' ? '›' : 'ˇ'}
                </button>
              </div>
            </div>
          ))}
          <div className="absolute -right-2 top-[38%] w-2 h-12 rounded-r bg-amber-400" aria-hidden="true" />
        </div>
        <button
          type="button"
          onClick={() => {
            setPieces(INITIAL_UNBLOCK.map((p) => ({ ...p })));
            setMoves(0);
            setWon(false);
          }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Restart
        </button>
      </main>
      <AdBanner placement="Unblock Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title="Core Freed!"
          score={Math.max(200, 850 - moves * 18)}
          bestScore={Math.max(state.bestScores.unblock ?? 0, 200)}
          stars={moves <= 10 ? 3 : 2}
          coinsEarned={80}
          xpEarned={90}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(90)}
          onNextStage={() => { setPieces(INITIAL_UNBLOCK.map((p) => ({ ...p }))); setMoves(0); setWon(false); }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 3. ROPE PUZZLE (Swap vertices to eliminate crossings)
const ROPE_NODES_START: Point2D[] = [
  { x: 60, y: 60 },
  { x: 240, y: 240 },
  { x: 240, y: 60 },
  { x: 60, y: 240 },
  { x: 150, y: 40 },
  { x: 150, y: 260 },
];
const ROPE_EDGES: Array<[number, number]> = [
  [0, 1],
  [2, 3],
  [0, 4],
  [4, 2],
  [3, 5],
  [5, 1],
];

export const RopeGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('rope');
  const [nodes, setNodes] = useState<Point2D[]>(() => ROPE_NODES_START.map((n) => ({ ...n })));
  const [selected, setSelected] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  const crossings = countRopeCrossings(nodes, ROPE_EDGES);

  const handleNodeTap = (idx: number) => {
    if (won) return;
    if (selected === null) {
      setSelected(idx);
      sfx.click();
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    const next = nodes.map((n) => ({ ...n }));
    [next[selected], next[idx]] = [next[idx], next[selected]];
    setNodes(next);
    setSelected(null);
    setSwaps((s) => s + 1);
    sfx.place(theme.soundProfile);
    if (countRopeCrossings(next, ROPE_EDGES) === 0) {
      const score = Math.max(250, 900 - swaps * 40);
      recordGameFinish({
        gameId: 'rope',
        stage: 1,
        score,
        stars: swaps <= 3 ? 3 : 2,
        outcome: 'victory',
        coinsEarned: 90,
        xpEarned: 105,
        durationSec: 25,
      });
      sfx.victory();
      setWon(true);
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Rope Puzzle" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Rope Puzzle</p>
          <p className="font-mono text-xs text-purple-200 tabular-nums">Crossings: {crossings}</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Rope Puzzle Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-purple-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-xs text-violet-200/80">Tap two glowing pins to swap positions until 0 lines cross.</p>
        <svg
          viewBox="0 0 300 300"
          className="w-full max-w-[320px] aspect-square rounded-2xl border-2"
          style={{ background: theme.boardBg, borderColor: theme.boardBorder }}
        >
          {ROPE_EDGES.map(([a, b], i) => (
            <line
              key={i}
              x1={nodes[a].x}
              y1={nodes[a].y}
              x2={nodes[b].x}
              y2={nodes[b].y}
              stroke={crossings > 0 ? '#f43f5e' : '#34d399'}
              strokeWidth="4"
              strokeLinecap="round"
            />
          ))}
          {nodes.map((pt, i) => (
            <g key={i} onClick={() => handleNodeTap(i)} className="cursor-pointer">
              <circle
                cx={pt.x}
                cy={pt.y}
                r={selected === i ? 20 : 16}
                fill={selected === i ? '#facc15' : theme.primaryColor}
                stroke="#ffffff"
                strokeWidth="3"
              />
              <text x={pt.x} y={pt.y + 4} textAnchor="middle" fill="#0f0722" fontSize="11" fontWeight="800">
                {i + 1}
              </text>
            </g>
          ))}
        </svg>
        <button
          type="button"
          onClick={() => { setNodes(ROPE_NODES_START.map((n) => ({ ...n }))); setSwaps(0); setWon(false); }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Reset Rope
        </button>
      </main>
      <AdBanner placement="Rope Puzzle Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title="Fully Untangled!"
          score={Math.max(250, 900 - swaps * 40)}
          bestScore={Math.max(state.bestScores.rope ?? 0, 250)}
          stars={swaps <= 3 ? 3 : 2}
          coinsEarned={90}
          xpEarned={105}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(105)}
          onNextStage={() => { setNodes(ROPE_NODES_START.map((n) => ({ ...n }))); setSwaps(0); setWon(false); }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 4. PIPE CONNECT
const PIPE_BASE: PipeMask[] = [
  [false, true, false, false],
  [false, true, false, true],
  [false, false, true, true],
  [true, false, true, false],
  [false, true, true, false],
  [false, true, false, true],
  [true, false, false, true],
  [true, false, true, false],
  [true, true, false, false],
  [false, true, false, true],
  [false, false, true, true],
  [true, false, false, false],
];

function makePipeGrid(): number[] {
  return [1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 1];
}

export const PipeConnectGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('pipe-connect');
  const [rotations, setRotations] = useState<number[]>(() => makePipeGrid());
  const [moves, setMoves] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  const rotateCell = (idx: number) => {
    if (won) return;
    const next = [...rotations];
    next[idx] = (next[idx] + 1) % 4;
    setRotations(next);
    setMoves((m) => m + 1);
    sfx.click(theme.soundProfile);

    // Check solved (all pieces aligned back to base flow path)
    if (next.every((r, i) => {
      const m = rotatePipeMask(PIPE_BASE[i], r);
      return m[0] === PIPE_BASE[i][0] && m[1] === PIPE_BASE[i][1] && m[2] === PIPE_BASE[i][2] && m[3] === PIPE_BASE[i][3];
    })) {
      const score = Math.max(200, 820 - moves * 12);
      recordGameFinish({
        gameId: 'pipe-connect',
        stage: 1,
        score,
        stars: moves <= 22 ? 3 : 2,
        outcome: 'victory',
        coinsEarned: 80,
        xpEarned: 90,
        durationSec: 30,
      });
      sfx.victory();
      setWon(true);
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Pipe Connect" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Pipe Connect</p>
          <p className="font-mono text-xs text-teal-200 tabular-nums">Rotations: {moves}</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Pipe Connect Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-teal-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-5">
        <p className="text-xs text-teal-100/80">Tap conduits to rotate and restore the full energy circuit.</p>
        <div className="w-full max-w-[320px] rounded-2xl p-2 grid grid-cols-4 gap-2 border-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
          {rotations.map((rot, idx) => {
            const mask = rotatePipeMask(PIPE_BASE[idx], rot);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => rotateCell(idx)}
                aria-label={`Rotate pipe ${idx + 1}`}
                className="relative aspect-square rounded-xl border border-white/15 flex items-center justify-center active:scale-95 transition"
                style={{ background: theme.cellEmptyBg }}
              >
                <div className="w-4 h-4 rounded-full bg-teal-300 z-10" />
                {mask[0] && <div className="absolute top-0 left-1/2 -translate-x-1/2 w-3 h-1/2 bg-teal-400" />}
                {mask[1] && <div className="absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-3 bg-teal-400" />}
                {mask[2] && <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-3 h-1/2 bg-teal-400" />}
                {mask[3] && <div className="absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-3 bg-teal-400" />}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => { setRotations(makePipeGrid()); setMoves(0); setWon(false); }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Scramble
        </button>
      </main>
      <AdBanner placement="Pipe Connect Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title="Circuit Flowing!"
          score={Math.max(200, 820 - moves * 12)}
          bestScore={Math.max(state.bestScores['pipe-connect'] ?? 0, 200)}
          stars={moves <= 22 ? 3 : 2}
          coinsEarned={80}
          xpEarned={90}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(90)}
          onNextStage={() => { setRotations(makePipeGrid()); setMoves(0); setWon(false); }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
