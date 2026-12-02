// The gardener: coins, seeds, harvest basket, the watering can, and the
// tool belt. The gardener walks to the bed you click and holds the
// watering can in hand whenever the can is the active tool.
export function makePlayer() {
  return {
    x: 640, y: 660, // garden-floor position (px)
    targetX: 640, targetY: 660,
    facing: 1,
    coins: 40,
    water: 10,
    canSize: 10,
    seeds: { radish: 3, lettuce: 3, carrot: 2, strawberry: 1, sunflower: 2, tomato: 1, corn: 1, pumpkin: 1 },
    harvest: {},
    tool: 'water', // 'water' | 'harvest' | 'shovel' | 'seed:<id>'
    selectedSeed: 'radish',
    upgrades: {
      bigCan: false, trowel: false, scarecrow: false,
      compost: false, sprinkler: false, greenhouse: false,
    },
    contractsDone: 0,
  };
}

export function refillCan(world, player) {
  if (player.water >= player.canSize) {
    world.log.push('The can is already full.');
    return false;
  }
  player.water = player.canSize;
  world.log.push('💧 Can refilled at the well.');
  return true;
}

export function updatePlayer(player, dt) {
  const dx = player.targetX - player.x;
  const dy = player.targetY - player.y;
  const dist = Math.hypot(dx, dy);
  if (dist > 2) {
    const step = Math.min(dist, 260 * dt);
    player.x += (dx / dist) * step;
    player.y += (dy / dist) * step;
    player.facing = dx >= 0 ? 1 : -1;
  }
}
