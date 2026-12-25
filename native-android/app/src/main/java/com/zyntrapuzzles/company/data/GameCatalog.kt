package com.zyntrapuzzles.company.data

import com.zyntrapuzzles.company.model.AchievementItem
import com.zyntrapuzzles.company.model.DailyQuest
import com.zyntrapuzzles.company.model.DailyRewardSlot
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.GameMeta
import com.zyntrapuzzles.company.model.SpinSegment
import com.zyntrapuzzles.company.model.ThemeItem

object GameCatalog {

    val GAMES: List<GameMeta> = listOf(
        GameMeta(GameId.ARROW_PUZZLE, "Arrow Puzzle", "Clear blocked arrows with 3 lives", "Logic", 0xFF06B6D4, 0xFF0B2942, 0xFF050F1E, false, "Easy", 9999, 20, 80, isNew = true),
        GameMeta(GameId.BLOCK, "Block Puzzle", "10×10 real drag & drop + XP", "Puzzle", 0xFFA855F7, 0xFF1B1140, 0xFF0D0822, false, "Easy", 9999, 16, 65),
        GameMeta(GameId.WATER_SORT, "Water Sort", "Pour hues into pure flasks", "Logic", 0xFF22D3EE, 0xFF0D2F42, 0xFF07131E, false, "Easy", 520, 14, 60),
        GameMeta(GameId.SUDOKU, "Sudoku", "9×9 logic grid mastery", "Logic", 0xFF38BDF8, 0xFF102542, 0xFF081224, true, "Medium", 9999, 22, 85),
        GameMeta(GameId.GAME_2048, "2048", "Merge tiles to reach 2048", "Brain", 0xFFF59E0B, 0xFF33200F, 0xFF140C06, false, "Medium", 9999, 18, 70),
        GameMeta(GameId.COLOR_SORT, "Color Sort", "Stack matching orbs in tubes", "Logic", 0xFFA78BFA, 0xFF251E4D, 0xFF0D0A1F, false, "Easy", 520, 14, 60),
        GameMeta(GameId.NUMBER_PUZZLE, "Number Puzzle", "Slide tiles into order", "Board", 0xFF818CF8, 0xFF1F2454, 0xFF0B0D24, true, "Easy", 9999, 14, 60),
        GameMeta(GameId.MATCH_3, "Match 3", "Swap glowing gems & combos", "Arcade", 0xFFF43F5E, 0xFF3B1332, 0xFF150714, false, "Easy", 9999, 18, 75),
        GameMeta(GameId.JIGSAW, "Jigsaw", "Assemble royal mosaic tiles", "Puzzle", 0xFFFBBF24, 0xFF302210, 0xFF140E07, true, "Easy", 9999, 15, 65),
        GameMeta(GameId.MAZE, "Maze", "Navigate glowing labyrinths", "Arcade", 0xFF10B981, 0xFF0D362C, 0xFF061813, true, "Medium", 9999, 15, 65),
        GameMeta(GameId.MEMORY, "Memory Cards", "Flip & pair royal relics", "Brain", 0xFFEC4899, 0xFF3B143D, 0xFF140617, true, "Easy", 9999, 14, 55),
        GameMeta(GameId.WORD_SEARCH, "Word Search", "Find hidden words in grids", "Brain", 0xFF34D399, 0xFF103330, 0xFF071717, true, "Easy", 9999, 16, 65),
        GameMeta(GameId.CONNECT_DOTS, "Connect Dots", "Link pairs without crossing", "Logic", 0xFF60A5FA, 0xFF132952, 0xFF071124, false, "Medium", 9999, 16, 65),
        GameMeta(GameId.UNBLOCK, "Unblock Puzzle", "Free the golden core block", "Logic", 0xFFFB923C, 0xFF3D2112, 0xFF170B06, false, "Medium", 9999, 18, 70),
        GameMeta(GameId.ROPE, "Rope Puzzle", "Untangle every crossing line", "Logic", 0xFFC084FC, 0xFF2E1848, 0xFF10081C, true, "Hard", 9999, 20, 80),
        GameMeta(GameId.PIPE_CONNECT, "Pipe Connect", "Rotate conduits to flow energy", "Puzzle", 0xFF2DD4BF, 0xFF10323A, 0xFF061519, true, "Medium", 9999, 16, 70),
        GameMeta(GameId.MAHJONG, "Mahjong", "Match open imperial tiles", "Board", 0xFFFACC15, 0xFF193825, 0xFF08150E, true, "Hard", 9999, 22, 85),
        GameMeta(GameId.HEXA_PUZZLE, "Hexa Puzzle", "Blast matching honeycomb clusters", "Puzzle", 0xFFF59E0B, 0xFF3B240B, 0xFF140C05, false, "Easy", 9999, 18, 75, isNew = true),
        GameMeta(GameId.PATTERN_MASTER, "Pattern Master", "Echo light & sound sequences", "Brain", 0xFF38BDF8, 0xFF0D2B52, 0xFF061224, false, "Medium", 9999, 20, 80, isNew = true),
        GameMeta(GameId.TILE_MATCH, "Tile Match", "Match 3 gem tiles in the tray", "Board", 0xFFE879F9, 0xFF3D1547, 0xFF14071A, false, "Medium", 9999, 20, 85, isNew = true),
        GameMeta(GameId.NUMBER_CONNECT, "Number Connect", "Chain 1 → 2 → 3 across grids", "Brain", 0xFF34D399, 0xFF0C362E, 0xFF051714, true, "Easy", 9999, 16, 70, isNew = true)
    )

    val GAME_BY_ID: Map<GameId, GameMeta> = GAMES.associateBy { it.id }

    val CATEGORIES: List<String> = listOf("All", "New", "Puzzle", "Logic", "Board", "Brain", "Arcade")

    val DAILY_REWARDS: List<DailyRewardSlot> = listOf(
        DailyRewardSlot(1, 20, 0, "20 Coins"),
        DailyRewardSlot(2, 30, 1, "30 Coins + 1 Gem"),
        DailyRewardSlot(3, 40, 0, "40 Coins"),
        DailyRewardSlot(4, 55, 2, "55 Coins + 2 Gems"),
        DailyRewardSlot(5, 75, 0, "75 Coins"),
        DailyRewardSlot(6, 100, 3, "100 Coins + 3 Gems"),
        DailyRewardSlot(7, 180, 6, "Grand Chest", isGrandChest = true)
    )

    val SPIN_SEGMENTS: List<SpinSegment> = listOf(
        SpinSegment("15 Coins", 0xFF2563EB, "coins", 15),
        SpinSegment("1 Hint", 0xFF7C3AED, "hint", 1),
        SpinSegment("35 Coins", 0xFFD97706, "coins", 35),
        SpinSegment("1 Gem", 0xFF0891B2, "gems", 1),
        SpinSegment("25 Coins", 0xFF059669, "coins", 25),
        SpinSegment("1 Undo", 0xFFDB2777, "undo", 1),
        SpinSegment("80 Jackpot", 0xFFEAB308, "coins", 80),
        SpinSegment("2 Gems", 0xFF4F46E5, "gems", 2)
    )

    val ACHIEVEMENTS: List<AchievementItem> = listOf(
        AchievementItem("ach-first-game", "First Spark", "Play your first puzzle game.", 1, 25, 1, 40, "totalGamesPlayed"),
        AchievementItem("ach-lines-10", "Line Breaker", "Clear 10 lines in Block Puzzle.", 10, 45, 2, 80, "totalLinesCleared"),
        AchievementItem("ach-lines-50", "Grand Architect", "Clear 50 lines in Block Puzzle.", 50, 120, 4, 180, "totalLinesCleared"),
        AchievementItem("ach-stages-3", "Rising Tactician", "Complete 3 puzzle stages.", 3, 55, 2, 95, "stagesCompleted"),
        AchievementItem("ach-variety-5", "Vault Explorer", "Play 5 different games.", 5, 75, 3, 120, "distinctGamesPlayed"),
        AchievementItem("ach-ads-5", "Bonus Collector", "Complete 5 rewarded ads.", 5, 60, 2, 80, "adsWatched"),
        AchievementItem("ach-themes-3", "Theme Curator", "Unlock 3 themes in the shop.", 3, 90, 4, 110, "themesUnlocked"),
        AchievementItem("ach-level-3", "Seasoned Player", "Reach Account Level 3.", 3, 100, 5, 0, "accountLevel")
    )

    val DAILY_QUESTS: List<DailyQuest> = listOf(
        DailyQuest("dq-play-2", "Daily Warmup", "Complete any 2 puzzle games today.", 2, 25, 1, "dailyGames"),
        DailyQuest("dq-lines-4", "Line Architect", "Clear 4 lines in Block Puzzle today.", 4, 30, 0, "dailyLines"),
        DailyQuest("dq-sort-2", "Elixir Alchemist", "Finish 2 Water or Color Sort levels today.", 2, 35, 1, "dailySortLevels")
    )

    val THEMES: List<ThemeItem> = buildList {
        add(ThemeItem("block-neon-purple", GameId.BLOCK, "Neon Purple", "Common", "Amethyst crystal sheen on obsidian stone.", 0xFF1B1140, 0xFF0D0822, 0xFF0D0920, 0xFFA855F7, 0xFF38BDF8, listOf(0xFFA855F7, 0xFF38BDF8, 0xFFF59E0B, 0xFF10B981, 0xFFEC4899, 0xFF6366F1), 0, 0))
        add(ThemeItem("block-royal-gold", GameId.BLOCK, "Royal Gold", "Premium", "Burnished bullion tiles with obsidian trim.", 0xFF2D1E07, 0xFF0F0902, 0xFF140D04, 0xFFFBBF24, 0xFFD97706, listOf(0xFFFACC15, 0xFFF59E0B, 0xFFEA580C, 0xFFFDE047, 0xFFB45309, 0xFFFB923C), 0, 35))
        add(ThemeItem("block-cyber-blue", GameId.BLOCK, "Cyber Blue", "Common", "Electric sapphire facets over slate conduits.", 0xFF0B2447, 0xFF061024, 0xFF071328, 0xFF38BDF8, 0xFF06B6D4, listOf(0xFF38BDF8, 0xFF22D3EE, 0xFF60A5FA, 0xFF818CF8, 0xFF0EA5E9, 0xFF2DD4BF), 350, 0))
        add(ThemeItem("block-emerald-forest", GameId.BLOCK, "Emerald Forest", "Common", "Jade canopies and amber woodland runes.", 0xFF0A2E22, 0xFF05140F, 0xFF061A14, 0xFF10B981, 0xFF34D399, listOf(0xFF10B981, 0xFF34D399, 0xFF84CC16, 0xFFF59E0B, 0xFF059669, 0xFF2DD4BF), 420, 0))
        add(ThemeItem("water-crystal-glass", GameId.WATER_SORT, "Crystal Glass", "Common", "Clear beveled flasks with jewel elixirs.", 0xFF0D2F42, 0xFF07131E, 0xFF0A1D2C, 0xFF22D3EE, 0xFFA78BFA, listOf(0xFFEC4899, 0xFF06B6D4, 0xFFFACC15, 0xFF22C55E, 0xFF8B5CF6, 0xFFEF4444), 0, 0))
        add(ThemeItem("water-rainbow", GameId.WATER_SORT, "Rainbow Prism", "Common", "Vivid spectrum liquids glowing bright.", 0xFF271847, 0xFF110B24, 0xFF180F30, 0xFFF43F5E, 0xFFFACC15, listOf(0xFFEF4444, 0xFFF59E0B, 0xFFFACC15, 0xFF10B981, 0xFF3B82F6, 0xFFA855F7), 300, 0))
        add(ThemeItem("water-galaxy", GameId.WATER_SORT, "Nebula Glass", "Premium", "Shimmering cosmic elixirs in star-glass.", 0xFF1B0C3B, 0xFF070214, 0xFF120926, 0xFFC084FC, 0xFF38BDF8, listOf(0xFFC084FC, 0xFF6366F1, 0xFF38BDF8, 0xFFF472B6, 0xFFFBBF24, 0xFF818CF8), 0, 28))
        add(ThemeItem("sudoku-midnight", GameId.SUDOKU, "Midnight Blue", "Common", "Deep navy slate with luminous ice digits.", 0xFF0B1936, 0xFF050C1D, 0xFF0F2145, 0xFF38BDF8, 0xFF7DD3FC, listOf(0xFF7DD3FC, 0xFF38BDF8), 0, 0))
        add(ThemeItem("sudoku-royal-gold", GameId.SUDOKU, "Royal Obsidian", "Rare", "Obsidian matte board with gold leaf digits.", 0xFF171411, 0xFF080706, 0xFF141210, 0xFFFBBF24, 0xFFF59E0B, listOf(0xFFFBBF24, 0xFFF59E0B), 0, 20))
        add(ThemeItem("2048-neon", GameId.GAME_2048, "Neon Numbers", "Common", "Electric royal indigo tiles.", 0xFF1B1140, 0xFF09051A, 0xFF130D2C, 0xFFA855F7, 0xFF22D3EE, listOf(0xFF3B82F6, 0xFF6366F1, 0xFF8B5CF6, 0xFFA855F7, 0xFFEC4899, 0xFFF59E0B), 0, 0))
        add(ThemeItem("2048-gold", GameId.GAME_2048, "Golden Numbers", "Premium", "Forged metallic gold number plates.", 0xFF2B1D07, 0xFF0D0802, 0xFF1C1406, 0xFFFBBF24, 0xFFF59E0B, listOf(0xFF78350F, 0xFFB45309, 0xFFD97706, 0xFFF59E0B, 0xFFFBBF24, 0xFFFDE047), 0, 25))

        // Default free + emerald + gold themes for remaining games
        GAMES.filter { g -> g.id !in setOf(GameId.BLOCK, GameId.WATER_SORT, GameId.SUDOKU, GameId.GAME_2048) }.forEach { game ->
            add(ThemeItem("${game.id.id}-classic", game.id, "Royal Classic", "Common", "${game.name}: signature Zyntra amethyst trim.", game.topBgHex, game.bottomBgHex, 0xFF120C2A, game.accentHex, 0xFF38BDF8, listOf(game.accentHex, 0xFF38BDF8, 0xFFFBBF24), 0, 0))
            add(ThemeItem("${game.id.id}-emerald", game.id, "Emerald Jade", "Rare", "${game.name}: deep forest jade board.", 0xFF0B2E23, 0xFF04140F, 0xFF08221A, 0xFF10B981, 0xFFFBBF24, listOf(0xFF10B981, 0xFF34D399, 0xFFFBBF24), 300, 0))
        }
    }

    fun themesForGame(gameId: GameId): List<ThemeItem> = THEMES.filter { it.gameId == gameId }
    fun defaultThemeId(gameId: GameId): String = themesForGame(gameId).firstOrNull()?.id ?: ""
}
