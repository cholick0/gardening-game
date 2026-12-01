// crops.js — the six original Sunpatch Hollow crops: growth time, prices,
// favourite seasons, water thirst and the colours each growth stage wears.

export const CROPS = [
  {
    id: 'pebble-pea', name: 'Pebble Pea', seedPrice: 4, sellPrice: 11,
    growDays: 3, thirst: 35, seasons: ['spring', 'summer'], regrows: false,
    leaf: '#4da34d', fruit: '#8fd45e', accent: '#d9f2a3',
    blurb: 'Quick little peas. The valley staple.',
  },
  {
    id: 'ember-pepper', name: 'Ember Pepper', seedPrice: 9, sellPrice: 27,
    growDays: 5, thirst: 55, seasons: ['summer'], regrows: false,
    leaf: '#2e7d46', fruit: '#e2492f', accent: '#ff9a3d',
    blurb: 'Loves heatwaves. Slow, fiery, valuable.',
  },
  {
    id: 'moonroot', name: 'Moonroot', seedPrice: 12, sellPrice: 40,
    growDays: 6, thirst: 45, seasons: ['autumn'], regrows: false,
    leaf: '#6d5ba8', fruit: '#c9a7eb', accent: '#f4e8ff',
    blurb: 'Glows at dusk. Autumn markets pay dearly.',
  },
  {
    id: 'cloudberry', name: 'Cloudberry', seedPrice: 16, sellPrice: 19,
    growDays: 4, thirst: 50, seasons: ['spring', 'summer', 'autumn'], regrows: true,
    leaf: '#3f8f7a', fruit: '#5b8def', accent: '#bcd8ff',
    blurb: 'A bush that fruits again every 2 days.',
  },
  {
    id: 'frostmint', name: 'Frostmint', seedPrice: 7, sellPrice: 24,
    growDays: 4, thirst: 30, seasons: ['winter'], regrows: false,
    leaf: '#7fc4bd', fruit: '#dffcf7', accent: '#ffffff',
    blurb: 'Thrives in snow when nothing else will.',
  },
  {
    id: 'goldwheat', name: 'Goldwheat', seedPrice: 14, sellPrice: 58,
    growDays: 7, thirst: 40, seasons: ['autumn', 'summer'], regrows: false,
    leaf: '#c9a227', fruit: '#f2c94c', accent: '#ffe9a3',
    blurb: 'A full week of patience, a sack of gold.',
  },
];

export function cropById(id) {
  return CROPS.find((c) => c.id === id) ?? null;
}

/** Growth stage 0..4 from a 0..1 progress value; 4 means ready to harvest. */
export function stageOf(progress) {
  if (progress >= 1) return 4;
  if (progress >= 0.72) return 3;
  if (progress >= 0.42) return 2;
  if (progress >= 0.16) return 1;
  return 0;
}

export const STAGE_NAMES = ['Seed', 'Sprout', 'Leafy', 'Budding', 'Ready!'];

/** True when the crop is in one of its favourite seasons (fast growth, high demand). */
export function inSeason(crop, seasonId) {
  return crop.seasons.includes(seasonId);
}
