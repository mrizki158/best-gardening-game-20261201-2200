// The tool shop: six upgrades that change how the garden plays, from a
// bigger can to a greenhouse that keeps winter from stopping growth.
export const UPGRADES = [
  {
    id: 'bigCan', name: 'Big Can', cost: 40,
    text: 'Watering can holds 16, not 10',
    apply(player) { player.canSize = 16; player.water = 16; },
  },
  {
    id: 'trowel', name: 'Copper Trowel', cost: 35,
    text: 'New plantings start 1 day grown',
    apply() {},
  },
  {
    id: 'scarecrow', name: 'Scarecrow', cost: 60,
    text: 'Pests never land near the middle beds',
    apply() {},
  },
  {
    id: 'compost', name: 'Compost Bin', cost: 25,
    text: 'Click an empty bed to reset its memory',
    apply() {},
  },
  {
    id: 'sprinkler', name: 'Sprinkler', cost: 80,
    text: 'Waters the top row every morning',
    apply() {},
  },
  {
    id: 'greenhouse', name: 'Greenhouse', cost: 120,
    text: 'Winter no longer slows growth',
    apply() {},
  },
];

export function buyUpgrade(world, player, upgradeId) {
  const upgrade = UPGRADES.find((u) => u.id === upgradeId);
  if (!upgrade || player.upgrades[upgradeId]) return false;
  if (player.coins < upgrade.cost) {
    world.log.push(`Not enough coins for ${upgrade.name} (${upgrade.cost}c).`);
    return false;
  }
  player.coins -= upgrade.cost;
  player.upgrades[upgradeId] = true;
  upgrade.apply(player);
  world.log.push(`🛠 Bought ${upgrade.name} — ${upgrade.text}.`);
  return true;
}
