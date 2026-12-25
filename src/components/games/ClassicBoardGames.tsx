import React, { useEffect, useState } from 'react';
import { ChevronLeft, Palette, RotateCcw } from 'lucide-react';
import { GAME_ASSETS } from '../../game/assets';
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

// 1. NUMBER PUZZLE (15-Puzzle)
function makeShuffledSliding(): number[] {
  const arr = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 0];
  let empty = 15;
  for (let i = 0; i < 65; i++) {
    const r = Math.floor(empty / 4);
    const c = empty % 4;
    const neighbors: number[] = [];
    if (r > 0) neighbors.push(empty - 4);
    if (r < 3) neighbors.push(empty + 4);
    if (c > 0) neighbors.push(empty - 1);
    if (c < 3) neighbors.push(empty + 1);
    const pick = neighbors[Math.floor(Math.random() * neighbors.length)];
    [arr[empty], arr[pick]] = [arr[pick], arr[empty]];
    empty = pick;
  }
  return arr;
}

export const NumberPuzzleGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('number-puzzle');
  const [tiles, setTiles] = useState<number[]>(() => makeShuffledSliding());
  const [moves, setMoves] = useState(0);
  const [seconds, setSeconds] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (paused || won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [paused, won]);

  const slide = (idx: number) => {
    if (won || !canSlideTile(tiles, idx, 4)) return;
    const emptyIdx = tiles.indexOf(0);
    const next = [...tiles];
    [next[idx], next[emptyIdx]] = [next[emptyIdx], next[idx]];
    setTiles(next);
    setMoves((m) => m + 1);
    sfx.place(theme.soundProfile);
    if (isSlidingSolved(next)) {
      const score = Math.max(150, 900 - moves * 6 - seconds * 2);
      recordGameFinish({
        gameId: 'number-puzzle',
        stage: 1,
        score,
        stars: moves <= 60 ? 3 : 2,
        outcome: 'victory',
        coinsEarned: 65,
        xpEarned: 75,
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
          <p className="font-display text-base font-extrabold text-white">Number Puzzle</p>
          <p className="font-mono text-xs text-indigo-200 tabular-nums">Moves {moves} · {seconds}s</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Number Puzzle Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-indigo-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-5">
        <div className="w-full max-w-[324px] aspect-square rounded-2xl p-2 grid grid-cols-4 grid-rows-4 gap-2 border-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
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
            setTiles(makeShuffledSliding());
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
          title="Order Restored!"
          score={Math.max(150, 900 - moves * 6 - seconds * 2)}
          bestScore={Math.max(state.bestScores['number-puzzle'] ?? 0, 150)}
          stars={moves <= 60 ? 3 : 2}
          coinsEarned={65}
          xpEarned={75}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(75)}
          onNextStage={() => {
            setTiles(makeShuffledSliding());
            setMoves(0);
            setSeconds(0);
            setWon(false);
          }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 2. MATCH 3
const M3_SIZE = 6;
const M3_TARGET = 320;
const M3_GLYPHS = ['◆', '●', '▲', '★', '⬟'];

function makeM3Grid(): number[][] {
  const g = Array.from({ length: M3_SIZE }, () =>
    Array.from({ length: M3_SIZE }, () => Math.floor(Math.random() * 5))
  );
  // Clear accidental starter runs
  for (let pass = 0; pass < 3; pass++) {
    const matches = findMatch3Cells(g);
    for (const [r, c] of matches) g[r][c] = Math.floor(Math.random() * 5);
  }
  return g;
}

export const Match3Game: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('match-3');
  const [grid, setGrid] = useState<number[][]>(() => makeM3Grid());
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [score, setScore] = useState(0);
  const [movesLeft, setMovesLeft] = useState(18);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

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
          cur[r][c] = kept[M3_SIZE - 1 - r] ?? Math.floor(Math.random() * 5);
        }
      }
    }
    const nextScore = accScore + gained;
    setGrid(cur);
    setScore(nextScore);
    if (gained > 0) sfx.clear(gained >= 100 ? 2 : 1, theme.soundProfile);
    if (nextScore >= M3_TARGET) {
      recordGameFinish({
        gameId: 'match-3',
        stage: 1,
        score: nextScore,
        stars: nextScore >= 460 ? 3 : 2,
        outcome: 'victory',
        coinsEarned: 85,
        xpEarned: 95,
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
          <p className="font-display text-base font-extrabold text-white">Match 3</p>
          <p className="font-mono text-xs text-rose-200 tabular-nums">
            {score}/{M3_TARGET} · Moves {movesLeft}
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
            setGrid(makeM3Grid());
            setScore(0);
            setMovesLeft(18);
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
          title="Gem Cascade!"
          score={score}
          bestScore={Math.max(state.bestScores['match-3'] ?? 0, score)}
          stars={score >= 460 ? 3 : 2}
          coinsEarned={85}
          xpEarned={95}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(95)}
          onNextStage={() => {
            setGrid(makeM3Grid());
            setScore(0);
            setMovesLeft(18);
            setWon(false);
          }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 3. JIGSAW (3x3 Image Tile Swap)
function shuffledNine(): number[] {
  const arr = [0, 1, 2, 3, 4, 5, 6, 7, 8];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.every((v, i) => v === i)) [arr[0], arr[1]] = [arr[1], arr[0]];
  return arr;
}

export const JigsawGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('jigsaw');
  const [imageIdx, setImageIdx] = useState(0);
  const images = [GAME_ASSETS.avatarRoyal, GAME_ASSETS.treasureChest];
  const [pieces, setPieces] = useState<number[]>(() => shuffledNine());
  const [selected, setSelected] = useState<number | null>(null);
  const [swaps, setSwaps] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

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
    setPieces(next);
    setSelected(null);
    setSwaps((s) => s + 1);
    sfx.place(theme.soundProfile);
    if (next.every((v, i) => v === i)) {
      const score = Math.max(200, 750 - swaps * 15);
      recordGameFinish({
        gameId: 'jigsaw',
        stage: imageIdx + 1,
        score,
        stars: swaps <= 12 ? 3 : 2,
        outcome: 'victory',
        coinsEarned: 75,
        xpEarned: 80,
        durationSec: 30,
      });
      sfx.victory();
      setWon(true);
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Jigsaw" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Jigsaw</p>
          <p className="font-mono text-xs text-amber-200 tabular-nums">Swaps: {swaps}</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Jigsaw Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-amber-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-xs text-violet-200/80">Tap two tiles to swap and restore the royal crest.</p>
        <div className="w-full max-w-[324px] aspect-square rounded-2xl p-1.5 grid grid-cols-3 grid-rows-3 gap-1 border-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
          {pieces.map((pieceVal, idx) => {
            const origRow = Math.floor(pieceVal / 3);
            const origCol = pieceVal % 3;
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
                  backgroundSize: '300% 300%',
                  backgroundPosition: `${origCol * 50}% ${origRow * 50}%`,
                }}
              />
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => {
            setPieces(shuffledNine());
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
          title="Mosaic Complete!"
          score={Math.max(200, 750 - swaps * 15)}
          bestScore={Math.max(state.bestScores.jigsaw ?? 0, 200)}
          stars={swaps <= 12 ? 3 : 2}
          coinsEarned={75}
          xpEarned={80}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(80)}
          onNextStage={() => {
            setImageIdx((i) => (i + 1) % images.length);
            setPieces(shuffledNine());
            setSwaps(0);
            setWon(false);
          }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 4. MEMORY CARDS
const SYMBOLS = ['👑', '💎', '🔥', '⚡', '🌙', '🍀', '🛡️', '🎯'];

function buildDeck(): Array<{ id: number; sym: string; matched: boolean }> {
  const doubled = [...SYMBOLS, ...SYMBOLS];
  for (let i = doubled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [doubled[i], doubled[j]] = [doubled[j], doubled[i]];
  }
  return doubled.map((sym, id) => ({ id, sym, matched: false }));
}

export const MemoryCardsGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('memory');
  const [deck, setDeck] = useState(() => buildDeck());
  const [flipped, setFlipped] = useState<number[]>([]);
  const [moves, setMoves] = useState(0);
  const [locked, setLocked] = useState(false);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  const handleFlip = (idx: number) => {
    if (locked || won || deck[idx].matched || flipped.includes(idx)) return;
    sfx.flip();
    const nextFlipped = [...flipped, idx];
    setFlipped(nextFlipped);

    if (nextFlipped.length === 2) {
      setMoves((m) => m + 1);
      setLocked(true);
      const [a, b] = nextFlipped;
      if (deck[a].sym === deck[b].sym) {
        const nextDeck = deck.map((c, i) => (i === a || i === b ? { ...c, matched: true } : c));
        setDeck(nextDeck);
        setFlipped([]);
        setLocked(false);
        sfx.clear(1, theme.soundProfile);
        if (nextDeck.every((c) => c.matched)) {
          const score = Math.max(180, 900 - moves * 20);
          recordGameFinish({
            gameId: 'memory',
            stage: 1,
            score,
            stars: moves <= 14 ? 3 : 2,
            outcome: 'victory',
            coinsEarned: 65,
            xpEarned: 70,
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
          <p className="font-display text-base font-extrabold text-white">Memory Cards</p>
          <p className="font-mono text-xs text-pink-200 tabular-nums">Moves: {moves}</p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Memory Cards Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-pink-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-5">
        <div className="w-full max-w-[330px] aspect-square grid grid-cols-4 grid-rows-4 gap-2.5">
          {deck.map((card, i) => {
            const show = card.matched || flipped.includes(i);
            return (
              <button
                key={card.id}
                type="button"
                onClick={() => handleFlip(i)}
                aria-label={show ? `Card ${card.sym}` : `Hidden card ${i + 1}`}
                className={`rounded-2xl border-2 flex items-center justify-center text-2xl transition-transform duration-150 ${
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
            setDeck(buildDeck());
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
          title="All Pairs Matched!"
          score={Math.max(180, 900 - moves * 20)}
          bestScore={Math.max(state.bestScores.memory ?? 0, 180)}
          stars={moves <= 14 ? 3 : 2}
          coinsEarned={65}
          xpEarned={70}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(70)}
          onNextStage={() => {
            setDeck(buildDeck());
            setFlipped([]);
            setMoves(0);
            setWon(false);
          }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
