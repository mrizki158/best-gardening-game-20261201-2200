// The eight crops of Loam & Lore. Each crop is a different bet: fast cheap
// roots pay this week, slow fruit pays at the end of the season, and the
// berry comes back for a second harvest. Families drive the soil-memory
// rule: a bed remembers the last family it grew, and rotating families
// doubles the yield while repeating one halves it.
export const CROPS = [
  {
    id: 'radish', name: 'Radish', family: 'root', days: 2, cost: 3, base: 8,
    season: 'Spring', color: '#e14b5a', leaf: '#4da34d',
    blurb: '2 days · quick cash',
  },
  {
    id: 'lettuce', name: 'Lettuce', family: 'leaf', days: 2, cost: 4, base: 10,
    season: 'Spring', color: '#7cc24a', leaf: '#5da83c',
    blurb: '2 days · salad staple',
  },
  {
    id: 'carrot', name: 'Carrot', family: 'root', days: 3, cost: 5, base: 14,
    season: 'Autumn', color: '#ef7d2e', leaf: '#4da34d',
    blurb: '3 days · winter-hardy',
  },
  {
    id: 'strawberry', name: 'Strawberry', family: 'berry', days: 3, cost: 8, base: 16,
    season: 'Summer', color: '#d92638', leaf: '#3f8f3f',
    blurb: '3 days · harvests twice',
  },
  {
    id: 'sunflower', name: 'Sunflower', family: 'flower', days: 3, cost: 6, base: 15,
    season: 'Summer', color: '#f2b705', leaf: '#4da34d',
    blurb: '3 days · bees help',
  },
  {
    id: 'tomato', name: 'Tomato', family: 'fruit', days: 4, cost: 8, base: 22,
    season: 'Summer', color: '#d9382b', leaf: '#3f8f3f',
    blurb: '4 days · summer gold',
  },
  {
    id: 'corn', name: 'Corn', family: 'grain', days: 4, cost: 7, base: 20,
    season: 'Summer', color: '#f5c542', leaf: '#6fae3f',
    blurb: '4 days · tall & steady',
  },
  {
    id: 'pumpkin', name: 'Pumpkin', family: 'fruit', days: 5, cost: 10, base: 34,
    season: 'Autumn', color: '#e8721c', leaf: '#4da34d',
    blurb: '5 days · the big payoff',
  },
];

export const FAMILIES = {
  root: { name: 'Root', color: '#e08a4b' },
  leaf: { name: 'Leaf', color: '#7cc24a' },
  berry: { name: 'Berry', color: '#d92638' },
  flower: { name: 'Flower', color: '#f2b705' },
  fruit: { name: 'Fruit', color: '#d9382b' },
  grain: { name: 'Grain', color: '#f5c542' },
};

export function cropById(id) {
  return CROPS.find((c) => c.id === id) || null;
}

// Season growth factor: a crop grows at full speed in its own season,
// half speed out of it, and winter nearly stops everything except hardy
// carrots (the greenhouse upgrade removes the winter penalty).
export function seasonFactor(crop, season, hasGreenhouse) {
  if (season === 'Winter') {
    if (hasGreenhouse) return crop.season === 'Winter' ? 1 : 0.75;
    return crop.id === 'carrot' ? 1 : 0.25;
  }
  return crop.season === season ? 1 : 0.5;
}

// Rotation multiplier for planting `crop` in a bed whose last family was
// `lastFamily`: null (fresh bed) pays 1, a different family pays 2,
// the same family pays 0.5. This is the game's one-sentence mechanic:
// soil remembers — rotate and the bed pays double.
export function rotationMultiplier(crop, lastFamily) {
  if (!lastFamily) return 1;
  return lastFamily === crop.family ? 0.5 : 2;
}
