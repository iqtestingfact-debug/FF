package com.zyntrapuzzles.company.ui.games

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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.Lightbulb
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
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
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

private data class BlockUndoSnapshot(
    val grid: List<List<Int>>,
    val tray: List<BlockPiece?>,
    val score: Int,
    val combo: Int,
    val lines: Int
)

@Composable
fun BlockPuzzleScreen(
    stage: Int,
    state: PersistedState,
    onBack: () -> Unit,
    onOpenThemeShop: () -> Unit,
    onPlayWoodPlace: () -> Unit,
    onPlayClear: () -> Unit,
    onPlayError: () -> Unit,
    onRequestAd: (placement: String, rewardLabel: String, onVerified: () -> Unit) -> Unit,
    onConsumeBooster: (PowerUpType) -> Boolean,
    onWin: (score: Int, stars: Int, coins: Int, xp: Int, lines: Int) -> Unit,
    onToast: (String, String) -> Unit
) {
    val themeId = state.selectedThemeByGame[GameId.BLOCK]
    val theme = remember(themeId) {
        GameCatalog.THEMES.firstOrNull { it.id == themeId } ?: GameCatalog.THEMES.first()
    }
    val palette = remember(theme) { theme.paletteHexes.map { Color(it) } }
    val spec = remember(stage) { EconomyLogic.generateEndlessLevel(stage) }

    var grid by remember(stage) { mutableStateOf(BlockPuzzleLogic.prefilledGridForStage(stage)) }
    var tray by remember(stage) { mutableStateOf(BlockPuzzleLogic.generateTray(palette.size)) }
    var heldPiece by remember(stage) { mutableStateOf<BlockPiece?>(null) }
    var selectedIdx by remember(stage) { mutableStateOf<Int?>(0) }
    var score by remember(stage) { mutableIntStateOf(0) }
    var combo by remember(stage) { mutableIntStateOf(0) }
    var linesCleared by remember(stage) { mutableIntStateOf(0) }
    var hint by remember(stage) { mutableStateOf<BlockHintMove?>(null) }
    var undoStack by remember(stage) { mutableStateOf<List<BlockUndoSnapshot>>(emptyList()) }
    var gameOver by remember(stage) { mutableStateOf(false) }

    // Smart centered placement: taps center the block on (r, c), with +-1 snap tolerance for edges!
    fun findSmartAnchor(piece: BlockPiece, tapR: Int, tapC: Int): Pair<Int, Int>? {
        val anchorR = tapR - piece.shape.size / 2
        val anchorC = tapC - piece.shape[0].size / 2
        val candidates = listOf(
            anchorR to anchorC,
            tapR to tapC,
            anchorR - 1 to anchorC,
            anchorR + 1 to anchorC,
            anchorR to anchorC - 1,
            anchorR to anchorC + 1
        )
        return candidates.firstOrNull { (r, c) -> BlockPuzzleLogic.canPlace(grid, piece.shape, r, c) }
    }

    fun placeAt(tapR: Int, tapC: Int) {
        val idx = selectedIdx ?: return
        val piece = tray.getOrNull(idx) ?: return
        val anchor = findSmartAnchor(piece, tapR, tapC)
        if (anchor == null) {
            onPlayError()
            return
        }
        val res = BlockPuzzleLogic.place(grid, piece, anchor.first, anchor.second, combo)
        if (!res.valid) {
            onPlayError()
            return
        }
        undoStack = (undoStack + BlockUndoSnapshot(grid, tray, score, combo, linesCleared)).takeLast(12)
        val totalLines = res.clearedRows.size + res.clearedCols.size
        grid = res.nextGrid
        score += res.pointsGained
        combo = res.nextCombo
        linesCleared += totalLines
        hint = null
        if (totalLines > 0) onPlayClear() else onPlayWoodPlace()

        val nextTray = tray.toMutableList().apply { this[idx] = null }
        val finalTray = if (nextTray.all { it == null }) BlockPuzzleLogic.generateTray(palette.size) else nextTray
        tray = finalTray
        selectedIdx = finalTray.indexOfFirst { it != null }.takeIf { it >= 0 }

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
        }
    }

    fun restart() {
        grid = BlockPuzzleLogic.prefilledGridForStage(stage)
        tray = BlockPuzzleLogic.generateTray(palette.size)
        heldPiece = null
        selectedIdx = 0
        score = 0
        combo = 0
        linesCleared = 0
        hint = null
        undoStack = emptyList()
        gameOver = false
    }

    fun swapHoldPiece() {
        val idx = selectedIdx ?: return
        val cur = tray.getOrNull(idx) ?: return
        val prevHold = heldPiece
        val nextTray = tray.toMutableList()
        if (prevHold != null) {
            nextTray[idx] = prevHold
            heldPiece = cur
            tray = nextTray
        } else {
            nextTray[idx] = null
            heldPiece = cur
            val finalTray = if (nextTray.all { it == null }) BlockPuzzleLogic.generateTray(palette.size) else nextTray
            tray = finalTray
            selectedIdx = finalTray.indexOfFirst { it != null }.takeIf { it >= 0 }
        }
        onPlayWoodPlace()
    }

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
        // Header (No timer in Block Puzzle)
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
                Text("${spec.difficulty} · Goal ${spec.targetScore} (+${spec.coinReward}c)", color = ZyntraColors.Cyan, fontSize = 10.sp, fontWeight = FontWeight.Bold)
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
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth()
        ) {
            Text("Score: $score", color = ZyntraColors.Gold, fontWeight = FontWeight.Black, fontSize = 15.sp)
            if (combo > 1) {
                Text("COMBO ×$combo!", color = ZyntraColors.EmeraldLight, fontWeight = FontWeight.Black, fontSize = 13.sp)
            }
            Text("Lines: $linesCleared", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 13.sp)
        }
        Spacer(Modifier.height(4.dp))
        LinearProgressIndicator(
            progress = { (score.toFloat() / spec.targetScore.coerceAtLeast(1)).coerceIn(0f, 1f) },
            color = ZyntraColors.Gold,
            trackColor = Color(0x28FFFFFF),
            modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp))
        )

        Spacer(Modifier.height(8.dp))

        // 10×10 Beveled Gem Board
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .aspectRatio(1f)
                .clip(RoundedCornerShape(16.dp))
                .background(Color(theme.boardBgHex))
                .border(2.dp, Color(theme.accentHex).copy(alpha = 0.7f), RoundedCornerShape(16.dp))
                .padding(5.dp)
        ) {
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
                            val color = if (cellVal > 0) palette[(cellVal - 1) % palette.size] else Color(0xFF221B40)
                            Box(
                                modifier = Modifier
                                    .weight(1f)
                                    .aspectRatio(1f)
                                    .clip(RoundedCornerShape(5.dp))
                                    .background(
                                        when {
                                            cellVal > 0 -> Brush.verticalGradient(listOf(color.copy(alpha = 0.98f), color.copy(alpha = 0.72f)))
                                            isHintCell -> Brush.verticalGradient(listOf(Color(0x88FBBF24), Color(0x55D97706)))
                                            else -> Brush.verticalGradient(listOf(color, Color(0xFF191330)))
                                        }
                                    )
                                    .border(
                                        width = if (isHintCell) 1.5.dp else if (cellVal > 0) 1.dp else 0.5.dp,
                                        color = if (isHintCell) ZyntraColors.Gold else if (cellVal > 0) Color(0x77FFFFFF) else Color(0x22FFFFFF),
                                        shape = RoundedCornerShape(5.dp)
                                    )
                                    .clickable { placeAt(r, c) }
                            ) {
                                if (cellVal > 0) {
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
            if (gameOver) {
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    verticalArrangement = Arrangement.Center,
                    modifier = Modifier
                        .fillMaxSize()
                        .background(Color(0xD80A0618))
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
                        }
                    })
                    Spacer(Modifier.height(8.dp))
                    GlossyButton("RESTART", onClick = { restart() }, topColor = Color(0xFF6366F1), bottomColor = Color(0xFF3730A3), textColor = Color.White)
                }
            }
        }

        Spacer(Modifier.height(8.dp))

        // Piece Tray + HOLD Slot
        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            verticalAlignment = Alignment.CenterVertically,
            modifier = Modifier
                .fillMaxWidth()
                .height(82.dp)
        ) {
            // HOLD Slot
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.Center,
                modifier = Modifier
                    .width(62.dp)
                    .height(78.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(Color(0xFF15203E))
                    .border(1.5.dp, ZyntraColors.Cyan.copy(alpha = 0.7f), RoundedCornerShape(14.dp))
                    .clickable { swapHoldPiece() }
                    .padding(4.dp)
            ) {
                Text("HOLD", color = ZyntraColors.Cyan, fontSize = 8.sp, fontWeight = FontWeight.Black)
                Spacer(Modifier.height(3.dp))
                val hp = heldPiece
                if (hp != null) {
                    val hColor = palette[(hp.colorIndex - 1) % palette.size]
                    Column(verticalArrangement = Arrangement.spacedBy(1.5.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                        hp.shape.forEach { row ->
                            Row(horizontalArrangement = Arrangement.spacedBy(1.5.dp)) {
                                row.forEach { v ->
                                    Box(
                                        modifier = Modifier
                                            .size(8.dp)
                                            .clip(RoundedCornerShape(2.dp))
                                            .background(if (v != 0) hColor else Color.Transparent)
                                    )
                                }
                            }
                        }
                    }
                } else {
                    Text("SAVE", color = ZyntraColors.TextMuted, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                }
            }

            tray.forEachIndexed { idx, piece ->
                val isSel = selectedIdx == idx && piece != null
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .weight(1f)
                        .height(78.dp)
                        .clip(RoundedCornerShape(14.dp))
                        .background(if (isSel) Color(0xFF312266) else Color(0xFF191236))
                        .border(2.dp, if (isSel) ZyntraColors.Gold else ZyntraColors.Border, RoundedCornerShape(14.dp))
                        .clickable(enabled = piece != null) {
                            selectedIdx = idx
                            onPlayWoodPlace()
                        }
                        .padding(6.dp)
                ) {
                    if (piece != null) {
                        val pColor = palette[(piece.colorIndex - 1) % palette.size]
                        Column(verticalArrangement = Arrangement.spacedBy(2.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                            piece.shape.forEach { row ->
                                Row(horizontalArrangement = Arrangement.spacedBy(2.dp)) {
                                    row.forEach { v ->
                                        Box(
                                            modifier = Modifier
                                                .size(11.dp)
                                                .clip(RoundedCornerShape(3.dp))
                                                .background(if (v != 0) pColor else Color.Transparent)
                                        )
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        Spacer(Modifier.weight(1f))

        // Controls (Undo strictly requires Rewarded AD)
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
                    selectedIdx = found.trayIndex
                    onToast("Hint Ready", "Tap highlighted gold cells!")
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
                        selectedIdx = prev.tray.indexOfFirst { it != null }.takeIf { it >= 0 }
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
                    onPlayClear()
                } else {
                    onRequestAd("Block Puzzle – Clear 2 Lines", "Clear 2 lines") {
                        grid = BlockPuzzleLogic.clearMostCrowdedLines(grid, 2)
                        onPlayClear()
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
                selectedIdx = 0
                onPlayWoodPlace()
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
