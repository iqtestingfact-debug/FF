import React, { useMemo, useState } from 'react';
import { Search } from 'lucide-react';
import { getLevelDifficulty, TOTAL_WATER_SORT_LEVELS } from '../game/logic/waterSortLevels';
import { sfx } from '../game/sound';
import { useGameStore } from '../game/store';
import { AdBanner } from './AdBanner';
import { StarGemIcon } from './LogoAndIcons';
import { TopHud } from './TopHud';

interface WaterSortLevelsScreenProps {
  onBack: () => void;
  onSelectLevel: (lvl: number) => void;
  onOpenCoins: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
}

const RANGES: Array<[number, number]> = [
  [1, 100],
  [101, 200],
  [201, 300],
  [301, 400],
  [401, TOTAL_WATER_SORT_LEVELS],
];

export const WaterSortLevelsScreen: React.FC<WaterSortLevelsScreenProps> = ({
  onBack,
  onSelectLevel,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state } = useGameStore();
  const [rangeIdx, setRangeIdx] = useState(0);
  const [jumpText, setJumpText] = useState('');
  const wsMap = state.stageProgress['water-sort'] ?? {};
  const highestCompleted = Object.values(wsMap)
    .filter((r) => r.completed)
    .reduce((m, r) => Math.max(m, r.stage), 0);

  const [start, end] = RANGES[rangeIdx];
  const levels = useMemo(() => {
    const arr: number[] = [];
    for (let i = start; i <= end; i++) arr.push(i);
    return arr;
  }, [start, end]);

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const num = parseInt(jumpText, 10);
    if (!Number.isNaN(num) && num >= 1 && num <= TOTAL_WATER_SORT_LEVELS) {
      sfx.click();
      onSelectLevel(num);
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#0d2b4c] via-[#081931] to-[#050d1c]">
      <TopHud
        title={`${TOTAL_WATER_SORT_LEVELS} Levels`}
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />

      {/* Quick Jump */}
      <form onSubmit={handleJump} className="px-3 pt-2.5 flex gap-2 shrink-0">
        <div className="flex-1 relative">
          <Search className="w-4 h-4 text-cyan-300/70 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="number"
            min={1}
            max={TOTAL_WATER_SORT_LEVELS}
            value={jumpText}
            onChange={(e) => setJumpText(e.target.value)}
            placeholder={`Jump to level (1–${TOTAL_WATER_SORT_LEVELS})`}
            className="w-full h-10 pl-9 pr-3 rounded-xl bg-black/35 border border-cyan-300/25 text-xs text-white focus:outline-none focus:border-cyan-300"
          />
        </div>
        <button
          type="submit"
          className="px-4 h-10 rounded-xl zyntra-btn-cyan text-xs font-extrabold"
        >
          Go
        </button>
      </form>

      {/* Range Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-3 py-2 shrink-0">
        {RANGES.map(([a, b], idx) => (
          <button
            key={a}
            type="button"
            onClick={() => {
              sfx.click();
              setRangeIdx(idx);
            }}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 ${
              rangeIdx === idx ? 'zyntra-btn-primary text-white' : 'bg-white/10 text-cyan-100/80'
            }`}
          >
            {a}–{b}
          </button>
        ))}
      </div>

      <main className="flex-1 overflow-y-auto no-scrollbar px-3 pb-3">
        <div className="text-[11px] text-cyan-200/80 px-1 mb-2 flex justify-between tabular-nums">
          <span>Completed: {highestCompleted} / {TOTAL_WATER_SORT_LEVELS}</span>
          <span>All levels solvable</span>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {levels.map((lvl) => {
            const rec = wsMap[lvl];
            const diff = getLevelDifficulty(lvl);
            const stars = rec?.stars ?? 0;

            return (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  sfx.click();
                  onSelectLevel(lvl);
                }}
                className={`rounded-xl p-2 border flex flex-col items-center justify-center gap-1 min-h-[68px] transition active:scale-95 cursor-pointer ${
                  rec?.completed
                    ? 'bg-gradient-to-b from-cyan-600/40 to-blue-950/80 border-emerald-300/55'
                    : lvl === highestCompleted + 1
                      ? 'bg-gradient-to-b from-amber-500/35 to-blue-950 border-amber-300/80'
                      : 'bg-[#0e2240]/75 border-cyan-300/20 hover:border-cyan-300/50'
                }`}
              >
                <span className="font-display text-base font-extrabold text-white leading-none tabular-nums">
                  {lvl}
                </span>
                <div className="flex gap-0.5">
                  {[1, 2, 3].map((n) => (
                    <StarGemIcon key={n} filled={stars >= n} className="w-2.5 h-2.5" />
                  ))}
                </div>
                <span className="text-[9px] text-cyan-200/70">{diff}</span>
              </button>
            );
          })}
        </div>
      </main>

      <AdBanner placement="Water Sort Levels" compact />
    </div>
  );
};
