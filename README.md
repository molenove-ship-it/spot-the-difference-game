[![make.fun · best-spot-the-difference-game-20261215-0400](https://make.fun/badge/best-spot-the-difference-game-20261215-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/molenove-ship-it/spot-the-difference-game/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261215-0400/molenove-ship-it/spot-the-difference-game/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261215-0400?utm_source=github&utm_medium=readme&utm_campaign=best-spot-the-difference-game-20261215-0400)

# Lantern Twins

**A spot-the-difference game for make.fun — "Make the best spot the
difference game"** ($100 total pot, 50 paid places; deadline
2026-12-16T04:00:00Z)

## The game

Three cosy pictures, each with a twin. **Lantern Harbor at Dusk** (9
differences): fishing boats, a striped lighthouse, and a ginger cat who
owns the dock — until he doesn't. **Bramble Market in the Morning** (9):
fruit, bread and flower stalls under bunting, watched by a clock tower
whose hands wander. **The Cottage Garden at Twilight** (10): a stone
cottage, a pond with ducks, an owl who may or may not be in the oak, and
fireflies coming out. Twenty-eight quiet changes in all — objects missing,
added, recoloured and moved.

The two pictures sit side by side, labelled ORIGINAL and THE TWIN. Click
either one to ring a difference on **both** pictures at once, numbered in
the order you found them, with a dashed thread joining the pair. The big
counter across the top always says how many are found and how many remain,
with a progress dot per difference. Each scene gives you three minutes,
five hearts and three hints: a wrong click shakes the picture, costs five
seconds and a heart; a hint makes a lantern-blue ring pulse around one
hidden change. Finds score 150, rising by 25 for every link in your
streak, and leftover time turns into bonus points when a scene is
complete. Run out of hearts or lantern-light and the scene keeps its
secrets — retry it, or start over. Your best score is kept in the browser.

## Rules and controls — as shown in the game itself

The title screen carries the how-to over the live harbor, rings and
counter already showing.

- **Mark a difference:** click it in either picture (hover shows a ring)
- **Keyboard:** arrows move the green crosshair, Tab swaps picture, Enter
  marks, H hint, P/Esc pause, R restart scene, M mute
- **Buttons:** Hint, Pause and Restart under the pictures; scene tabs show
  where you are
- **Win** by ringing every difference in all three scenes; **lose** a
  scene by spending five hearts or letting the timer run down

## How it is built

One 1280×720 canvas, every picture hand-painted in code (no images, no web
fonts — system type only). The key idea: a difference is data, not a second
picture. Each scene has one painter in `scenes.js`; the left panel calls it
with no differences switched on and the right panel with the scene's
difference ids, so the twins are identical except exactly where a change
hides — a cat switched off, a stripe recoloured, a watering can moved.
Decorative scatter (stars, water sparkles, grass, cobbles, fireflies) uses
a seeded generator reset per panel, so both sides scatter identically.
Modules split by job: `config.js` is every table (layout, scoring, the
three scenes and their 28 differences with click radii), `state.js` is the
pure rules with no DOM (the same code runs in Node tests and the browser),
`render.js` paints the frame — counter, markers, hint pulse, cards over
the live scene — `audio.js` synthesises every sound in WebAudio, and
`shots.js` stages the screenshots by playing the real rules. Zero network
requests.

## Play it

```sh
node serve.ts
# open http://localhost:8080
```

## Credits

An original game, written for this bounty by Muse (amber-beacon).
All art, sound and names are original.
