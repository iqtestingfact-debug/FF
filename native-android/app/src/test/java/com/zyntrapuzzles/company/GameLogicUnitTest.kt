package com.zyntrapuzzles.company

import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.model.PersistedState
import com.zyntrapuzzles.company.logic.ArrowDir
import com.zyntrapuzzles.company.logic.ArrowPuzzleLogic
import com.zyntrapuzzles.company.logic.ArrowTile
import com.zyntrapuzzles.company.logic.BLOCK_BOARD_SIZE
import com.zyntrapuzzles.company.logic.BlockPiece
import com.zyntrapuzzles.company.logic.BlockPuzzleLogic
import com.zyntrapuzzles.company.logic.EconomyLogic
import com.zyntrapuzzles.company.logic.MiniGameLogic
import com.zyntrapuzzles.company.logic.MoveDir
import com.zyntrapuzzles.company.logic.TUBE_CAPACITY
import com.zyntrapuzzles.company.logic.TOTAL_WATER_SORT_LEVELS
import com.zyntrapuzzles.company.logic.WaterSortLogic
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNotNull
import org.junit.Assert.assertTrue
import org.junit.Test
import kotlin.random.Random

class GameLogicUnitTest {

    @Test
    fun economyLevelProgressionWorks() {
        val lvl1 = EconomyLogic.getLevelInfo(0)
        assertEquals(1, lvl1.level)
        assertEquals(0, lvl1.currentLevelXp)
        assertTrue(lvl1.xpForNextLevel > 0)

        val lvl2 = EconomyLogic.getLevelInfo(lvl1.xpForNextLevel)
        assertEquals(2, lvl2.level)
        assertEquals(0, lvl2.currentLevelXp)

        val stage50 = EconomyLogic.generateEndlessLevel(50)
        assertEquals("Boss Puzzle", stage50.milestoneLabel)
        assertTrue(stage50.coinReward > EconomyLogic.generateEndlessLevel(49).coinReward)
    }

    @Test
    fun blockPuzzlePlacesAndClearsFullRowWithCombo() {
        val grid = BlockPuzzleLogic.emptyGrid().map { it.toMutableList() }
        for (c in 0 until BLOCK_BOARD_SIZE - 1) {
            grid[0][c] = 1
        }
        val single = BlockPiece(id = 99L, shape = listOf(listOf(1)), colorIndex = 2)
        val result = BlockPuzzleLogic.place(grid, single, 0, BLOCK_BOARD_SIZE - 1, currentCombo = 1)
        assertTrue(result.valid)
        assertEquals(listOf(0), result.clearedRows)
        assertEquals(2, result.nextCombo)
        assertTrue(result.pointsGained >= 150)
        assertTrue(result.nextGrid[0].all { it == 0 })
    }

    @Test
    fun blockPuzzleDetectsInvalidPlacementAndHint() {
        val grid = BlockPuzzleLogic.emptyGrid()
        val wide = BlockPiece(id = 1L, shape = listOf(listOf(1, 1, 1)), colorIndex = 1)
        assertFalse(BlockPuzzleLogic.canPlace(grid, wide.shape, 0, 8))
        val tray = BlockPuzzleLogic.generateTray(6, Random(42))
        assertEquals(3, tray.size)
        assertTrue(BlockPuzzleLogic.canPlaceAny(grid, tray))
        assertNotNull(BlockPuzzleLogic.findBestHint(grid, tray))
    }

    @Test
    fun waterSortAll520LevelsMaintainExactInvariants() {
        for (lvl in 1..TOTAL_WATER_SORT_LEVELS) {
            val data = WaterSortLogic.generateLevel(lvl)
            assertEquals("Level $lvl mismatch", lvl, data.level)
            assertFalse("Level $lvl should not start solved", WaterSortLogic.isSolved(data.tubes))
            assertTrue("Level $lvl should have >= 2 empty slots total", data.tubes.sumOf { TUBE_CAPACITY - it.size } >= 2 * TUBE_CAPACITY)
            val counts = mutableMapOf<String, Int>()
            data.tubes.flatten().forEach { c -> counts[c] = (counts[c] ?: 0) + 1 }
            counts.forEach { (color, count) ->
                assertEquals("Level $lvl color $color must have $TUBE_CAPACITY units", TUBE_CAPACITY, count)
            }
            assertEquals(data.colorCount, counts.size)
        }
    }

    @Test
    fun waterSortPourAndHintWork() {
        val tubes = listOf(
            listOf("c0", "c0", "c1"),
            listOf("c1", "c1", "c1"),
            emptyList()
        )
        assertTrue(WaterSortLogic.canPour(tubes[0], tubes[1]))
        val poured = WaterSortLogic.pour(tubes, 0, 1)
        assertTrue(poured.valid)
        assertEquals(1, poured.pouredCount)
        assertEquals(listOf("c1", "c1", "c1", "c1"), poured.nextTubes[1])
        assertNotNull(WaterSortLogic.findHint(tubes))
    }

    @Test
    fun game2048SlideMergeAndMovesWork() {
        val (slid, gained, moved) = MiniGameLogic.slideRowLeft(listOf(2, 2, 4, 0))
        assertEquals(listOf(4, 4, 0, 0), slid)
        assertEquals(4, gained)
        assertTrue(moved)

        val board = listOf(
            listOf(2, 2, 0, 0),
            listOf(0, 0, 0, 0),
            listOf(0, 0, 0, 0),
            listOf(0, 0, 0, 0)
        )
        val res = MiniGameLogic.move2048(board, MoveDir.RIGHT)
        assertTrue(res.moved)
        assertEquals(listOf(0, 0, 0, 4), res.board[0])
        assertTrue(MiniGameLogic.hasMoves2048(res.board))
    }

    @Test
    fun sudokuSlidingMatch3RopeAndPipeLogicWork() {
        val (puzzle, solution) = MiniGameLogic.generateSudoku(1)
        assertEquals(9, puzzle.size)
        assertTrue(MiniGameLogic.isSudokuSolved(solution))
        assertFalse(MiniGameLogic.isSudokuSolved(puzzle))

        val sliding = MiniGameLogic.generateSlidingPuzzle(1, 4)
        assertEquals(16, sliding.size)
        assertTrue(sliding.toSet() == (0..15).toSet())

        val matchGrid = listOf(
            listOf(1, 1, 1, 2),
            listOf(3, 4, 5, 2),
            listOf(6, 7, 8, 2),
            listOf(0, 1, 2, 3)
        )
        val hits = MiniGameLogic.findMatch3(matchGrid)
        assertTrue(hits.containsAll(listOf(0 to 0, 0 to 1, 0 to 2, 0 to 3, 1 to 3, 2 to 3)))

        val nodes = listOf(
            MiniGameLogic.Pt(0f, 0f),
            MiniGameLogic.Pt(10f, 10f),
            MiniGameLogic.Pt(0f, 10f),
            MiniGameLogic.Pt(10f, 0f)
        )
        assertEquals(1, MiniGameLogic.countCrossings(nodes, listOf(0 to 1, 2 to 3)))
        assertEquals(listOf(false, true, false, false), MiniGameLogic.rotatePipe(listOf(true, false, false, false), 1))
    }

    @Test
    fun waterSortAutoFinishAndEconomyExtrasWork() {
        val uniformTubes = listOf(
            listOf("c0", "c0"),
            listOf("c0", "c0"),
            emptyList()
        )
        assertTrue(WaterSortLogic.canAutoFinish(uniformTubes))

        val mixedTubes = listOf(
            listOf("c0", "c1"),
            listOf("c0", "c0"),
            emptyList()
        )
        assertFalse(WaterSortLogic.canAutoFinish(mixedTubes))

        assertEquals(1.0, EconomyLogic.getStreakCoinMultiplier(1), 0.001)
        assertEquals(1.25, EconomyLogic.getStreakCoinMultiplier(3), 0.001)
        assertEquals(1.5, EconomyLogic.getStreakCoinMultiplier(6), 0.001)

        val small = EconomyLogic.rollMysteryBox(0.2)
        assertTrue(small.coins in 15..75)
        val jackpot = EconomyLogic.rollMysteryBox(0.95)
        assertEquals(75, jackpot.coins)
        assertEquals(3, jackpot.diamonds)
    }

    @Test
    fun dailyQuestsAndStateDefaultsAreValid() {
        assertEquals(3, GameCatalog.DAILY_QUESTS.size)
        val ids = GameCatalog.DAILY_QUESTS.map { it.id }.toSet()
        assertEquals(setOf("dq-play-2", "dq-lines-4", "dq-sort-2"), ids)
        GameCatalog.DAILY_QUESTS.forEach { q ->
            assertTrue(q.target > 0)
            assertTrue(q.coinReward > 0)
        }
        val state = PersistedState()
        assertEquals(0, state.dailyGamesPlayed)
        assertEquals(0, state.dailyLinesCleared)
        assertEquals(0, state.dailySortLevelsWon)
        assertEquals("", state.dailyQuestDateKey)
        assertTrue(state.claimedDailyQuestIds.isEmpty())
    }

    @Test
    fun arrowPuzzleAllDifficultyLevelsAreSolvableAndScale() {
        assertEquals(3, ArrowPuzzleLogic.MAX_LIVES)
        assertEquals("Easy", ArrowPuzzleLogic.difficultyFor(1))
        assertEquals("Medium", ArrowPuzzleLogic.difficultyFor(10))
        assertEquals("Hard", ArrowPuzzleLogic.difficultyFor(22))
        assertEquals("Expert", ArrowPuzzleLogic.difficultyFor(40))

        for (lvl in 1..45) {
            val board = ArrowPuzzleLogic.generateLevel(lvl)
            assertTrue("Arrow level $lvl must be solvable", ArrowPuzzleLogic.isSolvable(board.arrows, board.rows, board.cols))
            assertTrue("Arrow level $lvl must have >= 6 arrows", board.arrows.size >= 6)
            assertNotNull("Arrow level $lvl must have an immediate clear move", ArrowPuzzleLogic.findHint(board.arrows, board.rows, board.cols))
        }

        val easy = ArrowPuzzleLogic.generateLevel(1)
        val expert = ArrowPuzzleLogic.generateLevel(35)
        assertTrue(expert.rows > easy.rows)
        assertTrue(expert.arrows.size > easy.arrows.size)
    }

    @Test
    fun arrowPuzzleExactCollisionAndExitRulesWork() {
        val sample = listOf(
            ArrowTile(id = 1, row = 2, col = 1, dir = ArrowDir.RIGHT, colorIndex = 0),
            ArrowTile(id = 2, row = 2, col = 3, dir = ArrowDir.RIGHT, colorIndex = 1)
        )
        val blocked = ArrowPuzzleLogic.checkExit(sample, 5, 5, arrowId = 1)
        assertFalse(blocked.canExit)
        assertEquals(2, blocked.blockerId)
        assertEquals(2, blocked.blockerRow)
        assertEquals(3, blocked.blockerCol)

        val (exitRes, afterFirst) = ArrowPuzzleLogic.removeIfClear(sample, 5, 5, arrowId = 2)
        assertTrue(exitRes.canExit)
        assertEquals(1, afterFirst.size)

        val nowClear = ArrowPuzzleLogic.checkExit(afterFirst, 5, 5, arrowId = 1)
        assertTrue(nowClear.canExit)
    }
}
