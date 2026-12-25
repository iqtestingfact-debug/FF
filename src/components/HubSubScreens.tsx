import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  ChevronRight,
  FileText,
  Flame,
  Globe,
  HardDrive,
  HelpCircle,
  Info,
  Lightbulb,
  Monitor,
  Music,
  Play,
  Plus,
  RotateCcw,
  ShieldCheck,
  Shuffle,
  Star,
  Trophy,
  Undo2,
  Upload,
  Volume2,
  Vibrate,
} from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { ACHIEVEMENTS, GAME_BY_ID, GAMES, POWER_UPS } from '../game/constants';
import { sfx } from '../game/sound';
import { useGameStore } from '../game/store';
import { GameId, ScreenId } from '../game/types';
import { AdBanner } from './AdBanner';
import { CoinIcon, DiamondIcon, StarGemIcon } from './LogoAndIcons';
import { TopHud } from './TopHud';

interface SubScreenProps {
  onBack: () => void;
  onOpenCoins: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
  onStartGame?: (gameId: GameId) => void;
  onNavigate?: (screen: ScreenId) => void;
}

export const PowerUpsScreen: React.FC<SubScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state, buyPowerUp } = useGameStore();
  const iconFor = (k: string) => {
    switch (k) {
      case 'lightbulb':
        return <Lightbulb className="w-5 h-5 text-amber-300" />;
      case 'undo':
        return <Undo2 className="w-5 h-5 text-cyan-300" />;
      case 'plus':
        return <Plus className="w-5 h-5 text-emerald-300" />;
      case 'flame':
        return <Flame className="w-5 h-5 text-orange-300" />;
      default:
        return <Shuffle className="w-5 h-5 text-violet-300" />;
    }
  };

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#1e123c] to-[#0a0616]">
      <TopHud
        title="Power Ups"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-2.5">
        {POWER_UPS.map((pu) => (
          <div key={pu.id} className="rounded-2xl zyntra-surface p-3.5 flex flex-col gap-2.5">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                {iconFor(pu.icon)}
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-sm font-bold text-white">{pu.name}</p>
                <p className="text-[11px] text-violet-200/80">{pu.description}</p>
              </div>
              <span className="font-mono text-xs font-bold text-emerald-300 tabular-nums shrink-0">
                x{state.inventory[pu.id] ?? 0}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => buyPowerUp(pu.id, 'coins')}
                className="flex-1 h-9 rounded-lg zyntra-btn-gold text-xs font-bold flex items-center justify-center gap-1"
              >
                <CoinIcon className="w-3.5 h-3.5" />
                <span>{pu.coinCost}</span>
              </button>
              {pu.diamondCost && (
                <button
                  type="button"
                  onClick={() => buyPowerUp(pu.id, 'diamonds')}
                  className="flex-1 h-9 rounded-lg zyntra-btn-cyan text-xs font-bold flex items-center justify-center gap-1"
                >
                  <DiamondIcon className="w-3.5 h-3.5" />
                  <span>{pu.diamondCost}</span>
                </button>
              )}
              {pu.adEligible && (
                <button
                  type="button"
                  onClick={() => buyPowerUp(pu.id, 'ad')}
                  className="flex-1 h-9 rounded-lg zyntra-btn-emerald text-xs font-bold flex items-center justify-center gap-1"
                >
                  <Play className="w-3.5 h-3.5 fill-current" />
                  <span>Watch Ad</span>
                </button>
              )}
            </div>
          </div>
        ))}
      </main>
      <AdBanner placement="Game Store" compact />
    </div>
  );
};

export const AchievementsScreen: React.FC<SubScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state, getMetricValue, claimAchievement } = useGameStore();

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#1e123c] to-[#0a0616]">
      <TopHud
        title="Achievements"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-2.5">
        {ACHIEVEMENTS.map((ach) => {
          const val = getMetricValue(ach.metric);
          const done = val >= ach.target;
          const claimed = state.claimedAchievements.includes(ach.id);
          return (
            <div key={ach.id} className="rounded-2xl zyntra-surface p-3.5 flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-400/35 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-amber-300" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="font-display text-sm font-bold text-white truncate">{ach.title}</p>
                <p className="text-[11px] text-violet-200/75 truncate">{ach.description}</p>
                <div className="flex items-center gap-2 text-[10px] text-amber-200 mt-1 tabular-nums">
                  <span>{Math.min(val, ach.target)}/{ach.target}</span>
                  <span>·</span>
                  <span>+{ach.coinReward} Coins</span>
                  <span>·</span>
                  <span>+{ach.diamondReward} Gems</span>
                  {ach.xpReward > 0 && <span>· +{ach.xpReward} XP</span>}
                </div>
              </div>
              {claimed ? (
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
              ) : (
                <button
                  type="button"
                  disabled={!done}
                  onClick={() => claimAchievement(ach.id)}
                  className={`px-3 h-9 rounded-lg text-xs font-bold shrink-0 ${
                    done ? 'zyntra-btn-gold' : 'bg-white/10 text-slate-400 cursor-not-allowed'
                  }`}
                >
                  {done ? 'Claim' : 'Locked'}
                </button>
              )}
            </div>
          );
        })}
      </main>
      <AdBanner placement="Achievements" compact />
    </div>
  );
};

export const DailyChallengeScreen: React.FC<SubScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
  onStartGame,
}) => {
  const { dailyChallenges, claimDailyChallenge } = useGameStore();
  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#2b143b] to-[#0a0616]">
      <TopHud
        title="Daily Challenge"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-3">
        <p className="text-xs text-violet-200/80 px-1">
          Fresh daily objectives granting XP, Coins, and Diamonds.
        </p>
        {dailyChallenges.map((ch) => (
          <div key={ch.id} className="rounded-2xl zyntra-surface p-4 flex flex-col gap-2.5">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-display text-base font-bold text-white">{ch.title}</p>
                <p className="text-xs text-violet-200/80">{ch.objective}</p>
              </div>
              <span className="font-mono text-xs font-bold text-amber-300 tabular-nums">
                {ch.progress}/{ch.target}
              </span>
            </div>
            <div className="w-full h-2 rounded-full bg-black/40 overflow-hidden">
              <div
                className="h-full rounded-full bg-gradient-to-r from-rose-400 via-amber-300 to-emerald-400 origin-left transition-transform duration-200"
                style={{ transform: `scaleX(${Math.min(1, ch.progress / ch.target)})` }}
              />
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] text-amber-200 tabular-nums">
                +{ch.coinReward} Coins · +{ch.diamondReward} Gems · +{ch.xpReward} XP
              </span>
              {ch.claimed ? (
                <span className="text-xs font-bold text-emerald-400">Claimed</span>
              ) : ch.completed ? (
                <button
                  type="button"
                  onClick={() => claimDailyChallenge(ch.id)}
                  className="px-3.5 h-9 rounded-lg zyntra-btn-emerald text-xs font-bold"
                >
                  Claim
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => onStartGame?.(ch.gameId)}
                  className="px-3.5 h-9 rounded-lg zyntra-btn-primary text-xs font-bold text-white"
                >
                  Play
                </button>
              )}
            </div>
          </div>
        ))}
      </main>
      <AdBanner placement="Daily Challenge" compact />
    </div>
  );
};

export const HistoryScreen: React.FC<SubScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state } = useGameStore();
  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#1a1338] to-[#090616]">
      <TopHud
        title="Game History"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-2">
        {state.gameHistory.length === 0 ? (
          <div className="rounded-2xl zyntra-surface-soft p-6 text-center text-xs text-violet-200/75">
            Complete a puzzle stage to see your match history here.
          </div>
        ) : (
          state.gameHistory.map((h) => (
            <div key={h.id} className="rounded-xl zyntra-surface p-3 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <p className="font-display text-sm font-bold text-white truncate">
                  {GAME_BY_ID[h.gameId]?.name ?? h.gameId} · Stage {h.stage}
                </p>
                <p className="text-[11px] text-violet-200/70 tabular-nums">
                  {h.outcome === 'victory' ? 'Victory' : 'Finished'} · Score {h.score} · +{h.xpEarned} XP
                </p>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <div className="flex gap-0.5">
                  {[1, 2, 3].map((n) => (
                    <StarGemIcon key={n} filled={h.stars >= n} className="w-3.5 h-3.5" />
                  ))}
                </div>
                <span className="font-mono text-[10px] text-amber-300 tabular-nums">
                  +{h.coinsEarned} Coins
                </span>
              </div>
            </div>
          ))
        )}
      </main>
    </div>
  );
};

export const StatsScreen: React.FC<SubScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state, levelInfo } = useGameStore();
  const winRate =
    state.totalGamesPlayed > 0
      ? Math.round((state.totalWins / state.totalGamesPlayed) * 100)
      : 0;

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#17183c] to-[#080614]">
      <TopHud
        title="Statistics"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-3">
        <div className="grid grid-cols-2 gap-2.5">
          {[
            { label: 'Account Level', val: levelInfo.level },
            { label: 'Total XP', val: levelInfo.totalXp.toLocaleString() },
            { label: 'Games Played', val: state.totalGamesPlayed },
            { label: 'Win Rate', val: `${winRate}%` },
            { label: 'Lines Cleared', val: state.totalLinesCleared },
            { label: 'Ads Verified', val: state.adsWatchedTotal },
          ].map((k) => (
            <div key={k.label} className="rounded-2xl zyntra-surface p-3.5 text-center">
              <p className="text-[11px] text-violet-200/75">{k.label}</p>
              <p className="font-mono text-2xl font-extrabold text-white mt-1 tabular-nums">
                {k.val}
              </p>
            </div>
          ))}
        </div>

        <section className="flex flex-col gap-1.5">
          <h2 className="font-display text-sm font-bold text-white px-1">Best Scores by Game</h2>
          {GAMES.map((g) => (
            <div
              key={g.id}
              className="rounded-xl zyntra-surface-soft px-3 py-2 flex items-center justify-between text-xs"
            >
              <span className="text-slate-200">{g.name}</span>
              <span className="font-mono font-bold text-amber-300 tabular-nums">
                {(state.bestScores[g.id] ?? 0).toLocaleString()}
              </span>
            </div>
          ))}
        </section>
      </main>
    </div>
  );
};

export const ProfileScreen: React.FC<SubScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
}) => {
  const { state, levelInfo, totalStars, playerTitle, updateSettings, pushToast } = useGameStore();
  const [name, setName] = useState(state.settings.playerName);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const frames: Array<{ id: typeof state.settings.avatarFrame; ring: string; label: string }> = [
    { id: 'royal', ring: 'border-violet-400', label: 'Royal' },
    { id: 'gold', ring: 'border-amber-400', label: 'Gold' },
    { id: 'emerald', ring: 'border-emerald-400', label: 'Emerald' },
    { id: 'cyber', ring: 'border-cyan-400', label: 'Cyber' },
  ];

  const avatars: Array<{
    id: NonNullable<typeof state.settings.avatarId>;
    label: string;
    src: string;
  }> = [
    { id: 'royal', label: 'Royal', src: GAME_ASSETS.avatarRoyal },
    { id: 'crown', label: 'Crown Z', src: GAME_ASSETS.appIcon },
  ];

  const activeRing = frames.find((f) => f.id === state.settings.avatarFrame)?.ring ?? 'border-amber-400';
  const activeAvatar =
    state.settings.customLogoDataUrl ||
    avatars.find((a) => a.id === (state.settings.avatarId ?? 'royal'))?.src ||
    GAME_ASSETS.avatarRoyal;

  const handleUploadLogo = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      pushToast('Invalid File', 'Please select a PNG, JPG, or WEBP image.', 'error');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 256;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        const dataUrl = canvas.toDataURL('image/jpeg', 0.85);
        updateSettings({ customLogoDataUrl: dataUrl });
        pushToast('Custom Logo Saved!', 'Your device image now shows on Home & Profile.', 'info');
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#201240] to-[#090616]">
      <TopHud
        title="Profile"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={() => {}}
      />
      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-4 flex flex-col gap-3.5">
        <div className="rounded-2xl zyntra-surface p-5 flex flex-col items-center gap-3 text-center">
          <div className={`w-24 h-24 rounded-full overflow-hidden border-4 ${activeRing} shadow-[0_8px_24px_rgba(0,0,0,0.45)]`}>
            <img
              src={activeAvatar}
              alt="Player Avatar"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <h2 className="font-display text-xl font-extrabold text-white">
              {state.settings.playerName}
            </h2>
            <p className="text-[11px] font-extrabold text-cyan-200 mt-0.5 uppercase tracking-wider">
              {playerTitle}
            </p>
            <p className="text-xs text-amber-300 font-mono tabular-nums mt-1 flex items-center justify-center gap-2">
              <span>Lv. {levelInfo.level}</span>
              <span>·</span>
              <span className="inline-flex items-center gap-1">
                <Star className="w-3.5 h-3.5 fill-amber-300 text-amber-300" />
                {totalStars.toLocaleString()} Stars
              </span>
            </p>
          </div>
          <div className="w-full h-2.5 rounded-full bg-black/40 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-violet-500 via-cyan-400 to-amber-300 origin-left"
              style={{ transform: `scaleX(${Math.max(0.05, levelInfo.progressPct / 100)})` }}
            />
          </div>
          <p className="text-[11px] text-violet-200/75 tabular-nums">
            {levelInfo.currentLevelXp} / {levelInfo.xpForNextLevel} XP to Level {levelInfo.level + 1}
          </p>
        </div>

        {/* Upload Custom Game Logo / Avatar From Device */}
        <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-2.5 border-amber-300/35">
          <div className="flex items-center justify-between gap-2">
            <div>
              <p className="text-xs font-extrabold text-amber-300">Custom Logo From Device</p>
              <p className="text-[10px] text-cyan-100/75">
                Pick any image from your phone gallery to use as your game logo &amp; avatar.
              </p>
            </div>
          </div>
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleUploadLogo}
            className="hidden"
            aria-label="Upload custom logo from device"
          />
          <div className="flex gap-2">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="zyntra-shimmer flex-1 h-10 rounded-xl zyntra-btn-gold text-xs font-black flex items-center justify-center gap-1.5 cursor-pointer"
            >
              <Upload className="w-4 h-4" />
              <span>Upload From Device</span>
            </button>
            {state.settings.customLogoDataUrl && (
              <button
                type="button"
                onClick={() => {
                  updateSettings({ customLogoDataUrl: undefined });
                  pushToast('Default Logo Restored', 'Showing official Zyntra Crown logo.', 'info');
                }}
                className="px-3 h-10 rounded-xl bg-white/10 border border-white/20 text-[11px] font-bold text-slate-200"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-2.5">
          <label htmlFor="player-name-input" className="text-xs font-bold text-violet-200">
            Guest Display Name (No Login Required)
          </label>
          <div className="flex gap-2">
            <input
              id="player-name-input"
              type="text"
              maxLength={22}
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="flex-1 h-10 rounded-xl bg-black/35 border border-violet-300/25 px-3 text-sm text-white focus:outline-none focus:border-amber-300"
            />
            <button
              type="button"
              onClick={() => updateSettings({ playerName: name.trim() || 'Vault Tactician' })}
              className="px-4 h-10 rounded-xl zyntra-btn-primary text-xs font-bold text-white"
            >
              Save
            </button>
          </div>
        </div>

        <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-2.5">
          <p className="text-xs font-bold text-violet-200">Built-In Avatar Portrait</p>
          <div className="grid grid-cols-2 gap-2.5">
            {avatars.map((av) => {
              const selected =
                !state.settings.customLogoDataUrl && (state.settings.avatarId ?? 'royal') === av.id;
              return (
                <button
                  key={av.id}
                  type="button"
                  onClick={() => updateSettings({ avatarId: av.id, customLogoDataUrl: undefined })}
                  className={`p-2 rounded-xl border-2 flex items-center gap-2.5 transition ${
                    selected
                      ? 'border-amber-300 bg-amber-400/15 text-white'
                      : 'border-white/15 bg-black/25 text-slate-300'
                  }`}
                >
                  <img
                    src={av.src}
                    alt={av.label}
                    className="w-10 h-10 rounded-lg object-cover shrink-0"
                  />
                  <span className="text-xs font-extrabold">{av.label}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="rounded-2xl zyntra-surface p-4 flex flex-col gap-2.5">
          <p className="text-xs font-bold text-violet-200">Avatar Frame</p>
          <div className="grid grid-cols-4 gap-2">
            {frames.map((f) => (
              <button
                key={f.id}
                type="button"
                onClick={() => updateSettings({ avatarFrame: f.id })}
                className={`h-10 rounded-xl text-xs font-bold border-2 transition ${f.ring} ${
                  state.settings.avatarFrame === f.id
                    ? 'bg-white/15 text-white'
                    : 'bg-black/25 text-slate-300'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>
      </main>
    </div>
  );
};

export const SettingsScreen: React.FC<SubScreenProps> = ({
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
  onNavigate,
}) => {
  const { state, updateSettings, resetAllProgress, pushToast } = useGameStore();
  const [confirmReset, setConfirmReset] = useState(false);
  const [backupCode, setBackupCode] = useState('');
  const [showBackup, setShowBackup] = useState(false);

  const exportSave = () => {
    try {
      const raw = window.localStorage.getItem('zyntra_puzzles_save_v1') || JSON.stringify(state);
      const encoded = btoa(unescape(encodeURIComponent(raw)));
      setBackupCode(encoded);
      navigator.clipboard?.writeText(encoded).catch(() => {});
      pushToast('Backup Code Ready', 'Copied to clipboard! Save it safely.', 'info');
    } catch {
      pushToast('Export Failed', 'Could not create backup code.', 'error');
    }
  };

  const importSave = () => {
    try {
      const decoded = decodeURIComponent(escape(atob(backupCode.trim())));
      const parsed = JSON.parse(decoded);
      if (!parsed || typeof parsed !== 'object' || typeof parsed.coins !== 'number') {
        throw new Error('Invalid code');
      }
      window.localStorage.setItem('zyntra_puzzles_save_v1', decoded);
      pushToast('Backup Restored!', 'Reloading your saved progress...', 'info');
      window.setTimeout(() => window.location.reload(), 650);
    } catch {
      pushToast('Invalid Code', 'Paste a valid Zyntra backup code.', 'error');
    }
  };

  const masterVolume = state.settings.masterVolume ?? 0.9;
  const musicEnabled = state.settings.musicEnabled ?? true;
  const musicVolume = state.settings.musicVolume ?? 0.55;
  const sfxVolume = state.settings.sfxVolume ?? 0.85;
  const graphicsQuality = state.settings.graphicsQuality ?? 'High';
  const notificationsEnabled = state.settings.notificationsEnabled ?? true;

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#171d54] via-[#0d1130] to-[#07081a]">
      <TopHud
        title="Settings"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />
      <main className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 flex flex-col gap-2.5">
        {/* Audio Controls */}
        <section className="rounded-2xl zyntra-surface p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-white">
              <Volume2 className="w-4 h-4 text-amber-300" />
              Master Volume
            </span>
            <button
              type="button"
              onClick={() => sfx.bottlePure()}
              className="px-2.5 py-1 rounded-lg text-[11px] font-extrabold bg-white/10 hover:bg-white/20 text-amber-200 transition active:scale-95"
            >
              Test Sound
            </button>
          </div>
          <label className="flex items-center gap-2.5 text-[11px] text-cyan-100/80">
            <span className="w-16 shrink-0">Master</span>
            <input
              type="range"
              aria-label="Master Volume"
              min={0}
              max={100}
              value={Math.round(masterVolume * 100)}
              onChange={(e) =>
                updateSettings({ masterVolume: Number(e.target.value) / 100 })
              }
              className="flex-1 accent-amber-400"
            />
            <span className="w-8 text-right font-mono tabular-nums">
              {Math.round(masterVolume * 100)}%
            </span>
          </label>

          <div className="h-px bg-white/10" />

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-white">
              <Music className="w-4 h-4 text-fuchsia-300" />
              Background Music
            </span>
            <button
              type="button"
              onClick={() => updateSettings({ musicEnabled: !musicEnabled })}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                musicEnabled ? 'zyntra-btn-emerald' : 'bg-white/10 text-slate-300'
              }`}
            >
              {musicEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <label className="flex items-center gap-2.5 text-[11px] text-cyan-100/80">
            <span className="w-16 shrink-0">Music Vol</span>
            <input
              type="range"
              aria-label="Music Volume"
              min={0}
              max={100}
              value={Math.round(musicVolume * 100)}
              onChange={(e) =>
                updateSettings({ musicVolume: Number(e.target.value) / 100 })
              }
              className="flex-1 accent-emerald-400"
            />
            <span className="w-8 text-right font-mono tabular-nums">
              {Math.round(musicVolume * 100)}%
            </span>
          </label>

          <div className="h-px bg-white/10" />

          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-sm font-bold text-white">
              <Volume2 className="w-4 h-4 text-cyan-300" />
              Sound Effects
            </span>
            <button
              type="button"
              onClick={() => updateSettings({ soundEnabled: !state.settings.soundEnabled })}
              className={`px-3 py-1 rounded-lg text-xs font-extrabold ${
                state.settings.soundEnabled ? 'zyntra-btn-emerald' : 'bg-white/10 text-slate-300'
              }`}
            >
              {state.settings.soundEnabled ? 'ON' : 'OFF'}
            </button>
          </div>
          <label className="flex items-center gap-2.5 text-[11px] text-cyan-100/80">
            <span className="w-16 shrink-0">SFX Vol</span>
            <input
              type="range"
              aria-label="Sound Effects Volume"
              min={0}
              max={100}
              value={Math.round(sfxVolume * 100)}
              onChange={(e) =>
                updateSettings({ sfxVolume: Number(e.target.value) / 100 })
              }
              className="flex-1 accent-cyan-400"
            />
            <span className="w-8 text-right font-mono tabular-nums">
              {Math.round(sfxVolume * 100)}%
            </span>
          </label>
        </section>

        {/* Vibration & Notifications */}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => updateSettings({ hapticsEnabled: !state.settings.hapticsEnabled })}
            className="rounded-2xl zyntra-surface p-3 flex flex-col items-start gap-2"
          >
            <div className="flex items-center justify-between w-full">
              <Vibrate className="w-4 h-4 text-amber-300" />
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-black ${
                  state.settings.hapticsEnabled ? 'zyntra-btn-emerald' : 'bg-white/10 text-slate-300'
                }`}
              >
                {state.settings.hapticsEnabled ? 'ON' : 'OFF'}
              </span>
            </div>
            <span className="text-xs font-bold text-white">Vibration</span>
          </button>

          <button
            type="button"
            onClick={() => updateSettings({ notificationsEnabled: !notificationsEnabled })}
            className="rounded-2xl zyntra-surface p-3 flex flex-col items-start gap-2"
          >
            <div className="flex items-center justify-between w-full">
              <Bell className="w-4 h-4 text-rose-300" />
              <span
                className={`px-2 py-0.5 rounded text-[10px] font-black ${
                  notificationsEnabled ? 'zyntra-btn-emerald' : 'bg-white/10 text-slate-300'
                }`}
              >
                {notificationsEnabled ? 'ON' : 'OFF'}
              </span>
            </div>
            <span className="text-xs font-bold text-white">Notifications</span>
          </button>
        </div>

        {/* Graphics & Language (Full English) */}
        <section className="rounded-2xl zyntra-surface p-3.5 flex flex-col gap-3">
          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-bold text-white">
              <Monitor className="w-4 h-4 text-sky-300" />
              Graphics
            </span>
            <div className="flex items-center gap-1">
              {(['Low', 'Balanced', 'High'] as const).map((g) => (
                <button
                  key={g}
                  type="button"
                  onClick={() => updateSettings({ graphicsQuality: g })}
                  className={`px-2.5 h-7 rounded-lg text-[10px] font-black ${
                    graphicsQuality === g
                      ? 'bg-amber-400 text-slate-950'
                      : 'bg-white/10 text-slate-200'
                  }`}
                >
                  {g}
                </button>
              ))}
            </div>
          </div>

          <div className="flex items-center justify-between gap-2">
            <span className="flex items-center gap-2 text-xs font-bold text-white">
              <Globe className="w-4 h-4 text-emerald-300" />
              Language
            </span>
            <span className="px-3 h-7 rounded-lg bg-cyan-400 text-slate-950 text-[10px] font-black flex items-center">
              English
            </span>
          </div>
        </section>

        {/* App Permissions (Storage & Media declared in AndroidManifest.xml) */}
        <section className="rounded-2xl zyntra-surface p-3.5 flex flex-col gap-2">
          <p className="flex items-center gap-2 text-xs font-extrabold text-amber-300">
            <HardDrive className="w-4 h-4" />
            App Permissions (Android)
          </p>
          <p className="text-[11px] text-cyan-100/80 leading-relaxed">
            Storage &amp; Media permission (<span className="font-mono text-[10px] text-white">READ_MEDIA_IMAGES</span> /{' '}
            <span className="font-mono text-[10px] text-white">READ_EXTERNAL_STORAGE</span>) is included in the
            Android APK/AAB to let you upload a custom logo from your device gallery and store game saves safely.
          </p>
        </section>

        {/* Ad Privacy Consent */}
        <button
          type="button"
          onClick={() => updateSettings({ consentGranted: !state.settings.consentGranted })}
          className="rounded-2xl zyntra-surface p-3.5 flex items-center justify-between"
        >
          <span className="flex items-center gap-2 text-xs font-bold text-white">
            <ShieldCheck className="w-4 h-4 text-violet-300" />
            Ad Privacy Consent
          </span>
          <span
            className={`px-3 py-1 rounded-lg text-[10px] font-black ${
              state.settings.consentGranted ? 'zyntra-btn-primary text-white' : 'bg-white/10 text-slate-300'
            }`}
          >
            {state.settings.consentGranted ? 'Personalized' : 'Non-Personalized'}
          </span>
        </button>

        {/* Official Developer Card */}
        <div className="rounded-2xl bg-gradient-to-br from-blue-950/90 to-indigo-950/90 border border-amber-300/35 p-3.5 flex flex-col gap-1">
          <p className="font-display text-sm font-black text-amber-300">About Zyntra Puzzles</p>
          <p className="text-xs text-white font-semibold">Dev : Zyntra Puzzles</p>
          <p className="text-[11px] text-cyan-200">Email : teamjsrofficial517@gmail.com</p>
        </div>

        {/* Legal & Help Navigation Buttons */}
        <div className="grid grid-cols-2 gap-2">
          {[
            { screen: 'privacy' as ScreenId, label: 'Privacy Policy', icon: ShieldCheck },
            { screen: 'terms' as ScreenId, label: 'Terms & Conditions', icon: FileText },
            { screen: 'help' as ScreenId, label: 'Help & Support', icon: HelpCircle },
            { screen: 'about' as ScreenId, label: 'About Us', icon: Info },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.screen}
                type="button"
                onClick={() => onNavigate?.(item.screen)}
                className="rounded-xl bg-blue-950/80 border border-cyan-300/25 px-3 h-11 flex items-center justify-between text-[11px] font-bold text-white hover:bg-blue-900/75"
              >
                <span className="flex items-center gap-1.5 truncate">
                  <Icon className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                <ChevronRight className="w-3.5 h-3.5 text-slate-300 shrink-0" />
              </button>
            );
          })}
        </div>

        {/* Local Save Backup (No Login / No Firebase) */}
        <section className="rounded-2xl zyntra-surface p-3.5 flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-2 text-xs font-extrabold text-cyan-200">
              <HardDrive className="w-4 h-4 text-cyan-300" />
              Save Backup (Export / Restore)
            </span>
            <button
              type="button"
              onClick={() => setShowBackup((v) => !v)}
              className="px-2.5 py-1 rounded-lg bg-white/10 text-[10px] font-bold text-white cursor-pointer"
            >
              {showBackup ? 'Hide' : 'Manage'}
            </button>
          </div>
          {showBackup && (
            <div className="flex flex-col gap-2 pt-1">
              <textarea
                value={backupCode}
                onChange={(e) => setBackupCode(e.target.value)}
                placeholder="Paste backup code here or tap Export..."
                rows={3}
                className="w-full rounded-xl bg-black/35 border border-white/15 p-2 text-[10px] font-mono text-cyan-100 focus:outline-none focus:border-cyan-300"
              />
              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={exportSave}
                  className="h-9 rounded-xl zyntra-btn-cyan text-[11px] font-extrabold cursor-pointer"
                >
                  Export &amp; Copy
                </button>
                <button
                  type="button"
                  onClick={importSave}
                  className="h-9 rounded-xl zyntra-btn-emerald text-[11px] font-extrabold cursor-pointer"
                >
                  Restore Code
                </button>
              </div>
            </div>
          )}
        </section>

        {!confirmReset ? (
          <button
            type="button"
            onClick={() => setConfirmReset(true)}
            className="h-11 rounded-2xl bg-rose-900/50 border border-rose-400/35 text-rose-200 font-bold text-xs flex items-center justify-center gap-2"
          >
            <RotateCcw className="w-4 h-4" />
            Reset Saved Progress
          </button>
        ) : (
          <div className="rounded-2xl bg-rose-950/70 border border-rose-400/50 p-4 flex flex-col gap-2.5">
            <p className="text-xs font-semibold text-rose-100 text-center">
              Clear all local scores, stages, coins, diamonds, and themes?
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="flex-1 h-10 rounded-xl bg-white/10 text-white text-xs font-bold"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  resetAllProgress();
                  setConfirmReset(false);
                }}
                className="flex-1 h-10 rounded-xl bg-rose-600 text-white text-xs font-bold"
              >
                Confirm Reset
              </button>
            </div>
          </div>
        )}

        <p className="text-center text-[10px] text-slate-400 pt-1 pb-2">
          © 2026 Dev Zyntra Puzzles. All rights reserved.
        </p>
      </main>
    </div>
  );
};
