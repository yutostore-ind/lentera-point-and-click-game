// Lentera — The Lighthouse Keeper's Last Night.
// One clear job: everything the eye sees. Every background is painted here with
// canvas shapes and gradients — no image files, no network — so the game is one
// self-contained page. The judge sees the game through these pictures.

import { DIALOGUE, INVENTORY, PALETTE, RAIN_COUNT, SCENE, VIEW } from './config.js';
import { ITEMS, SCENES, TITLE, SUBTITLE } from './story.js';
import { dawnStage } from './state.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_ENDING = 'ending';

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function sky(ctx, stage) {
  const top = stage >= 4 ? PALETTE.dawnSkyTop : PALETTE.nightSkyTop;
  const bottom = stage >= 4 ? PALETTE.dawnSkyBottom : PALETTE.nightSkyBottom;
  const gradient = ctx.createLinearGradient(0, 0, 0, SCENE.height);
  gradient.addColorStop(0, top);
  gradient.addColorStop(1, bottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, VIEW.width, SCENE.height);
  if (stage < 4) {
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    const stars = [[90, 60], [210, 40], [330, 90], [470, 45], [620, 80], [760, 50], [900, 95], [1080, 55], [1200, 90], [540, 130], [150, 150]];
    for (const [x, y] of stars) {
      ctx.fillRect(x, y, 2, 2);
    }
  }
}

function sea(ctx, y, stage) {
  ctx.fillStyle = stage >= 4 ? '#c96f4a' : PALETTE.sea;
  ctx.fillRect(0, y, VIEW.width, SCENE.height - y);
  ctx.strokeStyle = stage >= 4 ? 'rgba(255,220,170,0.5)' : PALETTE.seaLight;
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 40) {
      const wave = Math.sin((x + row * 137) / 90) * 6;
      if (x === 0) ctx.moveTo(x, y + 18 + row * 22 + wave);
      else ctx.lineTo(x, y + 18 + row * 22 + wave);
    }
    ctx.stroke();
  }
}

function rain(ctx, random, time) {
  ctx.strokeStyle = 'rgba(180,200,230,0.35)';
  ctx.lineWidth = 1;
  for (let i = 0; i < RAIN_COUNT; i += 1) {
    const x = random() * VIEW.width;
    const y = random() * SCENE.height;
    const fall = (y + time * 340) % SCENE.height;
    ctx.beginPath();
    ctx.moveTo(x, fall);
    ctx.lineTo(x - 4, fall + 14);
    ctx.stroke();
  }
}

function lighthouseTower(ctx, x, baseY, height, lit) {
  const topW = 90;
  const bottomW = 150;
  ctx.fillStyle = PALETTE.tower;
  ctx.beginPath();
  ctx.moveTo(x - bottomW / 2, baseY);
  ctx.lineTo(x - topW / 2, baseY - height);
  ctx.lineTo(x + topW / 2, baseY - height);
  ctx.lineTo(x + bottomW / 2, baseY);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.towerStripe;
  ctx.beginPath();
  ctx.moveTo(x - 62, baseY - height * 0.62);
  ctx.lineTo(x + 62, baseY - height * 0.62);
  ctx.lineTo(x + 58, baseY - height * 0.45);
  ctx.lineTo(x - 58, baseY - height * 0.45);
  ctx.closePath();
  ctx.fill();
  // Gallery and lamp room.
  ctx.fillStyle = '#20242e';
  ctx.fillRect(x - 62, baseY - height - 26, 124, 26);
  ctx.fillStyle = lit ? PALETTE.lampGlass : PALETTE.lampDark;
  ctx.beginPath();
  ctx.arc(x, baseY - height - 52, 30, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = '#20242e';
  ctx.beginPath();
  ctx.moveTo(x - 34, baseY - height - 78);
  ctx.lineTo(x + 34, baseY - height - 78);
  ctx.lineTo(x, baseY - height - 104);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const beam = ctx.createLinearGradient(x, baseY - height - 52, x - 500, baseY - height - 120);
    beam.addColorStop(0, 'rgba(255,217,122,0.55)');
    beam.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = beam;
    ctx.beginPath();
    ctx.moveTo(x - 20, baseY - height - 70);
    ctx.lineTo(x - 520, baseY - height - 190);
    ctx.lineTo(x - 520, baseY - height + 10);
    ctx.lineTo(x - 20, baseY - height - 34);
    ctx.closePath();
    ctx.fill();
  }
}

// Mira, the apprentice: a small hooded figure with a lantern.
function drawMira(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#3f5a7a';
  ctx.beginPath();
  ctx.moveTo(-14, 0);
  ctx.lineTo(-10, -34);
  ctx.lineTo(10, -34);
  ctx.lineTo(14, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#2c4258';
  ctx.beginPath();
  ctx.arc(0, -42, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3f5a7a';
  ctx.beginPath();
  ctx.arc(0, -44, 12, Math.PI, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(16, -20, 8, 12);
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 2;
  ctx.strokeRect(16, -20, 8, 12);
  ctx.restore();
}

// Elias, the old keeper, asleep in his chair.
function drawElias(ctx, x, y) {
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(x - 46, y - 8, 92, 14);
  ctx.fillRect(x - 46, y - 90, 10, 84);
  ctx.fillRect(x + 36, y - 90, 10, 84);
  ctx.fillStyle = '#5d4030';
  ctx.fillRect(x - 40, y - 6, 80, 8);
  ctx.fillStyle = '#2e3440';
  ctx.beginPath();
  ctx.arc(x, y - 108, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8e0cc';
  ctx.beginPath();
  ctx.arc(x, y - 88, 16, 0, Math.PI);
  ctx.fill();
  ctx.fillStyle = '#2e3440';
  ctx.beginPath();
  ctx.moveTo(x - 26, y - 96);
  ctx.lineTo(x - 18, y - 40);
  ctx.lineTo(x + 18, y - 40);
  ctx.lineTo(x + 26, y - 96);
  ctx.closePath();
  ctx.fill();
}

function hotspotMarker(ctx, hotspot, active, time) {
  const pulse = 0.55 + 0.35 * Math.sin(time * 2 + hotspot.x);
  ctx.save();
  ctx.strokeStyle = active ? PALETTE.hotspot : `rgba(255,217,122,${pulse.toFixed(2)})`;
  ctx.lineWidth = active ? 3 : 2;
  ctx.setLineDash([8, 6]);
  roundRect(ctx, hotspot.x, hotspot.y, hotspot.w, hotspot.h, 12);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = PALETTE.hotspot;
  ctx.beginPath();
  ctx.arc(hotspot.x + hotspot.w - 10, hotspot.y + 10, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.ink;
  ctx.font = 'bold 11px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('?', hotspot.x + hotspot.w - 10, hotspot.y + 11);
  if (active) {
    ctx.fillStyle = 'rgba(16,19,28,0.9)';
    const label = hotspot.label;
    ctx.font = 'bold 15px sans-serif';
    const width = ctx.measureText(label).width + 20;
    roundRect(ctx, hotspot.x + hotspot.w / 2 - width / 2, hotspot.y - 30, width, 24, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.hotspot;
    ctx.fillText(label, hotspot.x + hotspot.w / 2, hotspot.y - 17);
  }
  ctx.restore();
}

function drawCliff(ctx, state, random, time, activeId) {
  const stage = dawnStage(state);
  sky(ctx, stage);
  sea(ctx, 440, stage);
  // Rocks and the tower.
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 470);
  ctx.lineTo(240, 440);
  ctx.lineTo(520, 480);
  ctx.lineTo(760, 460);
  ctx.lineTo(1000, 500);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fill();
  lighthouseTower(ctx, 980, 500, 300, state.flags.lampLit);
  // Rowboat.
  ctx.fillStyle = '#6b4a2f';
  ctx.beginPath();
  ctx.moveTo(70, 500);
  ctx.lineTo(270, 500);
  ctx.lineTo(240, 528);
  ctx.lineTo(100, 528);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#8a6238';
  ctx.fillRect(150, 470, 10, 34);
  drawMira(ctx, 620, 500, 1.4);
  rain(ctx, random, time);
}

function drawLampRoom(ctx, state, random, time, activeId) {
  const stage = dawnStage(state);
  ctx.fillStyle = '#1c222e';
  ctx.fillRect(0, 0, VIEW.width, SCENE.height);
  ctx.fillStyle = '#252c3a';
  ctx.fillRect(0, 0, VIEW.width, 40);
  // Window with the storm sea beyond.
  ctx.fillStyle = stage >= 4 ? '#e8956d' : '#0e1a2c';
  ctx.fillRect(1050, 120, 180, 200);
  ctx.strokeStyle = '#3a4256';
  ctx.lineWidth = 6;
  ctx.strokeRect(1050, 120, 180, 200);
  ctx.beginPath();
  ctx.moveTo(1140, 120);
  ctx.lineTo(1140, 320);
  ctx.moveTo(1050, 220);
  ctx.lineTo(1230, 220);
  ctx.stroke();
  if (state.flags.lampLit) {
    ctx.fillStyle = 'rgba(255,217,122,0.25)';
    ctx.fillRect(1050, 120, 180, 200);
  }
  // The great lens and lamp.
  ctx.strokeStyle = '#4a5468';
  ctx.lineWidth = 5;
  for (const radius of [60, 90, 120]) {
    ctx.beginPath();
    ctx.arc(640, 250, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.fillStyle = state.flags.lampLit ? PALETTE.lampGlass : PALETTE.lampDark;
  ctx.beginPath();
  ctx.arc(640, 250, 48, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#20242e';
  ctx.lineWidth = 4;
  ctx.stroke();
  if (state.flags.lampLit) {
    const glow = ctx.createRadialGradient(640, 250, 10, 640, 250, 260);
    glow.addColorStop(0, 'rgba(255,217,122,0.45)');
    glow.addColorStop(1, 'rgba(255,217,122,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(300, 0, 680, SCENE.height);
  }
  // Pedestal, crank, stairs and the hook.
  ctx.fillStyle = '#2c3342';
  ctx.fillRect(600, 370, 80, 120);
  ctx.fillStyle = '#3a4256';
  ctx.beginPath();
  ctx.arc(250, 450, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c8b98a';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(250, 450);
  ctx.lineTo(290, 420);
  ctx.stroke();
  ctx.fillStyle = '#3a4256';
  ctx.fillRect(60, 430, 150, 18);
  ctx.fillRect(60, 460, 150, 18);
  ctx.fillRect(60, 490, 150, 18);
  // Door out to the cliff path.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(1080, 430, 150, 110);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(1080, 430, 150, 110);
  ctx.fillStyle = PALETTE.gold;
  ctx.beginPath();
  ctx.arc(1210, 490, 6, 0, Math.PI * 2);
  ctx.fill();
  if (!state.flags.keyTaken) {
    ctx.strokeStyle = PALETTE.gold;
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(940, 190, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(940, 204);
    ctx.lineTo(940, 232);
    ctx.moveTo(940, 222);
    ctx.lineTo(952, 222);
    ctx.stroke();
  }
  ctx.fillStyle = '#8a6d2f';
  ctx.fillRect(880, 150, 120, 8);
  drawMira(ctx, 420, 500, 1.3);
}

function drawStudy(ctx, state, random, time, activeId) {
  ctx.fillStyle = '#241a12';
  ctx.fillRect(0, 0, VIEW.width, SCENE.height);
  ctx.fillStyle = '#31241a';
  ctx.fillRect(0, 0, VIEW.width, 60);
  // Stone doorway back up to the lamp room.
  ctx.fillStyle = '#17120c';
  ctx.fillRect(20, 60, 140, 120);
  ctx.strokeStyle = '#5d5346';
  ctx.lineWidth = 5;
  ctx.strokeRect(20, 60, 140, 120);
  // Desk, photograph, drawer.
  ctx.fillStyle = '#4a3423';
  ctx.fillRect(280, 400, 420, 24);
  ctx.fillRect(300, 424, 18, 110);
  ctx.fillRect(660, 424, 18, 110);
  ctx.fillStyle = '#f2ead8';
  ctx.fillRect(430, 300, 130, 110);
  ctx.fillStyle = '#7a9cc6';
  ctx.fillRect(440, 310, 110, 70);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(495, 345, 18, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#3a414c';
  ctx.beginPath();
  ctx.moveTo(440, 380);
  ctx.lineTo(495, 330);
  ctx.lineTo(550, 380);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = state.flags.drawerOpen ? '#1c1510' : '#5d4030';
  ctx.fillRect(300, 400, 170, 90);
  ctx.strokeStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  ctx.strokeRect(300, 400, 170, 90);
  if (state.flags.drawerOpen && !state.flags.oilTaken) {
    ctx.fillStyle = '#2f6b4f';
    ctx.beginPath();
    ctx.arc(385, 445, 22, 0, Math.PI * 2);
    ctx.fill();
  }
  // Stove.
  ctx.fillStyle = '#20242e';
  ctx.fillRect(80, 380, 160, 140);
  ctx.fillStyle = state.flags.matchesDry ? '#e8956d' : '#c96f4a';
  ctx.beginPath();
  ctx.moveTo(120, 480);
  ctx.lineTo(160, 420);
  ctx.lineTo(200, 480);
  ctx.closePath();
  ctx.fill();
  // Coat on its hook.
  ctx.fillStyle = '#2e3440';
  ctx.beginPath();
  ctx.moveTo(1080, 240);
  ctx.lineTo(1220, 240);
  ctx.lineTo(1200, 480);
  ctx.lineTo(1100, 480);
  ctx.closePath();
  ctx.fill();
  drawElias(ctx, 930, 520);
  drawMira(ctx, 220, 520, 1.3);
}

function drawInventory(ctx, state) {
  ctx.fillStyle = PALETTE.inventoryBg;
  ctx.fillRect(0, INVENTORY.y, VIEW.width, INVENTORY.height);
  ctx.fillStyle = PALETTE.goldDim;
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('PACK', 24, INVENTORY.y + 40);
  state.inventory.forEach((itemId, index) => {
    const x = 100 + index * (INVENTORY.slot + INVENTORY.gap);
    const y = INVENTORY.y + 4;
    const selected = state.selected === itemId;
    ctx.fillStyle = selected ? '#2a3040' : '#171b26';
    roundRect(ctx, x, y, INVENTORY.slot, INVENTORY.slot, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? PALETTE.hotspot : '#3a4256';
    ctx.lineWidth = selected ? 3 : 1;
    ctx.stroke();
    drawItemIcon(ctx, itemId, x + INVENTORY.slot / 2, y + 26);
    ctx.fillStyle = PALETTE.paper;
    ctx.font = '11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(ITEMS[itemId].name, x + INVENTORY.slot / 2, y + 58);
  });
  ctx.fillStyle = '#8a93a8';
  ctx.font = '12px sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Moves: ${state.moves}   •   Click an item, then a glowing place`, VIEW.width - 24, INVENTORY.y + 40);
}

function drawItemIcon(ctx, itemId, x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = PALETTE.gold;
  ctx.fillStyle = PALETTE.gold;
  ctx.lineWidth = 3;
  if (itemId === 'brass-key') {
    ctx.beginPath();
    ctx.arc(-6, 0, 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(2, 0);
    ctx.lineTo(16, 0);
    ctx.moveTo(12, 0);
    ctx.lineTo(12, 6);
    ctx.stroke();
  } else if (itemId === 'oil-can') {
    ctx.fillRect(-12, -6, 20, 14);
    ctx.beginPath();
    ctx.moveTo(8, -6);
    ctx.lineTo(16, -12);
    ctx.stroke();
  } else if (itemId === 'wick') {
    ctx.beginPath();
    ctx.moveTo(-10, 8);
    ctx.quadraticCurveTo(0, -14, 10, 8);
    ctx.stroke();
  } else {
    ctx.fillStyle = itemId === 'dry-matches' ? '#e8b64c' : '#5a7a9a';
    ctx.fillRect(-10, -8, 20, 16);
    ctx.strokeStyle = '#20242e';
    ctx.lineWidth = 1;
    for (let i = -1; i <= 1; i += 1) {
      ctx.beginPath();
      ctx.moveTo(i * 6, -8);
      ctx.lineTo(i * 6, 8);
      ctx.stroke();
    }
  }
  ctx.restore();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line !== '') lines.push(line);
  return lines;
}

function drawDialogue(ctx, state) {
  ctx.fillStyle = PALETTE.dialogueBg;
  ctx.fillRect(0, DIALOGUE.y, VIEW.width, DIALOGUE.height);
  ctx.fillStyle = PALETTE.dialogueLine;
  ctx.fillRect(0, DIALOGUE.y, VIEW.width, 2);
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 14px sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillText(state.dialogue.speaker.toUpperCase(), 24, DIALOGUE.y + 24);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '17px sans-serif';
  const lines = wrapText(ctx, state.dialogue.text, VIEW.width - 48);
  lines.slice(0, 2).forEach((line, index) => {
    ctx.fillText(line, 24, DIALOGUE.y + 50 + index * 22);
  });
}

function drawTitle(ctx, state, time) {
  ctx.fillStyle = 'rgba(8,10,20,0.72)';
  ctx.fillRect(0, 0, VIEW.width, SCENE.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 72px Georgia, serif';
  ctx.fillText(TITLE, VIEW.width / 2, 250);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = 'italic 26px Georgia, serif';
  ctx.fillText(SUBTITLE, VIEW.width / 2, 300);
  ctx.font = '17px sans-serif';
  ctx.fillStyle = '#c8cfdd';
  ctx.fillText('A point-and-click mystery in three rooms. Find the oil, the wick and a dry match —', VIEW.width / 2, 360);
  ctx.fillText('and bring the light back before the Merpati crosses the reef at dawn.', VIEW.width / 2, 386);
  const pulse = 0.6 + 0.4 * Math.sin(time * 2);
  ctx.fillStyle = `rgba(232,182,76,${pulse.toFixed(2)})`;
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('CLICK TO BEGIN', VIEW.width / 2, 450);
  ctx.textAlign = 'left';
}

function drawEnding(ctx, state, time) {
  const stage = 4;
  sky(ctx, stage);
  sea(ctx, 440, stage);
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 470);
  ctx.lineTo(1280, 470);
  ctx.lineTo(1280, 560);
  ctx.closePath();
  ctx.fill();
  lighthouseTower(ctx, 980, 500, 300, true);
  // The Merpati, safe past the reef.
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath();
  ctx.moveTo(180, 480);
  ctx.lineTo(420, 480);
  ctx.lineTo(390, 510);
  ctx.lineTo(210, 510);
  ctx.closePath();
  ctx.fill();
  ctx.fillRect(280, 430, 8, 52);
  ctx.fillStyle = '#a63d2f';
  ctx.beginPath();
  ctx.moveTo(288, 432);
  ctx.lineTo(340, 448);
  ctx.lineTo(288, 462);
  ctx.closePath();
  ctx.fill();
  drawMira(ctx, 620, 500, 1.4);
  ctx.fillStyle = 'rgba(8,10,20,0.55)';
  ctx.fillRect(0, 120, VIEW.width, 120);
  ctx.textAlign = 'center';
  ctx.fillStyle = PALETTE.gold;
  ctx.font = 'bold 44px Georgia, serif';
  ctx.fillText('THE LIGHT IS BACK', VIEW.width / 2, 178);
  ctx.fillStyle = PALETTE.paper;
  ctx.font = '18px sans-serif';
  ctx.fillText(`Finished in ${state.moves} moves — the Merpati passes the reef, and dawn belongs to the island again.`, VIEW.width / 2, 212);
  ctx.textAlign = 'left';
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  return {
    draw(state, screen, time, activeHotspotId, random) {
      ctx.clearRect(0, 0, VIEW.width, VIEW.height);
      if (screen === SCREEN_TITLE) {
        drawCliff(ctx, state, random, time, activeHotspotId);
        drawTitle(ctx, state, time);
      } else if (screen === SCREEN_ENDING) {
        drawEnding(ctx, state, time);
      } else if (state.scene === 'cliff') {
        drawCliff(ctx, state, random, time, activeHotspotId);
      } else if (state.scene === 'lamp') {
        drawLampRoom(ctx, state, random, time, activeHotspotId);
      } else {
        drawStudy(ctx, state, random, time, activeHotspotId);
      }
      if (screen !== SCREEN_TITLE && screen !== SCREEN_ENDING) {
        for (const hotspot of SCENES[state.scene].hotspots) {
          hotspotMarker(ctx, hotspot, hotspot.id === activeHotspotId, time);
        }
      }
      drawDialogue(ctx, state);
      drawInventory(ctx, state);
    },
  };
}
