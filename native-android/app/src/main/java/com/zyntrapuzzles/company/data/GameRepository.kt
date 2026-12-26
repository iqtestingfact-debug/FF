package com.zyntrapuzzles.company.data

import android.content.Context
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.PersistedState
import com.zyntrapuzzles.company.model.PlayerSettings
import com.zyntrapuzzles.company.model.PowerUpType
import com.zyntrapuzzles.company.model.StageRecord
import org.json.JSONArray
import org.json.JSONObject

class GameRepository(context: Context) {
    private val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun loadState(): PersistedState {
        val raw = prefs.getString(KEY_STATE, null) ?: return createDefaultState()
        return runCatching { decode(JSONObject(raw)) }.getOrElse { createDefaultState() }
    }

    fun saveState(state: PersistedState) {
        prefs.edit().putString(KEY_STATE, encode(state).toString()).apply()
    }

    fun reset(): PersistedState {
        val fresh = createDefaultState()
        saveState(fresh)
        return fresh
    }

    fun createDefaultState(): PersistedState {
        val defaultThemes = GameCatalog.GAMES.mapNotNull { g ->
            GameCatalog.themesForGame(g.id).firstOrNull()?.id
        }.toSet()
        val selected = GameCatalog.GAMES.associate { it.id to GameCatalog.defaultThemeId(it.id) }
        return PersistedState(
            unlockedThemeIds = defaultThemes,
            selectedThemeByGame = selected
        )
    }

    private fun encode(s: PersistedState): JSONObject = JSONObject().apply {
        put("xp", s.xp)
        put("coins", s.coins)
        put("diamonds", s.diamonds)
        put("selectedGameId", s.selectedGameId.id)
        put("totalGamesPlayed", s.totalGamesPlayed)
        put("totalWins", s.totalWins)
        put("totalLinesCleared", s.totalLinesCleared)
        put("currentBlockStage", s.currentBlockStage)
        put("currentWaterSortLevel", s.currentWaterSortLevel)
        put("currentArrowStage", s.currentArrowStage)
        put("adsWatchedTotal", s.adsWatchedTotal)
        put("gamesSinceLastInterstitial", s.gamesSinceLastInterstitial)
        put("dailyStreakDay", s.dailyStreakDay)
        put("lastDailyClaimKey", s.lastDailyClaimKey)
        put("dailyClaimedCount", s.dailyClaimedCount)
        put("lastSpinDayKey", s.lastSpinDayKey)
        put("lastMysteryBoxKey", s.lastMysteryBoxKey)
        put("lastFlashDealDateKey", s.lastFlashDealDateKey)
        put("dailyQuestDateKey", s.dailyQuestDateKey)
        put("dailyGamesPlayed", s.dailyGamesPlayed)
        put("dailyLinesCleared", s.dailyLinesCleared)
        put("dailySortLevelsWon", s.dailySortLevelsWon)
        put("claimedDailyQuestIds", JSONArray(s.claimedDailyQuestIds.toList()))

        put("bestScores", JSONObject().apply {
            s.bestScores.forEach { (k, v) -> put(k.id, v) }
        })
        put("stageProgress", JSONObject().apply {
            s.stageProgress.forEach { (gid, map) ->
                put(gid.id, JSONObject().apply {
                    map.forEach { (stage, rec) ->
                        put(stage.toString(), JSONObject().apply {
                            put("stage", rec.stage)
                            put("completed", rec.completed)
                            put("bestScore", rec.bestScore)
                            put("stars", rec.stars)
                            put("plays", rec.plays)
                        })
                    }
                })
            }
        })
        put("unlockedThemeIds", JSONArray(s.unlockedThemeIds.toList()))
        put("selectedThemeByGame", JSONObject().apply {
            s.selectedThemeByGame.forEach { (k, v) -> put(k.id, v) }
        })
        put("inventory", JSONObject().apply {
            s.inventory.forEach { (k, v) -> put(k.key, v) }
        })
        put("claimedAchievements", JSONArray(s.claimedAchievements.toList()))
        put("playedGames", JSONArray(s.playedGames.map { it.id }))
        put("youtubeBonusClaimed", s.youtubeBonusClaimed)
        put("settings", JSONObject().apply {
            val st = s.settings
            put("musicEnabled", st.musicEnabled)
            put("sfxEnabled", st.sfxEnabled)
            put("musicVolume", st.musicVolume.toDouble())
            put("sfxVolume", st.sfxVolume.toDouble())
            put("hapticsEnabled", st.hapticsEnabled)
            put("notificationsEnabled", st.notificationsEnabled)
            put("graphicsQuality", st.graphicsQuality)
            put("language", st.language)
            put("consentGranted", st.consentGranted)
            put("playerName", st.playerName)
            put("avatarId", st.avatarId)
            put("avatarFrame", st.avatarFrame)
            put("customLogoPath", st.customLogoPath)
        })
    }

    private fun decode(o: JSONObject): PersistedState {
        val base = createDefaultState()
        val best = mutableMapOf<GameId, Int>()
        o.optJSONObject("bestScores")?.let { obj ->
            obj.keys().forEach { k -> best[GameId.fromId(k)] = obj.optInt(k, 0) }
        }
        val stages = mutableMapOf<GameId, Map<Int, StageRecord>>()
        o.optJSONObject("stageProgress")?.let { obj ->
            obj.keys().forEach { gKey ->
                val inner = obj.optJSONObject(gKey) ?: return@forEach
                val map = mutableMapOf<Int, StageRecord>()
                inner.keys().forEach { sKey ->
                    val r = inner.optJSONObject(sKey) ?: return@forEach
                    val num = sKey.toIntOrNull() ?: r.optInt("stage", 1)
                    map[num] = StageRecord(
                        stage = num,
                        completed = r.optBoolean("completed", false),
                        bestScore = r.optInt("bestScore", 0),
                        stars = r.optInt("stars", 0),
                        plays = r.optInt("plays", 0)
                    )
                }
                stages[GameId.fromId(gKey)] = map
            }
        }
        val unlocked = mutableSetOf<String>().apply {
            addAll(base.unlockedThemeIds)
            val arr = o.optJSONArray("unlockedThemeIds")
            if (arr != null) for (i in 0 until arr.length()) add(arr.optString(i))
        }
        val selected = base.selectedThemeByGame.toMutableMap().apply {
            o.optJSONObject("selectedThemeByGame")?.let { obj ->
                obj.keys().forEach { k -> put(GameId.fromId(k), obj.optString(k)) }
            }
        }
        val inv = base.inventory.toMutableMap().apply {
            o.optJSONObject("inventory")?.let { obj ->
                PowerUpType.entries.forEach { p ->
                    if (obj.has(p.key)) put(p, obj.optInt(p.key, 0))
                }
            }
        }
        val claimed = mutableSetOf<String>().apply {
            val arr = o.optJSONArray("claimedAchievements")
            if (arr != null) for (i in 0 until arr.length()) add(arr.optString(i))
        }
        val played = mutableSetOf<GameId>().apply {
            val arr = o.optJSONArray("playedGames")
            if (arr != null) for (i in 0 until arr.length()) add(GameId.fromId(arr.optString(i)))
        }
        val st = o.optJSONObject("settings")
        val settings = if (st != null) PlayerSettings(
            musicEnabled = st.optBoolean("musicEnabled", true),
            sfxEnabled = st.optBoolean("sfxEnabled", true),
            musicVolume = st.optDouble("musicVolume", 0.55).toFloat().coerceIn(0f, 1f),
            sfxVolume = st.optDouble("sfxVolume", 0.85).toFloat().coerceIn(0f, 1f),
            hapticsEnabled = st.optBoolean("hapticsEnabled", true),
            notificationsEnabled = st.optBoolean("notificationsEnabled", true),
            graphicsQuality = st.optString("graphicsQuality", "High"),
            language = "English", // Locked to English per requirement
            consentGranted = st.optBoolean("consentGranted", true),
            playerName = st.optString("playerName", "Vault Tactician").ifBlank { "Vault Tactician" },
            avatarId = st.optString("avatarId", "royal"),
            avatarFrame = st.optString("avatarFrame", "royal"),
            customLogoPath = st.optString("customLogoPath", "")
        ) else base.settings

        val claimedQuests = mutableSetOf<String>().apply {
            val arr = o.optJSONArray("claimedDailyQuestIds")
            if (arr != null) for (i in 0 until arr.length()) add(arr.optString(i))
        }

        return PersistedState(
            xp = o.optInt("xp", 0),
            coins = o.optInt("coins", 100),
            diamonds = o.optInt("diamonds", 5),
            selectedGameId = GameId.fromId(o.optString("selectedGameId", GameId.WATER_SORT.id)),
            totalGamesPlayed = o.optInt("totalGamesPlayed", 0),
            totalWins = o.optInt("totalWins", 0),
            totalLinesCleared = o.optInt("totalLinesCleared", 0),
            bestScores = best,
            stageProgress = stages,
            currentBlockStage = o.optInt("currentBlockStage", 1).coerceAtLeast(1),
            currentWaterSortLevel = o.optInt("currentWaterSortLevel", 1).coerceAtLeast(1),
            currentArrowStage = o.optInt("currentArrowStage", 1).coerceAtLeast(1),
            unlockedThemeIds = unlocked,
            selectedThemeByGame = selected,
            inventory = inv,
            adsWatchedTotal = o.optInt("adsWatchedTotal", 0),
            gamesSinceLastInterstitial = o.optInt("gamesSinceLastInterstitial", 0),
            dailyStreakDay = o.optInt("dailyStreakDay", 0),
            lastDailyClaimKey = o.optString("lastDailyClaimKey", ""),
            dailyClaimedCount = o.optInt("dailyClaimedCount", 0),
            lastSpinDayKey = o.optString("lastSpinDayKey", ""),
            lastMysteryBoxKey = o.optString("lastMysteryBoxKey", ""),
            lastFlashDealDateKey = o.optString("lastFlashDealDateKey", ""),
            dailyQuestDateKey = o.optString("dailyQuestDateKey", ""),
            dailyGamesPlayed = o.optInt("dailyGamesPlayed", 0),
            dailyLinesCleared = o.optInt("dailyLinesCleared", 0),
            dailySortLevelsWon = o.optInt("dailySortLevelsWon", 0),
            claimedDailyQuestIds = claimedQuests,
            claimedAchievements = claimed,
            playedGames = played,
            youtubeBonusClaimed = o.optBoolean("youtubeBonusClaimed", false),
            settings = settings
        )
    }

    companion object {
        private const val PREFS_NAME = "zyntra_native_prefs_v1"
        private const val KEY_STATE = "persisted_state_json"
    }
}
