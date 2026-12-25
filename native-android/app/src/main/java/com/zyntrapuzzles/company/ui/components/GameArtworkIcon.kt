package com.zyntrapuzzles.company.ui.components

import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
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
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.model.GameId

@Composable
fun GameArtworkIcon(
    gameId: GameId,
    accentColor: Color,
    modifier: Modifier = Modifier
) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .clip(RoundedCornerShape(18.dp))
            .background(
                Brush.radialGradient(
                    listOf(accentColor.copy(alpha = 0.35f), Color(0xFF120C2B))
                )
            )
            .border(1.5.dp, accentColor.copy(alpha = 0.7f), RoundedCornerShape(18.dp))
            .padding(6.dp)
    ) {
        when (gameId) {
            GameId.WATER_SORT, GameId.COLOR_SORT -> {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val w = size.width
                    val h = size.height
                    val bw = w * 0.25f
                    val bh = h * 0.72f
                    val positions = listOf(w * 0.12f, w * 0.38f, w * 0.64f)
                    val palettes = listOf(
                        listOf(Color(0xFFEC4899), Color(0xFF06B6D4), Color(0xFFFACC15)),
                        listOf(Color(0xFF22C55E), Color(0xFFEC4899), Color(0xFF06B6D4)),
                        listOf(Color(0xFF8B5CF6), Color(0xFFFACC15))
                    )
                    positions.forEachIndexed { idx, x ->
                        val top = if (idx == 1) h * 0.10f else h * 0.18f
                        val cols = palettes[idx]
                        cols.forEachIndexed { ci, col ->
                            val segH = (bh * 0.26f)
                            val y = top + bh - (ci + 1) * segH - 3f
                            drawRoundRect(
                                color = col,
                                topLeft = Offset(x + 3f, y),
                                size = Size(bw - 6f, segH - 2f),
                                cornerRadius = CornerRadius(4f, 4f)
                            )
                        }
                        drawRoundRect(
                            color = Color(0xCCBAE6FD),
                            topLeft = Offset(x, top),
                            size = Size(bw, bh),
                            cornerRadius = CornerRadius(10f, 10f),
                            style = Stroke(width = 2.6f)
                        )
                    }
                }
            }

            GameId.BLOCK -> {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val cell = size.minDimension / 4.2f
                    val ox = (size.width - cell * 3.4f) / 2f
                    val oy = (size.height - cell * 3.4f) / 2f
                    val blocks = listOf(
                        Triple(0, 0, Color(0xFFA855F7)),
                        Triple(1, 0, Color(0xFFA855F7)),
                        Triple(1, 1, Color(0xFF38BDF8)),
                        Triple(1, 2, Color(0xFF38BDF8)),
                        Triple(2, 1, Color(0xFFFBBF24)),
                        Triple(2, 2, Color(0xFF10B981)),
                        Triple(0, 2, Color(0xFFF43F5E))
                    )
                    blocks.forEach { (r, c, col) ->
                        val x = ox + c * (cell * 1.12f)
                        val y = oy + r * (cell * 1.12f)
                        drawRoundRect(col, Offset(x, y), Size(cell, cell), CornerRadius(5f, 5f))
                        drawRoundRect(Color.White.copy(alpha = 0.45f), Offset(x + 2f, y + 2f), Size(cell - 4f, cell * 0.25f), CornerRadius(3f, 3f))
                    }
                }
            }

            GameId.ARROW_PUZZLE -> {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val w = size.width
                    val h = size.height
                    val drawMiniArrow = { cx: Float, cy: Float, dx: Float, dy: Float, col: Color ->
                        val r = size.minDimension * 0.20f
                        val start = Offset(cx - dx * r, cy - dy * r)
                        val tip = Offset(cx + dx * r, cy + dy * r)
                        val px = -dy
                        val py = dx
                        drawLine(col, start, tip, 5.5f, cap = StrokeCap.Round)
                        val p = Path().apply {
                            moveTo(cx + dx * r * 0.25f + px * r * 0.58f, cy + dy * r * 0.25f + py * r * 0.58f)
                            lineTo(tip.x, tip.y)
                            lineTo(cx + dx * r * 0.25f - px * r * 0.58f, cy + dy * r * 0.25f - py * r * 0.58f)
                        }
                        drawPath(p, col, style = Stroke(5.5f, cap = StrokeCap.Round))
                    }
                    drawMiniArrow(w * 0.30f, h * 0.30f, 1f, 0f, Color(0xFF22D3EE))
                    drawMiniArrow(w * 0.72f, h * 0.30f, 0f, -1f, Color(0xFFFBBF24))
                    drawMiniArrow(w * 0.30f, h * 0.72f, 0f, 1f, Color(0xFF34D399))
                    drawMiniArrow(w * 0.72f, h * 0.72f, -1f, 0f, Color(0xFFA855F7))
                }
            }

            GameId.SUDOKU -> {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val s = size.minDimension * 0.84f
                    val ox = (size.width - s) / 2f
                    val oy = (size.height - s) / 2f
                    drawRoundRect(Color(0xFF0E294B), Offset(ox, oy), Size(s, s), CornerRadius(8f, 8f))
                    for (i in 1..2) {
                        val p = s * i / 3f
                        drawLine(Color(0xFF38BDF8), Offset(ox + p, oy), Offset(ox + p, oy + s), 2.5f)
                        drawLine(Color(0xFF38BDF8), Offset(ox, oy + p), Offset(ox + s, oy + p), 2.5f)
                    }
                    drawRoundRect(Color(0xFFFBBF24), Offset(ox + 3f, oy + 3f), Size(s / 3f - 5f, s / 3f - 5f), CornerRadius(4f, 4f))
                }
                Text("9", color = Color(0xFF081224), fontWeight = FontWeight.Black, fontSize = 14.sp)
            }

            GameId.GAME_2048 -> {
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .fillMaxSize(0.82f)
                        .clip(RoundedCornerShape(12.dp))
                        .background(Brush.verticalGradient(listOf(Color(0xFFFDE047), Color(0xFFD97706))))
                ) {
                    Text("2048", color = Color(0xFF1F1302), fontWeight = FontWeight.Black, fontSize = 14.sp)
                }
            }

            GameId.MATCH_3, GameId.TILE_MATCH, GameId.HEXA_PUZZLE -> {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val cx = size.width / 2f
                    val cy = size.height / 2f
                    val r = size.minDimension * 0.22f
                    drawCircle(Color(0xFFF43F5E), r, Offset(cx - r * 0.9f, cy - r * 0.6f))
                    drawCircle(Color(0xFF38BDF8), r, Offset(cx + r * 0.9f, cy - r * 0.6f))
                    drawCircle(Color(0xFFFACC15), r, Offset(cx, cy + r * 0.85f))
                }
            }

            GameId.ROPE, GameId.CONNECT_DOTS, GameId.PIPE_CONNECT -> {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val w = size.width
                    val h = size.height
                    drawLine(Color(0xFF22D3EE), Offset(w * 0.2f, h * 0.25f), Offset(w * 0.8f, h * 0.75f), 5f, cap = StrokeCap.Round)
                    drawLine(Color(0xFFC084FC), Offset(w * 0.8f, h * 0.25f), Offset(w * 0.2f, h * 0.75f), 5f, cap = StrokeCap.Round)
                    drawCircle(Color(0xFFFBBF24), 7f, Offset(w * 0.2f, h * 0.25f))
                    drawCircle(Color(0xFFFBBF24), 7f, Offset(w * 0.8f, h * 0.25f))
                    drawCircle(Color(0xFF10B981), 7f, Offset(w * 0.2f, h * 0.75f))
                    drawCircle(Color(0xFF10B981), 7f, Offset(w * 0.8f, h * 0.75f))
                }
            }

            GameId.MAZE -> {
                Canvas(modifier = Modifier.fillMaxSize()) {
                    val s = size.minDimension * 0.78f
                    val ox = (size.width - s) / 2f
                    val oy = (size.height - s) / 2f
                    drawRoundRect(Color(0xFF064E3B), Offset(ox, oy), Size(s, s), CornerRadius(8f, 8f), style = Stroke(4f))
                    val path = Path().apply {
                        moveTo(ox + s * 0.2f, oy + s * 0.8f)
                        lineTo(ox + s * 0.2f, oy + s * 0.35f)
                        lineTo(ox + s * 0.65f, oy + s * 0.35f)
                        lineTo(ox + s * 0.65f, oy + s * 0.75f)
                    }
                    drawPath(path, Color(0xFF34D399), style = Stroke(4f, cap = StrokeCap.Round))
                    drawCircle(Color(0xFFFACC15), 6f, Offset(ox + s * 0.78f, oy + s * 0.24f))
                }
            }

            else -> {
                val badge = when (gameId) {
                    GameId.NUMBER_PUZZLE -> "15"
                    GameId.NUMBER_CONNECT -> "1→3"
                    GameId.MAHJONG -> "龍"
                    GameId.WORD_SEARCH -> "AZ"
                    GameId.MEMORY -> "★"
                    GameId.UNBLOCK -> "EXIT"
                    GameId.JIGSAW -> "❖"
                    GameId.PATTERN_MASTER -> "◈"
                    else -> "★"
                }
                Text(badge, color = accentColor, fontWeight = FontWeight.Black, fontSize = 16.sp)
            }
        }
    }
}
