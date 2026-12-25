// Truly Unlimited Procedural Level Generation System (Level 1 -> 100 -> 500 -> 1,000 -> 10,000 -> Infinity)

export type EndlessDifficulty =
  | 'Easy'
  | 'Normal'
  | 'Medium'
  | 'Hard'
  | 'Expert'
  | 'Legendary'
  | 'Extreme';

export type MilestoneType =
  | 'none'
  | 'special' // Every 10 levels
  | 'rare' // Every 25 levels
  | 'boss' // Every 50 levels
  | 'legendary'; // Every 100 levels

export interface EndlessLevelSpec {
  level: number;
  title: string;
  difficulty: EndlessDifficulty;
  milestone: MilestoneType;
  milestoneLabel: string | null;
  targetScore: number;
  coinReward: number;
  xpReward: number;
  starThresholds: [number, number, number];
  complexityFactor: number; // 1.0+ adaptive scaling
  seed: number;
}

const BIOMES = [
  'Starlight',
  'Amethyst',
  'Sapphire',
  'Solar',
  'Emerald',
  'Crimson',
  'Nebula',
  'Glacial',
  'Obsidian',
  'Aurora',
  'Celestial',
  'Mirage',
];

const NOUNS = [
  'Sanctum',
  'Bridge',
  'Bastion',
  'Spire',
  'Courtyard',
  'Citadel',
  'Vault',
  'Cascade',
  'Crown',
  'Horizon',
  'Nexus',
  'Oasis',
];

export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function getEndlessDifficulty(level: number): EndlessDifficulty {
  const safe = Math.max(1, Math.floor(level));
  if (safe <= 10) return 'Easy';
  if (safe <= 30) return 'Normal';
  if (safe <= 80) return 'Medium';
  if (safe <= 200) return 'Hard';
  if (safe <= 500) return 'Expert';
  if (safe <= 1500) return 'Legendary';
  return 'Extreme';
}

export function getMilestoneType(level: number): { type: MilestoneType; label: string | null } {
  const safe = Math.max(1, Math.floor(level));
  if (safe % 100 === 0) return { type: 'legendary', label: 'Legendary Challenge' };
  if (safe % 50 === 0) return { type: 'boss', label: 'Boss Puzzle' };
  if (safe % 25 === 0) return { type: 'rare', label: 'Rare Reward Stage' };
  if (safe % 10 === 0) return { type: 'special', label: 'Special Challenge' };
  return { type: 'none', label: null };
}

export function generateEndlessLevel(level: number): EndlessLevelSpec {
  const safe = Math.max(1, Math.floor(level));
  const seed = (safe * 2654435761) >>> 0;
  const rng = mulberry32(seed);
  const difficulty = getEndlessDifficulty(safe);
  const { type: milestone, label: milestoneLabel } = getMilestoneType(safe);

  const biome = BIOMES[Math.floor(rng() * BIOMES.length)];
  const noun = NOUNS[Math.floor(rng() * NOUNS.length)];
  const complexityFactor = Number((1 + Math.log10(safe + 1) * 1.45 + (safe % 7) * 0.04).toFixed(2));

  const milestoneBonus =
    milestone === 'legendary' ? 4 : milestone === 'boss' ? 2.5 : milestone === 'rare' ? 1.8 : milestone === 'special' ? 1.35 : 1;

  const baseTarget = Math.round((240 + safe * 18 + Math.sqrt(safe) * 110) * (milestone === 'boss' ? 1.2 : 1));
  const coinReward = Math.round((65 + Math.min(260, Math.floor(Math.sqrt(safe) * 14))) * milestoneBonus);
  const xpReward = Math.round((75 + Math.min(300, Math.floor(Math.sqrt(safe) * 16))) * milestoneBonus);

  return {
    level: safe,
    title: `${biome} ${noun}`,
    difficulty,
    milestone,
    milestoneLabel,
    targetScore: baseTarget,
    coinReward,
    xpReward,
    starThresholds: [baseTarget, Math.round(baseTarget * 1.45), Math.round(baseTarget * 2.0)],
    complexityFactor,
    seed,
  };
}

export function getPlayerTitle(totalStars: number, level: number): string {
  if (totalStars >= 500 || level >= 50) return 'Cosmic Architect';
  if (totalStars >= 250 || level >= 30) return 'Legendary Solver';
  if (totalStars >= 100 || level >= 18) return 'Grand Strategist';
  if (totalStars >= 40 || level >= 10) return 'Brain Master';
  if (totalStars >= 15 || level >= 5) return 'Puzzle Adept';
  return 'Puzzle Rookie';
}

export function computeTotalStarsAcrossProgress(
  stageProgress: Record<string, Record<number, { stars: number }>>
): number {
  let sum = 0;
  for (const gameMap of Object.values(stageProgress)) {
    for (const rec of Object.values(gameMap)) {
      sum += Math.max(0, Math.min(3, rec.stars || 0));
    }
  }
  return sum;
}
