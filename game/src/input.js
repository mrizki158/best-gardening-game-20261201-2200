// Mouse + keyboard. Clicks resolve against the renderer's hit zones first
// (seed rows, shop rows, buttons), then the garden beds and the well.
// Keys: 1-8 pick a seed, W watering can, H harvest hands, X shovel,
// Space ends the day, R refills the can, S sprays pests, Esc closes help.
import { bedRect, inRect, WELL, END_DAY_BTN, SPRAY_BTN, REFILL_BTN } from './layout.js';
import { BED_COUNT } from './world.js';

export function attachInput(canvas, game) {
  canvas.addEventListener('mousemove', (e) => {
    const p = canvasPos(canvas, e);
    game.hover = p;
    game.hoverBed = bedAt(p);
  });
  canvas.addEventListener('click', (e) => {
    const p = canvasPos(canvas, e);
    handleClick(game, p.x, p.y);
  });
  window.addEventListener('keydown', (e) => {
    if (e.repeat) return;
    handleKey(game, e.key);
  });
}

function canvasPos(canvas, e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: ((e.clientX - r.left) / r.width) * canvas.width,
    y: ((e.clientY - r.top) / r.height) * canvas.height,
  };
}

function bedAt(p) {
  for (let i = 0; i < BED_COUNT; i++) {
    if (inRect(p.x, p.y, bedRect(i))) return i;
  }
  return -1;
}

function zoneAt(game, x, y) {
  for (const z of game.ui.zones) {
    if (inRect(x, y, z.rect)) return z;
  }
  return null;
}

function handleClick(game, x, y) {
  if (game.world.over) {
    // Any click on the summary restarts (button included).
    if (inRect(x, y, { x: 540, y: 620, w: 200, h: 48 })) game.restart();
    return;
  }
  if (game.helpOpen) {
    game.helpOpen = false;
    return;
  }
  const zone = zoneAt(game, x, y);
  if (zone) {
    if (zone.kind === 'seed') game.selectSeed(zone.id);
    else if (zone.kind === 'buySeed') game.buySeed(zone.id);
    else if (zone.kind === 'upgrade') game.buyUpgrade(zone.id);
    return;
  }
  if (inRect(x, y, END_DAY_BTN)) { game.endDay(); return; }
  if (inRect(x, y, SPRAY_BTN)) { game.sprayPests(); return; }
  if (inRect(x, y, REFILL_BTN)) { game.refill(); return; }
  if (inRect(x, y, WELL)) { game.refill(); return; }
  const bed = bedAt({ x, y });
  if (bed >= 0) game.clickBed(bed);
}

function handleKey(game, key) {
  if (game.world.over) {
    if (key === 'r' || key === 'R' || key === 'Enter' || key === ' ') game.restart();
    return;
  }
  if (key === 'Escape') { game.helpOpen = false; return; }
  if (key === '?') { game.helpOpen = !game.helpOpen; return; }
  if (game.helpOpen) return;
  if (key >= '1' && key <= '8') {
    const crops = ['radish', 'lettuce', 'carrot', 'strawberry', 'sunflower', 'tomato', 'corn', 'pumpkin'];
    game.selectSeed(crops[Number(key) - 1]);
    return;
  }
  if (key === 'w' || key === 'W') game.setTool('water');
  else if (key === 'h' || key === 'H') game.setTool('harvest');
  else if (key === 'x' || key === 'X') game.setTool('shovel');
  else if (key === ' ') { game.endDay(); }
  else if (key === 'r' || key === 'R') game.refill();
  else if (key === 's' || key === 'S') game.sprayPests();
}
