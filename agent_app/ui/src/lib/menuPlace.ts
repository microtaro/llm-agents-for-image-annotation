// A menu opened leftward from its button is cut where the button is not at the right end of its
// pane (the library's eye when its row wraps, the loupe's; the check of 2026-12-22): how far
// right it moves to stay whole.
const GAP = 8;

export interface Span {
  left: number;
  width: number;
}

/** The widest a menu can be in its pane. */
export function widthIn(pane: Span, most: number): number {
  return Math.min(most, pane.width - 2 * GAP);
}

/** How far right a menu moves so that its left end is in the pane; 0 where it already is. */
export function shiftInto(menu: Span, pane: Span): number {
  return Math.max(0, pane.left + GAP - menu.left);
}
