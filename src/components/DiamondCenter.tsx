import React from 'react';
import { Award, CheckCircle2, History, Sparkles } from 'lucide-react';
import { ACHIEVEMENTS, DIAMOND_MISSIONS } from '../game/constants';
import { useGameStore } from '../game/store';
import { AdBanner } from './AdBanner';
import { DiamondIcon } from './LogoAndIcons';
import { TopHud } from './TopHud';

interface DiamondCenterProps {
  onBack: () => void;
  onOpenCoins: () => void;
  onOpenProfile: () => void;
}

export const DiamondCenter: React.FC<DiamondCenterProps> = ({
  onBack,
  onOpenCoins,
  onOpenProfile,
}) => {
  const { state, getMetricValue, claimDiamondMission, claimAchievement } = useGameStore();

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#0d2240] via-[#091529] to-[#060c18]">
      <TopHud
        title="Diamond Center"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={() => {}}
        onOpenProfile={onOpenProfile}
      />

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-3.5">
        {/* Independent Diamond Balance */}
        <section className="rounded-2xl zyntra-surface p-4 border-cyan-400/40 bg-gradient-to-br from-cyan-950/70 to-indigo-950/90">
          <p className="text-[11px] font-bold uppercase tracking-wider text-cyan-300">
            Diamond Balance
          </p>
          <div className="flex items-center gap-2.5 mt-1">
            <DiamondIcon className="w-8 h-8" />
            <span className="font-mono text-3xl font-extrabold text-white tabular-nums">
              {state.diamonds.toLocaleString()}
            </span>
          </div>
          <p className="text-[11px] text-cyan-100/75 mt-1">
            Exclusive for Premium Themes, Rare Block Skins, Special Effects &amp; Grand Boosters
          </p>
        </section>

        {/* Special Diamond Missions */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-200">
            <Sparkles className="w-4 h-4 text-cyan-300" />
            <span>Special Diamond Missions</span>
          </div>
          {DIAMOND_MISSIONS.map((mission) => {
            const val = getMetricValue(mission.metric);
            const done = val >= mission.target;
            const claimed = state.claimedDiamondMissions.includes(mission.id);
            return (
              <div
                key={mission.id}
                className="rounded-2xl zyntra-surface-soft p-3 flex items-center justify-between gap-2.5 border-cyan-400/20"
              >
                <div className="min-w-0 flex-1">
                  <p className="font-display text-sm font-bold text-white">{mission.title}</p>
                  <p className="text-[11px] text-slate-300/80 truncate">{mission.description}</p>
                  <div className="w-full h-1.5 rounded-full bg-black/40 mt-1.5 overflow-hidden">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-cyan-400 to-sky-300 origin-left transition-transform duration-200"
                      style={{ transform: `scaleX(${Math.min(1, val / mission.target)})` }}
                    />
                  </div>
                </div>
                {claimed ? (
                  <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 shrink-0">
                    <CheckCircle2 className="w-4 h-4" />
                    Done
                  </span>
                ) : (
                  <button
                    type="button"
                    disabled={!done}
                    onClick={() => claimDiamondMission(mission.id)}
                    className={`px-3 h-10 rounded-xl text-xs font-bold flex items-center gap-1 shrink-0 ${
                      done ? 'zyntra-btn-cyan' : 'bg-white/10 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <DiamondIcon className="w-3.5 h-3.5" />
                    <span>{done ? `+${mission.diamondReward}` : `${Math.min(val, mission.target)}/${mission.target}`}</span>
                  </button>
                )}
              </div>
            );
          })}
        </section>

        {/* Achievement Diamond Rewards */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-200">
            <Award className="w-4 h-4 text-amber-300" />
            <span>Achievement Gem Rewards</span>
          </div>
          {ACHIEVEMENTS.filter((a) => a.diamondReward > 0)
            .slice(0, 4)
            .map((ach) => {
              const val = getMetricValue(ach.metric);
              const done = val >= ach.target;
              const claimed = state.claimedAchievements.includes(ach.id);
              return (
                <div
                  key={ach.id}
                  className="rounded-xl zyntra-surface-soft px-3 py-2.5 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-white truncate">{ach.title}</p>
                    <p className="text-[10px] text-slate-300/75 truncate">
                      {Math.min(val, ach.target)}/{ach.target} · +{ach.diamondReward} Diamonds
                    </p>
                  </div>
                  {claimed ? (
                    <span className="text-[11px] font-bold text-emerald-400">Claimed</span>
                  ) : (
                    <button
                      type="button"
                      disabled={!done}
                      onClick={() => claimAchievement(ach.id)}
                      className={`px-3 py-1.5 rounded-lg text-[11px] font-bold ${
                        done ? 'zyntra-btn-cyan' : 'bg-white/10 text-slate-400 cursor-not-allowed'
                      }`}
                    >
                      {done ? 'Claim' : 'Locked'}
                    </button>
                  )}
                </div>
              );
            })}
        </section>

        {/* Diamond History */}
        <section className="flex flex-col gap-2">
          <div className="flex items-center gap-1.5 text-xs font-bold text-cyan-200">
            <History className="w-4 h-4 text-cyan-300" />
            <span>Diamond History</span>
          </div>
          {state.diamondHistory.slice(0, 8).map((entry) => (
            <div
              key={entry.id}
              className="rounded-xl zyntra-surface-soft px-3 py-2 flex items-center justify-between text-xs"
            >
              <span className="text-slate-200 truncate">{entry.source}</span>
              <span
                className={`font-mono font-bold tabular-nums shrink-0 ${
                  entry.type === 'earn' ? 'text-cyan-300' : 'text-rose-300'
                }`}
              >
                {entry.type === 'earn' ? '+' : '-'}{entry.amount}
              </span>
            </div>
          ))}
        </section>
      </main>

      <AdBanner placement="Diamond Center" compact />
    </div>
  );
};
