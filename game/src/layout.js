// Fixed screen geometry for the 1280x800 canvas. One place owns every
// hit area so the renderer and the mouse handler can never disagree.
export const W = 1280;
export const H = 800;

export const TOP_BAR = { x: 0, y: 0, w: 1280, h: 64 };
export const LEFT_PANEL = { x: 8, y: 72, w: 284, h: 720 };
export const RIGHT_PANEL = { x: 980, y: 72, w: 292, h: 720 };
export const GARDEN = { x: 300, y: 72, w: 672, h: 628 };
export const BOTTOM_BAR = { x: 300, y: 708, w: 972, h: 84 };

export const BED_W = 160;
export const BED_H = 164;
export const BED_GAP_X = 10;
export const BED_GAP_Y = 8;

export function bedRect(i) {
  const col = i % 4;
  const row = Math.floor(i / 4);
  return {
    x: GARDEN.x + 8 + col * (BED_W + BED_GAP_X),
    y: GARDEN.y + 8 + row * (BED_H + BED_GAP_Y),
    w: BED_W,
    h: BED_H,
  };
}

export const WELL = { x: 896, y: 648, w: 72, h: 52 };
export const END_DAY_BTN = { x: 1092, y: 716, w: 172, h: 34 };
export const SPRAY_BTN = { x: 1092, y: 756, w: 84, h: 28 };
export const REFILL_BTN = { x: 1180, y: 756, w: 84, h: 28 };

export function inRect(x, y, r) {
  return x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
}
