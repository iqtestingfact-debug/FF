package com.zyntrapuzzles.company.ui.games

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.spring
import androidx.compose.animation.fadeIn
import androidx.compose.animation.fadeOut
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
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Shuffle
import androidx.compose.material.icons.filled.Undo
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Rect
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.graphicsLayer
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.layout.boundsInRoot
import androidx.compose.ui.layout.onGloballyPositioned
import androidx.compose.ui.platform.LocalDensity
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.zIndex
import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.logic.BLOCK_BOARD_SIZE
import com.zyntrapuzzles.company.logic.BlockHintMove
import com.zyntrapuzzles.company.logic.BlockPiece
import com.zyntrapuzzles.company.logic.BlockPuzzleLogic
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
import kotlin.math.floor

private data class BlockUndoSnapshot(
    val grid: List<List<Int>>,
    val tray: List<BlockPiece?>,
    val score: Int,
    val combo: Int,
    val lines: Int
)

private data class DragState(
    val trayIndex: Int,
    val piece: BlockPiece,
    val fingerRoot: Offset,
    val hoverRow: Int?,
    val hoverCol: Int?,
    val canDrop: Boolean
)

@Composable
fun BlockPuzzleScreen(
    stage: Int,
    state: PersistedState,
    onBack: () -> Unit,
    onOpenThemeShop: () -> Unit,
    onPlayPickup: () -> Unit,
    onPlayDragTick: () -> Unit,
    onPlayPlace: () -> Unit,
    onPlayCollision: () -> Unit,
    onPlayRowClear: () -> Unit,
    onPlayColClear: () -> Unit,
    onPlayCombo: (Int) -> Unit,
    onPlayXpReward: () -> Unit,
    onGameOverAudio: () -> Unit,
    onRequestAd: (placement: String, rewardLabel: String, onVerified: () -> Unit) -> Unit,
    onConsumeBooster: (PowerUpType) -> Boolean,
    onEarnXp: (Int) -> Unit,
    onWin: (score: Int, stars: Int, coins: Int, xp: Int, lines: Int) -> Unit,
    onToast: (String, String) -> Unit
) {
    val scope = rememberCoroutineScope()
    val density = LocalDensity.current
    val themeId = state.selectedThemeByGame[GameId.BLOCK]
    val theme = remember(themeId) {
        GameCatalog.THEMES.firstOrNull { it.id == themeId } ?: GameCatalog.THEMES.first()
    }
    val palette = remember(theme) { theme.paletteHexes.map { Color(it) } }
    val spec = remember(stage) { EconomyLogic.generateEndlessLevel(stage) }
    val levelInfo = EconomyLogic.getLevelInfo(state.xp)

    var grid by remember(stage) { mutableStateOf(BlockPuzzleLogic.prefilledGridForStage(stage)) }
    var tray by remember(stage) { mutableStateOf(BlockPuzzleLogic.generateTray(palette.size)) }
    var heldPiece by remember(stage) { mutableStateOf<BlockPiece?>(null) }
    var score by remember(stage) { mutableIntStateOf(0) }
    var combo by remember(stage) { mutableIntStateOf(0) }
    var linesCleared by remember(stage) { mutableIntStateOf(0) }
    var hint by remember(stage) { mutableStateOf<BlockHintMove?>(null) }
    var undoStack by remember(stage) { mutableStateOf<List<BlockUndoSnapshot>>(emptyList()) }
    var gameOver by remember(stage) { mutableStateOf(false) }

    // Real Drag & Drop state (zero tap-to-select!)
    var rootBounds by remember { mutableStateOf(Rect.Zero) }
    var boardBounds by remember { mutableStateOf(Rect.Zero) }
    var dragState by remember { mutableStateOf<DragState?>(null) }
    var lastHoverCell by remember { mutableStateOf<Pair<Int, Int>?>(null) }
    var clearedRowsFlash by remember { mutableStateOf<Set<Int>>(emptySet()) }
    var clearedColsFlash by remember { mutableStateOf<Set<Int>>(emptySet()) }
    var floatingXpBanner by remember { mutableStateOf<String?>(null) }
    val snapScale = remember { Animatable(1f) }
    val fingerLiftPx = with(density) { 58.dp.toPx() }

    fun computeDropAnchor(piece: BlockPiece, fingerRoot: Offset): Triple<Int?, Int?, Boolean> {
        if (boardBounds.width <= 0f || boardBounds.height <= 0f) return Triple(null, null, false)
        val liftedY = fingerRoot.y - fingerLiftPx
        val relX = fingerRoot.x - boardBounds.left
        val relY = liftedY - boardBounds.top
        val cellW = boardBounds.width / BLOCK_BOARD_SIZE
        val cellH = boardBounds.height / BLOCK_BOARD_SIZE
        val centerCol = floor(relX / cellW).toInt()
        val centerRow = floor(relY / cellH).toInt()
        if (centerRow !in -2..BLOCK_BOARD_SIZE + 1 || centerCol !in -2..BLOCK_BOARD_SIZE + 1) {
            return Triple(null, null, false)
        }
        val anchorR = centerRow - piece.shape.size / 2
        val anchorC = centerCol - piece.shape[0].size / 2
        val clampedR = anchorR.coerceIn(0, (BLOCK_BOARD_SIZE - piece.shape.size).coerceAtLeast(0))
        val clampedC = anchorC.coerceIn(0, (BLOCK_BOARD_SIZE - piece.shape[0].size).coerceAtLeast(0))
        val exactValid = BlockPuzzleLogic.canPlace(grid, piece.shape, anchorR, anchorC)
        if (exactValid) return Triple(anchorR, anchorC, true)
        val clampedValid = BlockPuzzleLogic.canPlace(grid, piece.shape, clampedR, clampedC)
        return if (clampedValid && kotlin.math.abs(anchorR - clampedR) <= 1 && kotlin.math.abs(anchorC - clampedC) <= 1) {
            Triple(clampedR, clampedC, true)
        } else {
            Triple(anchorR, anchorC, false)
        }
    }

    fun executeDrop(idx: Int, piece: BlockPiece, anchorR: Int, anchorC: Int) {
        val res = BlockPuzzleLogic.place(grid, piece, anchorR, anchorC, combo)
        if (!res.valid) {
            onPlayCollision()
            return
        }
        undoStack = (undoStack + BlockUndoSnapshot(grid, tray, score, combo, linesCleared)).takeLast(12)
        val totalLines = res.clearedRows.size + res.clearedCols.size
        grid = res.nextGrid
        score += res.pointsGained
        combo = res.nextCombo
        linesCleared += totalLines
        hint = null

        // Real XP gained on every valid placement + line clear bonus!
        val xpGained = 6 + totalLines * 14 + if (res.nextCombo > 1) res.nextCombo * 5 else 0
        onEarnXp(xpGained)
        floatingXpBanner = if (totalLines > 0) "+$xpGained XP · ${totalLines} Line${if (totalLines > 1) "s" else ""}!" else "+$xpGained XP"
        scope.launch {
            snapScale.snapTo(1.035f)
            snapScale.animateTo(1f, spring(dampingRatio = 0.45f, stiffness = 480f))
            delay(850)
            floatingXpBanner = null
        }

        when {
            res.clearedRows.isNotEmpty() && res.clearedCols.isNotEmpty() -> {
                onPlayRowClear()
                onPlayColClear()
                if (res.nextCombo >= 2) onPlayCombo(res.nextCombo)
            }
            res.clearedRows.isNotEmpty() -> {
                onPlayRowClear()
                if (res.nextCombo >= 2) onPlayCombo(res.nextCombo)
            }
            res.clearedCols.isNotEmpty() -> {
                onPlayColClear()
                if (res.nextCombo >= 2) onPlayCombo(res.nextCombo)
            }
            else -> {
                onPlayPlace()
                onPlayXpReward()
            }
        }

        if (totalLines > 0) {
            clearedRowsFlash = res.clearedRows.toSet()
            clearedColsFlash = res.clearedCols.toSet()
            scope.launch {
                delay(240)
                clearedRowsFlash = emptySet()
                clearedColsFlash = emptySet()
            }
        }

        val nextTray = tray.toMutableList().apply { this[idx] = null }
        val finalTray = if (nextTray.all { it == null }) BlockPuzzleLogic.generateTray(palette.size) else nextTray
        tray = finalTray

        if (score >= spec.targetScore) {
            val stars = when {
                score >= spec.starThresholds.third -> 3
                score >= spec.starThresholds.second -> 2
                else -> 1
            }
            onWin(score, stars, spec.coinReward, spec.xpReward, linesCleared)
            return
        }
        if (!BlockPuzzleLogic.canPlaceAny(grid, finalTray)) {
            gameOver = true
            onGameOverAudio()
        }
    }

    fun restart() {
        grid = BlockPuzzleLogic.prefilledGridForStage(stage)
        tray = BlockPuzzleLogic.generateTray(palette.size)
        heldPiece = null
        dragState = null
        lastHoverCell = null
        score = 0
        combo = 0
        linesCleared = 0
        hint = null
        undoStack = emptyList()
        gameOver = false
    }

    fun swapFirstIntoHold() {
        val idx = tray.indexOfFirst { it != null }.takeIf { it >= 0 } ?: return
        val cur = tray[idx] ?: return
        val prevHold = heldPiece
        val nextTray = tray.toMutableList()
        if (prevHold != null) {
            nextTray[idx] = prevHold
            heldPiece = cur
            tray = nextTray
        } else {
            nextTray[idx] = null
            heldPiece = cur
            tray = if (nextTray.all { it == null }) BlockPuzzleLogic.generateTray(palette.size) else nextTray
        }
        onPlayPickup()
    }

    Box(
        modifier = Modifier
            .fillMaxSize()
            .onGloballyPositioned { rootBounds = it.boundsInRoot() }
    ) {
        AnimatedZyntraBackground(
            topColor = Color(theme.topBgHex),
            bottomColor = Color(theme.bottomBgHex),
            accentColor = Color(theme.accentHex),
            secondaryColor = Color(theme.secondaryHex)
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
                            .background(Color(0xFF1F1642))
                            .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                            .clickable(onClick = onBack)
                    ) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, null, tint = Color.White)
                    }
                    Spacer(Modifier.width(8.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Block Puzzle · Level $stage", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                        Text(
                            "${spec.difficulty} · Goal ${spec.targetScore} (+${spec.coinReward}c · +${spec.xpReward} XP)",
                            color = ZyntraColors.Cyan,
                            fontSize = 10.sp,
                            fontWeight = FontWeight.Bold
                        )
                    }
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(38.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0xFF1F1642))
                            .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                            .clickable(onClick = onOpenThemeShop)
                    ) {
                        Icon(Icons.Filled.Palette, null, tint = ZyntraColors.Cyan)
                    }
                }

                Spacer(Modifier.height(6.dp))

                // Score + XP Level Strip
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text("Score: $score", color = ZyntraColors.Gold, fontWeight = FontWeight.Black, fontSize = 14.sp)
                    if (combo > 1) {
                        Text("COMBO ×$combo!", color = ZyntraColors.EmeraldLight, fontWeight = FontWeight.Black, fontSize = 12.sp)
                    }
                    Text("Lv.${levelInfo.level} · Lines: $linesCleared", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                }
                Spacer(Modifier.height(4.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    Column(modifier = Modifier.weight(1f)) {
                        Text("STAGE GOAL", color = ZyntraColors.Gold, fontSize = 8.sp, fontWeight = FontWeight.ExtraBold)
                        LinearProgressIndicator(
                            progress = { (score.toFloat() / spec.targetScore.coerceAtLeast(1)).coerceIn(0f, 1f) },
                            color = ZyntraColors.Gold,
                            trackColor = Color(0x28FFFFFF),
                            modifier = Modifier.fillMaxWidth().height(5.dp).clip(RoundedCornerShape(3.dp))
                        )
                    }
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            "XP ${levelInfo.currentLevelXp}/${levelInfo.xpForNextLevel}",
                            color = ZyntraColors.Cyan,
                            fontSize = 8.sp,
                            fontWeight = FontWeight.ExtraBold
                        )
                        LinearProgressIndicator(
                            progress = { levelInfo.progressFraction },
                            color = ZyntraColors.Cyan,
                            trackColor = Color(0x28FFFFFF),
                            modifier = Modifier.fillMaxWidth().height(5.dp).clip(RoundedCornerShape(3.dp))
                        )
                    }
                }

                Spacer(Modifier.height(8.dp))

                // 10×10 Beveled Gem Board with Real Drag Preview Overlay
                Box(
                    modifier = Modifier
                        .fillMaxWidth()
                        .aspectRatio(1f)
                        .graphicsLayer {
                            scaleX = snapScale.value
                            scaleY = snapScale.value
                        }
                        .onGloballyPositioned { boardBounds = it.boundsInRoot() }
                        .clip(RoundedCornerShape(16.dp))
                        .background(Color(theme.boardBgHex))
                        .border(2.dp, Color(theme.accentHex).copy(alpha = 0.72f), RoundedCornerShape(16.dp))
                        .padding(5.dp)
                ) {
                    val activeDrag = dragState
                    Column(verticalArrangement = Arrangement.spacedBy(2.dp), modifier = Modifier.fillMaxSize()) {
                        for (r in 0 until BLOCK_BOARD_SIZE) {
                            Row(horizontalArrangement = Arrangement.spacedBy(2.dp), modifier = Modifier.weight(1f).fillMaxWidth()) {
                                for (c in 0 until BLOCK_BOARD_SIZE) {
                                    val cellVal = grid[r][c]
                                    val isHintCell = hint?.let { h ->
                                        val hp = tray.getOrNull(h.trayIndex)
                                        hp != null && r in h.row until h.row + hp.shape.size &&
                                            c in h.col until h.col + hp.shape[0].size &&
                                            hp.shape[r - h.row][c - h.col] != 0
                                    } == true
                                    val isPreviewCell = activeDrag?.let { d ->
                                        val hr = d.hoverRow ?: return@let false
                                        val hc = d.hoverCol ?: return@let false
                                        r in hr until hr + d.piece.shape.size &&
                                            c in hc until hc + d.piece.shape[0].size &&
                                            d.piece.shape[r - hr][c - hc] != 0
                                    } == true
                                    val isFlash = r in clearedRowsFlash || c in clearedColsFlash
                                    val color = if (cellVal > 0) palette[(cellVal - 1) % palette.size] else Color(0xFF221B40)
                                    val previewColor = activeDrag?.let {
                                        if (it.canDrop) palette[(it.piece.colorIndex - 1) % palette.size] else ZyntraColors.Rose
                                    } ?: color

                                    Box(
                                        modifier = Modifier
                                            .weight(1f)
                                            .aspectRatio(1f)
                                            .clip(RoundedCornerShape(5.dp))
                                            .background(
                                                when {
                                                    isFlash -> Brush.verticalGradient(listOf(Color(0xFFFFFFFF), Color(0xFFFDE047)))
                                                    isPreviewCell && activeDrag?.canDrop == true -> Brush.verticalGradient(listOf(previewColor.copy(alpha = 0.72f), previewColor.copy(alpha = 0.45f)))
                                                    isPreviewCell && activeDrag?.canDrop == false -> Brush.verticalGradient(listOf(Color(0x88F43F5E), Color(0x55BE123C)))
                                                    cellVal > 0 -> Brush.verticalGradient(listOf(color.copy(alpha = 0.98f), color.copy(alpha = 0.72f)))
                                                    isHintCell -> Brush.verticalGradient(listOf(Color(0x88FBBF24), Color(0x55D97706)))
                                                    else -> Brush.verticalGradient(listOf(color, Color(0xFF191330)))
                                                }
                                            )
                                            .border(
                                                width = if (isPreviewCell || isHintCell) 1.5.dp else if (cellVal > 0) 1.dp else 0.5.dp,
                                                color = when {
                                                    isPreviewCell && activeDrag?.canDrop == true -> Color(0xFF67E8F9)
                                                    isPreviewCell -> ZyntraColors.Rose
                                                    isHintCell -> ZyntraColors.Gold
                                                    cellVal > 0 -> Color(0x77FFFFFF)
                                                    else -> Color(0x22FFFFFF)
                                                },
                                                shape = RoundedCornerShape(5.dp)
                                            )
                                    ) {
                                        if (cellVal > 0 && !isPreviewCell) {
                                            Box(
                                                modifier = Modifier
                                                    .align(Alignment.TopCenter)
                                                    .fillMaxWidth()
                                                    .height(3.dp)
                                                    .background(Color.White.copy(alpha = 0.35f))
                                            )
                                        }
                                    }
                                }
                            }
                        }
                    }

                    // Floating XP Gain Badge
                    androidx.compose.animation.AnimatedVisibility(
                        visible = floatingXpBanner != null,
                        enter = fadeIn(),
                        exit = fadeOut(),
                        modifier = Modifier.align(Alignment.TopCenter).padding(top = 10.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(14.dp))
                                .background(Color(0xE60B2B3C))
                                .border(1.5.dp, ZyntraColors.Cyan, RoundedCornerShape(14.dp))
                                .padding(horizontal = 12.dp, vertical = 4.dp)
                        ) {
                            Text(floatingXpBanner.orEmpty(), color = ZyntraColors.Gold, fontWeight = FontWeight.Black, fontSize = 12.sp)
                        }
                    }

                    if (gameOver) {
                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            verticalArrangement = Arrangement.Center,
                            modifier = Modifier
                                .fillMaxSize()
                                .background(Color(0xE00A0618))
                                .padding(16.dp)
                        ) {
                            Text("No Moves Left!", color = ZyntraColors.Rose, fontWeight = FontWeight.Black, fontSize = 24.sp)
                            Spacer(Modifier.height(6.dp))
                            Text("Final Score: $score", color = Color.White, fontWeight = FontWeight.Bold)
                            Spacer(Modifier.height(14.dp))
                            GlossyButton("WATCH AD · CLEAR 2 LINES", onClick = {
                                onRequestAd("Block Puzzle – Rescue Clear", "Clear 2 fullest lines") {
                                    grid = BlockPuzzleLogic.clearMostCrowdedLines(grid, 2)
                                    gameOver = false
                                    onPlayRowClear()
                                }
                            })
                            Spacer(Modifier.height(8.dp))
                            GlossyButton("RESTART", onClick = { restart() }, topColor = Color(0xFF6366F1), bottomColor = Color(0xFF3730A3), textColor = Color.White)
                        }
                    }
                }

                Spacer(Modifier.height(5.dp))
                Text(
                    "Drag any block straight onto the 10×10 board!",
                    color = ZyntraColors.TextMuted,
                    fontSize = 10.sp,
                    modifier = Modifier.align(Alignment.CenterHorizontally)
                )
                Spacer(Modifier.height(5.dp))

                // Piece Tray (DIRECT DRAG & DROP) + HOLD Slot
                Row(
                    horizontalArrangement = Arrangement.spacedBy(6.dp),
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .height(86.dp)
                ) {
                    // HOLD Slot
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        verticalArrangement = Arrangement.Center,
                        modifier = Modifier
                            .width(62.dp)
                            .height(82.dp)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFF15203E))
                            .border(1.5.dp, ZyntraColors.Cyan.copy(alpha = 0.7f), RoundedCornerShape(14.dp))
                            .clickable { swapFirstIntoHold() }
                            .padding(4.dp)
                    ) {
                        Text("HOLD", color = ZyntraColors.Cyan, fontSize = 8.sp, fontWeight = FontWeight.Black)
                        Spacer(Modifier.height(3.dp))
                        val hp = heldPiece
                        if (hp != null) {
                            val hColor = palette[(hp.colorIndex - 1) % palette.size]
                            MiniPiecePreview(hp, hColor, 8)
                        } else {
                            Text("SWAP", color = ZyntraColors.TextMuted, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                        }
                    }

                    tray.forEachIndexed { idx, piece ->
                        var slotOrigin by remember { mutableStateOf(Offset.Zero) }
                        val isDraggingThis = dragState?.trayIndex == idx
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .weight(1f)
                                .height(82.dp)
                                .onGloballyPositioned { slotOrigin = it.boundsInRoot().topLeft }
                                .clip(RoundedCornerShape(14.dp))
                                .background(if (isDraggingThis) Color(0xFF281D52) else Color(0xFF191236))
                                .border(
                                    width = if (isDraggingThis) 2.dp else 1.5.dp,
                                    color = if (isDraggingThis) ZyntraColors.Cyan else ZyntraColors.Border,
                                    shape = RoundedCornerShape(14.dp)
                                )
                                .pointerInput(piece?.id, gameOver) {
                                    if (piece == null || gameOver) return@pointerInput
                                    detectDragGestures(
                                        onDragStart = { localOffset ->
                                            val rootPos = slotOrigin + localOffset
                                            val (hr, hc, valid) = computeDropAnchor(piece, rootPos)
                                            dragState = DragState(idx, piece, rootPos, hr, hc, valid)
                                            lastHoverCell = if (hr != null && hc != null) hr to hc else null
                                            onPlayPickup()
                                        },
                                        onDrag = { change, _ ->
                                            change.consume()
                                            val rootPos = slotOrigin + change.position
                                            val (hr, hc, valid) = computeDropAnchor(piece, rootPos)
                                            val cellPair = if (hr != null && hc != null) hr to hc else null
                                            if (cellPair != null && cellPair != lastHoverCell) {
                                                lastHoverCell = cellPair
                                                onPlayDragTick()
                                            }
                                            dragState = DragState(idx, piece, rootPos, hr, hc, valid)
                                        },
                                        onDragEnd = {
                                            val ds = dragState
                                            dragState = null
                                            lastHoverCell = null
                                            if (ds != null && ds.canDrop && ds.hoverRow != null && ds.hoverCol != null) {
                                                executeDrop(idx, ds.piece, ds.hoverRow, ds.hoverCol)
                                            } else {
                                                onPlayCollision()
                                            }
                                        },
                                        onDragCancel = {
                                            dragState = null
                                            lastHoverCell = null
                                        }
                                    )
                                }
                                .padding(6.dp)
                        ) {
                            if (piece != null && !isDraggingThis) {
                                val pColor = palette[(piece.colorIndex - 1) % palette.size]
                                MiniPiecePreview(piece, pColor, 11)
                            } else if (piece != null && isDraggingThis) {
                                Text("DRAGGING", color = ZyntraColors.Cyan.copy(alpha = 0.6f), fontSize = 8.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }

                Spacer(Modifier.weight(1f))

                // Tool Controls
                Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                    SmallToolBtn(
                        label = "Hint",
                        icon = Icons.Filled.Lightbulb,
                        top = Color(0xFF34D399),
                        bottom = Color(0xFF047857),
                        modifier = Modifier.weight(1f)
                    ) {
                        val found = BlockPuzzleLogic.findBestHint(grid, tray)
                        if (found != null) {
                            onConsumeBooster(PowerUpType.HINT)
                            hint = found
                            onToast("Hint Ready", "Drag block to gold preview cells!")
                        }
                    }
                    Box(modifier = Modifier.weight(1f)) {
                        SmallToolBtn(
                            label = "Undo",
                            icon = Icons.Filled.Undo,
                            top = Color(0xFF38BDF8),
                            bottom = Color(0xFF1D4ED8),
                            enabled = undoStack.isNotEmpty(),
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            onRequestAd("Block Puzzle – Undo Move", "1 Undo Move") {
                                val prev = undoStack.lastOrNull() ?: return@onRequestAd
                                undoStack = undoStack.dropLast(1)
                                grid = prev.grid
                                tray = prev.tray
                                score = prev.score
                                combo = prev.combo
                                linesCleared = prev.lines
                            }
                        }
                        Box(modifier = Modifier.align(Alignment.TopEnd)) { AdCornerBadge("AD") }
                    }
                    SmallToolBtn(
                        label = "Clear 2",
                        icon = Icons.Filled.LocalFireDepartment,
                        top = Color(0xFFF97316),
                        bottom = Color(0xFFB91C1C),
                        modifier = Modifier.weight(1f)
                    ) {
                        if (onConsumeBooster(PowerUpType.BOMB_CLEAR)) {
                            grid = BlockPuzzleLogic.clearMostCrowdedLines(grid, 2)
                            onPlayRowClear()
                        } else {
                            onRequestAd("Block Puzzle – Clear 2 Lines", "Clear 2 lines") {
                                grid = BlockPuzzleLogic.clearMostCrowdedLines(grid, 2)
                                onPlayRowClear()
                            }
                        }
                    }
                    SmallToolBtn(
                        label = "Tray",
                        icon = Icons.Filled.Shuffle,
                        top = Color(0xFFC084FC),
                        bottom = Color(0xFF6D28D9),
                        modifier = Modifier.weight(1f)
                    ) {
                        tray = BlockPuzzleLogic.generateTray(palette.size)
                        onPlayPickup()
                    }
                    SmallToolBtn(
                        label = "Reset",
                        icon = Icons.Filled.Refresh,
                        top = Color(0xFFFDE047),
                        bottom = Color(0xFFD97706),
                        textColor = Color(0xFF1F1302),
                        modifier = Modifier.weight(1f),
                        onClick = { restart() }
                    )
                }

                Spacer(Modifier.height(6.dp))
                RealAdMobBanner()
            }
        }

        // Floating Dragged Block Overlay tracking finger smoothly above touch point
        dragState?.let { ds ->
            val pColor = palette[(ds.piece.colorIndex - 1) % palette.size]
            val boardCellPx = if (boardBounds.width > 0f) boardBounds.width / BLOCK_BOARD_SIZE else with(density) { 28.dp.toPx() }
            val cellDp = with(density) { (boardCellPx * 0.90f).toDp() }
            val totalW = cellDp * ds.piece.shape[0].size
            val totalH = cellDp * ds.piece.shape.size
            val offsetX = ds.fingerRoot.x - rootBounds.left - with(density) { totalW.toPx() } / 2f
            val offsetY = ds.fingerRoot.y - rootBounds.top - fingerLiftPx - with(density) { totalH.toPx() } / 2f

            Box(
                modifier = Modifier
                    .zIndex(20f)
                    .graphicsLayer {
                        translationX = offsetX
                        translationY = offsetY
                        alpha = 0.94f
                        scaleX = 1.04f
                        scaleY = 1.04f
                    }
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(2.dp)) {
                    ds.piece.shape.forEach { row ->
                        Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                            row.forEach { v ->
                                Box(
                                    modifier = Modifier
                                        .size(cellDp)
                                        .clip(RoundedCornerShape(5.dp))
                                        .background(
                                            if (v != 0) Brush.verticalGradient(listOf(pColor, pColor.copy(alpha = 0.72f)))
                                            else Brush.verticalGradient(listOf(Color.Transparent, Color.Transparent))
                                        )
                                        .border(
                                            width = if (v != 0) 1.5.dp else 0.dp,
                                            color = if (v != 0) Color.White.copy(alpha = 0.85f) else Color.Transparent,
                                            shape = RoundedCornerShape(5.dp)
                                        )
                                )
                            }
                        }
                    }
                }
            }
        }
    }
}

@Composable
private fun MiniPiecePreview(piece: BlockPiece, color: Color, cellSizeDp: Int) {
    Column(verticalArrangement = Arrangement.spacedBy(2.dp), horizontalAlignment = Alignment.CenterHorizontally) {
        piece.shape.forEach { row ->
            Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                row.forEach { v ->
                    Box(
                        modifier = Modifier
                            .size(cellSizeDp.dp)
                            .clip(RoundedCornerShape(3.dp))
                            .background(if (v != 0) color else Color.Transparent)
                    )
                }
            }
        }
    }
}

@Composable
private fun SmallToolBtn(
    label: String,
    icon: androidx.compose.ui.graphics.vector.ImageVector,
    top: Color,
    bottom: Color,
    modifier: Modifier = Modifier,
    textColor: Color = Color.White,
    enabled: Boolean = true,
    onClick: () -> Unit
) {
    GlossyButton(
        text = label,
        enabled = enabled,
        topColor = top,
        bottomColor = bottom,
        textColor = textColor,
        height = 46.dp,
        onClick = onClick,
        modifier = modifier
    ) {
        Column(horizontalAlignment = Alignment.CenterHorizontally) {
            Icon(icon, null, tint = if (enabled) textColor else Color(0xFF94A3B8), modifier = Modifier.size(16.dp))
            Text(label, color = if (enabled) textColor else Color(0xFF94A3B8), fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
        }
    }
}
