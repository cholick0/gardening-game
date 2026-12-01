// shots.js — screenshot presets (?shot=cover|plant|harvest|winter): each one
// arranges a real, playable garden state so the maker's screenshots show the
// beds, the watering can, the inventory and the calendar at their best.

import { CROPS } from './crops.js';

function setPlot(state, index, cropId, progress, moisture, fertility) {
  const p = state.garden[index];
  p.cropId = cropId; p.progress = progress; p.moisture = moisture; p.fertility = fertility;
}

function fillWallet(state, coins, seeds, basket) {
  state.wallet.coins = coins;
  for (const c of CROPS) {
    state.wallet.seeds[c.id] = seeds[c.id] ?? 0;
    state.wallet.basket[c.id] = basket[c.id] ?? 0;
  }
}

/** Cover: a summer garden in full swing — every growth stage on show. */
export function applyCoverShot(state) {
  state.day = 12; // Summer, day 5
  state.selected = 14;
  state.tool = 'water';
  state.stamina = 15;
  const layout = [
    ['goldwheat', 1, 62, 58], ['goldwheat', 0.8, 55, 64], ['ember-pepper', 1, 70, 60], ['ember-pepper', 0.55, 48, 66], ['pebble-pea', 1, 66, 72], ['pebble-pea', 0.3, 52, 70],
    ['cloudberry', 1, 74, 62], ['cloudberry', 0.62, 58, 68], ['moonroot', 0.45, 60, 74], ['pebble-pea', 0.85, 64, 69], ['ember-pepper', 0.25, 44, 71], ['goldwheat', 0.5, 57, 63],
    ['pebble-pea', 0.12, 80, 76], ['cloudberry', 0.9, 69, 65], ['ember-pepper', 0.95, 72, 59], ['goldwheat', 0.2, 51, 67], [null, 0, 38, 82], ['pebble-pea', 0.6, 61, 73],
    ['moonroot', 0.15, 47, 78], [null, 0, 30, 85], ['cloudberry', 0.35, 56, 70], ['pebble-pea', 1, 68, 66], ['ember-pepper', 0.7, 63, 61], ['goldwheat', 0.65, 59, 64],
  ];
  layout.forEach(([crop, prog, moist, fert], i) => setPlot(state, i, crop, prog, moist, fert));
  fillWallet(state, 142,
    { 'pebble-pea': 6, 'ember-pepper': 3, 'moonroot': 2, 'cloudberry': 2, 'frostmint': 0, 'goldwheat': 4 },
    { 'pebble-pea': 3, 'ember-pepper': 2, 'cloudberry': 4, 'goldwheat': 1 });
  state.wallet.lifetimeEarned = 236; state.wallet.harvests = 11;
  state.waterAnimUntil = performance.now() + 60000;
  state.log = ['Summer market is hungry for Ember Peppers!', 'Watered the peppers — they perk right up.', '3 beds are ready to harvest.'];
}

/** Planting: early spring, first seeds going in. */
export function applyPlantShot(state) {
  state.day = 3; // Spring, day 3
  state.selected = 8;
  state.tool = 'plant';
  state.seedChoice = 'pebble-pea';
  state.stamina = 19;
  const layout = [
    ['pebble-pea', 0.2, 66, 74], ['pebble-pea', 0.05, 70, 72], [null, 0, 58, 80], [null, 0, 44, 84], ['cloudberry', 0.1, 62, 70], [null, 0, 40, 86],
    ['pebble-pea', 0.35, 64, 71], [null, 0, 52, 82], ['pebble-pea', 0.02, 78, 75], [null, 0, 36, 88], [null, 0, 48, 83], ['cloudberry', 0.28, 60, 69],
    [null, 0, 42, 85], [null, 0, 55, 81], [null, 0, 38, 87], [null, 0, 50, 84], [null, 0, 34, 89], [null, 0, 46, 82],
    [null, 0, 40, 86], [null, 0, 52, 80], [null, 0, 36, 88], [null, 0, 44, 83], [null, 0, 48, 81], [null, 0, 38, 85],
  ];
  layout.forEach(([crop, prog, moist, fert], i) => setPlot(state, i, crop, prog, moist, fert));
  fillWallet(state, 48,
    { 'pebble-pea': 5, 'ember-pepper': 1, 'moonroot': 0, 'cloudberry': 2, 'frostmint': 0, 'goldwheat': 0 },
    {});
  state.log = ['Spring rains left the soil soft and rich.', 'Planted Pebble Pea — ready in about 3 days.', 'Tip: Cloudberry bushes fruit again and again.'];
}

/** Harvest: autumn gold — Moonroots glowing, Goldwheat ripe, basket full. */
export function applyHarvestShot(state) {
  state.day = 19; // Autumn, day 5
  state.selected = 2;
  state.tool = 'harvest';
  state.stamina = 11;
  const layout = [
    ['goldwheat', 1, 58, 52], ['goldwheat', 1, 55, 49], ['moonroot', 1, 64, 57], ['moonroot', 0.85, 60, 61], ['cloudberry', 1, 66, 55], ['pebble-pea', 0.5, 50, 63],
    ['moonroot', 1, 62, 54], ['goldwheat', 0.9, 57, 50], ['moonroot', 0.6, 59, 66], ['goldwheat', 1, 61, 48], ['ember-pepper', 0.4, 45, 58], ['cloudberry', 0.75, 63, 60],
    ['goldwheat', 0.7, 54, 56], ['moonroot', 0.3, 52, 72], [null, 0, 35, 78], ['moonroot', 1, 65, 53], ['goldwheat', 0.45, 49, 62], ['pebble-pea', 0.9, 58, 64],
    [null, 0, 30, 80], ['cloudberry', 0.55, 57, 68], ['goldwheat', 0.25, 47, 70], ['moonroot', 0.5, 55, 65], [null, 0, 33, 79], ['goldwheat', 1, 60, 51],
  ];
  layout.forEach(([crop, prog, moist, fert], i) => setPlot(state, i, crop, prog, moist, fert));
  fillWallet(state, 268,
    { 'pebble-pea': 2, 'ember-pepper': 0, 'moonroot': 3, 'cloudberry': 1, 'frostmint': 4, 'goldwheat': 2 },
    { 'moonroot': 4, 'goldwheat': 3, 'cloudberry': 5, 'pebble-pea': 2 });
  state.wallet.lifetimeEarned = 512; state.wallet.harvests = 27;
  state.log = ['Harvested Moonroot! It glows in the basket.', 'Autumn demand: Moonroot prices are up 40%.', 'Frostmint seeds ready for the coming snow.'];
}

/** Winter: snow on the beds, Frostmint thriving, calendar in its last week. */
export function applyWinterShot(state) {
  state.day = 25; // Winter, day 4
  state.selected = 7;
  state.tool = 'water';
  state.stamina = 17;
  const layout = [
    ['frostmint', 1, 58, 66], ['frostmint', 0.7, 54, 70], ['frostmint', 0.35, 60, 72], [null, 0, 62, 80], ['frostmint', 0.9, 57, 68], [null, 0, 58, 82],
    ['frostmint', 0.5, 55, 71], ['frostmint', 1, 61, 64], ['cloudberry', 0.4, 50, 60], ['frostmint', 0.15, 63, 74], [null, 0, 56, 84], ['frostmint', 0.8, 59, 67],
    [null, 0, 60, 83], ['frostmint', 0.25, 52, 73], [null, 0, 54, 85], ['frostmint', 0.6, 58, 69], ['goldwheat', 0.3, 48, 58], [null, 0, 57, 81],
    ['frostmint', 0.45, 56, 70], [null, 0, 59, 84], ['frostmint', 0.05, 64, 75], [null, 0, 55, 82], ['frostmint', 0.95, 60, 65], [null, 0, 53, 86],
  ];
  layout.forEach(([crop, prog, moist, fert], i) => setPlot(state, i, crop, prog, moist, fert));
  fillWallet(state, 196,
    { 'pebble-pea': 3, 'ember-pepper': 2, 'moonroot': 1, 'cloudberry': 1, 'frostmint': 6, 'goldwheat': 1 },
    { 'frostmint': 5, 'moonroot': 1, 'cloudberry': 2 });
  state.wallet.lifetimeEarned = 640; state.wallet.harvests = 34;
  state.waterAnimUntil = performance.now() + 60000;
  state.log = ['Snow fell overnight — Frostmint loves it.', 'Other crops crawl in winter. Plan for spring!', 'Year ends in 3 days. Sell before the thaw.'];
}

export function applyShotPreset(state, shot) {
  if (shot === 'cover') applyCoverShot(state);
  else if (shot === 'plant') applyPlantShot(state);
  else if (shot === 'harvest') applyHarvestShot(state);
  else if (shot === 'winter') applyWinterShot(state);
  else return false;
  state.weather = undefined; // main.js re-derives it from the day
  return true;
}
