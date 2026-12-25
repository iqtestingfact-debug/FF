package com.zyntrapuzzles.company.ui.theme

import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

object ZyntraColors {
    val DeepBg = Color(0xFF080512)
    val Surface = Color(0xFF1A1238)
    val SurfaceSoft = Color(0xFF23194B)
    val Border = Color(0x44A78BFA)
    val Gold = Color(0xFFFBBF24)
    val GoldDark = Color(0xFFB45309)
    val Emerald = Color(0xFF10B981)
    val EmeraldLight = Color(0xFF4ADE80)
    val EmeraldDark = Color(0xFF047857)
    val Cyan = Color(0xFF22D3EE)
    val Purple = Color(0xFFA855F7)
    val PurpleDark = Color(0xFF5B21B6)
    val Rose = Color(0xFFF43F5E)
    val TextPrimary = Color(0xFFF8FAFC)
    val TextMuted = Color(0xFFCBD5E1)
}

private val ZyntraDarkScheme = darkColorScheme(
    primary = ZyntraColors.Purple,
    secondary = ZyntraColors.Cyan,
    tertiary = ZyntraColors.Gold,
    background = ZyntraColors.DeepBg,
    surface = ZyntraColors.Surface,
    onPrimary = Color.White,
    onSecondary = Color(0xFF04222B),
    onBackground = ZyntraColors.TextPrimary,
    onSurface = ZyntraColors.TextPrimary
)

@Composable
fun ZyntraTheme(content: @Composable () -> Unit) {
    MaterialTheme(
        colorScheme = ZyntraDarkScheme,
        content = content
    )
}
