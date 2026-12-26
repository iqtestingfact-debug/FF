package com.zyntrapuzzles.company.viewmodel

import android.app.Activity
import android.app.Application
import android.content.Intent
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.net.Uri
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.zyntrapuzzles.company.audio.ZyntraAudioManager
import com.zyntrapuzzles.company.data.AdManager
import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.data.GameRepository
import com.zyntrapuzzles.company.data.NetworkMonitor
import com.zyntrapuzzles.company.logic.EconomyLogic
import com.zyntrapuzzles.company.model.AchievementItem
import com.zyntrapuzzles.company.model.DailyQuest
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.LegalType
import com.zyntrapuzzles.company.model.PersistedState
import com.zyntrapuzzles.company.model.PlayerSettings
import com.zyntrapuzzles.company.model.PowerUpType
import com.zyntrapuzzles.company.model.ScreenRoute
import com.zyntrapuzzles.company.model.StageRecord
import com.zyntrapuzzles.company.model.ThemeItem
import com.zyntrapuzzles.company.model.ToastNotice
import com.zyntrapuzzles.company.model.VictoryPayload
import kotlinx.coroutines.delay
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import java.io.File
import java.io.FileOutputStream

class ZyntraViewModel(app: Application) : AndroidViewModel(app) {
    private val repo = GameRepository(app)
    val audio = ZyntraAudioManager(app)
    val adManager = AdManager(app)
    private val networkMonitor = NetworkMonitor(app)
    val isOnline: StateFlow<Boolean> = networkMonitor.isOnline

    private val _state = MutableStateFlow(repo.loadState())
    val state: StateFlow<PersistedState> = _state.asStateFlow()

    private val _backStack = MutableStateFlow<List<ScreenRoute>>(listOf(ScreenRoute.Loading))
    val currentRoute: StateFlow<ScreenRoute>
        get() = _currentRoute
    private val _currentRoute = MutableStateFlow<ScreenRoute>(ScreenRoute.Loading)

    private val _toasts = MutableStateFlow<List<ToastNotice>>(emptyList())
    val toasts: StateFlow<List<ToastNotice>> = _toasts.asStateFlow()

    private val _victory = MutableStateFlow<VictoryPayload?>(null)
    val victory: StateFlow<VictoryPayload?> = _victory.asStateFlow()

    private val _showExitConfirm = MutableStateFlow(false)
    val showExitConfirm: StateFlow<Boolean> = _showExitConfirm.asStateFlow()

    private val _youtubeSubscribeStarted = MutableStateFlow(false)
    val youtubeSubscribeStarted: StateFlow<Boolean> = _youtubeSubscribeStarted.asStateFlow()

    private var youtubeVisitStartedAtMs: Long = 0L
    private var toastSeq = 1L
    var hostActivity: Activity? = null

    companion object {
        const val YOUTUBE_CHANNEL_URL = "https://www.youtube.com/@Zyntra_Gaming94"
        const val YOUTUBE_REWARD_DIAMONDS = 100
    }

    init {
        syncAudioSettings(_state.value.settings)
        if (networkMonitor.isOnline.value) {
            adManager.initialize(_state.value.settings.consentGranted)
        }
        viewModelScope.launch {
            var wasOnline = networkMonitor.isOnline.value
            networkMonitor.isOnline.collect { onlineNow ->
                if (onlineNow && !wasOnline) {
                    adManager.initializeOrRetry(_state.value.settings.consentGranted)
                    pushToast("Connected", "Refreshing ad service...")
                }
                wasOnline = onlineNow
            }
        }
    }

    fun checkInternetAndReloadAds() {
        val online = networkMonitor.refresh()
        if (online) {
            adManager.initializeOrRetry(_state.value.settings.consentGranted)
            pushToast("Connected!", "Internet active — refreshing ads.")
        } else {
            audio.error()
            pushToast("No Internet Connection", "Please turn ON Wi-Fi or Mobile Data.", isError = true)
        }
    }

    private fun updateAndSave(transform: (PersistedState) -> PersistedState) {
        _state.update { prev ->
            val next = transform(prev)
            repo.saveState(next)
            next
        }
    }

    private fun syncAudioSettings(s: PlayerSettings) {
        audio.musicEnabled = s.musicEnabled
        audio.sfxEnabled = s.sfxEnabled
        audio.musicVolume = s.musicVolume
        audio.sfxVolume = s.sfxVolume
        audio.hapticsEnabled = s.hapticsEnabled
        if (s.musicEnabled) audio.startMusic() else audio.stopMusic()
    }

    fun onAppResumed() {
        networkMonitor.refresh()
        if (_state.value.settings.musicEnabled) audio.startMusic()
        if (youtubeVisitStartedAtMs > 0L &&
            !_state.value.youtubeBonusClaimed &&
            System.currentTimeMillis() - youtubeVisitStartedAtMs >= 1500L
        ) {
            claimYouTubeSubscribeBonus()
        }
    }

    fun openYouTubeChannel() {
        val ctx = hostActivity ?: getApplication<Application>()
        youtubeVisitStartedAtMs = System.currentTimeMillis()
        _youtubeSubscribeStarted.value = true
        runCatching {
            val intent = Intent(Intent.ACTION_VIEW, Uri.parse(YOUTUBE_CHANNEL_URL)).apply {
                if (hostActivity == null) addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            ctx.startActivity(intent)
        }.onFailure {
            pushToast("Open YouTube", "Visit youtube.com/@Zyntra_Gaming94 then tap Claim!", isError = false)
        }
    }

    fun claimYouTubeSubscribeBonus() {
        if (_state.value.youtubeBonusClaimed) {
            pushToast("Already Claimed", "You already received +$YOUTUBE_REWARD_DIAMONDS Diamonds!")
            return
        }
        updateAndSave {
            it.copy(
                diamonds = it.diamonds + YOUTUBE_REWARD_DIAMONDS,
                youtubeBonusClaimed = true
            )
        }
        _youtubeSubscribeStarted.value = false
        youtubeVisitStartedAtMs = 0L
        audio.victory()
        pushToast("+$YOUTUBE_REWARD_DIAMONDS Diamonds Earned!", "Thanks for subscribing to @Zyntra_Gaming94!")
    }

    fun onAppPaused() {
        audio.stopMusic()
    }

    // --- Navigation ---
    fun navigate(route: ScreenRoute, replace: Boolean = false) {
        if (route is ScreenRoute.Game) {
            audio.setGameplayMusicMode(true)
            audio.gameStart()
        } else {
            audio.setGameplayMusicMode(false)
            audio.transition()
        }
        _backStack.update { stack ->
            val next = if (replace) listOf(route) else stack + route
            _currentRoute.value = route
            next
        }
    }

    fun selectGame(gameId: GameId) {
        audio.click()
        updateAndSave { it.copy(selectedGameId = gameId) }
    }

    fun launchGame(gameId: GameId, stage: Int = 1) {
        updateAndSave { s ->
            val withSel = s.copy(selectedGameId = gameId)
            when (gameId) {
                GameId.ARROW_PUZZLE -> withSel.copy(currentArrowStage = stage.coerceAtLeast(1))
                GameId.BLOCK -> withSel.copy(currentBlockStage = stage.coerceAtLeast(1))
                GameId.WATER_SORT -> withSel.copy(currentWaterSortLevel = stage.coerceIn(1, 520))
                else -> withSel
            }
        }
        navigate(ScreenRoute.Game(gameId, stage))
    }

    fun goBack(): Boolean {
        val route = _currentRoute.value
        if (route == ScreenRoute.Loading) return true
        if (_victory.value != null) {
            _victory.value = null
            return true
        }
        if (route == ScreenRoute.Home) {
            _showExitConfirm.value = true
            return true
        }
        val stack = _backStack.value
        if (stack.size > 1) {
            val popped = stack.dropLast(1)
            _backStack.value = popped
            val target = popped.last()
            _currentRoute.value = target
            audio.setGameplayMusicMode(target is ScreenRoute.Game)
            audio.click()
            return true
        }
        _currentRoute.value = ScreenRoute.Home
        _backStack.value = listOf(ScreenRoute.Home)
        audio.setGameplayMusicMode(false)
        return true
    }

    fun dismissExitConfirm() {
        _showExitConfirm.value = false
    }

    fun enterHomeFromLoading() {
        _backStack.value = listOf(ScreenRoute.Home)
        _currentRoute.value = ScreenRoute.Home
        if (_state.value.settings.musicEnabled) audio.startMusic()
    }

    // --- Toasts ---
    fun pushToast(title: String, subtitle: String = "", isError: Boolean = false) {
        val id = toastSeq++
        _toasts.update { (it + ToastNotice(id, title, subtitle, isError)).takeLast(3) }
        viewModelScope.launch {
            delay(2800)
            _toasts.update { list -> list.filterNot { it.id == id } }
        }
    }

    // --- Rewards & Economy ---
    fun addCoins(amount: Int, reason: String = "") {
        if (amount <= 0) return
        updateAndSave { it.copy(coins = it.coins + amount) }
        if (reason.isNotBlank()) pushToast("+$amount Coins", reason)
    }

    fun addDiamonds(amount: Int, reason: String = "") {
        if (amount <= 0) return
        updateAndSave { it.copy(diamonds = it.diamonds + amount) }
        if (reason.isNotBlank()) pushToast("+$amount Gems", reason)
    }

    fun addXp(amount: Int) {
        if (amount <= 0) return
        var leveledUpTo = 0
        var bonusCoins = 0
        var bonusGems = 0
        updateAndSave { s ->
            val oldLevel = EconomyLogic.getLevelInfo(s.xp).level
            val nextXp = s.xp + amount
            val newLevel = EconomyLogic.getLevelInfo(nextXp).level
            if (newLevel > oldLevel) {
                leveledUpTo = newLevel
                bonusCoins = (newLevel - oldLevel) * 25
                bonusGems = (newLevel - oldLevel) * 1
                s.copy(xp = nextXp, coins = s.coins + bonusCoins, diamonds = s.diamonds + bonusGems)
            } else {
                s.copy(xp = nextXp)
            }
        }
        if (leveledUpTo > 0) {
            audio.levelUp()
            pushToast("Level Up! Lv. $leveledUpTo", "+$bonusCoins Coins & +$bonusGems Gem")
        }
    }

    fun spendCoins(cost: Int): Boolean {
        if (_state.value.coins < cost) {
            audio.error()
            pushToast("Not Enough Coins", "Need $cost Coins.", isError = true)
            return false
        }
        updateAndSave { it.copy(coins = it.coins - cost) }
        return true
    }

    fun spendDiamonds(cost: Int): Boolean {
        if (_state.value.diamonds < cost) {
            audio.error()
            pushToast("Not Enough Gems", "Need $cost Gems.", isError = true)
            return false
        }
        updateAndSave { it.copy(diamonds = it.diamonds - cost) }
        return true
    }

    fun buyPowerUp(type: PowerUpType) {
        if (!spendCoins(type.coinCost)) return
        updateAndSave { s ->
            val cur = s.inventory[type] ?: 0
            s.copy(inventory = s.inventory + (type to (cur + 1)))
        }
        audio.pop()
        pushToast("Purchased ${type.label}", "Added to inventory")
    }

    fun buyPowerUpBundle(type: PowerUpType, count: Int = 3, coinCost: Int) {
        if (!spendCoins(coinCost)) return
        updateAndSave { s ->
            val cur = s.inventory[type] ?: 0
            s.copy(inventory = s.inventory + (type to (cur + count)))
        }
        audio.victory()
        pushToast("${count}× ${type.label} Pack!", "Added to inventory")
    }

    fun buyDailyFlashDeal() {
        val today = EconomyLogic.getTodayKey()
        if (_state.value.lastFlashDealDateKey == today) {
            pushToast("Deal Claimed", "Come back tomorrow for a new flash deal!", isError = true)
            return
        }
        if (!spendCoins(180)) return
        updateAndSave { s ->
            val inv = s.inventory.toMutableMap()
            inv[PowerUpType.HINT] = (inv[PowerUpType.HINT] ?: 0) + 1
            inv[PowerUpType.UNDO] = (inv[PowerUpType.UNDO] ?: 0) + 1
            inv[PowerUpType.BOMB_CLEAR] = (inv[PowerUpType.BOMB_CLEAR] ?: 0) + 1
            s.copy(inventory = inv, lastFlashDealDateKey = today)
        }
        audio.mysteryFanfare()
        pushToast("Daily Flash Deal!", "+1 Hint, +1 Undo & +1 Line Clearer!")
    }

    fun exchangeGemsForCoins(gemCost: Int, coinsGain: Int) {
        if (!spendDiamonds(gemCost)) return
        updateAndSave { it.copy(coins = it.coins + coinsGain) }
        audio.pop()
        pushToast("+$coinsGain Coins!", "Exchanged $gemCost Gems")
    }

    fun exchangeCoinsForGems(coinCost: Int, gemsGain: Int) {
        if (!spendCoins(coinCost)) return
        updateAndSave { it.copy(diamonds = it.diamonds + gemsGain) }
        audio.pop()
        pushToast("+$gemsGain Gems!", "Exchanged $coinCost Coins")
    }

    fun buyGemVipBundle() {
        if (!spendDiamonds(3)) return
        updateAndSave { s ->
            val inv = s.inventory.toMutableMap()
            inv[PowerUpType.HINT] = (inv[PowerUpType.HINT] ?: 0) + 1
            inv[PowerUpType.UNDO] = (inv[PowerUpType.UNDO] ?: 0) + 1
            inv[PowerUpType.BOMB_CLEAR] = (inv[PowerUpType.BOMB_CLEAR] ?: 0) + 1
            s.copy(inventory = inv)
        }
        audio.mysteryFanfare()
        pushToast("VIP Booster Crate!", "+1 Hint, +1 Undo & +1 Line Clearer!")
    }

    fun grantBooster(type: PowerUpType, count: Int = 1) {
        updateAndSave { s ->
            val cur = s.inventory[type] ?: 0
            s.copy(inventory = s.inventory + (type to (cur + count)))
        }
    }

    fun consumeBooster(type: PowerUpType): Boolean {
        val cur = _state.value.inventory[type] ?: 0
        if (cur <= 0) return false
        updateAndSave { s ->
            s.copy(inventory = s.inventory + (type to (cur - 1)))
        }
        return true
    }

    fun unlockOrSelectTheme(theme: ThemeItem) {
        val s = _state.value
        if (theme.id in s.unlockedThemeIds) {
            updateAndSave { st ->
                st.copy(selectedThemeByGame = st.selectedThemeByGame + (theme.gameId to theme.id))
            }
            audio.click()
            pushToast("Theme Applied", theme.name)
            return
        }
        val ok = when {
            theme.diamondCost > 0 -> spendDiamonds(theme.diamondCost)
            theme.coinCost > 0 -> spendCoins(theme.coinCost)
            else -> true
        }
        if (ok) {
            updateAndSave { st ->
                st.copy(
                    unlockedThemeIds = st.unlockedThemeIds + theme.id,
                    selectedThemeByGame = st.selectedThemeByGame + (theme.gameId to theme.id)
                )
            }
            audio.victory()
            pushToast("Theme Unlocked!", theme.name)
        }
    }

    fun claimDailyReward() {
        val today = EconomyLogic.getTodayKey()
        val s = _state.value
        if (s.lastDailyClaimKey == today) {
            pushToast("Already Claimed", "Come back tomorrow!", isError = true)
            return
        }
        val nextDay = EconomyLogic.getNextStreakDay(s.dailyStreakDay)
        val slot = GameCatalog.DAILY_REWARDS.firstOrNull { it.day == nextDay } ?: GameCatalog.DAILY_REWARDS.first()
        val mult = EconomyLogic.getStreakCoinMultiplier(s.dailyClaimedCount + 1)
        val coinsAwarded = kotlin.math.round(slot.coins * mult).toInt()
        updateAndSave { st ->
            st.copy(
                coins = st.coins + coinsAwarded,
                diamonds = st.diamonds + slot.diamonds,
                dailyStreakDay = nextDay,
                lastDailyClaimKey = today,
                dailyClaimedCount = st.dailyClaimedCount + 1
            )
        }
        audio.victory()
        val multTag = if (mult > 1.0) " (${mult}x streak)" else ""
        pushToast("Day $nextDay Claimed!$multTag", "+$coinsAwarded Coins" + if (slot.diamonds > 0) " + ${slot.diamonds} Gems" else "")
    }

    fun openMysteryBox(viaAd: Boolean = false) {
        val today = EconomyLogic.getTodayKey()
        val s = _state.value
        if (!viaAd && s.lastMysteryBoxKey == today) {
            requestRewardedAd("Lucky Mystery Box", "Open Bonus Mystery Box") {
                grantMysteryBoxReward(markDaily = false)
            }
            return
        }
        grantMysteryBoxReward(markDaily = !viaAd)
    }

    private fun grantMysteryBoxReward(markDaily: Boolean) {
        val reward = EconomyLogic.rollMysteryBox()
        val today = EconomyLogic.getTodayKey()
        updateAndSave { st ->
            val nextInv = if (reward.grantHint) {
                st.inventory + (PowerUpType.HINT to ((st.inventory[PowerUpType.HINT] ?: 0) + 1))
            } else st.inventory
            st.copy(
                coins = st.coins + reward.coins,
                diamonds = st.diamonds + reward.diamonds,
                inventory = nextInv,
                lastMysteryBoxKey = if (markDaily) today else st.lastMysteryBoxKey
            )
        }
        audio.mysteryFanfare()
        pushToast("Mystery Box Opened!", reward.label)
    }

    fun markSpinUsedToday() {
        updateAndSave { it.copy(lastSpinDayKey = EconomyLogic.getTodayKey()) }
    }

    fun claimAchievement(item: AchievementItem) {
        if (item.id in _state.value.claimedAchievements) return
        if (achievementProgress(item) < item.target) return
        updateAndSave { st ->
            st.copy(claimedAchievements = st.claimedAchievements + item.id)
        }
        addCoins(item.coinReward)
        addDiamonds(item.diamondReward)
        addXp(item.xpReward)
        audio.victory()
        pushToast("Achievement Claimed!", item.title)
    }

    fun achievementProgress(item: AchievementItem): Int {
        val s = _state.value
        return when (item.metric) {
            "totalGamesPlayed" -> s.totalGamesPlayed
            "totalLinesCleared" -> s.totalLinesCleared
            "stagesCompleted" -> s.stageProgress.values.sumOf { m -> m.values.count { it.completed } }
            "distinctGamesPlayed" -> s.playedGames.size
            "adsWatched" -> s.adsWatchedTotal
            "themesUnlocked" -> (s.unlockedThemeIds.size - GameCatalog.GAMES.size).coerceAtLeast(0)
            "accountLevel" -> EconomyLogic.getLevelInfo(s.xp).level
            else -> 0
        }
    }

    private fun normalizedDailyState(s: PersistedState): PersistedState {
        val today = EconomyLogic.getTodayKey()
        return if (s.dailyQuestDateKey == today) s else s.copy(
            dailyQuestDateKey = today,
            dailyGamesPlayed = 0,
            dailyLinesCleared = 0,
            dailySortLevelsWon = 0,
            claimedDailyQuestIds = emptySet()
        )
    }

    fun dailyQuestProgress(quest: DailyQuest): Int {
        val s = normalizedDailyState(_state.value)
        return when (quest.metric) {
            "dailyGames" -> s.dailyGamesPlayed
            "dailyLines" -> s.dailyLinesCleared
            "dailySortLevels" -> s.dailySortLevelsWon
            else -> 0
        }
    }

    fun claimDailyQuest(quest: DailyQuest) {
        val today = EconomyLogic.getTodayKey()
        val s = normalizedDailyState(_state.value)
        if (quest.id in s.claimedDailyQuestIds) return
        if (dailyQuestProgress(quest) < quest.target) return
        updateAndSave { prev ->
            val cur = normalizedDailyState(prev)
            cur.copy(
                dailyQuestDateKey = today,
                claimedDailyQuestIds = cur.claimedDailyQuestIds + quest.id
            )
        }
        addCoins(quest.coinReward)
        addDiamonds(quest.diamondReward)
        addXp(45)
        audio.victory()
        pushToast("Quest Complete!", "+${quest.coinReward} Coins" + if (quest.diamondReward > 0) " + ${quest.diamondReward} Gem" else "")
    }

    fun countClaimableQuests(): Int {
        val s = normalizedDailyState(_state.value)
        return GameCatalog.DAILY_QUESTS.count { q ->
            q.id !in s.claimedDailyQuestIds && dailyQuestProgress(q) >= q.target
        }
    }

    // --- Game Result Recording & Automatic Interstitial every 3–4 games ---
    fun recordGameVictory(
        gameId: GameId,
        stage: Int,
        score: Int,
        stars: Int,
        coinsEarned: Int,
        xpEarned: Int,
        linesCleared: Int = 0
    ) {
        audio.victory()
        val prevBest = _state.value.bestScores[gameId] ?: 0
        val newBest = maxOf(prevBest, score)
        var triggerInterstitial = false

        updateAndSave { raw ->
            val s = normalizedDailyState(raw)
            val gameMap = (s.stageProgress[gameId] ?: emptyMap()).toMutableMap()
            val prevRec = gameMap[stage]
            gameMap[stage] = StageRecord(
                stage = stage,
                completed = true,
                bestScore = maxOf(prevRec?.bestScore ?: 0, score),
                stars = maxOf(prevRec?.stars ?: 0, stars.coerceIn(1, 3)),
                plays = (prevRec?.plays ?: 0) + 1
            )
            val gamesCount = s.gamesSinceLastInterstitial + 1
            val shouldShowAd = gamesCount >= 3 && (gamesCount >= 4 || Math.random() < 0.5)
            if (shouldShowAd) triggerInterstitial = true
            val sortWin = if (gameId == GameId.WATER_SORT || gameId == GameId.COLOR_SORT) 1 else 0

            s.copy(
                totalGamesPlayed = s.totalGamesPlayed + 1,
                totalWins = s.totalWins + 1,
                totalLinesCleared = s.totalLinesCleared + linesCleared,
                dailyGamesPlayed = s.dailyGamesPlayed + 1,
                dailyLinesCleared = s.dailyLinesCleared + linesCleared,
                dailySortLevelsWon = s.dailySortLevelsWon + sortWin,
                currentArrowStage = if (gameId == GameId.ARROW_PUZZLE) maxOf(s.currentArrowStage, stage + 1) else s.currentArrowStage,
                currentBlockStage = if (gameId == GameId.BLOCK) maxOf(s.currentBlockStage, stage + 1) else s.currentBlockStage,
                currentWaterSortLevel = if (gameId == GameId.WATER_SORT) maxOf(s.currentWaterSortLevel, stage + 1).coerceAtMost(520) else s.currentWaterSortLevel,
                bestScores = s.bestScores + (gameId to newBest),
                stageProgress = s.stageProgress + (gameId to gameMap),
                playedGames = s.playedGames + gameId,
                coins = s.coins + coinsEarned,
                gamesSinceLastInterstitial = if (shouldShowAd) 0 else gamesCount
            )
        }
        addXp(xpEarned)

        val meta = GameCatalog.GAME_BY_ID[gameId]
        _victory.value = VictoryPayload(
            gameId = gameId,
            stage = stage,
            title = "${meta?.name ?: "Puzzle"} Level $stage Clear!",
            score = score,
            bestScore = newBest,
            stars = stars.coerceIn(1, 3),
            coinsEarned = coinsEarned,
            xpEarned = xpEarned,
            hasNextStage = stage < (meta?.stageCount ?: 9999)
        )

        if (triggerInterstitial) {
            adManager.showInterstitial(hostActivity)
        }
    }

    fun claimDoubleReward() {
        val v = _victory.value ?: return
        if (v.bonusClaimed) return
        requestRewardedAd("Victory – 2X Bonus", "2X Coins (${v.coinsEarned} bonus)") {
            addCoins(v.coinsEarned, "2X Victory Bonus")
            addXp(v.xpEarned / 2)
            _victory.update { it?.copy(bonusClaimed = true) }
        }
    }

    fun claimTripleRewardStep() {
        val v = _victory.value ?: return
        if (v.bonusClaimed) return
        val nextStep = v.tripleAdsWatched + 1
        requestRewardedAd(
            placement = "Victory – 3X Reward (Ad $nextStep/2)",
            rewardLabel = if (nextStep >= 2) "Unlock 3X Coins & XP!" else "Progress 1/2 toward 3X"
        ) {
            if (nextStep >= 2) {
                addCoins(v.coinsEarned * 2, "3X Victory Bonus")
                addXp(v.xpEarned)
                _victory.update { it?.copy(bonusClaimed = true, tripleAdsWatched = 2) }
            } else {
                _victory.update { it?.copy(tripleAdsWatched = 1) }
                pushToast("Ad 1/2 Complete!", "Watch 1 more ad to unlock 3X Reward.")
            }
        }
    }

    fun dismissVictory() {
        _victory.value = null
    }

    // --- Rewarded Ads (Start.io Production SDK) ---
    fun requestRewardedAd(placement: String, rewardLabel: String, onVerified: () -> Unit) {
        val activity = hostActivity
        adManager.showRewarded(activity) { shown, rewarded, errorHint ->
            if (shown) {
                if (rewarded) {
                    updateAndSave { it.copy(adsWatchedTotal = it.adsWatchedTotal + 1) }
                    audio.rewardSound()
                    onVerified()
                    pushToast("Reward Earned", rewardLabel)
                } else {
                    pushToast("Ad Closed Early", "Watch the full ad to earn your reward.", isError = true)
                }
            } else {
                pushToast("Ad Unavailable", errorHint ?: "No production ad available right now.", isError = true)
            }
        }
    }

    // --- Settings & Custom Device Logo Upload ---
    fun updateSettings(transform: (PlayerSettings) -> PlayerSettings) {
        updateAndSave { s ->
            val nextSettings = transform(s.settings).copy(language = "English")
            syncAudioSettings(nextSettings)
            if (nextSettings.consentGranted != s.settings.consentGranted) {
                adManager.updateConsent(nextSettings.consentGranted)
            }
            s.copy(settings = nextSettings)
        }
    }

    fun saveCustomLogoFromUri(uri: Uri) {
        val ctx = getApplication<Application>()
        runCatching {
            ctx.contentResolver.openInputStream(uri)?.use { stream ->
                val raw = BitmapFactory.decodeStream(stream) ?: return
                val size = 256
                val scaled = Bitmap.createScaledBitmap(raw, size, size, true)
                val outFile = File(ctx.filesDir, "custom_logo.jpg")
                FileOutputStream(outFile).use { fos ->
                    scaled.compress(Bitmap.CompressFormat.JPEG, 88, fos)
                }
                updateSettings { it.copy(customLogoPath = outFile.absolutePath) }
                pushToast("Custom Logo Saved!", "Shown on Loading, Home & Profile.")
            }
        }.onFailure {
            pushToast("Could not load image", "Please choose another photo.", isError = true)
        }
    }

    fun resetCustomLogo() {
        val path = _state.value.settings.customLogoPath
        if (path.isNotBlank()) runCatching { File(path).delete() }
        updateSettings { it.copy(customLogoPath = "") }
        pushToast("Logo Reset", "Using Royal Crown Z emblem.")
    }

    fun resetAllProgress() {
        val fresh = repo.reset()
        _state.value = fresh
        syncAudioSettings(fresh.settings)
        pushToast("Progress Reset", "All local data cleared.")
    }

    fun openLegal(type: LegalType) = navigate(ScreenRoute.Legal(type))

    override fun onCleared() {
        networkMonitor.stop()
        adManager.clearCallbacks()
        audio.release()
        super.onCleared()
    }
}
