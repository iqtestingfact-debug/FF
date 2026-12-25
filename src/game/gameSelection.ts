import type { GameId } from './types';

export type GameCategoryTag =
  | 'Popular'
  | 'New Games'
  | 'Puzzle'
  | 'Brain'
  | 'Logic'
  | 'Number'
  | 'Color'
  | 'Strategy';

export type GameMusicProfile =
  | 'home'
  | 'water-sort'
  | 'color-sort'
  | 'block'
  | 'sudoku'
  | '2048'
  | 'arcade'
  | 'zen'
  | 'logic';

export interface GameMarketDetails {
  description: string;
  primaryCategory: Exclude<GameCategoryTag, 'Popular' | 'New Games'>;
  categories: GameCategoryTag[];
  musicProfile: GameMusicProfile;
  glowRgba: string;
}

export const GAME_MARKET_DETAILS: Record<GameId, GameMarketDetails> = {
  'water-sort': {
    description: 'Organize colorful liquids into matching bottles.',
    primaryCategory: 'Color',
    categories: ['Popular', 'Color', 'Puzzle', 'Logic'],
    musicProfile: 'water-sort',
    glowRgba: 'rgba(34, 211, 238, 0.42)',
  },
  block: {
    description: 'Fit different blocks together and clear the board.',
    primaryCategory: 'Puzzle',
    categories: ['Popular', 'Puzzle', 'Strategy'],
    musicProfile: 'block',
    glowRgba: 'rgba(168, 85, 247, 0.45)',
  },
  sudoku: {
    description: 'Challenge your brain with number puzzles.',
    primaryCategory: 'Logic',
    categories: ['Popular', 'Logic', 'Number', 'Brain'],
    musicProfile: 'sudoku',
    glowRgba: 'rgba(56, 189, 248, 0.42)',
  },
  '2048': {
    description: 'Combine matching numbers to reach higher scores.',
    primaryCategory: 'Number',
    categories: ['Popular', 'Number', 'Strategy'],
    musicProfile: '2048',
    glowRgba: 'rgba(245, 158, 11, 0.45)',
  },
  'number-puzzle': {
    description: 'Slide numbered tiles swiftly into ascending order.',
    primaryCategory: 'Number',
    categories: ['Number', 'Puzzle', 'Brain'],
    musicProfile: '2048',
    glowRgba: 'rgba(129, 140, 248, 0.42)',
  },
  'match-3': {
    description: 'Swap dazzling gems to trigger sparkling combos.',
    primaryCategory: 'Color',
    categories: ['Popular', 'Color', 'Puzzle'],
    musicProfile: 'arcade',
    glowRgba: 'rgba(244, 63, 94, 0.44)',
  },
  jigsaw: {
    description: 'Piece together illustrated royal mosaic scenes.',
    primaryCategory: 'Puzzle',
    categories: ['Puzzle', 'Brain'],
    musicProfile: 'zen',
    glowRgba: 'rgba(251, 191, 36, 0.42)',
  },
  maze: {
    description: 'Trace glowing corridors from start to exit.',
    primaryCategory: 'Strategy',
    categories: ['Strategy', 'Logic', 'Puzzle'],
    musicProfile: 'logic',
    glowRgba: 'rgba(16, 185, 129, 0.42)',
  },
  memory: {
    description: 'Flip cards and match identical relic pairs.',
    primaryCategory: 'Brain',
    categories: ['Brain', 'Puzzle'],
    musicProfile: 'zen',
    glowRgba: 'rgba(236, 72, 153, 0.42)',
  },
  'word-search': {
    description: 'Spot hidden words tucked across letter grids.',
    primaryCategory: 'Brain',
    categories: ['Brain', 'Logic'],
    musicProfile: 'zen',
    glowRgba: 'rgba(52, 211, 153, 0.42)',
  },
  'connect-dots': {
    description: 'Join matching color dots without crossing lines.',
    primaryCategory: 'Logic',
    categories: ['Logic', 'Color', 'Brain'],
    musicProfile: 'logic',
    glowRgba: 'rgba(96, 165, 250, 0.42)',
  },
  unblock: {
    description: 'Slide wooden blocks to free the golden core.',
    primaryCategory: 'Strategy',
    categories: ['Strategy', 'Logic', 'Puzzle'],
    musicProfile: 'block',
    glowRgba: 'rgba(251, 146, 60, 0.42)',
  },
  rope: {
    description: 'Untangle overlapping cords until none cross.',
    primaryCategory: 'Logic',
    categories: ['Logic', 'Strategy', 'Brain'],
    musicProfile: 'logic',
    glowRgba: 'rgba(192, 132, 252, 0.42)',
  },
  'pipe-connect': {
    description: 'Rotate conduits so energy flows seamlessly.',
    primaryCategory: 'Logic',
    categories: ['Logic', 'Strategy', 'Puzzle'],
    musicProfile: 'logic',
    glowRgba: 'rgba(45, 212, 191, 0.42)',
  },
  'color-sort': {
    description: 'Stack matching glossy orbs into pure tubes.',
    primaryCategory: 'Color',
    categories: ['Color', 'Puzzle', 'Logic'],
    musicProfile: 'color-sort',
    glowRgba: 'rgba(167, 139, 250, 0.42)',
  },
  mahjong: {
    description: 'Clear paired imperial tiles from open stacks.',
    primaryCategory: 'Strategy',
    categories: ['Strategy', 'Brain', 'Puzzle'],
    musicProfile: 'zen',
    glowRgba: 'rgba(250, 204, 21, 0.4)',
  },
  'hexa-puzzle': {
    description: 'Burst colorful honeycomb clusters for high scores.',
    primaryCategory: 'Color',
    categories: ['New Games', 'Popular', 'Color', 'Puzzle'],
    musicProfile: 'arcade',
    glowRgba: 'rgba(245, 158, 11, 0.44)',
  },
  'pattern-master': {
    description: 'Memorize and echo musical light sequences.',
    primaryCategory: 'Brain',
    categories: ['New Games', 'Brain', 'Logic'],
    musicProfile: 'arcade',
    glowRgba: 'rgba(56, 189, 248, 0.42)',
  },
  'tile-match': {
    description: 'Triple-match glowing gem tiles before tray fills.',
    primaryCategory: 'Strategy',
    categories: ['New Games', 'Popular', 'Puzzle', 'Strategy'],
    musicProfile: 'arcade',
    glowRgba: 'rgba(232, 121, 249, 0.44)',
  },
  'number-connect': {
    description: 'Link numbers in order across compact logic grids.',
    primaryCategory: 'Number',
    categories: ['New Games', 'Number', 'Logic', 'Brain'],
    musicProfile: 'sudoku',
    glowRgba: 'rgba(52, 211, 153, 0.42)',
  },
  'arrow-puzzle': {
    description: 'Clear blockers and launch every arrow off the board with 3 lives.',
    primaryCategory: 'Logic',
    categories: ['New Games', 'Popular', 'Logic', 'Puzzle', 'Strategy'],
    musicProfile: 'logic',
    glowRgba: 'rgba(34, 211, 238, 0.48)',
  },
};

export const QUICK_PLAY_IDS: GameId[] = ['water-sort', 'block', 'sudoku', '2048'];

export function getGameMusicProfile(gameId: GameId | 'home'): GameMusicProfile {
  if (gameId === 'home') return 'home';
  return GAME_MARKET_DETAILS[gameId]?.musicProfile ?? 'home';
}

export function pushRecentGame(current: GameId[], nextGameId: GameId, max = 6): GameId[] {
  const deduped = current.filter((id) => id !== nextGameId);
  return [nextGameId, ...deduped].slice(0, Math.max(1, max));
}

export function toggleFavoriteGameId(current: GameId[], gameId: GameId): GameId[] {
  return current.includes(gameId)
    ? current.filter((id) => id !== gameId)
    : [...current, gameId];
}

export function getCurrentLevelForGame(
  gameId: GameId,
  stageProgress: Partial<Record<GameId, Record<number, { completed: boolean; stage: number }>>>,
  currentBlockStage: number,
  maxWaterSortLevel = 520
): number {
  if (gameId === 'block') return Math.max(1, currentBlockStage);
  const records = Object.values(stageProgress[gameId] ?? {}).filter((r) => r.completed);
  const highest = records.reduce((m, r) => Math.max(m, r.stage), 0);
  if (gameId === 'water-sort' || gameId === 'color-sort') {
    return Math.min(maxWaterSortLevel, Math.max(1, highest + 1));
  }
  return Math.max(1, highest + 1);
}
