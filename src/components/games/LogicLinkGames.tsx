import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Palette, RotateCcw } from 'lucide-react';
import { getCurrentLevelForGame } from '../../game/gameSelection';
import {
  generateConnectDotsLevel,
  generateMahjongLevel,
  generateWordSearchLevel,
} from '../../game/logic/levelProgression';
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

// 1. WORD SEARCH (8 themed word banks, growing grids, diagonals unlocked at Lv.3+)
export const WordSearchGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp, pushToast } = useGameStore();
  const theme = getSelectedTheme('word-search');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('word-search', state.stageProgress, state.currentBlockStage)
  );
  const level = useMemo(() => generateWordSearchLevel(stage), [stage]);

  const [start, setStart] = useState<[number, number] | null>(null);
  const [foundWords, setFoundWords] = useState<string[]>([]);
  const [foundCells, setFoundCells] = useState<Set<string>>(new Set());
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setStart(null);
    setFoundWords([]);
    setFoundCells(new Set());
    setWon(false);
  }, [level]);

  const rewardCoins = 65 + stage * 12;
  const rewardXp = 80 + stage * 12;

  const handleTap = (r: number, c: number) => {
    if (won) return;
    if (!start) {
      setStart([r, c]);
      sfx.click();
      return;
    }
    const res = extractWordFromLine(level.grid, start, [r, c]);
    setStart(null);
    if (!res) {
      sfx.invalid();
      return;
    }
    const rev = res.word.split('').reverse().join('');
    const matched = level.words.find((w) => (w === res.word || w === rev) && !foundWords.includes(w));
    if (matched) {
      const nextWords = [...foundWords, matched];
      const nextCells = new Set(foundCells);
      for (const [cr, cc] of res.coords) nextCells.add(`${cr},${cc}`);
      setFoundWords(nextWords);
      setFoundCells(nextCells);
      sfx.clear(1, theme.soundProfile);
      pushToast('Word Found!', matched, 'info');
      if (nextWords.length === level.words.length) {
        const score = 680 + stage * 80;
        recordGameFinish({
          gameId: 'word-search',
          stage,
          score,
          stars: 3,
          outcome: 'victory',
          coinsEarned: rewardCoins,
          xpEarned: rewardXp,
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
          <p className="font-display text-base font-extrabold text-white">
            Words · Lv.{stage}
          </p>
          <p className="font-mono text-xs text-emerald-200 tabular-nums">
            {level.themeName} · {foundWords.length}/{level.words.length}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Word Search Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-emerald-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-3">
        <p className="text-xs text-emerald-100/80">
          Tap the first and last letter ({level.difficulty} · {level.size}×{level.size}).
        </p>
        <div
          className="w-full max-w-[338px] aspect-square rounded-2xl p-2 grid gap-1 border-2"
          style={{
            background: theme.boardBg,
            borderColor: theme.boardBorder,
            gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${level.size}, minmax(0, 1fr))`,
          }}
        >
          {level.grid.map((row, r) =>
            row.map((ch, c) => {
              const key = `${r},${c}`;
              const isStart = start?.[0] === r && start?.[1] === c;
              const isFound = foundCells.has(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => handleTap(r, c)}
                  className={`rounded-md font-display font-bold transition ${
                    level.size >= 9 ? 'text-xs' : 'text-sm'
                  } ${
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
          {level.words.map((w) => (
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
          title={`Words Lv.${stage} Cleared!`}
          score={680 + stage * 80}
          bestScore={Math.max(state.bestScores['word-search'] ?? 0, 680 + stage * 80)}
          stars={3}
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

// 2. CONNECT DOTS (5×5 4 pairs -> 6×6 5 pairs -> 7×7 6 pairs)
export const ConnectDotsGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('connect-dots');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('connect-dots', state.stageProgress, state.currentBlockStage)
  );
  const level = useMemo(() => generateConnectDotsLevel(stage), [stage]);

  const [selectedPair, setSelectedPair] = useState<number | null>(null);
  const [connected, setConnected] = useState<number[]>([]);
  const [paths, setPaths] = useState<Record<string, string>>({});
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setSelectedPair(null);
    setConnected([]);
    setPaths({});
    setWon(false);
  }, [level]);

  const rewardCoins = 65 + stage * 12;
  const rewardXp = 80 + stage * 12;

  const endpointAt = (r: number, c: number) =>
    level.endpoints.findIndex((d) =>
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
        if (nextConnected.length === level.endpoints.length) {
          const score = 620 + stage * 75;
          recordGameFinish({
            gameId: 'connect-dots',
            stage,
            score,
            stars: 3,
            outcome: 'victory',
            coinsEarned: rewardCoins,
            xpEarned: rewardXp,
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
        [`${r},${c}`]: level.endpoints[selectedPair].color,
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
          <p className="font-display text-base font-extrabold text-white">Dots · Lv.{stage}</p>
          <p className="font-mono text-xs text-sky-200 tabular-nums">
            {level.difficulty} {level.size}×{level.size} · {connected.length}/{level.endpoints.length}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Connect Dots Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-sky-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4">
        <p className="text-xs text-sky-100/80">Tap a colored dot, trace its path, and tap the matching dot.</p>
        <div
          className="w-full max-w-[330px] aspect-square rounded-2xl p-2 grid gap-1 border-2"
          style={{
            background: theme.boardBg,
            borderColor: theme.boardBorder,
            gridTemplateColumns: `repeat(${level.size}, minmax(0, 1fr))`,
            gridTemplateRows: `repeat(${level.size}, minmax(0, 1fr))`,
          }}
        >
          {Array.from({ length: level.size * level.size }).map((_, i) => {
            const r = Math.floor(i / level.size);
            const c = i % level.size;
            const ep = endpointAt(r, c);
            const pathColor = paths[`${r},${c}`];
            return (
              <button
                key={i}
                type="button"
                onClick={() => handleCell(r, c)}
                aria-label={`Grid cell ${r + 1},${c + 1}`}
                className="rounded-lg flex items-center justify-center"
                style={{
                  background: pathColor ? `${pathColor}55` : theme.cellEmptyBg,
                }}
              >
                {ep !== -1 && (
                  <span
                    className={`w-[72%] h-[72%] rounded-full border-2 border-white zyntra-block-bevel ${
                      selectedPair === ep ? 'scale-110 ring-2 ring-amber-300' : ''
                    } ${connected.includes(ep) ? 'opacity-65' : ''}`}
                    style={{ background: level.endpoints[ep].color }}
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
          title={`Dots Lv.${stage} Linked!`}
          score={620 + stage * 75}
          bestScore={Math.max(state.bestScores['connect-dots'] ?? 0, 620 + stage * 75)}
          stars={3}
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

// 3. MAHJONG SOLITAIRE (Growing pairs 6 -> 8 -> 10 -> 12 per stage)
export const MahjongGame: React.FC<CommonProps> = ({ onExitHome, onOpenThemeShop }) => {
  const { state, getSelectedTheme, recordGameFinish, addXp } = useGameStore();
  const theme = getSelectedTheme('mahjong');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('mahjong', state.stageProgress, state.currentBlockStage)
  );
  const level = useMemo(() => generateMahjongLevel(stage), [stage]);

  const [tiles, setTiles] = useState(() => level.tiles.map((t) => ({ ...t })));
  const [selected, setSelected] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setTiles(level.tiles.map((t) => ({ ...t })));
    setSelected(null);
    setWon(false);
  }, [level]);

  const rewardCoins = 80 + stage * 15;
  const rewardXp = 95 + stage * 15;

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
        const score = 800 + stage * 90;
        recordGameFinish({
          gameId: 'mahjong',
          stage,
          score,
          stars: 3,
          outcome: 'victory',
          coinsEarned: rewardCoins,
          xpEarned: rewardXp,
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
          <p className="font-display text-base font-extrabold text-white">Mahjong · Lv.{stage}</p>
          <p className="font-mono text-xs text-amber-200 tabular-nums">
            {level.difficulty} · Left: {tiles.filter((t) => !t.removed).length}
          </p>
        </div>
        <button type="button" onClick={onOpenThemeShop} aria-label="Mahjong Theme Shop" className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-amber-300">
          <Palette className="w-5 h-5" />
        </button>
      </header>
      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4 min-h-0">
        <p className="text-xs text-emerald-100/80">Match identical imperial tiles to clear the sanctuary.</p>
        <div
          className="w-full max-w-[330px] rounded-2xl p-2.5 grid grid-cols-4 gap-2 border-2 overflow-y-auto"
          style={{ background: theme.boardBg, borderColor: theme.boardBorder }}
        >
          {tiles.map((tile, i) => (
            <button
              key={tile.id}
              type="button"
              disabled={tile.removed}
              onClick={() => handleTap(i)}
              aria-label={tile.removed ? 'Removed tile' : `Mahjong tile ${tile.glyph}`}
              className={`${tiles.length > 16 ? 'h-12 text-2xl' : 'h-14 text-3xl'} rounded-xl flex items-center justify-center border-2 transition ${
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
          onClick={() => { setTiles(level.tiles.map((t) => ({ ...t }))); setSelected(null); setWon(false); }}
          className="px-5 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center gap-1.5"
        >
          <RotateCcw className="w-4 h-4" /> Reset Deal
        </button>
      </main>
      <AdBanner placement="Mahjong Screen" compact />
      {paused && <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />}
      {won && (
        <VictoryModal
          title={`Mahjong Lv.${stage} Clear!`}
          score={800 + stage * 90}
          bestScore={Math.max(state.bestScores.mahjong ?? 0, 800 + stage * 90)}
          stars={3}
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
