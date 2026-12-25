import React, { useEffect, useState } from 'react';
import { Award, CheckCircle2, Play, ShieldAlert, X } from 'lucide-react';
import { useGameStore } from '../game/store';
import { CoinIcon, DiamondIcon } from './LogoAndIcons';

export const RewardedAdModal: React.FC = () => {
  const { activeAd, completeActiveAd, cancelActiveAd } = useGameStore();
  const [secondsLeft, setSecondsLeft] = useState(3);
  const [readyToClaim, setReadyToClaim] = useState(false);

  useEffect(() => {
    if (!activeAd) return;
    setSecondsLeft(3);
    setReadyToClaim(false);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          setReadyToClaim(true);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [activeAd]);

  if (!activeAd) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Rewarded Ad"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-sm"
    >
      <div className="w-full max-w-[365px] rounded-3xl zyntra-surface p-5 flex flex-col items-center text-center gap-4 border-amber-300/45 shadow-[0_0_40px_rgba(245,158,11,0.28)] animate-zyntra-pop">
        <div className="w-full flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-amber-400/20 border border-amber-300/50 text-[10px] font-black uppercase tracking-wider text-amber-200">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-300 animate-pulse" />
            Rewarded Ad
          </span>
          <button
            type="button"
            onClick={cancelActiveAd}
            aria-label="Close ad without reward"
            className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center text-slate-300 hover:bg-white/20"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="w-full rounded-2xl bg-gradient-to-br from-violet-900 via-indigo-950 to-slate-950 border border-amber-300/35 p-6 flex flex-col items-center gap-3 relative overflow-hidden">
          <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded bg-amber-400 text-[9px] font-black text-slate-950">
            AD
          </span>
          {readyToClaim ? (
            <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-300 flex items-center justify-center animate-zyntra-star">
              <CheckCircle2 className="w-10 h-10 text-emerald-300" />
            </div>
          ) : (
            <div className="w-16 h-16 rounded-full border-4 border-amber-400/25 border-t-amber-300 animate-spin flex items-center justify-center relative">
              <span className="font-mono text-xl font-black text-amber-200 tabular-nums animate-[spin_1s_linear_infinite_reverse]">
                {secondsLeft}
              </span>
            </div>
          )}
          <div>
            <p className="font-display text-lg font-extrabold text-white">{activeAd.placement}</p>
            <p className="text-xs text-violet-100/85 mt-1">
              {readyToClaim
                ? 'Preview complete. Live Start.io production ads serve in the published Android app.'
                : 'Web preview only — live Start.io production ads serve inside the Android app.'}
            </p>
          </div>
          <div className="flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-black/40 border border-amber-300/40 text-sm font-black text-amber-200">
            {activeAd.diamondsAwarded ? (
              <DiamondIcon className="w-5 h-5" />
            ) : (
              <CoinIcon className="w-5 h-5" />
            )}
            <span>{activeAd.rewardLabel}</span>
          </div>
        </div>

        <div className="w-full h-2.5 rounded-full bg-white/10 overflow-hidden p-0.5">
          <div
            className="h-full rounded-full bg-gradient-to-r from-amber-400 via-yellow-300 to-emerald-400 transition-transform duration-500 origin-left"
            style={{ transform: `scaleX(${readyToClaim ? 1 : (3 - secondsLeft) / 3})` }}
          />
        </div>

        <div className="flex w-full gap-2.5">
          <button
            type="button"
            onClick={cancelActiveAd}
            className="flex-1 h-12 rounded-xl bg-white/10 text-slate-200 font-bold text-sm hover:bg-white/15 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={!readyToClaim}
            onClick={completeActiveAd}
            className={`flex-1 h-12 rounded-xl font-display font-black text-sm flex items-center justify-center gap-1.5 ${
              readyToClaim
                ? 'zyntra-btn-emerald zyntra-shimmer cursor-pointer'
                : 'bg-slate-700 text-slate-400 cursor-not-allowed'
            }`}
          >
            <Play className="w-4 h-4 fill-current" />
            <span>{readyToClaim ? 'Claim Reward' : `Wait ${secondsLeft}s`}</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export const InterstitialAdModal: React.FC = () => {
  const { interstitialAd, dismissInterstitial } = useGameStore();
  const [secondsLeft, setSecondsLeft] = useState(3);
  const canClose = secondsLeft <= 0;

  useEffect(() => {
    if (!interstitialAd?.open) return;
    setSecondsLeft(3);
    const interval = window.setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          window.clearInterval(interval);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => window.clearInterval(interval);
  }, [interstitialAd]);

  if (!interstitialAd?.open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Ad Break"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/90 backdrop-blur-sm"
    >
      <div className="w-full max-w-[365px] rounded-3xl zyntra-surface p-5 flex flex-col items-center text-center gap-4 border-cyan-400/45 shadow-[0_0_40px_rgba(34,211,238,0.25)] animate-zyntra-pop">
        <div className="w-full flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-cyan-400/15 border border-cyan-300/40 text-[10px] font-black uppercase tracking-wider text-cyan-200">
            <span className="w-1.5 h-1.5 rounded-full bg-cyan-300 animate-pulse" />
            Ad Break
          </span>
          <button
            type="button"
            disabled={!canClose}
            onClick={dismissInterstitial}
            aria-label={canClose ? 'Close ad break' : `Skip available in ${secondsLeft} seconds`}
            className={`px-3 h-8 rounded-full text-xs font-extrabold flex items-center gap-1 transition ${
              canClose
                ? 'bg-white/20 text-white hover:bg-white/30 cursor-pointer'
                : 'bg-white/5 text-slate-400 cursor-not-allowed'
            }`}
          >
            {canClose ? (
              <>
                <X className="w-3.5 h-3.5" />
                <span>Skip</span>
              </>
            ) : (
              <span>{secondsLeft}s</span>
            )}
          </button>
        </div>

        <div className="w-full rounded-2xl bg-gradient-to-br from-blue-950 via-indigo-950 to-slate-950 border border-cyan-400/35 py-10 px-5 flex flex-col items-center gap-3 relative overflow-hidden">
          <span className="absolute top-2.5 right-2.5 px-1.5 py-0.5 rounded bg-cyan-400 text-[9px] font-black text-slate-950">
            AD
          </span>
          <div className="w-16 h-16 rounded-2xl bg-cyan-500/20 border-2 border-cyan-300/55 flex items-center justify-center animate-zyntra-float">
            <Play className="w-8 h-8 text-cyan-300 fill-cyan-300" />
          </div>
          <p className="font-display text-xl font-extrabold text-white">
            Sponsored Ad Break
          </p>
          <p className="text-xs text-cyan-100/80 leading-relaxed">
            Interstitial slot after {interstitialAd.gamesPlayedCount} games. Web preview only — live Start.io ads serve in the Android app.
          </p>
        </div>

        <button
          type="button"
          disabled={!canClose}
          onClick={dismissInterstitial}
          className={`w-full h-12 rounded-xl font-display font-black text-sm ${
            canClose
              ? 'zyntra-btn-cyan zyntra-shimmer cursor-pointer'
              : 'bg-slate-800 text-slate-400 cursor-not-allowed'
          }`}
        >
          {canClose ? 'Continue Playing' : `Continue in ${secondsLeft}s`}
        </button>
      </div>
    </div>
  );
};

export const LevelUpOverlay: React.FC = () => {
  const { levelUpModal, dismissLevelUp } = useGameStore();
  if (!levelUpModal) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Level Up"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-[330px] rounded-2xl zyntra-surface p-6 text-center flex flex-col items-center gap-4 animate-zyntra-pop border-amber-400/45">
        <div className="w-16 h-16 rounded-2xl zyntra-btn-gold flex items-center justify-center">
          <Award className="w-9 h-9" />
        </div>
        <div>
          <p className="text-xs font-bold uppercase tracking-widest text-amber-300">Level Up</p>
          <h2 className="font-display text-3xl font-extrabold text-white mt-1 tabular-nums">
            Level {levelUpModal.newLevel}
          </h2>
          <p className="text-xs text-violet-200/80 mt-1">
            Account progression milestone reached.
          </p>
        </div>
        <div className="flex items-center gap-5 py-2">
          <div className="flex items-center gap-1.5 font-mono font-bold text-amber-200 tabular-nums">
            <CoinIcon className="w-5 h-5" />
            <span>+{levelUpModal.bonusCoins}</span>
          </div>
          <div className="flex items-center gap-1.5 font-mono font-bold text-cyan-200 tabular-nums">
            <DiamondIcon className="w-5 h-5" />
            <span>+{levelUpModal.bonusDiamonds}</span>
          </div>
        </div>
        <button
          type="button"
          onClick={dismissLevelUp}
          className="w-full h-12 rounded-xl zyntra-btn-primary font-display font-bold text-base text-white"
        >
          Awesome
        </button>
      </div>
    </div>
  );
};

export const ToastStack: React.FC = () => {
  const { toasts } = useGameStore();
  if (toasts.length === 0) return null;

  return (
    <div className="pointer-events-none fixed top-16 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[90%] max-w-[360px]">
      {toasts.map((t) => (
        <div
          key={t.id}
          className="animate-zyntra-toast rounded-xl px-3.5 py-2.5 zyntra-surface flex items-center gap-2.5 shadow-xl"
        >
          {t.tone === 'coin' && <CoinIcon className="w-5 h-5 shrink-0" />}
          {t.tone === 'diamond' && <DiamondIcon className="w-5 h-5 shrink-0" />}
          {t.tone === 'error' && <ShieldAlert className="w-5 h-5 text-rose-400 shrink-0" />}
          <div className="min-w-0">
            <p className="text-xs font-bold text-white truncate">{t.title}</p>
            {t.subtitle && <p className="text-[11px] text-violet-200/80 truncate">{t.subtitle}</p>}
          </div>
        </div>
      ))}
    </div>
  );
};

interface ExitDialogProps {
  mode: 'home' | 'game';
  onCancel: () => void;
  onConfirm: () => void;
}

export const ExitDialog: React.FC<ExitDialogProps> = ({ mode, onCancel, onConfirm }) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={mode === 'home' ? 'Exit Game Confirmation' : 'Pause and Exit Confirmation'}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-[330px] rounded-2xl zyntra-surface p-6 text-center flex flex-col gap-5 animate-zyntra-pop">
        <h2 className="font-display text-xl font-extrabold text-white tracking-wide">
          {mode === 'home' ? 'DO YOU WANT TO EXIT THE GAME?' : 'GAME PAUSED'}
        </h2>
        <p className="text-xs text-violet-200/80">
          {mode === 'home'
            ? 'Your progress, coins, diamonds, and themes are saved automatically.'
            : 'Resume right where you left off or save your board and return home.'}
        </p>
        <div className="flex flex-col gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="w-full h-12 rounded-xl zyntra-btn-primary font-display font-bold text-sm tracking-wide text-white"
          >
            {mode === 'home' ? 'CANCEL' : 'RESUME'}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="w-full h-12 rounded-xl bg-rose-600/85 hover:bg-rose-500 border border-rose-300/30 font-display font-bold text-sm tracking-wide text-white transition"
          >
            {mode === 'home' ? 'EXIT' : 'SAVE & EXIT'}
          </button>
        </div>
      </div>
    </div>
  );
};

interface ChoiceActionDialogProps {
  title: string;
  description: string;
  coinCost: number;
  inventoryCount?: number;
  adLabel: string;
  onUseInventory?: () => void;
  onPayCoins: () => void;
  onWatchAd: () => void;
  onClose: () => void;
}

export const ChoiceActionDialog: React.FC<ChoiceActionDialogProps> = ({
  title,
  description,
  coinCost,
  inventoryCount = 0,
  adLabel,
  onUseInventory,
  onPayCoins,
  onWatchAd,
  onClose,
}) => {
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={title}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75"
    >
      <div className="w-full max-w-[335px] rounded-2xl zyntra-surface p-5 flex flex-col gap-3.5 animate-zyntra-pop">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-white">{title}</h2>
            <p className="text-xs text-violet-200/80 mt-0.5">{description}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center text-slate-300"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {inventoryCount > 0 && onUseInventory && (
          <button
            type="button"
            onClick={onUseInventory}
            className="w-full h-12 rounded-xl zyntra-btn-emerald font-bold text-sm flex items-center justify-center gap-2"
          >
            <span>Use Owned Booster ({inventoryCount} left)</span>
          </button>
        )}

        <button
          type="button"
          onClick={onWatchAd}
          className="w-full h-12 rounded-xl zyntra-btn-gold font-bold text-sm flex items-center justify-center gap-2"
        >
          <Play className="w-4 h-4 fill-current" />
          <span>{adLabel}</span>
        </button>

        <button
          type="button"
          onClick={onPayCoins}
          className="w-full h-12 rounded-xl zyntra-btn-primary text-white font-bold text-sm flex items-center justify-center gap-2"
        >
          <CoinIcon className="w-4 h-4" />
          <span>Pay {coinCost} Coins</span>
        </button>
      </div>
    </div>
  );
};
