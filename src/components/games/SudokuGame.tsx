import React, { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, Eraser, Lightbulb, Palette, RotateCcw } from 'lucide-react';
import { getCurrentLevelForGame } from '../../game/gameSelection';
import { generateSudokuLevel } from '../../game/logic/levelProgression';
import { isSudokuComplete, isValidSudokuPlacement } from '../../game/logic/miniPuzzles';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ExitDialog } from '../Dialogs';
import { VictoryModal } from '../OutcomeModal';

export const SudokuGame: React.FC<{ onExitHome: () => void; onOpenThemeShop: () => void }> = ({
  onExitHome,
  onOpenThemeShop,
}) => {
  const { state, getSelectedTheme, recordGameFinish, addXp, pushToast } = useGameStore();
  const theme = getSelectedTheme('sudoku');
  const [stage, setStage] = useState<number>(() =>
    getCurrentLevelForGame('sudoku', state.stageProgress, state.currentBlockStage)
  );
  const level = useMemo(() => generateSudokuLevel(stage), [stage]);

  const [initial, setInitial] = useState<number[][]>(() => level.puzzle.map((r) => [...r]));
  const [grid, setGrid] = useState<number[][]>(() => level.puzzle.map((r) => [...r]));
  const [selected, setSelected] = useState<[number, number] | null>(null);
  const [seconds, setSeconds] = useState(0);
  const [mistakes, setMistakes] = useState(0);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);

  useEffect(() => {
    setInitial(level.puzzle.map((r) => [...r]));
    setGrid(level.puzzle.map((r) => [...r]));
    setSelected(null);
    setSeconds(0);
    setMistakes(0);
    setWon(false);
  }, [level]);

  useEffect(() => {
    if (paused || won) return;
    const t = window.setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => window.clearInterval(t);
  }, [paused, won]);

  const rewardCoins = 80 + stage * 15;
  const rewardXp = 95 + stage * 15;

  const reset = (nextStage: number = stage) => {
    if (nextStage !== stage) {
      setStage(nextStage);
      return;
    }
    setInitial(level.puzzle.map((r) => [...r]));
    setGrid(level.puzzle.map((r) => [...r]));
    setSeconds(0);
    setMistakes(0);
    setWon(false);
    setSelected(null);
  };

  const finishVictory = (finalMistakes: number) => {
    const score = Math.max(200, 1200 + stage * 80 - seconds * 2 - finalMistakes * 60);
    recordGameFinish({
      gameId: 'sudoku',
      stage,
      score,
      stars: finalMistakes === 0 ? 3 : finalMistakes <= 2 ? 2 : 1,
      outcome: 'victory',
      coinsEarned: rewardCoins,
      xpEarned: rewardXp,
      durationSec: seconds,
    });
    sfx.victory();
    setWon(true);
  };

  const setCellValue = (val: number) => {
    if (!selected || won) return;
    const [r, c] = selected;
    if (initial[r][c] !== 0) return;
    const next = grid.map((row) => [...row]);
    next[r][c] = val;
    let nextMistakes = mistakes;
    if (val !== 0 && !isValidSudokuPlacement(next, r, c, val)) {
      nextMistakes = mistakes + 1;
      setMistakes(nextMistakes);
      sfx.invalid();
    } else {
      sfx.sudokuTap();
    }
    setGrid(next);
    if (isSudokuComplete(next)) finishVictory(nextMistakes);
  };

  const useHint = () => {
    for (let r = 0; r < 9; r++) {
      for (let c = 0; c < 9; c++) {
        if (grid[r][c] === 0) {
          setSelected([r, c]);
          const next = grid.map((row) => [...row]);
          next[r][c] = level.solution[r][c];
          setGrid(next);
          sfx.reward();
          pushToast('Cell Revealed', `Row ${r + 1}, Col ${c + 1} = ${level.solution[r][c]}`, 'info');
          if (isSudokuComplete(next)) finishVictory(mistakes);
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
            Sudoku · Lv.{stage} · {level.difficulty}
          </p>
          <p className="font-mono text-sm font-bold text-white tabular-nums">
            {fmtTime} · Mistakes {mistakes} · {level.blanks} Blanks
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

      <div className="flex justify-center gap-1.5 px-3 pb-1.5 shrink-0">
        {[
          { label: 'Easy', lv: 1 },
          { label: 'Med', lv: 3 },
          { label: 'Hard', lv: 6 },
          { label: 'Expert', lv: 10 },
        ].map((d) => (
          <button
            key={d.label}
            type="button"
            onClick={() => reset(d.lv)}
            className={`px-3 py-1 rounded-lg text-xs font-bold ${
              level.difficulty.startsWith(d.label) ? 'zyntra-btn-primary text-white' : 'bg-white/10 text-slate-200'
            }`}
          >
            {d.label}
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
            onClick={() => reset(stage)}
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
          title={`Sudoku Lv.${stage} Solved!`}
          score={Math.max(200, 1200 + stage * 80 - seconds * 2 - mistakes * 60)}
          bestScore={Math.max(state.bestScores.sudoku ?? 0, 200)}
          stars={mistakes === 0 ? 3 : mistakes <= 2 ? 2 : 1}
          coinsEarned={rewardCoins}
          xpEarned={rewardXp}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(rewardXp)}
          onNextStage={() => reset(stage + 1)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
