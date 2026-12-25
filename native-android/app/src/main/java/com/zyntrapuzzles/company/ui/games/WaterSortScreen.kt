package com.zyntrapuzzles.company.ui.games

import androidx.compose.animation.AnimatedVisibility
import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateDpAsState
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxHeight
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
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Redo
import androidx.compose.material.icons.filled.Refresh
import androidx.compose.material.icons.filled.Undo
import androidx.compose.material.icons.filled.Visibility
import androidx.compose.material3.Icon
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
import androidx.compose.ui.draw.scale
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.StrokeCap
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.logic.TUBE_CAPACITY
import com.zyntrapuzzles.company.logic.TOTAL_WATER_SORT_LEVELS
import com.zyntrapuzzles.company.logic.WaterSortHint
import com.zyntrapuzzles.company.logic.WaterSortLogic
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

@Composable
fun WaterSortScreen(
    gameId: GameId,
    initialLevel: Int,
    state: PersistedState,
    onBack: () -> Unit,
    onOpenLevels: () -> Unit,
    onOpenThemeShop: () -> Unit,
    onPlayGlassSelect: () -> Unit,
    onPlayPour: () -> Unit,
    onPlayPure: () -> Unit,
    onPlayCombo: (Int) -> Unit,
    onPlayError: () -> Unit,
    onRequestAd: (placement: String, rewardLabel: String, onVerified: () -> Unit) -> Unit,
    onConsumeBooster: (PowerUpType) -> Boolean,
    onWin: (level: Int, score: Int, stars: Int, coins: Int, xp: Int) -> Unit,
    onToast: (String, String) -> Unit
) {
    val isOrbMode = gameId == GameId.COLOR_SORT
    val title = if (isOrbMode) "Color Sort" else "Water Sort"
    val scope = rememberCoroutineScope()

    var levelNum by remember(initialLevel) { mutableIntStateOf(initialLevel.coerceIn(1, TOTAL_WATER_SORT_LEVELS)) }
    val levelData = remember(levelNum) { WaterSortLogic.generateLevel(levelNum) }

    var tubes by remember(levelNum) { mutableStateOf(levelData.tubes) }
    var selected by remember(levelNum) { mutableStateOf<Int?>(null) }
    var history by remember(levelNum) { mutableStateOf<List<List<List<String>>>>(emptyList()) }
    var redoStack by remember(levelNum) { mutableStateOf<List<List<List<String>>>>(emptyList()) }
    var moves by remember(levelNum) { mutableIntStateOf(0) }
    var combo by remember(levelNum) { mutableIntStateOf(0) }
    var extraBottles by remember(levelNum) { mutableIntStateOf(0) }
    var hint by remember(levelNum) { mutableStateOf<WaterSortHint?>(null) }
    var showSymbols by remember { mutableStateOf(false) }
    var bottleStyle by remember { mutableIntStateOf(0) } // 0=Flask, 1=Slim Vial, 2=Orb

    val bubblePhase by rememberInfiniteTransition(label = "bubbles").animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(2600, easing = LinearEasing), RepeatMode.Restart),
        label = "bPhase"
    )

    var isBusy by remember(levelNum) { mutableStateOf(false) }
    var pouringFrom by remember(levelNum) { mutableStateOf<Int?>(null) }
    var pouringTo by remember(levelNum) { mutableStateOf<Int?>(null) }
    var pouringColor by remember(levelNum) { mutableStateOf<Color?>(null) }

    fun resetLevel(nextLevel: Int = levelNum) {
        levelNum = nextLevel.coerceIn(1, TOTAL_WATER_SORT_LEVELS)
        val fresh = WaterSortLogic.generateLevel(levelNum)
        tubes = fresh.tubes
        selected = null
        history = emptyList()
        redoStack = emptyList()
        moves = 0
        combo = 0
        extraBottles = 0
        hint = null
        isBusy = false
        pouringFrom = null
        pouringTo = null
        pouringColor = null
    }

    fun finishWin(currentMoves: Int) {
        val stars = when {
            currentMoves <= levelData.parMoves -> 3
            currentMoves <= levelData.parMoves + 6 -> 2
            else -> 1
        }
        val score = (950 - currentMoves * 12 + levelData.colorCount * 40 + combo * 25).coerceAtLeast(180)
        onWin(levelNum, score, stars, levelData.coinReward, levelData.xpReward)
    }

    fun autoFinishRemaining() {
        if (isBusy) return
        isBusy = true
        scope.launch {
            var cur = tubes
            var safety = 0
            while (!WaterSortLogic.isSolved(cur) && safety < 25) {
                val h = WaterSortLogic.findHint(cur) ?: break
                val res = WaterSortLogic.pour(cur, h.from, h.to)
                if (!res.valid) break
                pouringFrom = h.from
                pouringTo = h.to
                pouringColor = Color(WaterSortLogic.COLOR_MAP[cur[h.from].last()]?.hex ?: 0xFF22D3EE)
                onPlayPour()
                delay(150)
                cur = res.nextTubes
                tubes = cur
                moves++
                delay(90)
                safety++
            }
            pouringFrom = null
            pouringTo = null
            pouringColor = null
            isBusy = false
            if (WaterSortLogic.isSolved(cur)) {
                onPlayPure()
                finishWin(moves)
            }
        }
    }

    fun onTapBottle(idx: Int) {
        if (isBusy) return
        val sel = selected
        if (sel == null) {
            if (tubes[idx].isNotEmpty()) {
                selected = idx
                onPlayGlassSelect()
            }
            return
        }
        if (sel == idx) {
            selected = null
            onPlayGlassSelect()
            return
        }
        val res = WaterSortLogic.pour(tubes, sel, idx)
        if (!res.valid) {
            onPlayError()
            combo = 0
            selected = if (tubes[idx].isNotEmpty()) idx else null
            return
        }

        val topId = tubes[sel].last()
        val colSpec = WaterSortLogic.COLOR_MAP[topId]
        val prevSnapshot = tubes
        val hadMatch = tubes[idx].isNotEmpty()
        selected = null
        hint = null
        isBusy = true
        pouringFrom = sel
        pouringTo = idx
        pouringColor = Color(colSpec?.hex ?: 0xFF22D3EE)
        onPlayPour()

        scope.launch {
            delay(170)
            history = (history + listOf(prevSnapshot)).takeLast(24)
            redoStack = emptyList()
            tubes = res.nextTubes
            moves++
            delay(140)
            pouringFrom = null
            pouringTo = null
            pouringColor = null
            isBusy = false

            val targetTube = res.nextTubes[idx]
            val targetPure = targetTube.size == TUBE_CAPACITY && targetTube.all { it == targetTube[0] }
            if (targetPure) {
                combo++
                onPlayPure()
            } else if (hadMatch) {
                combo++
                if (combo >= 2) onPlayCombo(combo)
            } else {
                combo = 0
            }

            if (WaterSortLogic.isSolved(res.nextTubes)) {
                finishWin(moves)
            }
        }
    }

    val pureCount = WaterSortLogic.countPure(tubes)
    val canAuto = WaterSortLogic.canAutoFinish(tubes) && !isBusy

    // Split tubes into clean centered rows so bottles never overlap or clip!
    val perRow = when {
        tubes.size <= 4 -> tubes.size
        tubes.size <= 8 -> (tubes.size + 1) / 2
        else -> 5
    }
    val rows = tubes.withIndex().chunked(perRow.coerceAtLeast(1))
    val bottleWidth: Dp = if (perRow >= 5) 50.dp else 58.dp
    val bottleHeight: Dp = if (rows.size >= 3) 106.dp else 134.dp

    AnimatedZyntraBackground(
        topColor = if (isOrbMode) Color(0xFF261D52) else Color(0xFF0D2F42),
        bottomColor = if (isOrbMode) Color(0xFF0C091E) else Color(0xFF06111B),
        accentColor = ZyntraColors.Cyan,
        secondaryColor = if (isOrbMode) ZyntraColors.Purple else Color(0xFF0284C7)
    ) {
    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(horizontal = 10.dp, vertical = 8.dp)
    ) {
        // Header Bar
        Row(verticalAlignment = Alignment.CenterVertically, modifier = Modifier.fillMaxWidth()) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFF191D3A))
                    .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                    .clickable(onClick = onBack)
            ) {
                Icon(Icons.AutoMirrored.Filled.ArrowBack, null, tint = Color.White)
            }
            Spacer(Modifier.weight(1f))
            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(30.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF2563EB))
                        .clickable(enabled = levelNum > 1 && !isBusy) { resetLevel(levelNum - 1) }
                ) { Icon(Icons.AutoMirrored.Filled.ArrowBack, null, tint = Color.White, modifier = Modifier.size(16.dp)) }

                GlossyButton(
                    text = "Level $levelNum",
                    onClick = onOpenLevels,
                    topColor = Color(0xFF38BDF8),
                    bottomColor = Color(0xFF1D4ED8),
                    textColor = Color.White,
                    height = 34.dp
                )
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(30.dp)
                        .clip(CircleShape)
                        .background(Color(0xFF2563EB))
                        .clickable(enabled = levelNum < TOTAL_WATER_SORT_LEVELS && !isBusy) { resetLevel(levelNum + 1) }
                ) { Icon(Icons.AutoMirrored.Filled.ArrowForward, null, tint = Color.White, modifier = Modifier.size(16.dp)) }
            }
            Spacer(Modifier.weight(1f))
            // Bottle Style Quick Switcher (Flask / Vial / Orb)
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .height(38.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFF191D3A))
                    .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                    .clickable {
                        bottleStyle = (bottleStyle + 1) % 3
                        onPlayGlassSelect()
                    }
                    .padding(horizontal = 8.dp)
            ) {
                Text(
                    when (bottleStyle) {
                        1 -> "Vial"
                        2 -> "Orb"
                        else -> "Flask"
                    },
                    color = ZyntraColors.Cyan,
                    fontSize = 10.sp,
                    fontWeight = FontWeight.ExtraBold
                )
            }
            Spacer(Modifier.width(5.dp))
            // Symbols Accessibility Toggle
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(if (showSymbols) Color(0xFF0284C7) else Color(0xFF191D3A))
                    .border(1.dp, if (showSymbols) ZyntraColors.Gold else ZyntraColors.Border, RoundedCornerShape(12.dp))
                    .clickable {
                        showSymbols = !showSymbols
                        onPlayGlassSelect()
                    }
            ) {
                Icon(Icons.Filled.Visibility, contentDescription = "Toggle Symbols", tint = if (showSymbols) ZyntraColors.Gold else Color.White, modifier = Modifier.size(19.dp))
            }
            Spacer(Modifier.width(5.dp))
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(38.dp)
                    .clip(RoundedCornerShape(12.dp))
                    .background(Color(0xFF191D3A))
                    .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                    .clickable(onClick = onOpenThemeShop)
            ) {
                Icon(Icons.Filled.Palette, null, tint = ZyntraColors.Cyan)
            }
        }

        Spacer(Modifier.height(6.dp))

        // Status Strip
        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth().padding(horizontal = 4.dp)
        ) {
            Text(
                "${levelData.difficulty} · $pureCount/${levelData.colorCount} Pure",
                color = ZyntraColors.Cyan,
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )
            if (combo >= 2) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0x44FBBF24))
                        .border(1.dp, ZyntraColors.Gold, RoundedCornerShape(10.dp))
                        .padding(horizontal = 8.dp, vertical = 2.dp)
                ) {
                    Text("COMBO ×$combo", color = ZyntraColors.Gold, fontSize = 10.sp, fontWeight = FontWeight.Black)
                }
            }
            Text(
                "Moves: $moves  ·  +${levelData.coinReward}c",
                color = Color.White.copy(alpha = 0.85f),
                fontSize = 11.sp,
                fontWeight = FontWeight.Bold
            )
        }

        // Bottle Stage
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            verticalArrangement = Arrangement.spacedBy(22.dp, Alignment.CenterVertically),
            modifier = Modifier
                .weight(1f)
                .fillMaxWidth()
                .padding(vertical = 10.dp)
        ) {
            rows.forEach { rowBottles ->
                Row(
                    horizontalArrangement = Arrangement.spacedBy(12.dp, Alignment.CenterHorizontally),
                    verticalAlignment = Alignment.Bottom,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    rowBottles.forEach { (idx, layers) ->
                        val isSel = selected == idx
                        val isPourSrc = pouringFrom == idx
                        val isPourDst = pouringTo == idx
                        val isHint = hint?.from == idx || hint?.to == idx
                        val isPure = layers.size == TUBE_CAPACITY && layers.all { it == layers[0] }

                        val liftDp by animateDpAsState(
                            targetValue = if (isSel || isPourSrc) (-14).dp else 0.dp,
                            animationSpec = tween(180),
                            label = "lift"
                        )
                        val pulseScale by animateFloatAsState(
                            targetValue = if (isSel) 1.06f else if (isPourDst) 1.04f else 1f,
                            animationSpec = tween(180),
                            label = "scale"
                        )

                        Column(
                            horizontalAlignment = Alignment.CenterHorizontally,
                            modifier = Modifier
                                .offset(y = liftDp)
                                .scale(pulseScale)
                                .clickable { onTapBottle(idx) }
                        ) {
                            // Top status micro tag (Selected / Pouring / Pure)
                            Box(modifier = Modifier.height(14.dp), contentAlignment = Alignment.Center) {
                                when {
                                    isPure -> Text("✓ PURE", color = ZyntraColors.EmeraldLight, fontSize = 8.sp, fontWeight = FontWeight.Black)
                                    isSel -> Text("PICKED", color = ZyntraColors.Gold, fontSize = 8.sp, fontWeight = FontWeight.Black)
                                    isPourDst -> Text("FILLING", color = ZyntraColors.Cyan, fontSize = 8.sp, fontWeight = FontWeight.Black)
                                }
                            }

                            // Flared Glass Rim
                            Box(
                                modifier = Modifier
                                    .width(bottleWidth * 0.72f)
                                    .height(7.dp)
                                    .clip(RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp))
                                    .background(Color(0x44BAE6FD))
                                    .border(
                                        1.5.dp,
                                        when {
                                            isPure -> ZyntraColors.EmeraldLight
                                            isSel || isHint -> ZyntraColors.Gold
                                            else -> Color(0xCCBAE6FD)
                                        },
                                        RoundedCornerShape(topStart = 4.dp, topEnd = 4.dp)
                                    )
                            )

                            // Glass Flask Body
                            val borderCol = when {
                                isPourDst -> ZyntraColors.Cyan
                                isPure -> ZyntraColors.EmeraldLight
                                isSel || isHint -> ZyntraColors.Gold
                                else -> Color(0xBBBAE6FD)
                            }
                            val bottomRad = when (bottleStyle) {
                                1 -> 12.dp
                                2 -> 28.dp
                                else -> 22.dp
                            }
                            Box(
                                modifier = Modifier
                                    .width(if (bottleStyle == 1) bottleWidth - 4.dp else bottleWidth)
                                    .height(bottleHeight)
                                    .clip(RoundedCornerShape(bottomStart = bottomRad, bottomEnd = bottomRad, topStart = 4.dp, topEnd = 4.dp))
                                    .background(
                                        Brush.horizontalGradient(
                                            listOf(Color(0x2EFFFFFF), Color(0x0CFFFFFF), Color(0x22FFFFFF))
                                        )
                                    )
                                    .border(
                                        width = if (isSel || isHint || isPourDst || isPure) 2.4.dp else 1.5.dp,
                                        color = borderCol,
                                        shape = RoundedCornerShape(bottomStart = bottomRad, bottomEnd = bottomRad, topStart = 4.dp, topEnd = 4.dp)
                                    )
                                    .padding(4.dp)
                            ) {
                                // Liquid Segments from bottom up
                                Column(
                                    verticalArrangement = Arrangement.spacedBy(2.dp, Alignment.Bottom),
                                    modifier = Modifier.fillMaxSize()
                                ) {
                                    val segHeight = (bottleHeight - 16.dp) / TUBE_CAPACITY
                                    val effectiveOrb = isOrbMode || bottleStyle == 2
                                    layers.reversed().forEachIndexed { revIdx, cid ->
                                        val cSpec = WaterSortLogic.COLOR_MAP[cid]
                                        val fillColor = Color(cSpec?.hex ?: 0xFF06B6D4)
                                        val lightColor = Color(cSpec?.lightHex ?: 0xFF67E8F9)
                                        val darkColor = Color(cSpec?.darkHex ?: 0xFF0E7490)
                                        val isBottom = revIdx == layers.lastIndex
                                        val isTop = revIdx == 0
                                        Box(
                                            contentAlignment = Alignment.Center,
                                            modifier = Modifier
                                                .fillMaxWidth()
                                                .height(segHeight)
                                                .clip(
                                                    if (effectiveOrb) CircleShape
                                                    else RoundedCornerShape(
                                                        bottomStart = if (isBottom) 16.dp else 2.dp,
                                                        bottomEnd = if (isBottom) 16.dp else 2.dp,
                                                        topStart = if (isTop) 6.dp else 2.dp,
                                                        topEnd = if (isTop) 6.dp else 2.dp
                                                    )
                                                )
                                                .background(Brush.verticalGradient(listOf(lightColor, fillColor, darkColor)))
                                        ) {
                                            // Liquid surface highlight on top layer
                                            if (isTop && !effectiveOrb) {
                                                Box(
                                                    modifier = Modifier
                                                        .align(Alignment.TopCenter)
                                                        .fillMaxWidth(0.84f)
                                                        .height(3.dp)
                                                        .clip(RoundedCornerShape(2.dp))
                                                        .background(Color.White.copy(alpha = 0.45f))
                                                )
                                            }
                                            if (showSymbols && cSpec != null) {
                                                Text(
                                                    cSpec.symbol,
                                                    color = Color(0xFF090D16),
                                                    fontWeight = FontWeight.Black,
                                                    fontSize = 12.sp
                                                )
                                            }
                                        }
                                    }
                                }

                                // Specular glass reflection streak on left edge
                                Box(
                                    modifier = Modifier
                                        .align(Alignment.CenterStart)
                                        .padding(start = 3.dp, top = 8.dp, bottom = 12.dp)
                                        .width(3.dp)
                                        .fillMaxHeight()
                                        .clip(RoundedCornerShape(2.dp))
                                        .background(Color.White.copy(alpha = 0.22f))
                                )

                                // Animated rising micro-bubbles inside pure or filled bottles
                                if (isPure) {
                                    Canvas(modifier = Modifier.fillMaxSize()) {
                                        val b1y = size.height * (1f - ((bubblePhase + 0.1f) % 1f))
                                        val b2y = size.height * (1f - ((bubblePhase + 0.55f) % 1f))
                                        drawCircle(Color.White.copy(alpha = 0.45f), 3.2f, Offset(size.width * 0.35f, b1y))
                                        drawCircle(Color.White.copy(alpha = 0.35f), 2.4f, Offset(size.width * 0.68f, b2y))
                                    }
                                }

                                // Clean non-overlapping liquid splash stream inside receiving bottle
                                val activePourColor = pouringColor
                                if (isPourDst && activePourColor != null) {
                                    Canvas(modifier = Modifier.fillMaxSize()) {
                                        val cx = size.width / 2f
                                        drawLine(
                                            color = activePourColor,
                                            start = Offset(cx, 0f),
                                            end = Offset(cx, size.height * 0.72f),
                                            strokeWidth = 7f,
                                            cap = StrokeCap.Round
                                        )
                                        drawCircle(Color.White.copy(alpha = 0.85f), radius = 4f, center = Offset(cx - 8f, size.height * 0.60f))
                                        drawCircle(Color.White.copy(alpha = 0.75f), radius = 3.5f, center = Offset(cx + 8f, size.height * 0.50f))
                                    }
                                }
                            }
                        }
                    }
                }
            }
        }

        // Auto-Finish Banner when all bottles have only single uniform colors
        AnimatedVisibility(visible = canAuto) {
            GlossyButton(
                text = "AUTO-FINISH LEVEL",
                onClick = { autoFinishRemaining() },
                topColor = Color(0xFF34D399),
                bottomColor = Color(0xFF059669),
                textColor = Color(0xFF022C22),
                height = 42.dp,
                modifier = Modifier.fillMaxWidth().padding(bottom = 8.dp)
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.AutoAwesome, null, tint = Color(0xFF022C22), modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(6.dp))
                    Text("AUTO-FINISH LEVEL", color = Color(0xFF022C22), fontWeight = FontWeight.Black, fontSize = 13.sp)
                }
            }
        }

        // Action Controls — Undo, Redo & +Bottle strictly AD-gated
        Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
            Box(modifier = Modifier.weight(1f)) {
                GlossyButton(
                    text = "Undo",
                    enabled = history.isNotEmpty() && !isBusy,
                    topColor = Color(0xFF38BDF8),
                    bottomColor = Color(0xFF1D4ED8),
                    textColor = Color.White,
                    height = 46.dp,
                    onClick = {
                        onRequestAd("$title – Undo Move", "1 Undo Move") {
                            val prev = history.lastOrNull() ?: return@onRequestAd
                            redoStack = (redoStack + listOf(tubes)).takeLast(24)
                            tubes = prev
                            history = history.dropLast(1)
                            moves = (moves - 1).coerceAtLeast(0)
                            selected = null
                            hint = null
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Filled.Undo, null, tint = Color.White, modifier = Modifier.size(16.dp))
                        Text("Undo", color = Color.White, fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
                    }
                }
                Box(modifier = Modifier.align(Alignment.TopEnd).offset(y = (-4).dp)) { AdCornerBadge("AD") }
            }

            Box(modifier = Modifier.weight(1f)) {
                GlossyButton(
                    text = "Redo",
                    enabled = redoStack.isNotEmpty() && !isBusy,
                    topColor = Color(0xFF818CF8),
                    bottomColor = Color(0xFF5B21B6),
                    textColor = Color.White,
                    height = 46.dp,
                    onClick = {
                        onRequestAd("$title – Redo Move", "1 Redo Move") {
                            val next = redoStack.lastOrNull() ?: return@onRequestAd
                            history = (history + listOf(tubes)).takeLast(24)
                            tubes = next
                            redoStack = redoStack.dropLast(1)
                            moves++
                            selected = null
                            hint = null
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Filled.Redo, null, tint = Color.White, modifier = Modifier.size(16.dp))
                        Text("Redo", color = Color.White, fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
                    }
                }
                Box(modifier = Modifier.align(Alignment.TopEnd).offset(y = (-4).dp)) { AdCornerBadge("AD") }
            }

            Box(modifier = Modifier.weight(1f)) {
                GlossyButton(
                    text = "Hint",
                    enabled = !isBusy,
                    height = 46.dp,
                    onClick = {
                        val h = WaterSortLogic.findHint(tubes)
                        if (h == null) {
                            onToast("No Hint Found", "Try Undo or add +Bottle.")
                        } else {
                            if ((state.inventory[PowerUpType.HINT] ?: 0) > 0) onConsumeBooster(PowerUpType.HINT)
                            hint = h
                            selected = h.from
                            onToast("Hint Ready", h.reason)
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Filled.Lightbulb, null, tint = Color(0xFF022C22), modifier = Modifier.size(16.dp))
                        Text("Hint", color = Color(0xFF022C22), fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
                    }
                }
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .align(Alignment.TopEnd)
                        .offset(y = (-4).dp)
                        .size(18.dp)
                        .clip(CircleShape)
                        .background(ZyntraColors.Rose)
                        .border(1.dp, Color.White, CircleShape)
                ) {
                    Text("${state.inventory[PowerUpType.HINT] ?: 0}", color = Color.White, fontSize = 9.sp, fontWeight = FontWeight.Black)
                }
            }

            GlossyButton(
                text = "Reset",
                topColor = Color(0xFFA78BFA),
                bottomColor = Color(0xFF5B21B6),
                textColor = Color.White,
                height = 46.dp,
                onClick = { resetLevel(levelNum) },
                modifier = Modifier.weight(1f)
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Icon(Icons.Filled.Refresh, null, tint = Color.White, modifier = Modifier.size(16.dp))
                    Text("Restart", color = Color.White, fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
                }
            }

            Box(modifier = Modifier.weight(1f)) {
                GlossyButton(
                    text = "+Bottle",
                    enabled = extraBottles < 2 && !isBusy,
                    topColor = Color(0xFFFDE047),
                    bottomColor = Color(0xFFD97706),
                    textColor = Color(0xFF1F1302),
                    height = 46.dp,
                    onClick = {
                        onRequestAd("$title – Extra Bottle", "+1 Empty Bottle") {
                            tubes = tubes + listOf(emptyList())
                            extraBottles++
                        }
                    },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Column(horizontalAlignment = Alignment.CenterHorizontally) {
                        Icon(Icons.Filled.Add, null, tint = Color(0xFF1F1302), modifier = Modifier.size(16.dp))
                        Text("+Bottle", color = Color(0xFF1F1302), fontSize = 9.sp, fontWeight = FontWeight.ExtraBold)
                    }
                }
                Box(modifier = Modifier.align(Alignment.TopEnd).offset(y = (-4).dp)) { AdCornerBadge("AD", ZyntraColors.Rose, Color.White) }
            }
        }

        Spacer(Modifier.height(6.dp))
        RealAdMobBanner()
    }
    }
}
