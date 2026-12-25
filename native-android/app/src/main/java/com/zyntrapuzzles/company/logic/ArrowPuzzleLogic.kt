package com.zyntrapuzzles.company.logic

import kotlin.random.Random

enum class ArrowDir(val dr: Int, val dc: Int, val label: String) {
    UP(-1, 0, "Up"),
    DOWN(1, 0, "Down"),
    LEFT(0, -1, "Left"),
    RIGHT(0, 1, "Right")
}

data class ArrowTile(
    val id: Int,
    val row: Int,
    val col: Int,
    val dir: ArrowDir,
    val colorIndex: Int
)

data class ArrowBoard(
    val level: Int,
    val rows: Int,
    val cols: Int,
    val difficulty: String,
    val arrows: List<ArrowTile>,
    val initialCount: Int,
    val coinReward: Int,
    val xpReward: Int
)

data class ArrowExitResult(
    val canExit: Boolean,
    val blockerId: Int? = null,
    val blockerRow: Int = -1,
    val blockerCol: Int = -1
)

/**
 * Pure Kotlin deterministic engine for Arrow Puzzle.
 * Every generated level is built via reverse-removal order AND verified solvable
 * by the forward greedy peel solver so no impossible board can ever occur.
 */
object ArrowPuzzleLogic {
    const val MAX_LIVES = 3

    fun difficultyFor(level: Int): String = when {
        level <= 5 -> "Easy"
        level <= 15 -> "Medium"
        level <= 30 -> "Hard"
        else -> "Expert"
    }

    fun boardSizeFor(level: Int): Pair<Int, Int> = when {
        level <= 3 -> 5 to 5
        level <= 8 -> 6 to 6
        level <= 18 -> 7 to 7
        level <= 32 -> 8 to 8
        else -> 9 to 9
    }

    private fun targetArrowCount(level: Int, rows: Int, cols: Int): Int {
        val totalCells = rows * cols
        val raw = when {
            level <= 5 -> 7 + level * 2
            level <= 15 -> 16 + (level - 5) * 2
            level <= 30 -> 30 + (level - 15)
            else -> 44 + ((level - 30) / 2).coerceAtMost(20)
        }
        return raw.coerceIn(7, (totalCells * 0.78).toInt().coerceAtLeast(8))
    }

    fun generateLevel(level: Int): ArrowBoard {
        val safeLevel = level.coerceAtLeast(1)
        val difficulty = difficultyFor(safeLevel)
        val (rows, cols) = boardSizeFor(safeLevel)
        val targetCount = targetArrowCount(safeLevel, rows, cols)
        val coins = when (difficulty) {
            "Easy" -> 16 + safeLevel
            "Medium" -> 22 + safeLevel
            "Hard" -> 30 + (safeLevel / 2)
            else -> 42 + (safeLevel / 2)
        }
        val xp = when (difficulty) {
            "Easy" -> 65 + safeLevel * 4
            "Medium" -> 95 + safeLevel * 4
            "Hard" -> 130 + safeLevel * 3
            else -> 170 + safeLevel * 3
        }

        // Try deterministic seeded generations and pick the deepest solvable board matching target difficulty
        val maxFreeRatio = when (difficulty) {
            "Easy" -> 0.58f
            "Medium" -> 0.45f
            "Hard" -> 0.35f
            else -> 0.28f
        }
        var bestBoard: List<ArrowTile>? = null
        var bestScore = -1

        for (attempt in 0 until 28) {
            val rng = Random(safeLevel * 7919 + attempt * 104729 + 17)
            val grid = Array(rows) { BooleanArray(cols) }
            val placed = mutableListOf<ArrowTile>()
            val allCells = buildList {
                for (r in 0 until rows) {
                    for (c in 0 until cols) add(r to c)
                }
            }.shuffled(rng)

            var idSeq = 1
            // Reverse-build: place arrow X ONLY when X's exit ray is currently empty.
            // Any arrow placed AFTER X that sits on X's ray will leave BEFORE X in forward play.
            // Therefore the final board is mathematically guaranteed solvable!
            var passes = 0
            while (placed.size < targetCount && passes < 4) {
                val order = if (passes == 0) allCells else allCells.shuffled(rng)
                for ((r, c) in order) {
                    if (placed.size >= targetCount) break
                    if (grid[r][c]) continue

                    val dirs = ArrowDir.entries.shuffled(rng)
                    val rankedDirs = dirs.sortedByDescending { d ->
                        if (isRayClear(grid, rows, cols, r, c, d)) {
                            rayLengthToBorder(rows, cols, r, c, d) * 2 + rng.nextInt(3)
                        } else {
                            -100
                        }
                    }
                    val chosen = rankedDirs.firstOrNull { isRayClear(grid, rows, cols, r, c, it) } ?: continue
                    grid[r][c] = true
                    placed.add(
                        ArrowTile(
                            id = idSeq++,
                            row = r,
                            col = c,
                            dir = chosen,
                            colorIndex = (placed.size + chosen.ordinal + safeLevel) % 6
                        )
                    )
                }
                passes++
            }

            if (placed.size >= 6 && isSolvable(placed, rows, cols)) {
                val ready = countReadyArrows(placed, rows, cols)
                val blockedCount = placed.size - ready
                val freeRatio = ready.toFloat() / placed.size.toFloat()
                val bonus = if (freeRatio <= maxFreeRatio) 100 else 0
                val candidateScore = bonus + blockedCount * 5 + placed.size
                if (candidateScore > bestScore) {
                    bestScore = candidateScore
                    bestBoard = placed.toList()
                }
            }
        }

        if (bestBoard != null) {
            return ArrowBoard(
                level = safeLevel,
                rows = rows,
                cols = cols,
                difficulty = difficulty,
                arrows = bestBoard,
                initialCount = bestBoard.size,
                coinReward = coins,
                xpReward = xp
            )
        }

        // Ultra-safe deterministic fallback (always solvable)
        val fallback = buildList {
            var id = 1
            for (r in 0 until rows) {
                add(ArrowTile(id++, r, 0, ArrowDir.LEFT, r % 6))
                add(ArrowTile(id++, r, cols - 1, ArrowDir.RIGHT, (r + 2) % 6))
            }
        }
        return ArrowBoard(safeLevel, rows, cols, difficulty, fallback, fallback.size, coins, xp)
    }

    private fun rayLengthToBorder(rows: Int, cols: Int, r: Int, c: Int, dir: ArrowDir): Int = when (dir) {
        ArrowDir.UP -> r
        ArrowDir.DOWN -> (rows - 1) - r
        ArrowDir.LEFT -> c
        ArrowDir.RIGHT -> (cols - 1) - c
    }

    private fun isRayClear(
        occupied: Array<BooleanArray>,
        rows: Int,
        cols: Int,
        startR: Int,
        startC: Int,
        dir: ArrowDir
    ): Boolean {
        var r = startR + dir.dr
        var c = startC + dir.dc
        while (r in 0 until rows && c in 0 until cols) {
            if (occupied[r][c]) return false
            r += dir.dr
            c += dir.dc
        }
        return true
    }

    /**
     * Exact ray-cast collision detection from the target arrow along its facing direction.
     */
    fun checkExit(arrows: List<ArrowTile>, rows: Int, cols: Int, arrowId: Int): ArrowExitResult {
        val target = arrows.firstOrNull { it.id == arrowId }
            ?: return ArrowExitResult(canExit = false)
        val byPos = HashMap<Int, ArrowTile>(arrows.size * 2)
        arrows.forEach { a -> byPos[a.row * cols + a.col] = a }

        var r = target.row + target.dir.dr
        var c = target.col + target.dir.dc
        while (r in 0 until rows && c in 0 until cols) {
            val hit = byPos[r * cols + c]
            if (hit != null) {
                return ArrowExitResult(
                    canExit = false,
                    blockerId = hit.id,
                    blockerRow = hit.row,
                    blockerCol = hit.col
                )
            }
            r += target.dir.dr
            c += target.dir.dc
        }
        return ArrowExitResult(canExit = true)
    }

    /**
     * Removes an arrow only if its path to the board edge is completely clear.
     */
    fun removeIfClear(arrows: List<ArrowTile>, rows: Int, cols: Int, arrowId: Int): Pair<ArrowExitResult, List<ArrowTile>> {
        val check = checkExit(arrows, rows, cols, arrowId)
        if (!check.canExit) return check to arrows
        return check to arrows.filterNot { it.id == arrowId }
    }

    /**
     * Returns an arrow whose exit path is currently clear (guaranteed valid move).
     */
    fun findHint(arrows: List<ArrowTile>, rows: Int, cols: Int): ArrowTile? {
        return arrows.firstOrNull { checkExit(arrows, rows, cols, it.id).canExit }
    }

    /**
     * Greedy peel solver: verifies whether 100% of arrows can exit without getting deadlocked.
     */
    fun isSolvable(arrows: List<ArrowTile>, rows: Int, cols: Int): Boolean {
        val remaining = arrows.toMutableList()
        while (remaining.isNotEmpty()) {
            val free = remaining.firstOrNull { checkExit(remaining, rows, cols, it.id).canExit }
                ?: return false
            remaining.remove(free)
        }
        return true
    }

    /**
     * Counts how many arrows are currently unblocked and ready to exit immediately.
     */
    fun countReadyArrows(arrows: List<ArrowTile>, rows: Int, cols: Int): Int =
        arrows.count { checkExit(arrows, rows, cols, it.id).canExit }
}
