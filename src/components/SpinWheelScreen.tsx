import React, { useState } from 'react';
import { Gift, Play, RotateCw, Sparkles } from 'lucide-react';
import { getTodayKey } from '../game/logic/economy';
import { sfx } from '../game/sound';
import { useGameStore } from '../game/store';
import { AdBanner } from './AdBanner';
import { TopHud } from './TopHud';

interface SpinWheelScreenProps {
  onBack: () => void;
  onOpenCoins: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
}

const SEGMENTS = [
  { label: '100 Coins', color: '#2563eb', type: 'coins' as const, amount: 100 },
  { label: '1 Hint', color: '#7c3aed', type: 'hint' as const, amount: 1 },
  { label: '250 Coins', color: '#d97706', type: 'coins' as const, amount: 250 },
  { label: '5 Gems', color: '#0891b2', type: 'gems' as const, amount: 5 },
  { label: '150 Coins', color: '#059669', type: 'coins' as const, amount: 150 },
  { label: '1 Undo', color: '#db2777', type: 'undo' as const, amount: 1 },
  { label: '500 Jackpot', color: '#eab308', type: 'coins' as const, amount: 500 },
  { label: '10 Gems', color: '#4f46e5', type: 'gems' as const, amount: 10 },
];

export const SpinWheelScreen: React.FC<SpinWheelScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const {
    state,
    addCoins,
    addDiamonds,
    requestRewardedAd,
    pushToast,
    recordSpinUsed,
    grantFreeBooster,
  } = useGameStore();
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [lastWin, setLastWin] = useState<string | null>(null);

  const today = getTodayKey();
  const freeSpinReady = state.lastSpinDayKey !== today;

  const doSpin = (isFree: boolean) => {
    if (spinning) return;
    setSpinning(true);
    setLastWin(null);
    sfx.click();
    if (isFree) recordSpinUsed();

    const winIndex = Math.floor(Math.random() * SEGMENTS.length);
    const sliceAngle = 360 / SEGMENTS.length;
    // Land center of winIndex under top pointer (0 deg)
    const targetAngle = 360 * 5 + (360 - (winIndex * sliceAngle + sliceAngle / 2));
    setRotation((prev) => prev - (prev % 360) + targetAngle);

    window.setTimeout(() => {
      const seg = SEGMENTS[winIndex];
      if (seg.type === 'coins') {
        addCoins(seg.amount, 'Lucky Spin Wheel');
        pushToast('Spin Wheel Win!', `+${seg.amount} Coins added`, 'coin');
      } else if (seg.type === 'gems') {
        addDiamonds(seg.amount, 'Lucky Spin Wheel');
        pushToast('Spin Wheel Win!', `+${seg.amount} Gems added`, 'diamond');
      } else if (seg.type === 'hint') {
        grantFreeBooster('hint', 1);
        pushToast('Spin Wheel Win!', '+1 Smart Hint Booster', 'info');
      } else if (seg.type === 'undo') {
        grantFreeBooster('undo', 1);
        pushToast('Spin Wheel Win!', '+1 Undo Booster', 'info');
      }
      setLastWin(seg.label);
      sfx.victory();
      setSpinning(false);
    }, 2600);
  };

  const gradientStops = SEGMENTS.map((seg, i) => {
    const start = (i * 100) / SEGMENTS.length;
    const end = ((i + 1) * 100) / SEGMENTS.length;
    return `${seg.color} ${start}% ${end}%`;
  }).join(', ');

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#1f1047] via-[#120b2e] to-[#080515]">
      <TopHud
        title="Spin Wheel"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 flex flex-col items-center justify-between gap-4">
        <div className="text-center">
          <p className="text-[11px] font-bold uppercase tracking-widest text-amber-300">
            Daily Bonus Wheel
          </p>
          <h2 className="font-display text-2xl font-extrabold text-white mt-0.5">
            Spin &amp; Win Prizes
          </h2>
          <p className="text-xs text-violet-200/80 mt-0.5">
            1 free spin every day · Watch ad for extra spins
          </p>
        </div>

        {/* Wheel */}
        <div className="relative flex items-center justify-center my-1">
          {/* Top Pointer */}
          <div
            aria-hidden="true"
            className="absolute -top-3 z-20 w-0 h-0 border-l-[12px] border-r-[12px] border-t-[20px] border-l-transparent border-r-transparent border-t-amber-300 drop-shadow-[0_2px_6px_rgba(0,0,0,0.8)]"
          />
          <div className="w-[264px] h-[264px] rounded-full p-2.5 bg-gradient-to-b from-amber-300 via-yellow-500 to-amber-700 shadow-[0_0_40px_rgba(250,204,21,0.35)]">
            <div
              className="relative w-full h-full rounded-full overflow-hidden border-4 border-[#130c2e]"
              style={{
                background: `conic-gradient(${gradientStops})`,
                transform: `rotate(${rotation}deg)`,
                transition: spinning ? 'transform 2.5s cubic-bezier(0.16, 0.85, 0.18, 1)' : 'none',
              }}
            >
              {SEGMENTS.map((seg, i) => {
                const angle = i * (360 / SEGMENTS.length) + 360 / SEGMENTS.length / 2;
                return (
                  <div
                    key={seg.label}
                    className="absolute left-1/2 top-1/2 origin-left text-[10px] font-extrabold text-white drop-shadow-[0_1px_2px_rgba(0,0,0,0.9)] whitespace-nowrap"
                    style={{
                      transform: `translateY(-50%) rotate(${angle - 90}deg) translateX(30px)`,
                    }}
                  >
                    {seg.label}
                  </div>
                );
              })}
            </div>
            <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-gradient-to-b from-amber-200 to-amber-600 border-2 border-white flex items-center justify-center shadow-xl">
              <Gift className="w-5 h-5 text-[#2d1a00]" />
            </div>
          </div>
        </div>

        {lastWin && (
          <div className="rounded-xl px-4 py-2 bg-emerald-500/20 border border-emerald-300/50 flex items-center gap-2 text-emerald-200 font-display font-bold text-sm animate-zyntra-pop">
            <Sparkles className="w-4 h-4 text-amber-300" />
            <span>You won: {lastWin}!</span>
          </div>
        )}

        <div className="w-full max-w-[320px] flex flex-col gap-2.5">
          {freeSpinReady ? (
            <button
              type="button"
              disabled={spinning}
              onClick={() => doSpin(true)}
              className="w-full h-12 rounded-2xl zyntra-btn-emerald font-display font-extrabold text-base flex items-center justify-center gap-2 cursor-pointer"
            >
              <RotateCw className={`w-5 h-5 ${spinning ? 'animate-spin' : ''}`} />
              <span>{spinning ? 'SPINNING...' : 'FREE DAILY SPIN'}</span>
            </button>
          ) : (
            <button
              type="button"
              disabled={spinning}
              onClick={() =>
                requestRewardedAd({
                  placement: 'Spin Wheel Extra Spin',
                  rewardLabel: '1 Extra Lucky Spin',
                  onVerified: () => doSpin(false),
                })
              }
              className="w-full h-12 rounded-2xl zyntra-btn-gold font-display font-extrabold text-sm flex items-center justify-center gap-2 cursor-pointer"
            >
              <Play className="w-4 h-4 fill-current" />
              <span>Watch Ad – Extra Spin</span>
            </button>
          )}
          <p className="text-[11px] text-center text-violet-200/70 tabular-nums">
            Total spins played: {state.spinCountTotal ?? 0}
          </p>
        </div>
      </main>

      <AdBanner placement="Spin Wheel" compact />
    </div>
  );
};
