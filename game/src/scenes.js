// The three pictures, painted parametrically on canvas — no image files.
// Each painter draws ONE scene from scratch; the left panel calls it with an
// empty difference set and the right panel with the scene's difference ids,
// so the two pictures are identical except where a difference switches an
// object off, on, recoloured, moved or resized. Decorative scatter (stars,
// sparkles, grass, cobbles) uses a seeded generator reset on every call, so
// both panels scatter identically. All art is original to this game.

function rng(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rr = (c, x, y, w, h, r) => { c.beginPath(); c.roundRect(x, y, w, h, r); };
const circ = (c, x, y, r, fill) => { c.fillStyle = fill; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill(); };
const ell = (c, x, y, rx, ry, fill) => { c.fillStyle = fill; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.fill(); };
const poly = (c, pts, fill) => { c.fillStyle = fill; c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); c.closePath(); c.fill(); };
const line = (c, x1, y1, x2, y2, stroke, w = 2) => { c.strokeStyle = stroke; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); };
function grad(c, x, y, w, h, stops) {
  const g = c.createLinearGradient(x, y, x, y + h);
  for (const [o, col] of stops) g.addColorStop(o, col);
  c.fillStyle = g; c.fillRect(x, y, w, h);
}
function cloud(c, x, y, s, fill) {
  c.fillStyle = fill;
  for (const [dx, dy, r] of [[0, 0, 22], [24, 4, 17], [-24, 5, 16], [8, -9, 16]]) {
    c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill();
  }
  rr(c, x - 38 * s, y, 76 * s, 14 * s, 7 * s); c.fill();
}
function bird(c, x, y, s, col) {
  c.strokeStyle = col; c.lineWidth = 2.4 * s; c.lineCap = 'round';
  c.beginPath(); c.arc(x - 7 * s, y, 7 * s, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
  c.beginPath(); c.arc(x + 7 * s, y, 7 * s, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
}
function lantern(c, x, y, col, s = 1) {
  const glow = c.createRadialGradient(x, y, 2, x, y, 26 * s);
  glow.addColorStop(0, col + 'aa'); glow.addColorStop(1, col + '00');
  c.fillStyle = glow; c.beginPath(); c.arc(x, y, 26 * s, 0, 7); c.fill();
  line(c, x, y - 16 * s, x, y - 8 * s, '#3a2c22', 2);
  rr(c, x - 7 * s, y - 8 * s, 14 * s, 17 * s, 5 * s); c.fillStyle = col; c.fill();
  c.strokeStyle = '#3a2c22'; c.lineWidth = 1.6; c.stroke();
  circ(c, x, y, 3.4 * s, '#fff6d8');
}
function cat(c, x, y, body = '#2e2a3a') {
  ell(c, x, y, 20, 12, body); circ(c, x + 16, y - 10, 10, body);
  poly(c, [[x + 8, y - 17], [x + 11, y - 27], [x + 16, y - 18]], body);
  poly(c, [[x + 18, y - 18], [x + 23, y - 27], [x + 25, y - 16]], body);
  c.strokeStyle = body; c.lineWidth = 5; c.lineCap = 'round';
  c.beginPath(); c.moveTo(x - 18, y - 2); c.quadraticCurveTo(x - 34, y - 14, x - 28, y - 28); c.stroke();
  circ(c, x + 19, y - 11, 1.8, '#ffd76a'); circ(c, x + 13, y - 11, 1.8, '#ffd76a');
}
function barrel(c, x, y) {
  rr(c, x - 16, y - 24, 32, 48, 9); c.fillStyle = '#8a5a34'; c.fill();
  c.strokeStyle = '#5d3b20'; c.lineWidth = 2; c.stroke();
  for (const dy of [-14, 0, 14]) { c.beginPath(); c.moveTo(x - 16, y + dy); c.quadraticCurveTo(x, y + dy + 4, x + 16, y + dy); c.stroke(); }
  ell(c, x, y - 24, 16, 5, '#a9713f');
}
function tree(c, x, y, s, leaf, trunk = '#5d4030') {
  poly(c, [[x - 7 * s, y], [x - 3 * s, y - 62 * s], [x + 4 * s, y - 62 * s], [x + 8 * s, y]], trunk);
  line(c, x, y - 48 * s, x - 26 * s, y - 76 * s, trunk, 6 * s);
  line(c, x, y - 54 * s, x + 28 * s, y - 84 * s, trunk, 6 * s);
  for (const [dx, dy, r] of [[0, -104, 44], [-36, -82, 30], [36, -84, 32], [-14, -126, 30], [20, -124, 28]]) circ(c, x + dx * s, y + dy * s, r * s, leaf);
}

// ---------------------------------------------------------------- harbor
function paintHarbor(c, d) {
  const R = rng(7101);
  grad(c, 0, 0, 612, 330, [[0, '#2c2a55'], [0.45, '#7a4a72'], [0.78, '#e07a4e'], [1, '#f6b15e']]);
  for (let i = 0; i < 46; i++) circ(c, R() * 612, R() * 150, R() * 1.5 + 0.5, 'rgba(255,244,214,.8)');
  // sun (a cloud may drift over it)
  const sunGlow = c.createRadialGradient(492, 74, 6, 492, 74, 78);
  sunGlow.addColorStop(0, 'rgba(255,214,120,.95)'); sunGlow.addColorStop(1, 'rgba(255,160,80,0)');
  c.fillStyle = sunGlow; c.beginPath(); c.arc(492, 74, 78, 0, 7); c.fill();
  circ(c, 492, 74, 30, '#ffd98a'); circ(c, 492, 74, 24, '#ffe9b0');
  cloud(c, 150, 62, 1.05, 'rgba(88,62,105,.85)');
  cloud(c, 330, 44, 0.8, 'rgba(104,70,112,.8)');
  if (d.has('sun-cloud')) { cloud(c, 492, 74, 1.25, 'rgba(70,54,96,.96)'); cloud(c, 462, 88, 0.9, 'rgba(84,64,108,.95)'); }
  for (const [x, y, s] of [[286, 84, 1], [322, 66, 0.8], [392, 78, 0.9], [420, 104, 0.7]]) bird(c, x, y, s, '#33294d');
  if (d.has('extra-gull')) bird(c, 356, 96, 1.15, '#241c3d');
  // far headland + lighthouse hill
  poly(c, [[0, 300], [0, 238], [90, 214], [190, 244], [270, 300]], '#4a3a63');
  poly(c, [[400, 300], [500, 252], [612, 276], [612, 300]], '#54406b');
  // lighthouse
  poly(c, [[64, 292], [74, 128], [94, 128], [104, 292]], '#f3ead8');
  c.save(); c.beginPath(); c.moveTo(64, 292); c.lineTo(74, 128); c.lineTo(94, 128); c.lineTo(104, 292); c.clip();
  c.fillStyle = d.has('lighthouse-stripe') ? '#1f9e8f' : '#d94f43';
  c.fillRect(60, 152, 48, 32); c.fillRect(60, 216, 48, 32);
  c.fillStyle = 'rgba(60,40,80,.18)'; c.fillRect(88, 120, 20, 176);
  c.restore();
  rr(c, 68, 112, 32, 18, 3); c.fillStyle = '#33304e'; c.fill();
  circ(c, 84, 121, 7, '#ffe9a3');
  poly(c, [[64, 112], [84, 94], [104, 112]], '#33304e');
  const beam = c.createLinearGradient(90, 118, 300, 160);
  beam.addColorStop(0, 'rgba(255,233,163,.5)'); beam.addColorStop(1, 'rgba(255,233,163,0)');
  c.fillStyle = beam; poly(c, [[90, 114], [308, 138], [308, 196], [90, 128]], beam);
  rr(c, 78, 256, 13, 22, 6); c.fillStyle = '#4a3550'; c.fill();
  // harbour cottages
  const cottage = (x, y, w, h, wall, roof, litWin) => {
    c.fillStyle = wall; c.fillRect(x, y, w, h);
    poly(c, [[x - 6, y], [x + w / 2, y - 26], [x + w + 6, y]], roof);
    rr(c, x + w / 2 - 8, y + h - 30, 16, 30, 7); c.fillStyle = '#5d4030'; c.fill();
    for (const wx of [x + 10, x + w - 26]) {
      rr(c, wx, y + 14, 16, 18, 2); c.fillStyle = litWin ? '#ffd76a' : '#3c3a5e'; c.fill();
      c.strokeStyle = '#4a3550'; c.lineWidth = 2; c.stroke();
      line(c, wx + 8, y + 14, wx + 8, y + 32, '#4a3550', 1.6);
    }
  };
  cottage(128, 252, 62, 56, '#e8b48a', '#8c4a56', true);
  cottage(196, 238, 70, 70, '#d98e73', '#6e3d5c', true);
  if (d.has('lit-window')) { rr(c, 206, 252, 16, 18, 2); c.fillStyle = '#3c3a5e'; c.fill(); c.strokeStyle = '#4a3550'; c.lineWidth = 2; c.stroke(); line(c, 214, 252, 214, 270, '#4a3550', 1.6); }
  cottage(272, 262, 54, 46, '#c9a0b8', '#54406b', true);
  // water
  grad(c, 0, 306, 612, 118, [[0, '#7a5a86'], [0.35, '#4e4a7d'], [1, '#2e3560']]);
  for (let i = 0; i < 90; i++) {
    const x = R() * 612, y = 312 + R() * 104, w = 6 + R() * 22;
    line(c, x, y, x + w, y, R() > 0.6 ? 'rgba(255,196,120,.55)' : 'rgba(180,200,255,.35)', 2);
  }
  for (let i = 0; i < 22; i++) line(c, 462 + R() * 60, 314 + i * 5, 492 + R() * 40, 314 + i * 5, 'rgba(255,190,110,.6)', 2.4);
  // small boat right, with pennant
  line(c, 452, 262, 452, 352, '#4a3226', 4);
  poly(c, [[452, 268], [452, 336], [496, 336]], '#efe3c8');
  poly(c, [[452, 282], [452, 336], [420, 336]], '#d9c8a8');
  poly(c, [[452, 230], [452, 248], [482, 239]], d.has('boat-flag') ? '#2fbf9b' : '#e2483d');
  poly(c, [[408, 352], [504, 352], [486, 378], [424, 378]], '#7a4a34');
  c.fillStyle = '#96603e'; c.fillRect(408, 346, 96, 8);
  circ(c, 438, 364, 5, '#ffd76a'); circ(c, 462, 364, 5, '#ffd76a');
  // big boat centre
  line(c, 318, 214, 318, 386, '#4a3226', 5);
  poly(c, [[318, 222], [318, 368], [392, 368]], '#f6ecd4');
  if (!d.has('sail-stripe')) { c.save(); c.beginPath(); c.moveTo(318, 222); c.lineTo(318, 368); c.lineTo(392, 368); c.clip(); c.fillStyle = '#d94f43'; c.fillRect(314, 276, 84, 30); c.restore(); }
  poly(c, [[318, 238], [318, 368], [258, 368]], '#e3d2ae');
  poly(c, [[318, 206], [318, 222], [344, 214]], '#f2b544');
  poly(c, [[240, 386], [402, 386], [378, 416], [264, 416]], '#8c4a3a');
  c.fillStyle = '#a85f45'; c.fillRect(240, 380, 162, 9);
  for (const px of [282, 312, 342]) circ(c, px, 400, 6, '#ffd76a');
  rr(c, 330, 356, 34, 24, 3); c.fillStyle = '#6e4a30'; c.fill();
  // little rowboat left
  poly(c, [[118, 372], [196, 372], [182, 392], [132, 392]], '#4e7d8c');
  line(c, 150, 366, 186, 344, '#8a5a34', 4);
  circ(c, 140, 360, 9, '#e8b48a'); poly(c, [[128, 352], [152, 352], [146, 342], [134, 342]], '#d94f43');
  // buoys
  for (const [x, y, col] of [[90, 410, '#e2483d'], [540, 396, '#f2b544'], [430, 416, '#e2483d']]) {
    poly(c, [[x - 9, y], [x + 9, y], [x + 5, y - 16], [x - 5, y - 16]], col);
    circ(c, x, y - 20, 4, '#ffe9a3');
  }
  // dock foreground
  grad(c, 0, 424, 612, 68, [[0, '#7a5236'], [1, '#54382a']]);
  for (let x = 0; x < 612; x += 44) line(c, x, 424, x - 8, 492, 'rgba(40,24,16,.55)', 3);
  line(c, 0, 424, 612, 424, '#96683f', 5);
  for (const x of [36, 220, 404, 580]) { c.fillStyle = '#4a3226'; c.fillRect(x, 414, 12, 40); }
  // crates, rope, fish basket
  rr(c, 232, 430, 46, 40, 3); c.fillStyle = '#a9713f'; c.fill(); c.strokeStyle = '#6e4a26'; c.lineWidth = 2.4; c.stroke();
  line(c, 232, 450, 278, 450, '#6e4a26', 2); line(c, 255, 430, 255, 470, '#6e4a26', 2);
  rr(c, 244, 402, 40, 30, 3); c.fillStyle = '#96603e'; c.fill(); c.stroke();
  for (const [x, y] of [[252, 400], [266, 396], [278, 402]]) ell(c, x, y, 9, 5, '#e2483d');
  c.strokeStyle = '#c9a86a'; c.lineWidth = 4; c.beginPath(); c.arc(340, 458, 18, 0, 7); c.stroke();
  c.beginPath(); c.arc(340, 458, 10, 0, 7); c.stroke();
  barrel(c, 470, 452); barrel(c, 556, 456);
  if (d.has('extra-barrel')) barrel(c, 514, 448);
  if (!d.has('dock-cat')) cat(c, 150, 440, '#d98a4a');
  // lantern string along the dock
  c.strokeStyle = 'rgba(40,28,40,.8)'; c.lineWidth = 2;
  c.beginPath(); c.moveTo(360, 300); c.quadraticCurveTo(470, 344, 606, 306); c.stroke();
  const lampCols = ['#ffb84e', '#ff8a5c', '#ffd76a', '#ffb84e', '#ff8a5c'];
  [[386, 312], [428, 324], [472, 330], [572, 318]].forEach(([x, y], i) => lantern(c, x, y, lampCols[i], 0.9));
  lantern(c, 540, 330, d.has('green-lantern') ? '#3ddc84' : '#ffb84e', 1.05);
  lantern(c, 44, 402, '#ffb84e', 1);
}

// ---------------------------------------------------------------- market
function stall(c, x, y, w, awningA, awningB, goods) {
  for (const px of [x + 6, x + w - 12]) { c.fillStyle = '#6e4a30'; c.fillRect(px, y, 7, 150); }
  // striped awning
  for (let i = 0; i < 6; i++) {
    poly(c, [[x - 8 + i * (w + 16) / 6, y], [x - 8 + (i + 1) * (w + 16) / 6, y],
      [x - 2 + (i + 1) * (w + 16) / 6, y + 34], [x - 2 + i * (w + 16) / 6, y + 34]], i % 2 ? awningB : awningA);
  }
  for (let i = 0; i < 6; i++) circ(c, x + 4 + i * (w + 8) / 6, y + 35, 6.5, i % 2 ? awningB : awningA);
  rr(c, x, y + 108, w, 16, 3); c.fillStyle = '#8a5a34'; c.fill();
  c.fillStyle = '#6e4a30'; c.fillRect(x + 4, y + 124, w - 8, 52);
  goods(x, y);
}
function paintMarket(c, d) {
  const R = rng(9202);
  grad(c, 0, 0, 612, 492, [[0, '#aee3f5'], [0.42, '#d8f0e2'], [0.62, '#f6e3b8'], [1, '#e8c898']]);
  circ(c, 62, 56, 26, '#ffd76a'); circ(c, 62, 56, 20, '#ffe9a3');
  cloud(c, 470, 52, 1, 'rgba(255,255,255,.92)'); cloud(c, 180, 40, 0.75, 'rgba(255,255,255,.85)');
  for (const [x, y] of [[120, 96], [540, 110], [574, 88]]) bird(c, x, y, 0.8, '#5a7d8c');
  // back buildings
  const house = (x, y, w, h, wall, roof) => {
    c.fillStyle = wall; c.fillRect(x, y, w, h);
    poly(c, [[x - 5, y], [x + w / 2, y - 30], [x + w + 5, y]], roof);
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      rr(c, x + 12 + i * (w - 40), y + 16 + j * 44, 20, 26, 3); c.fillStyle = '#bfe6f2'; c.fill();
      c.strokeStyle = '#7a6a58'; c.lineWidth = 2; c.stroke();
      c.fillStyle = '#d96a7a'; c.fillRect(x + 10 + i * (w - 40), y + 42 + j * 44, 24, 6);
    }
  };
  house(8, 128, 104, 190, '#f2d5a8', '#b8563f');
  house(492, 118, 112, 200, '#f6c8b0', '#9c4a5c');
  house(140, 150, 84, 150, '#d8e6c0', '#7d8c4a');
  // clock tower
  c.fillStyle = '#e8dcc0'; c.fillRect(272, 108, 68, 210);
  c.fillStyle = 'rgba(120,90,60,.18)'; c.fillRect(322, 108, 18, 210);
  poly(c, [[264, 108], [306, 52], [348, 108]], '#4e7d8c');
  circ(c, 306, 48, 6, '#f2b544');
  circ(c, 306, 92, 27, '#fff8e6');
  c.strokeStyle = '#5d4a34'; c.lineWidth = 3.4; c.beginPath(); c.arc(306, 92, 27, 0, 7); c.stroke();
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; line(c, 306 + Math.sin(a) * 21, 92 - Math.cos(a) * 21, 306 + Math.sin(a) * 25, 92 - Math.cos(a) * 25, '#5d4a34', 2); }
  const hourA = d.has('clock-hands') ? 4.6 : 1.9, minA = d.has('clock-hands') ? 0.4 : 5.6;
  line(c, 306, 92, 306 + Math.sin(hourA) * 14, 92 - Math.cos(hourA) * 14, '#33304e', 4);
  line(c, 306, 92, 306 + Math.sin(minA) * 20, 92 - Math.cos(minA) * 20, '#33304e', 3);
  circ(c, 306, 92, 3.4, '#d94f43');
  rr(c, 292, 196, 28, 44, 13); c.fillStyle = '#8a6a48'; c.fill();
  rr(c, 292, 142, 28, 34, 13); c.fillStyle = '#bfe6f2'; c.fill(); c.strokeStyle = '#7a6a58'; c.lineWidth = 2; c.stroke();
  // bunting across the square
  const bunt = (x1, y1, x2, y2, sag, flipAt) => {
    c.strokeStyle = 'rgba(90,70,50,.75)'; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo((x1 + x2) / 2, Math.max(y1, y2) + sag, x2, y2); c.stroke();
    const cols = ['#e2483d', '#f2b544', '#2fbf9b', '#4a90d9', '#d96a7a'];
    for (let i = 1; i < 9; i++) {
      const t = i / 9, x = (1 - t) * (1 - t) * x1 + 2 * (1 - t) * t * (x1 + x2) / 2 + t * t * x2;
      const y = (1 - t) * (1 - t) * y1 + 2 * (1 - t) * t * (Math.max(y1, y2) + sag) + t * t * y2;
      let col = cols[i % cols.length];
      if (flipAt && Math.abs(x - 128) < 16 && Math.abs(y - 128) < 22) col = d.has('bunting-flag') ? '#7a4fd0' : col;
      poly(c, [[x - 9, y], [x + 9, y], [x, y + 20]], col);
    }
  };
  bunt(20, 104, 272, 96, 52, true);
  bunt(340, 96, 596, 108, 48, false);
  // cobbled square
  grad(c, 0, 402, 612, 90, [[0, '#d9b98a'], [1, '#b98f5e']]);
  for (let i = 0; i < 70; i++) ell(c, R() * 612, 410 + R() * 76, 12 + R() * 14, 5 + R() * 4, 'rgba(140,105,70,.35)');
  // fruit stall (left)
  stall(c, 28, 196, 168, d.has('awning-stripe') ? '#2f9e8f' : '#d94f43', '#fff3dc', (x, y) => {
    const fruits = [['#e2483d', 18], ['#f28c3c', 58], ['#ffd76a', 98], ['#7dc24a', 136]];
    for (const [col, dx] of fruits) {
      rr(c, x + dx - 17, y + 84, 36, 26, 3); c.fillStyle = '#a9713f'; c.fill();
      for (let i = 0; i < 6; i++) circ(c, x + dx - 10 + (i % 3) * 11, y + 82 - Math.floor(i / 3) * 10, 7, col);
    }
    for (let i = 0; i < 4; i++) { circ(c, x + 24 + i * 16, y + 62, 8, '#d96a7a'); line(c, x + 24 + i * 16, y + 56, x + 28 + i * 16, y + 46, '#5d8c4a', 2.4); }
  });
  // jam jars on a crate by the fruit stall
  rr(c, 40, 416, 84, 34, 3); c.fillStyle = '#96603e'; c.fill(); c.strokeStyle = '#6e4a26'; c.lineWidth = 2; c.stroke();
  const jar = (x, y, col) => { rr(c, x - 9, y - 16, 18, 24, 4); c.fillStyle = col; c.fill(); c.fillStyle = '#f2e3c0'; c.fillRect(x - 10, y - 21, 20, 6); };
  jar(54, 414, '#c23b5e'); jar(96, 414, '#f28c3c');
  if (d.has('extra-jar')) jar(76, 408, '#7a4fd0');
  // flower stall (centre-right) with umbrella
  line(c, 452, 268, 452, 420, '#6e4a30', 5);
  for (let i = 0; i < 8; i++) {
    const a1 = Math.PI + i * Math.PI / 8, a2 = Math.PI + (i + 1) * Math.PI / 8;
    poly(c, [[452, 268], [452 + Math.cos(a1) * 86, 268 + Math.sin(a1) * 52], [452 + Math.cos(a2) * 86, 268 + Math.sin(a2) * 52]],
      i % 2 ? '#fff3dc' : (d.has('umbrella') ? '#4a90d9' : '#e2483d'));
  }
  circ(c, 452, 214, 5, '#f2b544');
  rr(c, 380, 372, 150, 14, 3); c.fillStyle = '#8a5a34'; c.fill();
  c.fillStyle = '#6e4a30'; c.fillRect(386, 386, 138, 44);
  const pot = (x, y, col) => {
    poly(c, [[x - 12, y], [x + 12, y], [x + 9, y + 22], [x - 9, y + 22]], '#b8563f');
    for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + (i - 2) * 0.5; line(c, x, y, x + Math.cos(a) * 20, y + Math.sin(a) * 20, '#5d8c4a', 2.4); circ(c, x + Math.cos(a) * 22, y + Math.sin(a) * 22, 6, col); circ(c, x + Math.cos(a) * 22, y + Math.sin(a) * 22, 2.4, '#fff3dc'); }
  };
  pot(402, 352, '#d96a7a'); pot(452, 348, '#f2b544'); pot(500, 352, '#b07ad9');
  if (!d.has('flower-pot')) pot(420, 428, '#e2483d');
  pot(486, 430, '#f28c3c');
  // bread stall (right)
  stall(c, 478, 252, 112, '#f2b544', '#fff3dc', (x, y) => {
    const loaf = (lx, ly, s = 1) => { ell(c, lx, ly, 17 * s, 10 * s, '#d99a4e'); for (let i = -1; i <= 1; i++) line(c, lx + i * 8 * s - 3, ly - 6 * s, lx + i * 8 * s + 3, ly - 1, '#b87a34', 2); };
    loaf(x + 26, y + 92); loaf(x + 62, y + 92); loaf(x + 44, y + 72);
    if (!d.has('bread-loaf')) loaf(x + 88, y + 104, 0.92);
    for (let i = 0; i < 4; i++) ell(c, x + 78 + (i % 2) * 18, y + 66 + Math.floor(i / 2) * 20, 10, 7, '#e8b468');
  });
  // bakery sign with a star
  line(c, 500, 150, 500, 176, '#5d4a34', 3);
  rr(c, 462, 176, 76, 40, 8); c.fillStyle = '#6e4a30'; c.fill();
  c.strokeStyle = '#f2d5a8'; c.lineWidth = 2.4; c.stroke();
  if (!d.has('sign-star')) {
    c.fillStyle = '#ffd76a'; c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 6 : 14; const px = 500 + Math.cos(a) * r, py = 196 + Math.sin(a) * r; i ? c.lineTo(px, py) : c.moveTo(px, py); }
    c.closePath(); c.fill();
  } else circ(c, 500, 196, 5, '#f2d5a8');
  // people: shopper with basket, stall keeper
  const person = (x, y, dress, skin, hat) => {
    poly(c, [[x - 14, y], [x, y - 52], [x + 14, y]], dress);
    circ(c, x, y - 62, 11, skin);
    ell(c, x, y - 70, 16, 5, hat); circ(c, x, y - 74, 9, hat);
    line(c, x + 8, y - 44, x + 24, y - 26, skin, 5);
  };
  person(248, 402, '#4a90d9', '#e8b48a', '#f2b544');
  rr(c, 266, 372, 26, 20, 3); c.fillStyle = '#a9713f'; c.fill();
  circ(c, 274, 370, 6, '#e2483d'); circ(c, 286, 368, 6, '#f28c3c');
  person(112, 306, '#7d8c4a', '#c98a5e', '#d94f43');
  person(356, 420, '#b8563f', '#e8b48a', '#4e7d8c');
  // bicycle leaning centre-left
  c.strokeStyle = '#33304e'; c.lineWidth = 3.4;
  for (const wx of [196, 252]) { c.beginPath(); c.arc(wx, 452, 20, 0, 7); c.stroke(); circ(c, wx, 452, 3, '#33304e'); }
  line(c, 196, 452, 222, 420, '#d94f43', 4); line(c, 222, 420, 252, 452, '#d94f43', 4);
  line(c, 222, 420, 214, 452, '#d94f43', 4); line(c, 214, 452, 196, 452, '#d94f43', 4);
  line(c, 252, 452, 246, 416, '#33304e', 3.4); line(c, 238, 414, 256, 414, '#33304e', 3.4);
  line(c, 214, 418, 228, 418, '#5d4030', 5);
  rr(c, 254, 420, 24, 18, 3); c.fillStyle = '#a9713f'; c.fill();
  circ(c, 262, 418, 6, '#d96a7a'); circ(c, 272, 416, 6, '#f2b544');
  // dog
  ell(c, 264, 448, 26, 14, '#c98a5e'); circ(c, 290, 436, 13, '#c98a5e');
  ell(c, 284, 428, 6, 11, '#8a5a34'); circ(c, 294, 434, 2.4, '#2e2a3a'); circ(c, 302, 440, 3.4, '#2e2a3a');
  c.strokeStyle = d.has('dog-collar') ? '#2fbf9b' : '#d94f43'; c.lineWidth = 6;
  c.beginPath(); c.arc(280, 442, 11, 0.4, 2.4); c.stroke();
  for (const lx of [248, 262, 276]) line(c, lx, 458, lx, 476, '#b87a4e', 6);
  c.strokeStyle = '#c98a5e'; c.lineWidth = 6; c.lineCap = 'round';
  c.beginPath(); c.moveTo(240, 442); c.quadraticCurveTo(224, 430, 228, 416); c.stroke();
  cat(c, 332, 462, '#8a8fa8');
  barrel(c, 578, 452);
}

// ---------------------------------------------------------------- garden
function paintGarden(c, d) {
  const R = rng(5303);
  grad(c, 0, 0, 612, 492, [[0, '#23264e'], [0.4, '#4a4478'], [0.62, '#8c6a8c'], [0.78, '#5d7d5a'], [1, '#3d5c3e']]);
  for (let i = 0; i < 60; i++) circ(c, R() * 612, R() * 190, R() * 1.5 + 0.5, 'rgba(255,246,220,.85)');
  circ(c, 552, 58, 24, '#f6ecd4'); circ(c, 542, 50, 21, '#2c2e58');
  cloud(c, 300, 56, 0.9, 'rgba(70,64,110,.8)'); cloud(c, 96, 40, 0.7, 'rgba(80,72,120,.75)');
  // distant hills + pine silhouettes
  poly(c, [[0, 300], [120, 238], [280, 282], [430, 240], [612, 292], [612, 340], [0, 340]], '#3d4a63');
  for (const [x, y, s] of [[30, 292, 1], [356, 282, 0.9], [588, 300, 1.1], [420, 272, 0.7]]) {
    poly(c, [[x - 16 * s, y], [x, y - 62 * s], [x + 16 * s, y]], '#2e4038');
    poly(c, [[x - 12 * s, y - 30 * s], [x, y - 82 * s], [x + 12 * s, y - 30 * s]], '#35503f');
  }
  // lawn
  grad(c, 0, 330, 612, 162, [[0, '#4a7d4a'], [1, '#2e5533']]);
  for (let i = 0; i < 130; i++) { const x = R() * 612, y = 344 + R() * 142; line(c, x, y, x + 2, y - 7 - R() * 6, R() > 0.5 ? 'rgba(140,200,120,.5)' : 'rgba(40,80,44,.6)', 1.8); }
  // stone cottage
  c.fillStyle = '#e8dcc4'; c.fillRect(118, 196, 168, 128);
  for (let i = 0; i < 26; i++) ell(c, 128 + R() * 148, 206 + R() * 108, 9 + R() * 8, 5 + R() * 4, 'rgba(170,150,120,.35)');
  poly(c, [[104, 200], [202, 128], [300, 200]], '#8c4a3a');
  for (let i = 0; i < 7; i++) line(c, 122 + i * 26, 192 - Math.abs(i - 3) * -2, 140 + i * 22, 168, 'rgba(90,44,34,.5)', 3);
  c.fillStyle = '#a85f45'; c.fillRect(138, 112, 24, 44);
  c.fillStyle = '#8c4a3a'; c.fillRect(134, 104, 32, 10);
  if (!d.has('chimney-smoke')) {
    for (const [x, y, r] of [[150, 92, 10], [160, 74, 13], [176, 54, 16], [196, 38, 19]]) circ(c, x, y, r, 'rgba(230,228,240,.75)');
  }
  // round window + curtained window + door
  circ(c, 202, 176, 17, '#ffd76a'); c.strokeStyle = '#6e4a30'; c.lineWidth = 4; c.beginPath(); c.arc(202, 176, 17, 0, 7); c.stroke();
  line(c, 202, 159, 202, 193, '#6e4a30', 3); line(c, 185, 176, 219, 176, '#6e4a30', 3);
  rr(c, 168, 216, 56, 48, 4); c.fillStyle = '#ffe9a3'; c.fill();
  c.fillStyle = d.has('curtain') ? '#2f9e8f' : '#d96a7a';
  c.fillRect(168, 216, 20, 48); c.fillRect(204, 216, 20, 48);
  c.strokeStyle = '#6e4a30'; c.lineWidth = 3.4; rr(c, 168, 216, 56, 48, 4); c.stroke();
  rr(c, 238, 238, 38, 86, 16); c.fillStyle = '#5d7d4a'; c.fill();
  c.strokeStyle = '#415c33'; c.lineWidth = 3; c.stroke();
  circ(c, 266, 282, 4, '#f2b544');
  circ(c, 257, 256, 10, '#ffd76a'); c.strokeStyle = '#415c33'; c.beginPath(); c.arc(257, 256, 10, 0, 7); c.stroke();
  // climbing roses by the door
  for (let i = 0; i < 14; i++) { const x = 232 + R() * 16, y = 226 + R() * 92; circ(c, x, y, 5, R() > 0.5 ? '#d96a7a' : '#e2483d'); circ(c, x + 6, y + 4, 4, '#4a7d4a'); }
  // path of stepping stones
  for (const [x, y, rx] of [[258, 340, 22], [246, 372, 26], [262, 406, 30], [244, 444, 34], [266, 480, 38]]) ell(c, x, y, rx, 10, '#b8a888');
  // oak tree right with apples (+ maybe an owl)
  tree(c, 486, 348, 1.25, '#3d6b3e');
  tree(c, 486, 348, 1.1, '#4a7d4a');
  const appleCol = d.has('apple-colour') ? '#f2c544' : '#e2483d';
  for (const [x, y] of [[430, 196], [452, 222], [478, 188], [502, 216], [524, 196], [444, 244], [516, 242], [486, 232]]) {
    circ(c, x, y, 8, appleCol); line(c, x, y - 8, x + 3, y - 13, '#5d4030', 2);
  }
  if (d.has('owl')) {
    ell(c, 512, 150, 15, 19, '#8a6a48');
    circ(c, 506, 142, 7, '#f6ecd4'); circ(c, 518, 142, 7, '#f6ecd4');
    circ(c, 506, 142, 3, '#2e2a3a'); circ(c, 518, 142, 3, '#2e2a3a');
    poly(c, [[508, 148], [516, 148], [512, 154]], '#f2b544');
    poly(c, [[500, 134], [504, 124], [508, 134]], '#8a6a48');
    poly(c, [[516, 134], [520, 124], [524, 134]], '#8a6a48');
    ell(c, 512, 162, 9, 11, '#c9a86a');
  }
  // swing under a small tree, left
  tree(c, 66, 372, 1.05, '#3d6b3e');
  line(c, 30, 286, 128, 278, '#5d4030', 7);
  line(c, 78, 282, 78, 330, '#c9a86a', 3); line(c, 114, 280, 114, 330, '#c9a86a', 3);
  rr(c, 68, 330, 56, 12, 5); c.fillStyle = '#8a5a34'; c.fill();
  rr(c, 74, 318, 44, 14, 6); c.fillStyle = d.has('swing-cushion') ? '#4a90d9' : '#e2483d'; c.fill();
  cat(c, 96, 356, '#3a3448');
  // picket fence across the back of the lawn
  c.fillStyle = '#e8dcc4';
  for (let x = 300; x < 606; x += 26) { poly(c, [[x, 344], [x + 7, 332], [x + 14, 344], [x + 14, 378], [x, 378]], '#e8dcc4'); }
  c.fillRect(300, 352, 306, 6); c.fillRect(300, 366, 306, 6);
  // beehive + sunflowers
  for (let i = 0; i < 3; i++) { rr(c, 306, 372 - i * 16, 40, 16, 7); c.fillStyle = i % 2 ? '#e8b468' : '#f2c544'; c.fill(); }
  circ(c, 326, 366, 5, '#5d4030');
  for (const [x, y] of [[368, 330], [392, 344]]) {
    line(c, x, y + 52, x, y, '#4a7d4a', 4);
    for (let i = 0; i < 10; i++) { const a = i * Math.PI / 5; ell(c, x + Math.cos(a) * 13, y + Math.sin(a) * 13, 7, 4, '#f2b544'); }
    circ(c, x, y, 9, '#6e4a26');
  }
  // garden lantern on a post (may be out)
  line(c, 372, 300, 372, 392, '#3a3448', 5);
  if (!d.has('garden-lantern')) lantern(c, 372, 292, '#ffb84e', 1.15);
  else { rr(c, 364, 282, 16, 20, 5); c.fillStyle = '#4a4660'; c.fill(); c.strokeStyle = '#2e2a3a'; c.lineWidth = 2; c.stroke(); }
  lantern(c, 120, 404, '#ffb84e', 0.95);
  // watering can (may have moved)
  const canX = d.has('watering-can') ? 366 : 330;
  rr(c, canX - 18, 382, 36, 26, 6); c.fillStyle = '#4e9e8f'; c.fill();
  poly(c, [[canX + 16, 388], [canX + 38, 374], [canX + 42, 382], [canX + 18, 398]], '#4e9e8f');
  circ(c, canX + 42, 378, 6, '#3d7d6e');
  c.strokeStyle = '#3d7d6e'; c.lineWidth = 4; c.beginPath(); c.arc(canX - 4, 382, 13, Math.PI, 0); c.stroke();
  // flower beds
  const bed = (x, y, w, cols) => {
    ell(c, x + w / 2, y + 16, w / 2, 18, '#4a3826');
    for (let i = 0; i < 16; i++) {
      const fx = x + 8 + R() * (w - 16), fy = y + R() * 22;
      line(c, fx, fy + 12, fx, fy, '#4a7d4a', 2.2);
      circ(c, fx, fy, 5.5, cols[i % cols.length]); circ(c, fx, fy, 2, '#fff3dc');
    }
  };
  bed(150, 428, 176, d.has('tulip-colour') ? ['#b07ad9', '#8a5fd0', '#d9a0e8'] : ['#e2483d', '#f28c3c', '#ffd76a']);
  bed(24, 448, 110, ['#d96a7a', '#f2b544', '#fff3dc']);
  // pond with ducks
  ell(c, 500, 424, 96, 40, '#3d5c7d');
  ell(c, 500, 418, 88, 34, '#4e7296');
  for (let i = 0; i < 16; i++) line(c, 430 + R() * 140, 398 + R() * 44, 446 + R() * 140, 398 + R() * 44, 'rgba(200,225,255,.4)', 2);
  for (const [x, y] of [[448, 404], [540, 438], [486, 448]]) { ell(c, x, y, 14, 6, '#4a7d4a'); circ(c, x + 4, y - 5, 5, '#f6c8d8'); }
  const duck = (x, y, s, bodyCol) => {
    ell(c, x, y, 17 * s, 10 * s, bodyCol); circ(c, x + 14 * s, y - 9 * s, 8 * s, bodyCol);
    poly(c, [[x + 20 * s, y - 10 * s], [x + 30 * s, y - 7 * s], [x + 20 * s, y - 5 * s]], '#f28c3c');
    circ(c, x + 16 * s, y - 11 * s, 1.8 * s, '#2e2a3a');
    poly(c, [[x - 15 * s, y - 3 * s], [x - 24 * s, y - 10 * s], [x - 12 * s, y + 3 * s]], bodyCol);
  };
  duck(462, 416, 1, '#f6ecd4'); duck(522, 402, 0.85, '#e8dcc4');
  if (d.has('extra-duck')) duck(478, 404, 0.62, '#ffd76a');
  // mushrooms by the fence
  const shroom = (x, y, s) => { c.fillStyle = '#f6ecd4'; c.fillRect(x - 3 * s, y, 6 * s, 10 * s); c.beginPath(); c.arc(x, y, 10 * s, Math.PI, 0); c.fillStyle = '#d94f43'; c.fill(); circ(c, x - 4 * s, y - 5 * s, 2 * s, '#fff3dc'); circ(c, x + 4 * s, y - 3 * s, 1.6 * s, '#fff3dc'); };
  shroom(420, 462, 0.9);
  if (d.has('mushrooms')) { shroom(548, 452, 1.15); shroom(570, 462, 0.8); shroom(530, 464, 0.7); }
  // fireflies
  for (let i = 0; i < 26; i++) circ(c, R() * 612, 260 + R() * 210, 1.8, 'rgba(255,230,140,.9)');
}

const PAINTERS = { harbor: paintHarbor, market: paintMarket, garden: paintGarden };

/** Paint scene `sceneId` into ctx at panel-local origin; `diffIds` = Set of active differences. */
export function paintScene(ctx, sceneId, diffIds) {
  PAINTERS[sceneId](ctx, diffIds);
}
export const ALL_DIFFS = (scene) => new Set(scene.diffs.map((d) => d.id));
