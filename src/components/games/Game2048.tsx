import React, { useEffect, useState } from 'react';
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUp, ChevronLeft, Palette, RotateCcw } from 'lucide-react';
import { Direction, hasMoves2048, moveBoard2048 } from '../../game/logic/miniPuzzles';
import { AD_CONFIG } from '../../game/logic/economy';
import { sfx } from '../../game/sound';
import { useGameStore } from '../../game/store';
import { AdBanner } from '../AdBanner';
import { ExitDialog } from '../Dialogs';
import { GameOverModal, VictoryModal } from '../OutcomeModal';

function spawnTile(board: number[][]): number[][] {
  const empties: Array<[number, number]> = [];
  board.forEach((row, r) => row.forEach((v, c) => v === 0 && empties.push([r, c])));
  if (empties.length === 0) return board;
  const [r, c] = empties[Math.floor(Math.random() * empties.length)];
  const next = board.map((row) => [...row]);
  next[r][c] = Math.random() < 0.85 ? 2 : 4;
  return next;
}

function makeStartBoard(): number[][] {
  const empty = Array.from({ length: 4 }, () => Array<number>(4).fill(0));
  return spawnTile(spawnTile(empty));
}

export const Game2048: React.FC<{ onExitHome: () => void; onOpenThemeShop: () => void }> = ({
  onExitHome,
  onOpenThemeShop,
}) => {
  const { state, getSelectedTheme, recordGameFinish, requestRewardedAd, spendCoins, addXp } =
    useGameStore();
  const theme = getSelectedTheme('2048');
  const [board, setBoard] = useState<number[][]>(() => makeStartBoard());
  const [score, setScore] = useState(0);
  const [status, setStatus] = useState<'playing' | 'paused' | 'victory' | 'gameover'>('playing');

  const doMove = (dir: Direction) => {
    if (status !== 'playing') return;
    const res = moveBoard2048(board, dir);
    if (!res.moved) {
      sfx.invalid();
      return;
    }
    const next = spawnTile(res.board);
    const nextScore = score + res.gained;
    setBoard(next);
    setScore(nextScore);
    if (res.gained > 0) sfx.merge2048(res.gained);
    else sfx.flip();

    const reached2048 = next.some((r) => r.some((v) => v >= 2048));
    if (reached2048) {
      recordGameFinish({
        gameId: '2048',
        stage: 1,
        score: nextScore,
        stars: 3,
        outcome: 'victory',
        coinsEarned: 120,
        xpEarned: 140,
        durationSec: 60,
      });
      sfx.victory();
      setStatus('victory');
    } else if (!hasMoves2048(next)) {
      sfx.gameOver();
      setStatus('gameover');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowUp' || e.key === 'w') doMove('up');
      if (e.key === 'ArrowDown' || e.key === 's') doMove('down');
      if (e.key === 'ArrowLeft' || e.key === 'a') doMove('left');
      if (e.key === 'ArrowRight' || e.key === 'd') doMove('right');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  const colorFor = (v: number) => {
    const idx = Math.max(0, Math.min(theme.palette.length - 1, Math.log2(v) - 1));
    return theme.palette[idx];
  };

  const restart = () => {
    setBoard(makeStartBoard());
    setScore(0);
    setStatus('playing');
  };

  const removeSmallTiles = () => {
    const next = board.map((r) => r.map((v) => (v <= 4 ? 0 : v)));
    setBoard(spawnTile(next));
    setStatus('playing');
  };

  return (
    <div className="flex flex-col w-full h-full overflow-hidden" style={{ background: theme.backgroundCss }}>
      <header className="flex items-center justify-between px-3 pt-2.5 pb-1.5 shrink-0">
        <button
          type="button"
          onClick={() => setStatus('paused')}
          aria-label="Pause 2048"
          className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-white"
        >
          <ChevronLeft className="w-5 h-5" />
        </button>
        <div className="text-center">
          <p className="font-display text-lg font-extrabold text-white leading-none">2048</p>
          <p className="font-mono text-xs text-amber-300 tabular-nums mt-0.5">
            Score {score} · Best {Math.max(state.bestScores['2048'] ?? 0, score)}
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenThemeShop}
          aria-label="Open 2048 Theme Shop"
          className="w-10 h-10 rounded-xl zyntra-surface flex items-center justify-center text-amber-300"
        >
          <Palette className="w-5 h-5" />
        </button>
      </header>

      <main className="flex-1 flex flex-col items-center justify-center px-4 gap-4 min-h-0">
        <div
          className="w-full max-w-[332px] aspect-square rounded-2xl p-2.5 grid grid-cols-4 grid-rows-4 gap-2.5 border-2 shadow-2xl"
          style={{ background: theme.boardBg, borderColor: theme.boardBorder }}
        >
          {board.map((rowArr, r) =>
            rowArr.map((val, c) => (
              <div
                key={`${r}-${c}`}
                className={`rounded-xl flex items-center justify-center font-display font-extrabold tabular-nums transition-transform duration-150 ${
                  val > 0 ? 'zyntra-block-bevel animate-zyntra-pop' : ''
                } ${val >= 1024 ? 'text-lg' : val >= 128 ? 'text-xl' : 'text-2xl'}`}
                style={{
                  background: val > 0 ? colorFor(val) : theme.cellEmptyBg,
                  color: val > 0 ? '#ffffff' : 'transparent',
                }}
              >
                {val || ''}
              </div>
            ))
          )}
        </div>

        {/* Touch D-Pad Controls */}
        <div className="grid grid-cols-3 gap-2 w-[210px]">
          <div />
          <button
            type="button"
            onClick={() => doMove('up')}
            aria-label="Move up"
            className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white active:scale-95"
          >
            <ArrowUp className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={restart}
            aria-label="Restart 2048"
            className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-amber-300 active:scale-95"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => doMove('left')}
            aria-label="Move left"
            className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white active:scale-95"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => doMove('down')}
            aria-label="Move down"
            className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white active:scale-95"
          >
            <ArrowDown className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={() => doMove('right')}
            aria-label="Move right"
            className="h-12 rounded-xl zyntra-surface flex items-center justify-center text-white active:scale-95"
          >
            <ArrowRight className="w-5 h-5" />
          </button>
        </div>
      </main>

      <AdBanner placement="2048 Screen" compact />

      {status === 'paused' && (
        <ExitDialog mode="game" onCancel={() => setStatus('playing')} onConfirm={onExitHome} />
      )}
      {status === 'victory' && (
        <VictoryModal
          title="2048 Mastered!"
          score={score}
          bestScore={Math.max(state.bestScores['2048'] ?? 0, score)}
          stars={3}
          coinsEarned={120}
          xpEarned={140}
          onClaimNormal={() => {}}
          onClaimTriple={() => addXp(140)}
          onNextStage={restart}
          onHome={onExitHome}
        />
      )}
      {status === 'gameover' && (
        <GameOverModal
          score={score}
          bestScore={Math.max(state.bestScores['2048'] ?? 0, score)}
          continueCoinCost={AD_CONFIG.continueCoinCost}
          onContinueWithAd={() =>
            requestRewardedAd({
              placement: 'Continue 2048',
              rewardLabel: 'Clear Small Tiles',
              onVerified: removeSmallTiles,
            })
          }
          onContinueWithCoins={() => {
            if (spendCoins(AD_CONFIG.continueCoinCost, 'Continue 2048')) removeSmallTiles();
          }}
          onRetry={restart}
          onHome={onExitHome}
        />
      )}
    </div>
  );
};
