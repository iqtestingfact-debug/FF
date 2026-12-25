import React, { useEffect, useMemo, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronLeft, Palette, RotateCcw } from 'lucide-react';
import { getCurrentLevelForGame } from '../../game/gameSelection';
import {
  generateMazeLevel,
  generatePipeLevel,
  generateRopeLevel,
  generateUnblockLevel,
  type UnblockPieceSpec,
} from '../../game/logic/levelProgression';
import { countRopeCrossings, Point2D, rotatePipeMask } from '../../game/logic/miniPuzzles';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ExitDialog } from '../Dialogs';
import { VictoryModal } from '../OutcomeModal';

interface CommonProps {
  onExitHome: () => void;
  onOpenThemeShop: () => void;
}

// 1. MAZE (Unique DFS maze per level, grows 7x7 -> 9x9 -> 11x11 -> 13x13)
export const MazeGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('maze');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('maze', state.stageProgress, state.currentBlockStage)
  );
  const level = useMemo(() => generateMazeLevel(stage), [stage]);

  const [pos, setPos] = useState<[number, number]>([0, 0]);
  const [steps, setSteps] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  const resetForStage = (nextStage: number) => {
    setStage(nextStage);
    setPos([0, 0]);
    setSteps(0);
    setSeconds(0);
    setWon(false);
  };

  useEffect(() => {
    if (paused || won) return;
    const id = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(id);
  }, [paused, won]);

  const rewardCoins = 60 + stage * 12;
  const rewardXp = 75 + stage * 12;

  const move = (dr: number, dc: number) => {
    if (won || paused) return;
    const nr = pos[0] + dr;
    const nc = pos[1] + dc;
    if (nr < 0 || nr >= level.size || nc < 0 || nc >= level.size || level.grid[nr][nc] === 1) {
      sfx.invalid();
      return;
    }
    const nextSteps = steps + 1;
    setPos([nr, nc]);
    setSteps(nextSteps);
    sfx.click(theme.soundProfile);
    if (nr === level.goal[0] && nc === level.goal[1]) {
      const score = Math.max(200, 900 + stage * 80 - nextSteps * 8 - seconds * 2);
      const stars = nextSteps <= Math.round(level.parSteps * 1.4) ? 3 : 2;
      recordGameFinish({
        gameId: 'maze',
        stage,
        score,
        stars,
        outcome: 'victory',
        coinsEarned: rewardCoins,
        xpEarned: rewardXp,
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

  const finalScore = Math.max(200, 900 + stage * 80 - steps * 8 - seconds * 2);

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Maze" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">
            Maze · Lv.{stage}
          </p>
          <p className="font-mono text-xs text-emerald-200 tabular-nums">
            {level.difficulty} {level.size}×{level.size} · Steps {steps} · {seconds}s
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Maze Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-emerald-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4 min-h-0">
        <div
          data-testid="maze-board"
          data-stage={stage}
          data-size={level.size}
          className="w-full max-w-[330px] aspect-square rounded-2xl p-1.5 grid gap-0.5 border-2"
          style={{
            background: theme.boardBg,
            borderColor: theme.boardBorder,
            gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${level.size}, minmax(0, 1fr))`,
          }}
        >
          {level.grid.map((row, r) =>
            row.map((cell, c) => {
              const isPlayer = pos[0] === r && pos[1] === c;
              const isGoal = r === level.goal[0] && c === level.goal[1];
              return (
                <div
                  key={`${r}-${c}`}
                  className={`rounded-sm flex items-center justify-center font-bold ${
                    cell === 1 ? 'bg-slate-900/95 border border-white/10' : ''
                  }`}
                  style={{ background: cell === 1 ? undefined : theme.cellEmptyBg }}
                >
                  {isPlayer ? (
                    <span className="w-[68%] h-[68%] rounded-full bg-cyan-400 border-2 border-white shadow-[0_0_10px_#22d3ee]" />
                  ) : isGoal ? (
                    <span className="text-amber-300 text-sm leading-none">★</span>
                  ) : null}
                </div>
              );
            })
          )}
        </div>
        <div className="grid grid-cols-3 gap-2 w-[198px]">
          <div />
          <button type="button" onClick={() => move(-1, 0)} aria-label="Move up" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white"><ArrowUp className="w-5 h-5" /></button>
          <button type="button" onClick={() => resetForStage(stage)} aria-label="Reset Maze" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-emerald-300"><RotateCcw className="w-4 h-4" /></button>
          <button type="button" onClick={() => move(0, -1)} aria-label="Move left" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white"><ArrowLeft className="w-5 h-5" /></button>
          <button type="button" onClick={() => move(1, 0)} aria-label="Move down" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white"><ArrowDown className="w-5 h-5" /></button>
          <button type="button" onClick={() => move(0, 1)} aria-label="Move right" className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white"><ArrowRight className="w-5 h-5" /></button>
        </div>
      </main>
      <AdBanner placement="Maze Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title={`Maze Lv.${stage} Cleared!`}
          score={finalScore}
          bestScore={Math.max(state.bestScores.maze ?? 0, finalScore)}
          stars={steps <= Math.round(level.parSteps * 1.4) ? 3 : 2}
          coinsEarned={rewardCoins}
          xpEarned={rewardXp}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(rewardXp)}
          onNextStage={() => resetForStage(stage + 1)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 2. UNBLOCK PUZZLE (Progressive 6x6 multi-stage presets + mirrored layouts)
export const UnblockGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('unblock');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('unblock', state.stageProgress, state.currentBlockStage)
  );
  const level = useMemo(() => generateUnblockLevel(stage), [stage]);

  const [pieces, setPieces] = useState<UnblockPieceSpec[]>(() =>
    level.pieces.map((p) => ({ ...p }))
  );
  const [moves, setMoves] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setPieces(level.pieces.map((p) => ({ ...p })));
    setMoves(0);
    setWon(false);
  }, [level]);

  const occupancy = (list: UnblockPieceSpec[], ignoreId: string) => {
    const set = new Set<string>();
    for (const p of list) {
      if (p.id === ignoreId) continue;
      for (let i = 0; i < p.len; i++) {
        set.add(p.dir === 'h' ? `${p.r},${p.c + i}` : `${p.r + i},${p.c}`);
      }
    }
    return set;
  };

  const rewardCoins = 70 + stage * 12;
  const rewardXp = 85 + stage * 12;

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
    const nextMoves = moves + 1;
    setPieces(next);
    setMoves(nextMoves);
    sfx.place(theme.soundProfile);

    const hero = next.find((p) => p.isTarget)!;
    if (hero.c + hero.len === 6) {
      const score = Math.max(200, 900 + stage * 60 - nextMoves * 16);
      const stars = nextMoves <= level.parMoves + 3 ? 3 : 2;
      recordGameFinish({
        gameId: 'unblock',
        stage,
        score,
        stars,
        outcome: 'victory',
        coinsEarned: rewardCoins,
        xpEarned: rewardXp,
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
          <p className="font-display text-base font-extrabold text-white">Unblock · Lv.{stage}</p>
          <p className="font-mono text-xs text-orange-200 tabular-nums">
            {level.difficulty} · Moves {moves} (Par {level.parMoves})
          </p>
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
              className="absolute p-0.5 flex items-center justify-between gap-0.5 transition-all duration-100"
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
            setPieces(level.pieces.map((p) => ({ ...p })));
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
          title={`Unblock Lv.${stage} Clear!`}
          score={Math.max(200, 900 + stage * 60 - moves * 16)}
          bestScore={Math.max(state.bestScores.unblock ?? 0, 200)}
          stars={moves <= level.parMoves + 3 ? 3 : 2}
          coinsEarned={rewardCoins}
          xpEarned={rewardXp}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(rewardXp)}
          onNextStage={() => setStage((s) => s + 1)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 3. ROPE PUZZLE (Planar graphs growing from 5 to 10 nodes per stage)
export const RopeGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('rope');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('rope', state.stageProgress, state.currentBlockStage)
  );
  const level = useMemo(() => generateRopeLevel(stage), [stage]);

  const [nodes, setNodes] = useState<Point2D[]>(() => level.nodes.map((n) => ({ ...n })));
  const [selected, setSelected] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setNodes(level.nodes.map((n) => ({ ...n })));
    setSelected(null);
    setSwaps(0);
    setWon(false);
  }, [level]);

  const crossings = countRopeCrossings(nodes, level.edges);
  const rewardCoins = 80 + stage * 14;
  const rewardXp = 95 + stage * 14;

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
    const nextSwaps = swaps + 1;
    setNodes(next);
    setSelected(null);
    setSwaps(nextSwaps);
    sfx.place(theme.soundProfile);
    if (countRopeCrossings(next, level.edges) === 0) {
      const score = Math.max(250, 950 + stage * 80 - nextSwaps * 30);
      const stars = nextSwaps <= level.nodes.length ? 3 : 2;
      recordGameFinish({
        gameId: 'rope',
        stage,
        score,
        stars,
        outcome: 'victory',
        coinsEarned: rewardCoins,
        xpEarned: rewardXp,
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
          <p className="font-display text-base font-extrabold text-white">Rope · Lv.{stage}</p>
          <p className="font-mono text-xs text-purple-200 tabular-nums">
            {level.difficulty} · {level.nodes.length} Pins · Crossings: {crossings}
          </p>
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
          {level.edges.map(([a, b], i) => (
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
                r={selected === i ? 19 : 15}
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
          onClick={() => {
            setNodes(level.nodes.map((n) => ({ ...n })));
            setSelected(null);
            setSwaps(0);
            setWon(false);
          }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Reset Rope
        </button>
      </main>
      <AdBanner placement="Rope Puzzle Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title={`Rope Lv.${stage} Untangled!`}
          score={Math.max(250, 950 + stage * 80 - swaps * 30)}
          bestScore={Math.max(state.bestScores.rope ?? 0, 250)}
          stars={swaps <= level.nodes.length ? 3 : 2}
          coinsEarned={rewardCoins}
          xpEarned={rewardXp}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(rewardXp)}
          onNextStage={() => setStage((s) => s + 1)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 4. PIPE CONNECT (Growing grid + unique masks & rotations per stage)
export const PipeConnectGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('pipe-connect');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('pipe-connect', state.stageProgress, state.currentBlockStage)
  );
  const level = useMemo(() => generatePipeLevel(stage), [stage]);

  const [rotations, setRotations] = useState<number[]>(() => [...level.initialRotations]);
  const [moves, setMoves] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setRotations([...level.initialRotations]);
    setMoves(0);
    setWon(false);
  }, [level]);

  const rewardCoins = 70 + stage * 12;
  const rewardXp = 85 + stage * 12;

  const isCellAligned = (idx: number, rot: number) => {
    const base = level.baseMasks[idx];
    const m = rotatePipeMask(base, rot);
    return m[0] === base[0] && m[1] === base[1] && m[2] === base[2] && m[3] === base[3];
  };

  const rotateCell = (idx: number) => {
    if (won) return;
    const next = [...rotations];
    next[idx] = (next[idx] + 1) % 4;
    const nextMoves = moves + 1;
    setRotations(next);
    setMoves(nextMoves);
    sfx.click(theme.soundProfile);

    if (next.every((r, i) => isCellAligned(i, r))) {
      const score = Math.max(200, 860 + stage * 70 - nextMoves * 10);
      const stars = nextMoves <= level.parMoves + 6 ? 3 : 2;
      recordGameFinish({
        gameId: 'pipe-connect',
        stage,
        score,
        stars,
        outcome: 'victory',
        coinsEarned: rewardCoins,
        xpEarned: rewardXp,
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
          <p className="font-display text-base font-extrabold text-white">Pipes · Lv.{stage}</p>
          <p className="font-mono text-xs text-teal-200 tabular-nums">
            {level.difficulty} {level.cols}×{level.rows} · Rotations: {moves}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Pipe Connect Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-teal-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-5">
        <p className="text-xs text-teal-100/80">Tap pipes until every glowing conduit snaps green into alignment.</p>
        <div
          className="w-full max-w-[332px] rounded-2xl p-2 grid gap-1.5 border-2"
          style={{
            background: theme.boardBg,
            borderColor: theme.boardBorder,
            gridTemplateColumns: `repeat(${level.cols}, minmax(0, 1fr))`,
          }}
        >
          {rotations.map((rot, idx) => {
            const mask = rotatePipeMask(level.baseMasks[idx], rot);
            const aligned = isCellAligned(idx, rot);
            return (
              <button
                key={idx}
                type="button"
                onClick={() => rotateCell(idx)}
                aria-label={`Rotate pipe ${idx + 1}`}
                className={`relative aspect-square rounded-xl border flex items-center justify-center active:scale-95 transition ${
                  aligned ? 'border-emerald-300/80 ring-1 ring-emerald-400/50' : 'border-white/15'
                }`}
                style={{ background: aligned ? 'rgba(16,185,129,0.16)' : theme.cellEmptyBg }}
              >
                <div className={`w-3.5 h-3.5 rounded-full z-10 ${aligned ? 'bg-emerald-300' : 'bg-teal-300'}`} />
                {mask[0] && <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-2.5 h-1/2 ${aligned ? 'bg-emerald-400' : 'bg-teal-400'}`} />}
                {mask[1] && <div className={`absolute right-0 top-1/2 -translate-y-1/2 w-1/2 h-2.5 ${aligned ? 'bg-emerald-400' : 'bg-teal-400'}`} />}
                {mask[2] && <div className={`absolute bottom-0 left-1/2 -translate-x-1/2 w-2.5 h-1/2 ${aligned ? 'bg-emerald-400' : 'bg-teal-400'}`} />}
                {mask[3] && <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-1/2 h-2.5 ${aligned ? 'bg-emerald-400' : 'bg-teal-400'}`} />}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            setRotations([...level.initialRotations]);
            setMoves(0);
            setWon(false);
          }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Scramble
        </button>
      </main>
      <AdBanner placement="Pipe Connect Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title={`Circuit Lv.${stage} Clear!`}
          score={Math.max(200, 860 + stage * 70 - moves * 10)}
          bestScore={Math.max(state.bestScores['pipe-connect'] ?? 0, 200)}
          stars={moves <= level.parMoves + 6 ? 3 : 2}
          coinsEarned={rewardCoins}
          xpEarned={rewardXp}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(rewardXp)}
          onNextStage={() => setStage((s) => s + 1)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
