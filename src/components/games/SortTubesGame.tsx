import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Lightbulb,
  Palette,
  Play,
  Plus,
  Redo2,
  RotateCcw,
  Undo2,
} from 'lucide-react';
import { isSortSolved, pourTube, TUBE_CAPACITY } from '../../game/logic/miniPuzzles';
import {
  canAutoFinishWaterSort,
  countCompletedBottles,
  findAutoFinishPour,
  findWaterSortHint,
  generateWaterSortLevel,
  getWaterColorSymbol,
  TOTAL_WATER_SORT_LEVELS,
  verifyWaterSortIntegrity,
  WATER_COLOR_MAP,
  WaterSortHint,
} from '../../game/logic/waterSortLevels';
import { sfx, startWaterPour, stopWaterPour } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ExitDialog } from '../Dialogs';
import { VictoryModal } from '../OutcomeModal';

const WS_SAVE_KEY = 'zyntra_water_sort_progress_v2';
const WS_SHAPE_KEY = 'zyntra_bottle_shape_v1';
const WS_SYMBOLS_KEY = 'zyntra_ws_symbols_v1';

type WaterSortMode = 'classic' | 'mystery' | 'limited';
type BottleShape = 'flask' | 'vial' | 'potion' | 'crystal';

const BOTTLE_SHAPES: Array<{ id: BottleShape; label: string; bodyClass: string; neckClass: string }> = [
  { id: 'flask', label: 'Flask', bodyClass: 'rounded-b-[26px] rounded-t-[6px]', neckClass: 'w-[58%] rounded-t-md' },
  { id: 'vial', label: 'Vial', bodyClass: 'rounded-b-[10px] rounded-t-[4px]', neckClass: 'w-[68%] rounded-t-sm' },
  { id: 'potion', label: 'Potion', bodyClass: 'rounded-b-[32px] rounded-t-[16px]', neckClass: 'w-[44%] rounded-t-md' },
  { id: 'crystal', label: 'Crystal', bodyClass: 'rounded-b-[8px] rounded-t-[14px] rotate-0 border-cyan-200/90', neckClass: 'w-[50%] rounded-t-sm' },
];

function loadBottleShape(): BottleShape {
  try {
    const raw = window.localStorage.getItem(WS_SHAPE_KEY);
    if (raw === 'flask' || raw === 'vial' || raw === 'potion' || raw === 'crystal') return raw;
  } catch {
    // ignore
  }
  return 'flask';
}

interface SavedWsState {
  level: number;
  tubes: string[][];
  moves: number;
  extraBottlesAdded: number;
}

interface PourAnimState {
  from: number;
  to: number;
  colorHex: string;
  colorLight: string;
  colorDark: string;
  sourceLayers: string[];
  phase: 'lift' | 'pour' | 'return';
  startX: number;
  startY: number;
  pourX: number;
  pourY: number;
  streamX: number;
  streamTop: number;
  streamHeight: number;
  dir: 1 | -1; // 1 = tilt right (pour rightwards), -1 = tilt left
  width: number;
  height: number;
}

function loadSavedWs(expectedLevel?: number): SavedWsState | null {
  try {
    const raw = window.localStorage.getItem(WS_SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as SavedWsState;
    if (expectedLevel && parsed.level !== expectedLevel) return null;
    if (!Array.isArray(parsed.tubes) || parsed.tubes.length === 0) return null;
    if (!verifyWaterSortIntegrity(parsed.tubes).valid) return null;
    return parsed;
  } catch {
    return null;
  }
}

export const SortTubesGame: React.FC<{
  gameId: 'water-sort' | 'color-sort';
  initialLevel?: number;
  onExitHome: () => void;
  onOpenThemeShop: () => void;
  onOpenLevels?: () => void;
  onCloudSync?: (level: number, completedCount: number, coins: number) => void;
}> = ({
  gameId,
  initialLevel,
  onExitHome,
  onOpenThemeShop,
  onOpenLevels,
  onCloudSync,
}) => {
  const {
    state,
    getSelectedTheme,
    recordGameFinish,
    addXp,
    consumePowerUp,
    requestRewardedAd,
    pushToast,
  } = useGameStore();
  const theme = getSelectedTheme(gameId);

  const highestSavedLevel = useMemo(() => {
    const recs = Object.values(state.stageProgress[gameId] ?? {}).filter((r) => r.completed);
    const maxDone = recs.reduce((m, r) => Math.max(m, r.stage), 0);
    return Math.min(TOTAL_WATER_SORT_LEVELS, Math.max(1, maxDone + 1));
  }, [state.stageProgress, gameId]);

  const startLvl = Math.max(1, Math.min(TOTAL_WATER_SORT_LEVELS, initialLevel ?? highestSavedLevel));

  const [levelNum, setLevelNum] = useState<number>(startLvl);
  const levelData = useMemo(() => generateWaterSortLevel(levelNum), [levelNum]);
  const effectiveDifficulty = levelData.difficulty;
  const effectiveCoins = Math.max(levelData.coinReward, 60);

  const initTubes = (lvl: number) => {
    const saved = gameId === 'water-sort' ? loadSavedWs(lvl) : null;
    if (saved) return saved.tubes.map((t) => [...t]);
    return generateWaterSortLevel(lvl).tubes.map((t) => [...t]);
  };

  const [tubes, setTubes] = useState<string[][]>(() => initTubes(startLvl));
  const [history, setHistory] = useState<string[][][]>([]);
  const [redoStack, setRedoStack] = useState<string[][][]>([]);
  const [selected, setSelected] = useState<number | null>(null);
  const [hint, setHint] = useState<WaterSortHint | null>(null);
  const [moves, setMoves] = useState<number>(() => {
    const saved = gameId === 'water-sort' ? loadSavedWs(startLvl) : null;
    return saved ? saved.moves : 0;
  });
  const [extraBottlesAdded, setExtraBottlesAdded] = useState<number>(() => {
    const saved = gameId === 'water-sort' ? loadSavedWs(startLvl) : null;
    return saved ? saved.extraBottlesAdded : 0;
  });
  const [pourAnim, setPourAnim] = useState<PourAnimState | null>(null);
  const [justCompletedIdx, setJustCompletedIdx] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [won, setWon] = useState(false);
  const [mode, setMode] = useState<WaterSortMode>('classic');
  const [bottleShape, setBottleShape] = useState<BottleShape>(() => loadBottleShape());
  const [showSymbols, setShowSymbols] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(WS_SYMBOLS_KEY) === '1';
    } catch {
      return false;
    }
  });
  const [pourStreak, setPourStreak] = useState(0);
  const [autoFinishing, setAutoFinishing] = useState(false);
  const [bonusMoves, setBonusMoves] = useState(0);
  const [outOfMoves, setOutOfMoves] = useState(false);

  const moveLimit = Math.max(8, levelData.parMoves + 4) + bonusMoves;
  const activeShape = BOTTLE_SHAPES.find((s) => s.id === bottleShape) ?? BOTTLE_SHAPES[0];

  const toggleSymbolsMode = () => {
    setShowSymbols((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(WS_SYMBOLS_KEY, next ? '1' : '0');
      } catch {
        // ignore
      }
      return next;
    });
    sfx.click();
  };

  const cycleBottleShape = () => {
    const idx = BOTTLE_SHAPES.findIndex((s) => s.id === bottleShape);
    const next = BOTTLE_SHAPES[(idx + 1) % BOTTLE_SHAPES.length];
    setBottleShape(next.id);
    sfx.bottleSelect();
    try {
      window.localStorage.setItem(WS_SHAPE_KEY, next.id);
    } catch {
      // ignore
    }
  };

  const arenaRef = useRef<HTMLElement>(null);
  const bottleRefs = useRef<Array<HTMLButtonElement | null>>([]);
  const timersRef = useRef<number[]>([]);
  const startTimeRef = useRef<number>(Date.now());

  const clearTimers = () => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  };

  useEffect(() => {
    sfx.levelStart();
    return () => {
      clearTimers();
      stopWaterPour();
    };
  }, []);

  // Save active level state reliably
  useEffect(() => {
    if (gameId !== 'water-sort' || won) return;
    try {
      const payload: SavedWsState = { level: levelNum, tubes, moves, extraBottlesAdded };
      window.localStorage.setItem(WS_SAVE_KEY, JSON.stringify(payload));
    } catch {
      // ignore storage errors
    }
  }, [gameId, levelNum, tubes, moves, extraBottlesAdded, won]);

  const loadLevel = (targetLvl: number, forceFresh = false) => {
    clearTimers();
    stopWaterPour();
    const safe = Math.max(1, Math.min(TOTAL_WATER_SORT_LEVELS, targetLvl));
    setLevelNum(safe);
    const freshTubes =
      !forceFresh && gameId === 'water-sort'
        ? initTubes(safe)
        : generateWaterSortLevel(safe).tubes.map((t) => [...t]);

    setTubes(freshTubes);
    setHistory([]);
    setRedoStack([]);
    setSelected(null);
    setHint(null);
    setMoves(0);
    setExtraBottlesAdded(0);
    setPourAnim(null);
    setJustCompletedIdx(null);
    setWon(false);
    setBonusMoves(0);
    setOutOfMoves(false);
    setPourStreak(0);
    setAutoFinishing(false);
    sfx.levelStart();
    startTimeRef.current = Date.now();
    if (forceFresh && gameId === 'water-sort') {
      try {
        window.localStorage.removeItem(WS_SAVE_KEY);
      } catch {
        // ignore
      }
    }
  };

  const colorStyleFor = (cid: string) => {
    const map = WATER_COLOR_MAP[cid];
    if (map) return map;
    const idx = Math.abs(parseInt(cid, 10) || 0) % theme.palette.length;
    const hex = theme.palette[idx];
    return { id: cid, name: cid, hex, light: hex, dark: hex };
  };

  const finalizePour = (resTubes: string[][], snapshotBefore: string[][], targetIdx: number) => {
    setHistory((prev) => [...prev.slice(-24), snapshotBefore]);
    setRedoStack([]);
    setTubes(resTubes);
    const nextMoves = moves + 1;
    setMoves(nextMoves);
    setPourAnim(null);

    const tgt = resTubes[targetIdx];
    const targetJustFilled =
      tgt && tgt.length === TUBE_CAPACITY && tgt.every((c) => c === tgt[0]);

    if (targetJustFilled) {
      setJustCompletedIdx(targetIdx);
      setPourStreak((s) => s + 1);
      sfx.bottlePure();
      const t = window.setTimeout(() => setJustCompletedIdx(null), 700);
      timersRef.current.push(t);
    } else {
      setPourStreak((s) => (tgt && tgt.length >= 2 && tgt[tgt.length - 1] === tgt[tgt.length - 2] ? s + 1 : 0));
      sfx.correctMove();
    }

    if (isSortSolved(resTubes)) {
      setAutoFinishing(false);
      const score = Math.max(150, 950 - nextMoves * 12 + levelData.colorCount * 40);
      const stars =
        nextMoves <= levelData.parMoves ? 3 : nextMoves <= levelData.parMoves + 6 ? 2 : 1;
      recordGameFinish({
        gameId,
        stage: levelNum,
        score,
        stars,
        outcome: 'victory',
        coinsEarned: effectiveCoins,
        xpEarned: levelData.xpReward,
        durationSec: Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000)),
      });
      const completedTotal =
        Object.values(state.stageProgress[gameId] ?? {}).filter((r) => r.completed).length + 1;
      onCloudSync?.(levelNum + 1, completedTotal, state.coins + effectiveCoins);
      try {
        window.localStorage.removeItem(WS_SAVE_KEY);
      } catch {
        // ignore
      }
      sfx.victory();
      setWon(true);
    } else if (mode === 'limited' && nextMoves >= moveLimit) {
      sfx.gameOver();
      setOutOfMoves(true);
    }
  };

  const handleTubeClick = (idx: number) => {
    if (won || paused || pourAnim || outOfMoves) return;

    if (selected === null) {
      if (tubes[idx].length > 0) {
        setSelected(idx);
        sfx.bottleSelect();
      }
      return;
    }

    if (selected === idx) {
      setSelected(null);
      sfx.click(theme.soundProfile);
      return;
    }

    const res = pourTube(tubes, selected, idx);
    if (!res.valid) {
      sfx.invalid();
      setSelected(tubes[idx].length > 0 ? idx : null);
      return;
    }

    const fromIdx = selected;
    const topColorId = tubes[fromIdx][tubes[fromIdx].length - 1];
    const colorObj = colorStyleFor(topColorId);
    const snapshotBefore = tubes.map((t) => [...t]);

    setSelected(null);
    setHint(null);

    // Measure exact coordinates for real gliding + tilting bottle animation!
    const arenaRect = arenaRef.current?.getBoundingClientRect();
    const fromRect = bottleRefs.current[fromIdx]?.getBoundingClientRect();
    const toRect = bottleRefs.current[idx]?.getBoundingClientRect();

    if (!arenaRect || !fromRect || !toRect) {
      sfx.bottleMove();
      startWaterPour(tubes[idx].length / TUBE_CAPACITY, 360);
      finalizePour(res.nextTubes, snapshotBefore, idx);
      return;
    }

    const dir: 1 | -1 = toRect.left >= fromRect.left ? 1 : -1;
    const bottleW = fromRect.width;
    const bottleH = fromRect.height - 16; // exclude bottom index label
    const startX = fromRect.left - arenaRect.left;
    const startY = fromRect.top - arenaRect.top;
    const targetCenterX = toRect.left - arenaRect.left + toRect.width / 2;
    const targetTopY = toRect.top - arenaRect.top;

    // Position the hovering bottle lip directly above target bottle center
    const offsetX = dir === 1 ? -bottleW * 0.88 : -bottleW * 0.12;
    const pourX = Math.max(4, Math.min(arenaRect.width - bottleW - 4, targetCenterX + offsetX));
    const pourY = Math.max(6, targetTopY - bottleH * 0.56);
    const streamTop = pourY + bottleH * 0.54;
    const streamHeight = Math.max(36, targetTopY + bottleH * 0.72 - streamTop);

    setPourAnim({
      from: fromIdx,
      to: idx,
      colorHex: colorObj.hex,
      colorLight: colorObj.light,
      colorDark: colorObj.dark,
      sourceLayers: [...tubes[fromIdx]],
      phase: 'lift',
      startX,
      startY,
      pourX,
      pourY,
      streamX: targetCenterX,
      streamTop,
      streamHeight,
      dir,
      width: bottleW,
      height: bottleH,
    });

    // Bottle begins lifting toward target
    sfx.bottleMove();

    // Phase 1 -> Phase 2: start liquid pouring stream & continuous synchronized pour audio
    const fillRatioStart = tubes[idx].length / TUBE_CAPACITY;
    const t1 = window.setTimeout(() => {
      startWaterPour(fillRatioStart, 560);
      setPourAnim((prev) => (prev ? { ...prev, phase: 'pour' } : null));
    }, 180);

    // Phase 2 -> Phase 3: fade out pour sound right as liquid finishes filling, glide back
    const t2 = window.setTimeout(() => {
      stopWaterPour();
      sfx.waterFill();
      setTubes(res.nextTubes);
      setPourAnim((prev) => (prev ? { ...prev, phase: 'return', sourceLayers: [...res.nextTubes[fromIdx]] } : null));
    }, 760);

    // Phase 3 -> Complete
    const t3 = window.setTimeout(() => {
      finalizePour(res.nextTubes, snapshotBefore, idx);
    }, 980);

    timersRef.current.push(t1, t2, t3);
  };

  // Undo & Redo BOTH strictly require watching a Rewarded Ad!
  const handleUndoWithAd = () => {
    if (pourAnim || history.length === 0 || won) return;
    requestRewardedAd({
      placement: `${title} – Undo Move`,
      rewardLabel: '1 Undo Move',
      onVerified: () => {
        setRedoStack((r) => [...r.slice(-24), tubes.map((t) => [...t])]);
        setTubes(history[history.length - 1]);
        setHistory((prev) => prev.slice(0, -1));
        setMoves((m) => Math.max(0, m - 1));
        setSelected(null);
        setHint(null);
        sfx.flip();
        pushToast('Move Undone', 'Returned to previous step.', 'info');
      },
    });
  };

  const handleRedoWithAd = () => {
    if (pourAnim || redoStack.length === 0 || won) return;
    requestRewardedAd({
      placement: `${title} – Redo Move`,
      rewardLabel: '1 Redo Move',
      onVerified: () => {
        setHistory((h) => [...h.slice(-24), tubes.map((t) => [...t])]);
        setTubes(redoStack[redoStack.length - 1]);
        setRedoStack((prev) => prev.slice(0, -1));
        setMoves((m) => m + 1);
        setSelected(null);
        setHint(null);
        sfx.flip();
        pushToast('Move Redone', 'Re-applied your next move.', 'info');
      },
    });
  };

  const handleHint = () => {
    if (pourAnim || won) return;
    const found = findWaterSortHint(tubes);
    if (!found) {
      pushToast('No direct hint found', 'Try Undo or add an Extra Bottle.', 'info');
      return;
    }
    if ((state.inventory.hint ?? 0) > 0) {
      consumePowerUp('hint');
    }
    setHint(found);
    setSelected(found.from);
    sfx.reward();
    pushToast(`Hint: Bottle ${found.from + 1} → ${found.to + 1}`, found.reason, 'info');
  };

  const handleAddExtraBottle = () => {
    if (extraBottlesAdded >= 2 || pourAnim || won) {
      pushToast('Limit reached', 'Up to 2 extra bottles per level.', 'info');
      return;
    }
    requestRewardedAd({
      placement: 'Water Sort Extra Bottle',
      rewardLabel: '+1 Empty Bottle',
      onVerified: () => {
        setTubes((prev) => [...prev, []]);
        setExtraBottlesAdded((n) => n + 1);
        sfx.reward();
        pushToast('Extra Bottle Added', 'Use it to maneuver colors safely.', 'info');
      },
    });
  };

  const bgGradient = theme.backgroundCss;
  const title = gameId === 'water-sort' ? 'Water Sort' : 'Color Sort';
  const completedBottles = countCompletedBottles(tubes);
  const autoFinishReady = useMemo(
    () => !won && !pourAnim && !outOfMoves && canAutoFinishWaterSort(tubes),
    [tubes, won, pourAnim, outOfMoves]
  );

  // Smoothly cascade auto-finish pours one step at a time
  useEffect(() => {
    if (!autoFinishing || won || paused || pourAnim || outOfMoves) return;
    const step = findAutoFinishPour(tubes);
    if (!step) {
      setAutoFinishing(false);
      return;
    }
    const t = window.setTimeout(() => {
      const res = pourTube(tubes, step.from, step.to);
      if (!res.valid) {
        setAutoFinishing(false);
        return;
      }
      sfx.bottleMove();
      finalizePour(res.nextTubes, tubes.map((x) => [...x]), step.to);
    }, 170);
    timersRef.current.push(t);
    return () => window.clearTimeout(t);
  }, [autoFinishing, tubes, won, paused, pourAnim, outOfMoves]);
  const gridCols =
    tubes.length <= 4
      ? 'grid-cols-4'
      : tubes.length <= 6
        ? 'grid-cols-3'
        : tubes.length <= 8
          ? 'grid-cols-4'
          : tubes.length <= 10
            ? 'grid-cols-5'
            : 'grid-cols-4';
  const bottleWidth =
    tubes.length >= 9 ? 'w-[54px] h-[142px]' : tubes.length >= 7 ? 'w-[60px] h-[156px]' : 'w-[64px] h-[168px]';
  const unitHeight =
    tubes.length >= 9 ? 'h-[26px]' : tubes.length >= 7 ? 'h-[29px]' : 'h-[32px]';

  const renderBottleGlass = (
    layers: string[],
    opts: {
      isSel?: boolean;
      isHintFrom?: boolean;
      isHintTo?: boolean;
      isPouringTarget?: boolean;
      isFullUniform?: boolean;
      pourColor?: string;
    } = {}
  ) => (
    <>
      {/* Crystal Glass Bottle Neck & Rim */}
      <div
        className={`${activeShape.neckClass} h-2.5 border-2 border-b-0 ${
          opts.isHintTo || opts.isPouringTarget
            ? 'border-amber-300 bg-amber-300/20'
            : opts.isFullUniform
              ? 'border-emerald-300 bg-emerald-300/25'
              : 'border-cyan-100/80 bg-white/15'
        }`}
      />

      {/* Glass Flask Body */}
      <div
        className={`relative ${bottleWidth} ${activeShape.bodyClass} border-2 p-[4px] flex flex-col-reverse gap-[2px] overflow-hidden shadow-[0_10px_22px_rgba(0,0,0,0.48),inset_0_0_12px_rgba(255,255,255,0.22)] ${
          opts.isSel || opts.isHintFrom
            ? 'border-amber-300 ring-2 ring-amber-300/70'
            : opts.isHintTo || opts.isPouringTarget
              ? 'border-emerald-300 ring-2 ring-emerald-300/70'
              : opts.isFullUniform
                ? 'border-emerald-300 shadow-[0_0_22px_rgba(52,211,153,0.65)]'
                : 'border-cyan-100/80'
        }`}
        style={{
          background:
            'linear-gradient(90deg, rgba(255,255,255,0.24) 0%, rgba(255,255,255,0.06) 24%, rgba(255,255,255,0.02) 72%, rgba(255,255,255,0.2) 100%)',
        }}
      >
        {/* Liquid Layers */}
        {Array.from({ length: TUBE_CAPACITY }).map((_, layerIdx) => {
          const cid = layers[layerIdx];
          if (!cid) return null;
          const col = colorStyleFor(cid);
          const isTop = layerIdx === layers.length - 1;
          // In Mystery mode, hide non-top layers that share a tube with different/lower stacks
          const isHidden =
            mode === 'mystery' &&
            !opts.isFullUniform &&
            !isTop &&
            layers.length >= 2 &&
            !layers.slice(layerIdx).every((x) => x === cid);

          return (
            <div
              key={layerIdx}
              className={`relative w-full ${unitHeight} transition-all duration-300 flex items-center justify-center ${
                layerIdx === 0 ? 'rounded-b-[20px]' : 'rounded-[2px]'
              } ${isTop ? 'rounded-t-[4px]' : ''} ${gameId === 'color-sort' ? 'rounded-full' : ''} ${
                isTop && opts.isPouringTarget ? 'animate-zyntra-ripple' : ''
              }`}
              style={{
                background: isHidden
                  ? 'linear-gradient(180deg, #475569 0%, #1e293b 55%, #0f172a 100%)'
                  : `linear-gradient(180deg, ${col.light} 0%, ${col.hex} 35%, ${col.dark} 100%)`,
                boxShadow: isTop && !isHidden ? 'inset 0 2px 3px rgba(255,255,255,0.6)' : undefined,
              }}
            >
              {isHidden ? (
                <span className="font-display text-xs font-extrabold text-cyan-200/90 drop-shadow">
                  ?
                </span>
              ) : (
                <>
                  {isTop && gameId === 'water-sort' && (
                    <span
                      aria-hidden="true"
                      className="absolute inset-x-0 top-0 h-1.5 rounded-full bg-white/45"
                    />
                  )}
                  {showSymbols && (
                    <span
                      aria-hidden="true"
                      className="relative z-10 text-[11px] font-black text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.85)] leading-none"
                    >
                      {getWaterColorSymbol(cid)}
                    </span>
                  )}
                </>
              )}
            </div>
          );
        })}

        {/* Animated Bubbles & Splash inside Target Bottle while pouring */}
        {opts.isPouringTarget && opts.pourColor && (
          <>
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-[28%] bottom-6 w-2 h-2 rounded-full bg-white/75 animate-zyntra-bubble"
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute right-[28%] bottom-8 w-1.5 h-1.5 rounded-full bg-white/80 animate-zyntra-bubble"
              style={{ animationDelay: '160ms' }}
            />
            <span
              aria-hidden="true"
              className="pointer-events-none absolute left-[48%] bottom-10 w-2.5 h-2.5 rounded-full opacity-80 animate-zyntra-bubble"
              style={{ backgroundColor: opts.pourColor, animationDelay: '90ms' }}
            />
          </>
        )}

        {/* Vertical Glass Specular Reflection */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute left-[5px] top-1.5 bottom-3 w-[4px] rounded-full bg-gradient-to-b from-white/60 via-white/20 to-white/45"
        />
      </div>
    </>
  );

  return (
    <div
      className="relative flex flex-col w-full h-full overflow-hidden select-none touch-manipulation"
      style={{ background: bgGradient }}
    >
      {/* Top Header with Level Nav Pills */}
      <header className="relative z-10 flex items-center justify-between gap-2 px-3 pt-2.5 pb-1.5 shrink-0">
        <button
          type="button"
          onClick={() => {
            stopWaterPour();
            setPaused(true);
          }}
          aria-label={`Pause ${title}`}
          className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white shrink-0"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={levelNum <= 1 || Boolean(pourAnim)}
            onClick={() => loadLevel(levelNum - 1, true)}
            aria-label="Previous level"
            className="w-8 h-8 rounded-full bg-blue-600/85 border border-cyan-300/45 flex items-center justify-center text-white disabled:opacity-40"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenLevels}
            className="zyntra-shimmer px-4 h-9 rounded-full bg-gradient-to-b from-sky-400 via-blue-600 to-indigo-800 border-2 border-cyan-200/75 shadow-[0_4px_14px_rgba(37,99,235,0.55)] font-display text-sm font-extrabold text-white tracking-wide whitespace-nowrap"
          >
            Level {levelNum}
          </button>

          <button
            type="button"
            disabled={levelNum >= TOTAL_WATER_SORT_LEVELS || Boolean(pourAnim)}
            onClick={() => loadLevel(levelNum + 1, true)}
            aria-label="Next level"
            className="w-8 h-8 rounded-full bg-blue-600/85 border border-cyan-300/45 flex items-center justify-center text-white disabled:opacity-40"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>

        <button
          type="button"
          onClick={onOpenThemeShop}
          aria-label={`Open ${title} Theme Shop`}
          className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-cyan-300 shrink-0"
        >
          <Palette className="w-5 h-5" />
        </button>
      </header>

      {/* Compact Live Counters + Special Mode & Bottle Shape Bar */}
      <div className="relative z-10 flex flex-col gap-1.5 px-3.5 pb-1 shrink-0">
        <div className="flex items-center justify-between text-[11px] font-semibold text-cyan-100/90 tabular-nums px-0.5">
          <span className="flex items-center gap-1.5">
            <span>{effectiveDifficulty} · {completedBottles}/{levelData.colorCount} Pure</span>
            {pourStreak >= 2 && (
              <span className="px-1.5 py-0.5 rounded-full bg-amber-400/20 border border-amber-300/60 text-[9px] font-black text-amber-200">
                Combo x{pourStreak}
              </span>
            )}
          </span>
          <span className={mode === 'limited' && moveLimit - moves <= 3 ? 'text-rose-300 font-extrabold' : ''}>
            {mode === 'limited'
              ? `Moves Left: ${Math.max(0, moveLimit - moves)}`
              : `Bottles: ${tubes.length} · Moves: ${moves}`}
          </span>
        </div>

        <div className="flex items-center justify-between gap-1.5">
          <div className="flex items-center gap-1 bg-black/30 p-0.5 rounded-xl border border-white/10">
            {(
              [
                { id: 'classic', label: 'Classic' },
                { id: 'mystery', label: 'Mystery ?' },
                { id: 'limited', label: 'Moves' },
              ] as Array<{ id: WaterSortMode; label: string }>
            ).map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => {
                  setMode(m.id);
                  setOutOfMoves(false);
                  setBonusMoves(0);
                  sfx.click();
                }}
                className={`px-2 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer ${
                  mode === m.id
                    ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 shadow'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={toggleSymbolsMode}
              aria-pressed={showSymbols}
              aria-label="Toggle colorblind symbols overlay"
              className={`px-2 py-1 rounded-xl border text-[10px] font-extrabold cursor-pointer whitespace-nowrap ${
                showSymbols
                  ? 'bg-emerald-400/25 border-emerald-300/75 text-emerald-200'
                  : 'bg-white/10 hover:bg-white/20 border-white/20 text-slate-200'
              }`}
            >
              {showSymbols ? 'Symbols ON' : 'Symbols'}
            </button>

            <button
              type="button"
              onClick={cycleBottleShape}
              aria-label={`Bottle shape: ${activeShape.label}. Tap to change`}
              className="px-2 py-1 rounded-xl bg-white/10 hover:bg-white/20 border border-amber-300/35 text-[10px] font-extrabold text-amber-200 cursor-pointer whitespace-nowrap"
            >
              {activeShape.label} ▾
            </button>
          </div>
        </div>
      </div>

      {/* Main Bottle Arena */}
      <main
        ref={arenaRef}
        className="relative z-10 flex-1 flex flex-col items-center justify-center px-3 min-h-0 overflow-hidden"
      >
        <div
          data-testid="water-sort-board"
          className={`grid ${gridCols} gap-x-3 gap-y-5 items-end justify-items-center max-w-[360px] w-full py-2`}
        >
          {tubes.map((tube, idx) => {
            const isSel = selected === idx;
            const isHintFrom = hint?.from === idx;
            const isHintTo = hint?.to === idx;
            const isFlyingSource = pourAnim?.from === idx;
            const isPouringTarget = pourAnim?.to === idx && pourAnim.phase === 'pour';
            const isFullUniform =
              tube.length === TUBE_CAPACITY && tube.every((c) => c === tube[0]);

            return (
              <button
                key={idx}
                ref={(el) => {
                  bottleRefs.current[idx] = el;
                }}
                type="button"
                aria-label={`Bottle ${idx + 1}, ${tube.length} of ${TUBE_CAPACITY} layers`}
                onClick={() => handleTubeClick(idx)}
                className={`relative flex flex-col items-center focus:outline-none transition-transform duration-200 ${
                  isFlyingSource
                    ? 'opacity-20 scale-95'
                    : isSel
                      ? '-translate-y-5 scale-105 z-20'
                      : justCompletedIdx === idx
                        ? 'animate-zyntra-bottle-done z-20'
                        : 'hover:-translate-y-1.5'
                }`}
              >
                {renderBottleGlass(tube, {
                  isSel,
                  isHintFrom,
                  isHintTo,
                  isPouringTarget,
                  isFullUniform,
                  pourColor: pourAnim?.colorLight,
                })}
                {justCompletedIdx === idx && (
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute -top-2 left-1/2 -translate-x-1/2 flex gap-1 z-30"
                  >
                    {['#fde047', '#34d399', '#38bdf8', '#f472b6', '#fb923c'].map((col, si) => (
                      <span
                        key={si}
                        className="w-2 h-2 rounded-full animate-zyntra-bubble"
                        style={{ backgroundColor: col, animationDelay: `${si * 60}ms` }}
                      />
                    ))}
                  </div>
                )}
                <span className="mt-1 text-[9px] font-mono text-white/55 tabular-nums">
                  {idx + 1}
                </span>
              </button>
            );
          })}
        </div>

        {/* Flying Gliding & Tilting Pour Bottle Overlay */}
        {pourAnim && (
          <>
            {/* Flowing Glossy Liquid Stream */}
            {pourAnim.phase === 'pour' && (
              <div
                aria-hidden="true"
                className="pointer-events-none absolute z-30 w-[9px] rounded-full animate-zyntra-pour-stream shadow-[0_0_12px_rgba(255,255,255,0.65)]"
                style={{
                  left: pourAnim.streamX - 4.5,
                  top: pourAnim.streamTop,
                  height: pourAnim.streamHeight,
                  background: `linear-gradient(180deg, ${pourAnim.colorLight} 0%, ${pourAnim.colorHex} 55%, ${pourAnim.colorDark} 100%)`,
                }}
              />
            )}

            {/* Animated Gliding & Tilting Source Bottle */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute z-40 flex flex-col items-center"
              style={{
                left: 0,
                top: 0,
                width: pourAnim.width,
                transform:
                  pourAnim.phase === 'lift'
                    ? `translate3d(${pourAnim.pourX}px, ${pourAnim.pourY}px, 0) rotate(${pourAnim.dir * 52}deg) scale(1.04)`
                    : pourAnim.phase === 'pour'
                      ? `translate3d(${pourAnim.pourX}px, ${pourAnim.pourY + 4}px, 0) rotate(${pourAnim.dir * 66}deg) scale(1.06)`
                      : `translate3d(${pourAnim.startX}px, ${pourAnim.startY}px, 0) rotate(0deg) scale(1)`,
                transition:
                  pourAnim.phase === 'return'
                    ? 'transform 220ms cubic-bezier(0.25, 1, 0.4, 1)'
                    : 'transform 190ms cubic-bezier(0.2, 0.9, 0.3, 1.1)',
                transformOrigin: '50% 25%',
              }}
            >
              {renderBottleGlass(pourAnim.sourceLayers, { isSel: true })}
            </div>
          </>
        )}

        {autoFinishReady && !autoFinishing && (
          <button
            type="button"
            onClick={() => {
              sfx.reward();
              setAutoFinishing(true);
            }}
            className="zyntra-shimmer mt-2 px-4 h-9 rounded-full zyntra-btn-emerald border border-lime-200/80 font-display text-xs font-extrabold shadow-lg animate-zyntra-pop cursor-pointer"
          >
            Auto-Finish Level
          </button>
        )}
      </main>

      {/* Bottom 3D Glossy Controls: Undo (AD), Redo (AD), Hint, Restart, +Bottle (AD) */}
      <nav
        aria-label={`${title} controls`}
        className="relative z-10 px-2.5 pt-1 pb-2 grid grid-cols-5 gap-1.5 shrink-0"
      >
        <div className="relative">
          <button
            type="button"
            onClick={handleUndoWithAd}
            disabled={history.length === 0 || Boolean(pourAnim)}
            className="w-full h-12 rounded-2xl bg-gradient-to-b from-sky-400 to-blue-700 border border-sky-200/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_12px_rgba(37,99,235,0.45)] font-display text-[10px] font-extrabold text-white flex flex-col items-center justify-center disabled:opacity-40"
          >
            <Undo2 className="w-4 h-4" />
            <span>Undo</span>
          </button>
          <span className="pointer-events-none z-10 absolute -top-1.5 -right-1 px-1 h-4 rounded-full bg-amber-400 border border-slate-900 text-[8px] font-black text-slate-950 flex items-center gap-0.5 shadow">
            <Play className="w-2 h-2 fill-current" />
            AD
          </span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={handleRedoWithAd}
            disabled={redoStack.length === 0 || Boolean(pourAnim)}
            className="w-full h-12 rounded-2xl bg-gradient-to-b from-indigo-400 to-purple-700 border border-indigo-200/55 shadow-[inset_0_1px_0_rgba(255,255,255,0.5),0_4px_12px_rgba(124,58,237,0.45)] font-display text-[10px] font-extrabold text-white flex flex-col items-center justify-center disabled:opacity-40"
          >
            <Redo2 className="w-4 h-4" />
            <span>Redo</span>
          </button>
          <span className="pointer-events-none z-10 absolute -top-1.5 -right-1 px-1 h-4 rounded-full bg-amber-400 border border-slate-900 text-[8px] font-black text-slate-950 flex items-center gap-0.5 shadow">
            <Play className="w-2 h-2 fill-current" />
            AD
          </span>
        </div>

        <div className="relative">
          <button
            type="button"
            onClick={handleHint}
            disabled={Boolean(pourAnim)}
            className="w-full h-12 rounded-2xl zyntra-btn-emerald font-display text-[10px] font-extrabold flex flex-col items-center justify-center"
          >
            <Lightbulb className="w-4 h-4" />
            <span>Hint</span>
          </button>
          <span className="pointer-events-none z-10 absolute -top-1.5 -right-1 min-w-[18px] px-1 h-[18px] rounded-full bg-rose-500 border border-white text-white text-[9px] font-mono font-bold flex items-center justify-center tabular-nums shadow">
            {state.inventory.hint ?? 0}
          </span>
        </div>

        <button
          type="button"
          onClick={() => loadLevel(levelNum, true)}
          disabled={Boolean(pourAnim)}
          className="h-12 rounded-2xl zyntra-btn-primary font-display text-[10px] font-extrabold text-white flex flex-col items-center justify-center"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restart</span>
        </button>

        <div className="relative">
          <button
            type="button"
            onClick={handleAddExtraBottle}
            disabled={extraBottlesAdded >= 2 || Boolean(pourAnim)}
            className="w-full h-12 rounded-2xl zyntra-btn-gold font-display text-[10px] font-extrabold flex flex-col items-center justify-center disabled:opacity-40"
          >
            <Plus className="w-4 h-4 stroke-[3]" />
            <span>+Bottle</span>
          </button>
          <span className="pointer-events-none z-10 absolute -top-1.5 -right-1 px-1 h-4 rounded-full bg-rose-500 border border-white text-[8px] font-black text-white flex items-center shadow">
            AD
          </span>
        </div>
      </nav>

      <AdBanner placement={`${title} Screen`} compact />

      {paused && (
        <ExitDialog mode="game" onCancel={() => setPaused(false)} onConfirm={onExitHome} />
      )}
      {outOfMoves && !won && (
        <div
          role="dialog"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-[300px] rounded-3xl zyntra-surface p-5 flex flex-col items-center text-center gap-3 border border-amber-300/40">
            <h2 className="font-display text-xl font-extrabold text-amber-300">Out of Moves!</h2>
            <p className="text-xs text-slate-200">
              Watch a short ad to add <strong>+5 Extra Moves</strong> and keep your progress.
            </p>
            <button
              type="button"
              onClick={() =>
                requestRewardedAd({
                  placement: `${title} +5 Moves`,
                  rewardLabel: '+5 Extra Moves',
                  onVerified: () => {
                    setBonusMoves((b) => b + 5);
                    setOutOfMoves(false);
                    sfx.reward();
                  },
                })
              }
              className="zyntra-shimmer w-full h-11 rounded-2xl zyntra-btn-gold font-display font-extrabold text-xs cursor-pointer"
            >
              +5 Moves · Watch AD
            </button>
            <button
              type="button"
              onClick={() => loadLevel(levelNum, true)}
              className="w-full h-10 rounded-xl bg-white/10 hover:bg-white/20 text-xs font-bold text-white cursor-pointer"
            >
              Restart Level
            </button>
          </div>
        </div>
      )}
      {won && (
        <VictoryModal
          title={`${title} Level ${levelNum} Clear!`}
          score={Math.max(150, 950 - moves * 12 + levelData.colorCount * 40)}
          bestScore={Math.max(
            state.bestScores[gameId] ?? 0,
            Math.max(150, 950 - moves * 12 + levelData.colorCount * 40)
          )}
          stars={moves <= levelData.parMoves ? 3 : moves <= levelData.parMoves + 6 ? 2 : 1}
          coinsEarned={effectiveCoins}
          xpEarned={levelData.xpReward}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(levelData.xpReward)}
          onNextStage={
            levelNum < TOTAL_WATER_SORT_LEVELS ? () => loadLevel(levelNum + 1, true) : undefined
          }
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
