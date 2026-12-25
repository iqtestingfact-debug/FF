import React, { useMemo, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Crown,
  Infinity as InfinityIcon,
  Lock,
  Sparkles,
} from 'lucide-react';
import {
  EndlessDifficulty,
  generateEndlessLevel,
} from '../game/logic/endlessLevels';
import { sfx } from '../game/sound';
import { useGameStore } from '../game/store';
import { AdBanner } from './AdBanner';
import { CoinIcon, StarGemIcon } from './LogoAndIcons';
import { TopHud } from './TopHud';

interface LevelsScreenProps {
  onBack: () => void;
  onSelectStage: (stage: number) => void;
  onOpenCoins: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
}

const PAGE_SIZE = 18;

const DIFFICULTY_TABS: Array<{
  label: EndlessDifficulty;
  startLevel: number;
  color: string;
}> = [
  { label: 'Easy', startLevel: 1, color: 'from-emerald-400 to-green-600 text-slate-950' },
  { label: 'Normal', startLevel: 11, color: 'from-sky-400 to-blue-600 text-white' },
  { label: 'Medium', startLevel: 31, color: 'from-amber-300 to-orange-500 text-slate-950' },
  { label: 'Hard', startLevel: 81, color: 'from-rose-400 to-red-600 text-white' },
  { label: 'Expert', startLevel: 201, color: 'from-purple-400 to-violet-700 text-white' },
  { label: 'Legendary', startLevel: 501, color: 'from-yellow-300 to-amber-600 text-slate-950' },
  { label: 'Extreme', startLevel: 1501, color: 'from-fuchsia-400 to-rose-700 text-white' },
];

export const LevelsScreen: React.FC<LevelsScreenProps> = ({
  onBack,
  onSelectStage,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state, totalStars } = useGameStore();
  const progressMap = state.stageProgress.block ?? {};
  const highestCompleted = Math.max(
    0,
    ...Object.values(progressMap)
      .filter((r) => r.completed)
      .map((r) => r.stage)
  );
  const highestUnlocked = Math.max(state.currentBlockStage, highestCompleted + 1, 1);

  const [pageStart, setPageStart] = useState(1);
  const [jumpValue, setJumpValue] = useState('');
  const [activeDiff, setActiveDiff] = useState<EndlessDifficulty>('Easy');

  const blockStars = useMemo(
    () => Object.values(progressMap).reduce((a, r) => a + r.stars, 0),
    [progressMap]
  );

  const stages = useMemo(
    () =>
      Array.from({ length: PAGE_SIZE }, (_, idx) =>
        generateEndlessLevel(pageStart + idx)
      ),
    [pageStart]
  );

  const handleJump = (e: React.FormEvent) => {
    e.preventDefault();
    const parsed = parseInt(jumpValue, 10);
    if (!Number.isFinite(parsed) || parsed < 1) return;
    sfx.click();
    const clamped = Math.min(9999999, Math.max(1, parsed));
    setPageStart(Math.max(1, Math.floor((clamped - 1) / PAGE_SIZE) * PAGE_SIZE + 1));
    setActiveDiff(generateEndlessLevel(clamped).difficulty);
    setJumpValue('');
  };

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#1d1c5a] via-[#0e1234] to-[#07081a]">
      <TopHud
        title="Select Level"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />

      {/* Unlimited Levels Header & Difficulty Tabs */}
      <div className="px-3.5 pt-2.5 pb-2 flex flex-col gap-2 bg-[#0c1130]/75 border-b border-cyan-300/20 shrink-0">
        <div className="flex items-center justify-between gap-2">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-gradient-to-r from-amber-500/25 to-yellow-400/20 border border-amber-300/50 text-[11px] font-black text-amber-200">
            <Crown className="w-3.5 h-3.5 text-amber-300" />
            <span>Unlimited Levels</span>
            <InfinityIcon className="w-3.5 h-3.5 text-amber-300" />
          </div>
          <div className="flex items-center gap-1 text-xs font-mono font-bold text-amber-300 tabular-nums">
            <StarGemIcon filled className="w-4 h-4" />
            <span>{totalStars.toLocaleString()}</span>
            <span className="text-[10px] text-cyan-200/70 ml-1">({blockStars} Block)</span>
          </div>
        </div>

        {/* Difficulty Tier Selector */}
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {DIFFICULTY_TABS.map((tab) => {
            const active = activeDiff === tab.label;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => {
                  sfx.click();
                  setActiveDiff(tab.label);
                  setPageStart(tab.startLevel);
                }}
                className={`px-2.5 h-7 rounded-lg text-[10px] font-black whitespace-nowrap shrink-0 border transition ${
                  active
                    ? `bg-gradient-to-b ${tab.color} border-white/70 shadow-md scale-[1.03]`
                    : 'bg-blue-950/75 text-slate-200 border-white/15 hover:bg-blue-900/75'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Jump to Any Level (1 -> 10,000 -> Infinity) */}
        <form onSubmit={handleJump} className="flex items-center gap-2">
          <div className="flex items-center gap-1 flex-1">
            <button
              type="button"
              disabled={pageStart <= 1}
              onClick={() => {
                sfx.click();
                setPageStart((p) => Math.max(1, p - PAGE_SIZE));
              }}
              aria-label="Previous levels"
              className="w-8 h-8 rounded-lg bg-blue-950/90 border border-cyan-300/25 flex items-center justify-center text-white disabled:opacity-40"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <div className="flex-1 text-center font-mono text-xs font-extrabold text-cyan-100 tabular-nums">
              Lv. {pageStart.toLocaleString()} – {(pageStart + PAGE_SIZE - 1).toLocaleString()}
            </div>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                setPageStart((p) => p + PAGE_SIZE);
              }}
              aria-label="Next levels"
              className="w-8 h-8 rounded-lg bg-blue-950/90 border border-cyan-300/25 flex items-center justify-center text-white"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
          <input
            type="number"
            min={1}
            max={9999999}
            value={jumpValue}
            onChange={(e) => setJumpValue(e.target.value)}
            placeholder="Go to Lv..."
            aria-label="Jump to level number"
            className="w-24 h-8 rounded-lg bg-black/45 border border-cyan-300/25 px-2 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300 tabular-nums"
          />
          <button
            type="submit"
            className="px-2.5 h-8 rounded-lg zyntra-btn-gold text-[11px] font-black shrink-0"
          >
            Go
          </button>
        </form>
      </div>

      <main className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 flex flex-col gap-3">
        <div className="grid grid-cols-3 gap-2.5">
          {stages.map((st) => {
            const rec = progressMap[st.level];
            // Allow jumping to any endless tier or unlocking sequentially
            const isTierUnlocked =
              st.level <= highestUnlocked ||
              st.level % 10 === 0 ||
              pageStart > 10;
            const stars = rec?.stars ?? 0;
            const isMilestone = st.milestone !== 'none';

            return (
              <button
                key={st.level}
                type="button"
                disabled={!isTierUnlocked}
                onClick={() => {
                  sfx.click();
                  onSelectStage(st.level);
                }}
                className={`rounded-2xl p-2 border flex flex-col items-center gap-1 min-h-[108px] justify-between transition relative ${
                  isTierUnlocked
                    ? isMilestone
                      ? 'bg-gradient-to-b from-amber-500/30 via-purple-900/75 to-indigo-950/90 border-amber-300/80 shadow-[0_0_14px_rgba(251,191,36,0.3)] active:scale-95'
                      : rec?.completed
                        ? 'bg-gradient-to-b from-emerald-700/45 to-indigo-950/85 border-emerald-300/55 active:scale-95'
                        : 'bg-gradient-to-b from-blue-800/55 to-indigo-950/90 border-cyan-300/40 active:scale-95'
                    : 'bg-[#120d26]/65 border-white/10 opacity-60 cursor-not-allowed'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <span className="text-[9px] font-extrabold text-cyan-100/85 truncate">
                    {st.difficulty}
                  </span>
                  {isMilestone ? (
                    <Sparkles className="w-3 h-3 text-amber-300 shrink-0" />
                  ) : !isTierUnlocked ? (
                    <Lock className="w-3 h-3 text-slate-400 shrink-0" />
                  ) : null}
                </div>
                <span className="font-display text-xl font-extrabold text-white tabular-nums leading-none">
                  {st.level}
                </span>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3].map((n) => (
                    <StarGemIcon key={n} filled={stars >= n} className="w-3.5 h-3.5" />
                  ))}
                </div>
                <span className="text-[10px] text-amber-200/95 flex items-center gap-0.5 tabular-nums font-bold">
                  <CoinIcon className="w-3 h-3" />
                  {st.coinReward}
                </span>
                {isMilestone && (
                  <span className="text-[8px] font-black uppercase tracking-wider text-amber-300">
                    {st.milestone === 'legendary'
                      ? 'Legendary'
                      : st.milestone === 'boss'
                        ? 'Boss'
                        : st.milestone === 'rare'
                          ? 'Rare'
                          : 'Bonus'}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-purple-900/65 via-indigo-900/65 to-blue-900/65 border border-amber-300/35 px-3.5 py-2.5 flex items-center justify-between gap-2 text-[11px] text-amber-100">
          <span className="font-bold">Complete milestone stages (/10, /25, /50, /100) for bonus Coins &amp; XP!</span>
          <Sparkles className="w-4 h-4 text-amber-300 shrink-0" />
        </div>
      </main>

      <AdBanner placement="Levels Screen" compact />
    </div>
  );
};
