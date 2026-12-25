import test from 'node:test';
import assert from 'node:assert/strict';
import {
  GAME_MARKET_DETAILS,
  QUICK_PLAY_IDS,
  getCurrentLevelForGame,
  getGameMusicProfile,
  pushRecentGame,
  toggleFavoriteGameId,
} from './gameSelection';
import { GAMES } from './constants';

test('every game has market metadata, description, and music profile', () => {
  assert.equal(GAMES.length, 20);
  for (const game of GAMES) {
    const details = GAME_MARKET_DETAILS[game.id];
    assert.ok(details, `Missing details for ${game.id}`);
    assert.ok(details.description.length > 15, `Description too short for ${game.id}`);
    assert.ok(details.categories.length >= 1, `Missing categories for ${game.id}`);
    assert.equal(getGameMusicProfile(game.id), details.musicProfile);
  }
});

test('primary core games have distinct sound identities', () => {
  const water = getGameMusicProfile('water-sort');
  const block = getGameMusicProfile('block');
  const sudoku = getGameMusicProfile('sudoku');
  const g2048 = getGameMusicProfile('2048');
  assert.equal(new Set([water, block, sudoku, g2048]).size, 4);
  assert.deepEqual(QUICK_PLAY_IDS, ['water-sort', 'block', 'sudoku', '2048']);
});

test('pushRecentGame moves latest to front without duplicates and caps length', () => {
  const list = pushRecentGame(['block', 'sudoku', '2048', 'maze', 'jigsaw', 'rope'], 'sudoku', 4);
  assert.deepEqual(list, ['sudoku', 'block', '2048', 'maze']);
});

test('toggleFavoriteGameId adds and removes cleanly', () => {
  const added = toggleFavoriteGameId(['water-sort'], 'block');
  assert.deepEqual(added, ['water-sort', 'block']);
  const removed = toggleFavoriteGameId(added, 'water-sort');
  assert.deepEqual(removed, ['block']);
});

test('getCurrentLevelForGame computes next playable level correctly', () => {
  assert.equal(getCurrentLevelForGame('block', {}, 7), 7);
  assert.equal(
    getCurrentLevelForGame(
      'water-sort',
      {
        'water-sort': {
          1: { stage: 1, completed: true },
          2: { stage: 2, completed: true },
          3: { stage: 3, completed: false },
        },
      },
      1
    ),
    3
  );
  assert.equal(
    getCurrentLevelForGame('sudoku', {}, 1),
    1
  );
});
