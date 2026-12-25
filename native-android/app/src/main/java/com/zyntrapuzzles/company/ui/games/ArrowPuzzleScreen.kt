package com.zyntrapuzzles.company.ui.games

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.aspectRatio
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.automirrored.filled.ArrowForward
import androidx.compose.material.icons.filled.Favorite
import androidx.compose.material.icons.filled.FavoriteBorder
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.CornerRadius
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.graphics.StrokeJoin
import androidx.compose.ui.graphics.drawscope.DrawScope
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.IntOffset
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.logic.ArrowDir
import com.zyntrapuzzles.company.logic.ArrowPuzzleLogic
import com.zyntrapuzzles.company.logic.ArrowTile
import com.zyntrapuzzles.company.logic.EconomyLogic
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.PersistedState
import com.zyntrapuzzles.company.model.PowerUpType
import com.zyntrapuzzles.company.ui.components.AdCornerBadge
import com.zyntrapuzzles.company.ui.components.AnimatedZyntraBackground
import com.zyntrapuzzles.company.ui.components.GlossyButton
import com.zyntrapuzzles.company.ui.components.RealAdMobBanner
import com.zyntrapuzzles.company.ui.theme.ZyntraColors
import kotlinx.coroutines.delay
import kotlinx.coroutines.launch
import kotlin.math.roundToInt

private val ARROW_PALETTE = listOf(
    Color(0xFF22D3EE), // Cyan
    Color(0xFFA855F7), // Purple
    Color(0xFF34D399), // Emerald
    Color(0xFFFBBF24), // Gold
    Color(0xFFF43F5E), // Rose
    Color(0xFF60A5FA)  // Sky Blue
)

private data class FlyingArrow(
    val tile: ArrowTile,
    val progress: Float
)

private data class BlockedFlash(
    val fromRow: Int,
    val fromCol: Int,
    val toRow: Int,
    val toCol: Int
)

@Composable
fun ArrowPuzzleScreen(
    initialStage: Int,
    state: PersistedState,
    onBack: () -> Unit,
    onOpenLevels: () -> Unit,
    onOpenThemeShop: () -> Unit,
    onArrowSelect: () -> Unit,
    onArrowMove: () -> Unit,
    onArrowExit: () -> Unit,
    onArrowBlocked: () -> Unit,
    onWrongMove: () -> Unit,
    onLifeLost: () -> Unit,
    onLastLifeWarning: () -> Unit,
    onRespawn: () -> Unit,
    onPuzzleComplete: () -> Unit,
    onGameOverAudio: () -> Unit,
    onRequestAd: (placement: String, rewardLabel: String, onVerified: () -> Unit) -> Unit,
    onConsumeBooster: (PowerUpType) -> Boolean,
    onEarnXp: (Int) -> Unit,
    onWin: (stage: Int, score: Int, stars: Int, coins: Int, xp: Int) -> Unit,
    onToast: (String, String) -> Unit
) {
    val scope = rememberCoroutineScope()
    val themeId = state.selectedThemeByGame[GameId.ARROW_PUZZLE]
    val theme = remember(themeId) {
        GameCatalog.THEMES.firstOrNull { it.id == themeId } ?: GameCatalog.THEMES.first()
    }
    val levelInfo = EconomyLogic.getLevelInfo(state.xp)

    var stage by remember(initialStage) { mutableIntStateOf(initialStage.coerceAtLeast(1)) }
    val board = remember(stage) { ArrowPuzzleLogic.generateLevel(stage) }

    var arrows by remember(stage) { mutableStateOf(board.arrows) }
    var lives by remember(stage) { mutableIntStateOf(ArrowPuzzleLogic.MAX_LIVES) }
    var moves by remember(stage) { mutableIntStateOf(0) }
    var score by remember(stage) { mutableIntStateOf(0) }
    var combo by remember(stage) { mutableIntStateOf(0) }
    var hintArrowId by remember(stage) { mutableStateOf<Int?>(null) }
    var flying by remember(stage) { mutableStateOf<FlyingArrow?>(null) }
    var blockedFlash by remember(stage) { mutableStateOf<BlockedFlash?>(null) }
    var gameOver by remember(stage) { mutableStateOf(false) }
    var respawnUsed by remember(stage) { mutableStateOf(false) }
    var isBusy by remember(stage) { mutableStateOf(false) }
    var winTriggered by remember(stage) { mutableStateOf(false) }

    val shakeX = remember { Animatable(0f) }

    val pulse by rememberInfiniteTransition(label = "arrowPulse").animateFloat(
        initialValue = 0.65f,
        targetValue = 1.0f,
        animationSpec = infiniteRepeatable(tween(900, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "p"
    )
    val dangerPulse by rememberInfiniteTransition(label = "danger").animateFloat(
        initialValue = 0.35f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(520, easing = LinearEasing), RepeatMode.Reverse),
        label = "d"
    )

    LaunchedEffect(stage) {
        arrows = board.arrows
        lives = ArrowPuzzleLogic.MAX_LIVES
        moves = 0
        score = 0
        combo = 0
        hintArrowId = null
        flying = null
        blockedFlash = null
        gameOver = false
        respawnUsed = false
        isBusy = false
        winTriggered = false
    }

    fun restartLevel(nextStage: Int = stage) {
        stage = nextStage.coerceAtLeast(1)
        val fresh = ArrowPuzzleLogic.generateLevel(stage)
        arrows = fresh.arrows
        lives = ArrowPuzzleLogic.MAX_LIVES
        moves = 0
        score = 0
        combo = 0
        hintArrowId = null
        flying = null
        blockedFlash = null
        gameOver = false
        respawnUsed = false
        isBusy = false
        winTriggered = false
    }

    fun handleTapCell(r: Int, c: Int) {
        if (gameOver || isBusy || winTriggered) return
        val tapped = arrows.firstOrNull { it.row == r && it.col == c } ?: return
        onArrowSelect()
        moves++
        val exitCheck = ArrowPuzzleLogic.checkExit(arrows, board.rows, board.cols, tapped.id)

        if (exitCheck.canExit) {
            isBusy = true
            hintArrowId = null
            combo++
            onArrowMove()
            val gained = 40 + combo * 10
            score += gained
            onEarnXp(4)

            val remainingAfter = arrows.filterNot { it.id == tapped.id }
            arrows = remainingAfter
            flying = FlyingArrow(tapped, 0f)

            scope.launch {
                val animSteps = 9
                for (i in 1..animSteps) {
                    flying = FlyingArrow(tapped, i.toFloat() / animSteps)
                    delay(18)
                }
                flying = null
                onArrowExit()
                isBusy = false

                if (remainingAfter.isEmpty() && !winTriggered) {
                    winTriggered = true
                    onPuzzleComplete()
                    val stars = when (lives) {
                        3 -> 3
                        2 -> 2
                        else -> 1
                    }
                    onWin(stage, score + lives * 120, stars, board.coinReward, board.xpReward)
                }
            }
        } else {
            // Blocked wrong move — deduct 1 life, flash blocker ray, shake board
            combo = 0
            blockedFlash = BlockedFlash(
                fromRow = tapped.row,
                fromCol = tapped.col,
                toRow = exitCheck.blockerRow,
                toCol = exitCheck.blockerCol
            )
            onArrowBlocked()
            onWrongMove()

            val nextLives = (lives - 1).coerceAtLeast(0)
            lives = nextLives
            if (nextLives == 1) {
                onLastLifeWarning()
            } else if (nextLives > 1) {
                onLifeLost()
            } else {
                onLifeLost()
                onGameOverAudio()
                gameOver = true
            }

            scope.launch {
                repeat(4) { i ->
                    shakeX.animateTo(if (i % 2 == 0) 14f else -14f, tween(40))
                }
                shakeX.animateTo(0f, tween(50))
                delay(240)
                blockedFlash = null
            }
        }
    }

    val diffColor = when (board.difficulty) {
        "Easy" -> ZyntraColors.EmeraldLight
        "Medium" -> ZyntraColors.Cyan
        "Hard" -> Color(0xFFFB923C)
        else -> ZyntraColors.Rose
    }

    val readyCount = remember(arrows, board) {
        ArrowPuzzleLogic.countReadyArrows(arrows, board.rows, board.cols)
    }

    AnimatedZyntraBackground(
        topColor = Color(0xFF0A2440),
        bottomColor = Color(0xFF050C1B),
        accentColor = Color(theme.accentHex),
        secondaryColor = Color(0xFF38BDF8)
    ) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 10.dp, vertical = 8.dp)
        ) {
            // Header
            Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(38.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFF132744))
                        .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                        .clickable(onClick = onBack)
                ) {
                    Icon(Icons.AutoMirrored.Filled.ArrowBack, null, tint = Color.White)
                }
                Spacer(Modifier.width(8.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Text("Arrow Puzzle", color = Color.White, fontWeight = FontWeight.Black, fontSize = 16.sp)
                        Spacer(Modifier.width(6.dp))
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(6.dp))
                                .background(diffColor.copy(alpha = 0.2f))
                                .border(1.dp, diffColor, RoundedCornerShape(6.dp))
                                .padding(horizontal = 6.dp, vertical = 1.dp)
                        ) {
                            Text(board.difficulty.uppercase(), color = diffColor, fontWeight = FontWeight.Black, fontSize = 8.sp)
                        }
                    }
                    Text(
                        "Level $stage · ${board.rows}×${board.cols} · ${arrows.size}/${board.initialCount} Left",
                        color = ZyntraColors.Cyan,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(32.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF1E3A5F))
                        .clickable(enabled = stage > 1) { restartLevel(stage - 1) }
                ) { Icon(Icons.AutoMirrored.Filled.ArrowBack, null, tint = Color.White, modifier = Modifier.size(16.dp)) }
                Spacer(Modifier.width(4.dp))
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(32.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF1E3A5F))
                        .clickable { restartLevel(stage + 1) }
                ) { Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = Color.White, modifier = Modifier.size(16.dp)) }
                Spacer(Modifier.width(4.dp))
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(36.dp)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Color(0xFF132744))
                        .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                        .clickable(onClick = onOpenThemeShop)
                ) {
                    Icon(Icons.Filled.Palette, null, tint = ZyntraColors.Cyan, modifier = Modifier.size(18.dp))
                }
            }

            Spacer(Modifier.height(6.dp))

            // Lives + Score + XP Strip
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color(0xCC0D1E36))
                    .border(
                        width = if (lives == 1 && !gameOver) 1.5.dp else 1.dp,
                        color = if (lives == 1 && !gameOver) ZyntraColors.Rose.copy(alpha = dangerPulse) else ZyntraColors.Border,
                        shape = RoundedCornerShape(14.dp)
                    )
                    .padding(horizontal = 12.dp, vertical = 7.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                    repeat(ArrowPuzzleLogic.MAX_LIVES) { i ->
                        val alive = i < lives
                        Icon(
                            imageVector = if (alive) Icons.Filled.Favorite else Icons.Filled.FavoriteBorder,
                            contentDescription = "Life",
                            tint = if (alive) {
                                if (lives == 1) ZyntraColors.Rose.copy(alpha = dangerPulse) else Color(0xFFF43F5E)
                            } else {
                                Color(0x5594A3B8)
                            },
                            modifier = Modifier.size(20.dp)
                        )
                    }
                    if (lives == 1 && !gameOver) {
                        Spacer(Modifier.width(4.dp))
                        Text("LAST!", color = ZyntraColors.Rose, fontWeight = FontWeight.Black, fontSize = 9.sp)
                    }
                }
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text("SCORE $score", color = ZyntraColors.Gold, fontWeight = FontWeight.Black, fontSize = 12.sp)
                    if (combo >= 2) {
                        Text("COMBO ×$combo", color = ZyntraColors.EmeraldLight, fontWeight = FontWeight.ExtraBold, fontSize = 9.sp)
                    }
                }
                Column(horizontalAlignment = Alignment.End) {
                    Text("Lv. ${levelInfo.level}", color = Color.White, fontWeight = FontWeight.Black, fontSize = 11.sp)
                    Text("Open: $readyCount", color = ZyntraColors.EmeraldLight, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                }
            }

            Spacer(Modifier.height(4.dp))
            LinearProgressIndicator(
                progress = { levelInfo.progressFraction },
                color = ZyntraColors.Cyan,
                trackColor = Color(0x28FFFFFF),
                modifier = Modifier
                    .fillMaxWidth()
                    .height(5.dp)
                    .clip(RoundedCornerShape(3.dp))
            )

            Spacer(Modifier.height(6.dp))
            Text(
                "Tap any arrow with a clear path to slide it off the board!",
                color = ZyntraColors.TextMuted,
                fontSize = 10.sp,
                textAlign = TextAlign.Center,
                modifier = Modifier.fillMaxWidth()
            )
            Spacer(Modifier.height(8.dp))

            // Native Canvas Arrow Puzzle Board
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .aspectRatio(1f)
                    .offset { IntOffset(shakeX.value.roundToInt(), 0) }
                    .clip(RoundedCornerShape(20.dp))
                    .background(
                        Brush.verticalGradient(listOf(Color(0xFF0A162B), Color(0xFF070F20)))
                    )
                    .border(
                        width = 2.dp,
                        color = if (lives == 1 && !gameOver) ZyntraColors.Rose.copy(alpha = dangerPulse) else ZyntraColors.Cyan.copy(alpha = 0.65f),
                        shape = RoundedCornerShape(20.dp)
                    )
                    .padding(10.dp)
            ) {
                Canvas(
                    modifier = Modifier
                        .fillMaxSize()
                        .pointerInput(board, arrows, gameOver, isBusy) {
                            detectTapGestures { offset ->
                                val cellW = size.width.toFloat() / board.cols
                                val cellH = size.height.toFloat() / board.rows
                                val c = (offset.x / cellW).toInt().coerceIn(0, board.cols - 1)
                                val r = (offset.y / cellH).toInt().coerceIn(0, board.rows - 1)
                                handleTapCell(r, c)
                            }
                        }
                ) {
                    val cellW = size.width / board.cols
                    val cellH = size.height / board.rows
                    val pad = (minOf(cellW, cellH) * 0.08f).coerceAtLeast(2.5f)

                    // Subtle grid background cells
                    for (r in 0 until board.rows) {
                        for (c in 0 until board.cols) {
                            drawRoundRect(
                                color = if ((r + c) % 2 == 0) Color(0xFF10203A) else Color(0xFF0C182E),
                                topLeft = Offset(c * cellW + pad, r * cellH + pad),
                                size = Size(cellW - pad * 2, cellH - pad * 2),
                                cornerRadius = CornerRadius(10f, 10f)
                            )
                            drawRoundRect(
                                color = Color(0x1C67E8F9),
                                topLeft = Offset(c * cellW + pad, r * cellH + pad),
                                size = Size(cellW - pad * 2, cellH - pad * 2),
                                cornerRadius = CornerRadius(10f, 10f),
                                style = Stroke(width = 1f)
                            )
                        }
                    }

                    // Blocked collision laser beam
                    blockedFlash?.let { bf ->
                        val start = Offset((bf.fromCol + 0.5f) * cellW, (bf.fromRow + 0.5f) * cellH)
                        val end = Offset((bf.toCol + 0.5f) * cellW, (bf.toRow + 0.5f) * cellH)
                        drawLine(
                            color = Color(0x99F43F5E),
                            start = start,
                            end = end,
                            strokeWidth = 10f,
                            cap = StrokeCap.Round
                        )
                        drawLine(
                            color = Color(0xFFFFCDD2),
                            start = start,
                            end = end,
                            strokeWidth = 4f,
                            cap = StrokeCap.Round
                        )
                        drawCircle(
                            color = Color(0x88F43F5E),
                            radius = minOf(cellW, cellH) * 0.48f,
                            center = end,
                            style = Stroke(width = 5f)
                        )
                    }

                    // Draw active arrows
                    arrows.forEach { arrow ->
                        val isHint = hintArrowId == arrow.id
                        val isBlocker = blockedFlash?.toRow == arrow.row && blockedFlash?.toCol == arrow.col
                        val baseColor = if (isBlocker) Color(0xFFF43F5E) else ARROW_PALETTE[arrow.colorIndex % ARROW_PALETTE.size]
                        val topLeft = Offset(arrow.col * cellW + pad, arrow.row * cellH + pad)
                        val tileSize = Size(cellW - pad * 2, cellH - pad * 2)
                        drawArrowTile(
                            topLeft = topLeft,
                            tileSize = tileSize,
                            dir = arrow.dir,
                            color = baseColor,
                            isHint = isHint,
                            hintAlpha = pulse,
                            isBlocker = isBlocker
                        )
                    }

                    // Draw flying arrow sliding out off board edge
                    flying?.let { fl ->
                        val t = fl.tile
                        val dist = maxOf(size.width, size.height) * fl.progress * 0.95f
                        val ox = t.col * cellW + pad + t.dir.dc * dist
                        val oy = t.row * cellH + pad + t.dir.dr * dist
                        val col = ARROW_PALETTE[t.colorIndex % ARROW_PALETTE.size]
                        // Motion trail
                        drawLine(
                            color = col.copy(alpha = (1f - fl.progress) * 0.65f),
                            start = Offset((t.col + 0.5f) * cellW, (t.row + 0.5f) * cellH),
                            end = Offset(ox + (cellW - pad * 2) / 2f, oy + (cellH - pad * 2) / 2f),
                            strokeWidth = minOf(cellW, cellH) * 0.30f,
                            cap = StrokeCap.Round
                        )
                        drawArrowTile(
                            topLeft = Offset(ox, oy),
                            tileSize = Size(cellW - pad * 2, cellH - pad * 2),
                            dir = t.dir,
                            color = col,
                            isHint = false,
                            hintAlpha = 1f,
                            isBlocker = false
                        )
                    }
                }

                // Game Over Overlay — strictly real rewarded ad for Respawn (no fake rewards!)
                AnimatedVisibility(
                    visible = gameOver,
                    modifier = Modifier.fillMaxSize()
                ) {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .fillMaxSize()
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0xEB070B1A))
                            .padding(20.dp)
                    ) {
                        Icon(
                            Icons.Filled.FavoriteBorder,
                            contentDescription = null,
                            tint = ZyntraColors.Rose,
                            modifier = Modifier.size(44.dp)
                        )
                        Spacer(Modifier.height(6.dp))
                        Text("OUT OF LIVES", color = ZyntraColors.Rose, fontWeight = FontWeight.Black, fontSize = 24.sp)
                        Spacer(Modifier.height(4.dp))
                        Text(
                            "Score: $score  ·  ${arrows.size} Arrows Left",
                            color = Color.White,
                            fontWeight = FontWeight.Bold,
                            fontSize = 13.sp
                        )
                        Spacer(Modifier.height(14.dp))
                        if (!respawnUsed) {
                            GlossyButton(
                                text = "WATCH AD · RESPAWN (+1 LIFE)",
                                onClick = {
                                    onRequestAd("Arrow Puzzle – Respawn", "+1 Life Respawn") {
                                        respawnUsed = true
                                        lives = 1
                                        gameOver = false
                                        onRespawn()
                                        onToast("Respawned!", "+1 Life restored — choose carefully!")
                                    }
                                },
                                topColor = Color(0xFFFDE047),
                                bottomColor = Color(0xFFD97706),
                                textColor = Color(0xFF1F1302),
                                modifier = Modifier.fillMaxWidth()
                            )
                            Spacer(Modifier.height(4.dp))
                            Text(
                                "Real video ad must complete to restore +1 life.",
                                color = ZyntraColors.TextMuted,
                                fontSize = 9.sp,
                                textAlign = TextAlign.Center
                            )
                            Spacer(Modifier.height(10.dp))
                        }
                        GlossyButton(
                            text = "RESTART LEVEL",
                            onClick = { restartLevel(stage) },
                            topColor = Color(0xFF38BDF8),
                            bottomColor = Color(0xFF1D4ED8),
                            textColor = Color.White,
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }
            }

            Spacer(Modifier.weight(1f))

            // Action Controls
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                Box(modifier = Modifier.weight(1f)) {
                    GlossyButton(
                        text = "Hint",
                        enabled = !gameOver && arrows.isNotEmpty(),
                        topColor = Color(0xFF34D399),
                        bottomColor = Color(0xFF047857),
                        textColor = Color(0xFF022C22),
                        height = 46.dp,
                        onClick = {
                            val h = ArrowPuzzleLogic.findHint(arrows, board.rows, board.cols)
                            if (h != null) {
                                if ((state.inventory[PowerUpType.HINT] ?: 0) > 0) {
                                    onConsumeBooster(PowerUpType.HINT)
                                    hintArrowId = h.id
                                    onArrowSelect()
                                    onToast("Hint Ready", "Tap the glowing gold arrow (${h.dir.label})!")
                                } else {
                                    onRequestAd("Arrow Puzzle – Smart Hint", "Highlight clear arrow") {
                                        hintArrowId = h.id
                                        onArrowSelect()
                                    }
                                }
                            }
                        },
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Icon(Icons.Filled.Lightbulb, null, tint = Color(0xFF022C22), modifier = Modifier.size(16.dp))
                            Spacer(Modifier.width(4.dp))
                            Text("Hint (${state.inventory[PowerUpType.HINT] ?: 0})", color = Color(0xFF022C22), fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                        }
                    }
                    if ((state.inventory[PowerUpType.HINT] ?: 0) <= 0) {
                        Box(modifier = Modifier.align(Alignment.TopEnd).offset(y = (-4).dp)) { AdCornerBadge("AD") }
                    }
                }

                GlossyButton(
                    text = "Levels",
                    topColor = Color(0xFF6366F1),
                    bottomColor = Color(0xFF3730A3),
                    textColor = Color.White,
                    height = 46.dp,
                    onClick = onOpenLevels,
                    modifier = Modifier.weight(0.8f)
                )

                GlossyButton(
                    text = "Restart",
                    topColor = Color(0xFFFDE047),
                    bottomColor = Color(0xFFD97706),
                    textColor = Color(0xFF1F1302),
                    height = 46.dp,
                    onClick = { restartLevel(stage) },
                    modifier = Modifier.weight(0.9f)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Refresh, null, tint = Color(0xFF1F1302), modifier = Modifier.size(16.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("Restart", color = Color(0xFF1F1302), fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                    }
                }
            }

            Spacer(Modifier.height(6.dp))
            RealAdMobBanner()
        }
    }
}

private fun DrawScope.drawArrowTile(
    topLeft: Offset,
    tileSize: Size,
    dir: ArrowDir,
    color: Color,
    isHint: Boolean,
    hintAlpha: Float,
    isBlocker: Boolean
) {
    val rad = CornerRadius(tileSize.minDimension * 0.22f, tileSize.minDimension * 0.22f)
    // Glossy beveled tile body
    drawRoundRect(
        brush = Brush.verticalGradient(
            listOf(color.copy(alpha = 0.96f), color.copy(alpha = 0.62f)),
            startY = topLeft.y,
            endY = topLeft.y + tileSize.height
        ),
        topLeft = topLeft,
        size = tileSize,
        cornerRadius = rad
    )
    // Top specular glass gleam
    drawRoundRect(
        color = Color.White.copy(alpha = 0.34f),
        topLeft = Offset(topLeft.x + tileSize.width * 0.12f, topLeft.y + tileSize.height * 0.08f),
        size = Size(tileSize.width * 0.76f, tileSize.height * 0.18f),
        cornerRadius = CornerRadius(8f, 8f)
    )
    // Border / Hint Glow
    drawRoundRect(
        color = when {
            isHint -> Color(0xFFFDE047).copy(alpha = hintAlpha)
            isBlocker -> Color.White
            else -> Color.White.copy(alpha = 0.55f)
        },
        topLeft = topLeft,
        size = tileSize,
        cornerRadius = rad,
        style = Stroke(width = if (isHint || isBlocker) 4.5f else 1.8f)
    )

    // Crisp bold directional arrow shaft + chevron head
    val cx = topLeft.x + tileSize.width / 2f
    val cy = topLeft.y + tileSize.height / 2f
    val r = tileSize.minDimension * 0.29f
    val strokeW = (tileSize.minDimension * 0.125f).coerceAtLeast(3.5f)
    val ink = Color(0xFF07111F)

    val tip = Offset(cx + dir.dc * r, cy + dir.dr * r)
    val tail = Offset(cx - dir.dc * r * 0.85f, cy - dir.dr * r * 0.85f)
    val perpX = -dir.dr.toFloat()
    val perpY = dir.dc.toFloat()
    val wingLen = r * 0.66f
    val leftWing = Offset(
        cx + dir.dc * (r * 0.18f) + perpX * wingLen,
        cy + dir.dr * (r * 0.18f) + perpY * wingLen
    )
    val rightWing = Offset(
        cx + dir.dc * (r * 0.18f) - perpX * wingLen,
        cy + dir.dr * (r * 0.18f) - perpY * wingLen
    )

    drawLine(
        color = ink,
        start = tail,
        end = tip,
        strokeWidth = strokeW,
        cap = StrokeCap.Round
    )
    val head = Path().apply {
        moveTo(leftWing.x, leftWing.y)
        lineTo(tip.x, tip.y)
        lineTo(rightWing.x, rightWing.y)
    }
    drawPath(
        path = head,
        color = ink,
        style = Stroke(width = strokeW, cap = StrokeCap.Round, join = StrokeJoin.Round)
    )
}
