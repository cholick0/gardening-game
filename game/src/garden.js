// garden.js — the soil beds themselves: every plot's moisture and fertility
// carry between days, crops grow overnight, and tools act on a plot at once.

import { cropById, inSeason } from './crops.js';
import { seasonOfDay, weatherOfDay } from './seasons.js';

export const COLS = 6;
export const ROWS = 4;
export const PLOT_COUNT = COLS * ROWS;

/** A fresh plot: damp-ish, fertile soil with nothing planted. */
export function makePlot(index) {
  return {
    index,
    cropId: null,
    progress: 0,        // 0..1 toward harvest
    moisture: 55,       // 0..100, carried between days
    fertility: 70,      // 0..100, carried between days
    wateredToday: false,
    plantedDay: 0,
  };
}

export function makeGarden() {
  return Array.from({ length: PLOT_COUNT }, (_, i) => makePlot(i));
}

/** Plant a seed in an empty plot. Returns a message for the log. */
export function plantCrop(plot, cropId, day) {
  const crop = cropById(cropId);
  plot.cropId = cropId;
  plot.progress = 0.02;
  plot.plantedDay = day;
  return `Planted ${crop.name}. It needs about ${crop.growDays} good days.`;
}

/** Water a plot: moisture jumps, and the crop notices immediately. */
export function waterPlot(plot) {
  plot.moisture = Math.min(100, plot.moisture + 55);
  plot.wateredToday = true;
  return plot.cropId ? 'Watered. The leaves perk up.' : 'Watered the empty bed.';
}

/** Spread compost: fertility up, moisture holds a little better tonight. */
export function compostPlot(plot) {
  plot.fertility = Math.min(100, plot.fertility + 35);
  plot.moisture = Math.min(100, plot.moisture + 8);
  return 'Compost worked in. The soil smells rich.';
}

/** Clear a plot with the shovel (crop removed, soil slightly disturbed). */
export function clearPlot(plot) {
  const had = plot.cropId ? cropById(plot.cropId).name : null;
  plot.cropId = null;
  plot.progress = 0;
  plot.fertility = Math.max(10, plot.fertility - 5);
  return had ? `Dug up the ${had}.` : 'Turned the soil over.';
}

/**
 * Harvest a ready plot. Regrowing bushes stay planted at mid-progress;
 * everything else leaves the bed empty and a little poorer.
 */
export function harvestPlot(plot) {
  const crop = cropById(plot.cropId);
  plot.fertility = Math.max(8, plot.fertility - 16);
  if (crop.regrows) {
    plot.progress = 0.55;
    return { crop, message: `Picked ${crop.name}! The bush will fruit again in ~2 days.` };
  }
  plot.cropId = null;
  plot.progress = 0;
  return { crop, message: `Harvested ${crop.name}!` };
}

export function isReady(plot) {
  return plot.cropId !== null && plot.progress >= 1;
}

/**
 * One night of growth for the whole garden. Moisture and fertility persist;
 * weather moves moisture, season match and soil health set the pace.
 * Returns a summary the day-end panel can show.
 */
export function growOvernight(garden, endingDay) {
  const weather = weatherOfDay(endingDay);
  const season = seasonOfDay(endingDay).id;
  let grew = 0, ripened = 0, thirsty = 0;
  for (const plot of garden) {
    plot.moisture = clamp(plot.moisture + weather.moistureDelta - (plot.cropId ? 6 : 0), 0, 100);
    plot.wateredToday = false;
    if (!plot.cropId) continue;
    const crop = cropById(plot.cropId);
    const wasReady = plot.progress >= 1;
    const waterFactor = plot.moisture >= crop.thirst ? 1 : plot.moisture >= crop.thirst * 0.5 ? 0.55 : 0.18;
    const soilFactor = 0.55 + (plot.fertility / 100) * 0.65;
    const seasonFactor = inSeason(crop, season) ? 1.45 : season === 'winter' && crop.id !== 'frostmint' ? 0.25 : 0.7;
    const gain = (1 / crop.growDays) * waterFactor * soilFactor * seasonFactor * (1 + weather.growthBonus);
    if (gain > 0.01) grew++;
    if (waterFactor < 0.6) thirsty++;
    plot.progress = Math.min(1, plot.progress + gain);
    if (!wasReady && plot.progress >= 1) ripened++;
    plot.fertility = Math.max(5, plot.fertility - 2);
  }
  return { weather, grew, ripened, thirsty };
}

export function clamp(v, lo, hi) {
  return Math.max(lo, Math.min(hi, v));
}
