// Lentera — The Lighthouse Keeper's Last Night.
// One clear job: every word and every place in the game. The story, the scenes,
// the hotspots, the items and the dialogue live here; the state machine in
// state.js decides what happens when the player touches them.

export const TITLE = 'Lentera';
export const SUBTITLE = "The Lighthouse Keeper's Last Night";

export const INTRO_LINE = {
  speaker: 'Mira',
  text: 'The lamp is dark, the sea is rising, and the Merpati crosses the reef at dawn. I have one night to bring the light back.',
};

export const ENDING_LINE = {
  speaker: 'Mira',
  text: 'The beam turns, the Merpati slides past the reef, and for the first time tonight the old keeper smiles. The light is back.',
};

// What Mira carries. An item is drawn in the inventory strip from its `draw` key.
export const ITEMS = {
  'damp-matches': { name: 'Damp matches', blurb: 'A box of matches, soaked through on the row over.' },
  'brass-key': { name: 'Brass key', blurb: 'Warm from the lamp room hook. It fits a small lock.' },
  'oil-can': { name: 'Oil can', blurb: 'Heavy, sloshing. Lamp oil, and enough of it.' },
  wick: { name: 'Spare wick', blurb: 'A fresh wick, kept where only Elias would think to look.' },
  'dry-matches': { name: 'Dry matches', blurb: 'Dried by the stove. One strike should catch.' },
};

// The three places. A hotspot is a rectangle the player can click; `label` is what
// the cursor says, `look` is what Mira says when she examines it with empty hands.
export const SCENES = {
  cliff: {
    name: 'The Cliff Path',
    hotspots: [
      {
        id: 'rowboat', x: 60, y: 430, w: 220, h: 90,
        label: 'Rowboat',
        look: 'My rowboat, beached and shuddering in the surf. No going back until the light is lit.',
      },
      {
        id: 'tower-door', x: 900, y: 300, w: 150, h: 220,
        label: 'Lighthouse door',
        look: 'The tower door hangs open. Warm air and lamp oil smell drift out.',
      },
      {
        id: 'sea', x: 380, y: 430, w: 420, h: 90,
        label: 'The reef',
        look: 'White water over the reef. The Merpati will thread that gap at dawn — if she can see it.',
      },
      {
        id: 'gull', x: 150, y: 120, w: 120, h: 70,
        label: 'Storm gull',
        look: 'A gull rides the wind like it owns the storm. I wish I had its nerve.',
      },
    ],
  },
  lamp: {
    name: 'The Lamp Room',
    hotspots: [
      {
        id: 'lamp', x: 500, y: 120, w: 280, h: 260,
        label: 'The lamp',
        look: 'The great lamp, cold and dry. Its glass is clean — Elias kept it clean even as he forgot everything else.',
      },
      {
        id: 'hook', x: 880, y: 150, w: 120, h: 130,
        label: 'Brass hook',
        look: 'A hook by the lamp, worn shiny. Something small used to hang here.',
      },
      {
        id: 'crank', x: 180, y: 380, w: 140, h: 140,
        label: 'Lens crank',
        look: 'The crank that turns the lens. It will only matter once the lamp burns.',
      },
      {
        id: 'window', x: 1050, y: 120, w: 180, h: 200,
        label: 'Storm window',
        look: 'Rain hammers the glass. Out there the reef waits in the dark.',
      },
      {
        id: 'stairs', x: 40, y: 440, w: 110, h: 100,
        label: 'Stairs down',
        look: 'Stone stairs wind down to the keeper’s study.',
      },
      {
        id: 'door', x: 1080, y: 430, w: 150, h: 110,
        label: 'Door outside',
        look: 'The tower door, open to the storm and the cliff path.',
      },
    ],
  },
  study: {
    name: 'The Keeper’s Study',
    hotspots: [
      {
        id: 'stairs-up', x: 20, y: 60, w: 140, h: 120,
        label: 'Stairs up',
        look: 'Stone stairs climb back to the lamp room.',
      },
      {
        id: 'elias', x: 820, y: 220, w: 220, h: 300,
        label: 'Elias Vane',
        look: 'The old keeper, asleep in his chair with his boots on. He has kept this light for forty years.',
      },
      {
        id: 'photo', x: 430, y: 300, w: 130, h: 110,
        label: 'Photograph',
        look: 'A photograph of a young woman laughing on this very cliff. Ana, Elias’s wife, gone ten winters now.',
      },
      {
        id: 'drawer', x: 300, y: 400, w: 170, h: 90,
        label: 'Locked drawer',
        look: 'The desk drawer is locked. Something heavy shifts inside when I shake it.',
      },
      {
        id: 'stove', x: 80, y: 380, w: 160, h: 140,
        label: 'Little stove',
        look: 'The stove glows low and steady. It could dry a soaked box of matches.',
      },
      {
        id: 'coat', x: 1080, y: 240, w: 140, h: 240,
        label: 'Keeper’s coat',
        look: 'Elias’s oilskin coat, heavy with weather. Its pockets sag.',
      },
    ],
  },
};

// Elias remembers things in the order Mira earns them. Each entry is a line he
// says the first time Mira talks to him in that situation.
export const ELIAS_LINES = {
  first: 'Elias: "The lamp’s out, girl? Then the sea owns the night. You’ll have to be the keeper now."',
  afterKey: 'Elias: "That key opens my desk. The oil’s in there — I locked it up when my hands started shaking."',
  afterPhoto: 'Elias: "Ana… she laughed at this cliff, even in a storm. She used to keep a spare wick in my coat — said I’d forget my own head next."',
  afterOil: 'Elias: "Oil’s no good without a wick, and a wick’s no good without a dry match. The stove, girl. Dry them by the stove."',
  ready: 'Elias: "Fill her, fit the wick, strike the match. Then wind the crank and let her turn. Go on — the Merpati is coming."',
  done: 'Elias: "There she burns. Forty years, and I still love that sound. You’re a keeper now, Mira."',
};
