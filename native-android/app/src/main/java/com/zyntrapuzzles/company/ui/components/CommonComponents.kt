package com.zyntrapuzzles.company.ui.components

import android.graphics.BitmapFactory
import androidx.compose.animation.core.animateFloatAsState
import androidx.compose.animation.core.spring
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.interaction.MutableInteractionSource
import androidx.compose.foundation.interaction.collectIsPressedAsState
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
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.CardGiftcard
import androidx.compose.material.icons.filled.Diamond
import androidx.compose.material.icons.filled.MonetizationOn
import androidx.compose.material.icons.filled.PlayArrow
import androidx.compose.material.icons.filled.Star
import androidx.compose.material.icons.filled.WifiOff
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.DisposableEffect
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.clip
import androidx.compose.ui.draw.scale
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.asImageBitmap
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.painterResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.style.TextAlign
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import androidx.compose.ui.viewinterop.AndroidView
import androidx.compose.ui.window.Dialog
import com.startapp.sdk.ads.banner.Banner
import com.zyntrapuzzles.company.BuildConfig
import com.zyntrapuzzles.company.R
import com.zyntrapuzzles.company.data.AdManager
import com.zyntrapuzzles.company.model.ToastNotice
import com.zyntrapuzzles.company.model.VictoryPayload
import com.zyntrapuzzles.company.ui.theme.ZyntraColors
import java.io.File

@Composable
fun ZyntraLogoImage(
    customLogoPath: String,
    modifier: Modifier = Modifier,
    fallbackRes: Int = R.drawable.zyntra_crown_icon
) {
    val customBitmap = remember(customLogoPath) {
        if (customLogoPath.isNotBlank() && File(customLogoPath).exists()) {
            runCatching { BitmapFactory.decodeFile(customLogoPath)?.asImageBitmap() }.getOrNull()
        } else null
    }
    if (customBitmap != null) {
        Image(
            bitmap = customBitmap,
            contentDescription = "Zyntra Puzzles Logo",
            contentScale = ContentScale.Crop,
            modifier = modifier
        )
    } else {
        Image(
            painter = painterResource(id = fallbackRes),
            contentDescription = "Zyntra Puzzles Logo",
            contentScale = ContentScale.Crop,
            modifier = modifier
        )
    }
}

@Composable
fun GlossyButton(
    text: String,
    onClick: () -> Unit,
    modifier: Modifier = Modifier,
    topColor: Color = Color(0xFF4ADE80),
    bottomColor: Color = Color(0xFF047857),
    textColor: Color = Color(0xFF022C22),
    borderColor: Color = Color(0x99FFFFFF),
    height: Dp = 48.dp,
    enabled: Boolean = true,
    content: (@Composable () -> Unit)? = null
) {
    val interactionSource = remember { MutableInteractionSource() }
    val pressed by interactionSource.collectIsPressedAsState()
    val scale by animateFloatAsState(
        targetValue = if (pressed && enabled) 0.94f else 1f,
        animationSpec = spring(dampingRatio = 0.5f, stiffness = 500f),
        label = "btnScale"
    )
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .scale(scale)
            .height(height)
            .clip(RoundedCornerShape(16.dp))
            .background(
                Brush.verticalGradient(
                    if (enabled) listOf(topColor, bottomColor)
                    else listOf(Color(0xFF334155), Color(0xFF1E293B))
                )
            )
            .border(1.5.dp, if (enabled) borderColor else Color(0x33FFFFFF), RoundedCornerShape(16.dp))
            .clickable(
                enabled = enabled,
                interactionSource = interactionSource,
                indication = null,
                onClick = onClick
            )
            .padding(horizontal = 12.dp)
    ) {
        if (content != null) {
            content()
        } else {
            Text(
                text = text,
                color = if (enabled) textColor else Color(0xFF94A3B8),
                fontWeight = FontWeight.ExtraBold,
                fontSize = 14.sp,
                maxLines = 1,
                overflow = TextOverflow.Ellipsis
            )
        }
    }
}

@Composable
fun SubScreenHeader(
    title: String,
    coins: Int,
    diamonds: Int,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .fillMaxWidth()
            .padding(horizontal = 12.dp, vertical = 10.dp)
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(40.dp)
                .clip(RoundedCornerShape(12.dp))
                .background(ZyntraColors.SurfaceSoft)
                .border(1.dp, ZyntraColors.Border, RoundedCornerShape(12.dp))
                .clickable(onClick = onBack)
        ) {
            Icon(Icons.AutoMirrored.Filled.ArrowBack, contentDescription = "Back", tint = Color.White)
        }
        Spacer(Modifier.width(10.dp))
        Text(
            text = title,
            color = Color.White,
            fontWeight = FontWeight.ExtraBold,
            fontSize = 19.sp,
            modifier = Modifier.weight(1f),
            maxLines = 1,
            overflow = TextOverflow.Ellipsis
        )
        CurrencyPill(coins, ZyntraColors.Gold, onOpenCoins) {
            Icon(Icons.Filled.MonetizationOn, null, tint = ZyntraColors.Gold, modifier = Modifier.size(16.dp))
        }
        Spacer(Modifier.width(6.dp))
        CurrencyPill(diamonds, ZyntraColors.Cyan, onOpenDiamonds) {
            Icon(Icons.Filled.Diamond, null, tint = ZyntraColors.Cyan, modifier = Modifier.size(16.dp))
        }
    }
}

@Composable
fun CurrencyPill(
    amount: Int,
    accent: Color,
    onClick: () -> Unit,
    icon: @Composable () -> Unit
) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .clip(RoundedCornerShape(20.dp))
            .background(Color(0xDD140D2A))
            .border(1.dp, accent.copy(alpha = 0.6f), RoundedCornerShape(20.dp))
            .clickable(onClick = onClick)
            .padding(start = 8.dp, end = 4.dp, top = 4.dp, bottom = 4.dp)
    ) {
        icon()
        Spacer(Modifier.width(4.dp))
        Text(amount.toString(), color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp)
        Spacer(Modifier.width(4.dp))
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(18.dp)
                .clip(CircleShape)
                .background(accent)
        ) {
            Icon(Icons.Filled.Add, null, tint = Color(0xFF0A0618), modifier = Modifier.size(13.dp))
        }
    }
}

@Composable
fun RealAdMobBanner(modifier: Modifier = Modifier) {
    val context = LocalContext.current
    val sdkReady by AdManager.sdkReady.collectAsState()
    val online by AdManager.online.collectAsState()
    val reloadTick by AdManager.bannerReloadTick.collectAsState()
    var adLoaded by remember { mutableStateOf(false) }
    var bannerCollapsed by remember { mutableStateOf(false) }
    var failedAttempts by remember { mutableStateOf(0) }

    val banner = remember(context) {
        Banner(context).apply {
            layoutParams = android.view.ViewGroup.LayoutParams(
                android.view.ViewGroup.LayoutParams.MATCH_PARENT,
                android.view.ViewGroup.LayoutParams.WRAP_CONTENT
            )
            setBannerListener(object : com.startapp.sdk.ads.banner.BannerListener {
                override fun onReceiveAd(p0: android.view.View) {
                    adLoaded = true
                    bannerCollapsed = false
                    failedAttempts = 0
                    AdManager.setBannerStatus("Live")
                }

                override fun onFailedToReceiveAd(p0: android.view.View?) {
                    adLoaded = false
                    failedAttempts += 1
                    if (failedAttempts >= 3) {
                        bannerCollapsed = true
                    }
                    AdManager.setBannerStatus("No Fill")
                }

                override fun onImpression(p0: android.view.View) {}

                override fun onClick(p0: android.view.View) {}
            })
        }
    }

    LaunchedEffect(sdkReady, online, reloadTick) {
        if (!online) {
            adLoaded = false
            bannerCollapsed = true
            failedAttempts = 0
            AdManager.setBannerStatus("No Internet")
        } else if (sdkReady) {
            bannerCollapsed = false
            failedAttempts = 0
            AdManager.setBannerStatus("Loading...")
            kotlinx.coroutines.delay(150L)
            runCatching { banner.loadAd() }
                .onFailure {
                    adLoaded = false
                    bannerCollapsed = true
                    AdManager.setBannerStatus("Load Error")
                }
        } else {
            AdManager.setBannerStatus("Waiting...")
        }
    }

    LaunchedEffect(failedAttempts, sdkReady, online) {
        if (sdkReady && online && !adLoaded && failedAttempts in 1..2) {
            kotlinx.coroutines.delay(12_000L)
            if (online && sdkReady && !adLoaded) {
                AdManager.setBannerStatus("Retrying...")
                runCatching { banner.loadAd() }
            }
        }
    }

    val showSlot = sdkReady && online && !bannerCollapsed
    Box(
        contentAlignment = Alignment.Center,
        modifier = if (showSlot) {
            modifier
                .fillMaxWidth()
                .height(54.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(if (adLoaded) Color(0xFF0E0A1F) else Color(0x660E0A1F))
        } else {
            modifier
                .fillMaxWidth()
                .height(0.dp)
        }
    ) {
        if (sdkReady && online && !bannerCollapsed) {
            AndroidView(
                factory = { banner },
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}

@Composable
fun AdBannerCard(
    placement: String,
    onWatchAd: () -> Unit,
    modifier: Modifier = Modifier
) {
    val rewardedStatus by AdManager.rewardedStatus.collectAsState()
    val online by AdManager.online.collectAsState()
    val statusLine = when {
        !online -> "Internet required to load rewarded ads"
        rewardedStatus == "Ready" -> "Production ad ready · Earn +30 Coins"
        rewardedStatus == "Loading..." -> "Loading rewarded ad... (+30 Coins)"
        rewardedStatus == "No Fill" || rewardedStatus == "Not Available" -> "No ad available right now · Tap to retry"
        else -> "Optional rewarded ad · Earn +30 Coins"
    }
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = modifier
            .fillMaxWidth()
            .clip(RoundedCornerShape(16.dp))
            .background(
                Brush.horizontalGradient(listOf(Color(0xFF1F1646), Color(0xFF0E2340)))
            )
            .border(1.dp, ZyntraColors.Gold.copy(alpha = 0.55f), RoundedCornerShape(16.dp))
            .padding(horizontal = 10.dp, vertical = 7.dp)
    ) {
        Box(
            contentAlignment = Alignment.Center,
            modifier = Modifier
                .size(34.dp)
                .clip(RoundedCornerShape(10.dp))
                .background(Brush.verticalGradient(listOf(Color(0xFFFBBF24), Color(0xFFEA580C))))
        ) {
            Icon(Icons.Filled.CardGiftcard, null, tint = Color(0xFF1F1302), modifier = Modifier.size(19.dp))
        }
        Spacer(Modifier.width(10.dp))
        Column(modifier = Modifier.weight(1f)) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(4.dp))
                        .background(ZyntraColors.Gold)
                        .padding(horizontal = 5.dp, vertical = 1.dp)
                ) {
                    Text("AD", color = Color(0xFF1F1302), fontWeight = FontWeight.Black, fontSize = 9.sp)
                }
                Spacer(Modifier.width(6.dp))
                Text(placement, color = Color.White, fontWeight = FontWeight.Bold, fontSize = 12.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
            }
            Text(statusLine, color = ZyntraColors.TextMuted, fontSize = 10.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
        }
        Spacer(Modifier.width(8.dp))
        GlossyButton(
            text = "+30",
            onClick = onWatchAd,
            topColor = Color(0xFFFDE047),
            bottomColor = Color(0xFFD97706),
            textColor = Color(0xFF1F1302),
            height = 34.dp,
            modifier = Modifier.width(68.dp)
        ) {
            Row(verticalAlignment = Alignment.CenterVertically) {
                Icon(Icons.Filled.PlayArrow, null, tint = Color(0xFF1F1302), modifier = Modifier.size(14.dp))
                Text("+30", color = Color(0xFF1F1302), fontWeight = FontWeight.Black, fontSize = 12.sp)
            }
        }
    }
}

@Composable
fun AdCornerBadge(label: String = "AD", bgColor: Color = ZyntraColors.Gold, textColor: Color = Color(0xFF0F172A)) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        modifier = Modifier
            .clip(RoundedCornerShape(8.dp))
            .background(bgColor)
            .border(1.dp, Color(0xCC0F172A), RoundedCornerShape(8.dp))
            .padding(horizontal = 5.dp, vertical = 1.dp)
    ) {
        Icon(Icons.Filled.PlayArrow, null, tint = textColor, modifier = Modifier.size(9.dp))
        Text(label, color = textColor, fontWeight = FontWeight.Black, fontSize = 8.sp)
    }
}

@Composable
fun VictoryDialog(
    payload: VictoryPayload,
    onClaim2x: () -> Unit,
    onClaim3x: () -> Unit,
    onNextStage: () -> Unit,
    onHome: () -> Unit
) {
    var celebrate by remember(payload.title, payload.stage) { mutableStateOf(false) }
    LaunchedEffect(payload.title, payload.stage) { celebrate = true }
    val starPop by animateFloatAsState(
        targetValue = if (celebrate) 1f else 0.45f,
        animationSpec = spring(dampingRatio = 0.45f, stiffness = 280f),
        label = "victoryPop"
    )
    Dialog(onDismissRequest = onHome) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(26.dp))
                .background(Brush.verticalGradient(listOf(Color(0xFF2B1B5A), Color(0xFF120B2B))))
                .border(2.dp, ZyntraColors.Gold, RoundedCornerShape(26.dp))
                .padding(20.dp)
        ) {
            Row(horizontalArrangement = Arrangement.spacedBy(8.dp), modifier = Modifier.scale(starPop)) {
                repeat(3) { i ->
                    Icon(
                        Icons.Filled.Star,
                        null,
                        tint = if (i < payload.stars) ZyntraColors.Gold else Color(0x33FFFFFF),
                        modifier = Modifier.size(if (i == 1) 46.dp else 34.dp)
                    )
                }
            }
            Spacer(Modifier.height(10.dp))
            Text(payload.title, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 19.sp, textAlign = TextAlign.Center)
            Spacer(Modifier.height(6.dp))
            Text("Score: ${payload.score}  ·  Best: ${payload.bestScore}", color = ZyntraColors.Cyan, fontWeight = FontWeight.Bold, fontSize = 13.sp)
            Spacer(Modifier.height(10.dp))
            Row(horizontalArrangement = Arrangement.spacedBy(10.dp), modifier = Modifier.scale(starPop)) {
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0x33FBBF24))
                        .border(1.dp, ZyntraColors.Gold.copy(alpha = 0.7f), RoundedCornerShape(10.dp))
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text("+${payload.coinsEarned} Coins", color = ZyntraColors.Gold, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                }
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(10.dp))
                        .background(Color(0x3310B981))
                        .border(1.dp, ZyntraColors.EmeraldLight.copy(alpha = 0.7f), RoundedCornerShape(10.dp))
                        .padding(horizontal = 10.dp, vertical = 4.dp)
                ) {
                    Text("+${payload.xpEarned} XP", color = ZyntraColors.EmeraldLight, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                }
            }
            Spacer(Modifier.height(14.dp))
            if (!payload.bonusClaimed) {
                Row(modifier = Modifier.fillMaxWidth(), horizontalArrangement = Arrangement.spacedBy(8.dp)) {
                    GlossyButton(
                        text = "2X (1 AD)",
                        onClick = onClaim2x,
                        topColor = Color(0xFF38BDF8),
                        bottomColor = Color(0xFF0369A1),
                        textColor = Color.White,
                        height = 44.dp,
                        modifier = Modifier.weight(1f)
                    )
                    GlossyButton(
                        text = "3X (${payload.tripleAdsWatched}/2 AD)",
                        onClick = onClaim3x,
                        topColor = Color(0xFFFDE047),
                        bottomColor = Color(0xFFD97706),
                        textColor = Color(0xFF1F1302),
                        height = 44.dp,
                        modifier = Modifier.weight(1f)
                    )
                }
                Spacer(Modifier.height(10.dp))
            } else {
                Text("Bonus Claimed!", color = ZyntraColors.EmeraldLight, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp)
                Spacer(Modifier.height(8.dp))
            }
            if (payload.hasNextStage) {
                GlossyButton(
                    text = "NEXT LEVEL",
                    onClick = onNextStage,
                    modifier = Modifier.fillMaxWidth()
                )
                Spacer(Modifier.height(8.dp))
            }
            TextButton(onClick = onHome) {
                Text("Back to Home", color = ZyntraColors.TextMuted, fontWeight = FontWeight.Bold)
            }
        }
    }
}

@Composable
fun ExitConfirmDialog(onDismiss: () -> Unit, onExit: () -> Unit) {
    AlertDialog(
        onDismissRequest = onDismiss,
        containerColor = Color(0xFF1A1238),
        title = { Text("Exit Zyntra Puzzles?", color = Color.White, fontWeight = FontWeight.Bold) },
        text = { Text("Your progress is saved locally on this device.", color = ZyntraColors.TextMuted) },
        confirmButton = {
            Button(
                onClick = onExit,
                colors = ButtonDefaults.buttonColors(containerColor = ZyntraColors.Rose),
                contentPadding = PaddingValues(horizontal = 16.dp, vertical = 8.dp)
            ) {
                Text("Exit", color = Color.White, fontWeight = FontWeight.Bold)
            }
        },
        dismissButton = {
            TextButton(onClick = onDismiss) {
                Text("Stay", color = ZyntraColors.Cyan, fontWeight = FontWeight.Bold)
            }
        }
    )
}

@Composable
fun ToastOverlay(toasts: List<ToastNotice>, modifier: Modifier = Modifier) {
    Column(
        horizontalAlignment = Alignment.CenterHorizontally,
        verticalArrangement = Arrangement.spacedBy(6.dp),
        modifier = modifier
            .fillMaxWidth()
            .padding(top = 56.dp, start = 16.dp, end = 16.dp)
    ) {
        toasts.forEach { t ->
            Column(
                horizontalAlignment = Alignment.CenterHorizontally,
                modifier = Modifier
                    .clip(RoundedCornerShape(14.dp))
                    .background(if (t.isError) Color(0xEE7F1D1D) else Color(0xEE1E1B4B))
                    .border(1.dp, if (t.isError) ZyntraColors.Rose else ZyntraColors.Gold, RoundedCornerShape(14.dp))
                    .padding(horizontal = 14.dp, vertical = 8.dp)
            ) {
                Text(t.title, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 13.sp, textAlign = TextAlign.Center)
                if (t.subtitle.isNotBlank()) {
                    Text(t.subtitle, color = ZyntraColors.TextMuted, fontSize = 11.sp, textAlign = TextAlign.Center)
                }
            }
        }
    }
}

@Composable
fun NoInternetOverlay(onRetry: () -> Unit) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = Modifier
            .fillMaxSize()
            .background(Color(0xF0080512))
            .clickable(
                interactionSource = remember { MutableInteractionSource() },
                indication = null,
                onClick = {}
            )
            .padding(24.dp)
    ) {
        Column(
            horizontalAlignment = Alignment.CenterHorizontally,
            modifier = Modifier
                .fillMaxWidth()
                .clip(RoundedCornerShape(26.dp))
                .background(Brush.verticalGradient(listOf(Color(0xFF2B1B5A), Color(0xFF120B2B))))
                .border(2.dp, ZyntraColors.Rose, RoundedCornerShape(26.dp))
                .padding(24.dp)
        ) {
            Box(
                contentAlignment = Alignment.Center,
                modifier = Modifier
                    .size(70.dp)
                    .clip(CircleShape)
                    .background(ZyntraColors.Rose.copy(alpha = 0.2f))
                    .border(2.dp, ZyntraColors.Rose, CircleShape)
            ) {
                Icon(
                    Icons.Filled.WifiOff,
                    contentDescription = "No Internet",
                    tint = ZyntraColors.Rose,
                    modifier = Modifier.size(36.dp)
                )
            }
            Spacer(Modifier.height(16.dp))
            Text(
                "No Internet Connection",
                color = Color.White,
                fontWeight = FontWeight.Black,
                fontSize = 20.sp,
                textAlign = TextAlign.Center
            )
            Spacer(Modifier.height(8.dp))
            Text(
                "Please turn ON Mobile Data or Wi-Fi to continue playing Zyntra Puzzles.",
                color = ZyntraColors.TextMuted,
                fontSize = 13.sp,
                textAlign = TextAlign.Center,
                lineHeight = 19.sp
            )
            Spacer(Modifier.height(18.dp))
            GlossyButton(
                text = "CHECK CONNECTION",
                onClick = onRetry,
                topColor = Color(0xFF38BDF8),
                bottomColor = Color(0xFF0369A1),
                textColor = Color.White,
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}
