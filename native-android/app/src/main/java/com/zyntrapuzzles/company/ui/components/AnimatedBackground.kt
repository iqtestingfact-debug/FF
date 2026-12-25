package com.zyntrapuzzles.company.ui.components

import androidx.compose.animation.core.LinearEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.BoxScope
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Modifier
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import com.zyntrapuzzles.company.ui.theme.ZyntraColors
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.sin
import kotlin.random.Random

private data class CosmicParticle(
    val xFrac: Float,
    val yOffset: Float,
    val speed: Float,
    val radius: Float,
    val alpha: Float,
    val gold: Boolean
)

@Composable
fun AnimatedZyntraBackground(
    modifier: Modifier = Modifier,
    topColor: Color = Color(0xFF1F1246),
    bottomColor: Color = Color(0xFF070411),
    accentColor: Color = ZyntraColors.Cyan,
    secondaryColor: Color = ZyntraColors.Purple,
    overlayOnly: Boolean = false,
    content: @Composable BoxScope.() -> Unit
) {
    val transition = rememberInfiniteTransition(label = "bgAnim")
    val phase by transition.animateFloat(
        initialValue = 0f,
        targetValue = (2.0 * PI).toFloat(),
        animationSpec = infiniteRepeatable(tween(14000, easing = LinearEasing), RepeatMode.Restart),
        label = "orbPhase"
    )
    val drift by transition.animateFloat(
        initialValue = 0f,
        targetValue = 1f,
        animationSpec = infiniteRepeatable(tween(9000, easing = LinearEasing), RepeatMode.Restart),
        label = "particleDrift"
    )

    val particles = remember {
        val rng = Random(2026)
        List(20) {
            CosmicParticle(
                xFrac = rng.nextFloat(),
                yOffset = rng.nextFloat(),
                speed = 0.6f + rng.nextFloat() * 0.9f,
                radius = 2.2f + rng.nextFloat() * 4.5f,
                alpha = 0.14f + rng.nextFloat() * 0.28f,
                gold = it % 2 == 0
            )
        }
    }

    Box(
        modifier = modifier
            .fillMaxSize()
            .then(
                if (overlayOnly) Modifier
                else Modifier.background(Brush.verticalGradient(listOf(topColor, bottomColor)))
            )
    ) {
        Canvas(modifier = Modifier.fillMaxSize()) {
            val w = size.width
            val h = size.height

            // Drifting Luminous Aurora Orbs
            val orb1Center = Offset(
                x = w * (0.22f + 0.14f * cos(phase)),
                y = h * (0.22f + 0.08f * sin(phase))
            )
            val orb2Center = Offset(
                x = w * (0.78f + 0.14f * sin(phase * 0.8f)),
                y = h * (0.68f + 0.10f * cos(phase * 0.8f))
            )
            val orb3Center = Offset(
                x = w * (0.50f + 0.18f * sin(phase + 1.4f)),
                y = h * (0.44f + 0.12f * cos(phase + 1.4f))
            )

            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(secondaryColor.copy(alpha = if (overlayOnly) 0.16f else 0.28f), Color.Transparent),
                    center = orb1Center,
                    radius = w * 0.56f
                ),
                radius = w * 0.56f,
                center = orb1Center
            )
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(accentColor.copy(alpha = if (overlayOnly) 0.14f else 0.24f), Color.Transparent),
                    center = orb2Center,
                    radius = w * 0.54f
                ),
                radius = w * 0.54f,
                center = orb2Center
            )
            drawCircle(
                brush = Brush.radialGradient(
                    colors = listOf(ZyntraColors.Gold.copy(alpha = if (overlayOnly) 0.09f else 0.13f), Color.Transparent),
                    center = orb3Center,
                    radius = w * 0.42f
                ),
                radius = w * 0.42f,
                center = orb3Center
            )

            // Twinkling Rising Star Particles
            particles.forEachIndexed { idx, p ->
                val yFrac = 1f - ((p.yOffset + drift * p.speed) % 1f)
                val twinkle = 0.55f + 0.45f * sin(phase * 2f + idx)
                val cx = w * p.xFrac + sin(phase + idx) * 14f
                val cy = h * yFrac
                val col = if (p.gold) ZyntraColors.Gold else accentColor
                drawCircle(
                    color = col.copy(alpha = (p.alpha * twinkle).coerceIn(0.05f, 0.55f)),
                    radius = p.radius,
                    center = Offset(cx, cy)
                )
            }
        }
        content()
    }
}
