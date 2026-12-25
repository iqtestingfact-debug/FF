import React, { useMemo, useState } from 'react';
import { Check, Eye, Play, Sparkles } from 'lucide-react';
import { GAMES, getThemesForGame } from '../game/constants';
import { useGameStore } from '../game/store';
import { sfx } from '../game/sound';
import { GameId, ThemeItem } from '../game/types';
import { AdBanner } from './AdBanner';
import { CoinIcon, DiamondIcon } from './LogoAndIcons';
import { TopHud } from './TopHud';

interface ThemeShopScreenProps {
  initialGameId?: GameId;
  onBack: () => void;
  onOpenCoins: () => void;
  onOpenDiamonds: () => void;
  onOpenProfile: () => void;
}

export const ThemeShopScreen: React.FC<ThemeShopScreenProps> = ({
  initialGameId = 'block',
  onBack,
  onOpenCoins,
  onOpenDiamonds,
  onOpenProfile,
}) => {
  const { state, unlockAndSelectTheme, selectTheme } = useGameStore();
  const [selectedGameId, setSelectedGameId] = useState<GameId>(initialGameId);
  const themes = useMemo(() => getThemesForGame(selectedGameId), [selectedGameId]);
  const [previewTheme, setPreviewTheme] = useState<ThemeItem>(
    themes.find((t) => t.id === state.selectedThemes[selectedGameId]) ?? themes[0]
  );

  const handleSelectGame = (gId: GameId) => {
    sfx.click();
    setSelectedGameId(gId);
    const list = getThemesForGame(gId);
    setPreviewTheme(list.find((t) => t.id === state.selectedThemes[gId]) ?? list[0]);
  };

  const unlockedIds = state.unlockedThemes[selectedGameId] ?? [];
  const equippedId = state.selectedThemes[selectedGameId];

  return (
    <div className="flex flex-col w-full h-full bg-[#0d0821]">
      <TopHud
        title="Theme Shop"
        onBack={onBack}
        onOpenCoinCenter={onOpenCoins}
        onOpenDiamondCenter={onOpenDiamonds}
        onOpenProfile={onOpenProfile}
      />

      {/* Per-Game Shop Tabs */}
      <div className="flex gap-1.5 overflow-x-auto no-scrollbar px-3 py-2 border-b border-violet-300/15 shrink-0">
        {GAMES.map((g) => (
          <button
            key={g.id}
            type="button"
            onClick={() => handleSelectGame(g.id)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold whitespace-nowrap shrink-0 transition ${
              selectedGameId === g.id
                ? 'zyntra-btn-primary text-white'
                : 'bg-white/5 text-violet-200/80 hover:bg-white/10'
            }`}
          >
            {g.name}
          </button>
        ))}
      </div>

      <main className="flex-1 overflow-y-auto no-scrollbar px-4 py-3 flex flex-col gap-3.5">
        {/* Live Interactive Theme Preview */}
        {previewTheme && (
          <section
            className="rounded-2xl p-4 border flex flex-col gap-3 transition-all duration-200"
            style={{
              background: previewTheme.backgroundCss,
              borderColor: previewTheme.boardBorder,
            }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/75">
                  Live Preview · {previewTheme.tier}
                </p>
                <h2 className="font-display text-lg font-extrabold text-white">
                  {previewTheme.name}
                </h2>
                <p className="text-[11px] text-white/80 mt-0.5">{previewTheme.description}</p>
              </div>
              <Eye className="w-5 h-5 text-white/70 shrink-0" />
            </div>

            {/* Mini preview board */}
            <div
              className="rounded-xl p-2 grid grid-cols-6 gap-1.5 border"
              style={{
                background: previewTheme.boardBg,
                borderColor: previewTheme.boardBorder,
              }}
            >
              {Array.from({ length: 12 }).map((_, i) => {
                const filled = [0, 1, 2, 4, 6, 8, 9, 11].includes(i);
                const color = previewTheme.palette[i % previewTheme.palette.length];
                return (
                  <div
                    key={i}
                    className={`h-7 rounded-md ${filled ? 'zyntra-block-bevel' : ''}`}
                    style={{
                      background: filled ? color : previewTheme.cellEmptyBg,
                    }}
                  />
                );
              })}
            </div>

            <div className="flex items-center justify-between text-[11px] text-white/80">
              <span className="flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5" />
                FX: {previewTheme.effectLabel}
              </span>
              <span>Sound: {previewTheme.soundProfile}</span>
            </div>
          </section>
        )}

        {/* Independent Game Theme List */}
        <section className="flex flex-col gap-2.5">
          {themes.map((theme) => {
            const isUnlocked = unlockedIds.includes(theme.id);
            const isEquipped = equippedId === theme.id;
            const isPreview = previewTheme?.id === theme.id;
            return (
              <div
                key={theme.id}
                className={`rounded-2xl zyntra-surface p-3 flex flex-col gap-2.5 transition ${
                  isPreview ? 'ring-2 ring-amber-300/70' : ''
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      sfx.click();
                      setPreviewTheme(theme);
                    }}
                    className="flex items-center gap-2.5 text-left min-w-0 flex-1"
                  >
                    <div
                      className="w-11 h-11 rounded-xl shrink-0 border border-white/20 flex items-center justify-center overflow-hidden"
                      style={{ background: theme.backgroundCss }}
                    >
                      <div className="grid grid-cols-2 gap-0.5 p-1">
                        {theme.palette.slice(0, 4).map((c, idx) => (
                          <span
                            key={idx}
                            className="w-3.5 h-3.5 rounded-[3px]"
                            style={{ background: c }}
                          />
                        ))}
                      </div>
                    </div>
                    <div className="min-w-0">
                      <p className="font-display text-sm font-bold text-white truncate">
                        {theme.name}
                      </p>
                      <p className="text-[11px] text-violet-200/70 truncate">
                        {theme.tier} · {theme.effectLabel}
                      </p>
                    </div>
                  </button>

                  {isEquipped ? (
                    <span className="flex items-center gap-1 text-xs font-bold text-emerald-400 shrink-0">
                      <Check className="w-4 h-4" />
                      Active
                    </span>
                  ) : isUnlocked ? (
                    <button
                      type="button"
                      onClick={() => selectTheme(selectedGameId, theme.id)}
                      className="px-3.5 h-9 rounded-lg zyntra-btn-primary text-xs font-bold text-white shrink-0"
                    >
                      Equip
                    </button>
                  ) : null}
                </div>

                {!isUnlocked && (
                  <div className="flex items-center gap-2">
                    {typeof theme.coinCost === 'number' && theme.coinCost > 0 && (
                      <button
                        type="button"
                        onClick={() => unlockAndSelectTheme(theme, 'coins')}
                        className="flex-1 h-9 rounded-lg zyntra-btn-gold text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <CoinIcon className="w-3.5 h-3.5" />
                        <span>{theme.coinCost}</span>
                      </button>
                    )}
                    {typeof theme.diamondCost === 'number' && theme.diamondCost > 0 && (
                      <button
                        type="button"
                        onClick={() => unlockAndSelectTheme(theme, 'diamonds')}
                        className="flex-1 h-9 rounded-lg zyntra-btn-cyan text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <DiamondIcon className="w-3.5 h-3.5" />
                        <span>{theme.diamondCost}</span>
                      </button>
                    )}
                    {theme.adEligible && (
                      <button
                        type="button"
                        onClick={() => unlockAndSelectTheme(theme, 'ad')}
                        className="flex-1 h-9 rounded-lg zyntra-btn-emerald text-xs font-bold flex items-center justify-center gap-1"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" />
                        <span>Watch Ad</span>
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </section>
      </main>

      <AdBanner placement="Theme Shop" compact />
    </div>
  );
};
