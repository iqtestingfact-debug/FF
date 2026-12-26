package com.zyntrapuzzles.company.ui.screens

import androidx.compose.animation.core.Animatable
import androidx.compose.animation.core.FastOutSlowInEasing
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Canvas
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.horizontalScroll
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.PaddingValues
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AutoAwesome
import androidx.compose.material.icons.filled.Bolt
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.FastForward
import androidx.compose.material.icons.filled.Lightbulb
import androidx.compose.material.icons.filled.LocalFireDepartment
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Shuffle
import androidx.compose.material.icons.filled.Undo
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.rememberCoroutineScope
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.rotate
import androidx.compose.ui.geometry.Offset
import androidx.compose.ui.geometry.Size
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.Path
import androidx.compose.ui.graphics.drawscope.Stroke
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.logic.EconomyLogic
import com.zyntrapuzzles.company.model.AchievementItem
import com.zyntrapuzzles.company.model.DailyQuest
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.PersistedState
import com.zyntrapuzzles.company.model.PowerUpType
import com.zyntrapuzzles.company.model.ThemeItem
import com.zyntrapuzzles.company.ui.components.AdBannerCard
import com.zyntrapuzzles.company.ui.components.AnimatedZyntraBackground
import com.zyntrapuzzles.company.ui.components.GlossyButton
import com.zyntrapuzzles.company.ui.components.RealAdMobBanner
import com.zyntrapuzzles.company.ui.components.SubScreenHeader
import com.zyntrapuzzles.company.ui.theme.ZyntraColors
import kotlinx.coroutines.launch
import kotlin.math.roundToInt
import kotlin.random.Random

@Composable
fun CoinCenterScreen(
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onWatchAdForCoins: () -> Unit,
    onBuyPowerUp: (PowerUpType) -> Unit,
    onBuyPowerUpBundle: (PowerUpType, Int, Int) -> Unit,
    onBuyFlashDeal: () -> Unit,
    onExchangeGemsForCoins: (Int, Int) -> Unit
) {
    var activeTab by remember { mutableStateOf("Boosters") }
    val todayKey = EconomyLogic.getTodayKey()
    val flashReady = state.lastFlashDealDateKey != todayKey

    AnimatedZyntraBackground(
        topColor = Color(0xFF281A06),
        bottomColor = Color(0xFF080512),
        accentColor = ZyntraColors.Gold,
        secondaryColor = Color(0xFFD97706)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            SubScreenHeader("Zyntra Vault Shop", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)

            Column(modifier = Modifier.padding(horizontal = 12.dp)) {
                AdBannerCard("Free Coins Bonus", onWatchAd = onWatchAdForCoins)
            }
            Spacer(Modifier.height(8.dp))

            // Shop Tabs
            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp)
            ) {
                listOf("Boosters", "Daily Deal", "Gem Exchange").forEach { tab ->
                    val sel = activeTab == tab
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (sel) ZyntraColors.Gold else Color(0xFF1E163A))
                            .border(1.dp, if (sel) Color.White else ZyntraColors.Border, RoundedCornerShape(14.dp))
                            .clickable { activeTab = tab }
                            .padding(vertical = 8.dp)
                    ) {
                        Text(
                            tab,
                            color = if (sel) Color(0xFF1F1302) else Color.White,
                            fontWeight = FontWeight.ExtraBold,
                            fontSize = 11.sp
                        )
                    }
                }
            }

            Spacer(Modifier.height(8.dp))

            when (activeTab) {
                "Boosters" -> {
                    LazyColumn(
                        contentPadding = PaddingValues(12.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        items(PowerUpType.entries) { p ->
                            val owned = state.inventory[p] ?: 0
                            val bundleCost = (p.coinCost * 3 * 0.85).roundToInt()
                            val icon = when (p) {
                                PowerUpType.HINT -> Icons.Filled.Lightbulb
                                PowerUpType.UNDO -> Icons.Filled.Undo
                                PowerUpType.EXTRA_MOVES -> Icons.Filled.FastForward
                                PowerUpType.BOMB_CLEAR -> Icons.Filled.LocalFireDepartment
                                PowerUpType.SHUFFLE -> Icons.Filled.Shuffle
                            }
                            val accent = when (p) {
                                PowerUpType.HINT -> Color(0xFF34D399)
                                PowerUpType.UNDO -> Color(0xFF38BDF8)
                                PowerUpType.EXTRA_MOVES -> Color(0xFFA855F7)
                                PowerUpType.BOMB_CLEAR -> Color(0xFFF97316)
                                PowerUpType.SHUFFLE -> Color(0xFFFACC15)
                            }
                            Column(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(18.dp))
                                    .background(Color(0xDD1E163A))
                                    .border(1.2.dp, accent.copy(alpha = 0.55f), RoundedCornerShape(18.dp))
                                    .padding(12.dp)
                            ) {
                                Row(verticalAlignment = Alignment.CenterVertically) {
                                    Box(
                                        contentAlignment = Alignment.Center,
                                        modifier = Modifier
                                            .size(44.dp)
                                            .clip(RoundedCornerShape(12.dp))
                                            .background(Brush.verticalGradient(listOf(accent, accent.copy(alpha = 0.55f))))
                                    ) {
                                        Icon(icon, null, tint = Color(0xFF0F172A), modifier = Modifier.size(24.dp))
                                    }
                                    Spacer(Modifier.width(10.dp))
                                    Column(modifier = Modifier.weight(1f)) {
                                        Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                            Text(p.label, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                            Box(
                                                modifier = Modifier
                                                    .clip(RoundedCornerShape(6.dp))
                                                    .background(Color(0x3322D3EE))
                                                    .padding(horizontal = 6.dp, vertical = 1.dp)
                                            ) {
                                                Text("Owned: $owned", color = ZyntraColors.Cyan, fontSize = 9.sp, fontWeight = FontWeight.Bold)
                                            }
                                        }
                                        Text(p.description, color = ZyntraColors.TextMuted, fontSize = 10.sp)
                                    }
                                }
                                Spacer(Modifier.height(10.dp))
                                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                                    GlossyButton(
                                        text = "×1 (${p.coinCost}c)",
                                        onClick = { onBuyPowerUp(p) },
                                        topColor = Color(0xFFFDE047),
                                        bottomColor = Color(0xFFD97706),
                                        textColor = Color(0xFF1F1302),
                                        height = 36.dp,
                                        modifier = Modifier.weight(1f)
                                    )
                                    GlossyButton(
                                        text = "×3 Pack (${bundleCost}c · -15%)",
                                        onClick = { onBuyPowerUpBundle(p, 3, bundleCost) },
                                        topColor = Color(0xFF4ADE80),
                                        bottomColor = Color(0xFF047857),
                                        textColor = Color(0xFF022C22),
                                        height = 36.dp,
                                        modifier = Modifier.weight(1.3f)
                                    )
                                }
                            }
                        }
                    }
                }

                "Daily Deal" -> {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(12.dp),
                        modifier = Modifier.weight(1f).padding(12.dp)
                    ) {
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(22.dp))
                                .background(Brush.verticalGradient(listOf(Color(0xFF4C1D95), Color(0xFF1E1B4B))))
                                .border(2.dp, ZyntraColors.Gold, RoundedCornerShape(22.dp))
                                .padding(16.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                                Icon(Icons.Filled.Bolt, null, tint = ZyntraColors.Gold, modifier = Modifier.size(24.dp))
                                Text("TODAY'S FLASH BUNDLE", color = ZyntraColors.Gold, fontWeight = FontWeight.Black, fontSize = 15.sp)
                            }
                            Spacer(Modifier.height(8.dp))
                            Text("Get +1 Smart Hint, +1 Undo Move & +1 Line Clearer together (Worth 450 Coins)!", color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            Spacer(Modifier.height(12.dp))
                            GlossyButton(
                                text = if (flashReady) "BUY FLASH PACK · 180 COINS (-60%)" else "CLAIMED TODAY — BACK TOMORROW",
                                enabled = flashReady,
                                onClick = onBuyFlashDeal,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }

                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(18.dp))
                                .background(Color(0xDD1E163A))
                                .border(1.dp, ZyntraColors.Cyan.copy(alpha = 0.5f), RoundedCornerShape(18.dp))
                                .padding(14.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                                Icon(Icons.Filled.AutoAwesome, null, tint = ZyntraColors.Cyan, modifier = Modifier.size(18.dp))
                                Text("Quick Tip", color = ZyntraColors.Cyan, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                            }
                            Spacer(Modifier.height(4.dp))
                            Text("Complete Daily Quests & Spin Wheel every day to stock up on free Coins, Gems & Boosters!", color = ZyntraColors.TextMuted, fontSize = 11.sp)
                        }
                    }
                }

                else -> {
                    val packs = listOf(
                        Triple(2, 60, "Starter Pouch"),
                        Triple(5, 165, "Vault Chest (+10% Bonus)"),
                        Triple(12, 420, "Royal Treasury (+16% Bonus)")
                    )
                    LazyColumn(
                        contentPadding = PaddingValues(12.dp),
                        verticalArrangement = Arrangement.spacedBy(10.dp),
                        modifier = Modifier.weight(1f)
                    ) {
                        items(packs) { (gems, coinsGain, label) ->
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .clip(RoundedCornerShape(18.dp))
                                    .background(Color(0xDD1E163A))
                                    .border(1.2.dp, ZyntraColors.Cyan.copy(alpha = 0.55f), RoundedCornerShape(18.dp))
                                    .padding(14.dp)
                            ) {
                                Icon(Icons.Filled.MonetizationOn, null, tint = ZyntraColors.Gold, modifier = Modifier.size(36.dp))
                                Spacer(Modifier.width(12.dp))
                                Column(modifier = Modifier.weight(1f)) {
                                    Text("+$coinsGain Coins", color = ZyntraColors.Gold, fontWeight = FontWeight.Black, fontSize = 16.sp)
                                    Text(label, color = ZyntraColors.TextMuted, fontSize = 11.sp)
                                }
                                GlossyButton(
                                    text = "$gems Gems",
                                    onClick = { onExchangeGemsForCoins(gems, coinsGain) },
                                    topColor = Color(0xFF67E8F9),
                                    bottomColor = Color(0xFF0E7490),
                                    textColor = Color(0xFF04222B),
                                    height = 38.dp
                                )
                            }
                        }
                    }
                }
            }

            Box(modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)) {
                RealAdMobBanner()
            }
        }
    }
}

@Composable
fun DiamondCenterScreen(
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onWatchAdForGems: () -> Unit,
    onExchangeCoinsForGems: (Int, Int) -> Unit,
    onBuyGemVipBundle: () -> Unit,
    youtubeVisitStarted: Boolean = false,
    onOpenYouTube: () -> Unit = {},
    onClaimYouTubeBonus: () -> Unit = {}
) {
    AnimatedZyntraBackground(
        topColor = Color(0xFF0B2742),
        bottomColor = Color(0xFF080512),
        accentColor = ZyntraColors.Cyan,
        secondaryColor = Color(0xFF2563EB)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            SubScreenHeader("Diamond Center", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)

            LazyColumn(
                contentPadding = PaddingValues(14.dp),
                verticalArrangement = Arrangement.spacedBy(12.dp),
                modifier = Modifier.weight(1f)
            ) {
                item {
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(22.dp))
                            .background(Brush.verticalGradient(listOf(Color(0xFF0E3A5E), Color(0xFF091B2E))))
                            .border(1.5.dp, ZyntraColors.Cyan, RoundedCornerShape(22.dp))
                            .padding(18.dp)
                    ) {
                        Icon(Icons.Filled.Diamond, null, tint = ZyntraColors.Cyan, modifier = Modifier.size(52.dp))
                        Spacer(Modifier.height(6.dp))
                        Text("${state.diamonds} Gems", color = Color.White, fontWeight = FontWeight.Black, fontSize = 26.sp)
                        Text("Earn gems from Daily Quests, Spin Wheel, Achievements & Ads.", color = ZyntraColors.TextMuted, fontSize = 11.sp, textAlign = TextAlign.Center)
                        Spacer(Modifier.height(12.dp))
                        GlossyButton(
                            text = "Watch Ad  +2 Gems",
                            onClick = onWatchAdForGems,
                            topColor = Color(0xFF67E8F9),
                            bottomColor = Color(0xFF0E7490),
                            textColor = Color(0xFF04222B),
                            modifier = Modifier.fillMaxWidth()
                        )
                    }
                }

                // YouTube Channel Subscribe -> +100 Diamonds Card
                item {
                    Column(
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(20.dp))
                            .background(Brush.horizontalGradient(listOf(Color(0xFF7F1D1D), Color(0xFF450A0A), Color(0xFF1E1B4B))))
                            .border(2.dp, Color(0xFFFB7185), RoundedCornerShape(20.dp))
                            .padding(14.dp)
                    ) {
                        Row(verticalAlignment = Alignment.CenterVertically) {
                            Box(
                                contentAlignment = Alignment.Center,
                                modifier = Modifier
                                    .size(44.dp)
                                    .clip(RoundedCornerShape(12.dp))
                                    .background(Color(0xFFEF4444))
                                    .border(1.5.dp, Color.White, RoundedCornerShape(12.dp))
                            ) {
                                Icon(Icons.Filled.PlayArrow, null, tint = Color.White, modifier = Modifier.size(28.dp))
                            }
                            Spacer(Modifier.width(10.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Text(
                                    "YOUTUBE BONUS • +100 GEMS",
                                    color = ZyntraColors.Gold,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 10.sp,
                                    letterSpacing = 1.sp
                                )
                                Text(
                                    "Subscribe @Zyntra_Gaming94",
                                    color = Color.White,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 15.sp
                                )
                                Text(
                                    if (state.youtubeBonusClaimed)
                                        "Bonus claimed! Visit our channel anytime for game tips."
                                    else
                                        "Subscribe to our YouTube channel and return to claim +100 Diamonds!",
                                    color = Color(0xFFFECDD3),
                                    fontSize = 11.sp
                                )
                            }
                        }
                        Spacer(Modifier.height(10.dp))
                        if (state.youtubeBonusClaimed) {
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.spacedBy(8.dp),
                                modifier = Modifier.fillMaxWidth()
                            ) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    modifier = Modifier
                                        .weight(1f)
                                        .clip(RoundedCornerShape(12.dp))
                                        .background(Color(0x3310B981))
                                        .border(1.dp, Color(0xFF34D399), RoundedCornerShape(12.dp))
                                        .padding(horizontal = 10.dp, vertical = 8.dp)
                                ) {
                                    Icon(Icons.Filled.CheckCircle, null, tint = Color(0xFF34D399), modifier = Modifier.size(16.dp))
                                    Spacer(Modifier.width(6.dp))
                                    Text("CLAIMED (+100 💎)", color = Color(0xFF6EE7B7), fontWeight = FontWeight.Black, fontSize = 12.sp)
                                }
                                GlossyButton(
                                    text = "Open YT",
                                    onClick = onOpenYouTube,
                                    topColor = Color(0xFFF87171),
                                    bottomColor = Color(0xFFB91C1C),
                                    textColor = Color.White,
                                    height = 38.dp
                                )
                            }
                        } else if (youtubeVisitStarted) {
                            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                                GlossyButton(
                                    text = "CLAIM +100 💎",
                                    onClick = onClaimYouTubeBonus,
                                    topColor = Color(0xFF4ADE80),
                                    bottomColor = Color(0xFF047857),
                                    textColor = Color(0xFF022C22),
                                    height = 42.dp,
                                    modifier = Modifier.weight(1f)
                                )
                                GlossyButton(
                                    text = "Open YT",
                                    onClick = onOpenYouTube,
                                    topColor = Color(0xFFF87171),
                                    bottomColor = Color(0xFFB91C1C),
                                    textColor = Color.White,
                                    height = 42.dp
                                )
                            }
                        } else {
                            GlossyButton(
                                text = "SUBSCRIBE & GET +100 💎",
                                onClick = onOpenYouTube,
                                topColor = Color(0xFFFF4D4D),
                                bottomColor = Color(0xFFB91C1C),
                                textColor = Color.White,
                                height = 44.dp,
                                modifier = Modifier.fillMaxWidth()
                            )
                        }
                    }
                }

                item {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(18.dp))
                            .background(Brush.horizontalGradient(listOf(Color(0xFF4C1D95), Color(0xFF1E1B4B))))
                            .border(1.5.dp, ZyntraColors.Gold, RoundedCornerShape(18.dp))
                            .padding(14.dp)
                    ) {
                        Icon(Icons.Filled.AutoAwesome, null, tint = ZyntraColors.Gold, modifier = Modifier.size(32.dp))
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("VIP Booster Crate", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                            Text("+1 Hint, +1 Undo & +1 Line Clearer", color = ZyntraColors.TextMuted, fontSize = 11.sp)
                        }
                        GlossyButton(
                            text = "3 Gems",
                            onClick = onBuyGemVipBundle,
                            topColor = Color(0xFF67E8F9),
                            bottomColor = Color(0xFF0E7490),
                            textColor = Color(0xFF04222B),
                            height = 38.dp
                        )
                    }
                }

                item {
                    Text("Convert Coins → Gems", color = ZyntraColors.Gold, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                }

                items(listOf(150 to 2, 350 to 5)) { (coinCost, gemsGain) ->
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(Color(0xDD141B38))
                            .border(1.dp, ZyntraColors.Border, RoundedCornerShape(16.dp))
                            .padding(12.dp)
                    ) {
                        Icon(Icons.Filled.Diamond, null, tint = ZyntraColors.Cyan, modifier = Modifier.size(28.dp))
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("+$gemsGain Gems", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 15.sp)
                            Text("Trade spare coins for precious gems", color = ZyntraColors.TextMuted, fontSize = 10.sp)
                        }
                        GlossyButton(
                            text = "$coinCost Coins",
                            onClick = { onExchangeCoinsForGems(coinCost, gemsGain) },
                            topColor = Color(0xFFFDE047),
                            bottomColor = Color(0xFFD97706),
                            textColor = Color(0xFF1F1302),
                            height = 36.dp
                        )
                    }
                }
            }

            Box(modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)) {
                RealAdMobBanner()
            }
        }
    }
}

@Composable
fun ThemeShopScreen(
    gameId: GameId,
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onSelectTheme: (ThemeItem) -> Unit
) {
    var filter by remember { mutableStateOf("All") }
    val filteredThemes = remember(filter) {
        GameCatalog.THEMES.filter { t ->
            when (filter) {
                "All" -> true
                "Block" -> t.gameId == GameId.BLOCK
                "Water" -> t.gameId == GameId.WATER_SORT || t.gameId == GameId.COLOR_SORT
                "Sudoku" -> t.gameId == GameId.SUDOKU
                "2048" -> t.gameId == GameId.GAME_2048
                else -> t.gameId !in setOf(GameId.BLOCK, GameId.WATER_SORT, GameId.COLOR_SORT, GameId.SUDOKU, GameId.GAME_2048)
            }
        }
    }
    val selectedId = state.selectedThemeByGame[gameId]

    AnimatedZyntraBackground(
        topColor = Color(0xFF281040),
        bottomColor = Color(0xFF080512),
        accentColor = Color(0xFFE879F9),
        secondaryColor = Color(0xFF7C3AED)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            SubScreenHeader("Theme Shop", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)

            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier
                    .horizontalScroll(rememberScrollState())
                    .padding(horizontal = 12.dp, vertical = 4.dp)
            ) {
                listOf("All", "Block", "Water", "Sudoku", "2048", "More").forEach { cat ->
                    val active = filter == cat
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(16.dp))
                            .background(if (active) ZyntraColors.Gold else Color(0xFF1E1642))
                            .border(1.dp, if (active) Color.White else ZyntraColors.Border, RoundedCornerShape(16.dp))
                            .clickable { filter = cat }
                            .padding(horizontal = 14.dp, vertical = 6.dp)
                    ) {
                        Text(cat, color = if (active) Color(0xFF1F1302) else Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                    }
                }
            }

            LazyColumn(
                contentPadding = PaddingValues(12.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.weight(1f)
            ) {
                items(filteredThemes, key = { it.id }) { t ->
                    val unlocked = t.id in state.unlockedThemeIds
                    val active = state.selectedThemeByGame[t.gameId] == t.id || t.id == selectedId
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(16.dp))
                            .background(Brush.horizontalGradient(listOf(Color(t.topBgHex), Color(t.bottomBgHex))))
                            .border(if (active) 2.dp else 1.2.dp, if (active) ZyntraColors.Gold else Color(t.accentHex).copy(alpha = 0.55f), RoundedCornerShape(16.dp))
                            .padding(12.dp)
                    ) {
                        Box(
                            modifier = Modifier
                                .size(46.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(Brush.linearGradient(t.paletteHexes.take(3).map { Color(it) }.ifEmpty { listOf(ZyntraColors.Purple, ZyntraColors.Cyan) }))
                                .border(1.dp, Color.White.copy(alpha = 0.5f), RoundedCornerShape(12.dp))
                        )
                        Spacer(Modifier.width(10.dp))
                        Column(modifier = Modifier.weight(1f)) {
                            Text("${t.name} · ${t.tier}", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                            Text(t.description, color = ZyntraColors.TextMuted, fontSize = 10.sp)
                        }
                        Spacer(Modifier.width(8.dp))
                        val btnText = when {
                            active -> "ACTIVE"
                            unlocked -> "EQUIP"
                            t.diamondCost > 0 -> "${t.diamondCost} Gems"
                            else -> "${t.coinCost} Coins"
                        }
                        GlossyButton(
                            text = btnText,
                            onClick = { onSelectTheme(t) },
                            topColor = if (active) Color(0xFF4ADE80) else if (t.diamondCost > 0 && !unlocked) Color(0xFF67E8F9) else Color(0xFFFDE047),
                            bottomColor = if (active) Color(0xFF047857) else if (t.diamondCost > 0 && !unlocked) Color(0xFF0E7490) else Color(0xFFD97706),
                            textColor = Color(0xFF0F172A),
                            height = 36.dp
                        )
                    }
                }
            }
            Box(modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)) {
                RealAdMobBanner()
            }
        }
    }
}

@Composable
fun DailyRewardsScreen(
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onClaim: () -> Unit,
    onOpenMysteryBox: () -> Unit
) {
    val todayKey = EconomyLogic.getTodayKey()
    val canClaim = state.lastDailyClaimKey != todayKey
    val boxFreeToday = state.lastMysteryBoxKey != todayKey
    val nextDay = EconomyLogic.getNextStreakDay(state.dailyStreakDay)
    val streakMult = EconomyLogic.getStreakCoinMultiplier(state.dailyClaimedCount + if (canClaim) 1 else 0)

    AnimatedZyntraBackground(
        topColor = Color(0xFF2D1138),
        bottomColor = Color(0xFF080512),
        accentColor = ZyntraColors.Gold,
        secondaryColor = Color(0xFFF43F5E)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            SubScreenHeader("Daily Rewards", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth().padding(horizontal = 14.dp, vertical = 4.dp)
            ) {
                Text(
                    "Day $nextDay Streak Ready!",
                    color = ZyntraColors.Gold,
                    fontWeight = FontWeight.Bold,
                    fontSize = 13.sp
                )
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0x33FBBF24))
                        .border(1.dp, ZyntraColors.Gold, RoundedCornerShape(10.dp))
                        .padding(horizontal = 8.dp, vertical = 3.dp)
                ) {
                    Text(
                        if (streakMult > 1.0) "Boost: ${streakMult}x Coins" else "3d=1.25x · 6d=1.5x",
                        color = ZyntraColors.Gold,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 10.sp
                    )
                }
            }
            LazyVerticalGrid(
                columns = GridCells.Fixed(2),
                contentPadding = PaddingValues(12.dp),
                verticalArrangement = Arrangement.spacedBy(10.dp),
                horizontalArrangement = Arrangement.spacedBy(10.dp),
                modifier = Modifier.weight(1f)
            ) {
                items(GameCatalog.DAILY_REWARDS) { slot ->
                    val claimed = slot.day <= state.dailyStreakDay && !(canClaim && slot.day == nextDay)
                    val isToday = canClaim && slot.day == nextDay
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .clip(RoundedCornerShape(18.dp))
                            .background(
                                if (slot.isGrandChest) Brush.verticalGradient(listOf(Color(0xFF78350F), Color(0xFF451A03)))
                                else Brush.verticalGradient(listOf(Color(0xFF2A1C54), Color(0xFF140D2A)))
                            )
                            .border(2.dp, if (isToday) ZyntraColors.Gold else if (claimed) ZyntraColors.Emerald else ZyntraColors.Border, RoundedCornerShape(18.dp))
                            .padding(14.dp)
                    ) {
                        Text("DAY ${slot.day}", color = if (isToday) ZyntraColors.Gold else ZyntraColors.Cyan, fontWeight = FontWeight.Black, fontSize = 12.sp)
                        Spacer(Modifier.height(6.dp))
                        Icon(
                            if (claimed) Icons.Filled.CheckCircle else Icons.Filled.CardGiftcard,
                            null,
                            tint = if (claimed) ZyntraColors.EmeraldLight else ZyntraColors.Gold,
                            modifier = Modifier.size(34.dp)
                        )
                        Spacer(Modifier.height(6.dp))
                        Text(slot.label, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp, textAlign = TextAlign.Center)
                    }
                }
            }
            Column(
                verticalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.padding(horizontal = 14.dp, vertical = 10.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(16.dp))
                        .background(Brush.horizontalGradient(listOf(Color(0xFF1E3A5F), Color(0xFF172554))))
                        .border(1.5.dp, ZyntraColors.Cyan, RoundedCornerShape(16.dp))
                        .padding(horizontal = 12.dp, vertical = 10.dp)
                ) {
                    Icon(Icons.Filled.CardGiftcard, null, tint = ZyntraColors.Gold, modifier = Modifier.size(28.dp))
                    Spacer(Modifier.width(10.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text("Lucky Mystery Box", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                        Text("Coins, Gems & Smart Hints inside!", color = ZyntraColors.TextMuted, fontSize = 10.sp)
                    }
                    GlossyButton(
                        text = if (boxFreeToday) "OPEN FREE" else "BONUS (AD)",
                        onClick = onOpenMysteryBox,
                        topColor = if (boxFreeToday) Color(0xFF34D399) else Color(0xFFFDE047),
                        bottomColor = if (boxFreeToday) Color(0xFF047857) else Color(0xFFD97706),
                        textColor = Color(0xFF0F172A),
                        height = 36.dp
                    )
                }

                GlossyButton(
                    text = if (canClaim) "CLAIM DAY $nextDay REWARD" else "CLAIMED TODAY — COME BACK TOMORROW",
                    enabled = canClaim,
                    onClick = onClaim,
                    modifier = Modifier.fillMaxWidth()
                )
            }
        }
    }
}

@Composable
fun SpinWheelScreen(
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onMarkSpinUsed: () -> Unit,
    onWinReward: (String, Int, String) -> Unit,
    onWatchAdForSpin: (onVerified: () -> Unit) -> Unit
) {
    val scope = rememberCoroutineScope()
    val rotation = remember { Animatable(0f) }
    var spinning by remember { mutableStateOf(false) }
    var lastWin by remember { mutableStateOf<String?>(null) }
    val freeReady = state.lastSpinDayKey != EconomyLogic.getTodayKey()
    val segments = GameCatalog.SPIN_SEGMENTS

    fun doSpin(isFree: Boolean) {
        if (spinning) return
        spinning = true
        lastWin = null
        if (isFree) onMarkSpinUsed()
        val winIdx = Random.nextInt(segments.size)
        val slice = 360f / segments.size
        val target = rotation.value + 360f * 5f + (360f - (winIdx * slice + slice / 2f) - (rotation.value % 360f))
        scope.launch {
            rotation.animateTo(target, animationSpec = tween(2500, easing = FastOutSlowInEasing))
            val seg = segments[winIdx]
            onWinReward(seg.type, seg.amount, seg.label)
            lastWin = seg.label
            spinning = false
        }
    }

    AnimatedZyntraBackground(
        topColor = Color(0xFF28114A),
        bottomColor = Color(0xFF080512),
        accentColor = ZyntraColors.Gold,
        secondaryColor = Color(0xFFEC4899)
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier.fillMaxSize()
        ) {
            SubScreenHeader("Lucky Spin Wheel", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)
            Spacer(Modifier.height(10.dp))
            Text("Daily prizes: Coins, Gems & Boosters!", color = ZyntraColors.Gold, fontWeight = FontWeight.Bold, fontSize = 13.sp)
            Spacer(Modifier.height(14.dp))

            Box(contentAlignment = Alignment.TopCenter, modifier = Modifier.size(284.dp)) {
                Canvas(
                    modifier = Modifier
                        .padding(top = 14.dp)
                        .size(264.dp)
                        .rotate(rotation.value)
                ) {
                    val sweep = 360f / segments.size
                    segments.forEachIndexed { i, seg ->
                        drawArc(
                            color = Color(seg.colorHex),
                            startAngle = -90f + i * sweep,
                            sweepAngle = sweep,
                            useCenter = true,
                            size = Size(size.width, size.height)
                        )
                        drawArc(
                            color = Color(0x88FFFFFF),
                            startAngle = -90f + i * sweep,
                            sweepAngle = sweep,
                            useCenter = true,
                            style = Stroke(width = 3f),
                            size = Size(size.width, size.height)
                        )
                    }
                    drawCircle(color = ZyntraColors.Gold, radius = 34f, center = Offset(size.width / 2f, size.height / 2f))
                    drawCircle(color = Color(0xFF1A1238), radius = 24f, center = Offset(size.width / 2f, size.height / 2f))
                }
                Canvas(modifier = Modifier.size(30.dp)) {
                    val path = Path().apply {
                        moveTo(size.width / 2f, size.height)
                        lineTo(0f, 0f)
                        lineTo(size.width, 0f)
                        close()
                    }
                    drawPath(path, color = ZyntraColors.Gold)
                }
            }

            Spacer(Modifier.height(12.dp))
            if (lastWin != null) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .background(Color(0x3310B981))
                        .border(1.dp, ZyntraColors.Emerald, RoundedCornerShape(14.dp))
                        .padding(horizontal = 18.dp, vertical = 8.dp)
                ) {
                    Text("Won: $lastWin!", color = ZyntraColors.EmeraldLight, fontWeight = FontWeight.Black, fontSize = 15.sp)
                }
                Spacer(Modifier.height(8.dp))
            }

            Column(
                verticalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier
                    .fillMaxWidth()
                    .padding(horizontal = 24.dp)
            ) {
                segments.chunked(2).forEach { pair ->
                    Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                        pair.forEach { seg ->
                            Row(
                                verticalAlignment = Alignment.CenterVertically,
                                modifier = Modifier
                                    .weight(1f)
                                    .clip(RoundedCornerShape(10.dp))
                                    .background(Color(0xFF1A1238))
                                    .padding(horizontal = 8.dp, vertical = 5.dp)
                            ) {
                                Box(modifier = Modifier.size(10.dp).clip(RoundedCornerShape(3.dp)).background(Color(seg.colorHex)))
                                Spacer(Modifier.width(6.dp))
                                Text(seg.label, color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            Spacer(Modifier.weight(1f))
            Column(modifier = Modifier.padding(14.dp).fillMaxWidth(), verticalArrangement = Arrangement.spacedBy(10.dp)) {
                if (freeReady) {
                    GlossyButton(
                        text = if (spinning) "SPINNING..." else "FREE DAILY SPIN",
                        enabled = !spinning,
                        onClick = { doSpin(isFree = true) },
                        modifier = Modifier.fillMaxWidth()
                    )
                }
                GlossyButton(
                    text = if (spinning) "SPINNING..." else "WATCH AD FOR BONUS SPIN",
                    enabled = !spinning,
                    topColor = Color(0xFFFDE047),
                    bottomColor = Color(0xFFD97706),
                    textColor = Color(0xFF1F1302),
                    onClick = { onWatchAdForSpin { doSpin(isFree = false) } },
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.PlayArrow, null, tint = Color(0xFF1F1302), modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(4.dp))
                        Text("WATCH AD FOR BONUS SPIN", color = Color(0xFF1F1302), fontWeight = FontWeight.Black, fontSize = 13.sp)
                    }
                }
            }
        }
    }
}

@Composable
fun AchievementsScreen(
    state: PersistedState,
    progressFor: (AchievementItem) -> Int,
    questProgressFor: (DailyQuest) -> Int,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onClaim: (AchievementItem) -> Unit,
    onClaimQuest: (DailyQuest) -> Unit
) {
    var tab by remember { mutableStateOf("Daily Quests") }
    val todayKey = EconomyLogic.getTodayKey()
    val questsClaimed = if (state.dailyQuestDateKey == todayKey) state.claimedDailyQuestIds else emptySet()

    AnimatedZyntraBackground(
        topColor = Color(0xFF1E1342),
        bottomColor = Color(0xFF080512),
        accentColor = ZyntraColors.Cyan,
        secondaryColor = Color(0xFF8B5CF6)
    ) {
        Column(modifier = Modifier.fillMaxSize()) {
            SubScreenHeader("Quests & Goals", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)

            Row(
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier.fillMaxWidth().padding(horizontal = 12.dp, vertical = 4.dp)
            ) {
                listOf("Daily Quests", "Achievements").forEach { t ->
                    val sel = tab == t
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(14.dp))
                            .background(if (sel) ZyntraColors.Gold else Color(0xFF1E163A))
                            .border(1.dp, if (sel) Color.White else ZyntraColors.Border, RoundedCornerShape(14.dp))
                            .clickable { tab = t }
                            .padding(vertical = 8.dp)
                    ) {
                        Text(t, color = if (sel) Color(0xFF1F1302) else Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                    }
                }
            }

            if (tab == "Daily Quests") {
                LazyColumn(
                    contentPadding = PaddingValues(12.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    items(GameCatalog.DAILY_QUESTS, key = { it.id }) { q ->
                        val cur = questProgressFor(q).coerceAtMost(q.target)
                        val claimed = q.id in questsClaimed
                        val done = cur >= q.target
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xDD1B133A))
                                .border(1.2.dp, if (claimed) ZyntraColors.Emerald else if (done) ZyntraColors.Gold else ZyntraColors.Border, RoundedCornerShape(16.dp))
                                .padding(12.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(q.title, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                    Text(q.description, color = ZyntraColors.TextMuted, fontSize = 11.sp)
                                }
                                if (claimed) {
                                    Icon(Icons.Filled.CheckCircle, null, tint = ZyntraColors.EmeraldLight)
                                } else if (done) {
                                    GlossyButton("CLAIM", onClick = { onClaimQuest(q) }, height = 34.dp)
                                } else {
                                    Text("$cur/${q.target}", color = ZyntraColors.Cyan, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                }
                            }
                            Spacer(Modifier.height(6.dp))
                            LinearProgressIndicator(
                                progress = { cur.toFloat() / q.target.coerceAtLeast(1) },
                                color = if (done) ZyntraColors.EmeraldLight else ZyntraColors.Gold,
                                trackColor = Color(0x22FFFFFF),
                                modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp))
                            )
                            Spacer(Modifier.height(4.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text("+${q.coinReward} Coins", color = ZyntraColors.Gold, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                if (q.diamondReward > 0) {
                                    Text("+${q.diamondReward} Gem", color = ZyntraColors.Cyan, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                }
                            }
                        }
                    }
                }
            } else {
                LazyColumn(
                    contentPadding = PaddingValues(12.dp),
                    verticalArrangement = Arrangement.spacedBy(10.dp),
                    modifier = Modifier.weight(1f)
                ) {
                    items(GameCatalog.ACHIEVEMENTS, key = { it.id }) { a ->
                        val cur = progressFor(a).coerceAtMost(a.target)
                        val claimed = a.id in state.claimedAchievements
                        val done = cur >= a.target
                        Column(
                            modifier = Modifier
                                .fillMaxWidth()
                                .clip(RoundedCornerShape(16.dp))
                                .background(Color(0xDD1B133A))
                                .border(1.dp, if (claimed) ZyntraColors.Emerald else if (done) ZyntraColors.Gold else ZyntraColors.Border, RoundedCornerShape(16.dp))
                                .padding(12.dp)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Column(modifier = Modifier.weight(1f)) {
                                    Text(a.title, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                                    Text(a.description, color = ZyntraColors.TextMuted, fontSize = 11.sp)
                                }
                                if (claimed) {
                                    Icon(Icons.Filled.CheckCircle, null, tint = ZyntraColors.EmeraldLight)
                                } else if (done) {
                                    GlossyButton("CLAIM", onClick = { onClaim(a) }, height = 34.dp)
                                } else {
                                    Text("$cur/${a.target}", color = ZyntraColors.Cyan, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                                }
                            }
                            Spacer(Modifier.height(6.dp))
                            LinearProgressIndicator(
                                progress = { cur.toFloat() / a.target.coerceAtLeast(1) },
                                color = if (done) ZyntraColors.EmeraldLight else ZyntraColors.Gold,
                                trackColor = Color(0x22FFFFFF),
                                modifier = Modifier.fillMaxWidth().height(6.dp).clip(RoundedCornerShape(3.dp))
                            )
                            Spacer(Modifier.height(4.dp))
                            Row(horizontalArrangement = Arrangement.spacedBy(10.dp)) {
                                Text("+${a.coinReward} Coins", color = ZyntraColors.Gold, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                                Text("+${a.diamondReward} Gems", color = ZyntraColors.Cyan, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
            }

            Box(modifier = Modifier.padding(horizontal = 12.dp, vertical = 6.dp)) {
                RealAdMobBanner()
            }
        }
    }
}
