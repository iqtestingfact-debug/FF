package com.zyntrapuzzles.company.ui.screens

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
import androidx.compose.foundation.lazy.grid.GridCells
import androidx.compose.foundation.lazy.grid.LazyVerticalGrid
import androidx.compose.foundation.lazy.grid.items
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Check
import androidx.compose.material.icons.filled.Search
import androidx.compose.material.icons.filled.Shuffle
import androidx.compose.material.icons.filled.Star
import androidx.compose.material3.Icon
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.OutlinedTextFieldDefaults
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
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.unit.dp
import androidx.compose.ui.unit.sp
import com.zyntrapuzzles.company.data.GameCatalog
import com.zyntrapuzzles.company.logic.EconomyLogic
import com.zyntrapuzzles.company.logic.TOTAL_WATER_SORT_LEVELS
import com.zyntrapuzzles.company.logic.WaterSortLogic
import com.zyntrapuzzles.company.model.GameId
import com.zyntrapuzzles.company.model.PersistedState
import com.zyntrapuzzles.company.ui.components.AnimatedZyntraBackground
import com.zyntrapuzzles.company.ui.components.GameArtworkIcon
import com.zyntrapuzzles.company.ui.components.GlossyButton
import com.zyntrapuzzles.company.ui.components.RealAdMobBanner
import com.zyntrapuzzles.company.ui.components.SubScreenHeader
import com.zyntrapuzzles.company.ui.theme.ZyntraColors

@Composable
fun GameMarketScreen(
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onSelectGame: (GameId) -> Unit,
    onPlayGame: (GameId, Int) -> Unit
) {
    var query by remember { mutableStateOf("") }
    var category by remember { mutableStateOf("All") }

    val filtered = remember(query, category) {
        GameCatalog.GAMES.filter { g ->
            val catOk = when (category) {
                "All" -> true
                "New" -> g.isNew
                else -> g.category.equals(category, ignoreCase = true)
            }
            val qOk = query.isBlank() || g.name.contains(query, true) || g.tagline.contains(query, true)
            catOk && qOk
        }
    }

    AnimatedZyntraBackground(topColor = Color(0xFF19103D), bottomColor = Color(0xFF080512)) {
    Column(
        modifier = Modifier.fillMaxSize()
    ) {
        SubScreenHeader("Game Market (${state.playedGames.size}/21 Tried)", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)

        OutlinedTextField(
            value = query,
            onValueChange = { query = it },
            leadingIcon = { Icon(Icons.Filled.Search, null, tint = ZyntraColors.Cyan) },
            placeholder = { Text("Search puzzles...", color = Color(0xFF94A3B8)) },
            singleLine = true,
            colors = OutlinedTextFieldDefaults.colors(
                focusedBorderColor = ZyntraColors.Cyan,
                unfocusedBorderColor = ZyntraColors.Border,
                focusedTextColor = Color.White,
                unfocusedTextColor = Color.White,
                focusedContainerColor = Color(0xFF161032),
                unfocusedContainerColor = Color(0xFF161032)
            ),
            shape = RoundedCornerShape(14.dp),
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 12.dp)
        )

        Spacer(Modifier.height(8.dp))
        Row(
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 12.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(4.dp),
                modifier = Modifier
                    .clip(RoundedCornerShape(18.dp))
                    .background(Brush.horizontalGradient(listOf(Color(0xFF10B981), Color(0xFF06B6D4))))
                    .border(1.dp, Color.White.copy(alpha = 0.7f), RoundedCornerShape(18.dp))
                    .clickable {
                        val pick = (if (filtered.isNotEmpty()) filtered else GameCatalog.GAMES).random()
                        val stg = when (pick.id) {
                            GameId.ARROW_PUZZLE -> state.currentArrowStage
                            GameId.BLOCK -> state.currentBlockStage
                            GameId.WATER_SORT -> state.currentWaterSortLevel
                            else -> (state.stageProgress[pick.id]?.keys?.maxOrNull() ?: 1)
                        }
                        onPlayGame(pick.id, stg)
                    }
                    .padding(horizontal = 12.dp, vertical = 7.dp)
            ) {
                Icon(Icons.Filled.Shuffle, null, tint = Color(0xFF04222B), modifier = Modifier.size(13.dp))
                Text("Random", color = Color(0xFF04222B), fontWeight = FontWeight.Black, fontSize = 12.sp)
            }
            GameCatalog.CATEGORIES.forEach { cat ->
                val active = cat == category
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(18.dp))
                        .background(if (active) ZyntraColors.Gold else Color(0xFF1E1642))
                        .border(1.dp, if (active) Color.White else ZyntraColors.Border, RoundedCornerShape(18.dp))
                        .clickable { category = cat }
                        .padding(horizontal = 14.dp, vertical = 7.dp)
                ) {
                    Text(
                        cat,
                        color = if (active) Color(0xFF1F1302) else Color.White,
                        fontWeight = FontWeight.ExtraBold,
                        fontSize = 12.sp
                    )
                }
            }
        }

        Spacer(Modifier.height(8.dp))
        LazyVerticalGrid(
            columns = GridCells.Fixed(2),
            contentPadding = PaddingValues(12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(filtered, key = { it.id.id }) { game ->
                val best = state.bestScores[game.id] ?: 0
                val isSelected = state.selectedGameId == game.id
                val stage = when (game.id) {
                    GameId.ARROW_PUZZLE -> state.currentArrowStage
                    GameId.BLOCK -> state.currentBlockStage
                    GameId.WATER_SORT -> state.currentWaterSortLevel
                    else -> (state.stageProgress[game.id]?.keys?.maxOrNull() ?: 1)
                }
                Column(
                    modifier = Modifier
                        .clip(RoundedCornerShape(18.dp))
                        .background(Brush.verticalGradient(listOf(Color(game.topBgHex), Color(game.bottomBgHex))))
                        .border(
                            width = if (isSelected) 2.2.dp else 1.5.dp,
                            color = if (isSelected) ZyntraColors.Gold else Color(game.accentHex).copy(alpha = 0.6f),
                            shape = RoundedCornerShape(18.dp)
                        )
                        .clickable { onPlayGame(game.id, stage) }
                        .padding(11.dp)
                ) {
                    Row(
                        verticalAlignment = Alignment.CenterVertically,
                        horizontalArrangement = Arrangement.SpaceBetween,
                        modifier = Modifier.fillMaxWidth()
                    ) {
                        GameArtworkIcon(
                            gameId = game.id,
                            accentColor = Color(game.accentHex),
                            modifier = Modifier.size(46.dp)
                        )
                        Column(horizontalAlignment = Alignment.End, verticalArrangement = Arrangement.spacedBy(4.dp)) {
                            if (isSelected) {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(ZyntraColors.Gold)
                                        .padding(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text("HOME", color = Color(0xFF1F1302), fontWeight = FontWeight.Black, fontSize = 8.sp)
                                }
                            } else if (game.isNew) {
                                Box(
                                    modifier = Modifier
                                        .clip(RoundedCornerShape(6.dp))
                                        .background(ZyntraColors.Rose)
                                        .padding(horizontal = 6.dp, vertical = 2.dp)
                                ) {
                                    Text("NEW", color = Color.White, fontWeight = FontWeight.Black, fontSize = 8.sp)
                                }
                            }
                            Box(
                                modifier = Modifier
                                    .clip(RoundedCornerShape(6.dp))
                                    .background(Color(game.accentHex).copy(alpha = 0.22f))
                                    .padding(horizontal = 6.dp, vertical = 2.dp)
                            ) {
                                Text(
                                    if (game.id == GameId.WATER_SORT || game.id == GameId.COLOR_SORT) "520 Lv" else game.defaultDifficulty,
                                    color = Color(game.accentHex),
                                    fontWeight = FontWeight.Bold,
                                    fontSize = 8.sp
                                )
                            }
                        }
                    }

                    Spacer(Modifier.height(8.dp))
                    Text(game.name, color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp, maxLines = 1, overflow = TextOverflow.Ellipsis)
                    Text(game.tagline, color = ZyntraColors.TextMuted, fontSize = 10.sp, maxLines = 2, lineHeight = 13.sp)
                    Spacer(Modifier.height(4.dp))
                    Text(
                        if (best > 0) "${game.category} · Best $best" else "${game.category} · +${game.baseCoinReward}c",
                        color = ZyntraColors.Gold,
                        fontSize = 9.sp,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(8.dp))
                    Row(horizontalArrangement = Arrangement.spacedBy(6.dp), modifier = Modifier.fillMaxWidth()) {
                        Box(
                            contentAlignment = Alignment.Center,
                            modifier = Modifier
                                .height(34.dp)
                                .clip(RoundedCornerShape(12.dp))
                                .background(if (isSelected) Color(0x44FBBF24) else Color(0x28FFFFFF))
                                .border(1.dp, if (isSelected) ZyntraColors.Gold else Color(0x44FFFFFF), RoundedCornerShape(12.dp))
                                .clickable { onSelectGame(game.id) }
                                .padding(horizontal = 8.dp)
                        ) {
                            if (isSelected) {
                                Icon(Icons.Filled.Check, contentDescription = "Selected", tint = ZyntraColors.Gold, modifier = Modifier.size(16.dp))
                            } else {
                                Text("Set", color = Color.White, fontSize = 10.sp, fontWeight = FontWeight.Bold)
                            }
                        }
                        GlossyButton(
                            text = "PLAY",
                            onClick = { onPlayGame(game.id, stage) },
                            height = 34.dp,
                            modifier = Modifier.weight(1f)
                        )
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
fun LevelsScreen(
    gameId: GameId,
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onSelectStage: (GameId, Int) -> Unit
) {
    val meta = GameCatalog.GAME_BY_ID[gameId]
    val stageMap = state.stageProgress[gameId].orEmpty()
    var page by remember { mutableIntStateOf(0) }
    var diffFilter by remember { mutableStateOf("All") }
    val pageSize = 20
    val baseStart = when (diffFilter) {
        "Easy" -> 1
        "Medium" -> 21
        "Hard" -> 61
        "Expert" -> 121
        else -> 1
    }
    val start = baseStart + page * pageSize
    val range = (start until start + pageSize).toList()

    AnimatedZyntraBackground(topColor = Color(0xFF19103D), bottomColor = Color(0xFF080512)) {
    Column(
        modifier = Modifier.fillMaxSize()
    ) {
        SubScreenHeader("${meta?.name ?: "Endless"} Levels ∞", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)

        Row(
            horizontalArrangement = Arrangement.spacedBy(6.dp),
            modifier = Modifier
                .horizontalScroll(rememberScrollState())
                .padding(horizontal = 14.dp, vertical = 4.dp)
        ) {
            listOf("All", "Easy", "Medium", "Hard", "Expert").forEach { df ->
                val active = diffFilter == df
                Box(
                    modifier = Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .background(if (active) ZyntraColors.Gold else Color(0xFF1E1642))
                        .border(1.dp, if (active) Color.White else ZyntraColors.Border, RoundedCornerShape(14.dp))
                        .clickable { diffFilter = df; page = 0 }
                        .padding(horizontal = 12.dp, vertical = 5.dp)
                ) {
                    Text(df, color = if (active) Color(0xFF1F1302) else Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 11.sp)
                }
            }
        }

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 14.dp, vertical = 6.dp)
        ) {
            GlossyButton(
                text = "Prev",
                enabled = page > 0,
                onClick = { page = (page - 1).coerceAtLeast(0) },
                topColor = Color(0xFF6366F1),
                bottomColor = Color(0xFF3730A3),
                textColor = Color.White,
                height = 36.dp,
                modifier = Modifier.width(84.dp)
            )
            Text(
                "Levels $start – ${start + pageSize - 1}",
                color = ZyntraColors.Gold,
                fontWeight = FontWeight.ExtraBold,
                fontSize = 14.sp
            )
            GlossyButton(
                text = "Next",
                onClick = { page++ },
                topColor = Color(0xFF6366F1),
                bottomColor = Color(0xFF3730A3),
                textColor = Color.White,
                height = 36.dp,
                modifier = Modifier.width(84.dp)
            )
        }

        LazyVerticalGrid(
            columns = GridCells.Fixed(4),
            contentPadding = PaddingValues(12.dp),
            verticalArrangement = Arrangement.spacedBy(10.dp),
            horizontalArrangement = Arrangement.spacedBy(10.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(range) { lvl ->
                val spec = EconomyLogic.generateEndlessLevel(lvl)
                val rec = stageMap[lvl]
                val stars = rec?.stars ?: 0
                val done = rec?.completed == true
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .clip(RoundedCornerShape(14.dp))
                        .background(
                            when {
                                done -> Brush.verticalGradient(listOf(Color(0xFF065F46), Color(0xFF064E3B)))
                                spec.milestoneLabel != null -> Brush.verticalGradient(listOf(Color(0xFF4C1D95), Color(0xFF1E1B4B)))
                                else -> Brush.verticalGradient(listOf(Color(0xFF253263), Color(0xFF141B38)))
                            }
                        )
                        .border(
                            1.5.dp,
                            when {
                                done -> ZyntraColors.EmeraldLight
                                spec.milestoneLabel != null -> ZyntraColors.Gold
                                else -> ZyntraColors.Cyan.copy(alpha = 0.45f)
                            },
                            RoundedCornerShape(14.dp)
                        )
                        .clickable { onSelectStage(gameId, lvl) }
                        .padding(vertical = 10.dp, horizontal = 4.dp)
                ) {
                    Row(verticalAlignment = Alignment.CenterVertically, horizontalArrangement = Arrangement.spacedBy(3.dp)) {
                        Text("$lvl", color = Color.White, fontWeight = FontWeight.Black, fontSize = 16.sp)
                        if (done) {
                            Icon(Icons.Filled.Check, null, tint = ZyntraColors.EmeraldLight, modifier = Modifier.size(12.dp))
                        }
                    }
                    Spacer(Modifier.height(3.dp))
                    Row {
                        repeat(3) { i ->
                            Icon(
                                Icons.Filled.Star,
                                null,
                                tint = if (i < stars) ZyntraColors.Gold else Color(0x44FFFFFF),
                                modifier = Modifier.size(12.dp)
                            )
                        }
                    }
                    Text(spec.difficulty, color = ZyntraColors.Cyan, fontSize = 8.sp, fontWeight = FontWeight.Bold)
                }
            }
        }
    }
    }
}

@Composable
fun WaterSortLevelsScreen(
    state: PersistedState,
    onBack: () -> Unit,
    onOpenCoins: () -> Unit,
    onOpenDiamonds: () -> Unit,
    onSelectLevel: (Int) -> Unit
) {
    val stageMap = state.stageProgress[GameId.WATER_SORT].orEmpty()
    val levels = remember { (1..TOTAL_WATER_SORT_LEVELS).toList() }

    AnimatedZyntraBackground(topColor = Color(0xFF0D2F42), bottomColor = Color(0xFF07131E)) {
    Column(
        modifier = Modifier.fillMaxSize()
    ) {
        SubScreenHeader("Water Sort (520 Levels)", state.coins, state.diamonds, onBack, onOpenCoins, onOpenDiamonds)
        LazyVerticalGrid(
            columns = GridCells.Fixed(5),
            contentPadding = PaddingValues(12.dp),
            verticalArrangement = Arrangement.spacedBy(8.dp),
            horizontalArrangement = Arrangement.spacedBy(8.dp),
            modifier = Modifier.weight(1f)
        ) {
            items(levels) { lvl ->
                val stars = stageMap[lvl]?.stars ?: 0
                val diff = WaterSortLogic.difficultyFor(lvl)
                Column(
                    horizontalAlignment = Alignment.CenterHorizontally,
                    modifier = Modifier
                        .clip(RoundedCornerShape(12.dp))
                        .background(if (stars > 0) Color(0xFF065F46) else Color(0xFF14354C))
                        .border(1.dp, if (lvl == state.currentWaterSortLevel) ZyntraColors.Gold else Color(0x4467E8F9), RoundedCornerShape(12.dp))
                        .clickable { onSelectLevel(lvl) }
                        .padding(vertical = 8.dp)
                ) {
                    Text("$lvl", color = Color.White, fontWeight = FontWeight.ExtraBold, fontSize = 14.sp)
                    Row {
                        repeat(3) { i ->
                            Icon(Icons.Filled.Star, null, tint = if (i < stars) ZyntraColors.Gold else Color(0x33FFFFFF), modifier = Modifier.size(10.dp))
                        }
                    }
                    Text(diff.take(3), color = ZyntraColors.Cyan, fontSize = 8.sp)
                }
            }
        }
    }
    }
}
