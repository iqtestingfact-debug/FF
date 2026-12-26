import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  ACHIEVEMENTS,
  ALL_THEMES,
  DAILY_CHALLENGE_DEFS,
  DAILY_REWARDS,
  DIAMOND_MISSIONS,
  GAMES,
  getThemeById,
  getThemesForGame,
} from './constants';
import {
  AD_SETTINGS,
  showNativeInterstitial,
  showNativeRewarded,
} from './adConfig';
import {
  computeTotalStarsAcrossProgress,
  getPlayerTitle,
} from './logic/endlessLevels';
import {
  AD_CONFIG,
  canClaimDailyReward,
  checkLevelUp,
  getLevelInfo,
  getMysteryChestStatus,
  getNextStreakDay,
  getStreakMultiplier,
  getTodayKey,
  MysteryChestReward,
  rollMysteryChestReward,
  spendBalance,
} from './logic/economy';
import {
  pushRecentGame,
  toggleFavoriteGameId,
} from './gameSelection';
import { setAudioPreferences, sfx, startAmbientMusic } from './sound';
import {
  AdRequest,
  BlockSavedState,
  DailyChallengeItem,
  GameId,
  PersistedState,
  PlayerSettings,
  PowerUpItem,
  StageRecord,
  ThemeItem,
} from './types';

const STORAGE_KEY = 'zyntra_puzzles_save_v1';

export interface ToastNotice {
  id: string;
  title: string;
  subtitle?: string;
  tone: 'info' | 'coin' | 'diamond' | 'level' | 'error';
}

function buildDefaultState(): PersistedState {
  const bestScores = {} as Record<GameId, number>;
  const stageProgress = {} as Record<GameId, Record<number, StageRecord>>;
  const unlockedThemes = {} as Record<GameId, string[]>;
  const selectedThemes = {} as Record<GameId, string>;

  for (const game of GAMES) {
    bestScores[game.id] = 0;
    stageProgress[game.id] = {};
    const themes = getThemesForGame(game.id);
    const defaultTheme = themes[0];
    unlockedThemes[game.id] = defaultTheme ? [defaultTheme.id] : [];
    selectedThemes[game.id] = defaultTheme ? defaultTheme.id : '';
  }

  return {
    xp: 0,
    coins: 550,
    diamonds: 18,
    totalGamesPlayed: 0,
    totalWins: 0,
    totalLinesCleared: 0,
    bestScores,
    stageProgress,
    currentBlockStage: 1,
    savedBlockState: null,
    unlockedThemes,
    selectedThemes,
    inventory: {
      hint: 2,
      undo: 2,
      extraMoves: 1,
      bombClear: 1,
      shuffle: 1,
    },
    adsWatchedTotal: 0,
    adsTodayCount: 0,
    lastAdDayKey: getTodayKey(),
    coinHistory: [
      {
        id: 'init-c',
        type: 'earn',
        amount: 550,
        source: 'Welcome Vault Bonus',
        timestamp: Date.now(),
      },
    ],
    diamondHistory: [
      {
        id: 'init-d',
        type: 'earn',
        amount: 18,
        source: 'Starter Gem Grant',
        timestamp: Date.now(),
      },
    ],
    adHistory: [],
    dailyStreakDay: 0,
    lastDailyClaimKey: '',
    dailyClaimedCount: 0,
    dailyHistory: [],
    dailyChallengeDayKey: getTodayKey(),
    dailyChallengeProgress: {},
    claimedAchievements: [],
    claimedDiamondMissions: [],
    claimedAdMilestones: [],
    playedGamesSet: [],
    gameHistory: [],
    lastMysteryChestAt: 0,
    mysteryChestsOpened: 0,
    selectedGameId: 'water-sort',
    lastPlayedGameId: undefined,
    recentlyPlayed: ['water-sort', 'block', 'sudoku', '2048'],
    favoriteGames: ['water-sort', 'block'],
    youtubeBonusClaimed: false,
    settings: {
      soundEnabled: true,
      musicEnabled: true,
      masterVolume: 0.9,
      musicVolume: 0.55,
      sfxVolume: 0.85,
      hapticsEnabled: true,
      reducedMotion: false,
      consentGranted: true,
      playerName: 'Vault Tactician',
      avatarFrame: 'royal',
      language: 'English',
      graphicsQuality: 'High',
      notificationsEnabled: true,
    },
  };
}

function loadState(): PersistedState {
  const fallback = buildDefaultState();
  if (typeof window === 'undefined') return fallback;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    const today = getTodayKey();
    const merged: PersistedState = {
      ...fallback,
      ...parsed,
      bestScores: { ...fallback.bestScores, ...(parsed.bestScores ?? {}) },
      stageProgress: { ...fallback.stageProgress, ...(parsed.stageProgress ?? {}) },
      unlockedThemes: { ...fallback.unlockedThemes, ...(parsed.unlockedThemes ?? {}) },
      selectedThemes: { ...fallback.selectedThemes, ...(parsed.selectedThemes ?? {}) },
      inventory: { ...fallback.inventory, ...(parsed.inventory ?? {}) },
      settings: { ...fallback.settings, ...(parsed.settings ?? {}) },
      adsTodayCount: parsed.lastAdDayKey === today ? parsed.adsTodayCount ?? 0 : 0,
      lastAdDayKey: today,
      dailyChallengeDayKey: today,
      dailyChallengeProgress:
        parsed.dailyChallengeDayKey === today ? parsed.dailyChallengeProgress ?? {} : {},
    };
    return merged;
  } catch {
    return fallback;
  }
}

interface GameStoreValue {
  state: PersistedState;
  levelInfo: ReturnType<typeof getLevelInfo>;
  totalStars: number;
  playerTitle: string;
  toasts: ToastNotice[];
  activeAd: AdRequest | null;
  interstitialAd: { open: boolean; gamesPlayedCount: number } | null;
  dismissInterstitial: () => void;
  consumePendingInterstitial: () => void;
  recordSpinUsed: () => void;
  openMysteryChest: (mode: 'free' | 'ad', onReveal?: (reward: MysteryChestReward) => void) => void;
  grantFreeBooster: (id: PowerUpItem['id'], qty?: number) => void;
  levelUpModal: { newLevel: number; bonusCoins: number; bonusDiamonds: number } | null;
  dismissLevelUp: () => void;
  pushToast: (title: string, subtitle?: string, tone?: ToastNotice['tone']) => void;
  requestRewardedAd: (req: AdRequest) => void;
  completeActiveAd: () => void;
  cancelActiveAd: () => void;
  addCoins: (amount: number, source: string) => void;
  spendCoins: (amount: number, source: string) => boolean;
  addDiamonds: (amount: number, source: string) => void;
  spendDiamonds: (amount: number, source: string) => boolean;
  addXp: (amount: number, source?: string) => void;
  saveBlockState: (snapshot: BlockSavedState | null) => void;
  recordGameFinish: (payload: {
    gameId: GameId;
    stage: number;
    score: number;
    stars: number;
    outcome: 'victory' | 'gameover';
    coinsEarned: number;
    xpEarned: number;
    durationSec: number;
    linesCleared?: number;
  }) => void;
  setCurrentBlockStage: (stage: number) => void;
  unlockAndSelectTheme: (theme: ThemeItem, mode: 'coins' | 'diamonds' | 'ad') => void;
  selectTheme: (gameId: GameId, themeId: string) => void;
  getSelectedTheme: (gameId: GameId) => ThemeItem;
  buyPowerUp: (id: PowerUpItem['id'], mode: 'coins' | 'diamonds' | 'ad') => void;
  consumePowerUp: (id: PowerUpItem['id']) => boolean;
  claimDailyReward: () => boolean;
  canClaimDaily: boolean;
  dailyChallenges: DailyChallengeItem[];
  claimDailyChallenge: (id: string) => void;
  claimAchievement: (id: string) => void;
  claimDiamondMission: (id: string) => void;
  claimAdMilestone: (milestone: 5 | 10) => void;
  claimYouTubeBonus: () => boolean;
  getMetricValue: (metric: string) => number;
  selectGame: (gameId: GameId) => void;
  toggleFavoriteGame: (gameId: GameId) => void;
  recordGameOpened: (gameId: GameId) => void;
  updateSettings: (patch: Partial<PlayerSettings>) => void;
  resetAllProgress: () => void;
}

const GameStoreContext = createContext<GameStoreValue | null>(null);

export const GameStoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(() => loadState());
  const [toasts, setToasts] = useState<ToastNotice[]>([]);
  const [activeAd, setActiveAd] = useState<AdRequest | null>(null);
  const [interstitialAd, setInterstitialAd] = useState<{ open: boolean; gamesPlayedCount: number } | null>(null);
  const gamesSinceAdRef = React.useRef(0);
  const nextAdThresholdRef = React.useRef<number>(AD_SETTINGS.interstitialMinGames);
  const pendingInterstitialRef = React.useRef<number | null>(null);
  const [levelUpModal, setLevelUpModal] = useState<{
    newLevel: number;
    bonusCoins: number;
    bonusDiamonds: number;
  } | null>(null);

  useEffect(() => {
    setAudioPreferences(
      state.settings.soundEnabled,
      state.settings.hapticsEnabled,
      state.settings.musicEnabled ?? true,
      state.settings.sfxVolume ?? 0.85,
      state.settings.musicVolume ?? 0.55,
      state.settings.masterVolume ?? 0.9
    );
    if (state.settings.musicEnabled ?? true) {
      startAmbientMusic();
    }
  }, [
    state.settings.soundEnabled,
    state.settings.hapticsEnabled,
    state.settings.musicEnabled,
    state.settings.sfxVolume,
    state.settings.musicVolume,
    state.settings.masterVolume,
  ]);

  // Automatically unlock Web Audio & launch background music on very first user gesture
  useEffect(() => {
    if (!(state.settings.musicEnabled ?? true)) return;
    const unlock = () => {
      startAmbientMusic();
    };
    window.addEventListener('pointerdown', unlock, { passive: true });
    window.addEventListener('keydown', unlock, { passive: true });
    return () => {
      window.removeEventListener('pointerdown', unlock);
      window.removeEventListener('keydown', unlock);
    };
  }, [state.settings.musicEnabled]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota ignored
    }
  }, [state]);

  const pushToast = (title: string, subtitle?: string, tone: ToastNotice['tone'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, subtitle, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  const levelInfo = useMemo(() => getLevelInfo(state.xp), [state.xp]);
  const totalStars = useMemo(
    () => computeTotalStarsAcrossProgress(state.stageProgress),
    [state.stageProgress]
  );
  const playerTitle = useMemo(
    () => getPlayerTitle(totalStars, levelInfo.level),
    [totalStars, levelInfo.level]
  );

  const getMetricValueFromState = (s: PersistedState, metric: string): number => {
    switch (metric) {
      case 'totalGamesPlayed':
        return s.totalGamesPlayed;
      case 'totalLinesCleared':
        return s.totalLinesCleared;
      case 'stagesCompleted':
        return Object.values(s.stageProgress).reduce(
          (acc, records) => acc + Object.values(records).filter((r) => r.completed).length,
          0
        );
      case 'adsWatched':
        return s.adsWatchedTotal;
      case 'themesUnlocked': {
        let total = 0;
        for (const list of Object.values(s.unlockedThemes)) {
          total += Math.max(0, list.length - 1);
        }
        return total;
      }
      case 'bestBlockScore':
        return s.bestScores.block ?? 0;
      case 'dailyClaimedCount':
        return s.dailyClaimedCount;
      case 'accountLevel':
        return getLevelInfo(s.xp).level;
      case 'distinctGamesPlayed':
        return s.playedGamesSet.length;
      default:
        return 0;
    }
  };

  const getMetricValue = (metric: string) => getMetricValueFromState(state, metric);

  const addCoins = (amount: number, source: string) => {
    if (amount <= 0) return;
    setState((prev) => ({
      ...prev,
      coins: prev.coins + amount,
      coinHistory: [
        { id: `c-${Date.now()}-${Math.random()}`, type: 'earn' as const, amount, source, timestamp: Date.now() },
        ...prev.coinHistory,
      ].slice(0, 40),
    }));
  };

  const spendCoins = (amount: number, source: string): boolean => {
    if (state.coins < amount) {
      sfx.invalid();
      pushToast('Not enough Coins', `Need ${amount} Coins`, 'error');
      return false;
    }
    setState((prev) => {
      const check = spendBalance(prev.coins, amount);
      if (!check.ok) return prev;
      return {
        ...prev,
        coins: check.nextBalance,
        coinHistory: [
          { id: `c-${Date.now()}-${Math.random()}`, type: 'spend' as const, amount, source, timestamp: Date.now() },
          ...prev.coinHistory,
        ].slice(0, 40),
      };
    });
    return true;
  };

  const addDiamonds = (amount: number, source: string) => {
    if (amount <= 0) return;
    setState((prev) => ({
      ...prev,
      diamonds: prev.diamonds + amount,
      diamondHistory: [
        { id: `d-${Date.now()}-${Math.random()}`, type: 'earn' as const, amount, source, timestamp: Date.now() },
        ...prev.diamondHistory,
      ].slice(0, 40),
    }));
  };

  const spendDiamonds = (amount: number, source: string): boolean => {
    if (state.diamonds < amount) {
      sfx.invalid();
      pushToast('Not enough Diamonds', `Need ${amount} Diamonds`, 'error');
      return false;
    }
    setState((prev) => {
      const check = spendBalance(prev.diamonds, amount);
      if (!check.ok) return prev;
      return {
        ...prev,
        diamonds: check.nextBalance,
        diamondHistory: [
          { id: `d-${Date.now()}-${Math.random()}`, type: 'spend' as const, amount, source, timestamp: Date.now() },
          ...prev.diamondHistory,
        ].slice(0, 40),
      };
    });
    return true;
  };

  const addXp = (amount: number) => {
    if (amount <= 0) return;
    setState((prev) => {
      const check = checkLevelUp(prev.xp, amount);
      if (check.leveledUp) {
        window.setTimeout(() => {
          sfx.levelUp();
          setLevelUpModal({
            newLevel: check.newLevel,
            bonusCoins: check.bonusCoins,
            bonusDiamonds: check.bonusDiamonds,
          });
        }, 120);
        return {
          ...prev,
          xp: prev.xp + amount,
          coins: prev.coins + check.bonusCoins,
          diamonds: prev.diamonds + check.bonusDiamonds,
          coinHistory: [
            {
              id: `lvl-c-${Date.now()}`,
              type: 'earn' as const,
              amount: check.bonusCoins,
              source: `Level ${check.newLevel} Bonus`,
              timestamp: Date.now(),
            },
            ...prev.coinHistory,
          ].slice(0, 40),
          diamondHistory: [
            {
              id: `lvl-d-${Date.now()}`,
              type: 'earn' as const,
              amount: check.bonusDiamonds,
              source: `Level ${check.newLevel} Bonus`,
              timestamp: Date.now(),
            },
            ...prev.diamondHistory,
          ].slice(0, 40),
        };
      }
      return { ...prev, xp: prev.xp + amount };
    });
  };

  const applyVerifiedAdReward = (ad: AdRequest) => {
    const today = getTodayKey();
    setState((prev) => {
      const nextTotal = prev.adsWatchedTotal + 1;
      const coinsAward = ad.coinsAwarded ?? 0;
      const diamondsAward = ad.diamondsAwarded ?? 0;
      return {
        ...prev,
        adsWatchedTotal: nextTotal,
        adsTodayCount: prev.lastAdDayKey === today ? prev.adsTodayCount + 1 : 1,
        lastAdDayKey: today,
        coins: prev.coins + coinsAward,
        diamonds: prev.diamonds + diamondsAward,
        coinHistory:
          coinsAward > 0
            ? [
                {
                  id: `ad-c-${Date.now()}`,
                  type: 'earn' as const,
                  amount: coinsAward,
                  source: `Ad: ${ad.placement}`,
                  timestamp: Date.now(),
                },
                ...prev.coinHistory,
              ].slice(0, 40)
            : prev.coinHistory,
        diamondHistory:
          diamondsAward > 0
            ? [
                {
                  id: `ad-d-${Date.now()}`,
                  type: 'earn' as const,
                  amount: diamondsAward,
                  source: `Ad: ${ad.placement}`,
                  timestamp: Date.now(),
                },
                ...prev.diamondHistory,
              ].slice(0, 40)
            : prev.diamondHistory,
        adHistory: [
          {
            id: `adh-${Date.now()}`,
            placement: ad.placement,
            rewardLabel: ad.rewardLabel,
            coinsAwarded: coinsAward,
            diamondsAwarded: diamondsAward,
            timestamp: Date.now(),
          },
          ...prev.adHistory,
        ].slice(0, 30),
      };
    });
    sfx.reward();
    ad.onVerified();
    pushToast('Reward Verified', ad.rewardLabel, ad.diamondsAwarded ? 'diamond' : 'coin');
  };

  const requestRewardedAd = (req: AdRequest) => {
    if (state.adsTodayCount >= AD_CONFIG.dailyAdCap) {
      pushToast('Daily ad cap reached', 'Try again tomorrow or use currency.', 'info');
      return;
    }
    // Use native Android ad bridge if hosted inside a native shell
    const handledNatively = showNativeRewarded(req.placement, (rewarded) => {
      if (rewarded) {
        applyVerifiedAdReward(req);
      } else {
        pushToast('Ad Cancelled', 'No reward credited before completion.', 'info');
      }
    });
    if (!handledNatively) {
      setActiveAd(req);
    }
  };

  const completeActiveAd = () => {
    if (!activeAd) return;
    const ad = activeAd;
    setActiveAd(null);
    applyVerifiedAdReward(ad);
  };

  const cancelActiveAd = () => {
    setActiveAd(null);
    pushToast('Ad Cancelled', 'No reward credited before completion.', 'info');
  };

  const saveBlockState = (snapshot: BlockSavedState | null) => {
    setState((prev) => ({ ...prev, savedBlockState: snapshot }));
  };

  const setCurrentBlockStage = (stage: number) => {
    setState((prev) => ({ ...prev, currentBlockStage: stage }));
  };

  const recordGameFinish: GameStoreValue['recordGameFinish'] = ({
    gameId,
    stage,
    score,
    stars,
    outcome,
    coinsEarned,
    xpEarned,
    durationSec,
    linesCleared = 0,
  }) => {
    if (AD_SETTINGS.adsEnabled) {
      gamesSinceAdRef.current += 1;
      if (gamesSinceAdRef.current >= nextAdThresholdRef.current) {
        pendingInterstitialRef.current = gamesSinceAdRef.current;
        gamesSinceAdRef.current = 0;
        // Alternate between 3 and 4 games played
        nextAdThresholdRef.current =
          nextAdThresholdRef.current === AD_SETTINGS.interstitialMinGames
            ? AD_SETTINGS.interstitialMaxGames
            : AD_SETTINGS.interstitialMinGames;
      }
    }
    setState((prev) => {
      const prevGameMap = prev.stageProgress[gameId] ?? {};
      const prevRec = prevGameMap[stage];
      const nextBestScore = Math.max(prev.bestScores[gameId] ?? 0, score);
      const nextStageRec: StageRecord = {
        stage,
        completed: outcome === 'victory' || Boolean(prevRec?.completed),
        bestScore: Math.max(prevRec?.bestScore ?? 0, score),
        stars: Math.max(prevRec?.stars ?? 0, stars),
        plays: (prevRec?.plays ?? 0) + 1,
      };
      const playedSet = prev.playedGamesSet.includes(gameId)
        ? prev.playedGamesSet
        : [...prev.playedGamesSet, gameId];

      // Update daily challenges
      const nextDc = { ...prev.dailyChallengeProgress };
      if (linesCleared > 0) {
        const cur = nextDc['dc-block-lines'] ?? { progress: 0, claimed: false };
        nextDc['dc-block-lines'] = { ...cur, progress: cur.progress + linesCleared };
      }
      {
        const cur = nextDc['dc-play-any'] ?? { progress: 0, claimed: false };
        nextDc['dc-play-any'] = { ...cur, progress: cur.progress + 1 };
      }
      if ((gameId === 'block' || gameId === '2048') && score > 0) {
        const cur = nextDc['dc-match-or-2048'] ?? { progress: 0, claimed: false };
        nextDc['dc-match-or-2048'] = { ...cur, progress: Math.max(cur.progress, score) };
      }

      const streakMult = getStreakMultiplier(prev.dailyStreakDay);
      const finalCoinsEarned = Math.round(coinsEarned * streakMult);
      const levelCheck = checkLevelUp(prev.xp, xpEarned);
      if (levelCheck.leveledUp) {
        window.setTimeout(() => {
          sfx.levelUp();
          setLevelUpModal({
            newLevel: levelCheck.newLevel,
            bonusCoins: levelCheck.bonusCoins,
            bonusDiamonds: levelCheck.bonusDiamonds,
          });
        }, 280);
      }

      return {
        ...prev,
        xp: prev.xp + xpEarned,
        coins: prev.coins + finalCoinsEarned + levelCheck.bonusCoins,
        diamonds: prev.diamonds + levelCheck.bonusDiamonds,
        totalGamesPlayed: prev.totalGamesPlayed + 1,
        totalWins: prev.totalWins + (outcome === 'victory' ? 1 : 0),
        totalLinesCleared: prev.totalLinesCleared + linesCleared,
        playedGamesSet: playedSet,
        bestScores: { ...prev.bestScores, [gameId]: nextBestScore },
        stageProgress: {
          ...prev.stageProgress,
          [gameId]: { ...prevGameMap, [stage]: nextStageRec },
        },
        currentBlockStage:
          gameId === 'block' && outcome === 'victory'
            ? Math.min(24, Math.max(prev.currentBlockStage, stage + 1))
            : prev.currentBlockStage,
        dailyChallengeProgress: nextDc,
        coinHistory:
          finalCoinsEarned > 0
            ? [
                {
                  id: `gh-c-${Date.now()}`,
                  type: 'earn' as const,
                  amount: finalCoinsEarned,
                  source: `${gameId} Stage ${stage}${streakMult > 1 ? ` (${streakMult}x Streak)` : ''}`,
                  timestamp: Date.now(),
                },
                ...prev.coinHistory,
              ].slice(0, 40)
            : prev.coinHistory,
        gameHistory: [
          {
            id: `hist-${Date.now()}`,
            gameId,
            stage,
            score,
            stars,
            outcome,
            coinsEarned,
            xpEarned,
            durationSec,
            timestamp: Date.now(),
          },
          ...prev.gameHistory,
        ].slice(0, 50),
      };
    });
  };

  const unlockAndSelectTheme = (theme: ThemeItem, mode: 'coins' | 'diamonds' | 'ad') => {
    const already = (state.unlockedThemes[theme.gameId] ?? []).includes(theme.id);
    if (already) {
      selectTheme(theme.gameId, theme.id);
      return;
    }

    const finalize = () => {
      setState((prev) => {
        const list = prev.unlockedThemes[theme.gameId] ?? [];
        return {
          ...prev,
          unlockedThemes: {
            ...prev.unlockedThemes,
            [theme.gameId]: list.includes(theme.id) ? list : [...list, theme.id],
          },
          selectedThemes: { ...prev.selectedThemes, [theme.gameId]: theme.id },
        };
      });
      sfx.reward();
      pushToast(`${theme.name} Equipped`, 'Theme unlocked for this game.', 'info');
    };

    if (mode === 'coins') {
      if (!theme.coinCost) return finalize();
      if (spendCoins(theme.coinCost, `Theme: ${theme.name}`)) finalize();
    } else if (mode === 'diamonds') {
      if (!theme.diamondCost) return finalize();
      if (spendDiamonds(theme.diamondCost, `Theme: ${theme.name}`)) finalize();
    } else {
      requestRewardedAd({
        placement: `Theme Shop (${theme.name})`,
        rewardLabel: `Unlocked ${theme.name}`,
        onVerified: finalize,
      });
    }
  };

  const selectTheme = (gameId: GameId, themeId: string) => {
    setState((prev) => ({
      ...prev,
      selectedThemes: { ...prev.selectedThemes, [gameId]: themeId },
    }));
    sfx.click();
  };

  const getSelectedTheme = (gameId: GameId): ThemeItem => {
    const id = state.selectedThemes[gameId];
    if (id) return getThemeById(id);
    const list = getThemesForGame(gameId);
    return list[0] ?? ALL_THEMES[0];
  };

  const buyPowerUp = (id: PowerUpItem['id'], mode: 'coins' | 'diamonds' | 'ad') => {
    const itemCosts: Record<PowerUpItem['id'], { coins: number; diamonds?: number; label: string }> = {
      hint: { coins: 100, label: '+1 Smart Hint' },
      undo: { coins: 75, label: '+1 Undo Move' },
      extraMoves: { coins: 120, label: '+1 Extra Moves' },
      bombClear: { coins: 180, diamonds: 8, label: '+1 Line Clearer' },
      shuffle: { coins: 140, label: '+1 Fresh Tray' },
    };
    const meta = itemCosts[id];
    const grant = () => {
      setState((prev) => ({
        ...prev,
        inventory: { ...prev.inventory, [id]: (prev.inventory[id] ?? 0) + 1 },
      }));
      sfx.reward();
      pushToast('Power-Up Added', meta.label, 'info');
    };

    if (mode === 'coins') {
      if (spendCoins(meta.coins, `Power-Up: ${id}`)) grant();
    } else if (mode === 'diamonds' && meta.diamonds) {
      if (spendDiamonds(meta.diamonds, `Power-Up: ${id}`)) grant();
    } else if (mode === 'ad') {
      requestRewardedAd({
        placement: `Power-Up (${id})`,
        rewardLabel: meta.label,
        onVerified: grant,
      });
    }
  };

  const consumePowerUp = (id: PowerUpItem['id']): boolean => {
    if ((state.inventory[id] ?? 0) <= 0) return false;
    setState((prev) => ({
      ...prev,
      inventory: { ...prev.inventory, [id]: Math.max(0, (prev.inventory[id] ?? 0) - 1) },
    }));
    return true;
  };

  const canClaimDaily = canClaimDailyReward(state.lastDailyClaimKey);

  const claimDailyReward = (): boolean => {
    if (!canClaimDaily) return false;
    const nextDay = getNextStreakDay(state.dailyStreakDay);
    const slot = DAILY_REWARDS.find((r) => r.day === nextDay) ?? DAILY_REWARDS[0];
    const today = getTodayKey();
    setState((prev) => ({
      ...prev,
      dailyStreakDay: nextDay,
      lastDailyClaimKey: today,
      dailyClaimedCount: prev.dailyClaimedCount + 1,
      coins: prev.coins + slot.coins,
      diamonds: prev.diamonds + slot.diamonds,
      coinHistory: [
        {
          id: `dr-c-${Date.now()}`,
          type: 'earn' as const,
          amount: slot.coins,
          source: `Day ${slot.day} Daily Reward`,
          timestamp: Date.now(),
        },
        ...prev.coinHistory,
      ].slice(0, 40),
      diamondHistory:
        slot.diamonds > 0
          ? [
              {
                id: `dr-d-${Date.now()}`,
                type: 'earn' as const,
                amount: slot.diamonds,
                source: `Day ${slot.day} Daily Reward`,
                timestamp: Date.now(),
              },
              ...prev.diamondHistory,
            ].slice(0, 40)
          : prev.diamondHistory,
      dailyHistory: [
        { day: slot.day, label: slot.label, timestamp: Date.now() },
        ...prev.dailyHistory,
      ].slice(0, 20),
    }));
    addXp(45);
    sfx.victory();
    pushToast(`Day ${slot.day} Claimed!`, slot.label, slot.diamonds > 0 ? 'diamond' : 'coin');
    return true;
  };

  const dailyChallenges: DailyChallengeItem[] = useMemo(() => {
    return DAILY_CHALLENGE_DEFS.map((def) => {
      const rec = state.dailyChallengeProgress[def.id] ?? { progress: 0, claimed: false };
      return {
        ...def,
        progress: Math.min(def.target, rec.progress),
        completed: rec.progress >= def.target,
        claimed: rec.claimed,
      };
    });
  }, [state.dailyChallengeProgress]);

  const claimDailyChallenge = (id: string) => {
    const ch = dailyChallenges.find((c) => c.id === id);
    if (!ch || !ch.completed || ch.claimed) return;
    setState((prev) => ({
      ...prev,
      dailyChallengeProgress: {
        ...prev.dailyChallengeProgress,
        [id]: { progress: ch.target, claimed: true },
      },
      coins: prev.coins + ch.coinReward,
      diamonds: prev.diamonds + ch.diamondReward,
    }));
    addXp(ch.xpReward);
    sfx.reward();
    pushToast('Challenge Claimed', `+${ch.coinReward} Coins · +${ch.diamondReward} Gems · +${ch.xpReward} XP`, 'coin');
  };

  const claimAchievement = (id: string) => {
    const ach = ACHIEVEMENTS.find((a) => a.id === id);
    if (!ach || state.claimedAchievements.includes(id)) return;
    if (getMetricValueFromState(state, ach.metric) < ach.target) return;
    setState((prev) => ({
      ...prev,
      claimedAchievements: [...prev.claimedAchievements, id],
      coins: prev.coins + ach.coinReward,
      diamonds: prev.diamonds + ach.diamondReward,
    }));
    addXp(ach.xpReward);
    sfx.victory();
    pushToast(`Achievement: ${ach.title}`, `+${ach.coinReward} Coins · +${ach.diamondReward} Gems`, 'diamond');
  };

  const claimDiamondMission = (id: string) => {
    const m = DIAMOND_MISSIONS.find((d) => d.id === id);
    if (!m || state.claimedDiamondMissions.includes(id)) return;
    if (getMetricValueFromState(state, m.metric) < m.target) return;
    setState((prev) => ({
      ...prev,
      claimedDiamondMissions: [...prev.claimedDiamondMissions, id],
      diamonds: prev.diamonds + m.diamondReward,
      diamondHistory: [
        {
          id: `dm-${Date.now()}`,
          type: 'earn' as const,
          amount: m.diamondReward,
          source: `Mission: ${m.title}`,
          timestamp: Date.now(),
        },
        ...prev.diamondHistory,
      ].slice(0, 40),
    }));
    sfx.reward();
    pushToast('Diamond Mission Complete', `+${m.diamondReward} Diamonds`, 'diamond');
  };

  const claimAdMilestone = (milestone: 5 | 10) => {
    if (state.claimedAdMilestones.includes(milestone) || state.adsWatchedTotal < milestone) return;
    const coins = milestone === 5 ? AD_CONFIG.fiveAdBonusCoins : AD_CONFIG.tenAdMilestoneCoins;
    const diamonds = milestone === 10 ? AD_CONFIG.tenAdMilestoneDiamonds : 0;
    setState((prev) => ({
      ...prev,
      claimedAdMilestones: [...prev.claimedAdMilestones, milestone],
      coins: prev.coins + coins,
      diamonds: prev.diamonds + diamonds,
      coinHistory: [
        {
          id: `am-c-${Date.now()}`,
          type: 'earn' as const,
          amount: coins,
          source: `${milestone}-Ad Milestone Bonus`,
          timestamp: Date.now(),
        },
        ...prev.coinHistory,
      ].slice(0, 40),
      diamondHistory:
        diamonds > 0
          ? [
              {
                id: `am-d-${Date.now()}`,
                type: 'earn' as const,
                amount: diamonds,
                source: `${milestone}-Ad Milestone Bonus`,
                timestamp: Date.now(),
              },
              ...prev.diamondHistory,
            ].slice(0, 40)
          : prev.diamondHistory,
    }));
    sfx.victory();
    pushToast(
      `${milestone}-Ad Milestone Claimed`,
      diamonds > 0 ? `+${coins} Coins · +${diamonds} Gems` : `+${coins} Coins`,
      diamonds > 0 ? 'diamond' : 'coin'
    );
  };

  const selectGame = (gameId: GameId) => {
    setState((prev) => ({
      ...prev,
      selectedGameId: gameId,
    }));
  };

  const toggleFavoriteGame = (gameId: GameId) => {
    setState((prev) => {
      const nextFavs = toggleFavoriteGameId(prev.favoriteGames ?? [], gameId);
      return { ...prev, favoriteGames: nextFavs };
    });
    sfx.click();
  };

  const recordGameOpened = (gameId: GameId) => {
    setState((prev) => ({
      ...prev,
      selectedGameId: gameId,
      lastPlayedGameId: gameId,
      recentlyPlayed: pushRecentGame(prev.recentlyPlayed ?? [], gameId, 6),
    }));
  };

  const updateSettings = (patch: Partial<PlayerSettings>) => {
    setState((prev) => ({ ...prev, settings: { ...prev.settings, ...patch } }));
  };

  const resetAllProgress = () => {
    const fresh = buildDefaultState();
    setState(fresh);
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(fresh));
    } catch {
      // ignore
    }
    pushToast('Progress Reset', 'Started a fresh save file.', 'info');
  };

  return (
    <GameStoreContext.Provider
      value={{
        state,
        levelInfo,
        totalStars,
        playerTitle,
        toasts,
        activeAd,
        interstitialAd,
        dismissInterstitial: () => setInterstitialAd(null),
        consumePendingInterstitial: () => {
          if (pendingInterstitialRef.current !== null && !activeAd && AD_SETTINGS.adsEnabled) {
            const count = pendingInterstitialRef.current;
            pendingInterstitialRef.current = null;
            if (!showNativeInterstitial('natural_break')) {
              setInterstitialAd({ open: true, gamesPlayedCount: count });
            }
          }
        },
        recordSpinUsed: () => {
          const today = getTodayKey();
          setState((prev) => ({
            ...prev,
            lastSpinDayKey: today,
            spinCountTotal: (prev.spinCountTotal ?? 0) + 1,
          }));
        },
        openMysteryChest: (mode, onReveal) => {
          const grantChest = () => {
            const reward = rollMysteryChestReward(Math.random());
            const now = Date.now();
            setState((prev) => ({
              ...prev,
              lastMysteryChestAt: mode === 'free' ? now : prev.lastMysteryChestAt ?? 0,
              mysteryChestsOpened: (prev.mysteryChestsOpened ?? 0) + 1,
              coins: prev.coins + reward.coins,
              diamonds: prev.diamonds + reward.diamonds,
              inventory: reward.boosterId
                ? {
                    ...prev.inventory,
                    [reward.boosterId]:
                      (prev.inventory[reward.boosterId] ?? 0) + (reward.boosterQty ?? 1),
                  }
                : prev.inventory,
              coinHistory:
                reward.coins > 0
                  ? [
                      {
                        id: `mc-c-${now}`,
                        type: 'earn' as const,
                        amount: reward.coins,
                        source: 'Lucky Mystery Chest',
                        timestamp: now,
                      },
                      ...prev.coinHistory,
                    ].slice(0, 40)
                  : prev.coinHistory,
              diamondHistory:
                reward.diamonds > 0
                  ? [
                      {
                        id: `mc-d-${now}`,
                        type: 'earn' as const,
                        amount: reward.diamonds,
                        source: 'Lucky Mystery Chest',
                        timestamp: now,
                      },
                      ...prev.diamondHistory,
                    ].slice(0, 40)
                  : prev.diamondHistory,
            }));
            sfx.victory();
            pushToast(
              'Lucky Chest Opened!',
              reward.label,
              reward.diamonds > 0 ? 'diamond' : 'coin'
            );
            onReveal?.(reward);
          };

          if (mode === 'free') {
            const status = getMysteryChestStatus(state.lastMysteryChestAt ?? 0);
            if (!status.ready) {
              pushToast('Chest Recharging', 'Open instantly with a quick ad or wait.', 'info');
              return;
            }
            grantChest();
          } else {
            requestRewardedAd({
              placement: 'Lucky Mystery Chest',
              rewardLabel: 'Mystery Treasure Drop',
              onVerified: grantChest,
            });
          }
        },
        grantFreeBooster: (id, qty = 1) => {
          setState((prev) => ({
            ...prev,
            inventory: { ...prev.inventory, [id]: (prev.inventory[id] ?? 0) + qty },
          }));
        },
        levelUpModal,
        dismissLevelUp: () => setLevelUpModal(null),
        pushToast,
        requestRewardedAd,
        completeActiveAd,
        cancelActiveAd,
        addCoins,
        spendCoins,
        addDiamonds,
        spendDiamonds,
        addXp,
        saveBlockState,
        recordGameFinish,
        setCurrentBlockStage,
        unlockAndSelectTheme,
        selectTheme,
        getSelectedTheme,
        buyPowerUp,
        consumePowerUp,
        claimDailyReward,
        canClaimDaily,
        dailyChallenges,
        claimDailyChallenge,
        claimAchievement,
        claimDiamondMission,
        claimAdMilestone,
        claimYouTubeBonus: () => {
          if (state.youtubeBonusClaimed) {
            pushToast('Already Claimed', 'You already received +100 Diamonds!', 'info');
            return false;
          }
          const now = Date.now();
          setState((prev) => {
            if (prev.youtubeBonusClaimed) return prev;
            return {
              ...prev,
              diamonds: prev.diamonds + 100,
              youtubeBonusClaimed: true,
              diamondHistory: [
                {
                  id: `yt-${now}`,
                  type: 'earn' as const,
                  amount: 100,
                  source: 'YouTube Subscribe (@Zyntra_Gaming94)',
                  timestamp: now,
                },
                ...prev.diamondHistory,
              ].slice(0, 40),
            };
          });
          sfx.victory();
          pushToast('+100 Diamonds Earned!', 'Thanks for subscribing to @Zyntra_Gaming94!', 'diamond');
          return true;
        },
        getMetricValue,
        selectGame,
        toggleFavoriteGame,
        recordGameOpened,
        updateSettings,
        resetAllProgress,
      }}
    >
      {children}
    </GameStoreContext.Provider>
  );
};

export function useGameStore(): GameStoreValue {
  const ctx = useContext(GameStoreContext);
  if (!ctx) throw new Error('useGameStore must be used inside GameStoreProvider');
  return ctx;
}
