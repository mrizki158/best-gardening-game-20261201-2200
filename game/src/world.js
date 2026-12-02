// The garden itself: 12 beds in 4 x 3, the 28-day year (4 seasons x 7
// days), weather that waters the beds for free, and a market whose prices
// drift every morning. Water and soil memory CARRY between days: moisture
// only falls by one overnight, and a bed never forgets its last family
// until something else grows there (or compost resets it).
import { CROPS, cropById, rotationMultiplier, seasonFactor } from './crops.js';
import { clamp, makeRng, pick } from './rng.js';

export const SEASONS = ['Spring', 'Summer', 'Autumn', 'Winter'];
export const DAYS_PER_SEASON = 7;
export const YEAR_DAYS = 28;
export const BED_COLS = 4;
export const BED_ROWS = 3;
export const BED_COUNT = 12;

export const WEATHERS = [
  { id: 'sunny', name: 'Sunny', icon: '☀', rain: false },
  { id: 'cloudy', name: 'Cloudy', icon: '☁', rain: false },
  { id: 'rain', name: 'Rain', icon: '🌧', rain: true },
  { id: 'storm', name: 'Storm', icon: '⛈', rain: true },
];

export function seasonOf(day) {
  return SEASONS[Math.floor((day - 1) / DAYS_PER_SEASON) % 4];
}

export function makeBed(index) {
  return {
    index,
    crop: null, // { id, growth, stage, watered, pest, regrow }
    moisture: 1, // 0..3, persists between days
    lastFamily: null, // soil memory: family of the last harvested crop
    composted: false,
    flash: 0, // brief highlight after an action
    flashText: '',
  };
}

export function makeWorld(seed) {
  const rng = makeRng(seed);
  const world = {
    rng,
    day: 1,
    weather: WEATHERS[0],
    forecast: [WEATHERS[1], WEATHERS[0], WEATHERS[2]],
    beds: Array.from({ length: BED_COUNT }, (_, i) => makeBed(i)),
    prices: {},
    stats: {
      planted: 0, watered: 0, harvested: 0, earned: 0,
      rotationBonus: 0, pestsSquashed: 0, composted: 0,
    },
    log: ['Welcome to Loam & Lore — plant something!'],
    over: false,
    score: 0,
    grade: '',
  };
  rollPrices(world);
  return world;
}

export function rollPrices(world) {
  for (const crop of CROPS) {
    const season = seasonOf(world.day);
    // Scarcity premium: a crop sells dearer out of its own season.
    const demand = crop.season === season ? 0.95 : 1.25;
    const jitter = 0.85 + world.rng() * 0.45;
    world.prices[crop.id] = Math.max(2, Math.round(crop.base * demand * jitter));
  }
}

export function rollWeather(world) {
  const r = world.rng();
  const next = r < 0.45 ? WEATHERS[0] : r < 0.7 ? WEATHERS[1] : r < 0.9 ? WEATHERS[2] : WEATHERS[3];
  world.weather = next;
  world.forecast = [rollOne(world), rollOne(world), rollOne(world)];
  if (next.rain) {
    for (const bed of world.beds) bed.moisture = 3;
    world.log.push(`🌧 ${next.name} — rain waters every bed and refills the can.`);
  }
}

function rollOne(world) {
  const r = world.rng();
  return r < 0.45 ? WEATHERS[0] : r < 0.7 ? WEATHERS[1] : r < 0.9 ? WEATHERS[2] : WEATHERS[3];
}

export function bedCropStage(bed) {
  if (!bed.crop) return -1;
  const crop = cropById(bed.crop.id);
  const ratio = bed.crop.growth / crop.days;
  if (ratio >= 1) return 3;
  if (ratio >= 0.66) return 2;
  if (ratio >= 0.33) return 1;
  return 0;
}

export function isReady(bed) {
  if (!bed.crop) return false;
  return bed.crop.growth >= cropById(bed.crop.id).days;
}

export function plantInBed(world, player, bed, cropId) {
  const crop = cropById(cropId);
  if (!crop || bed.crop) return false;
  if ((player.seeds[cropId] || 0) <= 0) {
    world.log.push(`No ${crop.name} seeds left — buy more in the shop.`);
    return false;
  }
  player.seeds[cropId] -= 1;
  const mult = rotationMultiplier(crop, bed.lastFamily);
  const headStart = player.upgrades.trowel ? 1 : 0;
  bed.crop = { id: cropId, growth: headStart, pest: false, regrow: false, mult };
  bed.flash = 1; bed.flashText = mult === 2 ? '↻ ×2!' : mult === 0.5 ? 'tired ½' : 'planted';
  world.stats.planted += 1;
  world.log.push(`Planted ${crop.name}${mult === 2 ? ' — rotation bonus ×2!' : mult === 0.5 ? ' — tired soil, half yield.' : '.'}`);
  return true;
}

export function waterBed(world, player, bed) {
  if (player.water <= 0) {
    world.log.push('The can is empty — press R at the well to refill.');
    return false;
  }
  if (bed.moisture >= 3) {
    world.log.push('That bed is already soaked.');
    return false;
  }
  player.water -= 1;
  bed.moisture = clamp(bed.moisture + 1, 0, 3);
  bed.flash = 1; bed.flashText = '💧 +1';
  world.stats.watered += 1;
  return true;
}

export function harvestBed(world, player, bed) {
  if (!bed.crop || !isReady(bed)) return 0;
  const crop = cropById(bed.crop.id);
  const price = world.prices[crop.id];
  const mult = bed.crop.mult || 1;
  const value = Math.max(1, Math.round(price * mult));
  player.coins += value;
  player.harvest[crop.id] = (player.harvest[crop.id] || 0) + 1;
  world.stats.harvested += 1;
  world.stats.earned += value;
  if (mult === 2) world.stats.rotationBonus += 1;
  bed.flash = 1; bed.flashText = `+${value}c`;
  // Strawberries come back once: after the first pick the plant regrows.
  if (crop.id === 'strawberry' && !bed.crop.regrow) {
    bed.crop = { id: 'strawberry', growth: 1, pest: false, regrow: true, mult: 1 };
    world.log.push(`🍓 Strawberry picked for ${value}c — the plant regrows for a second harvest!`);
  } else {
    bed.lastFamily = crop.family;
    bed.crop = null;
    world.log.push(`Harvested ${crop.name} for ${value}c${mult === 2 ? ' (rotation ×2!)' : mult === 0.5 ? ' (tired soil ½)' : ''}.`);
  }
  return value;
}

export function squashPest(world, bed) {
  if (!bed.crop || !bed.crop.pest) return false;
  bed.crop.pest = false;
  bed.flash = 1; bed.flashText = 'squashed!';
  world.stats.pestsSquashed += 1;
  world.log.push('Squashed a pest — the plant can grow again.');
  return true;
}

export function compostBed(world, bed) {
  if (bed.crop) return false;
  bed.lastFamily = null;
  bed.composted = true;
  bed.moisture = 2;
  world.stats.composted += 1;
  bed.flash = 1; bed.flashText = 'compost ✓';
  world.log.push('Compost worked in — the bed has forgotten its last crop.');
  return true;
}

export function clearBed(world, bed) {
  if (!bed.crop) return false;
  bed.crop = null;
  bed.flash = 1; bed.flashText = 'cleared';
  return true;
}

// One night passes: crops grow if they were watered, moisture falls by
// one (water carries, it does not vanish), pests arrive, prices move.
export function endDay(world, player) {
  const season = seasonOf(world.day);
  const greenhouse = player.upgrades.greenhouse;
  for (let i = 0; i < world.beds.length; i++) {
    const bed = world.beds[i];
    if (bed.crop) {
      const crop = cropById(bed.crop.id);
      let gain = 0;
      if (!bed.crop.pest && bed.moisture >= 1) {
        gain = seasonFactor(crop, season, greenhouse);
        // Sunflowers hurry their neighbours: bees do the rounds.
        const neighbours = [i - 1, i + 1, i - BED_COLS, i + BED_COLS]
          .filter((j) => j >= 0 && j < world.beds.length);
        if (neighbours.some((j) => world.beds[j].crop && world.beds[j].crop.id === 'sunflower')) gain += 0.5;
      }
      bed.crop.growth = Math.min(crop.days, bed.crop.growth + gain);
    }
    bed.moisture = Math.max(0, bed.moisture - 1);
    // Pests: 12% per cropped bed each morning, unless a scarecrow watches.
    if (bed.crop && !bed.crop.pest && world.rng() < 0.12 && !scarecrowCovers(player, i)) {
      bed.crop.pest = true;
      world.log.push(`🐛 Pests on bed ${i + 1}! Click them to squash.`);
    }
  }
  // Sprinkler waters the top row every morning.
  if (player.upgrades.sprinkler) {
    for (let i = 0; i < BED_COLS; i++) world.beds[i].moisture = 3;
  }
  world.day += 1;
  if (world.day > YEAR_DAYS) {
    world.over = true;
    finishYear(world, player);
    return;
  }
  rollWeather(world);
  rollPrices(world);
  if (world.weather.rain) player.water = player.canSize;
  world.log.push(`— Day ${world.day} · ${seasonOf(world.day)} · ${world.weather.name} —`);
}

export function scarecrowCovers(player, bedIndex) {
  if (!player.upgrades.scarecrow) return false;
  // Scarecrow stands by bed 6 (middle-right) and guards its neighbours.
  const guard = [1, 2, 5, 6, 9, 10];
  return guard.includes(bedIndex);
}

function finishYear(world, player) {
  const contractsDone = player.contractsDone || 0;
  world.score = player.coins + world.stats.harvested * 5 + contractsDone * 25 + world.stats.rotationBonus * 10;
  world.grade = world.score >= 900 ? 'S — Master Gardener'
    : world.score >= 650 ? 'A — Fine Gardener'
    : world.score >= 450 ? 'B — Steady Hands'
    : world.score >= 250 ? 'C — Sprouting Talent' : 'D — Keep Digging';
  world.log.push(`Year over! Score ${world.score} — ${world.grade}.`);
}

export function buySeed(world, player, cropId) {
  const crop = cropById(cropId);
  if (!crop) return false;
  if (player.coins < crop.cost) {
    world.log.push(`Not enough coins for ${crop.name} seeds (${crop.cost}c).`);
    return false;
  }
  player.coins -= crop.cost;
  player.seeds[cropId] = (player.seeds[cropId] || 0) + 1;
  world.log.push(`Bought 1 ${crop.name} seed for ${crop.cost}c.`);
  return true;
}
