package com.zyntrapuzzles.company.ui.games

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.logic.MiniGameLogic
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.ui.components.GlossyButton
import com.zyntrapuzzles.company.ui.components.RealAdMobBanner
import com.zyntrapuzzles.company.ui.theme.ZyntraColors
import kotlinx.coroutines.delay
import kotlin.math.abs
import kotlin.random.Random

/**
 * Dispatcher for the remaining 13 genuinely playable native Compose puzzle games.
 */
@Composable
fun MiniGameDispatcherScreen(
    gameId: GameId,
    stage: Int,
    onBack: () -> Unit,
    onClick: () -> Unit,
    onClear: () -> Unit,
    onError: () -> Unit,
    onWin: (Int, Int, Int, Int) -> Unit
) {
    Column(modifier = Modifier.fillMaxSize().background(Color(0xFF080512))) {
        Box(modifier = Modifier.weight(1f).fillMaxWidth()) {
            when (gameId) {
                GameId.MEMORY -> MemoryCardsScreen(stage, onBack, onClick, onClear, onWin)
                GameId.WORD_SEARCH -> WordSearchScreen(stage, onBack, onClick, onClear, onWin)
                GameId.CONNECT_DOTS -> ConnectDotsScreen(stage, onBack, onClick, onWin)
                GameId.UNBLOCK -> UnblockPuzzleScreen(stage, onBack, onClick, onWin)
                GameId.ROPE -> RopeUntangleScreen(stage, onBack, onClick, onWin)
                GameId.PIPE_CONNECT -> PipeConnectScreen(stage, onBack, onClick, onWin)
                GameId.JIGSAW -> JigsawSwapScreen(stage, onBack, onClick, onWin)
                GameId.MAZE -> MazeRunnerScreen(stage, onBack, onClick, onWin)
                GameId.MAHJONG -> MahjongMatchScreen(stage, onBack, onClick, onClear, onWin)
                GameId.HEXA_PUZZLE -> HexaBlastScreen(stage, onBack, onClear, onWin)
                GameId.PATTERN_MASTER -> PatternMasterScreen(stage, onBack, onClick, onError, onWin)
                GameId.TILE_MATCH -> TileMatchTrayScreen(stage, onBack, onClick, onClear, onError, onWin)
                GameId.NUMBER_CONNECT -> NumberConnectScreen(stage, onBack, onClick, onError, onWin)
                else -> MemoryCardsScreen(stage, onBack, onClick, onClear, onWin)
            }
        }
        Box(modifier = Modifier.fillMaxWidth().padding(horizontal = 10.dp, vertical = 4.dp)) {
            RealAdMobBanner()
        }
    }
}

@Composable
private fun MemoryCardsScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onClear: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val icons = listOf("◆", "★", "♣", "♠", "♥", "▲", "●", "◈")
    var cards by remember(stage) { mutableStateOf((icons + icons).shuffled(Random(stage * 19))) }
    var flipped by remember(stage) { mutableStateOf<List<Int>>(emptyList()) }
    var matched by remember(stage) { mutableStateOf<Set<Int>>(emptySet()) }
    var moves by remember(stage) { mutableIntStateOf(0) }

    LaunchedEffect(flipped) {
        if (flipped.size == 2) {
            moves++
            delay(420)
            if (cards[flipped[0]] == cards[flipped[1]]) {
                matched = matched + flipped.toSet()
                onClear()
                if (matched.size == cards.size) onWin((800 - moves * 15).coerceAtLeast(250), 3, 14, 55)
            }
            flipped = emptyList()
        }
    }

    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF3B143D), Color(0xFF140617)))).padding(12.dp)) {
        GameChromeBar("Memory Cards · Lv $stage", "Pairs: ${matched.size / 2}/8 · Moves: $moves", onBack) {
            cards = (icons + icons).shuffled(); flipped = emptyList(); matched = emptySet(); moves = 0
        }
        Spacer(Modifier.height(14.dp))
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            for (r in 0 until 4) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until 4) {
                        val i = r * 4 + c
                        val shown = i in flipped || i in matched
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .weight(1f).aspectRatio(1f)
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (i in matched) Color(0xFF065F46) else if (shown) Color(0xFFEC4899) else Color(0xFF2F1230))
                                .border(1.5.dp, Color(0x88F9A8D4), RoundedCornerShape(14.dp))
                                .clickable(enabled = !shown && flipped.size < 2) {
                                    flipped = flipped + i; onClick()
                                }
                        ) { Text(if (shown) cards[i] else "?", color = Color.White, fontWeight = FontWeight.Black, fontSize = 24.sp) }
                    }
                }
            }
        }
    }
}

@Composable
private fun WordSearchScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onClear: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val wordPacks = remember {
        listOf(
            listOf("ZYNTRA", "CROWN", "GEMS", "STAR"),
            listOf("GOLD", "LEVEL", "SCORE", "PLAY"),
            listOf("MOON", "SOLAR", "NOVA", "ORBIT"),
            listOf("RIVER", "CLOUD", "STONE", "LEAF"),
            listOf("CORAL", "PEARL", "TIDE", "WAVE"),
            listOf("LOGIC", "BRAIN", "SOLVE", "FOCUS")
        )
    }
    val words = remember(stage) { wordPacks[(stage - 1).coerceAtLeast(0) % wordPacks.size] }
    val grid = remember(stage) {
        val rng = Random(stage * 97 + 13)
        val alpha = "ABCDEFGHJKLMNPRSTUVWXYZ"
        words.map { w ->
            val padNeeded = (7 - w.length).coerceAtLeast(0)
            val before = if (padNeeded > 0) rng.nextInt(padNeeded + 1) else 0
            val after = padNeeded - before
            val prefix = buildString { repeat(before) { append(alpha[rng.nextInt(alpha.length)]) } }
            val suffix = buildString { repeat(after) { append(alpha[rng.nextInt(alpha.length)]) } }
            (prefix + w + suffix).toList()
        }.shuffled(rng)
    }
    var found by remember(stage) { mutableStateOf<Set<String>>(emptySet()) }
    var buffer by remember(stage) { mutableStateOf("") }
    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF103330), Color(0xFF071717)))).padding(12.dp)) {
        GameChromeBar("Word Search · Lv $stage", "Found: ${found.size}/${words.size}", onBack) {
            found = emptySet(); buffer = ""
        }
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
            words.forEach { w ->
                val isFound = w in found
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .weight(1f)
                        .clip(RoundedCornerShape(8.dp))
                        .background(if (isFound) Color(0xFF065F46) else Color(0xFF0F2D2B))
                        .border(1.dp, if (isFound) ZyntraColors.EmeraldLight else ZyntraColors.Gold.copy(alpha = 0.5f), RoundedCornerShape(8.dp))
                        .padding(vertical = 4.dp, horizontal = 4.dp)
                ) {
                    Text(
                        if (isFound) "✓ $w" else w,
                        color = if (isFound) ZyntraColors.EmeraldLight else ZyntraColors.Gold,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Black,
                        maxLines = 1
                    )
                }
            }
        }
        Spacer(Modifier.height(6.dp))
        Text("Selected: ${buffer.ifEmpty { "Tap letters..." }}", color = ZyntraColors.Cyan, fontWeight = FontWeight.Black, fontSize = 13.sp)
        Spacer(Modifier.height(10.dp))
        Column(verticalArrangement = Arrangement.spacedBy(5.dp)) {
            grid.forEach { row ->
                Row(horizontalArrangement = Arrangement.spacedBy(5.dp), modifier = Modifier.fillMaxWidth()) {
                    row.forEach { ch ->
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .weight(1f).aspectRatio(1f)
                                .clip(RoundedCornerShape(10.dp))
                                .background(Color(0xFF134E4A))
                                .border(1.dp, ZyntraColors.EmeraldLight.copy(alpha = 0.5f), RoundedCornerShape(10.dp))
                                .clickable {
                                    onClick()
                                    val next = buffer + ch
                                    if (next in words) {
                                        found = found + next
                                        buffer = ""
                                        onClear()
                                        if (found.size == words.size) onWin(600, 3, 16, 65)
                                    } else {
                                        buffer = if (next.length >= 7) "" else next
                                    }
                                }
                        ) { Text("$ch", color = Color.White, fontWeight = FontWeight.Black, fontSize = 18.sp) }
                    }
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        GlossyButton("CLEAR SELECTION", { buffer = "" }, modifier = Modifier.fillMaxWidth())
    }
}

@Composable
private fun ConnectDotsScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val pairCount = when {
        stage <= 2 -> 4
        stage <= 5 -> 5
        else -> 6
    }
    var matched by remember(stage) { mutableStateOf<Set<Int>>(emptySet()) }
    var active by remember(stage) { mutableStateOf<Int?>(null) }
    val colors = listOf(
        Color(0xFF38BDF8),
        Color(0xFFF43F5E),
        Color(0xFF10B981),
        Color(0xFFFACC15),
        Color(0xFFA855F7),
        Color(0xFFFB923C)
    )
    val leftOrder = remember(stage) { (0 until pairCount).shuffled(Random(stage * 31 + 7)) }
    val rightOrder = remember(stage) { (0 until pairCount).shuffled(Random(stage * 47 + 19)) }
    val dotSize = if (pairCount >= 6) 46.dp else if (pairCount == 5) 52.dp else 58.dp
    val dotGap = if (pairCount >= 6) 14.dp else 20.dp

    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF132952), Color(0xFF071124)))).padding(12.dp)) {
        GameChromeBar("Connect Dots · Lv $stage", "Linked: ${matched.size}/$pairCount", onBack) {
            matched = emptySet(); active = null
        }
        Spacer(Modifier.height(16.dp))
        Row(horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth().padding(horizontal = 24.dp)) {
            Column(verticalArrangement = Arrangement.spacedBy(dotGap)) {
                leftOrder.forEach { id ->
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier.size(dotSize).clip(CircleShape).background(colors[id])
                            .border(3.dp, if (active == id) Color.White else if (id in matched) ZyntraColors.EmeraldLight else Color.Transparent, CircleShape)
                            .clickable { active = id; onClick() }
                    ) { Text("${id + 1}", color = Color(0xFF0F172A), fontWeight = FontWeight.Black, fontSize = 18.sp) }
                }
            }
            Column(verticalArrangement = Arrangement.spacedBy(dotGap)) {
                rightOrder.forEach { id ->
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier.size(dotSize).clip(CircleShape).background(colors[id])
                            .border(3.dp, if (id in matched) ZyntraColors.EmeraldLight else Color.Transparent, CircleShape)
                            .clickable {
                                if (active == id) {
                                    matched = matched + id
                                    active = null
                                    onClick()
                                    if (matched.size == pairCount) onWin(550 + stage * 45, 3, 16 + stage * 2, 65 + stage * 8)
                                }
                            }
                    ) { Text("${id + 1}", color = Color(0xFF0F172A), fontWeight = FontWeight.Black, fontSize = 18.sp) }
                }
            }
        }
    }
}

@Composable
private fun UnblockPuzzleScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val initB1 = if (stage % 2 == 0) 0 else 1
    val initB2 = if (stage % 3 == 0) 1 else 0
    val hasThirdBlocker = stage >= 3
    val initB3 = if (stage % 2 == 0) 1 else 0
    var coreX by remember(stage) { mutableIntStateOf(0) }
    var blockerY by remember(stage) { mutableIntStateOf(initB1) }
    var blocker2Y by remember(stage) { mutableIntStateOf(initB2) }
    var blocker3Y by remember(stage) { mutableIntStateOf(initB3) }
    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF3D2112), Color(0xFF170B06)))).padding(12.dp)) {
        GameChromeBar("Unblock Puzzle · Lv $stage", "Slide gold core to Exit →", onBack) {
            coreX = 0; blockerY = initB1; blocker2Y = initB2; blocker3Y = initB3
        }
        Spacer(Modifier.height(14.dp))
        Text("Tap vertical barriers to clear Row 2, then slide the Gold Core to Exit!", color = ZyntraColors.Gold, fontSize = 11.sp)
        Spacer(Modifier.height(14.dp))
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            for (r in 0 until 4) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until 5) {
                        val isCore = r == 1 && (c == coreX || c == coreX + 1)
                        val isB1 = c == 2 && (r == blockerY || r == blockerY + 1)
                        val isB2 = c == 3 && (r == blocker2Y || r == blocker2Y + 1)
                        val isB3 = hasThirdBlocker && c == 4 && (r == blocker3Y || r == blocker3Y + 1)
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(10.dp))
                                .background(
                                    when {
                                        isCore -> ZyntraColors.Gold
                                        isB1 -> Color(0xFFF97316)
                                        isB2 -> Color(0xFFFB7185)
                                        isB3 -> Color(0xFFA855F7)
                                        r == 1 && c == 4 -> Color(0x3310B981)
                                        else -> Color(0xFF28160B)
                                    }
                                )
                                .clickable {
                                    when {
                                        isB1 -> { blockerY = if (blockerY == 0) 2 else 0; onClick() }
                                        isB2 -> { blocker2Y = if (blocker2Y == 0) 2 else 0; onClick() }
                                        isB3 -> { blocker3Y = if (blocker3Y == 0) 2 else 0; onClick() }
                                        isCore -> {
                                            val nextC = coreX + 2
                                            val blocked = (nextC == 2 && (1 == blockerY || 1 == blockerY + 1)) ||
                                                (nextC == 3 && (1 == blocker2Y || 1 == blocker2Y + 1)) ||
                                                (hasThirdBlocker && nextC == 4 && (1 == blocker3Y || 1 == blocker3Y + 1))
                                            if (!blocked) {
                                                coreX = (coreX + 1).coerceAtMost(3)
                                                onClick()
                                                if (coreX == 3) onWin(650 + stage * 50, 3, 18 + stage * 2, 70 + stage * 10)
                                            }
                                        }
                                    }
                                }
                        ) {
                            if (r == 1 && c == 4 && !isCore && !isB3) Text("EXIT", color = ZyntraColors.EmeraldLight, fontSize = 9.sp, fontWeight = FontWeight.Black)
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun RopeUntangleScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val nodeCount = (4 + (stage - 1) / 2).coerceIn(4, 7)
    val edges = remember(stage) {
        buildList {
            for (i in 0 until nodeCount) add(i to (i + 1) % nodeCount)
            if (nodeCount >= 5) add(0 to 2)
            if (nodeCount >= 6) add(0 to 3)
        }
    }
    val initialNodes = remember(stage) {
        val solved = List(nodeCount) { i ->
            val angle = (2.0 * Math.PI * i) / nodeCount - Math.PI / 2.0
            MiniGameLogic.Pt(
                (0.5 + 0.36 * kotlin.math.cos(angle)).toFloat(),
                (0.5 + 0.36 * kotlin.math.sin(angle)).toFloat()
            )
        }
        val rng = Random(stage * 73 + 5)
        var candidate = solved
        for (attempt in 0 until 20) {
            val shuffled = solved.shuffled(rng)
            if (MiniGameLogic.countCrossings(shuffled, edges) >= 1) {
                candidate = shuffled
                break
            }
        }
        if (MiniGameLogic.countCrossings(candidate, edges) == 0) {
            val forced = solved.toMutableList()
            val tmp = forced[1]; forced[1] = forced[2]; forced[2] = tmp
            candidate = forced
        }
        candidate
    }
    var nodes by remember(stage) { mutableStateOf(initialNodes) }
    var selected by remember(stage) { mutableStateOf<Int?>(null) }
    val crossings = MiniGameLogic.countCrossings(nodes, edges)

    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF2E1848), Color(0xFF10081C)))).padding(12.dp)) {
        GameChromeBar("Rope Puzzle · Lv $stage", "Pins: $nodeCount · Crossings: $crossings", onBack) {
            nodes = initialNodes; selected = null
        }
        Text("Tap two numbered pin buttons below to swap positions until 0 ropes cross.", color = ZyntraColors.Gold, fontSize = 11.sp)
        Spacer(Modifier.height(8.dp))
        Box(modifier = Modifier.fillMaxWidth().aspectRatio(1f).clip(RoundedCornerShape(18.dp)).background(Color(0xFF160B26)).border(2.dp, Color(0xFFC084FC), RoundedCornerShape(18.dp))) {
            Canvas(modifier = Modifier.fillMaxSize().padding(22.dp)) {
                edges.forEach { (a, b) ->
                    drawLine(
                        color = if (crossings > 0) Color(0xFFF43F5E) else Color(0xFF4ADE80),
                        start = Offset(nodes[a].x * size.width, nodes[a].y * size.height),
                        end = Offset(nodes[b].x * size.width, nodes[b].y * size.height),
                        strokeWidth = 8f,
                        cap = StrokeCap.Round
                    )
                }
                nodes.forEachIndexed { idx, pt ->
                    val isSel = selected == idx
                    drawCircle(
                        color = if (isSel) ZyntraColors.Cyan else ZyntraColors.Gold,
                        radius = if (isSel) 26f else 20f,
                        center = Offset(pt.x * size.width, pt.y * size.height)
                    )
                }
            }
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
            for (i in 0 until nodeCount) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier.weight(1f).height(44.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (selected == i) ZyntraColors.Cyan else Color(0xFF3B1E66))
                        .border(2.dp, if (selected == i) Color.White else ZyntraColors.Gold, RoundedCornerShape(12.dp))
                        .clickable {
                            val s = selected
                            if (s == null) {
                                selected = i; onClick()
                            } else if (s == i) {
                                selected = null
                            } else {
                                val next = nodes.toMutableList()
                                val tmp = next[s]; next[s] = next[i]; next[i] = tmp
                                nodes = next; selected = null; onClick()
                                if (MiniGameLogic.countCrossings(next, edges) == 0) {
                                    onWin(720 + stage * 60, 3, 20 + stage * 3, 80 + stage * 12)
                                }
                            }
                        }
                ) {
                    Text("${i + 1}", color = if (selected == i) Color(0xFF082F49) else Color.White, fontWeight = FontWeight.Black, fontSize = 15.sp)
                }
            }
        }
    }
}

@Composable
private fun PipeConnectScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val size = if (stage <= 2) 3 else 4
    val total = size * size
    val initialRots = remember(stage) {
        val rng = Random(stage * 61 + 17)
        List(total) { idx ->
            if (idx == 0) 1 else if (rng.nextInt(10) < (5 + stage).coerceAtMost(9)) rng.nextInt(1, 4) else 0
        }
    }
    var rots by remember(stage) { mutableStateOf(initialRots) }
    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF10323A), Color(0xFF061519)))).padding(12.dp)) {
        GameChromeBar("Pipe Connect · Lv $stage", "${size}×${size} · Align all conduits horizontal!", onBack) {
            rots = initialRots
        }
        Spacer(Modifier.height(14.dp))
        Column(verticalArrangement = Arrangement.spacedBy(if (size >= 4) 6.dp else 8.dp)) {
            for (r in 0 until size) {
                Row(horizontalArrangement = Arrangement.spacedBy(if (size >= 4) 6.dp else 8.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until size) {
                        val idx = r * size + c
                        val aligned = rots[idx] % 2 == 0
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(12.dp))
                                .background(if (aligned) Color(0xFF0F766E) else Color(0xFF1E293B))
                                .border(2.dp, if (aligned) ZyntraColors.Cyan else ZyntraColors.Border, RoundedCornerShape(12.dp))
                                .clickable {
                                    val next = rots.toMutableList()
                                    next[idx] = (next[idx] + 1) % 4
                                    rots = next
                                    onClick()
                                    if (next.all { it % 2 == 0 }) onWin(640 + stage * 55, 3, 16 + stage * 2, 70 + stage * 10)
                                }
                        ) { Text(if (aligned) "━━" else "┃", color = Color.White, fontWeight = FontWeight.Black, fontSize = if (size >= 4) 20.sp else 26.sp) }
                    }
                }
            }
        }
    }
}

@Composable
private fun JigsawSwapScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    var order by remember(stage) { mutableStateOf((0..8).shuffled(Random(stage * 37))) }
    var sel by remember(stage) { mutableStateOf<Int?>(null) }
    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF302210), Color(0xFF140E07)))).padding(12.dp)) {
        GameChromeBar("Jigsaw · Lv $stage", "Swap tiles into 1 → 9 order", onBack) {
            order = (0..8).shuffled(); sel = null
        }
        Spacer(Modifier.height(14.dp))
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            for (r in 0 until 3) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until 3) {
                        val idx = r * 3 + c
                        val v = order[idx]
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(12.dp))
                                .background(if (v == idx) Color(0xFF047857) else Color(0xFFD97706))
                                .border(3.dp, if (sel == idx) Color.White else ZyntraColors.Gold, RoundedCornerShape(12.dp))
                                .clickable {
                                    val s = sel
                                    if (s == null) { sel = idx; onClick() }
                                    else {
                                        val next = order.toMutableList()
                                        val tmp = next[s]; next[s] = next[idx]; next[idx] = tmp
                                        order = next; sel = null; onClick()
                                        if (next.withIndex().all { (i, valI) -> i == valI }) onWin(600, 3, 15, 65)
                                    }
                                }
                        ) { Text("${v + 1}", color = Color.White, fontWeight = FontWeight.Black, fontSize = 26.sp) }
                    }
                }
            }
        }
    }
}

@Composable
private fun MazeRunnerScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val size = when {
        stage <= 2 -> 5
        stage <= 5 -> 6
        else -> 7
    }
    val goal = (size - 1) to (size - 1)
    val walls = remember(stage) {
        val rng = Random(stage * 431 + 29)
        // Carve a guaranteed winding path from (0,0) to (size-1, size-1)
        val path = mutableSetOf(0 to 0)
        var cr = 0
        var cc = 0
        while (cr < size - 1 || cc < size - 1) {
            if (cr == size - 1) cc++
            else if (cc == size - 1) cr++
            else if (rng.nextBoolean()) cr++
            else cc++
            path.add(cr to cc)
        }
        val wallTarget = (size * size * 0.34).toInt()
        val chosen = mutableSetOf<Pair<Int, Int>>()
        var tries = 0
        while (chosen.size < wallTarget && tries < 200) {
            val r = rng.nextInt(size)
            val c = rng.nextInt(size)
            val cell = r to c
            if (cell !in path && cell != goal) chosen.add(cell)
            tries++
        }
        chosen.toSet()
    }
    var pos by remember(stage) { mutableStateOf(0 to 0) }
    fun move(dr: Int, dc: Int) {
        val nr = (pos.first + dr).coerceIn(0, size - 1)
        val nc = (pos.second + dc).coerceIn(0, size - 1)
        if ((nr to nc) !in walls) {
            pos = nr to nc
            onClick()
            if (pos == goal) onWin(600 + stage * 55, 3, 15 + stage * 2, 65 + stage * 10)
        }
    }
    Column(horizontalAlignment = Alignment.CenterHorizontally, modifier = Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF0D362C), Color(0xFF061813)))).padding(12.dp)) {
        GameChromeBar("Maze · Lv $stage", "Grid ${size}×${size} · Reach Exit!", onBack) { pos = 0 to 0 }
        Column(verticalArrangement = Arrangement.spacedBy(4.dp), modifier = Modifier.fillMaxWidth()) {
            for (r in 0 until size) {
                Row(horizontalArrangement = Arrangement.spacedBy(4.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until size) {
                        val isWall = (r to c) in walls
                        val isPlayer = pos == (r to c)
                        val isGoal = r == goal.first && c == goal.second
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(8.dp))
                                .background(if (isWall) Color(0xFF0F172A) else if (isPlayer) ZyntraColors.Cyan else if (isGoal) ZyntraColors.Gold else Color(0xFF14532D))
                        ) {
                            if (isPlayer) Text("●", color = Color(0xFF082F49), fontSize = if (size >= 7) 18.sp else 24.sp)
                            else if (isGoal) Text("★", color = Color(0xFF1F1302), fontSize = if (size >= 7) 16.sp else 20.sp)
                        }
                    }
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        GlossyButton("UP", { move(-1, 0) }, modifier = Modifier.size(width = 110.dp, height = 42.dp))
        Spacer(Modifier.height(6.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
            GlossyButton("LEFT", { move(0, -1) }, modifier = Modifier.size(width = 100.dp, height = 42.dp))
            GlossyButton("RIGHT", { move(0, 1) }, modifier = Modifier.size(width = 100.dp, height = 42.dp))
        }
        Spacer(Modifier.height(6.dp))
        GlossyButton("DOWN", { move(1, 0) }, modifier = Modifier.size(width = 110.dp, height = 42.dp))
    }
}

@Composable
private fun MahjongMatchScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onClear: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val syms = listOf("龍", "風", "竹", "梅", "菊", "蘭")
    var tiles by remember(stage) { mutableStateOf((syms + syms).shuffled(Random(stage * 23))) }
    var removed by remember(stage) { mutableStateOf<Set<Int>>(emptySet()) }
    var sel by remember(stage) { mutableStateOf<Int?>(null) }
    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF193825), Color(0xFF08150E)))).padding(12.dp)) {
        GameChromeBar("Mahjong · Lv $stage", "Tiles left: ${tiles.size - removed.size}", onBack) {
            tiles = (syms + syms).shuffled(); removed = emptySet(); sel = null
        }
        Spacer(Modifier.height(14.dp))
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            for (r in 0 until 3) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until 4) {
                        val idx = r * 4 + c
                        val gone = idx in removed
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier.weight(1f).aspectRatio(0.85f).clip(RoundedCornerShape(10.dp))
                                .background(if (gone) Color.Transparent else Color(0xFFFEF3C7))
                                .border(2.dp, if (sel == idx) ZyntraColors.Cyan else if (gone) Color.Transparent else Color(0xFF92400E), RoundedCornerShape(10.dp))
                                .clickable(enabled = !gone) {
                                    val s = sel
                                    if (s == null || s == idx) { sel = idx; onClick() }
                                    else if (tiles[s] == tiles[idx]) {
                                        removed = removed + setOf(s, idx)
                                        sel = null; onClear()
                                        if (removed.size == tiles.size) onWin(750, 3, 22, 85)
                                    } else { sel = idx; onClick() }
                                }
                        ) { if (!gone) Text(tiles[idx], color = Color(0xFF78350F), fontWeight = FontWeight.Black, fontSize = 24.sp) }
                    }
                }
            }
        }
    }
}

@Composable
private fun HexaBlastScreen(stage: Int, onBack: () -> Unit, onClear: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val palette = listOf(Color(0xFFF59E0B), Color(0xFF38BDF8), Color(0xFF10B981), Color(0xFFEC4899))
    var cells by remember(stage) { mutableStateOf(List(25) { Random(stage * 11 + it).nextInt(palette.size) }) }
    var score by remember(stage) { mutableIntStateOf(0) }
    val target = 240 + stage * 40
    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF3B240B), Color(0xFF140C05)))).padding(12.dp)) {
        GameChromeBar("Hexa Puzzle · Goal $target", "Score: $score", onBack) {
            cells = List(25) { Random.nextInt(palette.size) }; score = 0
        }
        Spacer(Modifier.height(12.dp))
        Column(verticalArrangement = Arrangement.spacedBy(6.dp)) {
            for (r in 0 until 5) {
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until 5) {
                        val idx = r * 5 + c
                        val col = cells[idx]
                        Box(
                            modifier = Modifier.weight(1f).aspectRatio(1f).clip(CircleShape).background(palette[col])
                                .border(2.dp, Color(0x66FFFFFF), CircleShape)
                                .clickable {
                                    // Blast matching neighbors
                                    val next = cells.toMutableList()
                                    val group = listOf(idx, idx - 1, idx + 1, idx - 5, idx + 5)
                                        .filter { it in 0 until 25 && abs(it / 5 - r) + abs(it % 5 - c) <= 1 && next[it] == col }
                                    group.forEach { next[it] = Random.nextInt(palette.size) }
                                    cells = next
                                    score += group.size * 20
                                    onClear()
                                    if (score >= target) onWin(score, 3, 18, 75)
                                }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun PatternMasterScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onError: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val pads = listOf(Color(0xFF38BDF8), Color(0xFF10B981), Color(0xFFFACC15), Color(0xFFF43F5E))
    val seqLen = (3 + stage).coerceAtMost(7)
    val sequence = remember(stage) { List(seqLen) { Random(stage * 41 + it).nextInt(4) } }
    var lit by remember(stage) { mutableStateOf(-1) }
    var inputIdx by remember(stage) { mutableIntStateOf(0) }
    var showing by remember(stage) { mutableStateOf(true) }

    LaunchedEffect(stage, showing) {
        if (showing) {
            delay(400)
            sequence.forEach { p ->
                lit = p; delay(380); lit = -1; delay(160)
            }
            showing = false
        }
    }

    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF0D2B52), Color(0xFF061224)))).padding(12.dp)) {
        GameChromeBar("Pattern Master · Lv $stage", if (showing) "Watch sequence..." else "Step ${inputIdx + 1}/$seqLen", onBack) {
            inputIdx = 0; showing = true
        }
        Spacer(Modifier.height(16.dp))
        Column(verticalArrangement = Arrangement.spacedBy(12.dp)) {
            for (r in 0 until 2) {
                Row(horizontalArrangement = Arrangement.spacedBy(12.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until 2) {
                        val idx = r * 2 + c
                        val isLit = lit == idx
                        Box(
                            modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(24.dp))
                                .background(if (isLit) Color.White else pads[idx].copy(alpha = 0.78f))
                                .border(3.dp, pads[idx], RoundedCornerShape(24.dp))
                                .clickable(enabled = !showing) {
                                    if (sequence[inputIdx] == idx) {
                                        onClick()
                                        inputIdx++
                                        if (inputIdx == seqLen) onWin(seqLen * 120, 3, 20, 80)
                                    } else {
                                        onError(); inputIdx = 0; showing = true
                                    }
                                }
                        )
                    }
                }
            }
        }
    }
}

@Composable
private fun TileMatchTrayScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onClear: () -> Unit, onError: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val syms = listOf("◆", "★", "●", "▲")
    var board by remember(stage) { mutableStateOf((syms + syms + syms).shuffled(Random(stage * 17))) }
    var removed by remember(stage) { mutableStateOf<Set<Int>>(emptySet()) }
    var tray by remember(stage) { mutableStateOf<List<String>>(emptyList()) }
    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF3D1547), Color(0xFF14071A)))).padding(12.dp)) {
        GameChromeBar("Tile Match · Lv $stage", "Match 3 identical tiles in tray!", onBack) {
            board = (syms + syms + syms).shuffled(); removed = emptySet(); tray = emptyList()
        }
        Spacer(Modifier.height(10.dp))
        Row(horizontalArrangement = Arrangement.spacedBy(4.dp), modifier = Modifier.fillMaxWidth().height(54.dp).clip(RoundedCornerShape(14.dp)).background(Color(0xFF200A29)).border(1.5.dp, ZyntraColors.Gold, RoundedCornerShape(14.dp)).padding(6.dp)) {
            tray.forEach { t ->
                Box(contentAlignment = Alignment.Center, modifier = Modifier.size(40.dp).clip(RoundedCornerShape(8.dp)).background(Color(0xFFA855F7))) {
                    Text(t, color = Color.White, fontWeight = FontWeight.Black, fontSize = 18.sp)
                }
            }
        }
        Spacer(Modifier.height(12.dp))
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            for (r in 0 until 3) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until 4) {
                        val idx = r * 4 + c
                        val gone = idx in removed
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(14.dp))
                                .background(if (gone) Color.Transparent else Color(0xFF701A75))
                                .border(1.5.dp, if (gone) Color.Transparent else Color(0xFFE879F9), RoundedCornerShape(14.dp))
                                .clickable(enabled = !gone) {
                                    val sym = board[idx]
                                    val nextTray = tray + sym
                                    removed = removed + idx
                                    if (nextTray.count { it == sym } >= 3) {
                                        tray = nextTray.filterNot { it == sym }
                                        onClear()
                                    } else {
                                        tray = nextTray
                                        onClick()
                                        if (tray.size >= 7) { onError(); tray = emptyList(); removed = emptySet() }
                                    }
                                    if (removed.size == board.size && tray.isEmpty()) onWin(700, 3, 20, 85)
                                }
                        ) { if (!gone) Text(board[idx], color = Color.White, fontWeight = FontWeight.Black, fontSize = 24.sp) }
                    }
                }
            }
        }
    }
}

@Composable
private fun NumberConnectScreen(stage: Int, onBack: () -> Unit, onClick: () -> Unit, onError: () -> Unit, onWin: (Int, Int, Int, Int) -> Unit) {
    val nums = remember(stage) { (1..16).shuffled(Random(stage * 29)) }
    var nextExpected by remember(stage) { mutableIntStateOf(1) }
    Column(Modifier.fillMaxSize().background(Brush.verticalGradient(listOf(Color(0xFF0C362E), Color(0xFF051714)))).padding(12.dp)) {
        GameChromeBar("Number Connect · Lv $stage", "Tap next number: $nextExpected / 16", onBack) {
            nextExpected = 1
        }
        Spacer(Modifier.height(14.dp))
        Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
            for (r in 0 until 4) {
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    for (c in 0 until 4) {
                        val n = nums[r * 4 + c]
                        val done = n < nextExpected
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier.weight(1f).aspectRatio(1f).clip(RoundedCornerShape(14.dp))
                                .background(if (done) Color(0xFF047857) else Color(0xFF115E59))
                                .border(1.5.dp, if (done) ZyntraColors.Gold else ZyntraColors.Cyan, RoundedCornerShape(14.dp))
                                .clickable(enabled = !done) {
                                    if (n == nextExpected) {
                                        onClick()
                                        if (n == 16) onWin(680, 3, 16, 70)
                                        nextExpected++
                                    } else onError()
                                }
                        ) { Text("$n", color = Color.White, fontWeight = FontWeight.Black, fontSize = 22.sp) }
                    }
                }
            }
        }
    }
}
