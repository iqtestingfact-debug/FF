package com.zyntrapuzzles.company.ui.screens

import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.RepeatMode
import androidx.compose.animation.core.animateFloat
import androidx.compose.animation.core.infiniteRepeatable
import androidx.compose.animation.core.rememberInfiniteTransition
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.offset
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableFloatStateOf
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.R
import com.zyntrapuzzles.company.ui.components.AnimatedZyntraBackground
import com.zyntrapuzzles.company.ui.components.ZyntraLogoImage
import com.zyntrapuzzles.company.ui.theme.ZyntraColors
import kotlinx.coroutines.delay

private val TIPS = listOf(
    "Tip: Match more blocks together for mega combo multipliers!",
    "Tip: Every 10th level is a Special Challenge — every 50th is a Boss Puzzle!",
    "Tip: Spin the Daily Wheel for free coins, gems, and boosters!",
    "Tip: Upload your own custom game logo inside Profile!",
    "Tip: Watch an optional Rewarded Ad anytime to earn +30 Coins!"
)

@Composable
fun LoadingScreen(
    customLogoPath: String,
    onComplete: () -> Unit
) {
    var progress by remember { mutableFloatStateOf(0.12f) }
    var tipIndex by remember { mutableIntStateOf(0) }

    val floatAnim by rememberInfiniteTransition(label = "float").animateFloat(
        initialValue = -8f,
        targetValue = 8f,
        animationSpec = infiniteRepeatable(tween(1700, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "floatY"
    )

    val pulseGlow by rememberInfiniteTransition(label = "glow").animateFloat(
        initialValue = 0.85f,
        targetValue = 1.15f,
        animationSpec = infiniteRepeatable(tween(1400, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "glowScale"
    )

    LaunchedEffect(Unit) {
        val steps = listOf(0.35f to 260L, 0.65f to 320L, 0.88f to 320L, 1.0f to 280L)
        steps.forEach { (p, d) ->
            progress = p
            tipIndex = (tipIndex + 1) % TIPS.size
            delay(d)
        }
        onComplete()
    }

    Box(modifier = Modifier.fillMaxSize()) {
        Image(
            painter = painterResource(id = R.drawable.zyntra_loading_hero),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        listOf(Color(0x55080512), Color(0x990B0722), Color(0xF3080512))
                    )
                )
        )
        AnimatedZyntraBackground(overlayOnly = true) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                verticalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier
                    .fillMaxSize()
                    .padding(horizontal = 24.dp, vertical = 42.dp)
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Spacer(Modifier.height(8.dp))
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0x3338BDF8))
                            .border(1.dp, ZyntraColors.Cyan.copy(alpha = 0.6f), RoundedCornerShape(16.dp))
                            .padding(horizontal = 14.dp, vertical = 4.dp)
                    ) {
                        Text(
                            "✦ DEV ZYNTRA STUDIOS ✦",
                            color = ZyntraColors.Cyan,
                            fontWeight = FontWeight.Black,
                            fontSize = 10.sp,
                            letterSpacing = 3.sp
                        )
                    }
                }

                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Box(contentAlignment = Alignment.Center) {
                        Box(
                            modifier = Modifier
                                .size(170.dp)
                                .scale(pulseGlow)
                                .clip(CircleShape)
                                .background(Brush.radialGradient(listOf(ZyntraColors.Gold.copy(alpha = 0.35f), Color.Transparent)))
                        )
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            horizontalArrangement = Arrangement.Center,
                            modifier = Modifier.offset(y = floatAnim.dp)
                        ) {
                            ZyntraLogoImage(
                                customLogoPath = customLogoPath,
                                fallbackRes = R.drawable.zyntra_crown_icon,
                                modifier = Modifier
                                    .size(92.dp)
                                    .clip(RoundedCornerShape(24.dp))
                                    .border(2.5.dp, ZyntraColors.Gold, RoundedCornerShape(24.dp))
                            )
                            Spacer(Modifier.width(12.dp))
                            Image(
                                painter = painterResource(id = R.drawable.zyntra_app_icon),
                                contentDescription = "Zyntra Puzzles Game Logo",
                                contentScale = ContentScale.Crop,
                                modifier = Modifier
                                    .size(92.dp)
                                    .clip(RoundedCornerShape(24.dp))
                                    .border(2.5.dp, ZyntraColors.Cyan.copy(alpha = 0.9f), RoundedCornerShape(24.dp))
                            )
                        }
                    }
                    Spacer(Modifier.height(18.dp))
                    Text(
                        "ZYNTRA",
                        color = ZyntraColors.Gold,
                        fontWeight = FontWeight.Black,
                        fontSize = 46.sp,
                        letterSpacing = 3.5.sp
                    )
                    Text(
                        "PUZZLES COLLECTION",
                        color = ZyntraColors.Cyan,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 16.sp,
                        letterSpacing = 4.sp
                    )
                    Spacer(Modifier.height(12.dp))
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(22.dp))
                            .background(Brush.horizontalGradient(listOf(Color(0xFFE11D48), Color(0xFF7C3AED), Color(0xFF0284C7))))
                            .border(1.5.dp, ZyntraColors.Gold, RoundedCornerShape(22.dp))
                            .padding(horizontal = 18.dp, vertical = 6.dp)
                    ) {
                        Text(
                            "✨ 21 PLAYABLE PUZZLES • ARROW & BLOCK & MORE ✨",
                            color = Color(0xFFFEF3C7),
                            fontWeight = FontWeight.Black,
                            fontSize = 10.sp,
                            letterSpacing = 1.2.sp
                        )
                    }
                }

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Box(
                        modifier = Modifier
                            .fillMaxWidth(0.88f)
                            .height(24.dp)
                            .clip(RoundedCornerShape(12.dp))
                            .background(Color(0xEE0D102A))
                            .border(1.5.dp, ZyntraColors.Cyan.copy(alpha = 0.7f), RoundedCornerShape(12.dp))
                            .padding(2.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .fillMaxWidth(progress.coerceIn(0.08f, 1f))
                                .height(20.dp)
                                .clip(RoundedCornerShape(10.dp))
                                .background(Brush.horizontalGradient(listOf(ZyntraColors.Emerald, Color(0xFF38BDF8), ZyntraColors.Gold)))
                        )
                        Text(
                            "LOADING WORLD ${(progress * 100).toInt()}%",
                            color = Color.White,
                            fontWeight = FontWeight.Black,
                            fontSize = 11.sp,
                            modifier = Modifier.align(Alignment.Center)
                        )
                    }
                    Spacer(Modifier.height(12.dp))
                    Text(
                        TIPS[tipIndex],
                        color = Color(0xFFFDE68A),
                        fontSize = 11.sp,
                        fontWeight = FontWeight.Medium,
                        textAlign = TextAlign.Center
                    )
                    Spacer(Modifier.height(14.dp))
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(20.dp))
                            .background(Color(0x44FFFFFF))
                            .border(1.dp, Color.White.copy(alpha = 0.6f), RoundedCornerShape(20.dp))
                            .clickable(onClick = onComplete)
                            .padding(horizontal = 24.dp, vertical = 8.dp)
                    ) {
                        Text(
                            "TAP TO ENTER GAME • V1.0.2",
                            color = Color.White,
                            fontWeight = FontWeight.Black,
                            fontSize = 12.sp,
                            letterSpacing = 1.5.sp
                        )
                    }
                }
            }
        }
    }
}
