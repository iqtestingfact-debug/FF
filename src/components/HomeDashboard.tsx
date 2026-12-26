import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Bell,
  Calendar,
  ChevronRight,
  ClipboardList,
  Clock,
  Flame,
  Gamepad2,
  Gift,
  Heart,
  Play,
  RotateCw,
  Settings,
  ShoppingBag,
  Sparkles,
  Trophy,
  User,
} from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { AD_SETTINGS } from '../game/adConfig';
import { GAME_BY_ID, GAMES } from '../game/constants';
import {
  GAME_MARKET_DETAILS,
  QUICK_PLAY_IDS,
  getCurrentLevelForGame,
} from '../game/gameSelection';
import {
  formatDurationCompact,
  getMysteryChestStatus,
  getStreakMultiplier,
  MysteryChestReward,
} from '../game/logic/economy';
import { sfx, startAmbientMusic } from '../game/sound';
import { useGameStore } from '../game/store';
import { GameId, ScreenId } from '../game/types';
import { CoinIcon, DiamondIcon, GameThumbArt } from './LogoAndIcons';

interface HomeDashboardProps {
  onNavigate: (screen: ScreenId) => void;
  onStartGame: (gameId: GameId, stage?: number) => void;
  onOpenExit: () => void;
}

export const HomeDashboard: React.FC<HomeDashboardProps> = ({
  onNavigate,
  onStartGame,
}) => {
  const {
    state,
    levelInfo,
    totalStars,
    canClaimDaily,
    dailyChallenges,
    requestRewardedAd,
    openMysteryChest,
    selectGame,
    toggleFavoriteGame,
  } = useGameStore();

  const [nowMs, setNowMs] = useState(() => Date.now());
  const [revealedChest, setRevealedChest] = useState<MysteryChestReward | null>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNowMs(Date.now()), 1000);
    return () => window.clearInterval(id);
  }, []);

  const chestStatus = getMysteryChestStatus(state.lastMysteryChestAt ?? 0, nowMs);
  const streakMult = getStreakMultiplier(state.dailyStreakDay);

  const readyChallenges = dailyChallenges.filter((c) => c.completed && !c.claimed).length;
  const selectedGameId: GameId = state.selectedGameId ?? 'water-sort';
  const selectedGame = GAME_BY_ID[selectedGameId] ?? GAMES[0];
  const selectedDetails = GAME_MARKET_DETAILS[selectedGame.id];
  const selectedBest = state.bestScores[selectedGame.id] ?? 0;
  const selectedLevel = getCurrentLevelForGame(
    selectedGame.id,
    state.stageProgress,
    state.currentBlockStage
  );
  const favorites = state.favoriteGames ?? [];
  const isSelectedFav = favorites.includes(selectedGame.id);

  const lastPlayedId = state.lastPlayedGameId;
  const lastPlayedMeta = lastPlayedId ? GAME_BY_ID[lastPlayedId] : null;
  const recentIds = (state.recentlyPlayed ?? [])
    .filter((id) => GAME_BY_ID[id])
    .slice(0, 4);

  const quickActions: Array<{
    id: ScreenId;
    label: string;
    icon: React.FC<{ className?: string }>;
    accent: string;
    badge?: string;
  }> = [
    {
      id: 'market',
      label: 'Market',
      icon: Gamepad2,
      accent: 'text-cyan-300',
    },
    {
      id: 'daily-rewards',
      label: 'Daily',
      icon: Calendar,
      accent: 'text-rose-300',
      badge: canClaimDaily ? '!' : undefined,
    },
    {
      id: 'spin-wheel',
      label: 'Spin',
      icon: RotateCw,
      accent: 'text-amber-300',
    },
    {
      id: 'daily-challenge',
      label: 'Quests',
      icon: ClipboardList,
      accent: 'text-emerald-300',
      badge: readyChallenges > 0 ? String(readyChallenges) : undefined,
    },
    {
      id: 'achievements',
      label: 'Awards',
      icon: Trophy,
      accent: 'text-yellow-300',
    },
  ];

  return (
    <div
      className="relative flex flex-col w-full h-full overflow-hidden select-none bg-[#080618]"
      style={{
        backgroundImage: `linear-gradient(180deg, rgba(8,10,32,0.72) 0%, rgba(10,7,28,0.86) 48%, rgba(6,5,18,0.98) 100%), url(${GAME_ASSETS.loadingHero})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
      }}
      onPointerDown={() => startAmbientMusic('home')}
    >
      {/* Subtle floating ambient particles for lively depth */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        <span className="absolute top-24 left-5 w-2.5 h-2.5 rounded-full bg-cyan-300/60 blur-[1px] animate-zyntra-bubble" style={{ animationDuration: '5.4s' }} />
        <span className="absolute top-48 right-8 w-2 h-2 rounded-full bg-amber-300/65 blur-[1px] animate-zyntra-bubble" style={{ animationDuration: '4.6s', animationDelay: '0.8s' }} />
        <span className="absolute bottom-36 left-12 w-3 h-3 rounded-full bg-fuchsia-400/50 blur-[1px] animate-zyntra-bubble" style={{ animationDuration: '6s', animationDelay: '1.3s' }} />
        <span className="absolute bottom-48 right-12 w-2 h-2 rounded-full bg-emerald-300/60 blur-[1px] animate-zyntra-bubble" style={{ animationDuration: '5.1s', animationDelay: '0.4s' }} />
      </div>

      {/* Top Bar HUD */}
      <header className="relative z-20 shrink-0 px-3 pt-2.5 pb-2 flex items-center justify-between gap-2 bg-gradient-to-b from-[#07091e]/95 to-transparent">
        <button
          type="button"
          onClick={() => {
            sfx.click();
            onNavigate('profile');
          }}
          aria-label="Open player profile"
          className="flex items-center gap-2 pr-2.5 py-0.5 pl-0.5 rounded-full bg-[#13173a]/90 border border-amber-300/40 cursor-pointer shrink-0"
        >
          <img
            src={state.settings.customLogoDataUrl || GAME_ASSETS.avatarRoyal}
            alt="Player avatar"
            referrerPolicy="no-referrer"
            className="w-8 h-8 rounded-full border-2 border-amber-300 object-cover"
          />
          <div className="text-left leading-tight">
            <p className="text-[11px] font-extrabold text-amber-300 tabular-nums">
              Lv. {levelInfo.level}
            </p>
            <p className="text-[9px] font-semibold text-cyan-200 tabular-nums">
              {totalStars} Stars
            </p>
          </div>
        </button>

        <div className="flex items-center gap-1.5 min-w-0">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onNavigate('coin-center');
            }}
            aria-label="Coin Shop"
            className="h-8 pl-1.5 pr-1.5 rounded-full bg-[#171232]/90 border border-amber-400/45 flex items-center gap-1 cursor-pointer"
          >
            <CoinIcon className="w-4 h-4 shrink-0" />
            <span className="font-mono text-[11px] font-extrabold text-amber-200 tabular-nums">
              {state.coins.toLocaleString()}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onNavigate('diamond-center');
            }}
            aria-label="Diamond Center"
            className="h-8 pl-1.5 pr-1.5 rounded-full bg-[#10183a]/90 border border-cyan-400/45 flex items-center gap-1 cursor-pointer"
          >
            <DiamondIcon className="w-4 h-4 shrink-0" />
            <span className="font-mono text-[11px] font-extrabold text-cyan-200 tabular-nums">
              {state.diamonds.toLocaleString()}
            </span>
          </button>
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            aria-label="Daily Rewards notifications"
            onClick={() => {
              sfx.click();
              onNavigate('daily-rewards');
            }}
            className="relative w-8 h-8 rounded-full bg-[#182150]/90 border border-violet-300/35 flex items-center justify-center text-amber-300 cursor-pointer"
          >
            <Bell className="w-4 h-4" />
            {canClaimDaily && (
              <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-rose-500 border border-white" />
            )}
          </button>
          <button
            type="button"
            aria-label="Settings"
            onClick={() => {
              sfx.click();
              onNavigate('settings');
            }}
            className="w-8 h-8 rounded-full bg-[#182150]/90 border border-violet-300/35 flex items-center justify-center text-cyan-200 cursor-pointer"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Main Scrollable Home Content */}
      <main className="relative z-10 flex-1 overflow-y-auto no-scrollbar px-3.5 pb-3 space-y-3 min-h-0">
        {/* Compact Premium Brand Header (Existing Crown Z Icon + Existing Game Logo) */}
        <div className="flex items-center justify-between gap-2 pt-0.5">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="flex items-center -space-x-2 shrink-0">
              <img
                src={state.settings.customLogoDataUrl || GAME_ASSETS.altIcon}
                alt="Zyntra Crown Z icon"
                referrerPolicy="no-referrer"
                className="relative z-10 w-9 h-9 rounded-xl border-2 border-amber-300/90 object-cover shadow-[0_0_12px_rgba(251,191,36,0.35)]"
              />
              <img
                src={GAME_ASSETS.appIcon}
                alt="Zyntra Puzzles game logo"
                referrerPolicy="no-referrer"
                className="w-9 h-9 rounded-xl border-2 border-cyan-300/80 object-cover shadow-[0_0_12px_rgba(56,189,248,0.3)]"
              />
            </div>
            <div className="min-w-0 leading-tight">
              <h1 className="font-display text-lg font-extrabold tracking-wide text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-amber-300 to-cyan-200 truncate">
                ZYNTRA PUZZLES
              </h1>
              <p className="text-[9px] font-bold tracking-[0.14em] text-cyan-200/80 uppercase truncate">
                Play · Solve · Unlock · Explore
              </p>
            </div>
          </div>
          {lastPlayedMeta && (
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onStartGame(lastPlayedMeta.id);
              }}
              className="px-2.5 h-8 rounded-lg bg-white/10 hover:bg-white/18 border border-white/15 text-[10px] font-bold text-amber-200 whitespace-nowrap shrink-0 cursor-pointer"
            >
              Resume {lastPlayedMeta.name.split(' ')[0]}
            </button>
          )}
        </div>

        {/* Big Featured Arrow Puzzle Game Card */}
        <section
          aria-label="Featured Arrow Puzzle Game"
          data-testid="featured-arrow-puzzle-card"
          className="relative rounded-3xl p-3.5 border-2 border-cyan-300/60 overflow-hidden"
          style={{
            background:
              'linear-gradient(135deg, rgba(14,116,144,0.88) 0%, rgba(55,48,163,0.9) 55%, rgba(15,23,42,0.96) 100%)',
            boxShadow: '0 14px 30px rgba(34,211,238,0.28), inset 0 1px 0 rgba(255,255,255,0.28)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="w-16 h-16 rounded-2xl bg-[#07152e]/85 border-2 border-cyan-300/70 flex items-center justify-center shrink-0 shadow-[0_8px_18px_rgba(0,0,0,0.45)]">
              <GameThumbArt gameId="arrow-puzzle" accent="#22d3ee" className="w-12 h-12" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <span className="px-1.5 py-0.5 rounded bg-amber-400 text-[9px] font-black uppercase tracking-wider text-slate-950">
                  NEW
                </span>
                <span className="text-[10px] font-extrabold text-cyan-100 uppercase tracking-wider">
                  3 Lives · Easy → Expert
                </span>
              </div>
              <h2 className="font-display text-xl font-extrabold text-white leading-tight mt-0.5">
                Arrow Puzzle
              </h2>
              <p className="text-[11px] text-cyan-50/90 leading-snug">
                Tap clear arrows to escape. Remove blockers first or lose a life!
              </p>
            </div>
          </div>
          <button
            type="button"
            data-testid="play-arrow-puzzle-home-btn"
            onClick={() => {
              sfx.click();
              onStartGame('arrow-puzzle');
            }}
            className="zyntra-shimmer mt-2.5 w-full h-11 rounded-2xl zyntra-btn-gold border border-yellow-100/80 font-display font-extrabold text-sm tracking-wide text-[#241300] flex items-center justify-center gap-2 cursor-pointer"
          >
            <Play className="w-4 h-4 fill-current" />
            <span>PLAY ARROW PUZZLE</span>
          </button>
        </section>

        {/* Dynamic Play Showcase Card (Updates automatically for ANY selected game!) */}
        <section
          aria-label="Selected Game Play Panel"
          data-testid="dynamic-play-card"
          className="relative rounded-3xl p-4 border border-white/20 flex flex-col gap-3 overflow-hidden"
          style={{
            background: selectedGame.bgGradient,
            boxShadow: `0 16px 36px ${selectedDetails.glowRgba}, 0 6px 20px rgba(0,0,0,0.55)`,
          }}
        >
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -top-12 -right-10 w-44 h-44 rounded-full blur-3xl opacity-45"
            style={{ backgroundColor: selectedGame.accent }}
          />

          <div className="relative z-10 flex items-center gap-3.5">
            <div className="w-22 h-22 rounded-2xl bg-black/35 border border-white/20 shadow-[0_10px_24px_rgba(0,0,0,0.45)] flex items-center justify-center shrink-0">
              <GameThumbArt
                gameId={selectedGame.id}
                accent={selectedGame.accent}
                className="w-16 h-16"
              />
            </div>

            <div className="flex-1 min-w-0">
              <div className="flex items-start justify-between gap-2">
                <h2
                  data-testid="selected-game-title"
                  className="font-display text-2xl font-extrabold text-white leading-tight truncate"
                >
                  {selectedGame.name}
                </h2>
                <button
                  type="button"
                  onClick={() => toggleFavoriteGame(selectedGame.id)}
                  aria-label={isSelectedFav ? 'Remove from favorites' : 'Add to favorites'}
                  className="w-8 h-8 rounded-full bg-black/35 border border-white/15 flex items-center justify-center shrink-0 cursor-pointer"
                >
                  <Heart
                    className={`w-4 h-4 ${
                      isSelectedFav ? 'fill-rose-400 text-rose-400' : 'text-white/75'
                    }`}
                  />
                </button>
              </div>

              <p
                data-testid="selected-game-desc"
                className="text-xs text-slate-100/85 leading-snug mt-0.5"
              >
                {selectedDetails.description}
              </p>

              <p className="text-[11px] font-semibold text-amber-200 tabular-nums mt-1.5">
                Level {selectedLevel} · {selectedGame.defaultDifficulty} · Best{' '}
                {selectedBest.toLocaleString()}
              </p>
            </div>
          </div>

          {/* Dynamic Primary Play Button */}
          <button
            type="button"
            data-start="true"
            onClick={() => {
              sfx.click();
              onStartGame(selectedGame.id);
            }}
            className="zyntra-shimmer animate-zyntra-cta w-full h-14 rounded-2xl zyntra-btn-emerald border-2 border-lime-200/85 flex items-center justify-center gap-2 font-display font-extrabold text-lg tracking-wide text-[#022c22] cursor-pointer"
          >
            <Play className="w-6 h-6 fill-current" />
            <span>PLAY {selectedGame.name.toUpperCase()}</span>
          </button>

          {/* Instant Game Switcher for Core Games */}
          <div className="grid grid-cols-4 gap-1.5">
            {QUICK_PLAY_IDS.map((id) => {
              const g = GAME_BY_ID[id];
              const active = selectedGame.id === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    sfx.click();
                    selectGame(id);
                  }}
                  className={`py-2 px-1 rounded-xl flex flex-col items-center gap-1 transition cursor-pointer border ${
                    active
                      ? 'bg-white/20 border-amber-300 text-white shadow'
                      : 'bg-black/30 border-white/10 text-slate-300 hover:bg-white/10'
                  }`}
                >
                  <GameThumbArt gameId={id} accent={g.accent} className="w-8 h-8" />
                  <span className="text-[10px] font-bold leading-none truncate w-full text-center">
                    {id === 'water-sort' ? 'Water' : id === 'block' ? 'Block' : g.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Quick Access Grid (No Leaderboard!) */}
        <section className="grid grid-cols-5 gap-1.5">
          {quickActions.map((act) => {
            const Icon = act.icon;
            return (
              <button
                key={act.id}
                type="button"
                onClick={() => {
                  sfx.click();
                  onNavigate(act.id);
                }}
                className="relative rounded-2xl bg-[#141436]/90 border border-white/12 py-2.5 flex flex-col items-center gap-1 hover:bg-[#1e1e4a] active:scale-95 transition cursor-pointer"
              >
                <Icon className={`w-5 h-5 ${act.accent}`} />
                <span className="text-[10px] font-bold text-slate-100 leading-none">
                  {act.label}
                </span>
                {act.badge && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full bg-rose-500 border border-white text-[9px] font-extrabold text-white flex items-center justify-center">
                    {act.badge}
                  </span>
                )}
              </button>
            );
          })}
        </section>

        {/* Recently Played & Favorites Shelf */}
        <section className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between px-0.5">
            <h3 className="text-xs font-extrabold text-white tracking-wide">
              Recently Played
            </h3>
            <button
              type="button"
              onClick={() => {
                sfx.click();
                onNavigate('market');
              }}
              className="text-[11px] font-bold text-cyan-300 flex items-center gap-0.5 cursor-pointer"
            >
              <span>All 21 Games</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {recentIds.map((id) => {
              const g = GAME_BY_ID[id];
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => {
                    sfx.click();
                    selectGame(id);
                  }}
                  className={`rounded-xl p-2 border flex flex-col items-center gap-1 transition cursor-pointer ${
                    selectedGame.id === id
                      ? 'border-amber-300/75 bg-white/15'
                      : 'border-white/12 bg-[#141332]/85 hover:bg-white/10'
                  }`}
                >
                  <GameThumbArt gameId={id} accent={g.accent} className="w-9 h-9" />
                  <span className="text-[9px] font-bold text-slate-100 truncate w-full text-center">
                    {g.name}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Active Season Event & Daily Streak Strip */}
        <section className="grid grid-cols-[1fr_auto] gap-2">
          <button
            type="button"
            onClick={() => {
              sfx.click();
              onNavigate('daily-challenge');
            }}
            className="relative overflow-hidden rounded-2xl p-3 bg-gradient-to-r from-[#28165b] via-[#1c235c] to-[#0f3654] border border-cyan-300/30 flex items-center justify-between gap-2 text-left cursor-pointer hover:brightness-110 transition"
          >
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-amber-300 shrink-0" />
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-300 truncate">
                  Neon Splash Season
                </span>
              </div>
              <p className="text-[11px] font-bold text-white mt-0.5 truncate">
                {dailyChallenges.filter((c) => c.completed).length}/{dailyChallenges.length} Quests · Win Bonus Gems
              </p>
              <div className="w-full h-1.5 rounded-full bg-black/45 mt-1.5 overflow-hidden">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-cyan-400 via-emerald-300 to-amber-300 transition-transform origin-left"
                  style={{
                    transform: `scaleX(${Math.max(
                      0.08,
                      dailyChallenges.filter((c) => c.completed).length /
                        Math.max(1, dailyChallenges.length)
                    )})`,
                  }}
                />
              </div>
            </div>
            <ChevronRight className="w-4 h-4 text-cyan-200 shrink-0" />
          </button>

          <button
            type="button"
            onClick={() => {
              sfx.click();
              onNavigate('daily-rewards');
            }}
            className="rounded-2xl px-3 py-2.5 bg-gradient-to-b from-orange-500/30 to-rose-600/25 border border-amber-300/40 flex flex-col items-center justify-center min-w-[82px] cursor-pointer hover:brightness-110 transition"
          >
            <Flame className="w-5 h-5 text-amber-300 fill-amber-400/50" />
            <span className="text-xs font-black text-white tabular-nums leading-tight mt-0.5">
              Day {Math.max(1, state.dailyStreakDay || 1)}
            </span>
            <span className="text-[9px] font-bold text-amber-200 leading-none">
              {streakMult > 1 ? `${streakMult}x Coins` : 'Streak'}
            </span>
          </button>
        </section>

        {/* Lucky Mystery Treasure Box Card */}
        <section
          aria-label="Lucky Mystery Treasure Chest"
          data-testid="lucky-chest-card"
          className="rounded-2xl bg-gradient-to-r from-[#261447] via-[#1c133b] to-[#132145] border border-amber-300/35 p-2.5 flex items-center gap-2.5"
        >
          <img
            src={GAME_ASSETS.treasureChest}
            alt="Lucky Mystery Chest"
            referrerPolicy="no-referrer"
            className={`w-12 h-12 rounded-xl object-cover border border-amber-300/50 shrink-0 ${
              chestStatus.ready ? 'animate-zyntra-wiggle' : ''
            }`}
          />
          <div className="min-w-0 flex-1">
            <div className="flex items-center gap-1.5">
              <p className="text-xs font-extrabold text-amber-200 truncate">Lucky Mystery Box</p>
              {chestStatus.ready && (
                <span className="px-1.5 py-0.5 rounded-full bg-emerald-400/25 border border-emerald-300/60 text-[8px] font-black text-emerald-200 uppercase">
                  Ready
                </span>
              )}
            </div>
            <p className="text-[10px] text-slate-200/80 flex items-center gap-1 mt-0.5 tabular-nums">
              {chestStatus.ready ? (
                <span>Coins, Gems &amp; Boosters inside!</span>
              ) : (
                <>
                  <Clock className="w-3 h-3 text-cyan-300 shrink-0" />
                  <span>Free in {formatDurationCompact(chestStatus.remainingMs)}</span>
                </>
              )}
            </p>
          </div>
          <button
            type="button"
            data-testid="open-lucky-chest-btn"
            onClick={() =>
              openMysteryChest(chestStatus.ready ? 'free' : 'ad', (reward) =>
                setRevealedChest(reward)
              )
            }
            className={`shrink-0 px-3 h-9 rounded-xl font-display text-[11px] font-extrabold cursor-pointer ${
              chestStatus.ready
                ? 'zyntra-shimmer zyntra-btn-gold'
                : 'zyntra-btn-primary text-white'
            }`}
          >
            {chestStatus.ready ? 'Open Free' : 'Open · AD'}
          </button>
        </section>

        {/* Favorites Shelf (shows when player has saved favorites) */}
        {favorites.length > 0 && (
          <section className="flex flex-col gap-1.5">
            <div className="flex items-center justify-between px-0.5">
              <h3 className="text-xs font-extrabold text-white tracking-wide flex items-center gap-1">
                <Heart className="w-3.5 h-3.5 fill-rose-400 text-rose-400" />
                <span>Your Favorites</span>
              </h3>
              <span className="text-[10px] font-semibold text-rose-200/80 tabular-nums">
                {favorites.length} pinned
              </span>
            </div>
            <div className="grid grid-cols-4 gap-2">
              {favorites.slice(0, 4).map((id) => {
                const g = GAME_BY_ID[id];
                if (!g) return null;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => {
                      sfx.click();
                      selectGame(id);
                    }}
                    className={`rounded-xl p-2 border flex flex-col items-center gap-1 transition cursor-pointer ${
                      selectedGame.id === id
                        ? 'border-rose-300 bg-rose-500/15'
                        : 'border-white/12 bg-[#141332]/85 hover:bg-white/10'
                    }`}
                  >
                    <GameThumbArt gameId={id} accent={g.accent} className="w-9 h-9" />
                    <span className="text-[9px] font-bold text-slate-100 truncate w-full text-center">
                      {g.name}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        )}

        {!state.youtubeBonusClaimed && (
          <button
            type="button"
            data-testid="home-youtube-promo-btn"
            onClick={() => {
              sfx.click();
              onNavigate('diamond-center');
            }}
            className="w-full rounded-2xl bg-gradient-to-r from-[#881337] via-[#6d1035] to-[#312e81] border border-rose-400/55 px-3 py-2.5 flex items-center gap-2.5 text-left cursor-pointer hover:brightness-110 transition"
          >
            <div className="w-9 h-9 rounded-xl bg-red-600 border border-white/60 flex items-center justify-center shrink-0">
              <Play className="w-4 h-4 text-white fill-white" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-extrabold text-white truncate">
                Subscribe @Zyntra_Gaming94
              </p>
              <p className="text-[10px] font-bold text-amber-200 truncate">
                Subscribe on YouTube &amp; win +100 Diamonds!
              </p>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-amber-300 text-[#231400] text-[10px] font-black shrink-0">
              +100 💎
            </span>
          </button>
        )}

        {/* Dual Rewarded Ad Cards (Coins & Diamonds) */}
        <div className="grid grid-cols-2 gap-2">
          <div
            aria-label="Sponsored advertisement coins"
            className="rounded-2xl bg-[#0e1535]/95 border border-amber-300/30 p-2.5 flex flex-col justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-amber-400 to-orange-600 flex items-center justify-center shrink-0">
                <Gift className="w-4 h-4 text-[#231400]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-white truncate">Free Coins</p>
                <p className="text-[9px] text-amber-200/80 truncate">Watch AD</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                requestRewardedAd({
                  placement: 'Home Free Rewards',
                  rewardLabel: `+${AD_SETTINGS.coinsPerRewardedAd} Coins`,
                  coinsAwarded: AD_SETTINGS.coinsPerRewardedAd,
                  onVerified: () => {},
                })
              }
              className="w-full h-8 rounded-xl zyntra-btn-gold text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
            >
              <CoinIcon className="w-3.5 h-3.5" />
              <span>+{AD_SETTINGS.coinsPerRewardedAd}</span>
            </button>
          </div>

          <div
            aria-label="Sponsored advertisement gems"
            className="rounded-2xl bg-[#0d1938]/95 border border-cyan-300/30 p-2.5 flex flex-col justify-between gap-2"
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-cyan-400 to-blue-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4 text-[#031c29]" />
              </div>
              <div className="min-w-0">
                <p className="text-[11px] font-extrabold text-white truncate">Free Gems</p>
                <p className="text-[9px] text-cyan-200/80 truncate">Watch AD</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() =>
                requestRewardedAd({
                  placement: 'Home Free Gems',
                  rewardLabel: '+3 Diamonds',
                  diamondsAwarded: 3,
                  onVerified: () => {},
                })
              }
              className="w-full h-8 rounded-xl zyntra-btn-cyan text-[11px] font-extrabold flex items-center justify-center gap-1 cursor-pointer"
            >
              <DiamondIcon className="w-3.5 h-3.5" />
              <span>+3 Gems</span>
            </button>
          </div>
        </div>
      </main>

      {/* Clean Bottom Navigation (No Leaderboard!) */}
      <nav
        aria-label="Primary navigation"
        className="relative z-20 shrink-0 px-2 py-2 bg-[#09071a]/95 border-t border-white/12 grid grid-cols-5 gap-1"
      >
        {[
          { label: 'Play', screen: 'home' as ScreenId, icon: Play, active: true },
          { label: 'Market', screen: 'market' as ScreenId, icon: Gamepad2, active: false },
          { label: 'Shop', screen: 'coin-center' as ScreenId, icon: ShoppingBag, active: false },
          { label: 'Stats', screen: 'stats' as ScreenId, icon: BarChart3, active: false },
          { label: 'Profile', screen: 'profile' as ScreenId, icon: User, active: false },
        ].map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.label}
              type="button"
              onClick={() => {
                sfx.click();
                if (item.screen !== 'home') onNavigate(item.screen);
              }}
              className={`py-1.5 rounded-xl flex flex-col items-center gap-0.5 transition cursor-pointer ${
                item.active ? 'text-amber-300 bg-white/8' : 'text-slate-300 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span className="text-[10px] font-bold leading-none">{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Lucky Mystery Chest Reveal Modal */}
      {revealedChest && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Lucky Chest Reward"
          className="fixed inset-0 z-50 flex items-center justify-center p-5 bg-black/75 backdrop-blur-sm"
        >
          <div className="w-full max-w-[300px] rounded-3xl zyntra-surface p-5 border border-amber-300/55 flex flex-col items-center text-center gap-3 animate-zyntra-pop">
            <img
              src={GAME_ASSETS.treasureChest}
              alt="Opened Treasure Chest"
              referrerPolicy="no-referrer"
              className="w-20 h-20 rounded-2xl object-cover border-2 border-amber-300 shadow-[0_0_24px_rgba(251,191,36,0.45)]"
            />
            <div>
              <p className="text-[10px] font-black uppercase tracking-widest text-amber-300">
                Treasure Unlocked
              </p>
              <h2 className="font-display text-xl font-extrabold text-white mt-0.5">
                {revealedChest.label}
              </h2>
            </div>
            <button
              type="button"
              onClick={() => setRevealedChest(null)}
              className="w-full h-11 rounded-2xl zyntra-btn-gold font-display font-extrabold text-sm cursor-pointer"
            >
              Collect Reward
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
