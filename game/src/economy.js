// economy.js — coins, the seed shop, the harvest basket and daily market
// prices. In-season crops fetch a demand bonus, so *when* you sell matters.

import { CROPS, cropById, inSeason } from './crops.js';
import { dayHash, seasonOfDay } from './seasons.js';

export function makeWallet() {
  const seeds = {};
  const basket = {};
  for (const c of CROPS) { seeds[c.id] = 0; basket[c.id] = 0; }
  seeds['pebble-pea'] = 4;
  seeds['cloudberry'] = 1;
  return { coins: 60, seeds, basket, lifetimeEarned: 0, harvests: 0 };
}

/** Today's market price for a crop: base ±20% daily wobble, +40% in season. */
export function marketPrice(cropId, day) {
  const crop = cropById(cropId);
  const wobble = 0.8 + dayHash(day, cropId.length * 31 + crop.seedPrice) * 0.4;
  const demand = inSeason(crop, seasonOfDay(day).id) ? 1.4 : 1;
  return Math.max(1, Math.round(crop.sellPrice * wobble * demand));
}

export function buySeed(wallet, cropId) {
  const crop = cropById(cropId);
  if (wallet.coins < crop.seedPrice) return `Not enough coins for ${crop.name} seeds (${crop.seedPrice}).`;
  wallet.coins -= crop.seedPrice;
  wallet.seeds[cropId] += 1;
  return `Bought 1 ${crop.name} seed for ${crop.seedPrice} coins.`;
}

export function spendSeed(wallet, cropId) {
  if (wallet.seeds[cropId] <= 0) return false;
  wallet.seeds[cropId] -= 1;
  return true;
}

export function addToBasket(wallet, cropId) {
  wallet.basket[cropId] += 1;
  wallet.harvests += 1;
}

/** Sell everything in the basket at today's prices. Returns coins earned. */
export function sellBasket(wallet, day) {
  let earned = 0;
  const lines = [];
  for (const c of CROPS) {
    const n = wallet.basket[c.id];
    if (n <= 0) continue;
    const price = marketPrice(c.id, day);
    earned += n * price;
    lines.push(`${n}× ${c.name} @ ${price}`);
    wallet.basket[c.id] = 0;
  }
  wallet.coins += earned;
  wallet.lifetimeEarned += earned;
  return { earned, lines };
}

export function basketValue(wallet, day) {
  return CROPS.reduce((sum, c) => sum + wallet.basket[c.id] * marketPrice(c.id, day), 0);
}

/** Renown score: lifetime earnings plus a nod to every harvest. */
export function renownOf(wallet) {
  return wallet.lifetimeEarned + wallet.harvests * 10;
}

/** A gentle season goal so each 7-day stretch has a target to chase. */
export function seasonGoal(day) {
  const season = seasonOfDay(day);
  const goals = { spring: 120, summer: 180, autumn: 240, winter: 120 };
  return { season: season.name, target: goals[season.id] };
}
