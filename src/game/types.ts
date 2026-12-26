export type GameId =
  | 'block'
  | 'sudoku'
  | '2048'
  | 'water-sort'
  | 'number-puzzle'
  | 'match-3'
  | 'jigsaw'
  | 'maze'
  | 'memory'
  | 'word-search'
  | 'connect-dots'
  | 'unblock'
  | 'rope'
  | 'pipe-connect'
  | 'color-sort'
  | 'mahjong'
  | 'hexa-puzzle'
  | 'pattern-master'
  | 'tile-match'
  | 'number-connect'
  | 'arrow-puzzle';

export type ScreenId =
  | 'loading'
  | 'home'
  | 'game'
  | 'market'
  | 'levels'
  | 'water-sort-levels'
  | 'theme-shop'
  | 'coin-center'
  | 'diamond-center'
  | 'daily-rewards'
  | 'daily-challenge'
  | 'power-ups'
  | 'achievements'
  | 'history'
  | 'stats'
  | 'profile'
  | 'settings'
  | 'spin-wheel'
  | 'privacy'
  | 'terms'
  | 'about'
  | 'help';

export type Difficulty = 'Easy' | 'Medium' | 'Hard' | 'Master';

export interface GameMeta {
  id: GameId;
  name: string;
  tagline: string;
  accent: string;
  surface: string;
  bgGradient: string;
  usesTimer: boolean;
  defaultDifficulty: Difficulty;
  stageCount: number;
  baseCoinReward: number;
  baseXpReward: number;
}

export interface ThemeItem {
  id: string;
  gameId: GameId;
  name: string;
  tier: 'Common' | 'Rare' | 'Premium';
  description: string;
  backgroundCss: string;
  boardBg: string;
  boardBorder: string;
  cellEmptyBg: string;
  primaryColor: string;
  secondaryColor: string;
  accentColor: string;
  palette: string[];
  buttonGradient: string;
  soundProfile: 'crystal' | 'warm' | 'retro' | 'zen' | 'punchy';
  effectLabel: string;
  coinCost?: number;
  diamondCost?: number;
  adEligible: boolean;
}

export interface BlockStage {
  stage: number;
  title: string;
  difficulty: Difficulty;
  targetScore: number;
  starThresholds: [number, number, number];
  coinReward: number;
  xpReward: number;
  prefillCoords: Array<[number, number, number]>;
}

export interface StageRecord {
  stage: number;
  completed: boolean;
  bestScore: number;
  stars: number;
  plays: number;
}

export interface CurrencyTx {
  id: string;
  type: 'earn' | 'spend';
  amount: number;
  source: string;
  timestamp: number;
}

export interface AdRewardRecord {
  id: string;
  placement: string;
  rewardLabel: string;
  coinsAwarded: number;
  diamondsAwarded: number;
  timestamp: number;
}

export interface DailyRewardSlot {
  day: number;
  coins: number;
  diamonds: number;
  label: string;
  isGrandChest?: boolean;
}

export interface DailyChallengeItem {
  id: string;
  gameId: GameId;
  title: string;
  objective: string;
  target: number;
  progress: number;
  coinReward: number;
  xpReward: number;
  diamondReward: number;
  completed: boolean;
  claimed: boolean;
}

export interface AchievementItem {
  id: string;
  title: string;
  description: string;
  target: number;
  coinReward: number;
  diamondReward: number;
  xpReward: number;
  metric:
    | 'totalGamesPlayed'
    | 'totalLinesCleared'
    | 'stagesCompleted'
    | 'adsWatched'
    | 'themesUnlocked'
    | 'bestBlockScore'
    | 'dailyClaimedCount'
    | 'accountLevel'
    | 'distinctGamesPlayed';
}

export interface PowerUpItem {
  id: 'hint' | 'undo' | 'extraMoves' | 'bombClear' | 'shuffle';
  name: string;
  description: string;
  coinCost: number;
  diamondCost?: number;
  adEligible: boolean;
  icon: 'lightbulb' | 'undo' | 'plus' | 'flame' | 'shuffle';
}

export interface GameHistoryEntry {
  id: string;
  gameId: GameId;
  stage: number;
  score: number;
  stars: number;
  outcome: 'victory' | 'gameover' | 'saved';
  coinsEarned: number;
  xpEarned: number;
  durationSec: number;
  timestamp: number;
}

export interface DiamondMission {
  id: string;
  title: string;
  description: string;
  metric: 'adsWatched' | 'stagesCompleted' | 'distinctGamesPlayed' | 'totalGamesPlayed' | 'dailyClaimedCount';
  target: number;
  diamondReward: number;
}

export interface BlockSavedState {
  stage: number;
  grid: number[][];
  score: number;
  combo: number;
  linesCleared: number;
  tray: Array<{ id: string; shape: number[][]; colorIndex: number } | null>;
  undoStack: Array<{
    grid: number[][];
    score: number;
    combo: number;
    linesCleared: number;
    tray: Array<{ id: string; shape: number[][]; colorIndex: number } | null>;
  }>;
}

export interface AdRequest {
  placement: string;
  rewardLabel: string;
  coinsAwarded?: number;
  diamondsAwarded?: number;
  onVerified: () => void;
}

export interface PlayerSettings {
  soundEnabled: boolean;
  musicEnabled?: boolean;
  masterVolume?: number;
  musicVolume?: number;
  sfxVolume?: number;
  hapticsEnabled: boolean;
  reducedMotion: boolean;
  consentGranted: boolean;
  playerName: string;
  avatarFrame: 'royal' | 'emerald' | 'gold' | 'cyber';
  avatarId?: 'royal' | 'crown' | 'gem' | 'star' | 'fox' | 'dragon';
  graphicsQuality?: 'Low' | 'Balanced' | 'High';
  language?: 'English' | 'Hindi';
  notificationsEnabled?: boolean;
  customLogoDataUrl?: string;
}

export interface PersistedState {
  xp: number;
  coins: number;
  diamonds: number;
  totalGamesPlayed: number;
  totalWins: number;
  totalLinesCleared: number;
  bestScores: Record<GameId, number>;
  stageProgress: Record<GameId, Record<number, StageRecord>>;
  currentBlockStage: number;
  savedBlockState: BlockSavedState | null;
  unlockedThemes: Record<GameId, string[]>;
  selectedThemes: Record<GameId, string>;
  inventory: Record<PowerUpItem['id'], number>;
  adsWatchedTotal: number;
  adsTodayCount: number;
  lastAdDayKey: string;
  coinHistory: CurrencyTx[];
  diamondHistory: CurrencyTx[];
  adHistory: AdRewardRecord[];
  dailyStreakDay: number;
  lastDailyClaimKey: string;
  dailyClaimedCount: number;
  dailyHistory: Array<{ day: number; label: string; timestamp: number }>;
  dailyChallengeDayKey: string;
  dailyChallengeProgress: Record<string, { progress: number; claimed: boolean }>;
  claimedAchievements: string[];
  claimedDiamondMissions: string[];
  claimedAdMilestones: number[];
  playedGamesSet: GameId[];
  gameHistory: GameHistoryEntry[];
  extraLives?: number;
  lastSpinDayKey?: string;
  spinCountTotal?: number;
  lastMysteryChestAt?: number;
  mysteryChestsOpened?: number;
  selectedGameId?: GameId;
  lastPlayedGameId?: GameId;
  recentlyPlayed?: GameId[];
  favoriteGames?: GameId[];
  youtubeBonusClaimed?: boolean;
  settings: PlayerSettings;
}
