import React, { useMemo, useState } from 'react';
import { Check, Heart, Palette, Play, Search, X } from 'lucide-react';
import { GAME_ASSETS } from '../game/assets';
import { GAMES } from '../game/constants';
import { GAME_MARKET_DETAILS, GameCategoryTag, getCurrentLevelForGame } from '../game/gameSelection';
import { sfx } from '../game/sound';
import { useGameStore } from '../game/store';
import { GameId } from '../game/types';
import { AdBanner } from './AdBanner';
import { GameThumbArt } from './LogoAndIcons';
import { TopHud } from './TopHud';

interface MarketScreenProps {
  onBack: () => void;
  onPlayGame: (gameId: GameId) => void;
  onSelectForHome: (gameId: GameId) => void;
  onOpenThemeShop: (gameId: GameId) => void;
  onOpenCoins: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
}

type FilterOption = 'All' | 'Favorites' | 'Recent' | GameCategoryTag;

const FILTERS: FilterOption[] = [
  'All',
  'Favorites',
  'Recent',
  'Popular',
  'New Games',
  'Puzzle',
  'Logic',
  'Number',
  'Color',
  'Brain',
  'Strategy',
];

function heroArtForGame(gameId: GameId): string | null {
  if (gameId === 'block') return GAME_ASSETS.blockBg;
  return null;
}

export const MarketScreen: React.FC<MarketScreenProps> = ({
  onBack,
  onPlayGame,
  onSelectForHome,
  onOpenThemeShop,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state, toggleFavoriteGame } = useGameStore();
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState<FilterOption>('All');

  const favorites = state.favoriteGames ?? [];
  const recents = state.recentlyPlayed ?? [];
  const selectedId = state.selectedGameId ?? 'water-sort';

  const filteredGames = useMemo(() => {
    const q = query.trim().toLowerCase();
    return GAMES.filter((game) => {
      const details = GAME_MARKET_DETAILS[game.id];
      const matchesFilter =
        filter === 'All'
          ? true
          : filter === 'Favorites'
            ? favorites.includes(game.id)
            : filter === 'Recent'
              ? recents.includes(game.id)
              : details.categories.includes(filter);
      const matchesQuery =
        !q ||
        game.name.toLowerCase().includes(q) ||
        details.description.toLowerCase().includes(q) ||
        details.primaryCategory.toLowerCase().includes(q) ||
        game.defaultDifficulty.toLowerCase().includes(q);
      return matchesFilter && matchesQuery;
    });
  }, [filter, query, favorites, recents]);

  return (
    <div className="flex flex-col w-full h-full bg-gradient-to-b from-[#131238] via-[#0c0a24] to-[#060414]">
      <TopHud
        title="Game Market"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />

      {/* Search & Filter Controls */}
      <div className="px-3.5 pt-2.5 pb-2 flex flex-col gap-2 shrink-0 bg-[#0b0922]/85 border-b border-white/10">
        <div className="relative">
          <Search className="w-4 h-4 text-cyan-300/75 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search puzzles, descriptions, categories..."
            aria-label="Search games"
            className="w-full h-10 rounded-xl bg-black/45 border border-cyan-300/20 pl-9 pr-9 text-xs text-white placeholder:text-slate-400 focus:outline-none focus:border-amber-300"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-0.5">
          {FILTERS.map((cat) => {
            const active = filter === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  sfx.click();
                  setFilter(cat);
                }}
                className={`px-3 h-8 rounded-lg text-[11px] font-bold whitespace-nowrap shrink-0 transition cursor-pointer ${
                  active
                    ? 'bg-gradient-to-b from-amber-300 to-amber-500 text-slate-950 shadow-[0_2px_10px_rgba(245,158,11,0.4)]'
                    : 'bg-white/8 text-cyan-100/85 hover:bg-white/14'
                }`}
              >
                {cat === 'Favorites' ? `Favorites (${favorites.length})` : cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* Responsive 2-Column Large Game Cards Marketplace */}
      <main className="flex-1 overflow-y-auto no-scrollbar px-3.5 py-3 flex flex-col gap-3">
        <div className="flex items-center justify-between text-[11px] text-cyan-100/75 px-0.5">
          <span className="tabular-nums">
            Showing <strong className="text-amber-300">{filteredGames.length}</strong> of {GAMES.length} games
          </span>
          <span className="text-slate-300">Tap a card to select</span>
        </div>

        {filteredGames.length === 0 ? (
          <div className="rounded-2xl zyntra-surface-soft p-8 text-center text-xs text-slate-300">
            {filter === 'Favorites'
              ? 'No favorite games yet. Tap the heart on any card to save it here.'
              : `No games match "${query}". Try clearing your search filter.`}
          </div>
        ) : (
          <div className="grid grid-cols-2 gap-3 pb-2">
            {filteredGames.map((game) => {
              const details = GAME_MARKET_DETAILS[game.id];
              const isSelected = selectedId === game.id;
              const isFav = favorites.includes(game.id);
              const best = state.bestScores[game.id] ?? 0;
              const currentLevel = getCurrentLevelForGame(
                game.id,
                state.stageProgress,
                state.currentBlockStage
              );
              const heroImg = heroArtForGame(game.id);

              return (
                <article
                  key={game.id}
                  data-testid={`market-card-${game.id}`}
                  className={`group relative rounded-2xl overflow-hidden flex flex-col transition-transform duration-200 border ${
                    isSelected
                      ? 'border-amber-300/85 ring-2 ring-amber-300/35'
                      : 'border-white/15 hover:border-cyan-300/45'
                  }`}
                  style={{
                    background: game.bgGradient,
                    boxShadow: isSelected
                      ? `0 12px 30px ${details.glowRgba}, 0 4px 12px rgba(0,0,0,0.5)`
                      : `0 8px 22px rgba(0,0,0,0.42)`,
                  }}
                >
                  {/* Large Illustrated Artwork Header */}
                  <div className="relative w-full h-28 flex items-center justify-center overflow-hidden">
                    <div
                      aria-hidden="true"
                      className="absolute inset-0 opacity-75"
                      style={{
                        background: `radial-gradient(circle at 50% 42%, ${details.glowRgba} 0%, rgba(0,0,0,0) 70%)`,
                      }}
                    />
                    {heroImg && (
                      <img
                        src={heroImg}
                        alt=""
                        aria-hidden="true"
                        referrerPolicy="no-referrer"
                        className="absolute inset-0 w-full h-full object-cover opacity-35"
                      />
                    )}
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        onSelectForHome(game.id);
                      }}
                      aria-label={`Select ${game.name} for Play screen`}
                      className="relative z-10 w-full h-full flex items-center justify-center cursor-pointer active:scale-95 transition-transform"
                    >
                      <div className="w-20 h-20 rounded-2xl bg-black/30 border border-white/20 shadow-[0_10px_24px_rgba(0,0,0,0.45)] flex items-center justify-center transition-transform duration-200 group-hover:scale-105">
                        <GameThumbArt gameId={game.id} accent={game.accent} className="w-16 h-16" />
                      </div>
                    </button>

                    {/* Favorite toggle button */}
                    <button
                      type="button"
                      onClick={() => toggleFavoriteGame(game.id)}
                      aria-label={isFav ? `Remove ${game.name} from favorites` : `Add ${game.name} to favorites`}
                      className="absolute top-2 right-2 z-20 w-8 h-8 rounded-full bg-black/45 border border-white/20 flex items-center justify-center text-white hover:bg-black/65 transition cursor-pointer"
                    >
                      <Heart
                        className={`w-4 h-4 ${isFav ? 'fill-rose-400 text-rose-400' : 'text-white/80'}`}
                      />
                    </button>

                    {/* Selected indicator */}
                    {isSelected && (
                      <span className="absolute top-2 left-2 z-20 w-6 h-6 rounded-full bg-amber-400 text-slate-950 flex items-center justify-center shadow" aria-label="Selected on Play screen">
                        <Check className="w-3.5 h-3.5 stroke-[3]" />
                      </span>
                    )}
                  </div>

                  {/* Card Details & Actions */}
                  <div className="p-3 pt-2 flex flex-col flex-1 gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        sfx.click();
                        onSelectForHome(game.id);
                      }}
                      className="text-left cursor-pointer"
                    >
                      <h2 className="font-display text-[15px] font-extrabold text-white leading-tight truncate">
                        {game.name}
                      </h2>
                      <p className="text-[11px] text-slate-200/85 leading-snug line-clamp-2 min-h-[30px] mt-0.5">
                        {details.description}
                      </p>
                    </button>

                    {/* Unboxed clean metadata */}
                    <p className="text-[10px] font-medium text-amber-200/90 tabular-nums mt-auto pt-0.5">
                      {details.primaryCategory} · {game.defaultDifficulty} · Lv.{currentLevel}
                      {best > 0 ? ` · Best ${best.toLocaleString()}` : ''}
                    </p>

                    <div className="flex items-center gap-1.5 pt-1.5">
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          onPlayGame(game.id);
                        }}
                        className="flex-1 h-9 rounded-xl zyntra-btn-emerald text-[12px] font-extrabold flex items-center justify-center gap-1 cursor-pointer whitespace-nowrap"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Play</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sfx.click();
                          onOpenThemeShop(game.id);
                        }}
                        aria-label={`Themes for ${game.name}`}
                        className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-cyan-200 flex items-center justify-center shrink-0 cursor-pointer"
                      >
                        <Palette className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      <AdBanner placement="Game Market" compact />
    </div>
  );
};
