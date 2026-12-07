// Lentera — The Lighthouse Keeper's Last Night.
// One clear job: the four screenshot scenes behind ?shot=start|play|study|end.
// Each one plays the real rules forward from a fresh state with a fixed script
// of touches — selecting an item first where the puzzle needs one — so the
// frame is what a short game really looks like and the same seed always gives
// the same frame. No screenshot is staged by hand.

import { activateHotspot } from './state.js';
import { SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

// A scripted walk through the game: [scene, hotspot id, item to hold or null].
const TO_LAMP = [['cliff', 'tower-door', null]];
const TAKE_KEY = [...TO_LAMP, ['lamp', 'hook', null]];
const GET_OIL = [
  ...TAKE_KEY,
  ['lamp', 'stairs', null],
  ['study', 'drawer', 'brass-key'],
  ['study', 'drawer', null],
  ['study', 'stairs-up', null],
];
const MEET_ELIAS = [
  ...GET_OIL,
  ['lamp', 'stairs', null],
  ['study', 'photo', null],
  ['study', 'elias', null],
  ['study', 'coat', null],
];
const FULL_SOLUTION = [
  ...MEET_ELIAS,
  ['study', 'stove', 'damp-matches'],
  ['study', 'stairs-up', null],
  ['lamp', 'lamp', 'oil-can'],
  ['lamp', 'lamp', 'wick'],
  ['lamp', 'lamp', 'dry-matches'],
  ['lamp', 'crank', null],
];

function playScript(state, script) {
  for (const [scene, hotspotId, item] of script) {
    state.scene = scene;
    state.selected = item;
    activateHotspot(state, hotspotId);
  }
  state.selected = null;
}

/**
 * Set `state` to the named scene and return the screen to draw over it and the
 * hotspot the cursor rests on, so its label shows in the picture.
 */
export function stageShot(name, state) {
  if (name === 'play') {
    playScript(state, GET_OIL);
    state.scene = 'lamp';
    return { screen: SCREEN_PLAY, activeHotspot: 'lamp' };
  }
  if (name === 'study') {
    playScript(state, MEET_ELIAS);
    state.scene = 'study';
    return { screen: SCREEN_PLAY, activeHotspot: 'elias' };
  }
  if (name === 'end') {
    playScript(state, FULL_SOLUTION);
    state.scene = 'lamp';
    return { screen: SCREEN_ENDING, activeHotspot: null };
  }
  state.scene = 'cliff';
  return { screen: SCREEN_TITLE, activeHotspot: null };
}
