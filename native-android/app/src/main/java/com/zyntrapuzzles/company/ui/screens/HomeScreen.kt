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
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Casino
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.EmojiEvents
import androidx.compose.material.icons.filled.Games
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.Palette
import androidx.compose.material.icons.filled.Person
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Settings
import androidx.compose.material.icons.filled.Shuffle
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.Storefront
import androidx.compose.material.icons.filled.SwapHoriz
import androidx.compose.material.icons.filled.TaskAlt
import androidx.compose.material.icons.filled.VolumeOff
import androidx.compose.material.icons.filled.VolumeUp
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.R
import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.logic.EconomyLogic
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.PersistedState
import com.zyntrapuzzles.company.model.ScreenRoute
import com.zyntrapuzzles.company.ui.components.AdBannerCard
import com.zyntrapuzzles.company.ui.components.AnimatedZyntraBackground
import com.zyntrapuzzles.company.ui.components.CurrencyPill
import com.zyntrapuzzles.company.ui.components.GameArtworkIcon
import com.zyntrapuzzles.company.ui.components.GlossyButton
import com.zyntrapuzzles.company.ui.components.RealAdMobBanner
import com.zyntrapuzzles.company.ui.components.ZyntraLogoImage
import com.zyntrapuzzles.company.ui.theme.ZyntraColors

@Composable
fun HomeScreen(
    state: PersistedState,
    claimableQuestsCount: Int = 0,
    onNavigate: (ScreenRoute) -> Unit,
    onLaunchGame: (GameId, Int) -> Unit,
    onToggleSound: () -> Unit = {},
    onWatchBannerAd: () -> Unit,
    onOpenMysteryBox: () -> Unit,
    onOpenYouTubeBonus: () -> Unit = {}
) {
    val levelInfo = EconomyLogic.getLevelInfo(state.xp)
    val stars = EconomyLogic.totalStars(state.stageProgress)
    val title = EconomyLogic.getPlayerTitle(stars, levelInfo.level)
    val todayKey = EconomyLogic.getTodayKey()
    val dailyReady = state.lastDailyClaimKey != todayKey
    val boxReady = state.lastMysteryBoxKey != todayKey

    val selectedMeta = GameCatalog.GAME_BY_ID[state.selectedGameId] ?: GameCatalog.GAMES.first()
    val selectedStage = when (selectedMeta.id) {
        GameId.ARROW_PUZZLE -> state.currentArrowStage
        GameId.BLOCK -> state.currentBlockStage
        GameId.WATER_SORT -> state.currentWaterSortLevel
        else -> (state.stageProgress[selectedMeta.id]?.keys?.maxOrNull() ?: 1)
    }
    val bestScore = state.bestScores[selectedMeta.id] ?: 0

    val pulseScale by rememberInfiniteTransition(label = "playPulse").animateFloat(
        initialValue = 1f,
        targetValue = 1.04f,
        animationSpec = infiniteRepeatable(tween(1100, easing = FastOutSlowInEasing), RepeatMode.Reverse),
        label = "pulse"
    )

    Box(modifier = Modifier.fillMaxSize()) {
        Image(
            painter = painterResource(id = R.drawable.zyntra_hero_bg),
            contentDescription = null,
            contentScale = ContentScale.Crop,
            modifier = Modifier.fillMaxSize()
        )
        Box(
            modifier = Modifier
                .fillMaxSize()
                .background(
                    Brush.verticalGradient(
                        listOf(Color(0x66080512), Color(0x33100A2A), Color(0xE0080512))
                    )
                )
        )

        AnimatedZyntraBackground(overlayOnly = true) {
        Column(
            modifier = Modifier
                .fillMaxSize()
                .padding(horizontal = 12.dp, vertical = 8.dp)
        ) {
            // Top Dashboard HUD
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .clip(RoundedCornerShape(22.dp))
                        .background(Color(0xCC160F33))
                        .border(1.dp, ZyntraColors.Gold.copy(alpha = 0.6f), RoundedCornerShape(22.dp))
                        .clickable { onNavigate(ScreenRoute.Profile) }
                        .padding(end = 10.dp, start = 4.dp, top = 4.dp, bottom = 4.dp)
                ) {
                    ZyntraLogoImage(
                        customLogoPath = state.settings.customLogoPath,
                        fallbackRes = if (state.settings.avatarId == "crown") R.drawable.zyntra_crown_icon else R.drawable.zyntra_avatar_royal,
                        modifier = Modifier
                            .size(34.dp)
                            .clip(CircleShape)
                            .border(1.5.dp, ZyntraColors.Gold, CircleShape)
                    )
                    Spacer(Modifier.width(6.dp))
                    Column {
                        Text("Lv. ${levelInfo.level}", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                        Text("$stars★", color = ZyntraColors.Gold, fontWeight = FontWeight.Bold, fontSize = 10.sp)
                    }
                }
                Spacer(Modifier.weight(1f))
                CurrencyPill(state.coins, ZyntraColors.Gold, { onNavigate(ScreenRoute.CoinCenter) }) {
                    Icon(Icons.Filled.MonetizationOn, null, tint = ZyntraColors.Gold, modifier = Modifier.size(16.dp))
                }
                Spacer(Modifier.width(6.dp))
                CurrencyPill(state.diamonds, ZyntraColors.Cyan, { onNavigate(ScreenRoute.DiamondCenter) }) {
                    Icon(Icons.Filled.Diamond, null, tint = ZyntraColors.Cyan, modifier = Modifier.size(16.dp))
                }
                Spacer(Modifier.width(6.dp))
                val soundOn = state.settings.musicEnabled || state.settings.sfxEnabled
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(Color(0xCC160F33))
                        .border(1.dp, if (soundOn) ZyntraColors.Cyan.copy(alpha = 0.65f) else ZyntraColors.Border, CircleShape)
                        .clickable { onToggleSound() }
                ) {
                    Icon(
                        if (soundOn) Icons.Filled.VolumeUp else Icons.Filled.VolumeOff,
                        contentDescription = if (soundOn) "Mute Sound" else "Enable Sound",
                        tint = if (soundOn) ZyntraColors.Cyan else ZyntraColors.TextMuted,
                        modifier = Modifier.size(18.dp)
                    )
                }
                Spacer(Modifier.width(6.dp))
                Box(
                    contentAlignment = Alignment.Center,
                    modifier = Modifier
                        .size(36.dp)
                        .clip(CircleShape)
                        .background(Color(0xCC160F33))
                        .border(1.dp, ZyntraColors.Border, CircleShape)
                        .clickable { onNavigate(ScreenRoute.Settings) }
                ) {
                    Icon(Icons.Filled.Settings, contentDescription = "Settings", tint = Color.White, modifier = Modifier.size(19.dp))
                }
            }

            Spacer(Modifier.weight(1f))

            // Center Arena: Side Menus + Brand + Selected Game Showcase
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(verticalArrangement = Arrangement.spacedBy(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    HomeSideTile("Daily", Icons.Filled.CalendarMonth, Color(0xFFF43F5E), badge = if (dailyReady) "!" else null) {
                        onNavigate(ScreenRoute.DailyRewards)
                    }
                    HomeSideTile("Spin", Icons.Filled.Casino, Color(0xFFF59E0B)) {
                        onNavigate(ScreenRoute.SpinWheel)
                    }
                    HomeSideTile("Box", Icons.Filled.CardGiftcard, Color(0xFF10B981), badge = if (boxReady) "!" else null) {
                        onOpenMysteryBox()
                    }
                    HomeSideTile("Trophies", Icons.Filled.EmojiEvents, Color(0xFFEAB308)) {
                        onNavigate(ScreenRoute.Achievements)
                    }
                }

                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .weight(1f)
                        .padding(horizontal = 8.dp)
                ) {
                    // Premium Paired Brand Lockup: Existing Crown Z Icon + Existing Game Logo
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.Center,
                        modifier = Modifier.padding(horizontal = 4.dp)
                    ) {
                        ZyntraLogoImage(
                            customLogoPath = state.settings.customLogoPath,
                            fallbackRes = R.drawable.zyntra_crown_icon,
                            modifier = Modifier
                                .size(50.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .border(2.dp, ZyntraColors.Gold, RoundedCornerShape(14.dp))
                        )
                        Spacer(Modifier.width(8.dp))
                        Image(
                            painter = painterResource(id = R.drawable.zyntra_app_icon),
                            contentDescription = "Zyntra Puzzles Game Logo",
                            contentScale = ContentScale.Crop,
                            modifier = Modifier
                                .size(50.dp)
                                .clip(RoundedCornerShape(14.dp))
                                .border(2.dp, ZyntraColors.Cyan.copy(alpha = 0.85f), RoundedCornerShape(14.dp))
                        )
                    }
                    Spacer(Modifier.height(6.dp))
                    Text(
                        "ZYNTRA",
                        color = ZyntraColors.Gold,
                        fontWeight = FontWeight.Black,
                        fontSize = 28.sp,
                        letterSpacing = 2.sp,
                        lineHeight = 30.sp
                    )
                    Text(
                        "PUZZLES",
                        color = ZyntraColors.Cyan,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 13.sp,
                        letterSpacing = 4.sp
                    )
                    Spacer(Modifier.height(10.dp))

                    // Dynamic Selected Game Card
                    Column(
                        horizontalAlignment = Alignment.CenterHorizontally,
                        modifier = Modifier
                            .fillMaxWidth()
                            .clip(RoundedCornerShape(20.dp))
                            .background(
                                Brush.verticalGradient(
                                    listOf(
                                        Color(selectedMeta.topBgHex).copy(alpha = 0.92f),
                                        Color(selectedMeta.bottomBgHex).copy(alpha = 0.95f)
                                    )
                                )
                            )
                            .border(1.5.dp, Color(selectedMeta.accentHex).copy(alpha = 0.75f), RoundedCornerShape(20.dp))
                            .padding(10.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            GameArtworkIcon(
                                gameId = selectedMeta.id,
                                accentColor = Color(selectedMeta.accentHex),
                                modifier = Modifier.size(52.dp)
                            )
                            Spacer(Modifier.width(10.dp))
                            Column(modifier = Modifier.weight(1f)) {
                                Row(
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween,
                                    modifier = Modifier.fillMaxWidth()
                                ) {
                                    Text(
                                        "${selectedMeta.category} · ${selectedMeta.defaultDifficulty}",
                                        color = Color(selectedMeta.accentHex),
                                        fontWeight = FontWeight.Bold,
                                        fontSize = 10.sp,
                                        maxLines = 1,
                                        overflow = TextOverflow.Ellipsis,
                                        modifier = Modifier.weight(1f)
                                    )
                                    Spacer(Modifier.width(4.dp))
                                    Row(
                                        verticalAlignment = Alignment.CenterVertically,
                                        modifier = Modifier
                                            .clip(RoundedCornerShape(8.dp))
                                            .background(Color(0x33FFFFFF))
                                            .clickable { onNavigate(ScreenRoute.Market) }
                                            .padding(horizontal = 6.dp, vertical = 3.dp)
                                    ) {
                                        Icon(Icons.Filled.SwapHoriz, null, tint = ZyntraColors.Gold, modifier = Modifier.size(12.dp))
                                        Spacer(Modifier.width(2.dp))
                                        Text("Switch", color = ZyntraColors.Gold, fontSize = 9.sp, fontWeight = FontWeight.ExtraBold, maxLines = 1)
                                    }
                                }
                                Spacer(Modifier.height(2.dp))
                                Text(
                                    selectedMeta.name,
                                    color = Color.White,
                                    fontWeight = FontWeight.Black,
                                    fontSize = 16.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                                Text(
                                    if (bestScore > 0) "Stage $selectedStage · Best $bestScore" else "Stage $selectedStage Ready",
                                    color = ZyntraColors.TextMuted,
                                    fontSize = 10.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }

                        Spacer(Modifier.height(10.dp))

                        GlossyButton(
                            text = "PLAY ${selectedMeta.name.uppercase()}",
                            onClick = { onLaunchGame(selectedMeta.id, selectedStage) },
                            height = 50.dp,
                            borderColor = Color(0xFFD9F99D),
                            modifier = Modifier
                                .fillMaxWidth()
                                .scale(pulseScale)
                        ) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                Icon(Icons.Filled.PlayArrow, null, tint = Color(0xFF022C22), modifier = Modifier.size(22.dp))
                                Spacer(Modifier.width(4.dp))
                                Text(
                                    "PLAY ${selectedMeta.name.uppercase()}",
                                    color = Color(0xFF022C22),
                                    fontWeight = FontWeight.Black,
                                    fontSize = 14.sp,
                                    maxLines = 1,
                                    overflow = TextOverflow.Ellipsis
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(6.dp))
                    Text(
                        "$title · Wins: ${state.totalWins} · Streak: ${state.dailyStreakDay}d",
                        color = Color.White.copy(alpha = 0.86f),
                        fontSize = 10.sp,
                        fontWeight = FontWeight.SemiBold,
                        textAlign = TextAlign.Center
                    )
                }

                Column(verticalArrangement = Arrangement.spacedBy(10.dp), horizontalAlignment = Alignment.CenterHorizontally) {
                    HomeSideTile("Market", Icons.Filled.Games, Color(0xFF38BDF8)) {
                        onNavigate(ScreenRoute.Market)
                    }
                    HomeSideTile("Shop", Icons.Filled.Storefront, Color(0xFFA855F7)) {
                        onNavigate(ScreenRoute.CoinCenter)
                    }
                    HomeSideTile("Profile", Icons.Filled.Person, Color(0xFF60A5FA)) {
                        onNavigate(ScreenRoute.Profile)
                    }
                    HomeSideTile("Quests", Icons.Filled.TaskAlt, Color(0xFF818CF8), badge = if (claimableQuestsCount > 0) "$claimableQuestsCount" else null) {
                        onNavigate(ScreenRoute.Achievements)
                    }
                }
            }

            Spacer(Modifier.weight(1f))

            Spacer(Modifier.height(6.dp))

            // Featured Premium Arrow Puzzle Hero Card
            Row(
                verticalAlignment = Alignment.CenterVertically,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(16.dp))
                    .background(Brush.horizontalGradient(listOf(Color(0xFF0C3554), Color(0xFF1A1E4E))))
                    .border(1.5.dp, ZyntraColors.Cyan.copy(alpha = 0.85f), RoundedCornerShape(16.dp))
                    .clickable { onLaunchGame(GameId.ARROW_PUZZLE, state.currentArrowStage) }
                    .padding(horizontal = 10.dp, vertical = 7.dp)
            ) {
                GameArtworkIcon(
                    gameId = GameId.ARROW_PUZZLE,
                    accentColor = ZyntraColors.Cyan,
                    modifier = Modifier.size(40.dp).scale(pulseScale)
                )
                Spacer(Modifier.width(10.dp))
                Column(modifier = Modifier.weight(1f)) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Box(
                            modifier = Modifier
                                .clip(RoundedCornerShape(5.dp))
                                .background(ZyntraColors.Rose)
                                .padding(horizontal = 5.dp, vertical = 1.dp)
                        ) {
                            Text("NEW", color = Color.White, fontWeight = FontWeight.Black, fontSize = 8.sp)
                        }
                        Spacer(Modifier.width(6.dp))
                        Text("ARROW PUZZLE", color = Color.White, fontWeight = FontWeight.Black, fontSize = 13.sp)
                    }
                    val arrowBest = state.bestScores[GameId.ARROW_PUZZLE] ?: 0
                    Text(
                        if (arrowBest > 0) "Stage ${state.currentArrowStage} · Best $arrowBest · 3 Lives" else "Stage ${state.currentArrowStage} · 3 Lives · Easy → Expert",
                        color = ZyntraColors.Cyan,
                        fontSize = 10.sp,
                        fontWeight = FontWeight.Bold
                    )
                }
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Brush.verticalGradient(listOf(Color(0xFF4ADE80), Color(0xFF059669))))
                        .padding(horizontal = 12.dp, vertical = 6.dp)
                ) {
                    Text("PLAY", color = Color(0xFF022C22), fontWeight = FontWeight.Black, fontSize = 11.sp)
                }
            }

            Spacer(Modifier.height(8.dp))

            // Quick Bottom Launch Strip
            Row(
                horizontalArrangement = Arrangement.spacedBy(6.dp),
                modifier = Modifier.fillMaxWidth()
            ) {
                GlossyButton(
                    text = "21 Games",
                    onClick = { onNavigate(ScreenRoute.Market) },
                    topColor = Color(0xFFA78BFA),
                    bottomColor = Color(0xFF5B21B6),
                    textColor = Color.White,
                    height = 40.dp,
                    modifier = Modifier.weight(1f)
                )
                GlossyButton(
                    text = "Random",
                    onClick = {
                        val pick = GameCatalog.GAMES.random()
                        val stg = when (pick.id) {
                            GameId.ARROW_PUZZLE -> state.currentArrowStage
                            GameId.BLOCK -> state.currentBlockStage
                            GameId.WATER_SORT -> state.currentWaterSortLevel
                            else -> (state.stageProgress[pick.id]?.keys?.maxOrNull() ?: 1)
                        }
                        onLaunchGame(pick.id, stg)
                    },
                    topColor = Color(0xFFF59E0B),
                    bottomColor = Color(0xFFB45309),
                    textColor = Color(0xFF1F1302),
                    height = 40.dp,
                    modifier = Modifier.weight(0.95f)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Shuffle, null, tint = Color(0xFF1F1302), modifier = Modifier.size(14.dp))
                        Spacer(Modifier.width(3.dp))
                        Text("Random", color = Color(0xFF1F1302), fontWeight = FontWeight.Black, fontSize = 11.sp)
                    }
                }
                GlossyButton(
                    text = "Levels ∞",
                    onClick = {
                        if (selectedMeta.id == GameId.WATER_SORT || selectedMeta.id == GameId.COLOR_SORT) {
                            onNavigate(ScreenRoute.WaterSortLevels)
                        } else {
                            onNavigate(ScreenRoute.Levels(selectedMeta.id))
                        }
                    },
                    topColor = Color(0xFF38BDF8),
                    bottomColor = Color(0xFF1D4ED8),
                    textColor = Color.White,
                    height = 40.dp,
                    modifier = Modifier.weight(0.9f)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Star, null, tint = ZyntraColors.Gold, modifier = Modifier.size(13.dp))
                        Spacer(Modifier.width(3.dp))
                        Text("Levels", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                    }
                }
                GlossyButton(
                    text = "Themes",
                    onClick = { onNavigate(ScreenRoute.ThemeShop(selectedMeta.id)) },
                    topColor = Color(0xFFE879F9),
                    bottomColor = Color(0xFF86198F),
                    textColor = Color.White,
                    height = 40.dp,
                    modifier = Modifier.weight(0.9f)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Palette, null, tint = Color.White, modifier = Modifier.size(13.dp))
                        Spacer(Modifier.width(3.dp))
                        Text("Themes", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                    }
                }
            }

            if (!state.youtubeBonusClaimed) {
                Spacer(Modifier.height(6.dp))
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .clip(RoundedCornerShape(14.dp))
                        .background(Brush.horizontalGradient(listOf(Color(0xFF991B1B), Color(0xFF4C1D95))))
                        .border(1.5.dp, Color(0xFFFB7185), RoundedCornerShape(14.dp))
                        .clickable { onOpenYouTubeBonus() }
                        .padding(horizontal = 10.dp, vertical = 7.dp)
                ) {
                    Box(
                        contentAlignment = Alignment.Center,
                        modifier = Modifier
                            .size(28.dp)
                            .clip(RoundedCornerShape(8.dp))
                            .background(Color(0xFFEF4444))
                    ) {
                        Icon(Icons.Filled.PlayArrow, null, tint = Color.White, modifier = Modifier.size(18.dp))
                    }
                    Spacer(Modifier.width(8.dp))
                    Column(modifier = Modifier.weight(1f)) {
                        Text(
                            "Subscribe @Zyntra_Gaming94",
                            color = Color.White,
                            fontWeight = FontWeight.Black,
                            fontSize = 11.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                        Text(
                            "Tap to subscribe on YouTube & win +100 Gems!",
                            color = Color(0xFFFDE68A),
                            fontWeight = FontWeight.Bold,
                            fontSize = 9.sp,
                            maxLines = 1,
                            overflow = TextOverflow.Ellipsis
                        )
                    }
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(10.dp))
                            .background(ZyntraColors.Gold)
                            .padding(horizontal = 9.dp, vertical = 4.dp)
                    ) {
                        Text("+100 💎", color = Color(0xFF1F1302), fontWeight = FontWeight.Black, fontSize = 10.sp)
                    }
                }
            }

            Spacer(Modifier.height(6.dp))

            // Rewarded Ad CTA
            AdBannerCard(
                placement = "Free Coins Bonus",
                onWatchAd = onWatchBannerAd
            )

            Spacer(Modifier.height(6.dp))

            // Start.io Production Banner
            RealAdMobBanner()
        }
        }
    }
}

@Composable
private fun HomeSideTile(
    label: String,
    icon: ImageVector,
    color: Color,
    badge: String? = null,
    onClick: () -> Unit
) {
    Box {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .width(58.dp)
                .clickable(onClick = onClick)
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(44.dp)
                    .clip(RoundedCornerShape(14.dp))
                    .background(Brush.verticalGradient(listOf(color, color.copy(alpha = 0.65f))))
                    .border(1.5.dp, Color(0x88FFFFFF), RoundedCornerShape(14.dp))
            ) {
                Icon(icon, contentDescription = label, tint = Color.White, modifier = Modifier.size(22.dp))
            }
            Spacer(Modifier.height(2.dp))
            Text(label, color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold, maxLines = 1)
        }
        if (badge != null) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .align(Alignment.TopEnd)
                    .size(17.dp)
                    .clip(CircleShape)
                    .background(Color(0xFFEF4444))
                    .border(1.5.dp, Color.White, CircleShape)
            ) {
                Text(badge, color = Color.White, fontWeight = FontWeight.Black, fontSize = 9.sp)
            }
        }
    }
}
