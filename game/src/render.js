// render.js — draws the whole valley on canvas: seasonal sky and ground,
// the soil beds with crops at every growth stage, the gardener holding the
// watering can, weather, particles and floating feedback text.

import { cropById, stageOf } from './crops.js';
import { COLS, ROWS } from './garden.js';
import { seasonOfDay } from './seasons.js';

export const VIEW_W = 880;
export const VIEW_H = 600;
const BED_X = 56, BED_Y = 150, CELL_W = 112, CELL_H = 96, GAP = 10;

export function plotRect(index) {
  const col = index % COLS;
  const row = Math.floor(index / COLS);
  return { x: BED_X + col * (CELL_W + GAP), y: BED_Y + row * (CELL_H + GAP), w: CELL_W, h: CELL_H, col, row };
}

export function plotAtPoint(x, y) {
  for (let i = 0; i < COLS * ROWS; i++) {
    const r = plotRect(i);
    if (x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h) return i;
  }
  return -1;
}

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawSkyAndGround(ctx, state, t) {
  const season = seasonOfDay(state.day);
  const sky = ctx.createLinearGradient(0, 0, 0, 170);
  sky.addColorStop(0, season.sky);
  sky.addColorStop(1, '#fdf6d8');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  // sun / moon
  ctx.fillStyle = season.id === 'winter' ? '#f4f8ff' : '#ffd94d';
  ctx.beginPath(); ctx.arc(800, 56, 26, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = 'rgba(255,217,77,0.25)';
  ctx.beginPath(); ctx.arc(800, 56, 40 + Math.sin(t / 600) * 3, 0, Math.PI * 2); ctx.fill();
  // rolling hills + ground
  ctx.fillStyle = season.ground;
  ctx.beginPath();
  ctx.moveTo(0, 150);
  ctx.quadraticCurveTo(220, 108, 450, 142);
  ctx.quadraticCurveTo(680, 172, VIEW_W, 128);
  ctx.lineTo(VIEW_W, VIEW_H); ctx.lineTo(0, VIEW_H); ctx.closePath(); ctx.fill();
  // cottage corner + fence for charm
  ctx.fillStyle = '#a9713f'; ctx.fillRect(6, 62, 74, 54);
  ctx.fillStyle = '#7c4a24'; ctx.beginPath(); ctx.moveTo(0, 64); ctx.lineTo(43, 30); ctx.lineTo(86, 64); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe9a3'; ctx.fillRect(28, 80, 20, 20);
  ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 4;
  for (let i = 0; i < 9; i++) { const fx = 120 + i * 34; ctx.beginPath(); ctx.moveTo(fx, 128); ctx.lineTo(fx, 108); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(112, 116); ctx.lineTo(404, 116); ctx.stroke();
  // season label in the sky
  ctx.fillStyle = 'rgba(60,44,20,0.85)';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.fillText(`Sunpatch Hollow — ${season.name}`, 110, 52);
  ctx.font = '14px Georgia, serif';
  ctx.fillStyle = 'rgba(60,44,20,0.7)';
  ctx.fillText(`Market wants: ${season.demand}`, 110, 74);
}

function soilColor(plot) {
  // dry = pale tan, soaked = deep brown; fertility adds a warm richness
  const m = plot.moisture / 100;
  const r = Math.round(196 - m * 92);
  const g = Math.round(150 - m * 62);
  const b = Math.round(98 - m * 44);
  return `rgb(${r},${g},${b})`;
}

function drawPlot(ctx, plot, state, t) {
  const r = plotRect(plot.index);
  // wooden bed frame
  ctx.fillStyle = '#8a5a33';
  roundRect(ctx, r.x - 4, r.y - 4, r.w + 8, r.h + 8, 8); ctx.fill();
  ctx.fillStyle = soilColor(plot);
  roundRect(ctx, r.x, r.y, r.w, r.h, 6); ctx.fill();
  // soil rows
  ctx.strokeStyle = 'rgba(70,45,20,0.25)'; ctx.lineWidth = 2;
  for (let i = 1; i <= 3; i++) {
    ctx.beginPath(); ctx.moveTo(r.x + 8, r.y + i * 22); ctx.lineTo(r.x + r.w - 8, r.y + i * 22); ctx.stroke();
  }
  // moisture sheen + fertility dots
  if (plot.moisture > 65) {
    ctx.fillStyle = 'rgba(120,190,255,0.20)';
    roundRect(ctx, r.x, r.y, r.w, 18, 6); ctx.fill();
  }
  ctx.fillStyle = 'rgba(90,60,25,0.55)';
  const dots = Math.round(plot.fertility / 25);
  for (let i = 0; i < dots; i++) { ctx.beginPath(); ctx.arc(r.x + 12 + i * 10, r.y + r.h - 9, 2.4, 0, Math.PI * 2); ctx.fill(); }
  if (plot.cropId) drawCrop(ctx, plot, r, t);
  // selection / hover outline
  if (state.selected === plot.index) {
    ctx.strokeStyle = '#fff3b0'; ctx.lineWidth = 3;
    roundRect(ctx, r.x - 7, r.y - 7, r.w + 14, r.h + 14, 10); ctx.stroke();
  } else if (state.hover === plot.index) {
    ctx.strokeStyle = 'rgba(255,255,255,0.75)'; ctx.lineWidth = 2;
    roundRect(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 12, 9); ctx.stroke();
  }
  // ready sparkle badge
  if (plot.cropId && plot.progress >= 1) {
    const pulse = 1 + Math.sin(t / 220 + plot.index) * 0.12;
    ctx.save();
    ctx.translate(r.x + r.w - 14, r.y + 14); ctx.scale(pulse, pulse);
    ctx.fillStyle = '#ffd94d';
    ctx.beginPath();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.lineTo(Math.cos(a) * (i % 2 ? 4 : 9), Math.sin(a) * (i % 2 ? 4 : 9));
    }
    ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  // growth progress bar
  if (plot.cropId) {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(r.x + 8, r.y + r.h - 20, r.w - 16, 5);
    ctx.fillStyle = plot.progress >= 1 ? '#ffd94d' : '#7ee787';
    ctx.fillRect(r.x + 8, r.y + r.h - 20, (r.w - 16) * plot.progress, 5);
  }
}

function drawCrop(ctx, plot, r, t) {
  const crop = cropById(plot.cropId);
  const stage = stageOf(plot.progress);
  const cx = r.x + r.w / 2, base = r.y + r.h - 24;
  const sway = Math.sin(t / 700 + plot.index * 1.7) * 1.6;
  // three little plants per bed
  for (const off of [-30, 0, 30]) {
    const x = cx + off + sway * (off === 0 ? 1 : 0.5);
    if (stage === 0) {
      ctx.fillStyle = '#6b4a26';
      ctx.beginPath(); ctx.ellipse(x, base - 2, 6, 3, 0, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.accent;
      ctx.beginPath(); ctx.arc(x, base - 4, 2.4, 0, Math.PI * 2); ctx.fill();
      continue;
    }
    const h = [0, 14, 26, 36, 42][stage];
    ctx.strokeStyle = crop.leaf; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x, base); ctx.quadraticCurveTo(x + sway, base - h / 2, x + sway, base - h); ctx.stroke();
    // leaves
    ctx.fillStyle = crop.leaf;
    for (const s of [-1, 1]) {
      ctx.save();
      ctx.translate(x + sway, base - h * 0.55);
      ctx.rotate(s * 0.7);
      ctx.beginPath(); ctx.ellipse(s * 8, 0, 9, 4.5, 0, 0, Math.PI * 2); ctx.fill();
      ctx.restore();
    }
    if (stage >= 2) {
      ctx.beginPath(); ctx.ellipse(x + sway, base - h - 2, 8, 5, 0, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 3) {
      ctx.fillStyle = crop.accent;
      ctx.beginPath(); ctx.arc(x + sway, base - h - 6, 4.5, 0, Math.PI * 2); ctx.fill();
    }
    if (stage === 4) drawFruit(ctx, crop, x + sway, base - h, t, plot.index + off);
  }
}

function drawFruit(ctx, crop, x, y, t, seed) {
  ctx.fillStyle = crop.fruit;
  if (crop.id === 'goldwheat') {
    ctx.strokeStyle = crop.fruit; ctx.lineWidth = 2.5;
    for (const s of [-6, 0, 6]) { ctx.beginPath(); ctx.moveTo(x, y + 8); ctx.lineTo(x + s, y - 8); ctx.stroke(); }
    ctx.fillStyle = crop.accent;
    for (const s of [-6, 0, 6]) { ctx.beginPath(); ctx.ellipse(x + s, y - 10, 3.4, 6, s * 0.04, 0, Math.PI * 2); ctx.fill(); }
  } else if (crop.id === 'moonroot') {
    const glow = 0.5 + Math.sin(t / 400 + seed) * 0.2;
    ctx.fillStyle = `rgba(201,167,235,${glow})`;
    ctx.beginPath(); ctx.arc(x, y - 4, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.fruit;
    ctx.beginPath(); ctx.arc(x, y - 4, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = crop.accent;
    ctx.beginPath(); ctx.arc(x + 2.5, y - 6, 4.4, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'ember-pepper') {
    for (const [dx, dy] of [[-7, 0], [6, 3], [0, -6]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 4.5, 7, dx * 0.05, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.accent;
      ctx.beginPath(); ctx.arc(x + dx, y + dy - 6, 2.4, 0, Math.PI * 2); ctx.fill();
    }
  } else if (crop.id === 'cloudberry') {
    for (const [dx, dy] of [[-7, -2], [5, -5], [0, 4], [8, 3]]) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 4.2, 0, Math.PI * 2); ctx.fill();
    }
    ctx.fillStyle = crop.accent;
    ctx.beginPath(); ctx.arc(x - 1, y - 3, 1.6, 0, Math.PI * 2); ctx.fill();
  } else if (crop.id === 'frostmint') {
    for (const [dx, dy] of [[-6, -3], [6, -3], [0, -8]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 4.6, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#bfe9ff'; ctx.lineWidth = 1.2;
      ctx.beginPath(); ctx.moveTo(x + dx - 3, y + dy); ctx.lineTo(x + dx + 3, y + dy); ctx.stroke();
    }
  } else { // pebble pea pods
    for (const [dx, dy] of [[-7, 1], [6, -2]]) {
      ctx.fillStyle = crop.fruit;
      ctx.beginPath(); ctx.ellipse(x + dx, y + dy, 4, 7.5, dx * 0.06, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = crop.accent;
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 1.8, 0, Math.PI * 2); ctx.fill();
    }
  }
}

/** The gardener, standing by the selected bed, tool in hand. */
function drawGardener(ctx, state, t) {
  const r = plotRect(state.selected);
  // Stand on the bed's left when the bed is in the last column, so the
  // gardener and the watering can never clip off the canvas edge.
  const flip = r.col === COLS - 1;
  const gx = flip ? r.x - 26 : r.x + r.w + 26;
  const gy = r.y + r.h - 6;
  const watering = state.waterAnimUntil > t;
  const bob = Math.sin(t / 500) * 1.2;
  ctx.save();
  ctx.translate(gx, gy + bob);
  if (flip) ctx.scale(-1, 1);
  ctx.scale(1.75, 1.75); // big enough that the watering can reads at a glance
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.18)';
  ctx.beginPath(); ctx.ellipse(0, 4, 16, 4, 0, 0, Math.PI * 2); ctx.fill();
  // boots + overalls
  ctx.fillStyle = '#5b4632'; ctx.fillRect(-9, -4, 7, 6); ctx.fillRect(3, -4, 7, 6);
  ctx.fillStyle = '#3e6b9e'; ctx.fillRect(-9, -26, 18, 24);
  ctx.fillStyle = '#e8b04b'; ctx.fillRect(-9, -34, 18, 10); // shirt
  // head + straw hat
  ctx.fillStyle = '#f2c99a'; ctx.beginPath(); ctx.arc(0, -42, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#d9a441';
  ctx.beginPath(); ctx.ellipse(0, -48, 14, 4, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillRect(-7, -56, 14, 8);
  // arm reaching toward the bed, tool in hand
  ctx.strokeStyle = '#f2c99a'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-8, -30); ctx.lineTo(-22, watering ? -22 : -26); ctx.stroke();
  ctx.translate(-24, watering ? -20 : -24);
  if (watering) ctx.rotate(-0.5);
  drawToolInHand(ctx, state.tool);
  ctx.restore();
  if (watering) drawWaterSpray(ctx, flip ? gx + 62 : gx - 62, gy - 38, r, t);
}

function drawToolInHand(ctx, tool) {
  if (tool === 'water') {
    // the watering can: body, spout, rose head, handle
    ctx.fillStyle = '#4a90c4';
    ctx.beginPath(); ctx.ellipse(0, 0, 10, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#35709e'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(6, -6); ctx.quadraticCurveTo(14, -12, 10, -4); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(-18, -3); ctx.stroke();
    ctx.fillStyle = '#35709e';
    ctx.beginPath(); ctx.ellipse(-19, -3, 4, 2.6, -0.4, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.5)';
    ctx.beginPath(); ctx.ellipse(-3, -3, 3, 2, -0.4, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'plant') {
    ctx.fillStyle = '#b0894f';
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 6.5, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#7ee787';
    ctx.beginPath(); ctx.arc(-2, -5, 2.4, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(2, -6, 2, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'harvest') {
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(-8, 2); ctx.lineTo(8, 2); ctx.lineTo(5, 10); ctx.lineTo(-5, 10); ctx.closePath(); ctx.stroke();
    ctx.beginPath(); ctx.arc(0, 2, 8, Math.PI, 0); ctx.stroke();
    ctx.fillStyle = '#e2492f'; ctx.beginPath(); ctx.arc(-3, 0, 3, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#8fd45e'; ctx.beginPath(); ctx.arc(3, 0, 3, 0, Math.PI * 2); ctx.fill();
  } else if (tool === 'compost') {
    ctx.fillStyle = '#6e7f4f';
    ctx.beginPath(); ctx.ellipse(0, 0, 8, 6, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4da34d'; ctx.beginPath(); ctx.arc(0, -5, 3, 0, Math.PI * 2); ctx.fill();
  } else { // shovel
    ctx.strokeStyle = '#8a5a33'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(4, -10); ctx.lineTo(-2, 4); ctx.stroke();
    ctx.fillStyle = '#9aa5ad';
    ctx.beginPath(); ctx.moveTo(-6, 3); ctx.lineTo(2, 3); ctx.lineTo(-1, 12); ctx.closePath(); ctx.fill();
  }
}

function drawWaterSpray(ctx, x, y, r, t) {
  // gentle arcs from the can's rose down onto the bed, plus falling droplets
  ctx.strokeStyle = 'rgba(110,190,255,0.55)'; ctx.lineWidth = 1.6;
  for (let i = 0; i < 4; i++) {
    const wob = Math.sin(t / 60 + i * 2.1) * 2;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x - 10, y + 16 + i * 3, r.x + 26 + i * 20 + wob, r.y + 34 + (i % 2) * 7);
    ctx.stroke();
  }
  ctx.fillStyle = 'rgba(160,215,255,0.9)';
  for (let i = 0; i < 12; i++) {
    const px = r.x + 12 + ((t / 9 + i * 37) % (r.w - 20));
    const py = r.y + 20 + ((t / 7 + i * 23) % 34);
    ctx.beginPath(); ctx.arc(px, py, 1.8, 0, Math.PI * 2); ctx.fill();
  }
}

function drawWeatherFx(ctx, state, t) {
  const w = state.weather.id;
  if (w === 'rain') {
    ctx.strokeStyle = 'rgba(90,150,230,0.55)'; ctx.lineWidth = 1.6;
    for (let i = 0; i < 46; i++) {
      const x = (i * 53 + t / 6) % VIEW_W;
      const y = (i * 97 + t / 3.2) % VIEW_H;
      ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x - 3, y + 11); ctx.stroke();
    }
  } else if (w === 'snow') {
    ctx.fillStyle = 'rgba(255,255,255,0.9)';
    for (let i = 0; i < 40; i++) {
      const x = (i * 61 + Math.sin(t / 900 + i) * 12 + VIEW_W) % VIEW_W;
      const y = (i * 83 + t / 14) % VIEW_H;
      ctx.beginPath(); ctx.arc(x, y, 2.2, 0, Math.PI * 2); ctx.fill();
    }
  } else if (w === 'heatwave') {
    ctx.fillStyle = 'rgba(255,140,40,0.08)';
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }
}

export function drawParticles(ctx, particles) {
  for (const p of particles) {
    ctx.globalAlpha = Math.max(0, p.life);
    ctx.fillStyle = p.color;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2); ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawFloaters(ctx, floaters) {
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'center';
  for (const f of floaters) {
    ctx.globalAlpha = Math.max(0, f.life);
    ctx.fillStyle = f.color;
    ctx.fillText(f.text, f.x, f.y);
  }
  ctx.globalAlpha = 1;
  ctx.textAlign = 'left';
}

/** One full frame of the garden. */
export function renderGarden(ctx, state, t) {
  drawSkyAndGround(ctx, state, t);
  for (const plot of state.garden) drawPlot(ctx, plot, state, t);
  drawGardener(ctx, state, t);
  drawWeatherFx(ctx, state, t);
  drawParticles(ctx, state.particles);
  drawFloaters(ctx, state.floaters);
  // tool cursor follows the mouse over the beds
  if (state.mouse.inside && state.hover >= 0) {
    ctx.save();
    ctx.translate(state.mouse.x + 18, state.mouse.y - 10);
    ctx.scale(1.25, 1.25);
    drawToolInHand(ctx, state.tool);
    ctx.restore();
  }
}
