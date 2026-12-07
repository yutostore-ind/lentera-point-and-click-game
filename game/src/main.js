// Lentera — The Lighthouse Keeper's Last Night.
// Boot and the one loop: input is read as it arrives, the rain and shimmer
// advance with the clock, and the renderer paints what is there. The game
// moves between three screens: title, play and ending.
//
// ?seed=N fixes the rain and the gull. ?shot=start|play|study|end (with
// &seed=N) stages that scene instead of running the loop, paints it twice
// and sets window.__shotReady for a screenshot.
import { VIEW } from './config.js';
import { createRandom } from './random.js';
import { activateHotspot, createState } from './state.js';
import { createRenderer, SCREEN_ENDING, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { createInput } from './input.js';
import { createAudio } from './audio.js';
import { stageShot } from './shots.js';

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
const seedParam = Number.parseInt(params.get('seed') ?? '', 10);
const seed = Number.isInteger(seedParam) ? seedParam : Math.floor(Math.random() * 4294967296);

const canvas = document.getElementById('game');
canvas.width = VIEW.width;
canvas.height = VIEW.height;
const status = document.getElementById('status');
const state = createState();
const renderer = createRenderer(canvas);
const audio = createAudio();
const random = createRandom(seed);

let screen = SCREEN_TITLE;
let activeHotspot = null;
let time = 0;

function announce() {
  status.textContent = `${state.dialogue.speaker}: ${state.dialogue.text}`;
}

function selectItem(item) {
  state.selected = state.selected === item ? null : item;
  audio.click();
}

function touchHotspot(hotspotId) {
  if (screen === SCREEN_TITLE) {
    screen = SCREEN_PLAY;
    audio.unlock();
    audio.startWind();
    announce();
    return;
  }
  if (screen === SCREEN_ENDING) return;
  const before = state.flags.lampLit;
  audio.unlock();
  audio.click();
  activateHotspot(state, hotspotId);
  if (state.flags.lampLit && !before) audio.chime();
  if (state.won) {
    screen = SCREEN_ENDING;
    audio.chime();
  }
  announce();
}

const input = createInput(canvas, {
  getState: () => state,
  onHover: (id) => {
    activeHotspot = id;
  },
  onHotspot: touchHotspot,
  onSelectItem: selectItem,
  onDialogueClick: () => {},
  onMute: () => {
    audio.toggleMute();
  },
});

function runShot(name) {
  const staged = stageShot(name, state);
  screen = staged.screen;
  activeHotspot = staged.activeHotspot;
  announce();
  let painted = 0;
  function paint() {
    renderer.draw(state, screen, 1.5, activeHotspot, createRandom(seed));
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  let last = performance.now();
  function frame(now) {
    const delta = Math.min(0.1, (now - last) / 1000);
    last = now;
    time += delta;
    renderer.draw(state, screen, time, activeHotspot, random);
    requestAnimationFrame(frame);
  }
  announce();
  requestAnimationFrame(frame);
}

// Debug/test handle: read-only view of the live game for automated checks.
window.__game = {
  get screen() {
    return screen;
  },
  get scene() {
    return state.scene;
  },
  get inventory() {
    return [...state.inventory];
  },
  get dialogue() {
    return state.dialogue;
  },
  get moves() {
    return state.moves;
  },
  get won() {
    return state.won;
  },
  state,
};

if (shot !== null) runShot(shot);
else runGame();
