// All canvas drawing: top bar with the 28-day season calendar, seed and
// harvest panels, the 12 beds with crops at four growth stages, the
// gardener holding the watering can, contracts, market and shop. Every
// clickable row registers a hit zone for input.js.
import { CROPS, FAMILIES, cropById, rotationMultiplier } from './crops.js';
import { SEASONS, WEATHERS, bedCropStage, isReady, seasonOf } from './world.js';
import { UPGRADES } from './upgrades.js';
import { contractById, contractProgress } from './contracts.js';
import { bedRect, inRect, W, H, TOP_BAR, LEFT_PANEL, RIGHT_PANEL, GARDEN, BOTTOM_BAR, WELL, END_DAY_BTN, SPRAY_BTN, REFILL_BTN } from './layout.js';

const INK = '#2e4a2b';
const PAPER = '#f6f1e3';
const PANEL_LINE = '#c9b98a';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function text(ctx, s, x, y, size, color, weight, align) {
  ctx.fillStyle = color || INK;
  ctx.font = `${weight || ''} ${size}px ${weight ? 'Georgia, serif' : 'system-ui, sans-serif'}`;
  ctx.textAlign = align || 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(s, x, y);
}

function seedRows() {
  const rows = [];
  for (let i = 0; i < 8; i++) {
    rows.push({ x: LEFT_PANEL.x + 8, y: 100 + i * 52, w: LEFT_PANEL.w - 16, h: 48 });
  }
  return rows;
}

export function render(game) {
  const { ctx } = game;
  const { world, player } = game;
  game.ui.zones = [];
  ctx.clearRect(0, 0, W, H);

  drawTopBar(game);
  drawLeftPanel(game);
  drawGarden(game);
  drawRightPanel(game);
  drawBottomBar(game);
  if (world.weather.rain) drawRain(game);
  drawGardener(game);
  if (game.helpOpen) drawHelp(game);
  if (world.over) drawSummary(game);
}

function drawTopBar(game) {
  const { ctx, world, player } = game;
  ctx.fillStyle = '#2e4a2b';
  ctx.fillRect(0, 0, W, TOP_BAR.h);
  text(ctx, 'LOAM & LORE', 14, 26, 22, '#f6f1e3', 'bold');
  text(ctx, 'the garden that remembers', 14, 46, 12, '#bcd8a8');
  text(ctx, 'Soil remembers — rotate crops for ×2, repeat a family for ½', 14, 60, 11, '#f2c94c');

  // The season calendar: 28 cells, 4 seasons of 7 days, today in gold.
  const cellW = 24, cellH = 26;
  const calX = 300, calY = 8;
  const seasonColors = ['#8fce6e', '#f2c94c', '#e07b39', '#7fb3d5'];
  for (let s = 0; s < 4; s++) {
    ctx.fillStyle = seasonColors[s];
    ctx.fillRect(calX + s * 7 * cellW + s * 6, calY, 7 * cellW, 8);
    ctx.fillStyle = '#f6f1e3';
    ctx.font = 'bold 8px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(SEASONS[s].slice(0, 3).toUpperCase(), calX + s * 7 * cellW + s * 6 + 3.5 * cellW, calY + 7);
  }
  for (let d = 1; d <= 28; d++) {
    const s = Math.floor((d - 1) / 7);
    const x = calX + s * 6 + (d - 1) * cellW;
    const y = calY + 12;
    ctx.fillStyle = d < world.day ? '#4a6b45' : d === world.day ? '#f2c94c' : '#557a4e';
    ctx.fillRect(x + 1, y, cellW - 2, cellH);
    ctx.fillStyle = d === world.day ? '#2e4a2b' : '#e8f0dc';
    ctx.font = 'bold 11px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(d), x + cellW / 2, y + 17);
    if (d === world.day) {
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 1, y, cellW - 2, cellH);
    }
  }
  // Forecast for the next three days, right of the calendar.
  const fx = calX + 28 * cellW + 3 * 6 + 12;
  text(ctx, 'NEXT', fx, 16, 9, '#bcd8a8', 'bold', 'left');
  world.forecast.forEach((w, i) => {
    text(ctx, `${w.icon}`, fx + i * 30, 40, 16, '#f6f1e3', '', 'left');
  });

  // Coins, day and weather on the right.
  text(ctx, `🪙 ${player.coins}c`, 1070, 26, 20, '#f2c94c', 'bold');
  text(ctx, `Day ${world.day}/28 · ${seasonOf(world.day)}`, 1070, 46, 13, '#f6f1e3');
  text(ctx, `${world.weather.icon} ${world.weather.name}`, 1200, 46, 13, '#f6f1e3');
}

function drawLeftPanel(game) {
  const { ctx, world, player } = game;
  ctx.fillStyle = PAPER;
  ctx.fillRect(LEFT_PANEL.x, LEFT_PANEL.y, LEFT_PANEL.w, LEFT_PANEL.h);
  ctx.strokeStyle = PANEL_LINE;
  ctx.strokeRect(LEFT_PANEL.x, LEFT_PANEL.y, LEFT_PANEL.w, LEFT_PANEL.h);
  text(ctx, '🌱 SEEDS — click to plant (1–8)', LEFT_PANEL.x + 10, 92, 13, INK, 'bold');

  const rows = seedRows();
  CROPS.forEach((crop, i) => {
    const r = rows[i];
    const selected = player.selectedSeed === crop.id && player.tool.startsWith('seed');
    const owned = player.seeds[crop.id] || 0;
    ctx.fillStyle = selected ? '#dcebc8' : i % 2 ? '#efe8d2' : PAPER;
    ctx.fillRect(r.x, r.y, r.w, r.h);
    ctx.strokeStyle = selected ? '#4a7a3f' : '#ddd2b2';
    ctx.strokeRect(r.x, r.y, r.w, r.h);
    // Crop colour dot + sprout.
    ctx.fillStyle = crop.color;
    ctx.beginPath();
    ctx.arc(r.x + 18, r.y + 24, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = crop.leaf;
    ctx.fillRect(r.x + 14, r.y + 8, 3, 8);
    ctx.fillRect(r.x + 20, r.y + 8, 3, 8);
    text(ctx, crop.name, r.x + 38, r.y + 20, 14, INK, 'bold');
    text(ctx, `${crop.blurb} · ${crop.season}`, r.x + 38, r.y + 38, 10, '#6b7a5e');
    text(ctx, `×${owned}`, r.x + 176, r.y + 24, 14, owned ? INK : '#b05555', 'bold');
    // Buy button.
    const buy = { x: r.x + 206, y: r.y + 9, w: 52, h: 30 };
    ctx.fillStyle = player.coins >= crop.cost ? '#4a7a3f' : '#9aa58f';
    roundRect(ctx, buy.x, buy.y, buy.w, buy.h, 6);
    ctx.fill();
    text(ctx, `+${crop.cost}c`, buy.x + 26, buy.y + 20, 12, '#fff', 'bold', 'center');
    game.ui.zones.push({ rect: r, kind: 'seed', id: crop.id });
    game.ui.zones.push({ rect: buy, kind: 'buySeed', id: crop.id });
  });

  // Harvest basket.
  text(ctx, '🧺 HARVEST BASKET', LEFT_PANEL.x + 10, 534, 13, INK, 'bold');
  let hy = 552;
  let totalValue = 0;
  for (const crop of CROPS) {
    const n = player.harvest[crop.id] || 0;
    const v = n * (world.prices[crop.id] || crop.base);
    totalValue += v;
    ctx.fillStyle = crop.color;
    ctx.fillRect(LEFT_PANEL.x + 12, hy - 9, 10, 10);
    text(ctx, `${crop.name} ×${n}`, LEFT_PANEL.x + 28, hy + 2, 12, n ? INK : '#9aa08f');
    text(ctx, n ? `${v}c` : '—', LEFT_PANEL.x + 240, hy + 2, 12, '#6b7a5e', '', 'right');
    hy += 19;
  }
  text(ctx, `Basket value ${totalValue}c · sold on harvest`, LEFT_PANEL.x + 10, hy + 8, 11, '#6b7a5e');

  // Watering can gauge + active tool.
  const gy = 724;
  text(ctx, `💧 CAN ${player.water}/${player.canSize}`, LEFT_PANEL.x + 10, gy, 13, INK, 'bold');
  ctx.fillStyle = '#d7e8f0';
  ctx.fillRect(LEFT_PANEL.x + 10, gy + 8, 180, 12);
  ctx.fillStyle = '#3f8fc9';
  ctx.fillRect(LEFT_PANEL.x + 10, gy + 8, 180 * (player.water / player.canSize), 12);
  ctx.strokeStyle = PANEL_LINE;
  ctx.strokeRect(LEFT_PANEL.x + 10, gy + 8, 180, 12);
  text(ctx, toolName(player), LEFT_PANEL.x + 10, gy + 42, 12, INK, 'bold');
  text(ctx, 'W water · H harvest · X shovel · Space end day', LEFT_PANEL.x + 10, gy + 60, 10, '#6b7a5e');
}

function toolName(player) {
  if (player.tool === 'water') return 'Tool: 💧 Watering can';
  if (player.tool === 'harvest') return 'Tool: 🧺 Harvest hands';
  if (player.tool === 'shovel') return 'Tool: ⛏ Shovel (clear a bed)';
  if (player.tool.startsWith('seed')) {
    const crop = cropById(player.tool.slice(5));
    return `Tool: 🌱 ${crop ? crop.name : ''} seeds`;
  }
  return 'Tool: —';
}

function drawGarden(game) {
  const { ctx, world, player } = game;
  // Lawn.
  const g = ctx.createLinearGradient(0, GARDEN.y, 0, GARDEN.y + GARDEN.h);
  g.addColorStop(0, '#7fb069');
  g.addColorStop(1, '#5d9c46');
  ctx.fillStyle = g;
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
  // Garden path along the bottom where the gardener walks.
  ctx.fillStyle = '#d9c9a3';
  ctx.fillRect(GARDEN.x, 600, GARDEN.w, 100);
  ctx.fillStyle = '#c9b98a';
  for (let x = GARDEN.x + 20; x < GARDEN.x + GARDEN.w; x += 46) {
    ctx.fillRect(x, 640, 30, 4);
  }

  world.beds.forEach((bed, i) => drawBed(game, bed, i));
  drawWell(game);
  if (player.upgrades.scarecrow) drawScarecrow(game);
  if (player.upgrades.sprinkler) drawSprinkler(game);
}

function drawBed(game, bed, i) {
  const { ctx, world, player } = game;
  const r = bedRect(i);
  const hovered = game.hoverBed === i;
  // Soil: darker when moist.
  const moist = ['#8a6a44', '#7a5230', '#6b4526', '#54371f'][bed.moisture];
  ctx.fillStyle = moist;
  roundRect(ctx, r.x, r.y, r.w, r.h, 10);
  ctx.fill();
  ctx.strokeStyle = hovered ? '#f2c94c' : '#4a3220';
  ctx.lineWidth = hovered ? 3 : 2;
  ctx.stroke();
  ctx.lineWidth = 1;
  // Furrows.
  ctx.strokeStyle = 'rgba(0,0,0,0.18)';
  for (let f = 1; f < 4; f++) {
    ctx.beginPath();
    ctx.moveTo(r.x + 8, r.y + (r.h / 4) * f);
    ctx.lineTo(r.x + r.w - 8, r.y + (r.h / 4) * f);
    ctx.stroke();
  }
  // Bed number.
  text(ctx, String(i + 1), r.x + 8, r.y + 16, 10, 'rgba(255,255,255,0.65)');

  // Moisture droplets, top right.
  for (let d = 0; d < 3; d++) {
    ctx.fillStyle = d < bed.moisture ? '#7ec8f2' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.arc(r.x + r.w - 16 - d * 14, r.y + 12, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soil-memory chip: the family this bed last grew.
  if (bed.lastFamily) {
    const fam = FAMILIES[bed.lastFamily];
    ctx.fillStyle = fam.color;
    roundRect(ctx, r.x + 8, r.y + r.h - 22, 66, 16, 8);
    ctx.fill();
    text(ctx, `last: ${fam.name}`, r.x + 41, r.y + r.h - 10, 9, '#fff', 'bold', 'center');
  }
  if (bed.composted) {
    text(ctx, '♻ composted', r.x + 84, r.y + r.h - 10, 9, '#e8f0dc');
  }

  // Rotation hint for the selected seed on empty beds.
  if (!bed.crop && player.tool.startsWith('seed')) {
    const crop = cropById(player.tool.slice(5));
    const mult = rotationMultiplier(crop, bed.lastFamily);
    if (mult === 2) {
      ctx.fillStyle = '#2e7d32';
      roundRect(ctx, r.x + r.w - 52, r.y + r.h - 24, 44, 18, 9);
      ctx.fill();
      text(ctx, '↻ ×2', r.x + r.w - 30, r.y + r.h - 11, 11, '#fff', 'bold', 'center');
    } else if (mult === 0.5) {
      ctx.fillStyle = '#a33';
      roundRect(ctx, r.x + r.w - 52, r.y + r.h - 24, 44, 18, 9);
      ctx.fill();
      text(ctx, 'tired ½', r.x + r.w - 30, r.y + r.h - 11, 10, '#fff', 'bold', 'center');
    }
  }

  if (bed.crop) drawCropInBed(game, bed, r);
  if (bed.flash > 0) {
    ctx.fillStyle = 'rgba(242,201,76,0.9)';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(bed.flashText, r.x + r.w / 2, r.y + 30);
    bed.flash = Math.max(0, bed.flash - 0.02);
  }
}

function drawCropInBed(game, bed, r) {
  const { ctx, world } = game;
  const crop = cropById(bed.crop.id);
  const stage = bedCropStage(bed);
  const cx = r.x + r.w / 2;
  const cy = r.y + r.h / 2 + 14;
  const s = stage === 3 ? 1.15 : stage === 2 ? 0.95 : stage === 1 ? 0.7 : 0.45;
  drawCropShape(ctx, crop, stage, cx, cy, s);
  // Growth bar.
  const ratio = bed.crop.growth / crop.days;
  ctx.fillStyle = 'rgba(0,0,0,0.35)';
  ctx.fillRect(r.x + 12, r.y + r.h - 34, r.w - 24, 6);
  ctx.fillStyle = isReady(bed) ? '#f2c94c' : '#8fce6e';
  ctx.fillRect(r.x + 12, r.y + r.h - 34, (r.w - 24) * Math.min(1, ratio), 6);
  if (isReady(bed)) {
    text(ctx, '✓ READY', cx, r.y + 46, 13, '#ffe98a', 'bold', 'center');
    // Sparkles on a ready crop.
    ctx.fillStyle = '#fff8c9';
    for (const [dx, dy] of [[-34, -30], [30, -36], [40, 6]]) {
      ctx.fillRect(cx + dx, cy + dy, 3, 3);
    }
  }
  if (bed.crop.pest) {
    // Aphid with a warning bubble.
    ctx.fillStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.ellipse(cx + 26, cy - 26, 7, 5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#2b2b2b';
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 30); ctx.lineTo(cx + 14, cy - 34);
    ctx.moveTo(cx + 20, cy - 22); ctx.lineTo(cx + 14, cy - 18);
    ctx.stroke();
    ctx.fillStyle = '#d92638';
    ctx.beginPath();
    ctx.arc(cx + 34, cy - 38, 10, 0, Math.PI * 2);
    ctx.fill();
    text(ctx, '!', cx + 34, cy - 34, 12, '#fff', 'bold', 'center');
  }
}

// One plant, drawn from primitives, recognisable at every stage.
function drawCropShape(ctx, crop, stage, cx, cy, s) {
  const u = 26 * s; // unit
  ctx.save();
  ctx.translate(cx, cy);
  ctx.lineWidth = 2;
  if (stage === 0) {
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath();
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(-8, -14, -14, -16);
    ctx.moveTo(0, 0); ctx.quadraticCurveTo(8, -14, 14, -16);
    ctx.stroke();
    ctx.restore();
    return;
  }
  if (crop.id === 'radish') {
    ctx.strokeStyle = crop.leaf;
    ctx.beginPath();
    ctx.moveTo(0, -6); ctx.quadraticCurveTo(-10, -26, -16, -30);
    ctx.moveTo(0, -6); ctx.quadraticCurveTo(10, -26, 16, -30);
    ctx.moveTo(0, -6); ctx.quadraticCurveTo(0, -30, 0, -34);
    ctx.stroke();
    if (stage >= 2) {
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.arc(0, 2, 11 + stage * 2, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = 'rgba(255,255,255,0.35)';
      ctx.beginPath(); ctx.arc(-4, -2, 4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'lettuce') {
    ctx.fillStyle = crop.color;
    for (let k = 0; k < 5; k++) {
      const a = (k / 5) * Math.PI * 2;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 10 * s, -8 + Math.sin(a) * 6 * s, 9 + stage * 2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.arc(0, -8, 8 + stage * 2, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'carrot') {
    ctx.strokeStyle = crop.leaf;
    for (const dx of [-8, 0, 8]) {
      ctx.beginPath();
      ctx.moveTo(dx * 0.6, -4);
      ctx.quadraticCurveTo(dx, -22 - stage * 6, dx * 1.4, -26 - stage * 6);
      ctx.stroke();
    }
    if (stage >= 2) {
      ctx.fillStyle = crop.color;
      ctx.beginPath();
      ctx.moveTo(-8, 0); ctx.lineTo(8, 0); ctx.lineTo(0, 18 + stage * 3);
      ctx.closePath(); ctx.fill();
    }
  } else if (crop.id === 'strawberry') {
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(0, -4, 18 + stage * 3, 10 + stage * 2, 0, 0, Math.PI * 2); ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = crop.color;
      for (const [dx, dy] of [[-10, 2], [8, 4], [0, 8], [-2, -2]]) {
        ctx.beginPath(); ctx.arc(dx, dy, 4.5, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (crop.id === 'sunflower') {
    ctx.strokeStyle = '#4a7a3f';
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -18 - stage * 10); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-8, -8, 8, 4, -0.5, 0, Math.PI * 2); ctx.fill();
    if (stage >= 1) {
      const hy = -22 - stage * 10;
      ctx.fillStyle = crop.color;
      for (let k = 0; k < 8; k++) {
        const a = (k / 8) * Math.PI * 2;
        ctx.beginPath();
        ctx.ellipse(Math.cos(a) * 12, hy + Math.sin(a) * 12, 6, 4, a, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.fillStyle = '#7a4a21';
      ctx.beginPath(); ctx.arc(0, hy, 8, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'tomato') {
    ctx.strokeStyle = '#4a7a3f';
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.lineTo(0, -14 - stage * 6); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(0, -6, 16 + stage * 3, 9 + stage * 2, 0, 0, Math.PI * 2); ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = crop.color;
      for (const [dx, dy] of [[-10, 0], [9, 2], [0, 6]]) {
        ctx.beginPath(); ctx.arc(dx, dy, 5 + stage, 0, Math.PI * 2); ctx.fill();
      }
    }
  } else if (crop.id === 'corn') {
    ctx.strokeStyle = '#5da83c';
    ctx.beginPath(); ctx.moveTo(0, 8); ctx.lineTo(0, -26 - stage * 8); ctx.stroke();
    ctx.fillStyle = '#6fae3f';
    ctx.beginPath(); ctx.ellipse(-10, -10, 10, 4, -0.6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(10, -16, 10, 4, 0.6, 0, Math.PI * 2); ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = crop.color;
      roundRect(ctx, -6, -24 - stage * 6, 12, 16 + stage * 3, 6);
      ctx.fill();
      ctx.fillStyle = '#e8b93c';
      ctx.fillRect(-6, -24 - stage * 6, 12, 4);
    }
  } else if (crop.id === 'pumpkin') {
    ctx.strokeStyle = '#4a7a3f';
    ctx.beginPath(); ctx.moveTo(0, 6); ctx.quadraticCurveTo(-14, -2, -22, 2); ctx.stroke();
    ctx.fillStyle = crop.leaf;
    ctx.beginPath(); ctx.ellipse(-14, 0, 12, 6, -0.3, 0, Math.PI * 2); ctx.fill();
    if (stage >= 2) {
      ctx.fillStyle = crop.color;
      ctx.beginPath(); ctx.ellipse(6, 0, 12 + stage * 4, 9 + stage * 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#b85c14';
      ctx.beginPath(); ctx.moveTo(6, -9 - stage * 3); ctx.lineTo(6, 9 + stage * 3); ctx.stroke();
    }
  }
  ctx.restore();
}

function drawWell(game) {
  const { ctx } = game;
  ctx.fillStyle = '#8a8a8a';
  roundRect(ctx, WELL.x, WELL.y, WELL.w, WELL.h, 6);
  ctx.fill();
  ctx.fillStyle = '#5d5d5d';
  ctx.fillRect(WELL.x + 8, WELL.y + 6, WELL.w - 16, 10);
  ctx.fillStyle = '#3f8fc9';
  ctx.fillRect(WELL.x + 14, WELL.y + 20, WELL.w - 28, 14);
  ctx.fillStyle = '#7a5230';
  ctx.fillRect(WELL.x + 4, WELL.y - 12, 6, 16);
  ctx.fillRect(WELL.x + WELL.w - 10, WELL.y - 12, 6, 16);
  ctx.fillRect(WELL.x, WELL.y - 16, WELL.w, 6);
  text(ctx, 'WELL · R', WELL.x + WELL.w / 2, WELL.y + 46, 10, '#2e4a2b', 'bold', 'center');
}

function drawScarecrow(game) {
  const { ctx } = game;
  const x = 946, y = 610;
  ctx.strokeStyle = '#7a5230';
  ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x, y - 52); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x - 18, y - 38); ctx.lineTo(x + 18, y - 38); ctx.stroke();
  ctx.fillStyle = '#c94f4f';
  ctx.beginPath(); ctx.arc(x, y - 56, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#f2c94c';
  ctx.beginPath(); ctx.moveTo(x - 14, y - 62); ctx.lineTo(x + 14, y - 62); ctx.lineTo(x, y - 72); ctx.closePath(); ctx.fill();
  text(ctx, 'scarecrow', x, y + 12, 9, '#f6f1e3', '', 'center');
}

function drawSprinkler(game) {
  const { ctx } = game;
  for (let i = 0; i < 4; i++) {
    const r = bedRect(i);
    ctx.fillStyle = '#c0c0c0';
    ctx.fillRect(r.x + r.w / 2 - 3, r.y + 2, 6, 10);
    ctx.fillStyle = '#7ec8f2';
    for (const a of [-0.6, 0, 0.6]) {
      ctx.beginPath();
      ctx.moveTo(r.x + r.w / 2, r.y + 4);
      ctx.lineTo(r.x + r.w / 2 + Math.sin(a) * 16, r.y + 4 - Math.cos(a) * 12);
      ctx.strokeStyle = '#7ec8f2';
      ctx.stroke();
    }
  }
}

function drawGardener(game) {
  const { ctx, player, world } = game;
  if (world.over) return;
  const x = player.x, y = player.y;
  const bob = Math.hypot(player.targetX - player.x, player.targetY - player.y) > 2 ? Math.sin(performance.now() / 90) * 2 : 0;
  // Shadow.
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath(); ctx.ellipse(x, y + 26, 18, 5, 0, 0, Math.PI * 2); ctx.fill();
  // Legs.
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 8); ctx.lineTo(x - 7, y + 24 + bob);
  ctx.moveTo(x + 5, y + 8); ctx.lineTo(x + 7, y + 24 - bob);
  ctx.stroke();
  // Body + apron.
  ctx.fillStyle = '#3f6fb5';
  roundRect(ctx, x - 11, y - 12 + bob * 0.4, 22, 22, 6);
  ctx.fill();
  ctx.fillStyle = '#f6f1e3';
  ctx.fillRect(x - 8, y - 6 + bob * 0.4, 16, 12);
  // Head + straw hat.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath(); ctx.arc(x, y - 20 + bob * 0.4, 9, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8c85a';
  ctx.beginPath(); ctx.ellipse(x, y - 26 + bob * 0.4, 15, 5, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(x - 8, y - 36 + bob * 0.4, 16, 8);
  // The watering can, in hand whenever the can is the tool.
  const hx = x + 16 * player.facing;
  if (player.tool === 'water') {
    ctx.fillStyle = '#3f8fc9';
    roundRect(ctx, hx - 8, y - 8 + bob * 0.4, 16, 12, 4);
    ctx.fill();
    ctx.strokeStyle = '#2f6da3';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(hx + 8 * player.facing, y - 4);
    ctx.lineTo(hx + 20 * player.facing, y + 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(hx - 8, y - 8);
    ctx.quadraticCurveTo(hx - 14, y - 14, hx - 8, y - 16);
    ctx.stroke();
    // Droplets while the can is held over a bed.
    if (game.hoverBed >= 0) {
      ctx.fillStyle = '#7ec8f2';
      for (let d = 0; d < 3; d++) {
        ctx.beginPath();
        ctx.arc(hx + 20 * player.facing + d * 3, y + 8 + d * 6, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  } else if (player.tool.startsWith('seed')) {
    ctx.fillStyle = '#e8e0c8';
    ctx.fillRect(hx - 7, y - 10, 14, 12);
    ctx.fillStyle = cropById(player.tool.slice(5))?.color || '#888';
    ctx.fillRect(hx - 7, y - 10, 14, 4);
  } else if (player.tool === 'harvest') {
    ctx.fillStyle = '#b58145';
    ctx.beginPath(); ctx.ellipse(hx, y + 2, 10, 7, 0, 0, Math.PI); ctx.fill();
  } else {
    ctx.fillStyle = '#8a8a8a';
    ctx.fillRect(hx - 2, y - 14, 4, 20);
  }
  text(ctx, 'you', x, y + 40, 10, '#fff', 'bold', 'center');
}

function drawRain(game) {
  const { ctx } = game;
  ctx.strokeStyle = 'rgba(180,210,240,0.55)';
  ctx.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const x = ((i * 97) % 1280) + 40;
    const y = ((i * 53) % 700) + 70;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x - 4, y + 14);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(40,60,90,0.12)';
  ctx.fillRect(GARDEN.x, GARDEN.y, GARDEN.w, GARDEN.h);
}

function drawRightPanel(game) {
  const { ctx, world, player, board } = game;
  ctx.fillStyle = PAPER;
  ctx.fillRect(RIGHT_PANEL.x, RIGHT_PANEL.y, RIGHT_PANEL.w, RIGHT_PANEL.h);
  ctx.strokeStyle = PANEL_LINE;
  ctx.strokeRect(RIGHT_PANEL.x, RIGHT_PANEL.y, RIGHT_PANEL.w, RIGHT_PANEL.h);

  // Contracts.
  text(ctx, '📜 CONTRACTS — finish for coins + seeds', RIGHT_PANEL.x + 10, 92, 12, INK, 'bold');
  let cy = 104;
  for (const slot of board.active) {
    const contract = contractById(slot.id);
    const prog = contractProgress(board, contract, world, player);
    const done = prog >= contract.need;
    ctx.fillStyle = done ? '#dcebc8' : '#efe8d2';
    roundRect(ctx, RIGHT_PANEL.x + 8, cy, RIGHT_PANEL.w - 16, 56, 8);
    ctx.fill();
    ctx.strokeStyle = '#ddd2b2';
    ctx.stroke();
    text(ctx, `${done ? '✓ ' : ''}${contract.name}`, RIGHT_PANEL.x + 16, cy + 17, 13, INK, 'bold');
    text(ctx, `${contract.text} — ${Math.min(prog, contract.need)}/${contract.need}`, RIGHT_PANEL.x + 16, cy + 34, 11, '#5b6a4e');
    text(ctx, `+${contract.reward}c`, RIGHT_PANEL.x + RIGHT_PANEL.w - 16, cy + 17, 12, '#4a7a3f', 'bold', 'right');
    ctx.fillStyle = '#d7d0b4';
    ctx.fillRect(RIGHT_PANEL.x + 16, cy + 42, RIGHT_PANEL.w - 32, 6);
    ctx.fillStyle = '#4a7a3f';
    ctx.fillRect(RIGHT_PANEL.x + 16, cy + 42, (RIGHT_PANEL.w - 32) * Math.min(1, prog / contract.need), 6);
    cy += 64;
  }
  text(ctx, `${player.contractsDone} done · ${CONTRACTS_DONE_TOTAL - player.contractsDone} left in the queue`, RIGHT_PANEL.x + 10, cy + 4, 10, '#6b7a5e');

  // Market.
  const my = cy + 24;
  text(ctx, `🏪 MARKET — today · ${seasonOf(world.day)} prices`, RIGHT_PANEL.x + 10, my, 12, INK, 'bold');
  let py = my + 18;
  for (let col = 0; col < 2; col++) {
    for (let row = 0; row < 4; row++) {
      const crop = CROPS[col * 4 + row];
      const x = RIGHT_PANEL.x + 10 + col * 140;
      ctx.fillStyle = crop.color;
      ctx.fillRect(x, py - 9, 9, 9);
      text(ctx, crop.name, x + 14, py + 2, 11, INK);
      text(ctx, `${world.prices[crop.id]}c`, x + 126, py + 2, 11, '#4a7a3f', 'bold', 'right');
      py += 18;
    }
    py = my + 18;
  }
  const sy = my + 4 * 18 + 26;
  // Shop.
  text(ctx, '🛠 TOOL SHOP', RIGHT_PANEL.x + 10, sy, 12, INK, 'bold');
  let uy = sy + 12;
  for (const up of UPGRADES) {
    const owned = player.upgrades[up.id];
    const r = { x: RIGHT_PANEL.x + 8, y: uy, w: RIGHT_PANEL.w - 16, h: 36 };
    ctx.fillStyle = owned ? '#dcebc8' : '#efe8d2';
    roundRect(ctx, r.x, r.y, r.w, r.h, 6);
    ctx.fill();
    ctx.strokeStyle = '#ddd2b2';
    ctx.stroke();
    text(ctx, up.name, r.x + 8, r.y + 15, 12, INK, 'bold');
    text(ctx, up.text, r.x + 8, r.y + 30, 10, '#6b7a5e');
    const btn = { x: r.x + r.w - 58, y: r.y + 6, w: 50, h: 24 };
    ctx.fillStyle = owned ? '#7a9a6a' : player.coins >= up.cost ? '#4a7a3f' : '#9aa58f';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 5);
    ctx.fill();
    text(ctx, owned ? 'OWNED' : `${up.cost}c`, btn.x + 25, btn.y + 17, 11, '#fff', 'bold', 'center');
    if (!owned) game.ui.zones.push({ rect: r, kind: 'upgrade', id: up.id });
    uy += 40;
  }
}

const CONTRACTS_DONE_TOTAL = 24;

function drawBottomBar(game) {
  const { ctx, world, player } = game;
  ctx.fillStyle = '#2e4a2b';
  ctx.fillRect(BOTTOM_BAR.x, BOTTOM_BAR.y, BOTTOM_BAR.w, BOTTOM_BAR.h);
  const msgs = world.log.slice(-2);
  text(ctx, msgs[0] || '', BOTTOM_BAR.x + 12, BOTTOM_BAR.y + 24, 13, '#bcd8a8');
  text(ctx, msgs[1] || '', BOTTOM_BAR.x + 12, BOTTOM_BAR.y + 46, 13, '#f6f1e3');
  text(ctx, `Score ${world.score || player.coins + world.stats.harvested * 5 + player.contractsDone * 25} · ${world.stats.harvested} harvested · ${player.contractsDone}/24 contracts`, BOTTOM_BAR.x + 12, BOTTOM_BAR.y + 70, 11, '#8fae7d');
  // Buttons.
  ctx.fillStyle = '#f2c94c';
  roundRect(ctx, END_DAY_BTN.x, END_DAY_BTN.y, END_DAY_BTN.w, END_DAY_BTN.h, 8);
  ctx.fill();
  text(ctx, world.day >= 28 ? 'FINISH YEAR ⏎' : 'END DAY ⏎ (Space)', END_DAY_BTN.x + 86, END_DAY_BTN.y + 22, 13, '#2e4a2b', 'bold', 'center');
  for (const [btn, label] of [[SPRAY_BTN, '🐛 SPRAY 2c'], [REFILL_BTN, '💧 REFILL R']]) {
    ctx.fillStyle = '#557a4e';
    roundRect(ctx, btn.x, btn.y, btn.w, btn.h, 6);
    ctx.fill();
    text(ctx, label, btn.x + btn.w / 2, btn.y + 19, 11, '#f6f1e3', 'bold', 'center');
  }
}

function drawHelp(game) {
  const { ctx } = game;
  ctx.fillStyle = 'rgba(20,30,20,0.72)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAPER;
  roundRect(ctx, 340, 110, 600, 560, 12);
  ctx.fill();
  ctx.strokeStyle = PANEL_LINE;
  ctx.stroke();
  text(ctx, 'How to garden', 370, 150, 22, INK, 'bold');
  const lines = [
    'Pick a seed on the left (keys 1–8), click a bed to plant it.',
    'Water with the can (W) — moisture carries to the next day.',
    'Crops grow overnight if the bed is moist. Harvest (H) when READY.',
    '',
    'SOIL REMEMBERS: a bed pays ×2 when you plant a different family',
    'than it last grew, and only ½ when you repeat the same family.',
    'Compost (shop) wipes a bed’s memory clean.',
    '',
    'Seasons change every 7 days. Crops grow best in their own season;',
    'winter nearly stops growth (except hardy carrots) — unless you',
    'own the greenhouse. Rain waters every bed and refills the can.',
    '',
    'Sunflowers hurry their neighbours — bees do the rounds.',
    'Strawberries regrow once after the first pick.',
    'Pests stop growth: click the bug to squash it, or spray (S, 2c).',
    'Finish contracts on the right for coins and bonus seeds.',
    'The year ends after Day 28 — best score wins.',
    '',
    'Keys: 1–8 seeds · W water · H harvest · X shovel · Space end day',
    'R refill at the well · S spray pests · ? this help · Esc close',
  ];
  let y = 180;
  for (const line of lines) {
    text(ctx, line, 370, y, 14, INK);
    y += 22;
  }
  text(ctx, 'Click anywhere to close.', 370, 640, 12, '#6b7a5e');
}

function drawSummary(game) {
  const { ctx, world, player } = game;
  ctx.fillStyle = 'rgba(20,30,20,0.78)';
  ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = PAPER;
  roundRect(ctx, 340, 90, 600, 580, 14);
  ctx.fill();
  ctx.strokeStyle = '#f2c94c';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.lineWidth = 1;
  text(ctx, '🌻 THE YEAR IN THE GARDEN', 640, 140, 22, INK, 'bold', 'center');
  text(ctx, world.grade, 640, 176, 20, '#4a7a3f', 'bold', 'center');
  const rows = [
    ['Final score', String(world.score)],
    ['Coins in hand', `${player.coins}c (earned ${world.stats.earned}c)`],
    ['Crops harvested', String(world.stats.harvested)],
    ['Contracts finished', `${player.contractsDone} / 24`],
    ['Rotation bonuses', String(world.stats.rotationBonus)],
    ['Beds watered', String(world.stats.watered)],
    ['Pests squashed', String(world.stats.pestsSquashed)],
    ['Beds composted', String(world.stats.composted)],
  ];
  let y = 220;
  for (const [k, v] of rows) {
    text(ctx, k, 400, y, 15, INK);
    text(ctx, v, 880, y, 15, INK, 'bold', 'right');
    y += 30;
  }
  text(ctx, 'The soil remembers — come back next spring and rotate again.', 640, 520, 13, '#6b7a5e', '', 'center');
  ctx.fillStyle = '#f2c94c';
  roundRect(ctx, 540, 620, 200, 48, 10);
  ctx.fill();
  text(ctx, 'PLAY AGAIN (R)', 640, 650, 15, '#2e4a2b', 'bold', 'center');
}
