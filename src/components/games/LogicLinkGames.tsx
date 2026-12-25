import React, { useState } from 'react';
import { ChevronLeft, Palette, RotateCcw } from 'lucide-react';
import { extractWordFromLine } from '../../game/logic/miniPuzzles';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ExitDialog } from '../Dialogs';
import { VictoryModal } from '../OutcomeModal';

interface CommonProps {
  onExitHome: () => void;
  onOpenThemeShop: () => void;
}

// 1. WORD SEARCH
const WS_GRID: string[][] = [
  ['Z', 'Y', 'N', 'T', 'R', 'A', 'K'],
  ['G', 'O', 'L', 'D', 'M', 'P', 'R'],
  ['E', 'S', 'T', 'A', 'R', 'X', 'U'],
  ['M', 'A', 'G', 'I', 'C', 'Q', 'B'],
  ['C', 'U', 'B', 'E', 'S', 'W', 'Y'],
  ['L', 'I', 'N', 'E', 'D', 'V', 'N'],
  ['P', 'U', 'Z', 'Z', 'L', 'E', 'S'],
];
const WS_WORDS = ['ZYNTRA', 'GOLD', 'STAR', 'MAGIC', 'CUBES', 'LINE', 'PUZZLES'];

export const WordSearchGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp, pushToast } = useGameStore();
  const theme = getSelectedTheme('word-search');
  const [start, setStart] = useState<[number, number] | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [foundCells, setFoundCells] = useState<Set<string>>(new Set());
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  const handleTap = (r: number, c: number) => {
    if (won) return;
    if (!start) {
      setStart([r, c]);
      sfx.click();
      return;
    }
    const res = extractWordFromLine(WS_GRID, start, [r, c]);
    setStart(null);
    if (!res) {
      sfx.invalid();
      return;
    }
    const rev = res.word.split('').reverse().join('');
    const matched = WS_WORDS.find((w) => (w === res.word || w === rev) && !foundWords.includes(w));
    if (matched) {
      const nextWords = [...foundWords, matched];
      const nextCells = new Set(foundCells);
      for (const [cr, cc] of res.coords) nextCells.add(`${cr},${cc}`);
      setFoundWords(nextWords);
      setFoundCells(nextCells);
      sfx.clear(1, theme.soundProfile);
      pushToast('Word Found!', matched, 'info');
      if (nextWords.length === WS_WORDS.length) {
        recordGameFinish({
          gameId: 'word-search',
          stage: 1,
          score: 700,
          stars: 3,
          outcome: 'victory',
          coinsEarned: 75,
          xpEarned: 80,
          durationSec: 40,
        });
        sfx.victory();
        setWon(true);
      }
    } else {
      sfx.invalid();
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Word Search" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Word Search</p>
          <p className="font-mono text-xs text-emerald-200 tabular-nums">
            Found {foundWords.length}/{WS_WORDS.length}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Word Search Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-emerald-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-3.5">
        <p className="text-xs text-emerald-100/80">Tap the first letter and last letter of each hidden word.</p>
        <div className="w-full max-w-[336px] aspect-square rounded-2xl p-2 grid grid-cols-7 grid-rows-7 gap-1 border-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
          {WS_GRID.map((row, r) =>
            row.map((ch, c) => {
              const key = `${r},${c}`;
              const isStart = start?.[0] === r && start?.[1] === c;
              const isFound = foundCells.has(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTap(r, c)}
                  className={`rounded-lg font-display font-bold text-base transition ${
                    isStart
                      ? 'bg-amber-400 text-slate-950'
                      : isFound
                        ? 'bg-emerald-500 text-slate-950'
                        : 'text-white'
                  }`}
                  style={{ background: isStart || isFound ? undefined : theme.cellEmptyBg }}
                >
                  {ch}
                </button>
              );
            })
          )}
        </div>
        <div className="flex flex-wrap justify-center gap-2 text-xs font-bold">
          {WS_WORDS.map((w) => (
            <span
              key={w}
              className={foundWords.includes(w) ? 'line-through text-emerald-400' : 'text-violet-100'}
            >
              {w}
            </span>
          ))}
        </div>
      </main>
      <AdBanner placement="Word Search Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title="All Words Found!"
          score={700}
          bestScore={Math.max(state.bestScores['word-search'] ?? 0, 700)}
          stars={3}
          coinsEarned={75}
          xpEarned={80}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(80)}
          onNextStage={() => { setFoundWords([]); setFoundCells(new Set()); setStart(null); setWon(false); }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 2. CONNECT DOTS
const DOT_ENDPOINTS: Array<{ color: string; pair: [[number, number], [number, number]] }> = [
  { color: '#ef4444', pair: [[0, 0], [4, 0]] },
  { color: '#38bdf8', pair: [[0, 2], [4, 2]] },
  { color: '#10b981', pair: [[0, 4], [4, 4]] },
  { color: '#f59e0b', pair: [[2, 1], [2, 3]] },
];

export const ConnectDotsGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('connect-dots');
  const [selectedPair, setSelectedPair] = useState<number | null>(null);
  const [connected, setConnected] = useState<number[]>([]);
  const [paths, setPaths] = useState<Record<string, string>>({});
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  const endpointAt = (r: number, c: number) =>
    DOT_ENDPOINTS.findIndex((d) =>
      d.pair.some(([pr, pc]) => pr === r && pc === c)
    );

  const handleCell = (r: number, c: number) => {
    if (won) return;
    const ep = endpointAt(r, c);
    if (ep !== -1) {
      if (selectedPair === null) {
        setSelectedPair(ep);
        sfx.click();
        return;
      }
      if (selectedPair === ep && !connected.includes(ep)) {
        const nextConnected = [...connected, ep];
        setConnected(nextConnected);
        setSelectedPair(null);
        sfx.clear(1, theme.soundProfile);
        if (nextConnected.length === DOT_ENDPOINTS.length) {
          recordGameFinish({
            gameId: 'connect-dots',
            stage: 1,
            score: 650,
            stars: 3,
            outcome: 'victory',
            coinsEarned: 75,
            xpEarned: 85,
            durationSec: 25,
          });
          sfx.victory();
          setWon(true);
        }
        return;
      }
      setSelectedPair(ep);
      return;
    }
    if (selectedPair !== null) {
      setPaths((prev) => ({
        ...prev,
        [`${r},${c}`]: DOT_ENDPOINTS[selectedPair].color,
      }));
      sfx.click();
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Connect Dots" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Connect Dots</p>
          <p className="font-mono text-xs text-sky-200 tabular-nums">
            Pairs {connected.length}/{DOT_ENDPOINTS.length}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Connect Dots Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-sky-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-xs text-sky-100/80">Tap a colored dot, draw its path, and tap the matching dot.</p>
        <div className="w-full max-w-[320px] aspect-square rounded-2xl p-2 grid grid-cols-5 grid-rows-5 gap-1.5 border-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
          {Array.from({ length: 25 }).map((_, i) => {
            const r = Math.floor(i / 5);
            const c = i % 5;
            const ep = endpointAt(r, c);
            const pathColor = paths[`${r},${c}`];
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleCell(r, c)}
                aria-label={`Grid cell ${r + 1},${c + 1}`}
                className="rounded-xl flex items-center justify-center"
                style={{
                  background: pathColor ? `${pathColor}55` : theme.cellEmptyBg,
                }}
              >
                {ep !== -1 && (
                  <span
                    className={`w-8 h-8 rounded-full border-2 border-white zyntra-block-bevel ${
                      selectedPair === ep ? 'scale-110 ring-2 ring-amber-300' : ''
                    }`}
                    style={{ background: DOT_ENDPOINTS[ep].color }}
                  />
                )}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={() => { setPaths({}); setConnected([]); setSelectedPair(null); setWon(false); }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Clear Paths
        </button>
      </main>
      <AdBanner placement="Connect Dots Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title="All Pairs Linked!"
          score={650}
          bestScore={Math.max(state.bestScores['connect-dots'] ?? 0, 650)}
          stars={3}
          coinsEarned={75}
          xpEarned={85}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(85)}
          onNextStage={() => { setPaths({}); setConnected([]); setSelectedPair(null); setWon(false); }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};

// 3. MAHJONG SOLITAIRE
const MAHJONG_GLYPHS = ['🀇', '🀈', '🀉', '🀐', '🀑', '🀙', '🀚', '🀀'];

function makeMahjongBoard(): Array<{ id: number; glyph: string; removed: boolean }> {
  const list = [...MAHJONG_GLYPHS, ...MAHJONG_GLYPHS];
  for (let i = list.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [list[i], list[j]] = [list[j], list[i]];
  }
  return list.map((glyph, id) => ({ id, glyph, removed: false }));
}

export const MahjongGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('mahjong');
  const [tiles, setTiles] = useState(() => makeMahjongBoard());
  const [selected, setSelected] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  const handleTap = (idx: number) => {
    if (won || tiles[idx].removed) return;
    if (selected === null) {
      setSelected(idx);
      sfx.click(theme.soundProfile);
      return;
    }
    if (selected === idx) {
      setSelected(null);
      return;
    }
    if (tiles[selected].glyph === tiles[idx].glyph) {
      const next = tiles.map((t, i) => (i === selected || i === idx ? { ...t, removed: true } : t));
      setTiles(next);
      setSelected(null);
      sfx.clear(1, theme.soundProfile);
      if (next.every((t) => t.removed)) {
        recordGameFinish({
          gameId: 'mahjong',
          stage: 1,
          score: 880,
          stars: 3,
          outcome: 'victory',
          coinsEarned: 95,
          xpEarned: 110,
          durationSec: 40,
        });
        sfx.victory();
        setWon(true);
      }
    } else {
      sfx.invalid();
      setSelected(idx);
    }
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button type="button" onClick={() => setPaused(true)} aria-label="Pause Mahjong" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white">
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-base font-extrabold text-white">Mahjong</p>
          <p className="font-mono text-xs text-amber-200 tabular-nums">
            Tiles Left: {tiles.filter((t) => !t.removed).length}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Mahjong Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-amber-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-5">
        <p className="text-xs text-emerald-100/80">Match identical imperial tiles to clear the sanctuary.</p>
        <div className="w-full max-w-[330px] rounded-2xl p-3 grid grid-cols-4 gap-2.5 border-2" style={{ background: theme.boardBg, borderColor: theme.boardBorder }}>
          {tiles.map((tile, i) => (
            <button
              key={tile.id}
              type="button"
              disabled={tile.removed}
              onClick={() => handleTap(i)}
              aria-label={tile.removed ? 'Removed tile' : `Mahjong tile ${tile.glyph}`}
              className={`h-16 rounded-xl text-3xl flex items-center justify-center border-2 transition ${
                tile.removed
                  ? 'opacity-0 pointer-events-none'
                  : selected === i
                    ? 'bg-amber-100 border-amber-400 scale-105 text-slate-900'
                    : 'bg-[#fef9e7] border-amber-900/40 text-slate-900 zyntra-block-bevel'
              }`}
            >
              {tile.glyph}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() => { setTiles(makeMahjongBoard()); setSelected(null); setWon(false); }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> New Deal
        </button>
      </main>
      <AdBanner placement="Mahjong Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title="Imperial Victory!"
          score={880}
          bestScore={Math.max(state.bestScores.mahjong ?? 0, 880)}
          stars={3}
          coinsEarned={95}
          xpEarned={110}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(110)}
          onNextStage={() => { setTiles(makeMahjongBoard()); setSelected(null); setWon(false); }}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
