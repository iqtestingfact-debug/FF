import React, { useEffect, useState } from 'react';
import { ChevronLeft, Eraser, Lightbulb, Palette, RotateCcw } from 'lucide-react';
import { isSudokuComplete, isValidSudokuPlacement } from '../../game/logic/miniPuzzles';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ExitDialog } from '../Dialogs';
import { VictoryModal } from '../OutcomeModal';

const SOLUTION: number[][] = [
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

const MASK_EASY: number[][] = [
  [1, 1, 0, 1, 1, 1, 1, 1, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1],
  [1, 1, 1, 0, 1, 1, 1, 1, 1],
  [1, 1, 1, 1, 0, 1, 1, 1, 1],
  [1, 1, 0, 1, 1, 1, 0, 1, 1],
  [1, 1, 1, 1, 0, 1, 1, 1, 1],
  [1, 1, 1, 1, 1, 0, 1, 1, 1],
  [1, 0, 1, 1, 1, 1, 1, 0, 1],
  [1, 1, 1, 1, 1, 1, 0, 1, 1],
];

const MASK_HARD: number[][] = [
  [1, 0, 0, 1, 0, 1, 0, 1, 1],
  [0, 1, 1, 0, 1, 1, 1, 0, 0],
  [1, 0, 1, 0, 0, 1, 1, 1, 0],
  [1, 1, 0, 1, 0, 1, 1, 0, 1],
  [0, 1, 1, 1, 1, 0, 0, 1, 1],
  [1, 0, 1, 0, 1, 1, 1, 1, 0],
  [0, 1, 1, 1, 0, 0, 1, 1, 1],
  [1, 0, 0, 1, 1, 1, 0, 0, 1],
  [1, 1, 0, 0, 1, 0, 1, 1, 0],
];

export const SudokuGame: React.FC<{ onExitHome: () => void; onOpenThemeShop: () => void }> = ({
  onExitHome,
  onOpenThemeShop,
}) => {
  const { state, getSelectedTheme, recordGameFinish, addXp, pushToast } = useGameStore();
  const theme = getSelectedTheme('sudoku');
  const [difficulty, setDifficulty] = useState<'Easy' | 'Hard'>('Easy');

  const makePuzzle = (diff: 'Easy' | 'Hard') => {
    const mask = diff === 'Easy' ? MASK_EASY : MASK_HARD;
    return SOLUTION.map((row, r) => row.map((v, c) => (mask[r][c] ? v : 0)));
  };

  const [initial, setInitial] = useState<number[][]>(() => makePuzzle('Easy'));
  const [grid, setGrid] = useState<number[][]>(() => makePuzzle('Easy'));
  const [selected, setSelected] = useState<[number, number] | null>([0, 2]);
  const [seconds, setSeconds] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    if (paused || won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [paused, won]);

  const reset = (diff: 'Easy' | 'Hard' = difficulty) => {
    setDifficulty(diff);
    const p = makePuzzle(diff);
    setInitial(p);
    setGrid(p.map((r) => [...r]));
    setSeconds(0);
    setMistakes(0);
    setWon(false);
    setSelected(null);
  };

  const setCellValue = (val: number) => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (initial[r][c] !== 0) return;
    const next = grid.map((row) => [...row]);
    next[r][c] = val;
    if (val !== 0 && !isValidSudokuPlacement(next, r, c, val)) {
      setMistakes((m) => m + 1);
      sfx.invalid();
    } else {
      sfx.sudokuTap();
    }
    setGrid(next);
    if (isSudokuComplete(next)) {
      const score = Math.max(200, 1200 - seconds * 2 - mistakes * 60);
      recordGameFinish({
        gameId: 'sudoku',
        stage: difficulty === 'Easy' ? 1 : 2,
        score,
        stars: mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1,
        outcome: 'victory',
        coinsEarned: 90,
        xpEarned: 100,
        durationSec: seconds,
      });
      sfx.victory();
      setWon(true);
    }
  };

  const useHint = () => {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          setSelected([r, c]);
          const next = grid.map((row) => [...row]);
          next[r][c] = SOLUTION[r][c];
          setGrid(next);
          sfx.reward();
          pushToast('Cell Revealed', `Row ${r + 1}, Col ${c + 1} = ${SOLUTION[r][c]}`, 'info');
          if (isSudokuComplete(next)) setWon(true);
          return;
        }
      }
    }
  };

  const lightBoard = theme.id === 'sudoku-classic-paper' || theme.id === 'sudoku-minimal-white';
  const fmtTime = `${String(Math.floor(seconds / 60)).padStart(2, '0')}:${String(seconds % 60).padStart(2, '0')}`;

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setPaused(true)}
          aria-label="Pause Sudoku"
          className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="text-[10px] font-bold uppercase tracking-widest text-sky-300">
            Sudoku · {difficulty}
          </p>
          <p className="font-mono text-sm font-bold text-white tabular-nums">
            {fmtTime} · Mistakes {mistakes}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenThemeShop}
          aria-label="Open Sudoku Theme Shop"
          className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-sky-300"
        >
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <div className="flex justify-center gap-2 px-3 pb-2 shrink-0">
        {(['Easy', 'Hard'] as const).map((d) => (
          <button
            key={d}
            type="button"
            onClick={() => reset(d)}
            className={`px-3 py-1 rounded-lg text-xs font-bold ${
              difficulty === d ? 'zyntra-btn-primary text-white' : 'bg-white/10 text-slate-200'
            }`}
          >
            {d}
          </button>
        ))}
      </div>

      <main className="flex-1 flex flex-col items-center justify-center px-3 gap-3 min-h-0">
        <div
          className="w-full max-w-[350px] aspect-square rounded-xl p-1 grid grid-cols-9 grid-rows-9 border-2 shadow-2xl"
          style={{ background: theme.boardBg, borderColor: theme.boardBorder }}
        >
          {grid.map((rowArr, r) =>
            rowArr.map((val, c) => {
              const isGiven = initial[r][c] !== 0;
              const isSel = selected?.[0] === r && selected?.[1] === c;
              const hasConflict = val !== 0 && !isValidSudokuPlacement(grid, r, c, val);
              return (
                <button
                  key={`${r}-${c}`}
                  type="button"
                  onClick={() => setSelected([r, c])}
                  className={`flex items-center justify-center font-mono text-sm font-bold tabular-nums border ${
                    c % 3 === 2 && c < 8 ? 'border-r-2' : ''
                  } ${r % 3 === 2 && r < 8 ? 'border-b-2' : ''} ${
                    isSel ? 'ring-2 ring-inset ring-amber-400' : ''
                  }`}
                  style={{
                    borderColor: lightBoard ? '#94a3b8' : `${theme.boardBorder}66`,
                    background: isSel
                      ? lightBoard
                        ? '#dbeafe'
                        : 'rgba(251,191,36,0.22)'
                      : theme.cellEmptyBg,
                    color: hasConflict
                      ? '#ef4444'
                      : isGiven
                        ? lightBoard
                          ? '#0f172a'
                          : '#f8fafc'
                        : theme.primaryColor,
                  }}
                >
                  {val || ''}
                </button>
              );
            })
          )}
        </div>

        <div className="w-full max-w-[350px] grid grid-cols-5 gap-1.5">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9].map((num) => (
            <button
              key={num}
              type="button"
              onClick={() => setCellValue(num)}
              className="h-10 rounded-xl zyntra-surface font-mono font-bold text-base text-white hover:brightness-115 active:scale-95 transition"
            >
              {num}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCellValue(0)}
            aria-label="Erase cell"
            className="h-10 rounded-xl zyntra-surface flex items-center justify-center text-rose-300"
          >
            <Eraser className="w-4 h-4" />
          </button>
        </div>

        <div className="flex gap-2 w-full max-w-[350px]">
          <button
            type="button"
            onClick={useHint}
            className="flex-1 h-10 rounded-xl zyntra-btn-gold text-xs font-bold flex items-center justify-center gap-1"
          >
            <Lightbulb className="w-4 h-4" /> Hint
          </button>
          <button
            type="button"
            onClick={() => reset(difficulty)}
            className="flex-1 h-10 rounded-xl zyntra-surface text-xs font-bold text-white flex items-center justify-center gap-1"
          >
            <RotateCcw className="w-4 h-4" /> Restart
          </button>
        </div>
      </main>

      <AdBanner placement="Sudoku Screen" compact />

      {paused && (
        <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />
      )}
      {won && (
        <VictoryModal
          title="Sudoku Solved!"
          score={Math.max(200, 1200 - seconds * 2 - mistakes * 60)}
          bestScore={Math.max(state.bestScores.sudoku ?? 0, 200)}
          stars={mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1}
          coinsEarned={90}
          xpEarned={100}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(100)}
          onNextStage={() => reset(difficulty === 'Easy' ? 'Hard' : 'Easy')}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
