// Lentera — The Lighthouse Keeper's Last Night.
// One clear job: the game's state and its rules. What Mira has, what she has
// done, and what happens when she touches a hotspot — with or without an item
// in her hand. Pure logic: no drawing, no input, no sound here.

import { ELIAS_LINES, INTRO_LINE, ENDING_LINE } from './story.js';

export function createState() {
  return {
    scene: 'cliff',
    inventory: ['damp-matches'],
    selected: null,
    flags: {
      keyTaken: false,
      drawerOpen: false,
      oilTaken: false,
      photoSeen: false,
      wickRevealed: false,
      wickTaken: false,
      matchesDry: false,
      lampFilled: false,
      wickFitted: false,
      lampLit: false,
      crankWound: false,
      eliasMet: false,
    },
    dialogue: { ...INTRO_LINE },
    moves: 0,
    screen: 'play', // play | title | ending
    won: false,
  };
}

export function hasItem(state, item) {
  return state.inventory.includes(item);
}

export function giveItem(state, item) {
  if (!hasItem(state, item)) state.inventory.push(item);
}

export function takeItem(state, item) {
  state.inventory = state.inventory.filter((entry) => entry !== item);
  if (state.selected === item) state.selected = null;
}

function say(state, speaker, text) {
  state.dialogue = { speaker, text };
}

function sayElias(state, text) {
  say(state, 'Elias', text.replace(/^Elias: /, ''));
}

/** Move between scenes. The stairs and the tower door are the only doors. */
function goTo(state, scene) {
  state.scene = scene;
  state.selected = null;
}

/**
 * The one verb: Mira touches a hotspot. With an item selected she tries to use
 * it there; with empty hands she looks, talks, takes or travels, as the place
 * and her progress demand. Returns nothing; the state tells the story.
 */
export function activateHotspot(state, hotspotId) {
  state.moves += 1;
  const flags = state.flags;
  const item = state.selected;

  // Using an item on a hotspot.
  if (item === 'brass-key' && hotspotId === 'drawer') {
    if (!flags.drawerOpen) {
      flags.drawerOpen = true;
      state.selected = null;
      say(state, 'Mira', 'The key turns. Inside: a full can of lamp oil, and Elias’s shaking handwriting — “for the dark nights”.');
    } else if (!flags.oilTaken) {
      // Key still in hand, drawer already open: take the oil instead of
      // scolding the player for holding the key that opened it.
      flags.oilTaken = true;
      state.selected = null;
      giveItem(state, 'oil-can');
      say(state, 'Mira', 'The oil can, full to the brim. Elias hid the light’s lifeblood in his own desk.');
    }
    return;
  }
  if (item === 'oil-can' && hotspotId === 'lamp') {
    if (!flags.lampFilled) {
      flags.lampFilled = true;
      takeItem(state, 'oil-can');
      say(state, 'Mira', 'Oil glugs into the lamp’s belly. She is thirsty no more — now she needs a wick.');
    }
    return;
  }
  if (item === 'wick' && hotspotId === 'lamp') {
    if (flags.lampFilled && !flags.wickFitted) {
      flags.wickFitted = true;
      takeItem(state, 'wick');
      say(state, 'Mira', 'The wick seats true. One dry match and she will burn.');
    }
    return;
  }
  if (item === 'damp-matches' && hotspotId === 'stove') {
    if (!flags.matchesDry) {
      flags.matchesDry = true;
      takeItem(state, 'damp-matches');
      giveItem(state, 'dry-matches');
      say(state, 'Mira', 'I lay the matches by the stove until they stop hissing. Dry at last.');
    }
    return;
  }
  if (item === 'dry-matches' && hotspotId === 'lamp') {
    if (flags.lampFilled && flags.wickFitted && !flags.lampLit) {
      flags.lampLit = true;
      state.selected = null;
      say(state, 'Mira', 'The match catches — and the wick takes it. Light climbs the glass like sunrise in a bottle.');
    }
    return;
  }
  if (item !== null) {
    say(state, 'Mira', 'That does not belong there.');
    return;
  }

  // Empty hands: look, take, talk and travel.
  switch (hotspotId) {
    case 'tower-door':
      goTo(state, 'lamp');
      say(state, 'Mira', 'Inside, the lamp room smells of cold oil and old storms. The great lamp waits, dark.');
      return;
    case 'stairs':
      goTo(state, 'study');
      say(state, 'Mira', 'Down the stone stairs, where the keeper’s study glows low and warm.');
      return;
    case 'stairs-up':
      goTo(state, 'lamp');
      say(state, 'Mira', 'Back up to the lamp room, where the great lamp waits.');
      return;
    case 'door':
      goTo(state, 'cliff');
      say(state, 'Mira', 'Out onto the cliff path. The storm has not eased, and neither have I.');
      return;
    case 'hook':
      if (!flags.keyTaken) {
        flags.keyTaken = true;
        giveItem(state, 'brass-key');
        say(state, 'Mira', 'A brass key, still warm from the lamp’s hook. Elias kept it where he could see it.');
      } else {
        say(state, 'Mira', 'The hook hangs empty now.');
      }
      return;
    case 'drawer':
      if (!flags.drawerOpen) {
        say(state, 'Mira', 'Locked tight. The key must be somewhere in this lighthouse.');
      } else if (!flags.oilTaken) {
        flags.oilTaken = true;
        giveItem(state, 'oil-can');
        say(state, 'Mira', 'The oil can, full to the brim. Elias hid the light’s lifeblood in his own desk.');
      } else {
        say(state, 'Mira', 'The drawer stands open, empty but for dust and a pencil stub.');
      }
      return;
    case 'photo':
      if (!flags.photoSeen) {
        flags.photoSeen = true;
        say(state, 'Mira', 'Ana, laughing on the cliff. I will show Elias — perhaps her face will wake what the storm put to sleep.');
      } else {
        say(state, 'Mira', 'Ana’s laugh, frozen in silver. Elias loved her more than the sea.');
      }
      return;
    case 'coat':
      if (flags.wickRevealed && !flags.wickTaken) {
        flags.wickTaken = true;
        giveItem(state, 'wick');
        say(state, 'Mira', 'There — in the coat pocket, just as Elias remembered. A spare wick, kept safe ten winters.');
      } else if (flags.wickTaken) {
        say(state, 'Mira', 'The coat is empty now, but it kept its secret well.');
      } else {
        say(state, 'Mira', 'His oilskin coat, heavy with weather. Something rustles in a pocket — but whose business is it to search?');
      }
      return;
    case 'crank':
      if (flags.lampLit && !flags.crankWound) {
        flags.crankWound = true;
        state.won = true;
        state.screen = 'ending';
        say(state, 'Mira', ENDING_LINE.text);
      } else if (flags.crankWound) {
        say(state, 'Mira', 'The lens turns on its own now, sweeping the reef clean of dark.');
      } else if (flags.lampLit) {
        say(state, 'Mira', 'The lamp burns — now wind the crank so the lens can turn.');
      } else {
        say(state, 'Mira', 'The crank turns the lens. No point winding a dark lamp.');
      }
      return;
    case 'elias': {
      if (flags.photoSeen && !flags.wickRevealed) {
        flags.eliasMet = true;
        flags.wickRevealed = true;
        sayElias(state, ELIAS_LINES.afterPhoto);
      } else if (!flags.eliasMet) {
        flags.eliasMet = true;
        sayElias(state, ELIAS_LINES.first);
      } else if (flags.lampLit) {
        sayElias(state, ELIAS_LINES.done);
      } else if (flags.oilTaken) {
        sayElias(state, ELIAS_LINES.afterOil);
      } else if (flags.keyTaken) {
        sayElias(state, ELIAS_LINES.afterKey);
      } else {
        sayElias(state, ELIAS_LINES.first);
      }
      return;
    }
    case 'lamp':
      if (flags.lampLit) {
        say(state, 'Mira', 'She burns steady and gold. Now the crank, and the reef will have its light.');
      } else if (flags.wickFitted) {
        say(state, 'Mira', 'Oil in, wick fitted. She only waits for a dry match.');
      } else if (flags.lampFilled) {
        say(state, 'Mira', 'The lamp is full of oil but has no wick. Elias would know where a spare is kept.');
      } else {
        say(state, 'Mira', 'The great lamp, cold and dry. Its glass is clean — Elias kept it clean even as he forgot everything else.');
      }
      return;
    case 'stove':
      if (flags.matchesDry) {
        say(state, 'Mira', 'The stove hums low. My matches are dry now, thanks to it.');
      } else {
        say(state, 'Mira', 'The stove glows low and steady. It could dry a soaked box of matches.');
      }
      return;
    default:
      return;
  }
}

/** The sky over the sea lightens as Mira finishes each part of the task. */
export function dawnStage(state) {
  const flags = state.flags;
  let stage = 0;
  if (flags.lampFilled) stage = 1;
  if (flags.wickFitted) stage = 2;
  if (flags.lampLit) stage = 3;
  if (flags.crankWound) stage = 4;
  return stage;
}
