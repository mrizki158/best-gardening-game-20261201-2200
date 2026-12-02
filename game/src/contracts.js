// The contract board: 24 jobs from the village market. Three are active
// at a time; finish one and the next in the queue takes its place.
// Rewards are coins plus a seed bonus, so contracts drive what you plant.
export const CONTRACTS = [
  { id: 'c01', name: 'First Sprout', text: 'Harvest 3 radishes', need: 3, kind: 'harvest', crop: 'radish', reward: 15, seeds: { lettuce: 2 } },
  { id: 'c02', name: 'Salad Days', text: 'Harvest 5 lettuces', need: 5, kind: 'harvest', crop: 'lettuce', reward: 20, seeds: { carrot: 2 } },
  { id: 'c03', name: 'Root Cellar', text: 'Harvest 6 carrots', need: 6, kind: 'harvest', crop: 'carrot', reward: 25, seeds: { tomato: 2 } },
  { id: 'c04', name: 'Berry Rush', text: 'Harvest 4 strawberries', need: 4, kind: 'harvest', crop: 'strawberry', reward: 30, seeds: { strawberry: 2 } },
  { id: 'c05', name: 'Sun Court', text: 'Harvest 4 sunflowers', need: 4, kind: 'harvest', crop: 'sunflower', reward: 25, seeds: { sunflower: 2 } },
  { id: 'c06', name: 'Sauce Pot', text: 'Harvest 5 tomatoes', need: 5, kind: 'harvest', crop: 'tomato', reward: 35, seeds: { corn: 2 } },
  { id: 'c07', name: 'Cornucopia', text: 'Harvest 5 corns', need: 5, kind: 'harvest', crop: 'corn', reward: 35, seeds: { pumpkin: 1 } },
  { id: 'c08', name: 'Great Pumpkin', text: 'Harvest 3 pumpkins', need: 3, kind: 'harvest', crop: 'pumpkin', reward: 40, seeds: { pumpkin: 2 } },
  { id: 'c09', name: 'Rainmaker', text: 'Water beds 20 times', need: 20, kind: 'stat', stat: 'watered', reward: 20, seeds: { radish: 3 } },
  { id: 'c10', name: 'Rotation Master', text: 'Earn 3 rotation bonuses', need: 3, kind: 'stat', stat: 'rotationBonus', reward: 30, seeds: { lettuce: 2 } },
  { id: 'c11', name: 'Pest Patrol', text: 'Squash 5 pests', need: 5, kind: 'stat', stat: 'pestsSquashed', reward: 25, seeds: { carrot: 2 } },
  { id: 'c12', name: 'Green Thumb', text: 'Reach 300 coins', need: 300, kind: 'coins', reward: 30, seeds: { tomato: 2 } },
  { id: 'c13', name: 'Full Basket', text: 'Harvest 25 crops in total', need: 25, kind: 'stat', stat: 'harvested', reward: 35, seeds: { corn: 2 } },
  { id: 'c14', name: 'Compost King', text: 'Compost 4 beds', need: 4, kind: 'stat', stat: 'composted', reward: 20, seeds: { pumpkin: 1 } },
  { id: 'c15', name: 'Market Ace', text: 'Earn 150 coins in total', need: 150, kind: 'stat', stat: 'earned', reward: 25, seeds: { sunflower: 2 } },
  { id: 'c16', name: 'Busy Hands', text: 'Plant 20 crops', need: 20, kind: 'stat', stat: 'planted', reward: 25, seeds: { radish: 2 } },
  { id: 'c17', name: 'Bee Friend', text: 'Plant 4 sunflowers', need: 4, kind: 'plantedCrop', crop: 'sunflower', reward: 20, seeds: { strawberry: 1 } },
  { id: 'c18', name: 'Pumpkin King', text: 'Harvest 6 pumpkins in total', need: 6, kind: 'harvest', crop: 'pumpkin', reward: 50, seeds: { pumpkin: 2 } },
  { id: 'c19', name: 'Strawberry Fields', text: 'Harvest 10 strawberries', need: 10, kind: 'harvest', crop: 'strawberry', reward: 45, seeds: { strawberry: 3 } },
  { id: 'c20', name: 'Seasonal Chef', text: 'Harvest 12 crops of any kind', need: 12, kind: 'stat', stat: 'harvested', reward: 30, seeds: { lettuce: 2 } },
  { id: 'c21', name: 'Summer Bounty', text: 'Earn 250 coins in total', need: 250, kind: 'stat', stat: 'earned', reward: 35, seeds: { tomato: 2 } },
  { id: 'c22', name: 'Deep Roots', text: 'Harvest 8 carrots in total', need: 8, kind: 'harvest', crop: 'carrot', reward: 30, seeds: { carrot: 3 } },
  { id: 'c23', name: 'Flower Power', text: 'Harvest 8 sunflowers', need: 8, kind: 'harvest', crop: 'sunflower', reward: 30, seeds: { sunflower: 3 } },
  { id: 'c24', name: 'Millionaire Sprout', text: 'Reach 600 coins', need: 600, kind: 'coins', reward: 60, seeds: { pumpkin: 2 } },
];

export function makeContractBoard() {
  return {
    queue: CONTRACTS.map((c) => c.id),
    active: CONTRACTS.slice(0, 3).map((c) => ({ id: c.id, progress: 0, done: false })),
    plantedCrop: {},
  };
}

export function contractById(id) {
  return CONTRACTS.find((c) => c.id === id) || null;
}

export function contractProgress(board, contract, world, player) {
  if (contract.kind === 'harvest') return player.harvest[contract.crop] || 0;
  if (contract.kind === 'stat') return world.stats[contract.stat] || 0;
  if (contract.kind === 'coins') return player.coins;
  if (contract.kind === 'plantedCrop') return board.plantedCrop[contract.crop] || 0;
  return 0;
}

// Check every active contract; completed ones pay out and are replaced
// from the queue. Returns the names of contracts completed this call.
export function updateContracts(board, world, player) {
  const finished = [];
  for (const slot of board.active) {
    if (slot.done) continue;
    const contract = contractById(slot.id);
    slot.progress = contractProgress(board, contract, world, player);
    if (slot.progress >= contract.need) {
      slot.done = true;
      player.coins += contract.reward;
      for (const [seed, n] of Object.entries(contract.seeds || {})) {
        player.seeds[seed] = (player.seeds[seed] || 0) + n;
      }
      player.contractsDone += 1;
      world.log.push(`📜 Contract done: ${contract.name} — +${contract.reward}c + seeds!`);
      finished.push(contract.name);
      const used = new Set(board.active.map((a) => a.id));
      const replacement = board.queue.find((id) => !used.has(id));
      if (replacement) {
        slot.id = replacement;
        slot.progress = 0;
        slot.done = false;
      }
    }
  }
  return finished;
}

export function notePlantedCrop(board, cropId) {
  board.plantedCrop[cropId] = (board.plantedCrop[cropId] || 0) + 1;
}
