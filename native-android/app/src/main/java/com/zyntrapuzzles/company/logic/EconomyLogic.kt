package com.zyntrapuzzles.company.logic

import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.StageRecord
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import kotlin.math.floor
import kotlin.math.log10
import kotlin.math.max
import kotlin.math.min
import kotlin.math.roundToInt
import kotlin.math.sqrt

data class LevelInfo(
    val level: Int,
    val currentLevelXp: Int,
    val xpForNextLevel: Int,
    val progressFraction: Float
)

data class EndlessLevelSpec(
    val level: Int,
    val title: String,
    val difficulty: String,
    val milestoneLabel: String?,
    val targetScore: Int,
    val coinReward: Int,
    val xpReward: Int,
    val starThresholds: Triple<Int, Int, Int>
)

object EconomyLogic {
    private val BIOMES = listOf("Starlight", "Amethyst", "Sapphire", "Solar", "Emerald", "Crimson", "Nebula", "Glacial", "Obsidian", "Aurora")
    private val NOUNS = listOf("Sanctum", "Bridge", "Bastion", "Spire", "Courtyard", "Citadel", "Vault", "Cascade", "Crown", "Horizon")

    fun xpRequiredForLevel(level: Int): Int = 180 + (max(1, level) - 1) * 90

    fun getLevelInfo(totalXp: Int): LevelInfo {
        var remaining = max(0, totalXp)
        var level = 1
        var needed = xpRequiredForLevel(level)
        while (remaining >= needed) {
            remaining -= needed
            level++
            needed = xpRequiredForLevel(level)
        }
        return LevelInfo(level, remaining, needed, (remaining.toFloat() / needed.toFloat()).coerceIn(0f, 1f))
    }

    fun getTodayKey(date: Date = Date()): String =
        SimpleDateFormat("yyyy-MM-dd", Locale.US).format(date)

    fun getNextStreakDay(current: Int): Int = if (current >= 7) 1 else max(1, current + 1)

    fun getEndlessDifficulty(level: Int): String = when {
        level <= 10 -> "Easy"
        level <= 30 -> "Normal"
        level <= 80 -> "Medium"
        level <= 200 -> "Hard"
        level <= 500 -> "Expert"
        level <= 1500 -> "Legendary"
        else -> "Extreme"
    }

    fun getMilestoneLabel(level: Int): String? = when {
        level % 100 == 0 -> "Legendary Challenge"
        level % 50 == 0 -> "Boss Puzzle"
        level % 25 == 0 -> "Rare Reward Stage"
        level % 10 == 0 -> "Special Challenge"
        else -> null
    }

    fun generateEndlessLevel(level: Int): EndlessLevelSpec {
        val safe = max(1, level)
        val difficulty = getEndlessDifficulty(safe)
        val milestone = getMilestoneLabel(safe)
        val bonus = when {
            safe % 100 == 0 -> 3.0
            safe % 50 == 0 -> 2.4
            safe % 25 == 0 -> 1.8
            safe % 10 == 0 -> 1.4
            else -> 1.0
        }
        val bIdx = ((safe * 31) % BIOMES.size + BIOMES.size) % BIOMES.size
        val nIdx = ((safe * 17) % NOUNS.size + NOUNS.size) % NOUNS.size
        val target = ((260 + safe * 20 + sqrt(safe.toDouble()) * 115) * if (safe % 50 == 0) 1.2 else 1.0).roundToInt()
        val coins = ((12 + min(24, floor(sqrt(safe.toDouble()) * 2.2).toInt())) * bonus).roundToInt()
        val xp = ((55 + min(180, floor(sqrt(safe.toDouble()) * 12).toInt())) * bonus).roundToInt()
        return EndlessLevelSpec(
            level = safe,
            title = "${BIOMES[bIdx]} ${NOUNS[nIdx]}",
            difficulty = difficulty,
            milestoneLabel = milestone,
            targetScore = target,
            coinReward = coins,
            xpReward = xp,
            starThresholds = Triple(target, (target * 1.45).roundToInt(), target * 2)
        )
    }

    fun getStreakCoinMultiplier(streakDays: Int): Double = when {
        streakDays >= 6 -> 1.5
        streakDays >= 3 -> 1.25
        else -> 1.0
    }

    data class MysteryBoxReward(val label: String, val coins: Int, val diamonds: Int, val grantHint: Boolean)

    fun rollMysteryBox(roll: Double = Math.random()): MysteryBoxReward = when {
        roll < 0.45 -> MysteryBoxReward("25 Bonus Coins", coins = 25, diamonds = 0, grantHint = false)
        roll < 0.72 -> MysteryBoxReward("45 Coins + 1 Gem", coins = 45, diamonds = 1, grantHint = false)
        roll < 0.90 -> MysteryBoxReward("1 Free Smart Hint + 15 Coins", coins = 15, diamonds = 0, grantHint = true)
        else -> MysteryBoxReward("Jackpot! 75 Coins + 3 Gems", coins = 75, diamonds = 3, grantHint = false)
    }

    fun getPlayerTitle(totalStars: Int, level: Int): String = when {
        totalStars >= 500 || level >= 50 -> "Cosmic Architect"
        totalStars >= 250 || level >= 30 -> "Legendary Solver"
        totalStars >= 100 || level >= 18 -> "Grand Strategist"
        totalStars >= 40 || level >= 10 -> "Brain Master"
        totalStars >= 15 || level >= 5 -> "Puzzle Adept"
        else -> "Puzzle Rookie"
    }

    fun totalStars(stageProgress: Map<GameId, Map<Int, StageRecord>>): Int =
        stageProgress.values.sumOf { m -> m.values.sumOf { it.stars.coerceIn(0, 3) } }

    fun complexityFactor(level: Int): Double = 1.0 + log10(level.toDouble() + 1.0) * 1.45
}
