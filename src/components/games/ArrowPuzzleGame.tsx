import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Heart,
  Lightbulb,
  Palette,
  Play,
  RotateCcw,
  Sparkles,
} from 'lucide-react';
import {
  ARROW_MAX_LIVES,
  ArrowDir,
  ArrowTile,
  DIR_VECTOR,
  checkArrowExit,
  countReadyArrows,
  findArrowHint,
  generateArrowLevel,
} from '../../game/logic/arrowPuzzle';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { VictoryModal } from '../OutcomeModal';

interface ArrowPuzzleGameProps {
  initialStage?: number;
  onExitHome: () => void;
  onOpenThemeShop: () => void;
}

interface FlyingArrow {
  tile: ArrowTile;
  id: string;
}

interface BlockedBeam {
  fromRow: number;
  fromCol: number;
  toRow: number;
  toCol: number;
  blockerId: number | null;
}

const TILE_STYLES = [
  { bg: 'linear-gradient(180deg, #22d3ee 0%, #0284c7 100%)', ink: '#041c2c', border: '#a5f3fc' },
  { bg: 'linear-gradient(180deg, #c084fc 0%, #7c3aed 100%)', ink: '#1e0638', border: '#e9d5ff' },
  { bg: 'linear-gradient(180deg, #34d399 0%, #059669 100%)', ink: '#022c22', border: '#a7f3d0' },
  { bg: 'linear-gradient(180deg, #fde047 0%, #d97706 100%)', ink: '#2c1502', border: '#fef08a' },
  { bg: 'linear-gradient(180deg, #fb7185 0%, #e11d48 100%)', ink: '#320411', border: '#fecdd3' },
  { bg: 'linear-gradient(180deg, #60a5fa 0%, #2563eb 100%)', ink: '#081b44', border: '#bfdbfe' },
];

function difficultyBadgeClasses(diff: string): string {
  switch (diff) {
    case 'Easy':
      return 'bg-emerald-500/25 border-emerald-300/60 text-emerald-200';
    case 'Medium':
      return 'bg-sky-500/25 border-sky-300/60 text-sky-200';
    case 'Hard':
      return 'bg-amber-500/25 border-amber-300/60 text-amber-200';
    default:
      return 'bg-rose-500/25 border-rose-300/60 text-rose-200';
  }
}

const ArrowSvg: React.FC<{ dir: ArrowDir; color: string }> = ({ dir, color }) => {
  const rotation = dir === 'RIGHT' ? 0 : dir === 'DOWN' ? 90 : dir === 'LEFT' ? 180 : 270;
  return (
    <svg
      viewBox="0 0 32 32"
      className="w-[70%] h-[70%] transition-transform"
      style={{ transform: `rotate(${rotation}deg)` }}
      aria-hidden="true"
    >
      <path
        d="M6 16h19M18 9l7 7-7 7"
        stroke={color}
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        fill="none"
      />
    </svg>
  );
};

export const ArrowPuzzleGame: React.FC<ArrowPuzzleGameProps> = ({
  initialStage = 1,
  onExitHome,
  onOpenThemeShop,
}) => {
  const {
    state,
    levelInfo,
    addXp,
    consumePowerUp,
    requestRewardedAd,
    recordGameFinish,
    pushToast,
  } = useGameStore();

  const startTimeRef = useRef<number>(Date.now());
  const finishRecordedRef = useRef<boolean>(false);

  const highestDone = useMemo(() => {
    const recs = Object.values(state.stageProgress['arrow-puzzle'] ?? {}).filter(
      (r) => r.completed
    );
    return recs.reduce((m, r) => Math.max(m, r.stage), 0);
  }, [state.stageProgress]);

  const [stage, setStage] = useState<number>(() =>
    Math.max(1, initialStage > 1 ? initialStage : highestDone + 1)
  );
  const board = useMemo(() => generateArrowLevel(stage), [stage]);

  const [arrows, setArrows] = useState<ArrowTile[]>(board.arrows);
  const [lives, setLives] = useState<number>(ARROW_MAX_LIVES);
  const [score, setScore] = useState<number>(0);
  const [combo, setCombo] = useState<number>(0);
  const [moves, setMoves] = useState<number>(0);
  const [hintId, setHintId] = useState<number | null>(null);
  const [flying, setFlying] = useState<FlyingArrow | null>(null);
  const [blockedBeam, setBlockedBeam] = useState<BlockedBeam | null>(null);
  const [shaking, setShaking] = useState<boolean>(false);
  const [status, setStatus] = useState<'playing' | 'won' | 'lost'>('playing');
  const [respawnUsed, setRespawnUsed] = useState<boolean>(false);
  const [busy, setBusy] = useState<boolean>(false);

  const readyCount = useMemo(
    () => countReadyArrows(arrows, board.rows, board.cols),
    [arrows, board.rows, board.cols]
  );

  useEffect(() => {
    setArrows(board.arrows);
    setLives(ARROW_MAX_LIVES);
    setScore(0);
    setCombo(0);
    setMoves(0);
    setHintId(null);
    setFlying(null);
    setBlockedBeam(null);
    setShaking(false);
    setStatus('playing');
    setRespawnUsed(false);
    setBusy(false);
    startTimeRef.current = Date.now();
    finishRecordedRef.current = false;
  }, [board]);

  const restartLevel = (nextStage = stage) => {
    sfx.click();
    if (nextStage !== stage) {
      setStage(Math.max(1, nextStage));
      return;
    }
    const fresh = generateArrowLevel(stage);
    setArrows(fresh.arrows);
    setLives(ARROW_MAX_LIVES);
    setScore(0);
    setCombo(0);
    setMoves(0);
    setHintId(null);
    setFlying(null);
    setBlockedBeam(null);
    setShaking(false);
    setStatus('playing');
    setRespawnUsed(false);
    setBusy(false);
    startTimeRef.current = Date.now();
    finishRecordedRef.current = false;
  };

  const handleTileTap = (tile: ArrowTile) => {
    if (status !== 'playing' || busy) return;
    setMoves((m) => m + 1);

    const exitCheck = checkArrowExit(arrows, board.rows, board.cols, tile.id);
    if (exitCheck.canExit) {
      setBusy(true);
      setHintId(null);
      const nextCombo = combo + 1;
      const gained = 40 + nextCombo * 10;
      const nextScore = score + gained;
      const remaining = arrows.filter((a) => a.id !== tile.id);

      setCombo(nextCombo);
      setScore(nextScore);
      setArrows(remaining);
      setFlying({ tile, id: `${tile.id}-${Date.now()}` });
      sfx.arrowExit(nextCombo);
      addXp(4, 'Arrow Cleared');

      window.setTimeout(() => {
        setFlying(null);
        setBusy(false);
        if (remaining.length === 0) {
          sfx.victory();
          setStatus('won');
        }
      }, 210);
    } else {
      setCombo(0);
      setBlockedBeam({
        fromRow: tile.row,
        fromCol: tile.col,
        toRow: exitCheck.blockerRow,
        toCol: exitCheck.blockerCol,
        blockerId: exitCheck.blockerId,
      });
      setShaking(true);
      sfx.arrowBlocked();

      const nextLives = Math.max(0, lives - 1);
      setLives(nextLives);
      window.setTimeout(() => sfx.lifeLost(), 90);

      window.setTimeout(() => {
        setShaking(false);
        setBlockedBeam(null);
      }, 360);

      if (nextLives === 0) {
        window.setTimeout(() => {
          sfx.gameOver();
          setStatus('lost');
        }, 280);
      } else if (nextLives === 1) {
        pushToast('Last Life!', 'Check blocking arrows before tapping.', 'error');
      } else {
        pushToast('Path Blocked!', 'Remove the arrow in front first.', 'info');
      }
    }
  };

  const handleHint = () => {
    if (status !== 'playing' || arrows.length === 0) return;
    const target = findArrowHint(arrows, board.rows, board.cols);
    if (!target) return;

    if ((state.inventory.hint ?? 0) > 0) {
      consumePowerUp('hint');
      setHintId(target.id);
      sfx.click();
      pushToast('Hint Ready', `Tap the glowing gold arrow (${DIR_VECTOR[target.dir].label})!`, 'info');
    } else {
      requestRewardedAd({
        placement: 'Arrow Puzzle – Smart Hint',
        rewardLabel: 'Highlight clear arrow',
        onVerified: () => {
          setHintId(target.id);
          pushToast('Hint Ready', `Tap the glowing gold arrow (${DIR_VECTOR[target.dir].label})!`, 'info');
        },
      });
    }
  };

  const handleWinClaim = (mult: number) => {
    if (finishRecordedRef.current) return;
    finishRecordedRef.current = true;
    const stars = lives >= 3 ? 3 : lives === 2 ? 2 : 1;
    const finalScore = score + lives * 120;
    const dur = Math.max(1, Math.round((Date.now() - startTimeRef.current) / 1000));
    recordGameFinish({
      gameId: 'arrow-puzzle',
      stage,
      score: finalScore,
      stars,
      outcome: 'victory',
      coinsEarned: board.coinReward * mult,
      xpEarned: board.xpReward,
      durationSec: dur,
      linesCleared: board.initialCount,
    });
  };

  const tileByCoord = useMemo(() => {
    const map = new Map<string, ArrowTile>();
    for (const a of arrows) map.set(`${a.row},${a.col}`, a);
    return map;
  }, [arrows]);

  const flyingTransform = useMemo(() => {
    if (!flying) return '';
    switch (flying.tile.dir) {
      case 'UP':
        return 'translate(-50%, -480%) scale(0.85)';
      case 'DOWN':
        return 'translate(-50%, 380%) scale(0.85)';
      case 'LEFT':
        return 'translate(-480%, -50%) scale(0.85)';
      default:
        return 'translate(380%, -50%) scale(0.85)';
    }
  }, [flying]);

  const starsEarned = lives >= 3 ? 3 : lives === 2 ? 2 : 1;
  const finalScoreForModal = score + lives * 120;
  const xpPercent = Math.max(4, Math.min(100, Math.round(levelInfo.progressPct)));

  return (
    <div
      className="relative flex flex-col w-full h-full overflow-hidden select-none text-white"
      style={{
        background: 'linear-gradient(180deg, #0b1c38 0%, #0b122b 45%, #060918 100%)',
      }}
    >
      {/* Top Bar */}
      <header className="shrink-0 px-3 pt-2.5 pb-1.5 flex items-center justify-between gap-2 bg-[#071024]/90 border-b border-cyan-300/20">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onExitHome();
          }}
          aria-label="Back to Home"
          className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center cursor-pointer shrink-0"
        >
          <ChevronLeft className="w-5 h-5 text-white" />
        </button>

        <div className="min-w-0 text-center flex-1">
          <h1 className="font-display text-base font-extrabold tracking-wide text-cyan-200 leading-none">
            Arrow Puzzle
          </h1>
          <div className="flex items-center justify-center gap-1.5 mt-1">
            <span
              className={`px-1.5 py-0.5 rounded-full border text-[9px] font-black uppercase tracking-wider ${difficultyBadgeClasses(
                board.difficulty
              )}`}
            >
              {board.difficulty}
            </span>
            <span className="text-[10px] font-bold text-slate-200 tabular-nums">
              Lv. {stage} · {board.rows}×{board.cols}
            </span>
          </div>
        </div>

        <button
          type="button"
          onClick={() => {
            sfx.click();
            onOpenThemeShop();
          }}
          aria-label="Open Theme Shop"
          className="w-9 h-9 rounded-xl bg-violet-500/25 border border-violet-300/40 flex items-center justify-center cursor-pointer shrink-0"
        >
          <Palette className="w-4 h-4 text-violet-200" />
        </button>
      </header>

      {/* HUD Strip: Lives + Score + Remaining + XP Bar */}
      <div className="shrink-0 px-3 pt-2 space-y-1.5">
        <div className="grid grid-cols-3 gap-1.5">
          {/* 3 Lives */}
          <div
            data-testid="arrow-lives"
            data-lives={lives}
            className={`rounded-xl px-2 py-1.5 border flex items-center justify-center gap-1 ${
              lives === 1
                ? 'bg-rose-950/60 border-rose-400 animate-pulse'
                : 'bg-[#101836]/90 border-white/15'
            }`}
          >
            {Array.from({ length: ARROW_MAX_LIVES }).map((_, idx) => {
              const alive = idx < lives;
              return (
                <Heart
                  key={idx}
                  className={`w-4 h-4 transition-all ${
                    alive ? 'fill-rose-500 text-rose-400 scale-100' : 'text-slate-600 scale-90'
                  }`}
                />
              );
            })}
            {lives === 1 && (
              <span className="text-[8px] font-black text-rose-300 uppercase ml-0.5">Last!</span>
            )}
          </div>

          {/* Score */}
          <div className="rounded-xl px-2 py-1 bg-[#101836]/90 border border-white/15 text-center leading-tight">
            <p className="text-[8px] font-bold uppercase tracking-wider text-cyan-200/75">
              Score {combo > 1 ? `· ${combo}x` : ''}
            </p>
            <p
              data-testid="arrow-score"
              className="font-mono text-sm font-extrabold text-amber-300 tabular-nums"
            >
              {score}
            </p>
          </div>

          {/* Remaining Arrows */}
          <div className="rounded-xl px-2 py-1 bg-[#101836]/90 border border-white/15 text-center leading-tight">
            <p className="text-[8px] font-bold uppercase tracking-wider text-cyan-200/75">Left</p>
            <p
              data-testid="arrow-remaining"
              className="font-mono text-sm font-extrabold text-cyan-200 tabular-nums"
            >
              {arrows.length}/{board.initialCount}
            </p>
          </div>
        </div>

        {/* XP Progress Bar */}
        <div className="rounded-xl bg-[#0d1430]/90 border border-white/10 px-2.5 py-1 flex items-center gap-2">
          <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
          <span className="text-[9px] font-extrabold text-amber-200 whitespace-nowrap tabular-nums">
            XP Lv.{levelInfo.level}
          </span>
          <div className="flex-1 h-1.5 rounded-full bg-black/50 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-300 to-amber-300 transition-all duration-300"
              style={{ width: `${xpPercent}%` }}
            />
          </div>
          <span className="text-[9px] font-bold text-cyan-200/80 tabular-nums">
            {readyCount} free
          </span>
        </div>

        {/* Quick Level & Difficulty Selector */}
        <div className="flex items-center justify-between gap-1">
          <button
            type="button"
            aria-label="Previous level"
            disabled={stage <= 1}
            onClick={() => restartLevel(stage - 1)}
            className="w-7 h-7 rounded-lg bg-white/10 disabled:opacity-35 border border-white/15 flex items-center justify-center cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <div className="flex items-center gap-1 flex-1 justify-center">
            {[
              { label: 'Easy', lv: 1 },
              { label: 'Med', lv: 6 },
              { label: 'Hard', lv: 16 },
              { label: 'Expert', lv: 31 },
            ].map((tier) => {
              const active =
                (tier.label === 'Easy' && board.difficulty === 'Easy') ||
                (tier.label === 'Med' && board.difficulty === 'Medium') ||
                (tier.label === 'Hard' && board.difficulty === 'Hard') ||
                (tier.label === 'Expert' && board.difficulty === 'Expert');
              return (
                <button
                  key={tier.label}
                  type="button"
                  onClick={() => restartLevel(tier.lv)}
                  className={`px-2 py-1 rounded-lg text-[9px] font-extrabold border transition cursor-pointer ${
                    active
                      ? 'bg-cyan-400/30 border-cyan-300 text-white'
                      : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  {tier.label}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            aria-label="Next level"
            onClick={() => restartLevel(stage + 1)}
            className="w-7 h-7 rounded-lg bg-white/10 border border-white/15 flex items-center justify-center cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Main Puzzle Board */}
      <div className="flex-1 min-h-0 flex flex-col items-center justify-center px-3 py-2">
        <div
          data-testid="arrow-board"
          className={`relative w-full max-w-[368px] aspect-square rounded-2xl p-2 bg-[#070f24]/95 border-2 border-cyan-400/35 shadow-[0_14px_38px_rgba(0,0,0,0.6)] transition-transform ${
            shaking ? 'animate-[bounce_0.16s_ease-in-out_2] border-rose-400' : ''
          }`}
        >
          {/* Grid */}
          <div
            className="relative w-full h-full grid gap-1"
            style={{
              gridTemplateColumns: `repeat(${board.cols}, minmax(0, 1fr))`,
              gridTemplateRows: `repeat(${board.rows}, minmax(0, 1fr))`,
            }}
          >
            {Array.from({ length: board.rows * board.cols }).map((_, idx) => {
              const r = Math.floor(idx / board.cols);
              const c = idx % board.cols;
              const tile = tileByCoord.get(`${r},${c}`);
              if (!tile) {
                return (
                  <div
                    key={`empty-${r}-${c}`}
                    className="rounded-lg bg-white/[0.03] border border-white/[0.05]"
                  />
                );
              }
              const style = TILE_STYLES[tile.colorIndex % TILE_STYLES.length];
              const isHint = hintId === tile.id;
              const isBlocker = blockedBeam?.blockerId === tile.id;
              const isReady = checkArrowExit(arrows, board.rows, board.cols, tile.id).canExit;

              return (
                <button
                  key={tile.id}
                  type="button"
                  data-arrow-id={tile.id}
                  data-ready={isReady ? 'true' : 'false'}
                  aria-label={`Arrow ${DIR_VECTOR[tile.dir].label} row ${r + 1} col ${c + 1}`}
                  onClick={() => handleTileTap(tile)}
                  className={`relative w-full h-full rounded-lg flex items-center justify-center border-2 transition-transform active:scale-90 cursor-pointer overflow-hidden ${
                    isHint
                      ? 'ring-2 ring-yellow-300 border-yellow-200 animate-pulse z-10'
                      : isBlocker
                        ? 'ring-2 ring-rose-400 border-white z-10 scale-105'
                        : ''
                  }`}
                  style={{
                    background: style.bg,
                    borderColor: isHint ? '#fef08a' : isBlocker ? '#ffffff' : style.border,
                    boxShadow: isHint
                      ? '0 0 14px rgba(253,224,71,0.8)'
                      : 'inset 0 2px 3px rgba(255,255,255,0.35), 0 3px 6px rgba(0,0,0,0.4)',
                  }}
                >
                  <ArrowSvg dir={tile.dir} color={style.ink} />
                </button>
              );
            })}
          </div>

          {/* Flying Exit Arrow Trail */}
          {flying && (
            <div
              className="pointer-events-none absolute inset-2 z-20 overflow-hidden"
              aria-hidden="true"
            >
              <div
                className="absolute rounded-lg flex items-center justify-center border-2 transition-transform duration-200 ease-in"
                style={{
                  width: `${100 / board.cols}%`,
                  height: `${100 / board.rows}%`,
                  left: `${((flying.tile.col + 0.5) / board.cols) * 100}%`,
                  top: `${((flying.tile.row + 0.5) / board.rows) * 100}%`,
                  transform: flyingTransform,
                  background: TILE_STYLES[flying.tile.colorIndex % TILE_STYLES.length].bg,
                  borderColor: '#ffffff',
                  boxShadow: '0 0 20px rgba(34,211,238,0.85)',
                }}
              >
                <ArrowSvg
                  dir={flying.tile.dir}
                  color={TILE_STYLES[flying.tile.colorIndex % TILE_STYLES.length].ink}
                />
              </div>
            </div>
          )}

          {/* Blocker Laser Beam Flash */}
          {blockedBeam && (
            <svg
              viewBox={`0 0 ${board.cols * 100} ${board.rows * 100}`}
              className="pointer-events-none absolute inset-2 w-[calc(100%-16px)] h-[calc(100%-16px)] z-20"
              aria-hidden="true"
            >
              <line
                x1={(blockedBeam.fromCol + 0.5) * 100}
                y1={(blockedBeam.fromRow + 0.5) * 100}
                x2={(blockedBeam.toCol + 0.5) * 100}
                y2={(blockedBeam.toRow + 0.5) * 100}
                stroke="#fb7185"
                strokeWidth="18"
                strokeLinecap="round"
                opacity="0.9"
              />
            </svg>
          )}
        </div>

        <p className="text-[10px] font-semibold text-cyan-100/75 mt-1.5 text-center">
          Tap arrows with a clear path to exit · Clear blockers first! · Moves: {moves}
        </p>
      </div>

      {/* Controls */}
      <div className="shrink-0 px-3 pb-1 grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={handleHint}
          disabled={status !== 'playing' || arrows.length === 0}
          className="h-10 rounded-xl zyntra-btn-emerald text-[#022c22] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 disabled:opacity-45 cursor-pointer"
        >
          <Lightbulb className="w-4 h-4" />
          <span>Hint ({state.inventory.hint ?? 0})</span>
        </button>

        <button
          type="button"
          onClick={() => restartLevel(stage)}
          className="h-10 rounded-xl zyntra-btn-gold text-[#1f1302] font-display font-extrabold text-xs flex items-center justify-center gap-1.5 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>Restart</span>
        </button>
      </div>

      <AdBanner placement="Arrow Puzzle Bottom Banner" compact />

      {/* Game Over Overlay (0 Lives -> Real Rewarded Ad Respawn or Restart) */}
      {status === 'lost' && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Arrow Puzzle Game Over"
          className="fixed inset-0 z-40 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
        >
          <div className="w-full max-w-[330px] rounded-3xl zyntra-surface p-5 border border-rose-400/55 flex flex-col items-center text-center gap-3 animate-zyntra-pop">
            <div className="flex items-center gap-1">
              {Array.from({ length: ARROW_MAX_LIVES }).map((_, i) => (
                <Heart key={i} className="w-6 h-6 text-slate-600" />
              ))}
            </div>
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-rose-300">
                Out of Lives
              </p>
              <h2 className="font-display text-2xl font-extrabold text-white mt-0.5">Game Over</h2>
              <p className="text-xs font-bold text-slate-200 mt-1 tabular-nums">
                Score {score} · {arrows.length} Arrows Left
              </p>
            </div>

            {!respawnUsed && (
              <div className="w-full flex flex-col gap-1">
                <button
                  type="button"
                  onClick={() =>
                    requestRewardedAd({
                      placement: 'Arrow Puzzle – Respawn',
                      rewardLabel: '+1 Life Respawn',
                      onVerified: () => {
                        setRespawnUsed(true);
                        setLives(1);
                        setStatus('playing');
                        sfx.respawn();
                        pushToast('Respawned!', '+1 Life restored — choose carefully!', 'info');
                      },
                    })
                  }
                  className="zyntra-shimmer w-full h-12 rounded-xl zyntra-btn-gold font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Play className="w-4 h-4 fill-current" />
                  <span>Watch Ad · Respawn (+1 Life)</span>
                </button>
                <p className="text-[9px] text-slate-300/80">
                  Full rewarded video must finish before +1 life is restored.
                </p>
              </div>
            )}

            <button
              type="button"
              onClick={() => restartLevel(stage)}
              className="w-full h-11 rounded-xl zyntra-btn-cyan text-[#041e2e] font-display font-extrabold text-sm flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Restart Level</span>
            </button>

            <button
              type="button"
              onClick={onExitHome}
              className="w-full h-10 rounded-xl bg-white/10 text-white font-bold text-xs cursor-pointer"
            >
              Back to Home
            </button>
          </div>
        </div>
      )}

      {/* Victory Modal */}
      {status === 'won' && (
        <VictoryModal
          title={`Level ${stage} Cleared!`}
          score={finalScoreForModal}
          bestScore={Math.max(state.bestScores['arrow-puzzle'] ?? 0, finalScoreForModal)}
          stars={starsEarned}
          coinsEarned={board.coinReward}
          xpEarned={board.xpReward}
          onClaimNormal={() => handleWinClaim(1)}
          onClaimTriple={() => handleWinClaim(3)}
          onNextStage={() => restartLevel(stage + 1)}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
