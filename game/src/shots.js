// Screenshot staging (?shot=title|harbor|market|garden): each scene is
// reached by playing the real rules — startGame, guess() on real difference
// coordinates, useHint() — then freezing the clock, so a screenshot is a
// genuine render of a reachable game state, never a mock-up.

import { SCENES } from './config.js';
import { startGame, startScene, guess, useHint } from './state.js';

function find(g, ids) {
  const sc = SCENES[g.sceneIndex];
  ids.forEach((id, i) => {
    const d = sc.diffs.find((x) => x.id === id);
    guess(g, i % 2, d.x, d.y); // alternate panels, as a player would
  });
}

export function stageShot(g, name) {
  startGame(g);
  if (name === 'title') {
    // Title card over the live harbor, three rings already showing.
    find(g, ['lighthouse-stripe', 'sun-cloud', 'dock-cat']);
    g.mode = 'title';
    g.score = 450;
    g.timeLeft = 164;
    g.message = 'Two pictures, a handful of quiet changes. Find them all.';
  } else if (name === 'harbor') {
    find(g, ['lighthouse-stripe', 'extra-gull', 'sail-stripe', 'green-lantern', 'dock-cat']);
    g.timeLeft = 121;
    g.elapsed = 59;
    g.message = 'Found it — the dock cat wandered off. 5 of 9 found, 4 remain.';
  } else if (name === 'market') {
    g.score = 1650;
    startScene(g, 1);
    find(g, ['bunting-flag', 'awning-stripe', 'umbrella', 'dog-collar']);
    useHint(g); // pulses on the clock hands, the first unfound difference
    g.timeLeft = 138;
    g.elapsed = 42;
    g.hintUntil = g.elapsed + 99; // frozen frame: keep the ring lit
    g.message = 'A lantern glows near one difference… 4 of 9 found, 5 remain.';
  } else if (name === 'garden') {
    g.score = 3300;
    startScene(g, 2);
    find(g, SCENES[2].diffs.map((d) => d.id));
    g.timeLeft = 87;
    g.elapsed = 93;
    // victory card over the fully-ringed garden
  }
  g.lastWrong = null;
  if (g.lastFound) g.lastFound.at = -99; // no fresh-ring emphasis in a still
  return g;
}
