import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Palette, RotateCcw } from 'lucide-react';
import { GAME_ASSETS } from '../../game/assets';
import { getCurrentLevelForGame } from '../../game/gameSelection';
import {
  getJigsawConfig,
  getMatch3Config,
  getMemoryConfig,
  getNumberPuzzleConfig,
  makeSeededRng,
  seededShuffle,
} from '../../game/logic/levelProgression';
import { canSlideTile, findMatch3Cells, isSlidingSolved } from '../../game/logic/miniPuzzles';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ExitDialog } from '../Dialogs';
import { VictoryModal } from '../OutcomeModal';

interface CommonProps {
  onExitHome: () => void;
  onOpenThemeShop: () => void;
}

// 1. NUMBER PUZZLE (3x3 Easy -> 4x4 Hard with seeded deeper shuffles per stage)
function makeShuffledSliding(size: 3 | 4, shuffleSteps: number, seed: number): number[] {
  const total = size * size;
  const arr = Array.from({ length: total }, (_, i) => (i + 1) % total);
  let empty = total - 1;
  const rng = makeSeededRng(seed);
  for (let i = 0; i < shuffleSteps; i++) {
    const r = Math.floor(empty / size);
    const c = empty % size;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push(empty - size);
    if (r < size - 1) neighbors.push(empty + size);
    if (c > 0) neighbors.push(empty - 1);
    if (c < size - 1) neighbors.push(empty + 1);
    const pick = neighbors[Math.floor(rng() * neighbors.length)];
    [arr[empty], arr[pick]] = [arr[pick], arr[empty]];
    empty = pick;
  }
  if (isSlidingSolved(arr)) {
    [arr[total - 1], arr[total - 2]] = [arr[total - 2], arr[total - 1]];
  }
  return arr;
}

export const NumberPuzzleGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('number-puzzle');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('number-puzzle', state.stageProgress, state.currentBlockStage)
  );
  const cfg = useMemo(() => getNumberPuzzleConfig(stage), [stage]);
  const [tiles, setTiles] = useState<number[]>(() =>
    makeShuffledSliding(cfg.size, cfg.shuffleSteps, stage * 733 + 19)
  );
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setTiles(makeShuffledSliding(cfg.size, cfg.shuffleSteps, stage * 733 + 19));
    setMoves(0);
    setSeconds(0);
    setWon(false);
  }, [cfg, stage]);

  useEffect(() => {
    if (paused || won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [paused, won]);

  const rewardCoins = 55 + stage * 12;
  const rewardXp = 70 + stage * 12;

  const slide = (idx: number) => {
    if (won || !canSlideTile(tiles, idx, cfg.size)) return;
    const emptyIdx = tiles.indexOf(0);
    const next = [...tiles];
    [next[idx], next[emptyIdx]] = [next[emptyIdx], next[idx]];
    const nextMoves = moves + 1;
    setTiles(next);
    setMoves(nextMoves);
    sfx.place(theme.soundProfile);
    if (isSlidingSolved(next)) {
      const score = Math.max(150, 900 + stage * 60 - nextMoves * 5 - seconds * 2);
      const stars = nextMoves <= cfg.shuffleSteps * 1.6 ? 3 : 2;
      recordGameFinish({
        gameId: 'number-puzzle',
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

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Number Puzzle" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Numbers · Lv.{stage}</p>
          <p className="font-mono text-xs text-indigo-200 tabular-nums">
            {cfg.difficulty} {cfg.size}×{cfg.size} · Moves {moves} · {seconds}s
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Number Puzzle Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-indigo-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-5">
        <div
          className="w-full max-w-[324px] aspect-square rounded-2xl p-2 grid gap-2 border-2"
          style={{
            background: theme.boardBg,
            borderColor: theme.boardBorder,
            gridTemplateColumns: `repeat(${cfg.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${cfg.size}, minmax(0, 1fr))`,
          }}
        >
          {tiles.map((v, i) => (
            <button
              key={i}
              type="button"
              onClick={() => slide(i)}
              disabled={v === 0}
              className={`rounded-xl font-display text-2xl font-extrabold tabular-nums transition-transform duration-100 active:scale-95 ${
                v > 0 ? 'zyntra-block-bevel text-white' : 'bg-transparent'
              }`}
              style={{
                background: v > 0 ? theme.palette[v % theme.palette.length] : theme.cellEmptyBg,
              }}
            >
              {v || ''}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => {
            setTiles(makeShuffledSliding(cfg.size, cfg.shuffleSteps, stage * 733 + 19));
            setMoves(0);
            setSeconds(0);
            setWon(false);
          }}
          className="px-5 h-11 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Shuffle &amp; Restart
        </button>
      </main>
      <AdBanner placement="Number Puzzle Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title={`Numbers Lv.${stage} Clear!`}
          score={Math.max(150, 900 + stage * 60 - moves * 5 - seconds * 2)}
          bestScore={Math.max(state.bestScores['number-puzzle'] ?? 0, 150)}
          stars={moves <= cfg.shuffleSteps * 1.6 ? 3 : 2}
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

// 2. MATCH 3 (Scaling target score, gem colors 4 -> 5 -> 6, and moves per stage)
const M3_SIZE = 6;
const M3_GLYPHS = ['◆', '●', '▲', '★', '⬟', '♥'];

function makeM3Grid(colors: number, seed: number): number[][] {
  const rng = makeSeededRng(seed);
  const g = Array.from({ length: M3_SIZE }, () =>
    Array.from({ length: M3_SIZE }, () => Math.floor(rng() * colors))
  );
  for (let pass = 0; pass < 3; pass++) {
    const matches = findMatch3Cells(g);
    for (const [r, c] of matches) g[r][c] = Math.floor(rng() * colors);
  }
  return g;
}

export const Match3Game: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('match-3');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('match-3', state.stageProgress, state.currentBlockStage)
  );
  const cfg = useMemo(() => getMatch3Config(stage), [stage]);

  const [grid, setGrid] = useState<number[][]>(() => makeM3Grid(cfg.colors, stage * 1301 + 7));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(cfg.moves);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setGrid(makeM3Grid(cfg.colors, stage * 1301 + 7));
    setSelected(null);
    setScore(0);
    setMovesLeft(cfg.moves);
    setWon(false);
  }, [cfg, stage]);

  const rewardCoins = 70 + stage * 14;
  const rewardXp = 85 + stage * 14;

  const settle = (input: number[][], accScore: number) => {
    let cur = input.map((r) => [...r]);
    let gained = 0;
    for (let wave = 0; wave < 4; wave++) {
      const hits = findMatch3Cells(cur);
      if (hits.length === 0) break;
      gained += hits.length * 25;
      for (const [r, c] of hits) cur[r][c] = -1;
      for (let c = 0; c < M3_SIZE; c++) {
        const kept: number[] = [];
        for (let r = M3_SIZE - 1; r >= 0; r--) if (cur[r][c] !== -1) kept.push(cur[r][c]);
        for (let r = M3_SIZE - 1; r >= 0; r--) {
          cur[r][c] = kept[M3_SIZE - 1 - r] ?? Math.floor(Math.random() * cfg.colors);
        }
      }
    }
    const nextScore = accScore + gained;
    setGrid(cur);
    setScore(nextScore);
    if (gained > 0) sfx.clear(gained >= 100 ? 2 : 1, theme.soundProfile);
    if (nextScore >= cfg.target) {
      recordGameFinish({
        gameId: 'match-3',
        stage,
        score: nextScore,
        stars: nextScore >= Math.round(cfg.target * 1.35) ? 3 : 2,
        outcome: 'victory',
        coinsEarned: rewardCoins,
        xpEarned: rewardXp,
        durationSec: 40,
      });
      sfx.victory();
      setWon(true);
    }
    return gained;
  };

  const handleTap = (r: number, c: number) => {
    if (won || movesLeft <= 0) return;
    if (!selected) {
      setSelected([r, c]);
      sfx.click();
      return;
    }
    const [sr, sc] = selected;
    if (Math.abs(sr - r) + Math.abs(sc - c) !== 1) {
      setSelected([r, c]);
      return;
    }
    const next = grid.map((row) => [...row]);
    [next[sr][sc], next[r][c]] = [next[r][c], next[sr][sc]];
    const hits = findMatch3Cells(next);
    setSelected(null);
    if (hits.length === 0) {
      sfx.invalid();
      return;
    }
    setMovesLeft((m) => m - 1);
    settle(next, score);
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Match 3" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Match 3 · Lv.{stage}</p>
          <p className="font-mono text-xs text-rose-200 tabular-nums">
            {score}/{cfg.target} · Moves {movesLeft}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Match 3 Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-rose-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4">
        <div className="w-full max-w-[336px] aspect-square rounded-2xl p-2 grid grid-cols-6 grid-rows-6 gap-1.5 border-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
          {grid.map((row, r) =>
            row.map((gem, c) => {
              const isSel = selected?.[0] === r && selected?.[1] === c;
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleTap(r, c)}
                  className={`rounded-xl zyntra-block-bevel flex items-center justify-center text-xl font-bold text-white transition-transform duration-100 ${
                    isSel ? 'scale-105 ring-2 ring-amber-300' : ''
                  }`}
                  style={{ background: theme.palette[gem % theme.palette.length] }}
                >
                  {M3_GLYPHS[gem % M3_GLYPHS.length]}
                </button>
              );
            })
          )}
        </div>
        <button
          type="button"
          onClick={() => {
            setGrid(makeM3Grid(cfg.colors, stage * 1301 + 7 + movesLeft));
            setScore(0);
            setMovesLeft(cfg.moves);
            setWon(false);
          }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Restart
        </button>
      </main>
      <AdBanner placement="Match 3 Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title={`Match 3 Lv.${stage} Clear!`}
          score={score}
          bestScore={Math.max(state.bestScores['match-3'] ?? 0, score)}
          stars={score >= Math.round(cfg.target * 1.35) ? 3 : 2}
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

// 3. JIGSAW (3x3 Easy -> 4x4 Hard image tile swap)
function makeShuffledJigsaw(size: 3 | 4, seed: number): number[] {
  const arr = Array.from({ length: size * size }, (_, i) => i);
  const shuffled = seededShuffle(arr, makeSeededRng(seed));
  if (shuffled.every((v, i) => v === i)) [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  return shuffled;
}

export const JigsawGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('jigsaw');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('jigsaw', state.stageProgress, state.currentBlockStage)
  );
  const cfg = useMemo(() => getJigsawConfig(stage), [stage]);
  const images = [GAME_ASSETS.avatarRoyal, GAME_ASSETS.treasureChest];
  const imageIdx = (stage - 1) % images.length;

  const [pieces, setPieces] = useState<number[]>(() =>
    makeShuffledJigsaw(cfg.size, stage * 223 + 31)
  );
  const [selected, setSelected] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setPieces(makeShuffledJigsaw(cfg.size, stage * 223 + 31));
    setSelected(null);
    setSwaps(0);
    setWon(false);
  }, [cfg, stage]);

  const rewardCoins = 65 + stage * 12;
  const rewardXp = 80 + stage * 12;

  const handleTap = (idx: number) => {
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
    const next = [...pieces];
    [next[selected], next[idx]] = [next[idx], next[selected]];
    const nextSwaps = swaps + 1;
    setPieces(next);
    setSelected(null);
    setSwaps(nextSwaps);
    sfx.place(theme.soundProfile);
    if (next.every((v, i) => v === i)) {
      const score = Math.max(200, 750 + stage * 70 - nextSwaps * 12);
      recordGameFinish({
        gameId: 'jigsaw',
        stage,
        score,
        stars: nextSwaps <= cfg.size * cfg.size + 4 ? 3 : 2,
        outcome: 'victory',
        coinsEarned: rewardCoins,
        xpEarned: rewardXp,
        durationSec: 30,
      });
      sfx.victory();
      setWon(true);
    }
  };

  const stepPct = 100 / (cfg.size - 1);

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Jigsaw" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Jigsaw · Lv.{stage}</p>
          <p className="font-mono text-xs text-amber-200 tabular-nums">
            {cfg.difficulty} {cfg.size}×{cfg.size} · Swaps: {swaps}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Jigsaw Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-amber-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-xs text-violet-200/80">Tap two tiles to swap and restore the royal crest.</p>
        <div
          className="w-full max-w-[324px] aspect-square rounded-2xl p-1.5 grid gap-1 border-2"
          style={{
            background: theme.boardBg,
            borderColor: theme.boardBorder,
            gridTemplateColumns: `repeat(${cfg.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${cfg.size}, minmax(0, 1fr))`,
          }}
        >
          {pieces.map((pieceVal, idx) => {
            const origRow = Math.floor(pieceVal / cfg.size);
            const origCol = pieceVal % cfg.size;
            const isSel = selected === idx;
            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleTap(idx)}
                aria-label={`Jigsaw piece ${idx + 1}`}
                className={`rounded-lg overflow-hidden border transition-transform ${
                  isSel ? 'scale-95 ring-2 ring-amber-300 border-amber-300' : 'border-white/15'
                }`}
                style={{
                  backgroundImage: `url(${images[imageIdx]})`,
                  backgroundSize: `${cfg.size * 100}% ${cfg.size * 100}%`,
                  backgroundPosition: `${origCol * stepPct}% ${origRow * stepPct}%`,
                }}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            setPieces(makeShuffledJigsaw(cfg.size, stage * 223 + 31 + swaps));
            setSwaps(0);
            setWon(false);
          }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Reshuffle
        </button>
      </main>
      <AdBanner placement="Jigsaw Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title={`Jigsaw Lv.${stage} Clear!`}
          score={Math.max(200, 750 + stage * 70 - swaps * 12)}
          bestScore={Math.max(state.bestScores.jigsaw ?? 0, 200)}
          stars={swaps <= cfg.size * cfg.size + 4 ? 3 : 2}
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

// 4. MEMORY CARDS (6 pairs -> 8 pairs -> 10 pairs -> 12 pairs)
const ALL_SYMBOLS = ['👑', '💎', '🔥', '⚡', '🌙', '🍀', '🛡️', '🎯', '🌟', '🚀', '🎵', '🏆'];

function buildMemoryDeck(pairs: number, seed: number): Array<{ id: number; sym: string; matched: boolean }> {
  const rng = makeSeededRng(seed);
  const chosen = seededShuffle(ALL_SYMBOLS, rng).slice(0, pairs);
  const doubled = seededShuffle([...chosen, ...chosen], rng);
  return doubled.map((sym, id) => ({ id, sym, matched: false }));
}

export const MemoryCardsGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('memory');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('memory', state.stageProgress, state.currentBlockStage)
  );
  const cfg = useMemo(() => getMemoryConfig(stage), [stage]);

  const [deck, setDeck] = useState(() => buildMemoryDeck(cfg.pairs, stage * 617 + 13));
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setDeck(buildMemoryDeck(cfg.pairs, stage * 617 + 13));
    setFlipped([]);
    setMoves(0);
    setLocked(false);
    setWon(false);
  }, [cfg, stage]);

  const rewardCoins = 55 + stage * 12;
  const rewardXp = 65 + stage * 12;

  const handleFlip = (idx: number) => {
    if (locked || won || deck[idx].matched || flipped.includes(idx)) return;
    sfx.flip();
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      const nextMoves = moves + 1;
      setMoves(nextMoves);
      setLocked(true);
      const [a, b] = nextFlipped;
      if (deck[a].sym === deck[b].sym) {
        const nextDeck = deck.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        setDeck(nextDeck);
        setFlipped([]);
        setLocked(false);
        sfx.clear(1, theme.soundProfile);
        if (nextDeck.every((c) => c.matched)) {
          const score = Math.max(180, 900 + stage * 60 - nextMoves * 16);
          recordGameFinish({
            gameId: 'memory',
            stage,
            score,
            stars: nextMoves <= cfg.pairs + 6 ? 3 : 2,
            outcome: 'victory',
            coinsEarned: rewardCoins,
            xpEarned: rewardXp,
            durationSec: 35,
          });
          sfx.victory();
          setWon(true);
        }
      } else {
        window.setTimeout(() => {
          setFlipped([]);
          setLocked(false);
        }, 620);
      }
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Memory Cards" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Memory · Lv.{stage}</p>
          <p className="font-mono text-xs text-pink-200 tabular-nums">
            {cfg.difficulty} · {cfg.pairs} Pairs · Moves: {moves}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Memory Cards Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-pink-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4 min-h-0">
        <div className="w-full max-w-[330px] grid grid-cols-4 gap-2">
          {deck.map((card, i) => {
            const show = card.matched || flipped.includes(i);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleFlip(i)}
                aria-label={show ? `Card ${card.sym}` : `Hidden card ${i + 1}`}
                className={`${cfg.pairs >= 10 ? 'h-14 text-xl' : 'h-16 text-2xl'} rounded-2xl border-2 flex items-center justify-center transition-transform duration-150 ${
                  show ? 'zyntra-block-bevel' : 'active:scale-95'
                }`}
                style={{
                  background: show ? theme.palette[0] : theme.boardBg,
                  borderColor: card.matched ? '#34d399' : theme.boardBorder,
                }}
              >
                {show ? card.sym : '✦'}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            setDeck(buildMemoryDeck(cfg.pairs, stage * 617 + 13 + moves));
            setFlipped([]);
            setMoves(0);
            setWon(false);
          }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> New Deck
        </button>
      </main>
      <AdBanner placement="Memory Cards Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title={`Memory Lv.${stage} Clear!`}
          score={Math.max(180, 900 + stage * 60 - moves * 16)}
          bestScore={Math.max(state.bestScores.memory ?? 0, 180)}
          stars={moves <= cfg.pairs + 6 ? 3 : 2}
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
