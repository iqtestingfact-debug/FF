package com.zyntrapuzzles.company.ui.screens

import android.content.Intent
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
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Share
import androidx.compose.material.icons.filled.Upload
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Icon
import androidx.compose.material3.LinearProgressIndicator
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
import androidx.compose.material3.Slider
import androidx.compose.material3.SliderDefaults
import androidx.compose.material3.Switch
import androidx.compose.material3.SwitchDefaults
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.R
import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.logic.EconomyLogic
import com.zyntrapuzzles.company.model.LegalType
import com.zyntrapuzzles.company.model.PersistedState
import com.zyntrapuzzles.company.model.PlayerSettings
import com.zyntrapuzzles.company.ui.components.AnimatedZyntraBackground
import com.zyntrapuzzles.company.ui.components.GlossyButton
import com.zyntrapuzzles.company.ui.components.SubScreenHeader
import com.zyntrapuzzles.company.ui.components.ZyntraLogoImage
import com.zyntrapuzzles.company.ui.theme.ZyntraColors

@Composable
fun ProfileScreen(
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onPickCustomLogo: () -> Unit,
    onResetCustomLogo: () -> Unit,
    onUpdateSettings: ((PlayerSettings) -> PlayerSettings) -> Unit
) {
    val context = LocalContext.current
    val levelInfo = EconomyLogic.getLevelInfo(state.xp)
    val stars = EconomyLogic.totalStars(state.stageProgress)
    val title = EconomyLogic.getPlayerTitle(stars, levelInfo.level)
    var nameInput by remember(state.settings.playerName) { mutableStateOf(state.settings.playerName) }

    AnimatedZyntraBackground(topColor = Color(0xFF1B1140), bottomColor = Color(0xFF080512)) {
    Column(
        modifier = Modifier.fillMaxSize()
    ) {
        SubScreenHeader("Profile", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)
        Column(
            verticalArrangement = Arrangement.spacedBy(12.dp),
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(14.dp)
        ) {
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(22.dp))
                    .background(Color(0xFF1B133A))
                    .border(1.5.dp, ZyntraColors.Gold.copy(alpha = 0.55f), RoundedCornerShape(22.dp))
                    .padding(18.dp)
            ) {
                ZyntraLogoImage(
                    customLogoPath = state.settings.customLogoPath,
                    fallbackRes = if (state.settings.avatarId == "crown") R.drawable.zyntra_crown_icon else R.drawable.zyntra_avatar_royal,
                    modifier = Modifier
                        .size(86.dp)
                        .clip(CircleShape)
                        .border(2.5.dp, ZyntraColors.Gold, CircleShape)
                )
                Spacer(Modifier.height(10.dp))
                Text(state.settings.playerName, color = Color.White, fontWeight = FontWeight.Black, fontSize = 20.sp)
                Text(title.uppercase(), color = ZyntraColors.Cyan, fontWeight = FontWeight.Bold, fontSize = 11.sp, letterSpacing = 1.5.sp)
                Spacer(Modifier.height(6.dp))
                Text("Lv. ${levelInfo.level}  ·  $stars Stars", color = ZyntraColors.Gold, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                Spacer(Modifier.height(8.dp))
                LinearProgressIndicator(
                    progress = { levelInfo.progressFraction },
                    color = ZyntraColors.Cyan,
                    trackColor = Color(0x22FFFFFF),
                    modifier = Modifier.fillMaxWidth().height(7.dp).clip(RoundedCornerShape(4.dp))
                )
                Spacer(Modifier.height(4.dp))
                Text("${levelInfo.currentLevelXp} / ${levelInfo.xpForNextLevel} XP to Level ${levelInfo.level + 1}", color = ZyntraColors.TextMuted, fontSize = 10.sp)
            }

            // Player Statistics Dashboard
            val topBests = state.bestScores.entries
                .filter { it.value > 0 }
                .sortedByDescending { it.value }
                .take(4)
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color(0xFF1B133A))
                    .border(1.dp, ZyntraColors.Cyan.copy(alpha = 0.45f), RoundedCornerShape(18.dp))
                    .padding(14.dp)
            ) {
                Text("Player Statistics", color = ZyntraColors.Gold, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    ProfileStatBox("Games", "${state.totalGamesPlayed}", ZyntraColors.Cyan, Modifier.weight(1f))
                    ProfileStatBox("Wins", "${state.totalWins}", ZyntraColors.EmeraldLight, Modifier.weight(1f))
                    ProfileStatBox("Stars", "$stars★", ZyntraColors.Gold, Modifier.weight(1f))
                }
                Spacer(Modifier.height(8.dp))
                Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                    ProfileStatBox("Lines", "${state.totalLinesCleared}", Color(0xFFA78BFA), Modifier.weight(1f))
                    ProfileStatBox("Tried", "${state.playedGames.size}/21", Color(0xFF38BDF8), Modifier.weight(1f))
                    ProfileStatBox("Streak", "${state.dailyStreakDay}d", Color(0xFFF472B6), Modifier.weight(1f))
                }
                if (topBests.isNotEmpty()) {
                    Spacer(Modifier.height(10.dp))
                    Text("Top High Scores", color = ZyntraColors.TextMuted, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                    Spacer(Modifier.height(4.dp))
                    topBests.forEach { (gid, best) ->
                        val gName = GameCatalog.GAME_BY_ID[gid]?.name ?: gid.name
                        Row(
                            horizontalArrangement = Arrangement.SpaceBetween,
                            modifier = Modifier.fillMaxWidth().padding(vertical = 2.dp)
                        ) {
                            Text(gName, color = Color.White, fontSize = 12.sp, fontWeight = FontWeight.SemiBold)
                            Text("$best pts", color = ZyntraColors.Gold, fontSize = 12.sp, fontWeight = FontWeight.Bold)
                        }
                    }
                }
            }

            // Custom Device Logo Upload
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color(0xFF1B133A))
                    .border(1.dp, ZyntraColors.Border, RoundedCornerShape(18.dp))
                    .padding(14.dp)
            ) {
                Text("Custom Logo From Device", color = ZyntraColors.Gold, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                Text("Pick any image from your phone gallery to use as your game logo & avatar.", color = ZyntraColors.TextMuted, fontSize = 11.sp)
                Spacer(Modifier.height(10.dp))
                GlossyButton(
                    text = "Upload From Device",
                    onClick = onPickCustomLogo,
                    topColor = Color(0xFFFDE047),
                    bottomColor = Color(0xFFD97706),
                    textColor = Color(0xFF1F1302),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically) {
                        Icon(Icons.Filled.Upload, null, tint = Color(0xFF1F1302), modifier = Modifier.size(18.dp))
                        Spacer(Modifier.width(6.dp))
                        Text("Upload From Device", color = Color(0xFF1F1302), fontWeight = FontWeight.Black, fontSize = 13.sp)
                    }
                }
                if (state.settings.customLogoPath.isNotBlank()) {
                    Spacer(Modifier.height(8.dp))
                    TextButton(onClick = onResetCustomLogo, modifier = Modifier.align(Alignment.CenterHorizontally)) {
                        Text("Reset to Royal Crown Z", color = ZyntraColors.Cyan, fontWeight = FontWeight.Bold)
                    }
                }
            }

            // Display Name
            Column(
                modifier = Modifier
                    .fillMaxWidth()
                    .clip(RoundedCornerShape(18.dp))
                    .background(Color(0xFF1B133A))
                    .border(1.dp, ZyntraColors.Border, RoundedCornerShape(18.dp))
                    .padding(14.dp)
            ) {
                Text("Display Name (Guest Profile)", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Spacer(Modifier.height(6.dp))
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    OutlinedTextField(
                        value = nameInput,
                        onValueChange = { if (it.length <= 22) nameInput = it },
                        singleLine = true,
                        colors = OutlinedTextFieldDefaults.colors(
                            focusedBorderColor = ZyntraColors.Cyan,
                            unfocusedBorderColor = ZyntraColors.Border,
                            focusedTextColor = Color.White,
                            unfocusedTextColor = Color.White
                        ),
                        modifier = Modifier.weight(1f)
                    )
                    GlossyButton(
                        text = "Save",
                        onClick = {
                            val clean = nameInput.trim().ifBlank { "Vault Tactician" }
                            onUpdateSettings { it.copy(playerName = clean) }
                        },
                        topColor = Color(0xFFA78BFA),
                        bottomColor = Color(0xFF5B21B6),
                        textColor = Color.White,
                        height = 48.dp
                    )
                }
            }

            // Built-in Portraits
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.fillMaxWidth()) {
                listOf("royal" to "Royal Phoenix", "crown" to "Crown Z").forEach { (id, label) ->
                    val active = state.settings.avatarId == id
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        modifier = Modifier
                            .weight(1f)
                            .clip(RoundedCornerShape(14.dp))
                            .background(Color(0xFF1B133A))
                            .border(2.dp, if (active) ZyntraColors.Gold else ZyntraColors.Border, RoundedCornerShape(14.dp))
                            .clickable { onUpdateSettings { it.copy(avatarId = id) } }
                            .padding(10.dp)
                    ) {
                        Image(
                            painter = painterResource(if (id == "crown") R.drawable.zyntra_crown_icon else R.drawable.zyntra_avatar_royal),
                            contentDescription = label,
                            contentScale = ContentScale.Crop,
                            modifier = Modifier.size(38.dp).clip(RoundedCornerShape(10.dp))
                        )
                        Spacer(Modifier.width(8.dp))
                        Text(label, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 11.sp)
                    }
                }
            }

            GlossyButton(
                text = "Share My Stats",
                onClick = {
                    val shareText = "Playing Zyntra Puzzles! Lv.${levelInfo.level} ($title) · $stars★ · ${state.totalWins} Wins!"
                    val sendIntent = Intent(Intent.ACTION_SEND).apply {
                        type = "text/plain"
                        putExtra(Intent.EXTRA_SUBJECT, "Zyntra Puzzles")
                        putExtra(Intent.EXTRA_TEXT, shareText)
                    }
                    context.startActivity(Intent.createChooser(sendIntent, "Share via"))
                },
                topColor = Color(0xFF38BDF8),
                bottomColor = Color(0xFF1D4ED8),
                textColor = Color.White,
                modifier = Modifier.fillMaxWidth()
            ) {
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Icon(Icons.Filled.Share, null, tint = Color.White, modifier = Modifier.size(18.dp))
                    Spacer(Modifier.width(8.dp))
                    Text("Share My Stats", color = Color.White, fontWeight = FontWeight.Black, fontSize = 13.sp)
                }
            }
        }
    }
    }
}

@Composable
fun SettingsScreen(
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onUpdateSettings: ((PlayerSettings) -> PlayerSettings) -> Unit,
    onOpenLegal: (LegalType) -> Unit,
    onResetProgress: () -> Unit
) {
    val s = state.settings
    var showResetConfirm by remember { mutableStateOf(false) }

    AnimatedZyntraBackground(topColor = Color(0xFF1B1140), bottomColor = Color(0xFF080512)) {
    Column(
        modifier = Modifier.fillMaxSize()
    ) {
        SubScreenHeader("Settings", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)
        Column(
            verticalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier
                .weight(1f)
                .verticalScroll(rememberScrollState())
                .padding(14.dp)
        ) {
            SettingsCard {
                SettingToggleRow("Background Music", s.musicEnabled) { v -> onUpdateSettings { it.copy(musicEnabled = v) } }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("Music Vol", color = ZyntraColors.TextMuted, fontSize = 11.sp, modifier = Modifier.width(68.dp))
                    Slider(
                        value = s.musicVolume,
                        onValueChange = { v -> onUpdateSettings { it.copy(musicVolume = v) } },
                        colors = SliderDefaults.colors(thumbColor = ZyntraColors.EmeraldLight, activeTrackColor = ZyntraColors.Emerald),
                        modifier = Modifier.weight(1f)
                    )
                    Text("${(s.musicVolume * 100).toInt()}%", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold, modifier = Modifier.width(36.dp))
                }
                SettingToggleRow("Sound Effects", s.sfxEnabled) { v -> onUpdateSettings { it.copy(sfxEnabled = v) } }
                Row(verticalAlignment = Alignment.CenterVertically) {
                    Text("SFX Vol", color = ZyntraColors.TextMuted, fontSize = 11.sp, modifier = Modifier.width(68.dp))
                    Slider(
                        value = s.sfxVolume,
                        onValueChange = { v -> onUpdateSettings { it.copy(sfxVolume = v) } },
                        colors = SliderDefaults.colors(thumbColor = ZyntraColors.Cyan, activeTrackColor = ZyntraColors.Cyan),
                        modifier = Modifier.weight(1f)
                    )
                    Text("${(s.sfxVolume * 100).toInt()}%", color = Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold, modifier = Modifier.width(36.dp))
                }
            }

            SettingsCard {
                SettingToggleRow("Haptic Vibration", s.hapticsEnabled) { v -> onUpdateSettings { it.copy(hapticsEnabled = v) } }
                SettingToggleRow("Notifications", s.notificationsEnabled) { v -> onUpdateSettings { it.copy(notificationsEnabled = v) } }
                SettingToggleRow("Personalized Ads Consent", s.consentGranted) { v -> onUpdateSettings { it.copy(consentGranted = v) } }
            }

            SettingsCard {
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                    Text("Graphics", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp)) {
                        listOf("Low", "Balanced", "High").forEach { q ->
                            val active = s.graphicsQuality == q
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(8.dp))
                                    .background(if (active) ZyntraColors.Gold else Color(0xFF281F4A))
                                    .clickable { onUpdateSettings { it.copy(graphicsQuality = q) } }
                                    .padding(horizontal = 10.dp, vertical = 5.dp)
                            ) {
                                Text(q, color = if (active) Color(0xFF1F1302) else Color.White, fontSize = 11.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                    }
                }
                Spacer(Modifier.height(10.dp))
                Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
                    Text("Language", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 13.sp)
                    Box(
                        modifier = Modifier
                            .clip(RoundedCornerShape(8.dp))
                            .background(ZyntraColors.Cyan)
                            .padding(horizontal = 12.dp, vertical = 5.dp)
                    ) {
                        Text("English", color = Color(0xFF04222B), fontWeight = FontWeight.ExtraBold, fontSize = 12.sp)
                    }
                }
            }

            SettingsCard {
                Text("App Permissions (Android)", color = ZyntraColors.Gold, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                Spacer(Modifier.height(4.dp))
                Text(
                    "Uses the privacy-friendly Android Photo Picker when you choose a custom logo (no broad storage access required), Internet for optional Start.io advertising, and local on-device storage so all 21 puzzles play offline.",
                    color = ZyntraColors.TextMuted,
                    fontSize = 11.sp
                )
            }

            SettingsCard {
                Text("About Zyntra Puzzles", color = ZyntraColors.Gold, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                Text("Version : 1.0.2", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Text("Dev : BRS Gaming Studio", color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
                Text("Email : teamjsrofficial517@gmail.com", color = ZyntraColors.Cyan, fontSize = 12.sp)
            }

            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                LegalChip("Privacy Policy", Modifier.weight(1f)) { onOpenLegal(LegalType.PRIVACY) }
                LegalChip("Terms & Conditions", Modifier.weight(1f)) { onOpenLegal(LegalType.TERMS) }
            }
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.fillMaxWidth()) {
                LegalChip("Help & Support", Modifier.weight(1f)) { onOpenLegal(LegalType.HELP) }
                LegalChip("About Us", Modifier.weight(1f)) { onOpenLegal(LegalType.ABOUT) }
            }

            GlossyButton(
                text = "Reset Saved Progress",
                onClick = { showResetConfirm = true },
                topColor = Color(0xFFBE123C),
                bottomColor = Color(0xFF881337),
                textColor = Color.White,
                modifier = Modifier.fillMaxWidth()
            )
            Text(
                "© 2026 BRS Gaming Studio. All rights reserved.",
                color = ZyntraColors.TextMuted,
                fontSize = 10.sp,
                modifier = Modifier.align(Alignment.CenterHorizontally)
            )
        }
    }
    }

    if (showResetConfirm) {
        AlertDialog(
            onDismissRequest = { showResetConfirm = false },
            containerColor = Color(0xFF1A1238),
            title = { Text("Reset All Progress?", color = Color.White, fontWeight = FontWeight.Bold) },
            text = { Text("This clears coins, levels, unlocked themes, and settings on this device.", color = ZyntraColors.TextMuted) },
            confirmButton = {
                TextButton(onClick = {
                    showResetConfirm = false
                    onResetProgress()
                }) {
                    Text("Reset", color = ZyntraColors.Rose, fontWeight = FontWeight.ExtraBold)
                }
            },
            dismissButton = {
                TextButton(onClick = { showResetConfirm = false }) {
                    Text("Cancel", color = ZyntraColors.Cyan)
                }
            }
        )
    }
}

@Composable
private fun SettingsCard(content: @Composable () -> Unit) {
    Column(
        modifier = Modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(18.dp))
            .background(Color(0xFF1B133A))
            .border(1.dp, ZyntraColors.Border, RoundedCornerShape(18.dp))
            .padding(14.dp)
    ) {
        content()
    }
}

@Composable
private fun SettingToggleRow(label: String, checked: Boolean, onChange: (Boolean) -> Unit) {
    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.SpaceBetween, modifier = Modifier.fillMaxWidth()) {
        Text(label, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 13.sp)
        Switch(
            checked = checked,
            onCheckedChange = onChange,
            colors = SwitchDefaults.colors(checkedThumbColor = Color.White, checkedTrackColor = ZyntraColors.Emerald)
        )
    }
}

@Composable
private fun LegalChip(label: String, modifier: Modifier = Modifier, onClick: () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(Color(0xFF1B133A))
            .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
            .clickable(onClick = onClick)
            .padding(vertical = 12.dp)
    ) {
        Text(label, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
    }
}

@Composable
fun LegalScreen(
    type: LegalType,
    coins: Int,
    diamonds: Int,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit
) {
    val body = when (type) {
        LegalType.PRIVACY -> "Zyntra Puzzles (by BRS Gaming Studio) stores your game progress, coins, unlocked themes, custom logo, and preferences locally on your device. No account login is required.\n\nAdvertising SDK (Start.io): This app integrates the Start.io (formerly StartApp) SDK to display Banner, Interstitial, and optional Rewarded Video advertisements. When online, Start.io may collect device information, Android Advertising ID (AAID), IP-derived approximate location, and ad interaction metrics in accordance with Start.io's privacy policy (https://www.start.io/policy/privacy-policy/). You can manage ad consent in Settings.\n\nOffline Gameplay: All 21 puzzle games and saved progress work offline without blocking gameplay. Internet is only required when loading optional ads.\n\nSupport & Privacy Requests: teamjsrofficial517@gmail.com"
        LegalType.TERMS -> "Zyntra Puzzles is a free-to-play 21-game puzzle collection created by BRS Gaming Studio. Virtual coins, gems, stars, and boosters have no real-world monetary value and cannot be exchanged for cash. Optional rewarded ads grant bonuses only after full ad completion."
        LegalType.HELP -> "Need help? All puzzles can be played offline anytime. Rewarded ads depend on live network availability and Start.io ad fill. If an ad is not available right now, please retry shortly while continuing to play normally. Use Profile → Upload From Device to pick a custom emblem. Support: teamjsrofficial517@gmail.com"
        LegalType.ABOUT -> "Zyntra Puzzles — Native Android Edition (v1.0.2)\nPlay • Solve • Unlock • Explore\n\nFeatures 21 native puzzle games including Arrow Puzzle (3 lives, Easy→Expert), drag-and-drop Block Puzzle with XP progression, Water Sort (520 levels), daily rewards, theme unlocks, offline gameplay, and Start.io advertising.\n\nDeveloper: BRS Gaming Studio\nEmail: teamjsrofficial517@gmail.com"
    }

    AnimatedZyntraBackground(topColor = Color(0xFF1B1140), bottomColor = Color(0xFF080512)) {
    Column(
        modifier = Modifier.fillMaxSize()
    ) {
        SubScreenHeader(type.title, coins, diamonds, onBack, onOpenCoins, onOpenDiamonds)
        Column(
            modifier = Modifier
                .padding(14.dp)
                .clip(RoundedCornerShape(18.dp))
                .background(Color(0xFF1B133A))
                .border(1.dp, ZyntraColors.Border, RoundedCornerShape(18.dp))
                .padding(18.dp)
        ) {
            Text(body, color = ZyntraColors.TextMuted, fontSize = 13.sp, lineHeight = 20.sp)
        }
    }
    }
}

@Composable
private fun ProfileStatBox(label: String, value: String, accent: Color, modifier: Modifier = Modifier) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        modifier = modifier
            .clip(RoundedCornerShape(12.dp))
            .background(Color(0xFF130D2B))
            .border(1.dp, accent.copy(alpha = 0.4f), RoundedCornerShape(12.dp))
            .padding(vertical = 8.dp, horizontal = 4.dp)
    ) {
        Text(value, color = accent, fontWeight = FontWeight.Black, fontSize = 15.sp)
        Text(label, color = ZyntraColors.TextMuted, fontSize = 10.sp, fontWeight = FontWeight.SemiBold)
    }
}
