package com.zyntrapuzzles.company.ui.games

import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectDragGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.ArrowDownward
import androidx.compose.material.icons.filled.ArrowUpward
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.logic.MiniGameLogic
import com.zyntrapuzzles.company.logic.MoveDir
import com.zyntrapuzzles.company.ui.components.GlossyButton
import com.zyntrapuzzles.company.ui.components.RealAdMobBanner
import com.zyntrapuzzles.company.ui.theme.ZyntraColors
import kotlin.math.abs
import kotlin.random.Random

@Composable
fun GameChromeBar(title: String, subtitle: String, onBack: () -> Unit, onReset: () -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xFF1E1740))
                .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                .clickable(onClick = onBack)
        ) { Icon(Icons.AutoMirrored.Filled.ArrowBack, null, tint = Color.White) }
        Spacer(Modifier.width(10.dp))
        Column(modifier = Modifier.weight(1f)) {
            Text(title, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 16.sp)
            Text(subtitle, color = ZyntraColors.Cyan, fontSize = 11.sp, fontWeight = FontWeight.Bold)
        }
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(38.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xFF1E1740))
                .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                .clickable(onClick = onReset)
        ) { Icon(Icons.Filled.Refresh, null, tint = ZyntraColors.Gold) }
    }
}

// ---------- SUDOKU 9×9 ----------
@Composable
fun SudokuScreen(
    stage: Int,
    onBack: () -> Unit,
    onClick: () -> Unit,
    onError: () -> Unit,
    onWin: (Int, Int, Int, Int) -> Unit
) {
    val (initial, solution) = remember(stage) { MiniGameLogic.generateSudoku(stage) }
    var grid by remember(stage) { mutableStateOf(initial) }
    var selected by remember(stage) { mutableStateOf<Pair<Int, Int>?>(null) }
    var mistakes by remember(stage) { mutableIntStateOf(0) }

    fun enterDigit(d: Int) {
        val (r, c) = selected ?: return
        if (initial[r][c] != 0) return
        val next = grid.mapIndexed { ri, row ->
            if (ri != r) row else row.mapIndexed { ci, v -> if (ci == c) d else v }
        }
        grid = next
        if (d != 0 && !MiniGameLogic.isValidSudoku(next, r, c, d)) {
            mistakes++
            onError()
        } else {
            onClick()
        }
        if (MiniGameLogic.isSudokuSolved(next)) {
            val stars = if (mistakes == 0) 3 else if (mistakes <= 2) 2 else 1
            onWin((1000 - mistakes * 120).coerceAtLeast(300), stars, 22, 85)
        }
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF102542), Color(0xFF081224))))
            .padding(10.dp)
    ) {
        GameChromeBar("Sudoku · Level $stage", "Mistakes: $mistakes", onBack) {
            grid = initial; selected = null; mistakes = 0
        }
        Spacer(Modifier.height(6.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
                .clip(RoundedCornerShape(12.dp))
                .background(Color(0xFF0F2145))
                .border(2.dp, ZyntraColors.Cyan, RoundedCornerShape(12.dp))
                .padding(4.dp)
        ) {
            Column(modifier = Modifier.fillMaxSize()) {
                for (r in 0 until 9) {
                    Row(modifier = Modifier.weight(1f).fillMaxWidth()) {
                        for (c in 0 until 9) {
                            val valNum = grid[r][c]
                            val isFixed = initial[r][c] != 0
                            val isSel = selected == (r to c)
                            val bad = valNum != 0 && !MiniGameLogic.isValidSudoku(grid, r, c, valNum)
                            val rightGap = if (c == 2 || c == 5) 3.dp else 1.dp
                            val botGap = if (r == 2 || r == 5) 3.dp else 1.dp
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .weight(1f)
                                    .aspectRatio(1f)
                                    .padding(end = rightGap, bottom = botGap)
                                    .background(
                                        when {
                                            isSel -> Color(0xFF0284C7)
                                            bad -> Color(0xFF7F1D1D)
                                            isFixed -> Color(0xFF1A3666)
                                            else -> Color(0xFF12264A)
                                        }
                                    )
                                    .clickable { selected = r to c; onClick() }
                            ) {
                                if (valNum != 0) {
                                    Text(
                                        "$valNum",
                                        color = if (bad) Color(0xFFFCA5A5) else if (isFixed) Color.White else ZyntraColors.Gold,
                                        fontWeight = if (isFixed) FontWeight.Black else FontWeight.Bold,
                                        fontSize = 15.sp
                                    )
                                }
                            }
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(14.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(5.dp), modifier = Modifier.fillMaxWidth()) {
            (1..9).forEach { d ->
                GlossyButton(
                    text = "$d",
                    onClick = { enterDigit(d) },
                    topColor = Color(0xFF38BDF8),
                    bottomColor = Color(0xFF1D4ED8),
                    textColor = Color.White,
                    height = 46.dp,
                    modifier = Modifier.weight(1f)
                )
            }
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
            GlossyButton(
                text = "Clear Cell",
                onClick = { enterDigit(0) },
                topColor = Color(0xFF475569),
                bottomColor = Color(0xFF1E293B),
                textColor = Color.White,
                modifier = Modifier.weight(1f)
            )
            GlossyButton(
                text = "Hint Cell",
                onClick = {
                    val empty = (0 until 9).flatMap { r -> (0 until 9).map { c -> r to c } }
                        .firstOrNull { (r, c) -> grid[r][c] == 0 }
                    if (empty != null) {
                        selected = empty
                        enterDigit(solution[empty.first][empty.second])
                    }
                },
                modifier = Modifier.weight(1f)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Lightbulb, null, tint = Color(0xFF022C22), modifier = Modifier.size(16.dp))
                    Spacer(Modifier.width(4.dp))
                    Text("Hint Cell", color = Color(0xFF022C22), fontWeight = FontWeight.Black, fontSize = 13.sp)
                }
            }
        }
        Spacer(Modifier.weight(1f))
        RealAdMobBanner()
    }
}

// ---------- 2048 ----------
@Composable
fun Game2048Screen(
    stage: Int,
    onBack: () -> Unit,
    onClick: () -> Unit,
    onClear: () -> Unit,
    onWin: (Int, Int, Int, Int) -> Unit
) {
    val targetTile = if (stage == 1) 256 else if (stage == 2) 512 else 2048
    fun newBoard(): List<List<Int>> {
        val empty = List(4) { List(4) { 0 } }
        return MiniGameLogic.spawn2048Tile(MiniGameLogic.spawn2048Tile(empty))
    }

    var board by remember(stage) { mutableStateOf(newBoard()) }
    var score by remember(stage) { mutableIntStateOf(0) }
    var gameOver by remember(stage) { mutableStateOf(false) }
    var dragAccX by remember { mutableStateOf(0f) }
    var dragAccY by remember { mutableStateOf(0f) }

    fun applyMove(dir: MoveDir) {
        if (gameOver) return
        val res = MiniGameLogic.move2048(board, dir)
        if (!res.moved) return
        val next = MiniGameLogic.spawn2048Tile(res.board)
        board = next
        score += res.gained
        if (res.gained > 0) onClear() else onClick()
        if (next.any { r -> r.any { it >= targetTile } }) {
            onWin(score, 3, 18, 70)
        } else if (!MiniGameLogic.hasMoves2048(next)) {
            gameOver = true
        }
    }

    fun tileColor(v: Int): Color = when (v) {
        0 -> Color(0xFF2E2216)
        2 -> Color(0xFF6366F1)
        4 -> Color(0xFF8B5CF6)
        8 -> Color(0xFFEC4899)
        16 -> Color(0xFFF43F5E)
        32 -> Color(0xFFF97316)
        64 -> Color(0xFFF59E0B)
        128 -> Color(0xFFEAB308)
        256 -> Color(0xFF22C55E)
        512 -> Color(0xFF06B6D4)
        else -> Color(0xFFFACC15)
    }

    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF33200F), Color(0xFF140C06))))
            .padding(12.dp)
    ) {
        GameChromeBar("2048 · Goal $targetTile", "Score: $score", onBack) {
            board = newBoard(); score = 0; gameOver = false
        }
        Spacer(Modifier.height(10.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
                .clip(RoundedCornerShape(18.dp))
                .background(Color(0xFF1F140A))
                .border(2.dp, ZyntraColors.Gold, RoundedCornerShape(18.dp))
                .pointerInput(Unit) {
                    detectDragGestures(
                        onDragStart = { dragAccX = 0f; dragAccY = 0f },
                        onDrag = { change, dragAmount ->
                            change.consume()
                            dragAccX += dragAmount.x
                            dragAccY += dragAmount.y
                        },
                        onDragEnd = {
                            if (abs(dragAccX) > abs(dragAccY) && abs(dragAccX) > 36f) {
                                applyMove(if (dragAccX > 0) MoveDir.RIGHT else MoveDir.LEFT)
                            } else if (abs(dragAccY) > 36f) {
                                applyMove(if (dragAccY > 0) MoveDir.DOWN else MoveDir.UP)
                            }
                        }
                    )
                }
                .padding(8.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxSize()) {
                for (r in 0 until 4) {
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.weight(1f).fillMaxWidth()) {
                        for (c in 0 until 4) {
                            val v = board[r][c]
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .weight(1f)
                                    .aspectRatio(1f)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(tileColor(v))
                            ) {
                                if (v > 0) {
                                    Text("$v", color = if (v >= 1024) Color(0xFF1F1302) else Color.White, fontWeight = FontWeight.Black, fontSize = if (v >= 1000) 18.sp else 24.sp)
                                }
                            }
                        }
                    }
                }
            }
            if (gameOver) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier
                        .fillMaxSize()
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xE80A0618))
                        .padding(16.dp)
                ) {
                    Text("No Moves Left!", color = ZyntraColors.Rose, fontWeight = FontWeight.Black, fontSize = 22.sp)
                    Spacer(Modifier.height(6.dp))
                    Text("Score: $score", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Spacer(Modifier.height(14.dp))
                    GlossyButton("RESTART", onClick = { board = newBoard(); score = 0; gameOver = false }, modifier = Modifier.fillMaxWidth())
                }
            }
        }
        Spacer(Modifier.height(16.dp))
        Text("Swipe board or use arrows:", color = ZyntraColors.TextMuted, fontSize = 11.sp)
        Spacer(Modifier.height(8.dp))
        GlossyButton("UP", { applyMove(MoveDir.UP) }, modifier = Modifier.width(120.dp)) {
            Icon(Icons.Filled.ArrowUpward, null, tint = Color(0xFF022C22))
        }
        Spacer(Modifier.height(6.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(12.dp)) {
            GlossyButton("LEFT", { applyMove(MoveDir.LEFT) }, modifier = Modifier.width(105.dp))
            GlossyButton("RIGHT", { applyMove(MoveDir.RIGHT) }, modifier = Modifier.width(105.dp))
        }
        Spacer(Modifier.height(6.dp))
        GlossyButton("DOWN", { applyMove(MoveDir.DOWN) }, modifier = Modifier.width(120.dp)) {
            Icon(Icons.Filled.ArrowDownward, null, tint = Color(0xFF022C22))
        }
        Spacer(Modifier.weight(1f))
        RealAdMobBanner()
    }
}

// ---------- SLIDING NUMBER PUZZLE (15-Puzzle) ----------
@Composable
fun SlidingNumberScreen(
    stage: Int,
    onBack: () -> Unit,
    onClick: () -> Unit,
    onWin: (Int, Int, Int, Int) -> Unit
) {
    var tiles by remember(stage) { mutableStateOf(MiniGameLogic.generateSlidingPuzzle(stage)) }
    var moves by remember(stage) { mutableIntStateOf(0) }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF1F2454), Color(0xFF0B0D24))))
            .padding(12.dp)
    ) {
        GameChromeBar("Number Puzzle · Level $stage", "Moves: $moves", onBack) {
            tiles = MiniGameLogic.generateSlidingPuzzle(stage); moves = 0
        }
        Spacer(Modifier.height(12.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
                .clip(RoundedCornerShape(18.dp))
                .background(Color(0xFF101433))
                .border(2.dp, Color(0xFF818CF8), RoundedCornerShape(18.dp))
                .padding(8.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxSize()) {
                for (r in 0 until 4) {
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.weight(1f).fillMaxWidth()) {
                        for (c in 0 until 4) {
                            val idx = r * 4 + c
                            val v = tiles[idx]
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .weight(1f)
                                    .aspectRatio(1f)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(if (v == 0) Color(0x22FFFFFF) else Color(0xFF4F46E5))
                                    .border(1.dp, if (v == 0) Color.Transparent else Color(0x88C7D2FE), RoundedCornerShape(12.dp))
                                    .clickable(enabled = v != 0) {
                                        if (MiniGameLogic.canSlide(tiles, idx)) {
                                            val empty = tiles.indexOf(0)
                                            val next = tiles.toMutableList()
                                            next[empty] = v
                                            next[idx] = 0
                                            tiles = next
                                            moves++
                                            onClick()
                                            if (MiniGameLogic.isSlidingSolved(next)) {
                                                onWin((900 - moves * 6).coerceAtLeast(250), if (moves < 60) 3 else 2, 14, 60)
                                            }
                                        }
                                    }
                            ) {
                                if (v != 0) Text("$v", color = Color.White, fontWeight = FontWeight.Black, fontSize = 22.sp)
                            }
                        }
                    }
                }
            }
        }
        Spacer(Modifier.weight(1f))
        RealAdMobBanner()
    }
}

// ---------- MATCH 3 ----------
@Composable
fun Match3Screen(
    stage: Int,
    onBack: () -> Unit,
    onClick: () -> Unit,
    onClear: () -> Unit,
    onWin: (Int, Int, Int, Int) -> Unit
) {
    val size = 6
    val gemColors = listOf(Color(0xFFF43F5E), Color(0xFF38BDF8), Color(0xFF10B981), Color(0xFFFACC15), Color(0xFFA855F7))
    val targetScore = 300 + stage * 80
    fun genGrid(): List<List<Int>> {
        val rng = Random(stage * 71 + 9)
        return List(size) { List(size) { rng.nextInt(gemColors.size) } }
    }
    var grid by remember(stage) { mutableStateOf(genGrid()) }
    var selected by remember(stage) { mutableStateOf<Pair<Int, Int>?>(null) }
    var score by remember(stage) { mutableIntStateOf(0) }
    var movesLeft by remember(stage) { mutableIntStateOf(20) }
    var gameOver by remember(stage) { mutableStateOf(false) }

    fun resolveBoard(startGrid: List<List<Int>>): Pair<List<List<Int>>, Int> {
        val cur = startGrid.map { it.toMutableList() }
        var total = 0
        repeat(5) {
            val hits = MiniGameLogic.findMatch3(cur)
            if (hits.isEmpty()) return cur.map { it.toList() } to total
            total += hits.size * 30
            hits.forEach { (r, c) -> cur[r][c] = -1 }
            for (c in 0 until size) {
                val kept = (size - 1 downTo 0).mapNotNull { r -> cur[r][c].takeIf { it >= 0 } }.toMutableList()
                while (kept.size < size) kept.add(Random.nextInt(gemColors.size))
                for (r in 0 until size) cur[size - 1 - r][c] = kept[r]
            }
        }
        return cur.map { it.toList() } to total
    }

    Column(
        modifier = Modifier
            .fillMaxSize()
            .background(Brush.verticalGradient(listOf(Color(0xFF3B1332), Color(0xFF150714))))
            .padding(12.dp)
    ) {
        GameChromeBar("Match 3 · Goal $targetScore", "Score: $score · Moves: $movesLeft", onBack) {
            grid = genGrid(); score = 0; movesLeft = 20; selected = null; gameOver = false
        }
        Spacer(Modifier.height(10.dp))
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
                .clip(RoundedCornerShape(16.dp))
                .background(Color(0xFF1F0A1B))
                .border(2.dp, Color(0xFFF43F5E), RoundedCornerShape(16.dp))
                .padding(6.dp)
        ) {
            Column(verticalArrangement = Arrangement.spacedBy(4.dp), modifier = Modifier.fillMaxSize()) {
                for (r in 0 until size) {
                    Row(horizontalArrangement = Arrangement.spacedBy(4.dp), modifier = Modifier.weight(1f).fillMaxWidth()) {
                        for (c in 0 until size) {
                            val gem = grid[r][c]
                            val isSel = selected == (r to c)
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .aspectRatio(1f)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(gemColors[gem.coerceIn(0, gemColors.lastIndex)])
                                    .border(if (isSel) 3.dp else 1.dp, if (isSel) Color.White else Color(0x55FFFFFF), RoundedCornerShape(10.dp))
                                    .clickable(enabled = !gameOver) {
                                        val s = selected
                                        if (s == null) {
                                            selected = r to c; onClick()
                                        } else if (s == (r to c)) {
                                            selected = null
                                        } else if (abs(s.first - r) + abs(s.second - c) == 1) {
                                            val swapped = grid.map { it.toMutableList() }
                                            val tmp = swapped[s.first][s.second]
                                            swapped[s.first][s.second] = swapped[r][c]
                                            swapped[r][c] = tmp
                                            val (resolved, pts) = resolveBoard(swapped)
                                            if (pts > 0) {
                                                grid = resolved
                                                score += pts
                                                movesLeft = (movesLeft - 1).coerceAtLeast(0)
                                                onClear()
                                                if (score >= targetScore) {
                                                    onWin(score, if (movesLeft >= 6) 3 else 2, 18, 75)
                                                } else if (movesLeft <= 0) {
                                                    gameOver = true
                                                }
                                            }
                                            selected = null
                                        } else {
                                            selected = r to c; onClick()
                                        }
                                    }
                            )
                        }
                    }
                }
            }
            if (gameOver) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier
                        .fillMaxSize()
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0xE8150714))
                        .padding(16.dp)
                ) {
                    Text("Out of Moves!", color = ZyntraColors.Rose, fontWeight = FontWeight.Black, fontSize = 22.sp)
                    Spacer(Modifier.height(6.dp))
                    Text("Score: $score / $targetScore", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 14.sp)
                    Spacer(Modifier.height(14.dp))
                    GlossyButton("RESTART LEVEL", onClick = { grid = genGrid(); score = 0; movesLeft = 20; selected = null; gameOver = false }, modifier = Modifier.fillMaxWidth())
                }
            }
        }
        Spacer(Modifier.weight(1f))
        RealAdMobBanner()
    }
}
