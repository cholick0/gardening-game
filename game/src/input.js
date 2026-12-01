// input.js — mouse and keyboard controls: click a bed to use the held tool,
// arrows/WASD move the bed cursor, 1–5 pick tools, Q/E cycle seeds,
// Space applies the tool, Enter ends the day.

import { COLS, ROWS } from './garden.js';
import { plotAtPoint, VIEW_W, VIEW_H } from './render.js';

export const TOOLS = [
  { id: 'plant', name: 'Plant', icon: '🌱', key: '1' },
  { id: 'water', name: 'Water', icon: '🫗', key: '2' },
  { id: 'harvest', name: 'Harvest', icon: '🧺', key: '3' },
  { id: 'compost', name: 'Compost', icon: '🍃', key: '4' },
  { id: 'shovel', name: 'Shovel', icon: '⛏️', key: '5' },
];

export function bindInput(canvas, state, actions) {
  function toCanvas(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((e.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  canvas.addEventListener('mousemove', (e) => {
    const p = toCanvas(e);
    state.mouse.x = p.x; state.mouse.y = p.y; state.mouse.inside = true;
    state.hover = plotAtPoint(p.x, p.y);
  });
  canvas.addEventListener('mouseleave', () => { state.mouse.inside = false; state.hover = -1; });

  canvas.addEventListener('click', (e) => {
    const p = toCanvas(e);
    const idx = plotAtPoint(p.x, p.y);
    if (idx >= 0) { state.selected = idx; actions.applyTool(idx); }
  });

  window.addEventListener('keydown', (e) => {
    const col = state.selected % COLS;
    const row = Math.floor(state.selected / COLS);
    if (e.key === 'ArrowLeft' || e.key === 'a') state.selected = row * COLS + Math.max(0, col - 1);
    else if (e.key === 'ArrowRight' || e.key === 'd') state.selected = row * COLS + Math.min(COLS - 1, col + 1);
    else if (e.key === 'ArrowUp' || e.key === 'w') state.selected = Math.max(0, row - 1) * COLS + col;
    else if (e.key === 'ArrowDown' || e.key === 's') state.selected = Math.min(ROWS - 1, row + 1) * COLS + col;
    else if (e.key === ' ') { e.preventDefault(); actions.applyTool(state.selected); }
    else if (e.key === 'Enter') actions.endDay();
    else if (e.key === 'q' || e.key === 'Q') actions.cycleSeed(-1);
    else if (e.key === 'e' || e.key === 'E') actions.cycleSeed(1);
    else {
      const tool = TOOLS.find((t) => t.key === e.key);
      if (tool) actions.setTool(tool.id);
    }
    actions.refresh();
  });
}
