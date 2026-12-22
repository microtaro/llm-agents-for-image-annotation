import { expect, it } from "vite-plus/test";
import { shiftInto, widthIn } from "../menuPlace";

it("keeps a menu whole in its pane, wherever its button is", () => {
  // The loupe's eye at 1440 wide (2026-12-22): the menu began under the talk on the left.
  const pane = { left: 366, width: 786 };
  const width = widthIn(pane, 640);
  expect(width).toBe(640);
  expect(162.5 + shiftInto({ left: 162.5, width }, pane)).toBe(374);
  // At the right end it opens where it did.
  expect(shiftInto({ left: 480, width }, pane)).toBe(0);
  expect(widthIn({ left: 0, width: 400 }, 640)).toBe(384);
});
