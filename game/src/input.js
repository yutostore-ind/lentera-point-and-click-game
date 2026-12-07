// Lentera — The Lighthouse Keeper's Last Night.
// One clear job: turning mouse and keyboard into game actions. Clicking picks a
// hotspot or an inventory item; Tab cycles the hotspots, Enter uses the focused
// one, number keys pick inventory items, M mutes, and Esc clears the selection.

import { DIALOGUE, INVENTORY, SCENE, VIEW } from './config.js';
import { SCENES } from './story.js';

export const ACTION_CONFIRM = 'confirm';

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: ((event.clientX - rect.left) / rect.width) * VIEW.width,
    y: ((event.clientY - rect.top) / rect.height) * VIEW.height,
  };
}

function hotspotAt(scene, point) {
  for (const hotspot of SCENES[scene].hotspots) {
    if (
      point.x >= hotspot.x && point.x <= hotspot.x + hotspot.w &&
      point.y >= hotspot.y && point.y <= hotspot.y + hotspot.h
    ) {
      return hotspot;
    }
  }
  return null;
}

function inventoryAt(state, point) {
  if (point.y < INVENTORY.y) return null;
  for (let index = 0; index < state.inventory.length; index += 1) {
    const x = 100 + index * (INVENTORY.slot + INVENTORY.gap);
    if (point.x >= x && point.x <= x + INVENTORY.slot) return state.inventory[index];
  }
  return null;
}

export function createInput(canvas, hooks) {
  let hovered = null;
  let focusedIndex = 0;

  function currentHotspots(state) {
    return SCENES[state.scene].hotspots;
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(canvas, event);
    const state = hooks.getState();
    if (point.y < SCENE.height) {
      const found = hotspotAt(state.scene, point);
      hovered = found ? found.id : null;
      canvas.style.cursor = found ? 'pointer' : 'default';
      hooks.onHover(hovered);
    } else {
      hovered = null;
      canvas.style.cursor = 'pointer';
      hooks.onHover(null);
    }
  });

  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    const state = hooks.getState();
    if (point.y >= DIALOGUE.y && point.y < INVENTORY.y) {
      hooks.onDialogueClick();
      return;
    }
    const item = inventoryAt(state, point);
    if (item !== null) {
      hooks.onSelectItem(item);
      return;
    }
    if (point.y < SCENE.height) {
      const found = hotspotAt(state.scene, point);
      if (found) hooks.onHotspot(found.id);
    }
  });

  window.addEventListener('keydown', (event) => {
    const state = hooks.getState();
    if (event.key === 'Tab') {
      event.preventDefault();
      const list = currentHotspots(state);
      focusedIndex = (focusedIndex + 1) % list.length;
      hooks.onHover(list[focusedIndex].id);
      return;
    }
    if (event.key === 'Enter') {
      const list = currentHotspots(state);
      const target = list[focusedIndex % list.length];
      if (target) hooks.onHotspot(target.id);
      return;
    }
    if (event.key === 'Escape') {
      hooks.onSelectItem(null);
      return;
    }
    if (event.key.toLowerCase() === 'm') {
      hooks.onMute();
      return;
    }
    const digit = Number.parseInt(event.key, 10);
    if (Number.isInteger(digit) && digit >= 1 && digit <= state.inventory.length) {
      hooks.onSelectItem(state.inventory[digit - 1]);
    }
  });

  return {
    get hovered() {
      return hovered;
    },
  };
}
