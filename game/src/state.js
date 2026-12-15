// Pure game rules for Lantern Twins — no DOM, no clock of its own. The same
// module runs in the browser and in the Node logic tests. Time only advances
// when tick() is called, so a staged screenshot and a test are deterministic.

import { SCENES, TIME_LIMIT, MAX_MISTAKES, HINTS_PER_SCENE, SCORE } from './config.js';

export function createGame() {
  return {
    mode: 'title', // title | playing | paused | sceneComplete | sceneFailed | victory
    sceneIndex: 0,
    found: [],             // difference ids, in the order found
    mistakes: 0,
    hintsLeft: HINTS_PER_SCENE,
    hintId: null,          // difference the hint ring is pulsing on
    hintUntil: 0,          // game-clock seconds
    timeLeft: TIME_LIMIT,
    elapsed: 0,            // game-clock seconds in this scene
    score: 0,
    sceneStartScore: 0,
    streak: 0,
    bestStreak: 0,
    totalFound: 0,
    message: 'Two pictures, a handful of quiet changes. Find them all.',
    lastWrong: null,       // {panel, x, y, at}
    lastFound: null,       // {id, at}
    crosshair: { panel: 0, x: 306, y: 246 },
    failReason: '',
    muted: false,
  };
}

export const scene = (g) => SCENES[g.sceneIndex];
export const remaining = (g) => scene(g).diffs.length - g.found.length;
export const isFound = (g, id) => g.found.includes(id);

export function startScene(g, index) {
  g.sceneIndex = index;
  g.found = [];
  g.mistakes = 0;
  g.hintsLeft = HINTS_PER_SCENE;
  g.hintId = null;
  g.timeLeft = TIME_LIMIT;
  g.elapsed = 0;
  g.streak = 0;
  g.sceneStartScore = g.score;
  g.lastWrong = null;
  g.lastFound = null;
  g.crosshair = { panel: 0, x: 306, y: 246 };
  g.mode = 'playing';
  g.message = `${scene(g).name} — ${scene(g).diffs.length} differences hide here.`;
  return g;
}

export function startGame(g) {
  g.score = 0;
  g.totalFound = 0;
  g.bestStreak = 0;
  return startScene(g, 0);
}

/** Nearest difference (found or not) whose click radius contains the point. */
export function diffAt(g, x, y) {
  let best = null;
  for (const d of scene(g).diffs) {
    const dist = Math.hypot(x - d.x, y - d.y);
    if (dist <= d.r && (!best || dist < best.dist)) best = { diff: d, dist };
  }
  return best ? best.diff : null;
}

/**
 * A click (or Enter on the crosshair) at panel-local x,y.
 * Returns 'found' | 'already' | 'wrong' | 'ignored'.
 */
export function guess(g, panel, x, y) {
  if (g.mode !== 'playing') return 'ignored';
  const hit = diffAt(g, x, y);
  if (hit && isFound(g, hit.id)) {
    g.message = `Already found: ${hit.label}. ${remaining(g)} still hide.`;
    return 'already';
  }
  if (hit) {
    g.found.push(hit.id);
    g.totalFound += 1;
    g.streak += 1;
    g.bestStreak = Math.max(g.bestStreak, g.streak);
    const gained = SCORE.find + (g.streak - 1) * SCORE.streakStep;
    g.score += gained;
    g.lastFound = { id: hit.id, at: g.elapsed };
    if (g.hintId === hit.id) g.hintId = null;
    if (remaining(g) === 0) {
      const bonus = Math.round(g.timeLeft) * SCORE.timeBonusPerSecond;
      g.score += bonus;
      g.mode = g.sceneIndex === SCENES.length - 1 ? 'victory' : 'sceneComplete';
      g.message = g.mode === 'victory'
        ? `Every difference found. Final score ${g.score}.`
        : `${scene(g).short} complete — time bonus +${bonus}.`;
    } else {
      g.message = `Found it — ${hit.label}. +${gained} · ${g.found.length} of ${scene(g).diffs.length} found, ${remaining(g)} remain.`;
    }
    return 'found';
  }
  g.mistakes += 1;
  g.streak = 0;
  g.score = Math.max(0, g.score + SCORE.wrong);
  g.timeLeft = Math.max(0, g.timeLeft - 5);
  g.lastWrong = { panel, x, y, at: g.elapsed };
  if (g.mistakes >= MAX_MISTAKES) {
    g.mode = 'sceneFailed';
    g.failReason = 'Too many wrong clicks — the pictures keep their secrets.';
    g.message = g.failReason;
  } else if (g.timeLeft <= 0) {
    g.mode = 'sceneFailed';
    g.failReason = 'The lanterns burned down before you finished.';
    g.message = g.failReason;
  } else {
    g.message = `Not there. −5 seconds · ${MAX_MISTAKES - g.mistakes} mistakes left, ${remaining(g)} differences remain.`;
  }
  return 'wrong';
}

/** Spend a hint: pulse a ring around the first unfound difference. */
export function useHint(g) {
  if (g.mode !== 'playing') return null;
  if (g.hintsLeft <= 0) { g.message = 'No hints left in this scene — trust your eyes.'; return null; }
  const target = scene(g).diffs.find((d) => !isFound(g, d.id));
  if (!target) return null;
  g.hintsLeft -= 1;
  g.hintId = target.id;
  g.hintUntil = g.elapsed + 2.6;
  g.score = Math.max(0, g.score + SCORE.hint);
  g.message = `A lantern glows near one difference… (${g.hintsLeft} hints left)`;
  return target;
}

export function tick(g, dt) {
  if (g.mode !== 'playing') return g;
  g.elapsed += dt;
  g.timeLeft -= dt;
  if (g.hintId && g.elapsed > g.hintUntil) g.hintId = null;
  if (g.timeLeft <= 0) {
    g.timeLeft = 0;
    g.mode = 'sceneFailed';
    g.failReason = 'The lanterns burned down before you finished.';
    g.message = g.failReason;
  }
  return g;
}

export function nextScene(g) {
  if (g.mode !== 'sceneComplete') return g;
  return startScene(g, g.sceneIndex + 1);
}

export function retryScene(g) {
  g.score = g.sceneStartScore;
  g.totalFound -= g.found.length;
  return startScene(g, g.sceneIndex);
}

export function togglePause(g) {
  if (g.mode === 'playing') { g.mode = 'paused'; g.message = 'Paused. The pictures wait.'; }
  else if (g.mode === 'paused') { g.mode = 'playing'; g.message = `${remaining(g)} differences remain.`; }
  return g;
}

export const fmtTime = (s) => `${Math.floor(Math.max(0, s) / 60)}:${String(Math.floor(Math.max(0, s) % 60)).padStart(2, '0')}`;
