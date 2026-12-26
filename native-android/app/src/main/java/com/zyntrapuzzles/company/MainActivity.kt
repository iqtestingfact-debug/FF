package com.zyntrapuzzles.company

import android.content.pm.ActivityInfo
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.BackHandler
import androidx.activity.compose.rememberLauncherForActivityResult
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.result.PickVisualMediaRequest
import androidx.activity.result.contract.ActivityResultContracts
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.safeDrawingPadding
import androidx.compose.material3.Surface
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.lifecycle.viewmodel.compose.viewModel
import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.PowerUpType
import com.zyntrapuzzles.company.model.ScreenRoute
import com.zyntrapuzzles.company.ui.components.ExitConfirmDialog
import com.zyntrapuzzles.company.ui.components.ToastOverlay
import com.zyntrapuzzles.company.ui.components.VictoryDialog
import com.zyntrapuzzles.company.ui.games.ArrowPuzzleScreen
import com.zyntrapuzzles.company.ui.games.BlockPuzzleScreen
import com.zyntrapuzzles.company.ui.games.Game2048Screen
import com.zyntrapuzzles.company.ui.games.Match3Screen
import com.zyntrapuzzles.company.ui.games.MiniGameDispatcherScreen
import com.zyntrapuzzles.company.ui.games.SlidingNumberScreen
import com.zyntrapuzzles.company.ui.games.SudokuScreen
import com.zyntrapuzzles.company.ui.games.WaterSortScreen
import com.zyntrapuzzles.company.ui.screens.AchievementsScreen
import com.zyntrapuzzles.company.ui.screens.CoinCenterScreen
import com.zyntrapuzzles.company.ui.screens.DailyRewardsScreen
import com.zyntrapuzzles.company.ui.screens.DiamondCenterScreen
import com.zyntrapuzzles.company.ui.screens.GameMarketScreen
import com.zyntrapuzzles.company.ui.screens.HomeScreen
import com.zyntrapuzzles.company.ui.screens.LegalScreen
import com.zyntrapuzzles.company.ui.screens.LevelsScreen
import com.zyntrapuzzles.company.ui.screens.LoadingScreen
import com.zyntrapuzzles.company.ui.screens.ProfileScreen
import com.zyntrapuzzles.company.ui.screens.SettingsScreen
import com.zyntrapuzzles.company.ui.screens.SpinWheelScreen
import com.zyntrapuzzles.company.ui.screens.ThemeShopScreen
import com.zyntrapuzzles.company.ui.screens.WaterSortLevelsScreen
import com.zyntrapuzzles.company.ui.theme.ZyntraColors
import com.zyntrapuzzles.company.ui.theme.ZyntraTheme
import com.zyntrapuzzles.company.viewmodel.ZyntraViewModel

class MainActivity : ComponentActivity() {
    private var vmRef: ZyntraViewModel? = null

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        requestedOrientation = ActivityInfo.SCREEN_ORIENTATION_PORTRAIT
        enableEdgeToEdge()

        setContent {
            val vm: ZyntraViewModel = viewModel()
            vm.hostActivity = this
            vmRef = vm

            val state by vm.state.collectAsState()
            val route by vm.currentRoute.collectAsState()
            val toasts by vm.toasts.collectAsState()
            val victory by vm.victory.collectAsState()
            val showExit by vm.showExitConfirm.collectAsState()
            val isOnline by vm.isOnline.collectAsState()
            val ytVisitStarted by vm.youtubeSubscribeStarted.collectAsState()

            val pickLogoLauncher = rememberLauncherForActivityResult(
                contract = ActivityResultContracts.PickVisualMedia()
            ) { uri ->
                if (uri != null) vm.saveCustomLogoFromUri(uri)
            }

            BackHandler {
                vm.goBack()
            }

            ZyntraTheme {
                Surface(
                    color = ZyntraColors.DeepBg,
                    modifier = Modifier.fillMaxSize()
                ) {
                    Box(modifier = Modifier.fillMaxSize().safeDrawingPadding()) {
                        when (val r = route) {
                            ScreenRoute.Loading -> LoadingScreen(
                                customLogoPath = state.settings.customLogoPath,
                                onComplete = {
                                    vm.enterHomeFromLoading()
                                    when (intent?.getStringExtra("shortcut_route")) {
                                        "water_sort" -> vm.launchGame(GameId.WATER_SORT, state.currentWaterSortLevel)
                                        "block" -> vm.launchGame(GameId.BLOCK, state.currentBlockStage)
                                        "daily" -> vm.navigate(ScreenRoute.DailyRewards)
                                    }
                                    intent?.removeExtra("shortcut_route")
                                }
                            )

                            ScreenRoute.Home -> HomeScreen(
                                state = state,
                                claimableQuestsCount = vm.countClaimableQuests(),
                                onNavigate = { vm.navigate(it) },
                                onLaunchGame = vm::launchGame,
                                onToggleSound = {
                                    val soundOn = state.settings.musicEnabled || state.settings.sfxEnabled
                                    val next = !soundOn
                                    vm.updateSettings { it.copy(musicEnabled = next, sfxEnabled = next) }
                                    vm.pushToast(if (next) "Sound Enabled" else "Sound Muted", "You can adjust volumes anytime in Settings")
                                },
                                onWatchBannerAd = {
                                    vm.requestRewardedAd("Home Free Rewards", "+30 Coins") {
                                        vm.addCoins(30, "Rewarded Ad Bonus")
                                    }
                                },
                                onOpenMysteryBox = { vm.openMysteryBox() },
                                onOpenYouTubeBonus = { vm.navigate(ScreenRoute.DiamondCenter) }
                            )

                            ScreenRoute.Market -> GameMarketScreen(
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onSelectGame = { gid ->
                                    vm.selectGame(gid)
                                    val name = GameCatalog.GAME_BY_ID[gid]?.name ?: "Puzzle"
                                    vm.pushToast("Game Selected", "$name set on Home!")
                                },
                                onPlayGame = vm::launchGame
                            )

                            is ScreenRoute.Levels -> LevelsScreen(
                                gameId = r.gameId,
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onSelectStage = vm::launchGame
                            )

                            ScreenRoute.WaterSortLevels -> WaterSortLevelsScreen(
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onSelectLevel = { lvl -> vm.launchGame(GameId.WATER_SORT, lvl) }
                            )

                            is ScreenRoute.ThemeShop -> ThemeShopScreen(
                                gameId = r.gameId,
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onSelectTheme = vm::unlockOrSelectTheme
                            )

                            ScreenRoute.CoinCenter -> CoinCenterScreen(
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = {},
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onWatchAdForCoins = {
                                    vm.requestRewardedAd("Coin Shop Bonus", "+30 Coins") {
                                        vm.addCoins(30, "Rewarded Ad Bonus")
                                    }
                                },
                                onBuyPowerUp = vm::buyPowerUp,
                                onBuyPowerUpBundle = { t, c, cost -> vm.buyPowerUpBundle(t, c, cost) },
                                onBuyFlashDeal = vm::buyDailyFlashDeal,
                                onExchangeGemsForCoins = vm::exchangeGemsForCoins
                            )

                            ScreenRoute.DiamondCenter -> DiamondCenterScreen(
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = {},
                                onWatchAdForGems = {
                                    vm.requestRewardedAd("Diamond Center", "+2 Gems") {
                                        vm.addDiamonds(2, "Rewarded Ad Bonus")
                                    }
                                },
                                onExchangeCoinsForGems = vm::exchangeCoinsForGems,
                                onBuyGemVipBundle = vm::buyGemVipBundle,
                                youtubeVisitStarted = ytVisitStarted,
                                onOpenYouTube = vm::openYouTubeChannel,
                                onClaimYouTubeBonus = vm::claimYouTubeSubscribeBonus
                            )

                            ScreenRoute.DailyRewards -> DailyRewardsScreen(
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onClaim = vm::claimDailyReward,
                                onOpenMysteryBox = { vm.openMysteryBox() }
                            )

                            ScreenRoute.SpinWheel -> SpinWheelScreen(
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onMarkSpinUsed = vm::markSpinUsedToday,
                                onWinReward = { type, amount, label ->
                                    when (type) {
                                        "coins" -> vm.addCoins(amount, "Lucky Spin Wheel")
                                        "gems" -> vm.addDiamonds(amount, "Lucky Spin Wheel")
                                        "hint" -> vm.grantBooster(PowerUpType.HINT, amount)
                                        "undo" -> vm.grantBooster(PowerUpType.UNDO, amount)
                                    }
                                    vm.audio.victory()
                                    vm.pushToast("Spin Wheel Win!", label)
                                },
                                onWatchAdForSpin = { cb ->
                                    vm.requestRewardedAd("Spin Wheel Bonus Spin", "1 Extra Spin", cb)
                                }
                            )

                            ScreenRoute.Achievements -> AchievementsScreen(
                                state = state,
                                progressFor = vm::achievementProgress,
                                questProgressFor = vm::dailyQuestProgress,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onClaim = vm::claimAchievement,
                                onClaimQuest = vm::claimDailyQuest
                            )

                            ScreenRoute.Profile -> ProfileScreen(
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onPickCustomLogo = {
                                    pickLogoLauncher.launch(
                                        PickVisualMediaRequest(ActivityResultContracts.PickVisualMedia.ImageOnly)
                                    )
                                },
                                onResetCustomLogo = vm::resetCustomLogo,
                                onUpdateSettings = vm::updateSettings
                            )

                            ScreenRoute.Settings -> SettingsScreen(
                                state = state,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) },
                                onUpdateSettings = vm::updateSettings,
                                onOpenLegal = vm::openLegal,
                                onResetProgress = vm::resetAllProgress
                            )

                            is ScreenRoute.Legal -> LegalScreen(
                                type = r.type,
                                coins = state.coins,
                                diamonds = state.diamonds,
                                onBack = { vm.goBack() },
                                onOpenCoins = { vm.navigate(ScreenRoute.CoinCenter) },
                                onOpenDiamonds = { vm.navigate(ScreenRoute.DiamondCenter) }
                            )

                            is ScreenRoute.Game -> when (r.gameId) {
                                GameId.ARROW_PUZZLE -> ArrowPuzzleScreen(
                                    initialStage = r.stage,
                                    state = state,
                                    onBack = { vm.goBack() },
                                    onOpenLevels = { vm.navigate(ScreenRoute.Levels(GameId.ARROW_PUZZLE)) },
                                    onOpenThemeShop = { vm.navigate(ScreenRoute.ThemeShop(GameId.ARROW_PUZZLE)) },
                                    onArrowSelect = vm.audio::arrowSelect,
                                    onArrowMove = vm.audio::arrowMove,
                                    onArrowExit = vm.audio::arrowExit,
                                    onArrowBlocked = vm.audio::arrowBlocked,
                                    onWrongMove = vm.audio::wrongMove,
                                    onLifeLost = vm.audio::lifeLost,
                                    onLastLifeWarning = vm.audio::lastLifeWarning,
                                    onRespawn = vm.audio::respawn,
                                    onPuzzleComplete = vm.audio::puzzleComplete,
                                    onGameOverAudio = vm.audio::gameOver,
                                    onRequestAd = vm::requestRewardedAd,
                                    onConsumeBooster = vm::consumeBooster,
                                    onEarnXp = vm::addXp,
                                    onWin = { stg, score, stars, coins, xp ->
                                        vm.recordGameVictory(GameId.ARROW_PUZZLE, stg, score, stars, coins, xp)
                                    },
                                    onToast = { t, s -> vm.pushToast(t, s) }
                                )

                                GameId.BLOCK -> BlockPuzzleScreen(
                                    stage = r.stage,
                                    state = state,
                                    onBack = { vm.goBack() },
                                    onOpenThemeShop = { vm.navigate(ScreenRoute.ThemeShop(GameId.BLOCK)) },
                                    onPlayPickup = vm.audio::blockPickup,
                                    onPlayDragTick = vm.audio::blockDragTick,
                                    onPlayPlace = vm.audio::blockPlace,
                                    onPlayCollision = vm.audio::blockCollision,
                                    onPlayRowClear = vm.audio::rowClear,
                                    onPlayColClear = vm.audio::columnClear,
                                    onPlayCombo = vm.audio::comboPing,
                                    onPlayXpReward = vm.audio::xpReward,
                                    onGameOverAudio = vm.audio::gameOver,
                                    onRequestAd = vm::requestRewardedAd,
                                    onConsumeBooster = vm::consumeBooster,
                                    onEarnXp = vm::addXp,
                                    onWin = { score, stars, coins, xp, lines ->
                                        vm.recordGameVictory(GameId.BLOCK, r.stage, score, stars, coins, xp, lines)
                                    },
                                    onToast = { t, s -> vm.pushToast(t, s) }
                                )

                                GameId.WATER_SORT, GameId.COLOR_SORT -> WaterSortScreen(
                                    gameId = r.gameId,
                                    initialLevel = r.stage,
                                    state = state,
                                    onBack = { vm.goBack() },
                                    onOpenLevels = { vm.navigate(ScreenRoute.WaterSortLevels) },
                                    onOpenThemeShop = { vm.navigate(ScreenRoute.ThemeShop(r.gameId)) },
                                    onPlayGlassSelect = vm.audio::glassSelect,
                                    onPlayPour = vm.audio::pour,
                                    onPlayPure = vm.audio::bottlePure,
                                    onPlayCombo = vm.audio::comboPing,
                                    onPlayError = vm.audio::error,
                                    onRequestAd = vm::requestRewardedAd,
                                    onConsumeBooster = vm::consumeBooster,
                                    onWin = { lvl, score, stars, coins, xp ->
                                        vm.recordGameVictory(r.gameId, lvl, score, stars, coins, xp)
                                    },
                                    onToast = { t, s -> vm.pushToast(t, s) }
                                )

                                GameId.SUDOKU -> SudokuScreen(
                                    stage = r.stage,
                                    onBack = { vm.goBack() },
                                    onClick = vm.audio::click,
                                    onError = vm.audio::error,
                                    onWin = { score, stars, coins, xp ->
                                        vm.recordGameVictory(GameId.SUDOKU, r.stage, score, stars, coins, xp)
                                    }
                                )

                                GameId.GAME_2048 -> Game2048Screen(
                                    stage = r.stage,
                                    onBack = { vm.goBack() },
                                    onClick = vm.audio::click,
                                    onClear = vm.audio::tileMerge,
                                    onWin = { score, stars, coins, xp ->
                                        vm.recordGameVictory(GameId.GAME_2048, r.stage, score, stars, coins, xp)
                                    }
                                )

                                GameId.NUMBER_PUZZLE -> SlidingNumberScreen(
                                    stage = r.stage,
                                    onBack = { vm.goBack() },
                                    onClick = vm.audio::click,
                                    onWin = { score, stars, coins, xp ->
                                        vm.recordGameVictory(GameId.NUMBER_PUZZLE, r.stage, score, stars, coins, xp)
                                    }
                                )

                                GameId.MATCH_3 -> Match3Screen(
                                    stage = r.stage,
                                    onBack = { vm.goBack() },
                                    onClick = vm.audio::click,
                                    onClear = vm.audio::clearLine,
                                    onWin = { score, stars, coins, xp ->
                                        vm.recordGameVictory(GameId.MATCH_3, r.stage, score, stars, coins, xp)
                                    }
                                )

                                else -> MiniGameDispatcherScreen(
                                    gameId = r.gameId,
                                    stage = r.stage,
                                    onBack = { vm.goBack() },
                                    onClick = vm.audio::click,
                                    onClear = vm.audio::clearLine,
                                    onError = vm.audio::error,
                                    onWin = { score, stars, coins, xp ->
                                        vm.recordGameVictory(r.gameId, r.stage, score, stars, coins, xp)
                                    }
                                )
                            }
                        }

                        // Overlays
                        ToastOverlay(toasts = toasts, modifier = Modifier.align(Alignment.TopCenter))

                        victory?.let { v ->
                            VictoryDialog(
                                payload = v,
                                onClaim2x = vm::claimDoubleReward,
                                onClaim3x = vm::claimTripleRewardStep,
                                onNextStage = {
                                    vm.dismissVictory()
                                    vm.launchGame(v.gameId, v.stage + 1)
                                },
                                onHome = {
                                    vm.dismissVictory()
                                    vm.navigate(ScreenRoute.Home, replace = true)
                                }
                            )
                        }

                        if (showExit) {
                            ExitConfirmDialog(
                                onDismiss = vm::dismissExitConfirm,
                                onExit = { finish() }
                            )
                        }
                    }
                }
            }
        }
    }

    override fun onResume() {
        super.onResume()
        val vm = vmRef ?: return
        vm.onAppResumed()
        if (vm.isOnline.value) {
            vm.adManager.initializeOrRetry(vm.state.value.settings.consentGranted)
        }
    }

    override fun onPause() {
        vmRef?.onAppPaused()
        super.onPause()
    }

    override fun onDestroy() {
        if (vmRef?.hostActivity === this) {
            vmRef?.hostActivity = null
        }
        vmRef = null
        super.onDestroy()
    }
}
