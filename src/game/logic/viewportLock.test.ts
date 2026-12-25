import test from 'node:test';
import assert from 'node:assert/strict';
import {
  isMultiTouchGesture,
  isZoomShortcutKey,
  shouldShowPortraitRotateGuard,
} from './viewportLock';

test('portrait lock guard ignores desktop viewports and triggers on handheld landscape', () => {
  // Desktop 1440x900 (non-touch): never blocked
  assert.equal(
    shouldShowPortraitRotateGuard({
      width: 1440,
      height: 900,
      isCoarsePointer: false,
      maxTouchPoints: 0,
    }),
    false
  );

  // Mobile portrait 390x844: never blocked
  assert.equal(
    shouldShowPortraitRotateGuard({
      width: 390,
      height: 844,
      isCoarsePointer: true,
      maxTouchPoints: 5,
    }),
    false
  );

  // Mobile landscape 844x390: triggers portrait lock guard
  assert.equal(
    shouldShowPortraitRotateGuard({
      width: 844,
      height: 390,
      isCoarsePointer: true,
      maxTouchPoints: 5,
    }),
    true
  );
});

test('anti-zoom helpers detect browser zoom shortcuts and pinch multi-touch', () => {
  assert.equal(isZoomShortcutKey({ key: '+', ctrlKey: true, metaKey: false }), true);
  assert.equal(isZoomShortcutKey({ key: '-', ctrlKey: false, metaKey: true }), true);
  assert.equal(isZoomShortcutKey({ key: '0', ctrlKey: true, metaKey: false }), true);
  assert.equal(isZoomShortcutKey({ key: 'Escape', ctrlKey: false, metaKey: false }), false);
  assert.equal(isMultiTouchGesture(1), false);
  assert.equal(isMultiTouchGesture(2), true);
});
