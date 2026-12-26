package com.zyntrapuzzles.company.model

enum class GameId(val id: String) {
    BLOCK("block"),
    SUDOKU("sudoku"),
    GAME_2048("2048"),
    WATER_SORT("water-sort"),
    NUMBER_PUZZLE("number-puzzle"),
    MATCH_3("match-3"),
    JIGSAW("jigsaw"),
    MAZE("maze"),
    MEMORY("memory"),
    WORD_SEARCH("word-search"),
    CONNECT_DOTS("connect-dots"),
    UNBLOCK("unblock"),
    ROPE("rope"),
    PIPE_CONNECT("pipe-connect"),
    COLOR_SORT("color-sort"),
    MAHJONG("mahjong"),
    HEXA_PUZZLE("hexa-puzzle"),
    PATTERN_MASTER("pattern-master"),
    TILE_MATCH("tile-match"),
    NUMBER_CONNECT("number-connect"),
    ARROW_PUZZLE("arrow-puzzle");

    companion object {
        fun fromId(raw: String): GameId = entries.firstOrNull { it.id == raw } ?: BLOCK
    }
}

sealed interface ScreenRoute {
    data object Loading : ScreenRoute
    data object Home : ScreenRoute
    data class Game(val gameId: GameId, val stage: Int = 1) : ScreenRoute
    data object Market : ScreenRoute
    data class Levels(val gameId: GameId = GameId.BLOCK) : ScreenRoute
    data object WaterSortLevels : ScreenRoute
    data class ThemeShop(val gameId: GameId = GameId.BLOCK) : ScreenRoute
    data object CoinCenter : ScreenRoute
    data object DiamondCenter : ScreenRoute
    data object DailyRewards : ScreenRoute
    data object SpinWheel : ScreenRoute
    data object Achievements : ScreenRoute
    data object Profile : ScreenRoute
    data object Settings : ScreenRoute
    data class Legal(val type: LegalType) : ScreenRoute
}

enum class LegalType(val title: String) {
    PRIVACY("Privacy Policy"),
    TERMS("Terms & Conditions"),
    HELP("Help & Support"),
    ABOUT("About Us")
}

enum class PowerUpType(val key: String, val label: String, val coinCost: Int, val description: String) {
    HINT("hint", "Smart Hint", 100, "Highlights the strongest legal move."),
    UNDO("undo", "Undo Move", 150, "Reverts your most recent turn."),
    EXTRA_MOVES("extraMoves", "Extra Moves", 250, "Adds +5 extra moves where supported."),
    BOMB_CLEAR("bombClear", "Line Clearer", 200, "Clears the 2 fullest lines in Block Puzzle."),
    SHUFFLE("shuffle", "Fresh Tray", 200, "Deals 3 brand-new block pieces immediately.")
}

data class GameMeta(
    val id: GameId,
    val name: String,
    val tagline: String,
    val category: String,
    val accentHex: Long,
    val topBgHex: Long,
    val bottomBgHex: Long,
    val usesTimer: Boolean,
    val defaultDifficulty: String,
    val stageCount: Int,
    val baseCoinReward: Int,
    val baseXpReward: Int,
    val isNew: Boolean = false
)

data class ThemeItem(
    val id: String,
    val gameId: GameId,
    val name: String,
    val tier: String,
    val description: String,
    val topBgHex: Long,
    val bottomBgHex: Long,
    val boardBgHex: Long,
    val accentHex: Long,
    val secondaryHex: Long,
    val paletteHexes: List<Long>,
    val coinCost: Int = 0,
    val diamondCost: Int = 0
)

data class DailyRewardSlot(
    val day: Int,
    val coins: Int,
    val diamonds: Int,
    val label: String,
    val isGrandChest: Boolean = false
)

data class AchievementItem(
    val id: String,
    val title: String,
    val description: String,
    val target: Int,
    val coinReward: Int,
    val diamondReward: Int,
    val xpReward: Int,
    val metric: String
)

data class DailyQuest(
    val id: String,
    val title: String,
    val description: String,
    val target: Int,
    val coinReward: Int,
    val diamondReward: Int,
    val metric: String
)

data class SpinSegment(
    val label: String,
    val colorHex: Long,
    val type: String, // coins, gems, hint, undo
    val amount: Int
)

data class StageRecord(
    val stage: Int,
    val completed: Boolean = false,
    val bestScore: Int = 0,
    val stars: Int = 0,
    val plays: Int = 0
)

data class PlayerSettings(
    val musicEnabled: Boolean = true,
    val sfxEnabled: Boolean = true,
    val musicVolume: Float = 0.55f,
    val sfxVolume: Float = 0.85f,
    val hapticsEnabled: Boolean = true,
    val notificationsEnabled: Boolean = true,
    val graphicsQuality: String = "High", // Low, Balanced, High
    val language: String = "English",
    val consentGranted: Boolean = true,
    val playerName: String = "Vault Tactician",
    val avatarId: String = "royal", // royal, crown
    val avatarFrame: String = "royal", // royal, gold, emerald, cyber
    val customLogoPath: String = ""
)

data class PersistedState(
    val xp: Int = 0,
    val coins: Int = 100,
    val diamonds: Int = 5,
    val selectedGameId: GameId = GameId.WATER_SORT,
    val totalGamesPlayed: Int = 0,
    val totalWins: Int = 0,
    val totalLinesCleared: Int = 0,
    val bestScores: Map<GameId, Int> = emptyMap(),
    val stageProgress: Map<GameId, Map<Int, StageRecord>> = emptyMap(),
    val currentBlockStage: Int = 1,
    val currentWaterSortLevel: Int = 1,
    val currentArrowStage: Int = 1,
    val unlockedThemeIds: Set<String> = emptySet(),
    val selectedThemeByGame: Map<GameId, String> = emptyMap(),
    val inventory: Map<PowerUpType, Int> = mapOf(
        PowerUpType.HINT to 2,
        PowerUpType.UNDO to 1,
        PowerUpType.EXTRA_MOVES to 1,
        PowerUpType.BOMB_CLEAR to 1,
        PowerUpType.SHUFFLE to 1
    ),
    val adsWatchedTotal: Int = 0,
    val gamesSinceLastInterstitial: Int = 0,
    val dailyStreakDay: Int = 0,
    val lastDailyClaimKey: String = "",
    val dailyClaimedCount: Int = 0,
    val lastSpinDayKey: String = "",
    val lastMysteryBoxKey: String = "",
    val lastFlashDealDateKey: String = "",
    val dailyQuestDateKey: String = "",
    val dailyGamesPlayed: Int = 0,
    val dailyLinesCleared: Int = 0,
    val dailySortLevelsWon: Int = 0,
    val claimedDailyQuestIds: Set<String> = emptySet(),
    val claimedAchievements: Set<String> = emptySet(),
    val playedGames: Set<GameId> = emptySet(),
    val youtubeBonusClaimed: Boolean = false,
    val settings: PlayerSettings = PlayerSettings()
)

data class ToastNotice(
    val id: Long,
    val title: String,
    val subtitle: String = "",
    val isError: Boolean = false
)

data class VictoryPayload(
    val gameId: GameId,
    val stage: Int,
    val title: String,
    val score: Int,
    val bestScore: Int,
    val stars: Int,
    val coinsEarned: Int,
    val xpEarned: Int,
    val hasNextStage: Boolean = true,
    val bonusClaimed: Boolean = false,
    val tripleAdsWatched: Int = 0
)
