// main.js — Sunpatch Hollow's game loop and day cycle: holds the state,
// applies tools to beds, ends each day with overnight growth, and keeps
// the calendar, inventory, shop and plot panels in sync with the garden.

import { CROPS, cropById, stageOf, STAGE_NAMES } from './crops.js';
import { calendarCells, dayInSeason, seasonOfDay, weatherOfDay, yearOfDay } from './seasons.js';
import { compostPlot, clearPlot, growOvernight, harvestPlot, isReady, makeGarden, plantCrop, waterPlot } from './garden.js';
import { addToBasket, basketValue, buySeed, makeWallet, marketPrice, renownOf, seasonGoal, sellBasket, spendSeed } from './economy.js';
import { playCoinSound, playCompostSound, playDeniedSound, playHarvestSound, playPlantSound, playSleepSound, playWaterSound } from './audio.js';
import { plotRect, renderGarden } from './render.js';
import { bindInput, TOOLS } from './input.js';
import { applyShotPreset } from './shots.js';

const MAX_STAMINA = 24;

const state = {
  day: 1,
  garden: makeGarden(),
  wallet: makeWallet(),
  tool: 'plant',
  seedChoice: 'pebble-pea',
  selected: 0,
  hover: -1,
  stamina: MAX_STAMINA,
  mouse: { x: 0, y: 0, inside: false },
  particles: [],
  floaters: [],
  waterAnimUntil: 0,
  weather: weatherOfDay(1),
  log: ['Welcome to Sunpatch Hollow! Plant your first Pebble Peas.', 'Click a bed to use the held tool. Press Enter to sleep.'],
  daySummary: null,
};

const $ = (id) => document.getElementById(id);
const canvas = $('garden');
const ctx = canvas.getContext('2d');

function logMessage(text) {
  state.log.unshift(text);
  state.log = state.log.slice(0, 4);
}

function spawnParticles(index, color, count = 12) {
  const r = plotRect(index);
  for (let i = 0; i < count; i++) {
    state.particles.push({
      x: r.x + 14 + Math.random() * (r.w - 28),
      y: r.y + r.h - 18 - Math.random() * 14,
      vx: (Math.random() - 0.5) * 1.4,
      vy: -0.6 - Math.random() * 1.6,
      size: 2 + Math.random() * 2.6,
      color, life: 1,
    });
  }
}

function spawnFloater(index, text, color = '#fff3b0') {
  const r = plotRect(index);
  state.floaters.push({ x: r.x + r.w / 2, y: r.y + 6, text, color, life: 1 });
}

function spendStamina() {
  if (state.stamina <= 0) {
    logMessage('You are worn out. Sleep to start a fresh day.');
    playDeniedSound();
    return false;
  }
  state.stamina -= 1;
  return true;
}

/** Apply the currently held tool to a plot — the heart of the game. */
function applyTool(index) {
  const plot = state.garden[index];
  if (state.tool === 'plant') {
    if (plot.cropId) { logMessage('That bed is already planted.'); playDeniedSound(); return refreshUi(); }
    if (!spendStamina()) return refreshUi();
    if (!spendSeed(state.wallet, state.seedChoice)) {
      state.stamina += 1;
      logMessage(`No ${cropById(state.seedChoice).name} seeds left — buy more in the shop.`);
      playDeniedSound();
      return refreshUi();
    }
    logMessage(plantCrop(plot, state.seedChoice, state.day));
    spawnParticles(index, '#7ee787', 10);
    spawnFloater(index, '🌱 planted');
    playPlantSound();
  } else if (state.tool === 'water') {
    if (!spendStamina()) return refreshUi();
    logMessage(waterPlot(plot));
    state.waterAnimUntil = performance.now() + 900;
    spawnParticles(index, '#7ec8ff', 16);
    spawnFloater(index, '💧 watered', '#bfe3ff');
    playWaterSound();
  } else if (state.tool === 'harvest') {
    if (!isReady(plot)) {
      logMessage(plot.cropId ? `${cropById(plot.cropId).name} is still ${STAGE_NAMES[stageOf(plot.progress)].toLowerCase()}.` : 'Nothing to harvest here.');
      playDeniedSound();
      return refreshUi();
    }
    if (!spendStamina()) return refreshUi();
    const { crop, message } = harvestPlot(plot);
    addToBasket(state.wallet, crop.id);
    logMessage(message);
    spawnParticles(index, crop.accent, 18);
    spawnFloater(index, `+1 ${crop.name}`, '#ffd94d');
    playHarvestSound();
  } else if (state.tool === 'compost') {
    if (!spendStamina()) return refreshUi();
    logMessage(compostPlot(plot));
    spawnParticles(index, '#a8c686', 10);
    spawnFloater(index, '🍃 composted', '#d7f0b2');
    playCompostSound();
  } else if (state.tool === 'shovel') {
    if (!spendStamina()) return refreshUi();
    logMessage(clearPlot(plot));
    spawnParticles(index, '#c9a876', 8);
    playCompostSound();
  }
  refreshUi();
}

/** End the day: overnight growth, weather rolls on, stamina refills. */
function endDay() {
  const summary = growOvernight(state.garden, state.day);
  const readyNow = state.garden.filter(isReady).length;
  state.day += 1;
  state.stamina = MAX_STAMINA;
  state.weather = weatherOfDay(state.day);
  const season = seasonOfDay(state.day);
  state.daySummary = {
    title: `${season.icon} ${season.name} — Day ${dayInSeason(state.day)} of 7 · Year ${yearOfDay(state.day)}`,
    lines: [
      `${summary.weather.icon} Yesterday was ${summary.weather.name.toLowerCase()}: ${summary.grew} beds grew, ${summary.ripened} ripened.`,
      summary.thirsty > 0 ? `⚠️ ${summary.thirsty} beds were thirsty — water before sleeping.` : 'Every bed had enough to drink.',
      readyNow > 0 ? `✨ ${readyNow} bed${readyNow > 1 ? 's are' : ' is'} ready to harvest!` : 'Nothing ripe yet — patience, gardener.',
      `Today: ${state.weather.icon} ${state.weather.name}. Market wants ${season.demand}.`,
    ],
  };
  logMessage(`A new day dawns: ${season.name}, day ${dayInSeason(state.day)}.`);
  playSleepSound();
  refreshUi();
}

function cycleSeed(dir) {
  const ids = CROPS.map((c) => c.id);
  const at = ids.indexOf(state.seedChoice);
  state.seedChoice = ids[(at + dir + ids.length) % ids.length];
  state.tool = 'plant';
}

function setTool(id) {
  state.tool = id;
}

// --------------------------------------------------------------- UI panels

function refreshCalendar() {
  const season = seasonOfDay(state.day);
  $('cal-title').textContent = `${season.icon} ${season.name} · Day ${dayInSeason(state.day)}/7 · Year ${yearOfDay(state.day)}`;
  $('cal-weather').textContent = `Today ${state.weather.icon} ${state.weather.name} · Tomorrow ${weatherOfDay(state.day + 1).icon} ${weatherOfDay(state.day + 1).name}`;
  const grid = $('cal-grid');
  grid.innerHTML = '';
  for (const cell of calendarCells(state.day)) {
    const div = document.createElement('div');
    div.className = 'cal-cell' + (cell.isToday ? ' today' : '') + (cell.isPast ? ' past' : '');
    div.title = `${cell.season.name} day ${cell.dayInSeason} — ${cell.weather.name}`;
    div.textContent = cell.dayInSeason === 1 ? cell.season.icon : cell.weather.icon;
    grid.appendChild(div);
  }
}

function refreshHud() {
  $('hud-coins').textContent = `🪙 ${state.wallet.coins} coins`;
  $('hud-renown').textContent = `⭐ Renown ${renownOf(state.wallet)}`;
  const goal = seasonGoal(state.day);
  $('hud-goal').textContent = `🎯 ${goal.season} goal: earn ${goal.target} (basket worth ${basketValue(state.wallet, state.day)})`;
  $('hud-stamina').textContent = `☀️ Energy ${state.stamina}/${MAX_STAMINA}`;
  $('stamina-fill').style.width = `${(state.stamina / MAX_STAMINA) * 100}%`;
}

function refreshTools() {
  const row = $('tool-row');
  row.innerHTML = '';
  for (const tool of TOOLS) {
    const b = document.createElement('button');
    b.className = 'tool-btn' + (state.tool === tool.id ? ' active' : '');
    b.textContent = `${tool.icon} ${tool.name} (${tool.key})`;
    b.onclick = () => { setTool(tool.id); refreshUi(); };
    row.appendChild(b);
  }
  const seedRow = $('seed-row');
  seedRow.innerHTML = '';
  for (const crop of CROPS) {
    const b = document.createElement('button');
    b.className = 'seed-btn' + (state.seedChoice === crop.id ? ' active' : '');
    b.innerHTML = `<span class="swatch" style="background:${crop.fruit}"></span>${crop.name} ×${state.wallet.seeds[crop.id]}`;
    b.title = `${crop.blurb} Grows in ~${crop.growDays} days. Loves ${crop.seasons.join(', ')}.`;
    b.onclick = () => { state.seedChoice = crop.id; state.tool = 'plant'; refreshUi(); };
    seedRow.appendChild(b);
  }
}

function refreshInventory() {
  const inv = $('inventory');
  inv.innerHTML = '';
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'inv-row';
    row.innerHTML = `<span><span class="swatch" style="background:${crop.fruit}"></span>${crop.name}</span>` +
      `<span>🌱 ${state.wallet.seeds[crop.id]} · 🧺 ${state.wallet.basket[crop.id]} @ ${marketPrice(crop.id, state.day)}</span>`;
    inv.appendChild(row);
  }
  $('sell-btn').textContent = `Sell basket (${basketValue(state.wallet, state.day)} coins)`;
}

function refreshShop() {
  const shop = $('shop');
  shop.innerHTML = '';
  for (const crop of CROPS) {
    const row = document.createElement('div');
    row.className = 'shop-row';
    const inSeasonNow = crop.seasons.includes(seasonOfDay(state.day).id);
    row.innerHTML = `<span>${crop.name} <small>${crop.growDays}d · ${crop.seasons.join('/')}${inSeasonNow ? ' ★' : ''}</small></span>`;
    const b = document.createElement('button');
    b.textContent = `Buy seed · ${crop.seedPrice}`;
    b.disabled = state.wallet.coins < crop.seedPrice;
    b.onclick = () => { logMessage(buySeed(state.wallet, crop.id)); playCoinSound(); refreshUi(); };
    row.appendChild(b);
    shop.appendChild(row);
  }
}

function refreshPlotInfo() {
  const plot = state.garden[state.selected];
  const box = $('plot-info');
  if (!plot.cropId) {
    box.innerHTML = `<strong>Empty bed</strong> — moisture ${Math.round(plot.moisture)}% · fertility ${Math.round(plot.fertility)}%<br>Plant something for ${seasonOfDay(state.day).name}: ${seasonOfDay(state.day).demand}.`;
    return;
  }
  const crop = cropById(plot.cropId);
  const stage = STAGE_NAMES[stageOf(plot.progress)];
  box.innerHTML = `<strong>${crop.name}</strong> — ${stage} (${Math.round(plot.progress * 100)}%)<br>` +
    `💧 moisture ${Math.round(plot.moisture)}% (wants ${crop.thirst}%) · 🌿 fertility ${Math.round(plot.fertility)}%<br>` +
    `${crop.blurb} Sells for ${marketPrice(crop.id, state.day)} today.`;
}

function refreshLogAndSummary() {
  $('log').innerHTML = state.log.map((l) => `<div>${l}</div>`).join('');
  const panel = $('day-summary');
  if (state.daySummary) {
    panel.style.display = 'block';
    $('summary-title').textContent = state.daySummary.title;
    $('summary-lines').innerHTML = state.daySummary.lines.map((l) => `<div>${l}</div>`).join('');
  } else {
    panel.style.display = 'none';
  }
}

function refreshUi() {
  refreshCalendar();
  refreshHud();
  refreshTools();
  refreshInventory();
  refreshShop();
  refreshPlotInfo();
  refreshLogAndSummary();
}

// --------------------------------------------------------------- main loop

function tick(t) {
  for (const p of state.particles) { p.x += p.vx; p.y += p.vy; p.vy -= 0.015; p.life -= 0.022; }
  state.particles = state.particles.filter((p) => p.life > 0);
  for (const f of state.floaters) { f.y -= 0.55; f.life -= 0.014; }
  state.floaters = state.floaters.filter((f) => f.life > 0);
  renderGarden(ctx, state, t);
  requestAnimationFrame(tick);
}

function startGame() {
  const params = new URLSearchParams(location.search);
  const shot = params.get('shot');
  if (shot && applyShotPreset(state, shot)) {
    state.weather = weatherOfDay(state.day);
    if (shot === 'cover' || shot === 'winter') state.waterAnimUntil = performance.now() + 60000;
    // Screenshot states keep the beds unobstructed: no summary overlay, the
    // log lines preset by shots.js already tell the day's story.
    state.daySummary = null;
  }
  $('sleep-btn').onclick = endDay;
  $('sell-btn').onclick = () => {
    const { earned, lines } = sellBasket(state.wallet, state.day);
    if (earned > 0) { logMessage(`Sold ${lines.join(', ')} for ${earned} coins!`); playCoinSound(); }
    else logMessage('The basket is empty — harvest something first.');
    refreshUi();
  };
  $('summary-close').onclick = () => { state.daySummary = null; refreshUi(); };
  bindInput(canvas, state, { applyTool, endDay, cycleSeed, setTool, refresh: refreshUi });
  refreshUi();
  requestAnimationFrame(tick);
  // Let headless screenshot runs know the first frames have settled.
  setTimeout(() => { document.title = 'Sunpatch Hollow — ready'; }, 350);
}

startGame();
