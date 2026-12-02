// Staged scenes for the entry's screenshots. Each scene arranges the live
// game — the same beds, the same systems — into a moment worth judging:
// a full summer garden, a harvest, a storm, and the year's end. The
// simulation is not advanced afterwards, so the frame is identical on
// every capture. These are renders of the game's own code, not composites.
import { WEATHERS } from './world.js';
import { updateContracts } from './contracts.js';

// After staging, run the contract check once so the board, the "done"
// count and the log all agree with the staged harvest.
function settle(game) {
  updateContracts(game.board, game.world, game.player);
}

function setCrop(world, bedIndex, cropId, growth, opts) {
  const bed = world.beds[bedIndex];
  bed.crop = { id: cropId, growth, pest: !!(opts && opts.pest), regrow: false, mult: (opts && opts.mult) || 1 };
  bed.moisture = (opts && opts.moisture != null) ? opts.moisture : 2;
  if (opts && opts.lastFamily) bed.lastFamily = opts.lastFamily;
}

function stockSeeds(player, seeds) {
  for (const [k, v] of Object.entries(seeds)) player.seeds[k] = v;
}

export function stageShot(game, name) {
  const { world, player, board } = game;
  if (name === 'cover') {
    // Day 12, high Summer: every bed busy, crops at all four stages, the
    // gardener mid-water with the can in hand, seeds + basket stocked,
    // the calendar on top showing Summer.
    world.day = 12;
    world.weather = WEATHERS[0];
    world.forecast = [WEATHERS[0], WEATHERS[2], WEATHERS[1]];
    player.coins = 128;
    player.water = 7;
    player.tool = 'water';
    setCrop(world, 0, 'radish', 2, { moisture: 2, lastFamily: 'leaf' });
    setCrop(world, 1, 'lettuce', 1.4, { moisture: 3, lastFamily: 'root' });
    setCrop(world, 2, 'carrot', 1, { moisture: 1, lastFamily: 'leaf' });
    setCrop(world, 3, 'strawberry', 3, { moisture: 2, lastFamily: 'flower' });
    setCrop(world, 4, 'sunflower', 2, { moisture: 2, lastFamily: 'berry' });
    setCrop(world, 5, 'tomato', 1.5, { moisture: 3, lastFamily: 'grain' });
    setCrop(world, 6, 'corn', 3, { moisture: 2, pest: true, lastFamily: 'fruit' });
    setCrop(world, 7, 'pumpkin', 2, { moisture: 1, lastFamily: 'root' });
    setCrop(world, 8, 'lettuce', 2, { moisture: 2, lastFamily: 'fruit' });
    setCrop(world, 9, 'radish', 0.4, { moisture: 3 });
    setCrop(world, 10, 'tomato', 4, { moisture: 2, lastFamily: 'leaf' });
    world.beds[11].lastFamily = 'root';
    world.beds[11].moisture = 2;
    stockSeeds(player, { radish: 4, lettuce: 3, carrot: 3, strawberry: 2, sunflower: 3, tomato: 2, corn: 2, pumpkin: 1 });
    player.harvest = { radish: 5, lettuce: 4, carrot: 2, strawberry: 3, sunflower: 1 };
    player.upgrades.scarecrow = true;
    world.stats.harvested = 15;
    world.stats.earned = 186;
    world.stats.watered = 34;
    world.stats.rotationBonus = 4;
    world.log = [
      '📜 Contract done: Salad Days — +20c + seeds!',
      'Planted Tomato — rotation bonus ×2!',
    ];
    player.x = 560; player.y = 640; player.targetX = 560; player.targetY = 640;
    game.hoverBed = 4;
    settle(game);
  } else if (name === 'harvest') {
    // Day 19, Autumn: baskets full, five beds READY at once, one contract
    // about to complete, the market paying autumn prices.
    world.day = 19;
    world.weather = WEATHERS[1];
    world.forecast = [WEATHERS[1], WEATHERS[0], WEATHERS[2]];
    player.coins = 246;
    player.water = 10;
    player.tool = 'harvest';
    setCrop(world, 0, 'pumpkin', 5, { moisture: 2, lastFamily: 'grain' });
    setCrop(world, 1, 'carrot', 3, { moisture: 2, lastFamily: 'leaf' });
    setCrop(world, 2, 'tomato', 4, { moisture: 1, lastFamily: 'fruit' });
    setCrop(world, 3, 'corn', 4, { moisture: 2, lastFamily: 'root' });
    setCrop(world, 4, 'strawberry', 3, { moisture: 2, lastFamily: 'flower' });
    setCrop(world, 5, 'sunflower', 3, { moisture: 3, lastFamily: 'berry' });
    setCrop(world, 6, 'pumpkin', 3.5, { moisture: 2, lastFamily: 'fruit' });
    setCrop(world, 7, 'carrot', 2, { moisture: 2 });
    setCrop(world, 8, 'lettuce', 2, { moisture: 2, lastFamily: 'root' });
    world.beds[9].lastFamily = 'fruit';
    world.beds[9].moisture = 2;
    setCrop(world, 10, 'radish', 2, { moisture: 2, lastFamily: 'leaf' });
    setCrop(world, 11, 'corn', 2.5, { moisture: 1, lastFamily: 'grain' });
    stockSeeds(player, { radish: 2, lettuce: 2, carrot: 4, strawberry: 1, sunflower: 2, tomato: 1, corn: 1, pumpkin: 2 });
    player.harvest = { radish: 8, lettuce: 7, carrot: 6, strawberry: 5, sunflower: 4, tomato: 3, corn: 2, pumpkin: 1 };
    player.upgrades.scarecrow = true;
    player.upgrades.bigCan = true;
    player.canSize = 16;
    player.water = 12;
    world.stats.harvested = 36;
    world.stats.earned = 412;
    world.stats.watered = 71;
    world.stats.rotationBonus = 9;
    player.contractsDone = 5;
    world.log = [
      'Harvested Pumpkin for 68c (rotation ×2)!',
      '📜 Contract done: Great Pumpkin — +40c + seeds!',
    ];
    player.x = 420; player.y = 640; player.targetX = 420; player.targetY = 640;
    game.hoverBed = 0;
    settle(game);
  } else if (name === 'storm') {
    // Day 24, Autumn storm: rain waters every bed, pests strike two beds,
    // the scarecrow and the sprinkler earn their keep.
    world.day = 24;
    world.weather = WEATHERS[3];
    world.forecast = [WEATHERS[2], WEATHERS[1], WEATHERS[0]];
    player.coins = 96;
    player.water = 16;
    player.canSize = 16;
    player.tool = 'water';
    for (const bed of world.beds) bed.moisture = 3;
    setCrop(world, 0, 'carrot', 2.5, { moisture: 3, lastFamily: 'leaf' });
    setCrop(world, 1, 'pumpkin', 4, { moisture: 3, lastFamily: 'fruit', pest: true });
    setCrop(world, 2, 'lettuce', 1, { moisture: 3 });
    setCrop(world, 3, 'corn', 3, { moisture: 3, lastFamily: 'root', pest: true });
    setCrop(world, 4, 'tomato', 3, { moisture: 3, lastFamily: 'grain' });
    setCrop(world, 5, 'carrot', 1.5, { moisture: 3, lastFamily: 'root' });
    setCrop(world, 6, 'pumpkin', 2, { moisture: 3, lastFamily: 'leaf' });
    setCrop(world, 7, 'radish', 2, { moisture: 3, lastFamily: 'fruit' });
    world.beds[8].lastFamily = 'grain';
    setCrop(world, 9, 'sunflower', 2, { moisture: 3, lastFamily: 'berry' });
    setCrop(world, 10, 'strawberry', 2, { moisture: 3, lastFamily: 'flower' });
    world.beds[11].lastFamily = 'root';
    stockSeeds(player, { radish: 3, lettuce: 2, carrot: 5, strawberry: 1, sunflower: 1, tomato: 1, corn: 2, pumpkin: 1 });
    player.harvest = { radish: 10, lettuce: 9, carrot: 11, strawberry: 6, sunflower: 5, tomato: 4, corn: 4, pumpkin: 3 };
    player.upgrades.scarecrow = true;
    player.upgrades.sprinkler = true;
    player.upgrades.bigCan = true;
    player.upgrades.greenhouse = true;
    world.stats.harvested = 52;
    world.stats.earned = 618;
    world.stats.watered = 96;
    world.stats.rotationBonus = 12;
    world.stats.pestsSquashed = 6;
    player.contractsDone = 8;
    world.log = [
      '⛈ Storm — rain waters every bed and refills the can.',
      '🐛 Pests on bed 4! Click them to squash.',
    ];
    player.x = 880; player.y = 660; player.targetX = 880; player.targetY = 660;
    game.hoverBed = 1;
    settle(game);
  } else if (name === 'finale') {
    // Day 28 done: the year's summary card over a full, tired garden.
    world.day = 28;
    world.weather = WEATHERS[0];
    world.forecast = [WEATHERS[0], WEATHERS[1], WEATHERS[1]];
    player.coins = 512;
    player.water = 6;
    player.tool = 'harvest';
    setCrop(world, 0, 'pumpkin', 5, { moisture: 1, lastFamily: 'grain' });
    setCrop(world, 1, 'carrot', 3, { moisture: 1, lastFamily: 'leaf' });
    setCrop(world, 2, 'tomato', 4, { moisture: 2, lastFamily: 'fruit' });
    world.beds[3].lastFamily = 'root';
    setCrop(world, 4, 'corn', 4, { moisture: 1, lastFamily: 'grain' });
    setCrop(world, 5, 'sunflower', 3, { moisture: 2, lastFamily: 'berry' });
    world.beds[6].lastFamily = 'fruit';
    setCrop(world, 7, 'strawberry', 3, { moisture: 1, lastFamily: 'flower' });
    world.beds[8].lastFamily = 'leaf';
    setCrop(world, 9, 'lettuce', 2, { moisture: 2, lastFamily: 'root' });
    world.beds[10].lastFamily = 'fruit';
    world.beds[11].lastFamily = 'grain';
    stockSeeds(player, { radish: 1, lettuce: 1, carrot: 2, strawberry: 1, sunflower: 1, tomato: 1, corn: 1, pumpkin: 1 });
    player.harvest = { radish: 14, lettuce: 12, carrot: 13, strawberry: 9, sunflower: 8, tomato: 7, corn: 6, pumpkin: 5 };
    player.upgrades.scarecrow = true;
    player.upgrades.sprinkler = true;
    player.upgrades.bigCan = true;
    player.upgrades.greenhouse = true;
    player.upgrades.trowel = true;
    world.stats.harvested = 74;
    world.stats.earned = 942;
    world.stats.watered = 138;
    world.stats.rotationBonus = 18;
    world.stats.pestsSquashed = 11;
    world.stats.composted = 5;
    player.contractsDone = 13;
    world.over = true;
    world.score = 512 + 74 * 5 + 13 * 25 + 18 * 10;
    world.grade = 'A — Fine Gardener';
    world.log = ['Year over! Score 1387 — A — Fine Gardener.'];
  }
}
