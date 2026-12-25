package com.zyntrapuzzles.company.logic

import kotlin.math.abs
import kotlin.random.Random

enum class MoveDir { UP, DOWN, LEFT, RIGHT }

data class Move2048Result(val board: List<List<Int>>, val gained: Int, val moved: Boolean)

object MiniGameLogic {

    // --- 2048 ---
    fun slideRowLeft(row: List<Int>): Triple<List<Int>, Int, Boolean> {
        val nz = row.filter { it != 0 }
        val res = mutableListOf<Int>()
        var gained = 0
        var i = 0
        while (i < nz.size) {
            if (i + 1 < nz.size && nz[i] == nz[i + 1]) {
                val merged = nz[i] * 2
                res.add(merged)
                gained += merged
                i += 2
            } else {
                res.add(nz[i])
                i++
            }
        }
        while (res.size < row.size) res.add(0)
        return Triple(res, gained, res != row)
    }

    fun move2048(board: List<List<Int>>, dir: MoveDir): Move2048Result {
        val size = board.size
        val next = board.map { it.toMutableList() }
        var gained = 0
        var moved = false
        for (i in 0 until size) {
            val line = when (dir) {
                MoveDir.LEFT -> next[i].toList()
                MoveDir.RIGHT -> next[i].reversed()
                MoveDir.UP -> (0 until size).map { next[it][i] }
                MoveDir.DOWN -> (0 until size).map { next[it][i] }.reversed()
            }
            val (slid, g, m) = slideRowLeft(line)
            if (m) moved = true
            gained += g
            val applied = if (dir == MoveDir.RIGHT || dir == MoveDir.DOWN) slid.reversed() else slid
            if (dir == MoveDir.LEFT || dir == MoveDir.RIGHT) {
                for (c in 0 until size) next[i][c] = applied[c]
            } else {
                for (r in 0 until size) next[r][i] = applied[r]
            }
        }
        return Move2048Result(next.map { it.toList() }, gained, moved)
    }

    fun spawn2048Tile(board: List<List<Int>>, rng: Random = Random.Default): List<List<Int>> {
        val empties = mutableListOf<Pair<Int, Int>>()
        for (r in board.indices) for (c in board[r].indices) if (board[r][c] == 0) empties.add(r to c)
        if (empties.isEmpty()) return board
        val (r, c) = empties[rng.nextInt(empties.size)]
        val v = if (rng.nextDouble() < 0.88) 2 else 4
        return board.mapIndexed { ri, row ->
            if (ri != r) row else row.mapIndexed { ci, cell -> if (ci == c) v else cell }
        }
    }

    fun hasMoves2048(board: List<List<Int>>): Boolean {
        val n = board.size
        for (r in 0 until n) for (c in 0 until n) {
            if (board[r][c] == 0) return true
            if (c + 1 < n && board[r][c] == board[r][c + 1]) return true
            if (r + 1 < n && board[r][c] == board[r + 1][c]) return true
        }
        return false
    }

    // --- Sudoku 9x9 ---
    private val BASE_SUDOKU_SOLUTION = listOf(
        listOf(5, 3, 4, 6, 7, 8, 9, 1, 2),
        listOf(6, 7, 2, 1, 9, 5, 3, 4, 8),
        listOf(1, 9, 8, 3, 4, 2, 5, 6, 7),
        listOf(8, 5, 9, 7, 6, 1, 4, 2, 3),
        listOf(4, 2, 6, 8, 5, 3, 7, 9, 1),
        listOf(7, 1, 3, 9, 2, 4, 8, 5, 6),
        listOf(9, 6, 1, 5, 3, 7, 2, 8, 4),
        listOf(2, 8, 7, 4, 1, 9, 6, 3, 5),
        listOf(3, 4, 5, 2, 8, 6, 1, 7, 9)
    )

    fun generateSudoku(stage: Int): Pair<List<List<Int>>, List<List<Int>>> {
        val shift = (stage - 1) % 9
        val solution = BASE_SUDOKU_SOLUTION.map { row ->
            row.map { v -> ((v - 1 + shift) % 9) + 1 }
        }
        val rng = Random(stage * 997 + 42)
        val blanks = (24 + stage * 2).coerceAtMost(48)
        val puzzle = solution.map { it.toMutableList() }
        var removed = 0
        var guard = 0
        while (removed < blanks && guard < 400) {
            val r = rng.nextInt(9)
            val c = rng.nextInt(9)
            if (puzzle[r][c] != 0) {
                puzzle[r][c] = 0
                removed++
            }
            guard++
        }
        return puzzle.map { it.toList() } to solution
    }

    fun isValidSudoku(grid: List<List<Int>>, row: Int, col: Int, value: Int): Boolean {
        if (value !in 1..9) return false
        for (i in 0 until 9) {
            if (i != col && grid[row][i] == value) return false
            if (i != row && grid[i][col] == value) return false
        }
        val br = (row / 3) * 3
        val bc = (col / 3) * 3
        for (r in br until br + 3) for (c in bc until bc + 3) {
            if ((r != row || c != col) && grid[r][c] == value) return false
        }
        return true
    }

    fun isSudokuSolved(grid: List<List<Int>>): Boolean {
        for (r in 0 until 9) for (c in 0 until 9) {
            val v = grid[r][c]
            if (v == 0 || !isValidSudoku(grid, r, c, v)) return false
        }
        return true
    }

    // --- Sliding 15 Puzzle ---
    fun generateSlidingPuzzle(stage: Int, size: Int = 4): List<Int> {
        val tiles = MutableList(size * size) { if (it == size * size - 1) 0 else it + 1 }
        val rng = Random(stage * 313 + 7)
        val steps = (18 + stage * 6).coerceAtMost(90)
        repeat(steps) {
            val empty = tiles.indexOf(0)
            val er = empty / size
            val ec = empty % size
            val neighbors = mutableListOf<Int>()
            if (er > 0) neighbors.add((er - 1) * size + ec)
            if (er < size - 1) neighbors.add((er + 1) * size + ec)
            if (ec > 0) neighbors.add(er * size + ec - 1)
            if (ec < size - 1) neighbors.add(er * size + ec + 1)
            val pick = neighbors[rng.nextInt(neighbors.size)]
            tiles[empty] = tiles[pick]
            tiles[pick] = 0
        }
        return tiles
    }

    fun canSlide(tiles: List<Int>, idx: Int, size: Int = 4): Boolean {
        val empty = tiles.indexOf(0)
        return abs(idx / size - empty / size) + abs(idx % size - empty % size) == 1
    }

    fun isSlidingSolved(tiles: List<Int>): Boolean =
        tiles.dropLast(1).withIndex().all { (i, v) -> v == i + 1 } && tiles.last() == 0

    // --- Match 3 ---
    fun findMatch3(grid: List<List<Int>>): Set<Pair<Int, Int>> {
        val rows = grid.size
        val cols = grid[0].size
        val hit = mutableSetOf<Pair<Int, Int>>()
        for (r in 0 until rows) {
            var start = 0
            for (c in 1..cols) {
                if (c < cols && grid[r][c] == grid[r][start] && grid[r][c] >= 0) continue
                if (c - start >= 3 && grid[r][start] >= 0) {
                    for (k in start until c) hit.add(r to k)
                }
                start = c
            }
        }
        for (c in 0 until cols) {
            var start = 0
            for (r in 1..rows) {
                if (r < rows && grid[r][c] == grid[start][c] && grid[r][c] >= 0) continue
                if (r - start >= 3 && grid[start][c] >= 0) {
                    for (k in start until r) hit.add(k to c)
                }
                start = r
            }
        }
        return hit
    }

    // --- Rope Untangle ---
    data class Pt(val x: Float, val y: Float)

    private fun segmentsIntersect(a: Pt, b: Pt, c: Pt, d: Pt): Boolean {
        fun ccw(p1: Pt, p2: Pt, p3: Pt) = (p3.y - p1.y) * (p2.x - p1.x) > (p2.y - p1.y) * (p3.x - p1.x)
        return ccw(a, c, d) != ccw(b, c, d) && ccw(a, b, c) != ccw(a, b, d)
    }

    fun countCrossings(nodes: List<Pt>, edges: List<Pair<Int, Int>>): Int {
        var c = 0
        for (i in edges.indices) {
            val (a1, a2) = edges[i]
            for (j in i + 1 until edges.size) {
                val (b1, b2) = edges[j]
                if (a1 == b1 || a1 == b2 || a2 == b1 || a2 == b2) continue
                if (segmentsIntersect(nodes[a1], nodes[a2], nodes[b1], nodes[b2])) c++
            }
        }
        return c
    }

    // --- Pipe Rotate ---
    fun rotatePipe(mask: List<Boolean>, steps: Int): List<Boolean> {
        var cur = mask
        repeat(((steps % 4) + 4) % 4) {
            cur = listOf(cur[3], cur[0], cur[1], cur[2])
        }
        return cur
    }
}
