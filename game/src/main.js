// Loam & Lore — the garden that remembers. Bootstrap + game loop + every
// player action: plant, water, harvest, squash, compost, shop, end day.
// The loop is calm: nothing grows except overnight, so a screenshot taken
// a second after load is the same frame a minute later.
import { CROPS, cropById } from './crops.js';
import { makeWorld, makeBed, endDay, plantInBed, waterBed, harvestBed, squashPest, compostBed, clearBed, buySeed, isReady, bedCropStage } from './world.js';
import { makePlayer, refillCan, updatePlayer } from './player.js';
import { makeContractBoard, updateContracts, notePlantedCrop } from './contracts.js';
import { buyUpgrade } from './upgrades.js';
import { render } from './render.js';
import { attachInput } from './input.js';
import { stageShot } from './shots.js';
import { sfx } from './audio.js';
import { bedRect } from './layout.js';

const params = new URLSearchParams(window.location.search);
const SEED = Number(params.get('seed') || 20261202);
const SHOT = params.get('shot') || '';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

export function newGame(seed) {
  const world = makeWorld(seed);
  const player = makePlayer();
  const board = makeContractBoard();
  return { canvas, ctx, world, player, board, ui: { zones: [] }, hover: { x: -1, y: -1 }, hoverBed: -1, helpOpen: false, seed };
}

let game = newGame(SEED);

// ---- player actions (also the play-test's handles) ----

game.selectSeed = function (cropId) {
  const crop = cropById(cropId);
  if (!crop) return;
  game.player.selectedSeed = cropId;
  game.player.tool = `seed:${cropId}`;
};

game.setTool = function (tool) {
  game.player.tool = tool;
};

game.clickBed = function (i) {
  const { world, player } = game;
  if (world.over) return;
  const bed = world.beds[i];
  const r = bedRect(i);
  player.targetX = Math.max(330, Math.min(950, r.x + r.w / 2));
  player.targetY = 660;
  // A pest on the bed is squashed before anything else happens.
  if (bed.crop && bed.crop.pest) {
    if (squashPest(world, bed)) sfx.squash();
    return;
  }
  const tool = player.tool;
  if (tool.startsWith('seed:')) {
    const cropId = tool.slice(5);
    if (plantInBed(world, player, bed, cropId)) {
      notePlantedCrop(game.board, cropId);
      sfx.plant();
      updateContracts(game.board, world, player);
    } else sfx.error();
  } else if (tool === 'water') {
    if (waterBed(world, player, bed)) sfx.water();
    else sfx.error();
    updateContracts(game.board, world, player);
  } else if (tool === 'harvest') {
    if (bed.crop && isReady(bed)) {
      harvestBed(world, player, bed);
      sfx.harvest();
      setTimeout(() => sfx.coin(), 120);
      updateContracts(game.board, world, player);
    } else if (bed.crop) {
      world.log.push('Not ripe yet — give it another day or two.');
      sfx.error();
    }
  } else if (tool === 'shovel') {
    if (bed.crop) {
      clearBed(world, bed);
      sfx.squash();
    } else if (player.upgrades.compost && bed.lastFamily) {
      compostBed(world, bed);
      sfx.plant();
      updateContracts(game.board, world, player);
    } else {
      world.log.push('Nothing to clear here.');
    }
  }
};

game.buySeed = function (cropId) {
  if (buySeed(game.world, game.player, cropId)) sfx.coin();
  else sfx.error();
};

game.buyUpgrade = function (upgradeId) {
  if (buyUpgrade(game.world, game.player, upgradeId)) sfx.coin();
  else sfx.error();
};

game.endDay = function () {
  if (game.world.over) return;
  sfx.endDay();
  endDay(game.world, game.player);
  updateContracts(game.board, game.world, game.player);
};

game.sprayPests = function () {
  const { world, player } = game;
  const pested = world.beds.filter((b) => b.crop && b.crop.pest);
  if (pested.length === 0) {
    world.log.push('No pests to spray right now.');
    return;
  }
  if (player.coins < 2) {
    world.log.push('Spray costs 2c — not enough coins.');
    sfx.error();
    return;
  }
  player.coins -= 2;
  for (const bed of pested) bed.crop.pest = false;
  world.stats.pestsSquashed += pested.length;
  world.log.push(`💨 Sprayed ${pested.length} bed${pested.length > 1 ? 's' : ''} clear for 2c.`);
  sfx.water();
  updateContracts(game.board, world, player);
};

game.refill = function () {
  if (refillCan(game.world, game.player)) sfx.water();
  else sfx.error();
};

game.restart = function () {
  // Rebuild the state in place: the input handlers and the animation loop
  // both close over this same object, so a fresh object would go stale.
  const fresh = newGame(game.seed);
  game.world = fresh.world;
  game.player = fresh.player;
  game.board = fresh.board;
  game.helpOpen = false;
  game.hoverBed = -1;
  window.__game = game;
  if (SHOT) stageShot(game, SHOT);
};

// ---- loop ----

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  updatePlayer(game.player, dt);
  render(game);
  requestAnimationFrame(frame);
}

function wireGame(g) {
  window.__game = g;
}

wireGame(game);
attachInput(canvas, game);
if (SHOT) stageShot(game, SHOT);
requestAnimationFrame(frame);
