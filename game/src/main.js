// Lantern Twins — entry point. Wires the pure rules (state.js) and the
// painters (scenes.js, render.js) to mouse, keyboard and WebAudio.
// Mouse: click either picture. Keyboard: arrows move the green crosshair
// (Tab swaps picture), Enter marks, H hint, P pause, R restart, M mute.

import { W, H, PANEL } from './config.js';
import {
  createGame, startGame, guess, useHint, tick, nextScene, retryScene,
  togglePause, remaining, scene,
} from './state.js';
import { render, BUTTONS, overlayButton } from './render.js';
import { stageShot } from './shots.js';
import { sfx, setMuted, isMuted } from './audio.js';

const canvas = document.getElementById('game');
const status = document.getElementById('status');
canvas.width = W;
canvas.height = H;
const ctx = canvas.getContext('2d');

const params = new URLSearchParams(location.search);
const shot = params.get('shot');
const g = createGame();
const view = { t: 0, hover: null, keyboard: false };
if (shot) {
  stageShot(g, shot);
  view.t = 1.3; // a fixed instant for the hint pulse
} else {
  const best = Number(localStorage.getItem('lantern-twins-best') || 0);
  if (best > 0) g.message = `Two pictures, a handful of quiet changes. Best score so far: ${best}.`;
}

let announced = '';
function announce() {
  if (g.message !== announced) {
    announced = g.message;
    status.textContent = g.message;
  }
}

function primaryAction() {
  if (g.mode === 'title' || g.mode === 'victory') { startGame(g); sfx.click(); }
  else if (g.mode === 'sceneComplete') { nextScene(g); sfx.click(); }
  else if (g.mode === 'sceneFailed') { retryScene(g); sfx.click(); }
  else if (g.mode === 'paused') { togglePause(g); sfx.click(); }
}

function doGuess(panel, x, y) {
  const before = g.mode;
  const result = guess(g, panel, x, y);
  if (result === 'found') {
    if (g.mode === 'sceneComplete' || g.mode === 'victory') {
      sfx.complete();
      const best = Number(localStorage.getItem('lantern-twins-best') || 0);
      if (g.score > best) localStorage.setItem('lantern-twins-best', String(g.score));
    } else sfx.found(g.streak);
  } else if (result === 'wrong') {
    if (g.mode === 'sceneFailed') sfx.fail(); else sfx.wrong();
  } else if (result === 'already') sfx.click();
  if (before !== g.mode) announce();
}

function doHint() {
  if (useHint(g)) sfx.hint();
}

function toCanvas(e) {
  const r = canvas.getBoundingClientRect();
  return { x: (e.clientX - r.left) * W / r.width, y: (e.clientY - r.top) * H / r.height };
}
const inRect = (p, b) => p.x >= b.x && p.x <= b.x + b.w && p.y >= b.y && p.y <= b.y + b.h;
function panelAt(p) {
  if (p.y < PANEL.y || p.y > PANEL.y + PANEL.h) return null;
  if (p.x >= PANEL.leftX && p.x <= PANEL.leftX + PANEL.w) return { panel: 0, x: p.x - PANEL.leftX, y: p.y - PANEL.y };
  if (p.x >= PANEL.rightX && p.x <= PANEL.rightX + PANEL.w) return { panel: 1, x: p.x - PANEL.rightX, y: p.y - PANEL.y };
  return null;
}

canvas.addEventListener('pointermove', (e) => {
  const p = toCanvas(e);
  view.hover = panelAt(p) && g.mode === 'playing' ? p : null;
  view.keyboard = false;
});
canvas.addEventListener('pointerdown', (e) => {
  canvas.focus();
  const p = toCanvas(e);
  if (inRect(p, BUTTONS.hint)) return doHint();
  if (inRect(p, BUTTONS.pause)) { togglePause(g); return sfx.click(); }
  if (inRect(p, BUTTONS.restart)) { if (g.mode !== 'title') retryScene(g); return sfx.click(); }
  if (g.mode !== 'playing') {
    if (inRect(p, overlayButton())) primaryAction();
    return;
  }
  const hit = panelAt(p);
  if (hit) doGuess(hit.panel, hit.x, hit.y);
});

canvas.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  const step = e.shiftKey ? 42 : 14;
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' ', 'tab'].includes(k)) e.preventDefault();
  if (k.startsWith('arrow')) {
    view.keyboard = true;
    if (k === 'arrowleft') g.crosshair.x -= step;
    if (k === 'arrowright') g.crosshair.x += step;
    if (k === 'arrowup') g.crosshair.y -= step;
    if (k === 'arrowdown') g.crosshair.y += step;
    g.crosshair.x = Math.max(8, Math.min(PANEL.w - 8, g.crosshair.x));
    g.crosshair.y = Math.max(8, Math.min(PANEL.h - 8, g.crosshair.y));
  } else if (k === 'tab') {
    view.keyboard = true;
    g.crosshair.panel = 1 - g.crosshair.panel;
  } else if (k === 'enter' || k === ' ') {
    if (g.mode === 'playing' && view.keyboard) doGuess(g.crosshair.panel, g.crosshair.x, g.crosshair.y);
    else if (g.mode !== 'playing') primaryAction();
    else doGuess(g.crosshair.panel, g.crosshair.x, g.crosshair.y);
  } else if (k === 'h') doHint();
  else if (k === 'p' || k === 'escape') { togglePause(g); sfx.click(); }
  else if (k === 'r') { if (g.mode !== 'title') { retryScene(g); sfx.click(); } }
  else if (k === 'm') {
    setMuted(!isMuted());
    g.muted = isMuted();
    g.message = g.muted ? 'Sound off. The lanterns hum silently.' : `Sound on. ${remaining(g)} differences remain in ${scene(g).short}.`;
  }
});

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) {
    view.t += dt;
    const before = g.mode;
    tick(g, dt);
    if (before === 'playing' && g.mode === 'sceneFailed') sfx.fail();
  }
  render(ctx, g, view);
  announce();
  if (shot) window.__shotReady = true;
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
canvas.focus();

// Small read-only handle for headless playtests (not used by the game).
window.__game = () => ({
  mode: g.mode, scene: scene(g).id, found: g.found.length,
  total: scene(g).diffs.length, remain: remaining(g),
  mistakes: g.mistakes, hintsLeft: g.hintsLeft, hintId: g.hintId,
  score: g.score, timeLeft: Math.round(g.timeLeft), message: g.message,
});
