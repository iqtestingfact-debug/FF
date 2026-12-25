package com.zyntrapuzzles.company.logic

import kotlin.random.Random

const val BLOCK_BOARD_SIZE = 10

data class BlockPiece(
    val id: Long,
    val shape: List<List<Int>>,
    val colorIndex: Int
)

data class BlockPlacementResult(
    val valid: Boolean,
    val nextGrid: List<List<Int>>,
    val clearedRows: List<Int>,
    val clearedCols: List<Int>,
    val pointsGained: Int,
    val nextCombo: Int
)

data class BlockHintMove(
    val trayIndex: Int,
    val row: Int,
    val col: Int,
    val scoreEstimate: Int
)

object BlockPuzzleLogic {
    val TEMPLATES: List<List<List<Int>>> = listOf(
        listOf(listOf(1)),
        listOf(listOf(1, 1)),
        listOf(listOf(1), listOf(1)),
        listOf(listOf(1, 1, 1)),
        listOf(listOf(1), listOf(1), listOf(1)),
        listOf(listOf(1, 1, 1, 1)),
        listOf(listOf(1), listOf(1), listOf(1), listOf(1)),
        listOf(listOf(1, 1, 1, 1, 1)),
        listOf(listOf(1), listOf(1), listOf(1), listOf(1), listOf(1)),
        listOf(listOf(1, 1), listOf(1, 1)),
        listOf(listOf(1, 1, 1), listOf(1, 1, 1), listOf(1, 1, 1)),
        listOf(listOf(1, 0), listOf(1, 1)),
        listOf(listOf(0, 1), listOf(1, 1)),
        listOf(listOf(1, 1), listOf(1, 0)),
        listOf(listOf(1, 1), listOf(0, 1)),
        listOf(listOf(1, 0, 0), listOf(1, 0, 0), listOf(1, 1, 1)),
        listOf(listOf(0, 0, 1), listOf(0, 0, 1), listOf(1, 1, 1)),
        listOf(listOf(1, 1, 1), listOf(0, 1, 0)),
        listOf(listOf(0, 1, 0), listOf(1, 1, 1)),
        listOf(listOf(1, 1, 0), listOf(0, 1, 1)),
        listOf(listOf(0, 1, 1), listOf(1, 1, 0)),
        listOf(listOf(1, 1, 1), listOf(1, 1, 1)),
        listOf(listOf(1, 1), listOf(1, 1), listOf(1, 1))
    )

    private var pieceCounter = 1L

    fun emptyGrid(): List<List<Int>> = List(BLOCK_BOARD_SIZE) { List(BLOCK_BOARD_SIZE) { 0 } }

    fun prefilledGridForStage(stage: Int): List<List<Int>> {
        val m = MutableList(BLOCK_BOARD_SIZE) { MutableList(BLOCK_BOARD_SIZE) { 0 } }
        if (stage >= 2) {
            val rng = Random(stage * 3571 + 41)
            val count = (stage + 2).coerceAtMost(22)
            val maxRow = if (stage <= 4) 6 else 9
            var placed = 0
            var tries = 0
            while (placed < count && tries < 120) {
                val r = rng.nextInt(1, maxRow + 1)
                val c = rng.nextInt(BLOCK_BOARD_SIZE)
                if (m[r][c] == 0) {
                    m[r][c] = 1 + (placed + stage) % 6
                    placed++
                }
                tries++
            }
            // Keep every row guaranteed to have at least 2 empty cells so stage starts playable
            for (r in 0 until BLOCK_BOARD_SIZE) {
                val filled = m[r].count { it != 0 }
                if (filled > 7) {
                    var cleared = 0
                    for (c in 0 until BLOCK_BOARD_SIZE) {
                        if (m[r][c] != 0 && cleared < filled - 7) {
                            m[r][c] = 0
                            cleared++
                        }
                    }
                }
            }
        }
        return m.map { it.toList() }
    }

    fun generateTray(paletteSize: Int = 6, rng: Random = Random.Default): List<BlockPiece?> =
        List(3) {
            val shape = TEMPLATES[rng.nextInt(TEMPLATES.size)]
            val colorIdx = 1 + rng.nextInt(paletteSize.coerceAtLeast(1))
            BlockPiece(pieceCounter++, shape, colorIdx)
        }

    fun canPlace(grid: List<List<Int>>, shape: List<List<Int>>, row: Int, col: Int): Boolean {
        if (row < 0 || col < 0) return false
        for (r in shape.indices) {
            for (c in shape[r].indices) {
                if (shape[r][c] == 0) continue
                val gr = row + r
                val gc = col + c
                if (gr !in 0 until BLOCK_BOARD_SIZE || gc !in 0 until BLOCK_BOARD_SIZE) return false
                if (grid[gr][gc] != 0) return false
            }
        }
        return true
    }

    fun place(
        grid: List<List<Int>>,
        piece: BlockPiece,
        row: Int,
        col: Int,
        currentCombo: Int
    ): BlockPlacementResult {
        if (!canPlace(grid, piece.shape, row, col)) {
            return BlockPlacementResult(false, grid, emptyList(), emptyList(), 0, currentCombo)
        }
        val next = grid.map { it.toMutableList() }
        var placed = 0
        for (r in piece.shape.indices) {
            for (c in piece.shape[r].indices) {
                if (piece.shape[r][c] != 0) {
                    next[row + r][col + c] = piece.colorIndex
                    placed++
                }
            }
        }
        val clearedRows = (0 until BLOCK_BOARD_SIZE).filter { r -> next[r].all { it != 0 } }
        val clearedCols = (0 until BLOCK_BOARD_SIZE).filter { c -> (0 until BLOCK_BOARD_SIZE).all { r -> next[r][c] != 0 } }
        clearedRows.forEach { r -> for (c in 0 until BLOCK_BOARD_SIZE) next[r][c] = 0 }
        clearedCols.forEach { c -> for (r in 0 until BLOCK_BOARD_SIZE) next[r][c] = 0 }

        val lines = clearedRows.size + clearedCols.size
        val nextCombo = if (lines > 0) currentCombo + 1 else 0
        val lineBonus = if (lines == 0) 0 else lines * 100 + (lines - 1) * 60
        val mult = if (lines > 0) 1.0 + (nextCombo - 1) * 0.5 else 1.0
        val allClear = if (lines > 0 && next.all { r -> r.all { it == 0 } }) 300 else 0
        val pts = (placed * 10 + lineBonus * mult + allClear).toInt()
        return BlockPlacementResult(true, next.map { it.toList() }, clearedRows, clearedCols, pts, nextCombo)
    }

    fun canPlaceAny(grid: List<List<Int>>, tray: List<BlockPiece?>): Boolean {
        for (piece in tray) {
            if (piece == null) continue
            for (r in 0..BLOCK_BOARD_SIZE - piece.shape.size) {
                for (c in 0..BLOCK_BOARD_SIZE - piece.shape[0].size) {
                    if (canPlace(grid, piece.shape, r, c)) return true
                }
            }
        }
        return false
    }

    fun findBestHint(grid: List<List<Int>>, tray: List<BlockPiece?>): BlockHintMove? {
        var best: BlockHintMove? = null
        tray.forEachIndexed { idx, piece ->
            if (piece == null) return@forEachIndexed
            for (r in 0..BLOCK_BOARD_SIZE - piece.shape.size) {
                for (c in 0..BLOCK_BOARD_SIZE - piece.shape[0].size) {
                    if (!canPlace(grid, piece.shape, r, c)) continue
                    val sim = place(grid, piece, r, c, 0)
                    val lines = sim.clearedRows.size + sim.clearedCols.size
                    val estimate = lines * 1000 + sim.pointsGained
                    if (best == null || estimate > best!!.scoreEstimate) {
                        best = BlockHintMove(idx, r, c, estimate)
                    }
                }
            }
        }
        return best
    }

    fun clearMostCrowdedLines(grid: List<List<Int>>, count: Int = 2): List<List<Int>> {
        val next = grid.map { it.toMutableList() }
        data class LineScore(val isRow: Boolean, val idx: Int, val filled: Int)
        val list = mutableListOf<LineScore>()
        for (r in 0 until BLOCK_BOARD_SIZE) {
            val f = next[r].count { it != 0 }
            if (f > 0) list.add(LineScore(true, r, f))
        }
        for (c in 0 until BLOCK_BOARD_SIZE) {
            val f = (0 until BLOCK_BOARD_SIZE).count { next[it][c] != 0 }
            if (f > 0) list.add(LineScore(false, c, f))
        }
        list.sortByDescending { it.filled }
        list.take(count).forEach { ls ->
            if (ls.isRow) for (c in 0 until BLOCK_BOARD_SIZE) next[ls.idx][c] = 0
            else for (r in 0 until BLOCK_BOARD_SIZE) next[r][ls.idx] = 0
        }
        return next.map { it.toList() }
    }
}
