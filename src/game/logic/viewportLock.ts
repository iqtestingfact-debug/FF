export interface ViewportCheckInput {
  width: number;
  height: number;
  isCoarsePointer: boolean;
  maxTouchPoints: number;
}

/**
 * Displays the "Rotate to Portrait" lock guard strictly on handheld/touch devices
 * rotated into landscape, never blocking portrait-framed desktop monitors (e.g. 1440x900).
 */
export function shouldShowPortraitRotateGuard(input: ViewportCheckInput): boolean {
  const isTouchHandheld = input.isCoarsePointer || input.maxTouchPoints > 0;
  if (!isTouchHandheld) return false;
  return input.width > input.height && input.height < 720;
}

export function isZoomShortcutKey(e: {
  key: string;
  ctrlKey: boolean;
  metaKey: boolean;
}): boolean {
  if (!e.ctrlKey && !e.metaKey) return false;
  return e.key === '+' || e.key === '=' || e.key === '-' || e.key === '_' || e.key === '0';
}

export function isMultiTouchGesture(touchCount: number): boolean {
  return touchCount > 1;
}
