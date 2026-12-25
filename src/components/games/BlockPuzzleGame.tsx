import React, { useEffect, useRef, useState } from 'react';
import {
  ChevronLeft,
  Lightbulb,
  Palette,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Undo2,
} from 'lucide-react';
import { GAME_ASSETS } from '../../game/assets';
import { BLOCK_STAGES } from '../../game/constants';
import { generateEndlessLevel } from '../../game/logic/endlessLevels';
import {
  BOARD_SIZE,
  BlockPiece,
  BlockSnapshot,
  buildPrefilledGrid,
  canPlaceAnyPiece,
  canPlacePiece,
  clearMostCrowdedLines,
  cloneGrid,
  computeStars,
  findBestHint,
  generateTray,
  HintMove,
  placePiece,
} from '../../game/logic/blockPuzzle';
import { AD_CONFIG } from '../../game/logic/economy';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ChoiceActionDialog, ExitDialog } from '../Dialogs';
import { CoinIcon, StarGemIcon } from '../LogoAndIcons';
import { GameOverModal, VictoryModal } from '../OutcomeModal';

interface BlockPuzzleGameProps {
  stageNumber: number;
  onExitHome: () => void;
  onOpenThemeShop: () => void;
  onNextStage: (nextStage: number) => void;
}

export const BlockPuzzleGame: React.FC<BlockPuzzleGameProps> = ({
  stageNumber,
  onExitHome,
  onOpenThemeShop,
  onNextStage,
}) => {
  const {
    state,
    getSelectedTheme,
    saveBlockState,
    recordGameFinish,
    spendCoins,
    requestRewardedAd,
    consumePowerUp,
    addXp,
    pushToast,
  } = useGameStore();

  const theme = getSelectedTheme('block');
  const stageMeta = (() => {
    const found = BLOCK_STAGES.find((s) => s.stage === stageNumber);
    if (found) return found;
    const spec = generateEndlessLevel(stageNumber);
    const seedRng = (k: number) => {
      const x = Math.sin(spec.seed + k * 91.7) * 10000;
      return x - Math.floor(x);
    };
    const count = Math.min(18, 6 + Math.floor(Math.log2(stageNumber + 1) * 2));
    const prefillCoords: Array<[number, number, number]> = [];
    for (let i = 0; i < count; i++) {
      const r = Math.floor(seedRng(i * 3) * 6) + 2;
      const c = Math.floor(seedRng(i * 3 + 1) * 8) + 1;
      const color = (Math.floor(seedRng(i * 3 + 2) * theme.palette.length) % theme.palette.length) + 1;
      if (!prefillCoords.some(([pr, pc]) => pr === r && pc === c)) {
        prefillCoords.push([r, c, color]);
      }
    }
    return {
      stage: spec.level,
      title: spec.title,
      difficulty:
        spec.difficulty === 'Extreme' || spec.difficulty === 'Legendary'
          ? ('Expert' as const)
          : spec.difficulty === 'Normal'
            ? ('Easy' as const)
            : (spec.difficulty as 'Easy' | 'Medium' | 'Hard' | 'Expert'),
      targetScore: spec.targetScore,
      targetLines: Math.min(20, 4 + Math.floor(stageNumber / 12)),
      coinReward: spec.coinReward,
      xpReward: spec.xpReward,
      starThresholds: spec.starThresholds,
      prefillCoords,
    };
  })();
  const boardRef = useRef<HTMLDivElement>(null);

  const buildFresh = () => ({
    grid: buildPrefilledGrid(stageMeta.prefillCoords),
    score: 0,
    combo: 0,
    linesCleared: 0,
    tray: generateTray(Math.random, theme.palette.length) as Array<BlockPiece | null>,
    undoStack: [] as BlockSnapshot[],
  });

  const restored =
    state.savedBlockState && state.savedBlockState.stage === stageMeta.stage
      ? state.savedBlockState
      : null;

  const [grid, setGrid] = useState<number[][]>(() => restored?.grid ?? buildFresh().grid);
  const [score, setScore] = useState<number>(() => restored?.score ?? 0);
  const [combo, setCombo] = useState<number>(() => restored?.combo ?? 0);
  const [linesCleared, setLinesCleared] = useState<number>(() => restored?.linesCleared ?? 0);
  const [tray, setTray] = useState<Array<BlockPiece | null>>(
    () => restored?.tray ?? generateTray(Math.random, theme.palette.length)
  );
  const [undoStack, setUndoStack] = useState<BlockSnapshot[]>(() => restored?.undoStack ?? []);

  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);
  const [dragState, setDragState] = useState<{
    trayIndex: number;
    pointerX: number;
    pointerY: number;
    hoverRow: number | null;
    hoverCol: number | null;
  } | null>(null);
  const [hint, setHint] = useState<HintMove | null>(null);
  const [clearingSet, setClearingSet] = useState<Set<string>>(new Set());
  const [comboBanner, setComboBanner] = useState<string | null>(null);
  const [status, setStatus] = useState<'playing' | 'paused' | 'victory' | 'gameover'>('playing');
  const [choiceDialog, setChoiceDialog] = useState<'hint' | 'undo' | null>(null);
  const [startTime] = useState<number>(() => Date.now());
  const [finishedSnapshot, setFinishedSnapshot] = useState<{
    score: number;
    best: number;
    stars: number;
    coins: number;
    xp: number;
  } | null>(null);

  useEffect(() => {
    document.body.dataset.state = status === 'victory' || status === 'gameover' ? 'gameover' : status;
    return () => {
      document.body.dataset.state = 'playing';
    };
  }, [status]);

  // Auto-save active board whenever it updates
  useEffect(() => {
    if (status === 'playing') {
      saveBlockState({
        stage: stageMeta.stage,
        grid,
        score,
        combo,
        linesCleared,
        tray,
        undoStack: undoStack.slice(-8),
      });
    }
  }, [grid, score, combo, linesCleared, tray, undoStack, status, stageMeta.stage]);

  // Reset stage when stageNumber changes
  useEffect(() => {
    if (state.savedBlockState && state.savedBlockState.stage === stageMeta.stage) return;
    const f = buildFresh();
    setGrid(f.grid);
    setScore(f.score);
    setCombo(f.combo);
    setLinesCleared(f.linesCleared);
    setTray(f.tray);
    setUndoStack([]);
    setSelectedIdx(null);
    setHint(null);
    setStatus('playing');
    setFinishedSnapshot(null);
  }, [stageNumber]);

  const starsNow = computeStars(score, stageMeta.starThresholds);
  const bestForGame = Math.max(state.bestScores.block ?? 0, score);

  const executePlacement = (trayIdx: number, row: number, col: number) => {
    const piece = tray[trayIdx];
    if (!piece || status !== 'playing') return false;
    const res = placePiece(grid, piece, row, col, combo);
    if (!res.valid) {
      sfx.invalid();
      return false;
    }

    // Push undo snapshot before applying
    setUndoStack((prev) => [
      ...prev.slice(-9),
      {
        grid: cloneGrid(grid),
        score,
        combo,
        linesCleared,
        tray: tray.map((t) => (t ? { ...t } : null)),
      },
    ]);

    const nextTray: Array<BlockPiece | null> = tray.map((p, idx) => (idx === trayIdx ? null : p));
    const finalTray = nextTray.every((p) => p === null)
      ? generateTray(Math.random, theme.palette.length)
      : nextTray;

    const totalCleared = res.clearedRows.length + res.clearedCols.length;
    const nextScore = score + res.pointsGained;
    const nextLines = linesCleared + totalCleared;

    setHint(null);
    setSelectedIdx(null);

    if (res.clearedCells.length > 0) {
      setClearingSet(new Set(res.clearedCells.map(([r, c]) => `${r},${c}`)));
      sfx.clear(totalCleared, theme.soundProfile);
      setComboBanner(
        res.nextCombo >= 2
          ? `COMBO x${res.nextCombo} · +${res.pointsGained}`
          : totalCleared >= 2
            ? `${totalCleared} LINES! +${res.pointsGained}`
            : `LINE CLEAR · +${res.pointsGained}`
      );
      window.setTimeout(() => {
        setClearingSet(new Set());
        setComboBanner(null);
      }, 650);
    } else {
      sfx.place(theme.soundProfile);
    }

    setGrid(res.nextGrid);
    setScore(nextScore);
    setCombo(res.nextCombo);
    setLinesCleared(nextLines);
    setTray(finalTray);

    // Check stage victory target
    if (nextScore >= stageMeta.targetScore && !finishedSnapshot) {
      const earnedStars = computeStars(nextScore, stageMeta.starThresholds);
      const bestFinal = Math.max(state.bestScores.block ?? 0, nextScore);
      setFinishedSnapshot({
        score: nextScore,
        best: bestFinal,
        stars: Math.max(1, earnedStars),
        coins: stageMeta.coinReward,
        xp: stageMeta.xpReward,
      });
      saveBlockState(null);
      recordGameFinish({
        gameId: 'block',
        stage: stageMeta.stage,
        score: nextScore,
        stars: Math.max(1, earnedStars),
        outcome: 'victory',
        coinsEarned: stageMeta.coinReward,
        xpEarned: stageMeta.xpReward,
        durationSec: Math.max(1, Math.round((Date.now() - startTime) / 1000)),
        linesCleared: nextLines,
      });
      sfx.victory();
      window.setTimeout(() => setStatus('victory'), 260);
      return true;
    }

    // Check game over
    if (!canPlaceAnyPiece(res.nextGrid, finalTray)) {
      sfx.gameOver();
      window.setTimeout(() => setStatus('gameover'), 240);
    }

    return true;
  };

  const getBoardCellFromPointer = (clientX: number, clientY: number, piece: BlockPiece) => {
    const rect = boardRef.current?.getBoundingClientRect();
    if (!rect) return { row: null, col: null };
    const cellW = rect.width / BOARD_SIZE;
    const cellH = rect.height / BOARD_SIZE;
    const relX = clientX - rect.left;
    const relY = clientY - rect.top - cellH * 0.55; // Slight lift above thumb
    const col = Math.floor(relX / cellW - (piece.shape[0].length - 1) / 2);
    const row = Math.floor(relY / cellH - (piece.shape.length - 1) / 2);
    if (row < -1 || col < -1 || row >= BOARD_SIZE || col >= BOARD_SIZE) {
      return { row: null, col: null };
    }
    return { row: Math.max(0, Math.min(BOARD_SIZE - piece.shape.length, row)), col: Math.max(0, Math.min(BOARD_SIZE - piece.shape[0].length, col)) };
  };

  const handlePiecePointerDown = (e: React.PointerEvent, idx: number) => {
    const piece = tray[idx];
    if (!piece || status !== 'playing') return;
    setSelectedIdx(idx);
    setDragState({
      trayIndex: idx,
      pointerX: e.clientX,
      pointerY: e.clientY,
      hoverRow: null,
      hoverCol: null,
    });
  };

  useEffect(() => {
    if (!dragState) return;
    const piece = tray[dragState.trayIndex];
    if (!piece) {
      setDragState(null);
      return;
    }

    const onMove = (e: PointerEvent) => {
      const { row, col } = getBoardCellFromPointer(e.clientX, e.clientY, piece);
      setDragState({
        trayIndex: dragState.trayIndex,
        pointerX: e.clientX,
        pointerY: e.clientY,
        hoverRow: row,
        hoverCol: col,
      });
    };

    const onUp = (e: PointerEvent) => {
      const { row, col } = getBoardCellFromPointer(e.clientX, e.clientY, piece);
      if (row !== null && col !== null && canPlacePiece(grid, piece.shape, row, col)) {
        executePlacement(dragState.trayIndex, row, col);
      }
      setDragState(null);
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [dragState, grid, tray, status]);

  const applyHint = () => {
    const found = findBestHint(grid, tray);
    if (!found) {
      pushToast('No legal moves left', 'Try Undo or Clear Lines.', 'error');
      return;
    }
    setHint(found);
    setSelectedIdx(found.trayIndex);
    sfx.reward();
    pushToast('Hint Ready', 'Highlighted the best placement on the board.', 'info');
  };

  const applyUndo = () => {
    if (undoStack.length === 0) {
      pushToast('Nothing to undo', 'Place a block first.', 'info');
      return;
    }
    const last = undoStack[undoStack.length - 1];
    setGrid(last.grid);
    setScore(last.score);
    setCombo(last.combo);
    setLinesCleared(last.linesCleared);
    setTray(last.tray);
    setUndoStack((prev) => prev.slice(0, -1));
    setHint(null);
    sfx.flip();
    pushToast('Move Undone', 'Board restored to previous turn.', 'info');
  };

  const restartStage = () => {
    const fresh = buildFresh();
    setGrid(fresh.grid);
    setScore(fresh.score);
    setCombo(fresh.combo);
    setLinesCleared(fresh.linesCleared);
    setTray(fresh.tray);
    setUndoStack([]);
    setHint(null);
    setSelectedIdx(null);
    setFinishedSnapshot(null);
    setStatus('playing');
    saveBlockState(null);
    sfx.click(theme.soundProfile);
  };

  const continueAfterGameOver = () => {
    const cleared = clearMostCrowdedLines(grid, 2);
    setGrid(cleared.nextGrid);
    const freshTray = tray.some((p) => p !== null)
      ? tray
      : generateTray(Math.random, theme.palette.length);
    setTray(
      canPlaceAnyPiece(cleared.nextGrid, freshTray)
        ? freshTray
        : generateTray(Math.random, theme.palette.length)
    );
    setStatus('playing');
    sfx.reward();
    pushToast('Board Cleared', 'Cleared 2 lines and restored your exact game.', 'info');
  };

  const previewCells = new Set<string>();
  const hintCells = new Set<string>();

  if (dragState && dragState.hoverRow !== null && dragState.hoverCol !== null) {
    const p = tray[dragState.trayIndex];
    if (p && canPlacePiece(grid, p.shape, dragState.hoverRow, dragState.hoverCol)) {
      for (let r = 0; r < p.shape.length; r++) {
        for (let c = 0; c < p.shape[r].length; c++) {
          if (p.shape[r][c]) previewCells.add(`${dragState.hoverRow + r},${dragState.hoverCol + c}`);
        }
      }
    }
  }

  if (hint && tray[hint.trayIndex]) {
    const p = tray[hint.trayIndex]!;
    for (let r = 0; r < p.shape.length; r++) {
      for (let c = 0; c < p.shape[r].length; c++) {
        if (p.shape[r][c]) hintCells.add(`${hint.row + r},${hint.col + c}`);
      }
    }
  }

  const targetPct = Math.min(100, Math.round((score / stageMeta.targetScore) * 100));

  return (
    <div className="relative flex flex-col w-full h-full overflow-hidden select-none bg-[#0c0819]">
      {/* Background temple art */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-50 pointer-events-none"
        style={{ backgroundImage: `url(${GAME_ASSETS.blockBg})` }}
      />
      <div
        className="absolute inset-0 pointer-events-none"
        style={{ background: theme.backgroundCss, opacity: 0.62 }}
      />

      {/* Top Game Header */}
      <header className="relative z-10 flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setStatus('paused');
          }}
          aria-label="Back and Pause"
          className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex flex-col items-center">
          <span className="text-[10px] font-bold uppercase tracking-widest text-amber-300">
            Stage {stageMeta.stage} · {stageMeta.difficulty}
          </span>
          <span className="font-display text-sm font-extrabold text-white">
            Block Puzzle
          </span>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onOpenThemeShop();
          }}
          aria-label="Open Block Puzzle Theme Shop"
          className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-fuchsia-300"
        >
          <Palette className="w-5 h-5" />
        </button>
      </header>

      {/* Score, Best Score, Rewards & 3-Star Progress (NO TIMER!) */}
      <section className="relative z-10 px-3 pb-2 shrink-0 flex flex-col gap-1.5">
        <div className="grid grid-cols-3 gap-2">
          <div className="rounded-xl bg-black/35 border border-white/10 px-2.5 py-1.5 text-center">
            <p className="text-[9px] font-bold uppercase tracking-wider text-violet-200/70">Score</p>
            <p
              data-testid="block-score"
              className="font-mono text-lg font-extrabold text-white leading-tight tabular-nums"
            >
              {score.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl bg-black/35 border border-white/10 px-2.5 py-1.5 text-center">
            <p className="text-[9px] font-bold uppercase tracking-wider text-violet-200/70">Best</p>
            <p className="font-mono text-lg font-extrabold text-amber-300 leading-tight tabular-nums">
              {bestForGame.toLocaleString()}
            </p>
          </div>
          <div className="rounded-xl bg-black/35 border border-white/10 px-2.5 py-1.5 flex flex-col items-center justify-center">
            <div className="flex items-center gap-0.5">
              {[1, 2, 3].map((n) => (
                <StarGemIcon key={n} filled={starsNow >= n} className="w-4 h-4" />
              ))}
            </div>
            <p className="text-[9px] text-amber-200 font-mono tabular-nums mt-0.5">
              Goal {stageMeta.targetScore}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 px-1">
          <div className="flex-1 h-2 rounded-full bg-black/45 border border-white/10 overflow-hidden">
            <div
              className="h-full rounded-full transition-transform duration-200 origin-left"
              style={{
                background: `linear-gradient(90deg, ${theme.primaryColor}, ${theme.accentColor})`,
                transform: `scaleX(${Math.max(0.03, targetPct / 100)})`,
              }}
            />
          </div>
          <span className="flex items-center gap-1 text-[10px] font-bold text-amber-200 tabular-nums shrink-0">
            <CoinIcon className="w-3.5 h-3.5" />+{stageMeta.coinReward}
          </span>
          <span className="flex items-center gap-1 text-[10px] font-bold text-cyan-200 tabular-nums shrink-0">
            <Sparkles className="w-3 h-3" />+{stageMeta.xpReward} XP
          </span>
        </div>
      </section>

      {/* Centerpiece 10x10 Board */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 min-h-0 gap-2.5">
        {comboBanner && (
          <div className="absolute top-2 z-20 px-4 py-1 rounded-full zyntra-btn-gold text-xs font-extrabold tracking-wide animate-zyntra-pop pointer-events-none">
            {comboBanner}
          </div>
        )}

        <div
          ref={boardRef}
          data-testid="block-board"
          className="w-full max-w-[364px] aspect-square rounded-2xl p-1.5 grid grid-cols-10 grid-rows-10 gap-[2px] border-2 shadow-2xl"
          style={{
            background: theme.boardBg,
            borderColor: theme.boardBorder,
          }}
        >
          {grid.map((rowArr, r) =>
            rowArr.map((cell, c) => {
              const key = `${r},${c}`;
              const isClearing = clearingSet.has(key);
              const isPreview = previewCells.has(key);
              const isHint = hintCells.has(key);
              const blockColor =
                cell > 0 ? theme.palette[(cell - 1) % theme.palette.length] : undefined;

              return (
                <button
                  key={key}
                  type="button"
                  aria-label={`Row ${r + 1} Column ${c + 1}${cell > 0 ? ' filled' : ' empty'}`}
                  onClick={() => {
                    if (selectedIdx !== null && tray[selectedIdx]) {
                      executePlacement(selectedIdx, r, c);
                    }
                  }}
                  className={`w-full h-full rounded-[4px] transition-transform duration-100 ${
                    cell > 0 ? 'zyntra-block-bevel' : ''
                  } ${isClearing ? 'animate-zyntra-clear' : ''} ${
                    isHint ? 'ring-2 ring-amber-300' : ''
                  }`}
                  style={{
                    backgroundColor: isClearing
                      ? '#fde047'
                      : cell > 0
                        ? blockColor
                        : isPreview
                          ? `${theme.accentColor}99`
                          : isHint
                            ? 'rgba(253,224,71,0.32)'
                            : theme.cellEmptyBg,
                  }}
                />
              );
            })
          )}
        </div>

        {/* Next Blocks Tray */}
        <div className="w-full max-w-[364px] grid grid-cols-3 gap-2 shrink-0">
          {tray.map((piece, idx) => {
            const isSelected = selectedIdx === idx;
            const isDragging = dragState?.trayIndex === idx;
            return (
              <div
                key={piece ? piece.id : `empty-${idx}`}
                className={`h-[72px] rounded-xl border flex items-center justify-center touch-none transition ${
                  piece
                    ? isSelected
                      ? 'bg-violet-500/25 border-amber-300/80 ring-1 ring-amber-300/60'
                      : 'bg-black/35 border-white/12 hover:border-violet-300/40'
                    : 'bg-black/20 border-white/5'
                }`}
                onPointerDown={(e) => handlePiecePointerDown(e, idx)}
                role={piece ? 'button' : undefined}
                tabIndex={piece ? 0 : -1}
                aria-label={piece ? `Select block piece ${idx + 1}` : 'Empty tray slot'}
                onKeyDown={(e) => {
                  if (piece && (e.key === 'Enter' || e.key === ' ')) setSelectedIdx(idx);
                }}
              >
                {piece && (
                  <div
                    className={`grid gap-[2px] pointer-events-none ${isDragging ? 'opacity-30' : 'opacity-100'}`}
                    style={{
                      gridTemplateColumns: `repeat(${piece.shape[0].length}, 13px)`,
                      gridTemplateRows: `repeat(${piece.shape.length}, 13px)`,
                    }}
                  >
                    {piece.shape.map((rowArr, pr) =>
                      rowArr.map((val, pc) => (
                        <div
                          key={`${pr}-${pc}`}
                          className={`rounded-[3px] ${val ? 'zyntra-block-bevel' : ''}`}
                          style={{
                            backgroundColor: val
                              ? theme.palette[(piece.colorIndex - 1) % theme.palette.length]
                              : 'transparent',
                          }}
                        />
                      ))
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </main>

      {/* Large Premium Controls: Hint, Undo, Start, Restart, Pause */}
      <nav
        aria-label="Block Puzzle controls"
        className="relative z-10 px-3 pt-1 pb-1.5 grid grid-cols-5 gap-1.5 shrink-0"
      >
        <button
          type="button"
          onClick={() => setChoiceDialog('hint')}
          className="h-12 rounded-xl zyntra-surface flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-amber-300 active:scale-95 transition"
        >
          <Lightbulb className="w-4 h-4" />
          <span>Hint</span>
        </button>
        <button
          type="button"
          disabled={undoStack.length === 0}
          onClick={() =>
            requestRewardedAd({
              placement: 'Block Puzzle – Undo Move',
              rewardLabel: '1 Undo Move',
              onVerified: applyUndo,
            })
          }
          className="relative h-12 rounded-xl zyntra-surface flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-cyan-300 disabled:opacity-45"
        >
          <Undo2 className="w-4 h-4" />
          <span>Undo</span>
          <span className="absolute -top-1.5 -right-1 px-1 h-4 rounded-full bg-amber-400 border border-slate-900 text-[8px] font-black text-slate-950 flex items-center gap-0.5">
            <Play className="w-2 h-2 fill-current" />
            AD
          </span>
        </button>
        <button
          type="button"
          onClick={() => {
            if (hint) {
              const p = tray[hint.trayIndex];
              if (p) executePlacement(hint.trayIndex, hint.row, hint.col);
            } else {
              const quick = findBestHint(grid, tray);
              if (quick) {
                setSelectedIdx(quick.trayIndex);
                setHint(quick);
              }
            }
          }}
          className="h-12 rounded-xl zyntra-btn-primary flex flex-col items-center justify-center gap-0.5 text-[10px] font-extrabold text-white active:scale-95 transition"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>Start</span>
        </button>
        <button
          type="button"
          onClick={restartStage}
          className="h-12 rounded-xl zyntra-surface flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-violet-200 active:scale-95 transition"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restart</span>
        </button>
        <button
          type="button"
          onClick={() => {
            sfx.click();
            setStatus('paused');
          }}
          className="h-12 rounded-xl zyntra-surface flex flex-col items-center justify-center gap-0.5 text-[10px] font-bold text-rose-200 active:scale-95 transition"
        >
          <Pause className="w-4 h-4" />
          <span>Pause</span>
        </button>
      </nav>

      <AdBanner placement="Block Puzzle Screen" compact />

      {/* Dragging Floating Piece Ghost */}
      {dragState && tray[dragState.trayIndex] && (
        <div
          className="fixed z-50 pointer-events-none"
          style={{
            left: dragState.pointerX,
            top: dragState.pointerY - 40,
            transform: 'translate(-50%, -50%)',
          }}
        >
          <div
            className="grid gap-[2px] drop-shadow-2xl"
            style={{
              gridTemplateColumns: `repeat(${tray[dragState.trayIndex]!.shape[0].length}, 26px)`,
              gridTemplateRows: `repeat(${tray[dragState.trayIndex]!.shape.length}, 26px)`,
            }}
          >
            {tray[dragState.trayIndex]!.shape.map((rowArr, pr) =>
              rowArr.map((val, pc) => (
                <div
                  key={`${pr}-${pc}`}
                  className={`rounded-[5px] ${val ? 'zyntra-block-bevel' : ''}`}
                  style={{
                    backgroundColor: val
                      ? theme.palette[(tray[dragState.trayIndex]!.colorIndex - 1) % theme.palette.length]
                      : 'transparent',
                  }}
                />
              ))
            )}
          </div>
        </div>
      )}

      {/* Hint / Undo Choice Dialog */}
      {choiceDialog === 'hint' && (
        <ChoiceActionDialog
          title="Get a Smart Hint"
          description="Highlight the strongest move on your 10×10 board."
          coinCost={AD_CONFIG.hintCoinCost}
          inventoryCount={state.inventory.hint ?? 0}
          adLabel="Watch Ad for Free Hint"
          onUseInventory={() => {
            if (consumePowerUp('hint')) {
              setChoiceDialog(null);
              applyHint();
            }
          }}
          onWatchAd={() => {
            setChoiceDialog(null);
            requestRewardedAd({
              placement: 'Block Puzzle Hint',
              rewardLabel: '1 Smart Hint',
              onVerified: applyHint,
            });
          }}
          onPayCoins={() => {
            if (spendCoins(AD_CONFIG.hintCoinCost, 'Block Puzzle Hint')) {
              setChoiceDialog(null);
              applyHint();
            }
          }}
          onClose={() => setChoiceDialog(null)}
        />
      )}

      {choiceDialog === 'undo' && (
        <ChoiceActionDialog
          title="Undo Last Move"
          description="Revert the board, score, and tray to the previous turn."
          coinCost={AD_CONFIG.undoCoinCost}
          inventoryCount={state.inventory.undo ?? 0}
          adLabel="Watch Ad for Free Undo"
          onUseInventory={() => {
            if (consumePowerUp('undo')) {
              setChoiceDialog(null);
              applyUndo();
            }
          }}
          onWatchAd={() => {
            setChoiceDialog(null);
            requestRewardedAd({
              placement: 'Block Puzzle Undo',
              rewardLabel: '1 Undo Move',
              onVerified: applyUndo,
            });
          }}
          onPayCoins={() => {
            if (spendCoins(AD_CONFIG.undoCoinCost, 'Block Puzzle Undo')) {
              setChoiceDialog(null);
              applyUndo();
            }
          }}
          onClose={() => setChoiceDialog(null)}
        />
      )}

      {status === 'paused' && (
        <ExitDialog
          mode="game"
          onCancel={() => setStatus('playing')}
          onConfirm={() => {
            saveBlockState({
              stage: stageMeta.stage,
              grid,
              score,
              combo,
              linesCleared,
              tray,
              undoStack: undoStack.slice(-8),
            });
            onExitHome();
          }}
        />
      )}

      {status === 'victory' && finishedSnapshot && (
        <VictoryModal
          title={stageMeta.title}
          score={finishedSnapshot.score}
          bestScore={finishedSnapshot.best}
          stars={finishedSnapshot.stars}
          coinsEarned={finishedSnapshot.coins}
          xpEarned={finishedSnapshot.xp}
          onClaimNormal={() => {}}
          onClaimTriple={() => {
            addXp(finishedSnapshot.xp);
          }}
          onNextStage={
            stageMeta.stage < BLOCK_STAGES.length
              ? () => onNextStage(stageMeta.stage + 1)
              : undefined
          }
          onHome={onExitHome}
        />
      )}

      {status === 'gameover' && (
        <GameOverModal
          score={score}
          bestScore={bestForGame}
          continueCoinCost={AD_CONFIG.continueCoinCost}
          onContinueWithAd={() =>
            requestRewardedAd({
              placement: 'Continue Block Puzzle',
              rewardLabel: 'Continue Board',
              onVerified: continueAfterGameOver,
            })
          }
          onContinueWithCoins={() => {
            if (spendCoins(AD_CONFIG.continueCoinCost, 'Continue Block Puzzle')) {
              continueAfterGameOver();
            }
          }}
          onRetry={restartStage}
          onHome={() => {
            saveBlockState(null);
            recordGameFinish({
              gameId: 'block',
              stage: stageMeta.stage,
              score,
              stars: starsNow,
              outcome: 'gameover',
              coinsEarned: Math.min(40, Math.round(score / 20)),
              xpEarned: 35,
              durationSec: Math.max(1, Math.round((Date.now() - startTime) / 1000)),
              linesCleared,
            });
            onExitHome();
          }}
        />
      )}
    </div>
  );
};
