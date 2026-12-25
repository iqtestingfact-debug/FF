import { useEffect, useState } from 'react';
import { CoinCenter } from './components/CoinCenter';
import { DailyRewardsScreen } from './components/DailyRewardsScreen';
import { DiamondCenter } from './components/DiamondCenter';
import {
  ExitDialog,
  InterstitialAdModal,
  LevelUpOverlay,
  RewardedAdModal,
  ToastStack,
} from './components/Dialogs';
import { GlobalTapFeedback } from './components/GlobalTapFeedback';
import { HomeDashboard } from './components/HomeDashboard';
import {
  AchievementsScreen,
  DailyChallengeScreen,
  HistoryScreen,
  PowerUpsScreen,
  ProfileScreen,
  SettingsScreen,
  StatsScreen,
} from './components/HubSubScreens';
import { LegalScreen } from './components/LegalScreens';
import { LevelsScreen } from './components/LevelsScreen';
import { LoadingScreen } from './components/LoadingScreen';
import { MarketScreen } from './components/MarketScreen';
import { OnlineGuard } from './components/OnlineGuard';
import { SpinWheelScreen } from './components/SpinWheelScreen';
import { ThemeShopScreen } from './components/ThemeShopScreen';
import { ViewportLockGuard } from './components/ViewportLockGuard';
import { WaterSortLevelsScreen } from './components/WaterSortLevelsScreen';
import { ArrowPuzzleGame } from './components/games/ArrowPuzzleGame';
import { BlockPuzzleGame } from './components/games/BlockPuzzleGame';
import {
  JigsawGame,
  Match3Game,
  MemoryCardsGame,
  NumberPuzzleGame,
} from './components/games/ClassicBoardGames';
import { Game2048 } from './components/games/Game2048';
import {
  ConnectDotsGame,
  MahjongGame,
  WordSearchGame,
} from './components/games/LogicLinkGames';
import {
  HexaPuzzleGame,
  NumberConnectGame,
  PatternMasterGame,
  TileMatchGame,
} from './components/games/NewMasterGames';
import { SortTubesGame } from './components/games/SortTubesGame';
import {
  MazeGame,
  PipeConnectGame,
  RopeGame,
  UnblockGame,
} from './components/games/SpatialPuzzleGames';
import { SudokuGame } from './components/games/SudokuGame';
import { GameStoreProvider, useGameStore } from './game/store';
import { getGameMusicProfile } from './game/gameSelection';
import { startAmbientMusic, stopWaterPour } from './game/sound';
import { GameId, ScreenId } from './game/types';

function ZyntraShell() {
  const { state, pushToast, selectGame, recordGameOpened } = useGameStore();
  const skipLoading =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('autostart') === '1';

  const [screen, setScreen] = useState<ScreenId>(skipLoading ? 'home' : 'loading');
  const [activeGameId, setActiveGameId] = useState<GameId>('block');
  const [activeBlockStage, setActiveBlockStage] = useState<number>(state.currentBlockStage);
  const [waterSortStartLevel, setWaterSortStartLevel] = useState<number | undefined>(undefined);
  const [shopGameId, setShopGameId] = useState<GameId>('block');
  const [showHomeExit, setShowHomeExit] = useState(false);

  useEffect(() => {
    if (screen === 'loading') document.body.dataset.state = 'title';
    else if (screen === 'game') document.body.dataset.state = 'playing';
    else document.body.dataset.state = 'home';
  }, [screen]);

  // Android-style Escape back navigation
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (screen === 'home') setShowHomeExit(true);
      else if (screen !== 'loading' && screen !== 'game') setScreen('home');
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [screen]);

  // Switch distinct background music profile per game & stop active water pour when leaving gameplay
  useEffect(() => {
    if (screen === 'game') {
      startAmbientMusic(getGameMusicProfile(activeGameId));
    } else {
      stopWaterPour();
      startAmbientMusic('home');
    }
    return () => {
      stopWaterPour();
    };
  }, [screen, activeGameId]);

  const startGame = (gameId: GameId, stage?: number) => {
    recordGameOpened(gameId);
    setActiveGameId(gameId);
    if (gameId === 'block' && stage) {
      setActiveBlockStage(stage);
    } else if (gameId === 'block') {
      setActiveBlockStage(state.currentBlockStage);
    } else if (gameId === 'water-sort') {
      setWaterSortStartLevel(stage);
    }
    setScreen('game');
  };

  const openThemeShopFor = (gameId: GameId) => {
    setShopGameId(gameId);
    setScreen('theme-shop');
  };

  const renderActiveGame = () => {
    const common = {
      onExitHome: () => setScreen('home'),
      onOpenThemeShop: () => openThemeShopFor(activeGameId),
    };
    switch (activeGameId) {
      case 'block':
        return (
          <BlockPuzzleGame
            stageNumber={activeBlockStage}
            onExitHome={() => setScreen('home')}
            onOpenThemeShop={() => openThemeShopFor('block')}
            onNextStage={(next) => setActiveBlockStage(next)}
          />
        );
      case 'sudoku':
        return <SudokuGame {...common} />;
      case '2048':
        return <Game2048 {...common} />;
      case 'water-sort':
        return (
          <SortTubesGame
            gameId="water-sort"
            initialLevel={waterSortStartLevel}
            onOpenLevels={() => setScreen('water-sort-levels')}
            {...common}
          />
        );
      case 'color-sort':
        return <SortTubesGame gameId="color-sort" {...common} />;
      case 'number-puzzle':
        return <NumberPuzzleGame {...common} />;
      case 'match-3':
        return <Match3Game {...common} />;
      case 'jigsaw':
        return <JigsawGame {...common} />;
      case 'memory':
        return <MemoryCardsGame {...common} />;
      case 'maze':
        return <MazeGame {...common} />;
      case 'unblock':
        return <UnblockGame {...common} />;
      case 'rope':
        return <RopeGame {...common} />;
      case 'pipe-connect':
        return <PipeConnectGame {...common} />;
      case 'word-search':
        return <WordSearchGame {...common} />;
      case 'connect-dots':
        return <ConnectDotsGame {...common} />;
      case 'mahjong':
        return <MahjongGame {...common} />;
      case 'hexa-puzzle':
        return <HexaPuzzleGame {...common} />;
      case 'pattern-master':
        return <PatternMasterGame {...common} />;
      case 'tile-match':
        return <TileMatchGame {...common} />;
      case 'number-connect':
        return <NumberConnectGame {...common} />;
      case 'arrow-puzzle':
        return <ArrowPuzzleGame {...common} />;
      default:
        return (
          <BlockPuzzleGame
            stageNumber={activeBlockStage}
            onExitHome={() => setScreen('home')}
            onOpenThemeShop={() => openThemeShopFor('block')}
            onNextStage={(next) => setActiveBlockStage(next)}
          />
        );
    }
  };

  return (
    <div className="w-full h-full flex items-center justify-center bg-[radial-gradient(circle_at_50%_20%,#1b2c63_0%,#080c1d_65%,#04060f_100%)] overflow-hidden">
      {/* Strictly Portrait 9:16 Mobile Game Frame */}
      <div className="relative w-full h-full sm:w-[412px] sm:h-[min(100dvh,892px)] sm:rounded-[32px] sm:border sm:border-cyan-300/25 sm:shadow-[0_24px_80px_rgba(0,0,0,0.85)] overflow-hidden bg-[#0c0819]">
        {screen === 'loading' && <LoadingScreen onComplete={() => setScreen('home')} />}
        {screen === 'home' && (
          <HomeDashboard
            onNavigate={(s) => setScreen(s)}
            onStartGame={startGame}
            onOpenExit={() => setShowHomeExit(true)}
          />
        )}
        {screen === 'game' && renderActiveGame()}
        {screen === 'spin-wheel' && (
          <SpinWheelScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'water-sort-levels' && (
          <WaterSortLevelsScreen
            onBack={() => setScreen('home')}
            onSelectLevel={(lvl) => startGame('water-sort', lvl)}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'market' && (
          <MarketScreen
            onBack={() => setScreen('home')}
            onPlayGame={(g) => startGame(g)}
            onSelectForHome={(g) => {
              selectGame(g);
              setScreen('home');
            }}
            onOpenThemeShop={openThemeShopFor}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'levels' && (
          <LevelsScreen
            onBack={() => setScreen('home')}
            onSelectStage={(stage) => startGame('block', stage)}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'theme-shop' && (
          <ThemeShopScreen
            initialGameId={shopGameId}
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'coin-center' && (
          <CoinCenter
            onBack={() => setScreen('home')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'diamond-center' && (
          <DiamondCenter
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'daily-rewards' && (
          <DailyRewardsScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'daily-challenge' && (
          <DailyChallengeScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
            onStartGame={(g) => startGame(g)}
          />
        )}
        {screen === 'power-ups' && (
          <PowerUpsScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'achievements' && (
          <AchievementsScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'history' && (
          <HistoryScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'stats' && (
          <StatsScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
          />
        )}
        {screen === 'profile' && (
          <ProfileScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => {}}
          />
        )}
        {screen === 'settings' && (
          <SettingsScreen
            onBack={() => setScreen('home')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
            onNavigate={(s) => setScreen(s)}
          />
        )}
        {(screen === 'privacy' ||
          screen === 'terms' ||
          screen === 'about' ||
          screen === 'help') && (
          <LegalScreen
            mode={screen}
            onBack={() => setScreen('settings')}
            onOpenCoins={() => setScreen('coin-center')}
            onOpenDiamonds={() => setScreen('diamond-center')}
            onOpenProfile={() => setScreen('profile')}
            onNavigate={(s) => setScreen(s)}
          />
        )}

        {showHomeExit && (
          <ExitDialog
            mode="home"
            onCancel={() => setShowHomeExit(false)}
            onConfirm={() => {
              setShowHomeExit(false);
              pushToast('Progress Saved', 'Safe to close Zyntra Puzzles anytime.', 'info');
            }}
          />
        )}

        <RewardedAdModal />
        <InterstitialAdModal />
        <LevelUpOverlay />
        <ToastStack />
      </div>
      <GlobalTapFeedback />
      <OnlineGuard />
      <ViewportLockGuard />
    </div>
  );
}

export default function App() {
  return (
    <GameStoreProvider>
      <ZyntraShell />
    </GameStoreProvider>
  );
}
