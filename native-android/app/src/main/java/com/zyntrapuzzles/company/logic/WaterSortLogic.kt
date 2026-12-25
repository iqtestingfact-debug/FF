package com.zyntrapuzzles.company.logic

const val TUBE_CAPACITY = 4
const val TOTAL_WATER_SORT_LEVELS = 520

data class WaterColorSpec(val id: String, val name: String, val hex: Long, val lightHex: Long, val darkHex: Long, val symbol: String)

data class WaterSortLevelData(
    val level: Int,
    val difficulty: String,
    val colorCount: Int,
    val emptyBottles: Int,
    val coinReward: Int,
    val xpReward: Int,
    val parMoves: Int,
    val tubes: List<List<String>>
)

data class WaterSortHint(val from: Int, val to: Int, val reason: String)

data class PourResult(val valid: Boolean, val nextTubes: List<List<String>>, val pouredCount: Int)

object WaterSortLogic {
    val COLORS: List<WaterColorSpec> = listOf(
        WaterColorSpec("c0", "Magenta", 0xFFEC4899, 0xFFF9A8D4, 0xFF9D174D, "◆"),
        WaterColorSpec("c1", "Cyan", 0xFF06B6D4, 0xFF67E8F9, 0xFF0E7490, "●"),
        WaterColorSpec("c2", "Gold", 0xFFFACC15, 0xFFFEF08A, 0xFFA16207, "★"),
        WaterColorSpec("c3", "Emerald", 0xFF22C55E, 0xFF86EFAC, 0xFF15803D, "▲"),
        WaterColorSpec("c4", "Violet", 0xFF8B5CF6, 0xFFC4B5FD, 0xFF5B21B6, "■"),
        WaterColorSpec("c5", "Ruby", 0xFFEF4444, 0xFFFCA5A5, 0xFF991B1B, "♥"),
        WaterColorSpec("c6", "Cobalt", 0xFF3B82F6, 0xFF93C5FD, 0xFF1D4ED8, "✦"),
        WaterColorSpec("c7", "Orange", 0xFFF97316, 0xFFFDBA74, 0xFFC2410C, "✚"),
        WaterColorSpec("c8", "Teal", 0xFF14B8A6, 0xFF5EEAD4, 0xFF0F766E, "◈"),
        WaterColorSpec("c9", "Rose", 0xFFF43F5E, 0xFFFDA4AF, 0xFFBE123C, "❖")
    )

    val COLOR_MAP: Map<String, WaterColorSpec> = COLORS.associateBy { it.id }

    fun difficultyFor(level: Int): String = when {
        level <= 20 -> "Easy"
        level <= 80 -> "Medium"
        level <= 200 -> "Hard"
        level <= 360 -> "Expert"
        else -> "Master"
    }

    private fun colorCountFor(level: Int): Int = when {
        level <= 3 -> 2
        level <= 10 -> 3
        level <= 25 -> 4
        level <= 60 -> 5
        level <= 120 -> 6
        level <= 220 -> 7
        level <= 350 -> 8
        level <= 440 -> 9
        else -> 10
    }

    // Deterministic Mulberry32-style PRNG matching TypeScript logic
    private class SeededRng(seed: Int) {
        private var state = seed
        fun nextDouble(): Double {
            state += 0x6D2B79F5
            var t = state
            t = (t xor (t ushr 15)) * (t or 1)
            t = t xor (t + ((t xor (t ushr 7)) * (t or 61)))
            return ((t xor (t ushr 14)).toLong() and 0xFFFFFFFFL).toDouble() / 4294967296.0
        }
        fun nextInt(bound: Int): Int = (nextDouble() * bound).toInt().coerceIn(0, (bound - 1).coerceAtLeast(0))
    }

    fun generateLevel(levelNum: Int): WaterSortLevelData {
        val level = levelNum.coerceIn(1, 999)
        val colorCount = colorCountFor(level)
        val emptyBottles = 2
        val total = colorCount + emptyBottles
        val rng = SeededRng(((level.toLong() * 2654435761L) + 1013904223L).toInt())

        val tubes = MutableList(total) { i ->
            if (i < colorCount) MutableList(TUBE_CAPACITY) { COLORS[i].id } else mutableListOf()
        }

        val steps = (10 + colorCount * 6 + level / 12).coerceAtMost(95)
        var lastFrom = -1
        var lastTo = -1
        var applied = 0
        for (s in 0 until steps * 3) {
            if (applied >= steps) break
            val fromCandidates = (0 until total).filter { tubes[it].isNotEmpty() && it != lastTo }
            if (fromCandidates.isEmpty()) break
            val from = fromCandidates[rng.nextInt(fromCandidates.size)]
            val toCandidates = (0 until total).filter { it != from && it != lastFrom && tubes[it].size < TUBE_CAPACITY }
            if (toCandidates.isEmpty()) continue
            val to = toCandidates[rng.nextInt(toCandidates.size)]
            tubes[to].add(tubes[from].removeAt(tubes[from].lastIndex))
            lastFrom = from
            lastTo = to
            applied++
        }

        if (isSolved(tubes)) {
            val emptyIdx = tubes.indexOfFirst { it.isEmpty() }
            val fullIdxs = tubes.indices.filter { tubes[it].isNotEmpty() }
            if (emptyIdx >= 0 && fullIdxs.size >= 2) {
                tubes[emptyIdx].add(tubes[fullIdxs[0]].removeAt(tubes[fullIdxs[0]].lastIndex))
                tubes[emptyIdx].add(tubes[fullIdxs[1]].removeAt(tubes[fullIdxs[1]].lastIndex))
            }
        }

        val normalized = tubes.filter { it.isNotEmpty() } + tubes.filter { it.isEmpty() }
        return WaterSortLevelData(
            level = level,
            difficulty = difficultyFor(level),
            colorCount = colorCount,
            emptyBottles = normalized.count { it.isEmpty() },
            coinReward = 8 + colorCount * 2 + if (level % 10 == 0) 15 else 0,
            xpReward = 35 + colorCount * 7,
            parMoves = (colorCount * 3 + level / 35).coerceAtLeast(4),
            tubes = normalized.map { it.toList() }
        )
    }

    fun canPour(from: List<String>, to: List<String>): Boolean {
        if (from.isEmpty() || to.size >= TUBE_CAPACITY) return false
        val top = from.last()
        if (to.isNotEmpty() && to.last() != top) return false
        if (to.isEmpty() && from.all { it == top }) return false
        return true
    }

    fun pour(tubes: List<List<String>>, fromIdx: Int, toIdx: Int): PourResult {
        if (fromIdx == toIdx || fromIdx !in tubes.indices || toIdx !in tubes.indices) {
            return PourResult(false, tubes, 0)
        }
        if (!canPour(tubes[fromIdx], tubes[toIdx])) return PourResult(false, tubes, 0)
        val next = tubes.map { it.toMutableList() }
        val color = next[fromIdx].last()
        var poured = 0
        while (next[fromIdx].isNotEmpty() && next[fromIdx].last() == color && next[toIdx].size < TUBE_CAPACITY) {
            next[toIdx].add(next[fromIdx].removeAt(next[fromIdx].lastIndex))
            poured++
        }
        return PourResult(true, next.map { it.toList() }, poured)
    }

    fun isSolved(tubes: List<List<String>>): Boolean =
        tubes.all { t -> t.isEmpty() || (t.size == TUBE_CAPACITY && t.all { it == t[0] }) }

    fun countPure(tubes: List<List<String>>): Int =
        tubes.count { t -> t.size == TUBE_CAPACITY && t.all { it == t[0] } }

    fun canAutoFinish(tubes: List<List<String>>): Boolean {
        if (isSolved(tubes)) return false
        return tubes.all { t -> t.isEmpty() || t.all { it == t[0] } }
    }

    fun findHint(tubes: List<List<String>>): WaterSortHint? {
        var bestScore = Int.MIN_VALUE
        var best: WaterSortHint? = null
        for (i in tubes.indices) {
            val from = tubes[i]
            if (from.isEmpty()) continue
            val top = from.last()
            val fromUniform = from.all { it == top }
            for (j in tubes.indices) {
                if (i == j) continue
                val to = tubes[j]
                if (!canPour(from, to)) continue
                if (fromUniform && to.isEmpty()) continue
                val res = pour(tubes, i, j)
                if (!res.valid) continue
                var score = res.pouredCount * 20
                var reason = "Merge matching colors"
                if (to.isNotEmpty() && to.all { it == top }) {
                    score += 120
                    reason = "Build pure bottle"
                }
                if (res.nextTubes[j].size == TUBE_CAPACITY && res.nextTubes[j].all { it == top }) {
                    score += 220
                    reason = "Complete this bottle"
                }
                if (res.nextTubes[i].isEmpty()) {
                    score += 110
                    reason = "Empty bottle for space"
                }
                if (score > bestScore) {
                    bestScore = score
                    best = WaterSortHint(i, j, reason)
                }
            }
        }
        return best
    }
}
