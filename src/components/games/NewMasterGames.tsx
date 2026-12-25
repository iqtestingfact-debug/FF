import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ChevronLeft, Lightbulb, Palette, Play, RotateCcw, Sparkles } from 'lucide-react';
import { getCurrentLevelForGame } from '../../game/gameSelection';
import { generateEndlessLevel } from '../../game/logic/endlessLevels';
import { makeSeededRng, seededShuffle } from '../../game/logic/levelProgression';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { GameOverModal, VictoryModal } from '../OutcomeModal';

interface GameShellProps {
  onExitHome: () => void;
  onOpenThemeShop: () => void;
}

const HEX_COLORS = ['#f43f5e', '#38bdf8', '#facc15', '#22c55e', '#a855f7'];
const HEX_ROWS = 6;
const HEX_COLS = 6;

function makeHexBoard(): number[][] {
  return Array.from({ length: HEX_ROWS }, () =>
    Array.from({ length: HEX_COLS }, () => Math.floor(Math.random() * 4))
  );
}

function findHexCluster(grid: number[][], r0: number, c0: number): Array<[number, number]> {
  const color = grid[r0]?.[c0];
  if (color === undefined || color < 0) return [];
  const seen = new Set<string>();
  const stack: Array<[number, number]> = [[r0, c0]];
  const out: Array<[number, number]> = [];
  while (stack.length > 0) {
    const [r, c] = stack.pop()!;
    const key = `${r},${c}`;
    if (seen.has(key)) continue;
    if (r < 0 || r >= HEX_ROWS || c < 0 || c >= HEX_COLS) continue;
    if (grid[r][c] !== color) continue;
    seen.add(key);
    out.push([r, c]);
    const odd = r % 2 === 1;
    const dirs = [
      [0, -1],
      [0, 1],
      [-1, 0],
      [1, 0],
      [-1, odd ? 1 : -1],
      [1, odd ? 1 : -1],
    ];
    for (const [dr, dc] of dirs) stack.push([r + dr, c + dc]);
  }
  return out;
}

export const HexaPuzzleGame: React.FC<GameShellProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, recordGameFinish, requestRewardedAd, pushToast } = useGameStore();
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('hexa-puzzle', state.stageProgress, state.currentBlockStage)
  );
  const spec = useMemo(() => generateEndlessLevel(stage), [stage]);
  const [grid, setGrid] = useState<number[][]>(() => makeHexBoard());
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(() => 18 + Math.min(8, Math.floor(stage / 5)));
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const target = 180 + stage * 65;

  const reset = (nextStage = stage) => {
    setStage(nextStage);
    setGrid(makeHexBoard());
    setScore(0);
    setMovesLeft(18 + Math.min(8, Math.floor(nextStage / 5)));
    setStatus('playing');
  };

  const handleTap = (r: number, c: number) => {
    if (status !== 'playing') return;
    const cluster = findHexCluster(grid, r, c);
    if (cluster.length < 2) {
      sfx.invalid();
      pushToast('Need 2+ matching hexes', 'Tap a larger connected group.', 'info');
      return;
    }
    const next = grid.map((row) => [...row]);
    for (const [rr, cc] of cluster) next[rr][cc] = -1;
    // Gravity refill per column
    for (let col = 0; col < HEX_COLS; col++) {
      const survivors: number[] = [];
      for (let row = HEX_ROWS - 1; row >= 0; row--) {
        if (next[row][col] >= 0) survivors.push(next[row][col]);
      }
      for (let row = HEX_ROWS - 1; row >= 0; row--) {
        const idx = HEX_ROWS - 1 - row;
        next[row][col] = idx < survivors.length ? survivors[idx] : Math.floor(Math.random() * 4);
      }
    }
    const pts = cluster.length * cluster.length * 10;
    const nextScore = score + pts;
    const nextMoves = movesLeft - 1;
    setGrid(next);
    setScore(nextScore);
    setMovesLeft(nextMoves);
    sfx.clear(cluster.length >= 4 ? 2 : 1);

    if (nextScore >= target) {
      setStatus('won');
      sfx.victory();
      recordGameFinish({
        gameId: 'hexa-puzzle',
        stage,
        score: nextScore,
        stars: nextMoves >= 6 ? 3 : nextMoves >= 3 ? 2 : 1,
        outcome: 'victory',
        coinsEarned: spec.coinReward,
        xpEarned: spec.xpReward,
        durationSec: 40,
      });
    } else if (nextMoves <= 0) {
      setStatus('lost');
      sfx.gameOver();
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#3b240b] via-[#1c1006] to-[#0a0602]">
      <header className="px-3 pt-3 pb-2 flex items-center justify-between border-b border-amber-400/20">
        <button type="button" onClick={onExitHome} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="font-display text-sm font-extrabold text-white">Hexa Puzzle · L{stage}</h1>
          <p className="text-[10px] text-amber-300">{spec.difficulty} · Target {target}</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-amber-300">
          <Palette className="w-4 h-4" />
        </button>
      </header>

      <div className="px-4 py-2 flex justify-between text-xs font-bold tabular-nums">
        <span className="text-amber-200">Score: {score} / {target}</span>
        <span className="text-cyan-200">Moves: {movesLeft}</span>
      </div>

      <main className="flex-1 flex flex-col items-center justify-center px-3">
        <div className="flex flex-col gap-1.5">
          {grid.map((row, r) => (
            <div key={r} className={`flex gap-1.5 ${r % 2 === 1 ? 'translate-x-5' : ''}`}>
              {row.map((val, c) => (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => handleTap(r, c)}
                  aria-label={`Hex ${r + 1},${c + 1}`}
                  className="w-11 h-11 rounded-xl border border-white/30 shadow-md active:scale-90 transition cursor-pointer"
                  style={{
                    clipPath: 'polygon(50% 0%, 95% 25%, 95% 75%, 50% 100%, 5% 75%, 5% 25%)',
                    background: `radial-gradient(circle at 35% 30%, #ffffff66 0%, ${HEX_COLORS[val]} 55%, #00000055 100%)`,
                  }}
                />
              ))}
            </div>
          ))}
        </div>
        <p className="text-[11px] text-amber-100/70 mt-4">Tap groups of 2+ matching honeycomb tiles</p>
      </main>

      <div className="px-4 pb-2 flex gap-2">
        <button type="button" onClick={() => reset(stage)} className="flex-1 h-11 rounded-xl bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-1.5">
          <RotateCcw className="w-4 h-4" /> Restart
        </button>
        <button
          type="button"
          onClick={() =>
            requestRewardedAd({
              placement: 'Hexa +5 Moves',
              rewardLabel: '+5 Extra Moves',
              onVerified: () => setMovesLeft((m) => m + 5),
            })
          }
          className="flex-1 h-11 rounded-xl zyntra-btn-gold text-xs font-extrabold flex items-center justify-center gap-1.5"
        >
          <Play className="w-3.5 h-3.5 fill-current" /> +5 Moves
        </button>
      </div>
      <AdBanner placement="Hexa Puzzle" compact />

      {status === 'won' && (
        <VictoryModal
          title={`Hexa Level ${stage} Clear!`}
          score={score}
          bestScore={Math.max(state.bestScores['hexa-puzzle'] ?? 0, score)}
          stars={movesLeft >= 6 ? 3 : movesLeft >= 3 ? 2 : 1}
          coinsEarned={spec.coinReward}
          xpEarned={spec.xpReward}
          onClaimNormal={() => {}}
          onClaimTriple={() => {}}
          onNextStage={() => reset(stage + 1)}
          onHome={onExitHome}
        />
      )}
      {status === 'lost' && (
        <GameOverModal
          score={score}
          bestScore={Math.max(state.bestScores['hexa-puzzle'] ?? 0, score)}
          continueCoinCost={250}
          onContinueWithAd={() =>
            requestRewardedAd({
              placement: 'Hexa Continue',
              rewardLabel: '+5 Moves',
              onVerified: () => {
                setMovesLeft(5);
                setStatus('playing');
              },
            })
          }
          onContinueWithCoins={() => {
            setMovesLeft(5);
            setStatus('playing');
          }}
          onRetry={() => reset(stage)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

const PAD_COLORS = [
  { name: 'Cyan', bg: 'from-cyan-400 to-blue-600', glow: 'shadow-[0_0_28px_rgba(34,211,238,0.9)]' },
  { name: 'Gold', bg: 'from-amber-300 to-orange-600', glow: 'shadow-[0_0_28px_rgba(251,191,36,0.9)]' },
  { name: 'Rose', bg: 'from-rose-400 to-pink-700', glow: 'shadow-[0_0_28px_rgba(244,63,94,0.9)]' },
  { name: 'Emerald', bg: 'from-emerald-300 to-teal-700', glow: 'shadow-[0_0_28px_rgba(16,185,129,0.9)]' },
];

export const PatternMasterGame: React.FC<GameShellProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, recordGameFinish, requestRewardedAd } = useGameStore();
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('pattern-master', state.stageProgress, state.currentBlockStage)
  );
  const targetRounds = Math.min(8, 3 + Math.ceil(stage / 2));
  const [sequence, setSequence] = useState<number[]>([]);
  const [inputIdx, setInputIdx] = useState(0);
  const [activePad, setActivePad] = useState<number | null>(null);
  const [playingBack, setPlayingBack] = useState(false);
  const [round, setRound] = useState(1);
  const [status, setStatus] = useState<'idle' | 'playing' | 'won' | 'lost'>('idle');
  const timersRef = useRef<number[]>([]);

  useEffect(() => () => timersRef.current.forEach((t) => window.clearTimeout(t)), []);

  const playSequence = (seq: number[]) => {
    timersRef.current.forEach((t) => window.clearTimeout(t));
    timersRef.current = [];
    setPlayingBack(true);
    seq.forEach((pad, i) => {
      const t1 = window.setTimeout(() => {
        setActivePad(pad);
        sfx.note(pad);
      }, i * 620 + 250);
      const t2 = window.setTimeout(() => {
        setActivePad(null);
      }, i * 620 + 560);
      timersRef.current.push(t1, t2);
    });
    const end = window.setTimeout(() => setPlayingBack(false), seq.length * 620 + 320);
    timersRef.current.push(end);
  };

  const startRound = (nextRound = 1, baseSeq: number[] = [], nextStage = stage) => {
    const startLen = Math.min(5, 2 + Math.ceil(nextStage / 2));
    const seq =
      baseSeq.length === 0
        ? Array.from({ length: startLen }, () => Math.floor(Math.random() * 4))
        : [...baseSeq, Math.floor(Math.random() * 4)];
    setStage(nextStage);
    setRound(nextRound);
    setSequence(seq);
    setInputIdx(0);
    setStatus('playing');
    playSequence(seq);
  };

  const handlePad = (idx: number) => {
    if (status !== 'playing' || playingBack) return;
    setActivePad(idx);
    sfx.note(idx);
    window.setTimeout(() => setActivePad(null), 180);

    if (idx !== sequence[inputIdx]) {
      setStatus('lost');
      sfx.gameOver();
      return;
    }
    const nextIdx = inputIdx + 1;
    if (nextIdx >= sequence.length) {
      if (round >= targetRounds) {
        setStatus('won');
        sfx.victory();
        recordGameFinish({
          gameId: 'pattern-master',
          stage,
          score: stage * 200 + round * 220,
          stars: 3,
          outcome: 'victory',
          coinsEarned: 90 + stage * 15,
          xpEarned: 100 + stage * 15,
          durationSec: 35,
        });
      } else {
        window.setTimeout(() => startRound(round + 1, sequence, stage), 500);
      }
    } else {
      setInputIdx(nextIdx);
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#0d2b52] via-[#091834] to-[#040a18]">
      <header className="px-3 pt-3 pb-2 flex items-center justify-between border-b border-cyan-400/20">
        <button type="button" onClick={onExitHome} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="font-display text-sm font-extrabold text-white">Pattern Master · Lv.{stage}</h1>
          <p className="text-[10px] text-cyan-300">Round {round} / {targetRounds} · Length {sequence.length}</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-cyan-300">
          <Palette className="w-4 h-4" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center gap-6 px-5">
        <p className="text-xs font-bold text-cyan-100/90">
          {status === 'idle'
            ? 'Watch the glowing pattern and repeat it!'
            : playingBack
              ? 'Watch carefully...'
              : `Your turn (${inputIdx}/${sequence.length})`}
        </p>

        <div className="grid grid-cols-2 gap-4 w-full max-w-[270px]">
          {PAD_COLORS.map((p, idx) => (
            <button
              key={p.name}
              type="button"
              onClick={() => handlePad(idx)}
              className={`h-28 rounded-3xl bg-gradient-to-br border-2 border-white/30 transition active:scale-95 cursor-pointer ${p.bg} ${
                activePad === idx ? `scale-105 brightness-150 ${p.glow}` : 'opacity-80'
              }`}
            >
              <span className="font-display text-sm font-extrabold text-white drop-shadow">
                {p.name}
              </span>
            </button>
          ))}
        </div>

        {status === 'idle' ? (
          <button type="button" onClick={() => startRound(1)} className="px-8 h-12 rounded-2xl zyntra-btn-emerald font-display font-extrabold text-base flex items-center gap-2">
            <Play className="w-5 h-5 fill-current" /> START
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              requestRewardedAd({
                placement: 'Replay Pattern',
                rewardLabel: 'Replay Sequence',
                onVerified: () => playSequence(sequence),
              })
            }
            className="px-5 h-10 rounded-xl zyntra-btn-gold text-xs font-extrabold flex items-center gap-1.5"
          >
            <Lightbulb className="w-4 h-4" /> Replay Pattern (Ad)
          </button>
        )}
      </main>

      <AdBanner placement="Pattern Master" compact />

      {status === 'won' && (
        <VictoryModal
          title={`Pattern Lv.${stage} Victory!`}
          score={stage * 200 + round * 220}
          bestScore={Math.max(state.bestScores['pattern-master'] ?? 0, stage * 200 + round * 220)}
          stars={3}
          coinsEarned={90 + stage * 15}
          xpEarned={100 + stage * 15}
          onClaimNormal={() => {}}
          onClaimTriple={() => {}}
          onNextStage={() => startRound(1, [], stage + 1)}
          onHome={onExitHome}
        />
      )}
      {status === 'lost' && (
        <GameOverModal
          score={(round - 1) * 250}
          bestScore={state.bestScores['pattern-master'] ?? 0}
          continueCoinCost={150}
          onContinueWithAd={() =>
            requestRewardedAd({
              placement: 'Pattern Retry',
              rewardLabel: 'Replay Round',
              onVerified: () => {
                setInputIdx(0);
                setStatus('playing');
                playSequence(sequence);
              },
            })
          }
          onContinueWithCoins={() => {
            setInputIdx(0);
            setStatus('playing');
            playSequence(sequence);
          }}
          onRetry={() => startRound(1)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

const TILE_ICONS = ['💎', '🔥', '⭐', '🍀', '👑', '⚡', '🌙', '🎯', '🏆', '🚀'];

interface TilePiece {
  id: number;
  kind: number;
  removed: boolean;
}

function makeTileDeck(stage: number): TilePiece[] {
  const kindCount = Math.min(TILE_ICONS.length, stage <= 2 ? 6 : stage <= 5 ? 8 : 10);
  const pool: number[] = [];
  for (let kind = 0; kind < kindCount; kind++) {
    for (let k = 0; k < 3; k++) pool.push(kind);
  }
  const shuffled = seededShuffle(pool, makeSeededRng(stage * 947 + 23));
  return shuffled.map((kind, id) => ({ id, kind, removed: false }));
}

export const TileMatchGame: React.FC<GameShellProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, recordGameFinish, requestRewardedAd } = useGameStore();
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('tile-match', state.stageProgress, state.currentBlockStage)
  );
  const [tiles, setTiles] = useState<TilePiece[]>(() => makeTileDeck(stage));
  const [tray, setTray] = useState<TilePiece[]>([]);
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');

  const reset = (nextStage = stage) => {
    setStage(nextStage);
    setTiles(makeTileDeck(nextStage));
    setTray([]);
    setScore(0);
    setStatus('playing');
  };

  const pickTile = (tile: TilePiece) => {
    if (status !== 'playing' || tile.removed || tray.length >= 7) return;
    sfx.flip();
    const updatedTiles = tiles.map((t) => (t.id === tile.id ? { ...t, removed: true } : t));
    let nextTray = [...tray, tile];
    const same = nextTray.filter((t) => t.kind === tile.kind);
    let nextScore = score;
    if (same.length === 3) {
      nextTray = nextTray.filter((t) => t.kind !== tile.kind);
      nextScore += 150;
      sfx.clear(2);
    }
    setTiles(updatedTiles);
    setTray(nextTray);
    setScore(nextScore);

    if (updatedTiles.every((t) => t.removed)) {
      setStatus('won');
      sfx.victory();
      recordGameFinish({
        gameId: 'tile-match',
        stage,
        score: nextScore,
        stars: 3,
        outcome: 'victory',
        coinsEarned: 80 + stage * 15,
        xpEarned: 95 + stage * 15,
        durationSec: 45,
      });
    } else if (nextTray.length >= 7) {
      setStatus('lost');
      sfx.gameOver();
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#3d1547] via-[#1c0a24] to-[#0a0410]">
      <header className="px-3 pt-3 pb-2 flex items-center justify-between border-b border-fuchsia-400/20">
        <button type="button" onClick={onExitHome} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="font-display text-sm font-extrabold text-white">Tile Match · Lv.{stage}</h1>
          <p className="text-[10px] text-fuchsia-300">{tiles.length} tiles · Score {score}</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-fuchsia-300">
          <Palette className="w-4 h-4" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-5">
        <div className="grid grid-cols-6 gap-2 max-w-[340px]">
          {tiles.map((t) => (
            <button
              key={t.id}
              type="button"
              disabled={t.removed}
              onClick={() => pickTile(t)}
              className={`w-12 h-14 rounded-xl border text-xl flex items-center justify-center transition ${
                t.removed
                  ? 'opacity-0 pointer-events-none'
                  : 'bg-gradient-to-b from-fuchsia-100 to-violet-200 border-white shadow-[0_4px_0_#581c87] active:translate-y-0.5 cursor-pointer'
              }`}
            >
              {TILE_ICONS[t.kind]}
            </button>
          ))}
        </div>

        {/* 7-slot Matching Tray */}
        <div className="w-full max-w-[340px] rounded-2xl bg-black/45 border-2 border-amber-300/45 p-2 flex items-center justify-center gap-1.5 min-h-[62px]">
          {Array.from({ length: 7 }).map((_, i) => (
            <div
              key={i}
              className="w-10 h-11 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center text-lg"
            >
              {tray[i] ? TILE_ICONS[tray[i].kind] : ''}
            </div>
          ))}
        </div>
      </main>

      <div className="px-4 pb-2 flex gap-2">
        <button type="button" onClick={() => reset(stage)} className="flex-1 h-11 rounded-xl bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-1.5">
          <RotateCcw className="w-4 h-4" /> Restart
        </button>
        <button
          type="button"
          onClick={() =>
            requestRewardedAd({
              placement: 'Tile Clear Tray',
              rewardLabel: 'Pop 2 Tiles from Tray',
              onVerified: () => {
                const popped = tray.slice(-2);
                setTray(tray.slice(0, -2));
                setTiles((prev) =>
                  prev.map((t) => (popped.some((p) => p.id === t.id) ? { ...t, removed: false } : t))
                );
              },
            })
          }
          className="flex-1 h-11 rounded-xl zyntra-btn-gold text-xs font-extrabold flex items-center justify-center gap-1.5"
        >
          <Sparkles className="w-4 h-4" /> Clear 2 (Ad)
        </button>
      </div>
      <AdBanner placement="Tile Match" compact />

      {status === 'won' && (
        <VictoryModal
          title={`Tile Match Lv.${stage} Clear!`}
          score={score}
          bestScore={Math.max(state.bestScores['tile-match'] ?? 0, score)}
          stars={3}
          coinsEarned={80 + stage * 15}
          xpEarned={95 + stage * 15}
          onClaimNormal={() => {}}
          onClaimTriple={() => {}}
          onNextStage={() => reset(stage + 1)}
          onHome={onExitHome}
        />
      )}
      {status === 'lost' && (
        <GameOverModal
          score={score}
          bestScore={state.bestScores['tile-match'] ?? 0}
          continueCoinCost={200}
          onContinueWithAd={() =>
            requestRewardedAd({
              placement: 'Tile Match Continue',
              rewardLabel: 'Free Tray Space',
              onVerified: () => {
                setTray(tray.slice(0, 4));
                setStatus('playing');
              },
            })
          }
          onContinueWithCoins={() => {
            setTray(tray.slice(0, 4));
            setStatus('playing');
          }}
          onRetry={() => reset(stage)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

export const NumberConnectGame: React.FC<GameShellProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, recordGameFinish } = useGameStore();
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('number-connect', state.stageProgress, state.currentBlockStage)
  );
  const [size, setSize] = useState<number>(() => (stage >= 3 ? 5 : 4));
  const [nums, setNums] = useState<number[]>(() => {
    const s = stage >= 3 ? 5 : 4;
    const arr = Array.from({ length: s * s }, (_, i) => i + 1);
    return seededShuffle(arr, makeSeededRng(stage * 419 + 17));
  });
  const [nextNum, setNextNum] = useState(1);
  const [elapsed, setElapsed] = useState(0);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (won) return;
    const t = window.setInterval(() => setElapsed((e) => e + 1), 1000);
    return () => window.clearInterval(t);
  }, [won]);

  const startStage = (nextStage = stage) => {
    const nextSize = nextStage >= 3 ? 5 : 4;
    const total = nextSize * nextSize;
    const arr = Array.from({ length: total }, (_, i) => i + 1);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    setStage(nextStage);
    setSize(nextSize);
    setNums(arr);
    setNextNum(1);
    setElapsed(0);
    setWon(false);
  };

  const handleTap = (val: number) => {
    if (won) return;
    if (val !== nextNum) {
      sfx.invalid();
      return;
    }
    sfx.place();
    const total = size * size;
    if (val === total) {
      const finalScore = Math.max(200, 1200 - elapsed * 10);
      setWon(true);
      sfx.victory();
      recordGameFinish({
        gameId: 'number-connect',
        stage,
        score: finalScore,
        stars: elapsed <= 30 ? 3 : elapsed <= 50 ? 2 : 1,
        outcome: 'victory',
        coinsEarned: 80 + stage * 10,
        xpEarned: 90 + stage * 10,
        durationSec: elapsed,
      });
    } else {
      setNextNum(val + 1);
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#0c362e] via-[#071f1b] to-[#040f0e]">
      <header className="px-3 pt-3 pb-2 flex items-center justify-between border-b border-emerald-400/20">
        <button type="button" onClick={onExitHome} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <h1 className="font-display text-sm font-extrabold text-white">Number Connect · L{stage}</h1>
          <p className="text-[10px] text-emerald-300">Tap 1 → {size * size} in order</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center text-emerald-300">
          <Palette className="w-4 h-4" />
        </button>
      </header>

      <div className="px-4 py-2 flex justify-between text-xs font-bold tabular-nums">
        <span className="text-amber-300">Next: {nextNum}</span>
        <span className="text-cyan-200">Time: {elapsed}s</span>
      </div>

      <main className="flex-1 flex items-center justify-center px-4">
        <div
          className="grid gap-2 w-full max-w-[330px]"
          style={{ gridTemplateColumns: `repeat(${size}, minmax(0, 1fr))` }}
        >
          {nums.map((n) => {
            const done = n < nextNum;
            return (
              <button
                key={n}
                type="button"
                onClick={() => handleTap(n)}
                className={`aspect-square rounded-2xl font-display font-extrabold text-xl border transition active:scale-95 cursor-pointer ${
                  done
                    ? 'bg-emerald-500/25 border-emerald-300/60 text-emerald-200'
                    : 'bg-[#103830] border-emerald-300/25 text-white hover:bg-[#165246]'
                }`}
              >
                {n}
              </button>
            );
          })}
        </div>
      </main>

      <div className="px-4 pb-2">
        <button type="button" onClick={() => startStage(stage)} className="w-full h-11 rounded-xl bg-white/10 text-white text-xs font-bold flex items-center justify-center gap-1.5">
          <RotateCcw className="w-4 h-4" /> Shuffle Grid
        </button>
      </div>
      <AdBanner placement="Number Connect" compact />

      {won && (
        <VictoryModal
          title={`Number Connect L${stage} Clear!`}
          score={Math.max(200, 1200 - elapsed * 10)}
          bestScore={Math.max(state.bestScores['number-connect'] ?? 0, Math.max(200, 1200 - elapsed * 10))}
          stars={elapsed <= 30 ? 3 : elapsed <= 50 ? 2 : 1}
          coinsEarned={80 + stage * 10}
          xpEarned={90 + stage * 10}
          onClaimNormal={() => {}}
          onClaimTriple={() => {}}
          onNextStage={() => startStage(stage + 1)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
