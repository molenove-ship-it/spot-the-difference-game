// Painting the whole 1280x720 frame: header with the counter, the two
// pictures side by side with found markers ringed on both, progress dots,
// buttons, and the title / pause / complete cards over the live scene.

import { W, H, PANEL, SCENES, MAX_MISTAKES, TIME_LIMIT } from './config.js';
import { paintScene, ALL_DIFFS } from './scenes.js';
import { scene, remaining, fmtTime } from './state.js';

export const BUTTONS = {
  hint: { x: 852, y: 650, w: 118, h: 42, label: 'Hint (H)' },
  pause: { x: 982, y: 650, w: 118, h: 42, label: 'Pause (P)' },
  restart: { x: 1112, y: 650, w: 148, h: 42, label: 'Restart (R)' },
};
export const overlayButton = () => ({ x: W / 2 - 130, y: 472, w: 260, h: 52 });

const SERIF = 'Georgia, "Times New Roman", serif';
const SANS = 'system-ui, -apple-system, "Segoe UI", sans-serif';
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
function text(c, s, x, y, font, fill, align = 'left') {
  c.font = font; c.fillStyle = fill; c.textAlign = align; c.textBaseline = 'middle';
  c.fillText(s, x, y);
}
function pill(c, x, y, w, h, fill, stroke) {
  rr(c, x, y, w, h, h / 2); c.fillStyle = fill; c.fill();
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 1.6; c.stroke(); }
}
function button(c, b, label, active = true) {
  rr(c, b.x, b.y, b.w, b.h, 12);
  c.fillStyle = active ? '#2c3a5e' : '#232a42'; c.fill();
  c.strokeStyle = active ? '#f2b544' : '#4a5470'; c.lineWidth = 1.8; c.stroke();
  text(c, label, b.x + b.w / 2, b.y + b.h / 2 + 1, `600 17px ${SANS}`, active ? '#ffe9b0' : '#8a93ad', 'center');
}

function marker(c, x, y, n, fresh) {
  c.save();
  c.strokeStyle = fresh ? '#ffe9a3' : '#f2b544'; c.lineWidth = fresh ? 5 : 4;
  c.beginPath(); c.arc(x, y, 27, 0, 7); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,.92)'; c.lineWidth = 1.8;
  c.beginPath(); c.arc(x, y, 31.5, 0, 7); c.stroke();
  c.fillStyle = '#d94f43'; c.beginPath(); c.arc(x + 24, y - 24, 12, 0, 7); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke();
  text(c, String(n), x + 24, y - 23, `700 14px ${SANS}`, '#fff', 'center');
  c.restore();
}

export function render(c, g, view) {
  const sc = scene(g);
  const t = view.t;
  // backdrop
  const bg = c.createLinearGradient(0, 0, 0, H);
  bg.addColorStop(0, '#171b33'); bg.addColorStop(0.6, '#1d2342'); bg.addColorStop(1, '#141830');
  c.fillStyle = bg; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 70; i++) {
    const x = (i * 173) % W, y = (i * 97) % 100;
    c.fillStyle = 'rgba(255,240,200,.5)'; c.beginPath(); c.arc(x, y, 1.2, 0, 7); c.fill();
  }
  // header: title left, counter centre, timer + score right
  text(c, 'Lantern Twins', 24, 30, `700 30px ${SERIF}`, '#ffe9b0');
  text(c, sc.name, 24, 64, `500 17px ${SANS}`, '#b9c2e0');
  text(c, sc.blurb, 24, 86, `italic 14px ${SERIF}`, '#8a93ad');
  const counter = `${g.found.length} of ${sc.diffs.length} found · ${remaining(g)} remain`;
  pill(c, W / 2 - 196, 14, 392, 52, '#f2b544', '#ffe9a3');
  text(c, counter, W / 2, 41, `800 25px ${SANS}`, '#2c2110', 'center');
  // progress dots under the counter
  sc.diffs.forEach((d, i) => {
    const x = W / 2 - (sc.diffs.length - 1) * 17 + i * 34;
    c.beginPath(); c.arc(x, 86, 10, 0, 7);
    c.fillStyle = g.found.includes(d.id) ? '#3ddc84' : '#39436b'; c.fill();
    c.strokeStyle = g.found.includes(d.id) ? '#baffd9' : '#5a6796'; c.lineWidth = 1.8; c.stroke();
    if (g.found.includes(d.id)) text(c, '✓', x, 87, `700 12px ${SANS}`, '#10301e', 'center');
  });
  const lowTime = g.timeLeft <= 30 && g.mode === 'playing';
  text(c, `⏱ ${fmtTime(g.timeLeft)}`, 1256, 30, `700 26px ${SANS}`, lowTime ? '#ff8a7a' : '#e8ecfa', 'right');
  text(c, `Score ${g.score}`, 1256, 62, `700 20px ${SANS}`, '#ffe9b0', 'right');
  const hearts = '♥'.repeat(MAX_MISTAKES - g.mistakes) + '♡'.repeat(g.mistakes);
  text(c, hearts, 1256, 88, `20px ${SANS}`, '#ff8aa0', 'right');
  text(c, `Hints ${'✦'.repeat(g.hintsLeft)}${'·'.repeat(3 - g.hintsLeft)}`, 1010, 88, `600 15px ${SANS}`, '#9fd8ff', 'left');
  if (g.streak >= 2) text(c, `Streak ×${g.streak}`, 1010, 62, `700 17px ${SANS}`, '#3ddc84', 'left');
  // timer bar
  c.fillStyle = '#2a3358'; c.fillRect(20, 98, 1240, 4);
  c.fillStyle = lowTime ? '#e2483d' : '#f2b544';
  c.fillRect(20, 98, 1240 * Math.max(0, g.timeLeft / TIME_LIMIT), 4);

  // the two pictures
  const shake = g.lastWrong && g.elapsed - g.lastWrong.at < 0.35
    ? Math.sin((g.elapsed - g.lastWrong.at) * 70) * 5 * (1 - (g.elapsed - g.lastWrong.at) / 0.35) : 0;
  const panels = [
    { x: PANEL.leftX, diffs: new Set(), tag: 'ORIGINAL' },
    { x: PANEL.rightX, diffs: ALL_DIFFS(sc), tag: 'THE TWIN — what changed?' },
  ];
  panels.forEach((p, pi) => {
    const dx = g.lastWrong && g.lastWrong.panel === pi ? shake : 0;
    c.save();
    c.shadowColor = 'rgba(0,0,0,.55)'; c.shadowBlur = 18; c.shadowOffsetY = 6;
    rr(c, p.x + dx, PANEL.y, PANEL.w, PANEL.h, 14); c.fillStyle = '#0e1226'; c.fill();
    c.restore();
    c.save();
    rr(c, p.x + dx, PANEL.y, PANEL.w, PANEL.h, 14); c.clip();
    c.translate(p.x + dx, PANEL.y);
    paintScene(c, sc.id, p.diffs);
    c.restore();
    rr(c, p.x + dx, PANEL.y, PANEL.w, PANEL.h, 14);
    c.strokeStyle = pi === 0 ? '#5a6796' : '#f2b544'; c.lineWidth = 2.6; c.stroke();
    pill(c, p.x + dx + 12, PANEL.y + 10, pi === 0 ? 104 : 216, 26, 'rgba(14,18,38,.82)');
    text(c, p.tag, p.x + dx + 24, PANEL.y + 24, `700 13px ${SANS}`, pi === 0 ? '#b9c2e0' : '#ffe9b0');
  });

  // connecting dashes + markers on both pictures
  g.found.forEach((id, i) => {
    const d = sc.diffs.find((x) => x.id === id);
    const fresh = g.lastFound && g.lastFound.id === id && g.elapsed - g.lastFound.at < 1.2;
    c.save();
    c.strokeStyle = 'rgba(242,181,68,.4)'; c.lineWidth = 2; c.setLineDash([5, 7]);
    c.beginPath();
    c.moveTo(PANEL.leftX + d.x + 27, PANEL.y + d.y);
    c.quadraticCurveTo(W / 2, PANEL.y + d.y - 26, PANEL.rightX + d.x - 27, PANEL.y + d.y);
    c.stroke();
    c.restore();
    marker(c, PANEL.leftX + d.x, PANEL.y + d.y, i + 1, fresh);
    marker(c, PANEL.rightX + d.x, PANEL.y + d.y, i + 1, fresh);
  });

  // hint pulse
  if (g.hintId) {
    const d = sc.diffs.find((x) => x.id === g.hintId);
    if (d) for (const px of [PANEL.leftX, PANEL.rightX]) {
      const pulse = 44 + Math.sin(t * 6) * 9;
      c.save();
      c.strokeStyle = '#38b6ff'; c.lineWidth = 4.2; c.setLineDash([9, 7]);
      c.beginPath(); c.arc(px + d.x, PANEL.y + d.y, pulse, 0, 7); c.stroke();
      c.restore();
    }
  }
  // wrong-click X
  if (g.lastWrong && g.elapsed - g.lastWrong.at < 0.8) {
    const px = (g.lastWrong.panel === 0 ? PANEL.leftX : PANEL.rightX) + g.lastWrong.x;
    const py = PANEL.y + g.lastWrong.y;
    c.strokeStyle = '#ff5a4e'; c.lineWidth = 5; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(px - 13, py - 13); c.lineTo(px + 13, py + 13);
    c.moveTo(px + 13, py - 13); c.lineTo(px - 13, py + 13);
    c.stroke();
  }
  // hover ring / keyboard crosshair
  if (g.mode === 'playing' && view.hover) {
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 2.2;
    c.beginPath(); c.arc(view.hover.x, view.hover.y, 20, 0, 7); c.stroke();
    c.beginPath(); c.arc(view.hover.x, view.hover.y, 2.6, 0, 7); c.fillStyle = '#fff'; c.fill();
  }
  if (g.mode === 'playing' && view.keyboard) {
    const px = (g.crosshair.panel === 0 ? PANEL.leftX : PANEL.rightX) + g.crosshair.x;
    const py = PANEL.y + g.crosshair.y;
    c.strokeStyle = '#3ddc84'; c.lineWidth = 2.6;
    c.beginPath(); c.arc(px, py, 22, 0, 7); c.stroke();
    for (const [dx, dy] of [[0, -30], [0, 30], [-30, 0], [30, 0]]) {
      c.beginPath(); c.moveTo(px + dx * 0.72, py + dy * 0.72); c.lineTo(px + dx, py + dy); c.stroke();
    }
  }

  // footer: message, scene tabs, buttons, controls
  text(c, g.message, 24, 628, `600 18px ${SANS}`, '#e8ecfa');
  SCENES.forEach((s, i) => {
    const x = 24 + i * 196;
    pill(c, x, 650, 184, 42, i === g.sceneIndex ? '#f2b544' : '#232a42', i === g.sceneIndex ? '#ffe9a3' : '#4a5470');
    text(c, `${i + 1} · ${s.short}`, x + 92, 672, `700 15px ${SANS}`, i === g.sceneIndex ? '#2c2110' : '#8a93ad', 'center');
  });
  button(c, BUTTONS.hint, `✦ Hint (${g.hintsLeft})`, g.mode === 'playing' && g.hintsLeft > 0);
  button(c, BUTTONS.pause, g.mode === 'paused' ? 'Resume (P)' : 'Pause (P)', g.mode === 'playing' || g.mode === 'paused');
  button(c, BUTTONS.restart, 'Restart (R)');
  text(c, 'Click either picture to mark a difference · Arrows + Enter also work · H hint · P pause · R restart · M sound',
    24, 708, `14px ${SANS}`, '#69739a');

  // cards over the live scene
  const card = (title, lines, btnLabel) => {
    c.fillStyle = 'rgba(10,13,30,.30)'; c.fillRect(0, PANEL.y, W, PANEL.h);
    rr(c, W / 2 - 300, 168, 600, 372, 22);
    c.fillStyle = 'rgba(22,27,52,.96)'; c.fill();
    c.strokeStyle = '#f2b544'; c.lineWidth = 2.6; c.stroke();
    text(c, title, W / 2, 222, `700 42px ${SERIF}`, '#ffe9b0', 'center');
    lines.forEach((ln, i) => text(c, ln, W / 2, 266 + i * 30, ln.startsWith('—') ? `italic 17px ${SERIF}` : `500 18px ${SANS}`,
      ln.startsWith('—') ? '#9fd8ff' : '#d5dbf2', 'center'));
    if (btnLabel) {
      const b = overlayButton();
      rr(c, b.x, b.y, b.w, b.h, 14); c.fillStyle = '#f2b544'; c.fill();
      c.strokeStyle = '#ffe9a3'; c.lineWidth = 2; c.stroke();
      text(c, btnLabel, W / 2, b.y + b.h / 2 + 1, `800 20px ${SANS}`, '#2c2110', 'center');
    }
  };
  if (g.mode === 'title') card('Lantern Twins', [
    'Three cosy pictures, each with a twin.',
    'Somewhere between them, quiet changes hide —',
    'a cat gone, a stripe recoloured, a duck too many.',
    'Click either picture to ring a difference.',
    'Wrong clicks cost 5 seconds and a heart.',
    'Three scenes · 28 differences · beat the lanterns.',
    '— Enter or click to begin —',
  ], '▶  Start spotting');
  else if (g.mode === 'paused') card('Paused', [
    'The pictures wait, patient as cats.',
    `${g.found.length} of ${sc.diffs.length} found · ${remaining(g)} remain.`,
    '— P or Enter to resume —',
  ], '▶  Resume');
  else if (g.mode === 'sceneComplete') card(`${sc.short} complete!`, [
    `All ${sc.diffs.length} differences ringed.`,
    `Score ${g.score} · best streak ×${g.bestStreak}`,
    `Next: ${SCENES[g.sceneIndex + 1].name}`,
    '— Enter for the next scene —',
  ], '▶  Next scene');
  else if (g.mode === 'sceneFailed') card('The trail went cold', [
    g.failReason,
    `${g.found.length} of ${sc.diffs.length} found · ${remaining(g)} stayed hidden.`,
    'The unfound rings are still out there.',
    '— Enter to try this scene again —',
  ], '↻  Try again');
  else if (g.mode === 'victory') card('Every twin unmasked!', [
    `All 28 differences across three scenes, found.`,
    `Final score ${g.score} · best streak ×${g.bestStreak}`,
    'The harbor cat approves. Probably.',
    '— Enter to play again —',
  ], '▶  Play again');
}
