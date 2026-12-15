// Lantern Twins — every table the game needs: layout, scoring, and the three
// hand-drawn scenes with their differences. A difference is data, not a second
// picture: both panels render from the same painter, and the right panel is
// drawn with the scene's difference ids switched on (missing / added /
// recoloured / moved / resized objects). Coordinates are panel-local pixels
// in a 612x492 picture; `r` is the click radius that counts as finding it.

export const W = 1280;
export const H = 720;
export const PANEL = { y: 104, w: 612, h: 492, leftX: 20, rightX: 648 };
export const TIME_LIMIT = 180;      // seconds per scene
export const MAX_MISTAKES = 5;      // wrong clicks before the scene is lost
export const HINTS_PER_SCENE = 3;
export const SCORE = { find: 150, streakStep: 25, wrong: -50, hint: -75, timeBonusPerSecond: 5 };

export const SCENES = [
  {
    id: 'harbor',
    name: 'Scene 1 · Lantern Harbor at Dusk',
    short: 'Lantern Harbor',
    blurb: 'Fishing boats, a striped lighthouse and a cat who owns the dock.',
    diffs: [
      { id: 'lighthouse-stripe', x: 84, y: 168, r: 34, kind: 'recoloured', label: 'the lighthouse stripe changed colour' },
      { id: 'sun-cloud', x: 492, y: 74, r: 40, kind: 'added', label: 'a cloud drifted over the sun' },
      { id: 'extra-gull', x: 356, y: 96, r: 30, kind: 'added', label: 'an extra gull joined the flock' },
      { id: 'lit-window', x: 214, y: 261, r: 28, kind: 'recoloured', label: 'a cottage window went dark' },
      { id: 'sail-stripe', x: 345, y: 291, r: 36, kind: 'missing', label: 'the big sail lost its stripe' },
      { id: 'boat-flag', x: 452, y: 238, r: 30, kind: 'recoloured', label: 'the pennant changed colour' },
      { id: 'green-lantern', x: 540, y: 330, r: 30, kind: 'recoloured', label: 'one dock lantern turned green' },
      { id: 'dock-cat', x: 150, y: 438, r: 34, kind: 'missing', label: 'the dock cat wandered off' },
      { id: 'extra-barrel', x: 520, y: 448, r: 34, kind: 'added', label: 'an extra barrel appeared' },
    ],
  },
  {
    id: 'market',
    name: 'Scene 2 · Bramble Market in the Morning',
    short: 'Bramble Market',
    blurb: 'Fruit, bread and flower stalls under bunting, watched by a clock tower.',
    diffs: [
      { id: 'clock-hands', x: 306, y: 92, r: 34, kind: 'moved', label: 'the clock hands moved' },
      { id: 'bunting-flag', x: 128, y: 128, r: 30, kind: 'recoloured', label: 'one bunting flag changed colour' },
      { id: 'awning-stripe', x: 108, y: 218, r: 38, kind: 'recoloured', label: 'the fruit awning changed colour' },
      { id: 'sign-star', x: 500, y: 196, r: 30, kind: 'missing', label: 'the bakery sign lost its star' },
      { id: 'umbrella', x: 452, y: 246, r: 36, kind: 'recoloured', label: 'the flower umbrella changed colour' },
      { id: 'bread-loaf', x: 566, y: 356, r: 32, kind: 'missing', label: 'a loaf vanished from the bread stall' },
      { id: 'flower-pot', x: 420, y: 420, r: 32, kind: 'missing', label: 'a flower pot is missing' },
      { id: 'dog-collar', x: 278, y: 442, r: 32, kind: 'recoloured', label: "the dog's collar changed colour" },
      { id: 'extra-jar', x: 76, y: 408, r: 30, kind: 'added', label: 'an extra jam jar appeared' },
    ],
  },
  {
    id: 'garden',
    name: 'Scene 3 · The Cottage Garden at Twilight',
    short: 'Cottage Garden',
    blurb: 'A stone cottage, a pond with ducks, and fireflies coming out.',
    diffs: [
      { id: 'chimney-smoke', x: 150, y: 84, r: 36, kind: 'missing', label: 'the chimney smoke stopped' },
      { id: 'owl', x: 512, y: 150, r: 32, kind: 'added', label: 'an owl settled in the oak' },
      { id: 'apple-colour', x: 470, y: 214, r: 36, kind: 'recoloured', label: 'the apples ripened to gold' },
      { id: 'curtain', x: 196, y: 238, r: 30, kind: 'recoloured', label: 'the cottage curtain changed colour' },
      { id: 'swing-cushion', x: 96, y: 330, r: 34, kind: 'recoloured', label: 'the swing cushion changed colour' },
      { id: 'watering-can', x: 348, y: 392, r: 32, kind: 'moved', label: 'the watering can moved' },
      { id: 'extra-duck', x: 478, y: 404, r: 34, kind: 'added', label: 'an extra duckling joined the pond' },
      { id: 'mushrooms', x: 548, y: 452, r: 30, kind: 'added', label: 'mushrooms sprouted by the fence' },
      { id: 'tulip-colour', x: 238, y: 448, r: 34, kind: 'recoloured', label: 'the tulips changed colour' },
      { id: 'garden-lantern', x: 372, y: 292, r: 30, kind: 'missing', label: 'a garden lantern went out' },
    ],
  },
];

export const TOTAL_DIFFS = SCENES.reduce((n, s) => n + s.diffs.length, 0);
