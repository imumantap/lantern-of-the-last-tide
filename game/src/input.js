// Lantern of the Last Tide — mouse and keyboard.
// One job: turn pointer and key presses into walks, talks and uses.
// Clicking a hotspot walks Mira there first, then the action runs on arrival.

import { DIALOGUE_Y, INVENTORY_Y, VIEW } from './config.js';
import { actOnHotspot, currentSceneDef } from './world.js';
import { clearDialogue, createState, say } from './state.js';
import { LINES } from './dialogue.js';

const WALK_SPEED = 260;

function canvasPoint(canvas, event) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - rect.left) * (VIEW.width / rect.width),
    y: (event.clientY - rect.top) * (VIEW.height / rect.height),
  };
}

function hotspotAt(state, x, y) {
  if (y >= DIALOGUE_Y) return null;
  const def = currentSceneDef(state);
  for (let i = def.hotspots.length - 1; i >= 0; i -= 1) {
    const hs = def.hotspots[i];
    if (x >= hs.x && x <= hs.x + hs.w && y >= hs.y && y <= hs.y + hs.h) return hs;
  }
  return null;
}

function slotAt(x, y) {
  if (y < INVENTORY_Y + 8 || y > INVENTORY_Y + 68) return -1;
  const index = Math.floor((x - 430) / 92);
  return index >= 0 && index < 6 ? index : -1;
}

export function attachInput(canvas, game, sfx) {
  const state = game.state;

  function refreshHover(point) {
    game.mouse = point;
    game.hoverSlot = -1;
    const slot = slotAt(point.x, point.y);
    if (slot >= 0) {
      game.hoverSlot = slot;
      game.hoverId = null;
      canvas.style.cursor = state.inventory[slot] ? 'pointer' : 'default';
      return;
    }
    const hs = hotspotAt(state, point.x, point.y);
    game.hoverId = hs ? hs.id : null;
    canvas.style.cursor = hs ? 'pointer' : 'default';
  }

  canvas.addEventListener('mousemove', (event) => {
    refreshHover(canvasPoint(canvas, event));
  });

  canvas.addEventListener('click', (event) => {
    const point = canvasPoint(canvas, event);
    sfx.unlock();
    sfx.click();
    // The ending: one click shows the closing line, the next starts over.
    if (state.flags.lampLit) {
      if (state.dialogue === LINES.ending.text) {
        const fresh = createState();
        Object.assign(state, fresh);
        say(state, LINES.intro.name, LINES.intro.text);
      } else {
        say(state, LINES.ending.name, LINES.ending.text);
      }
      return;
    }
    // A line on screen is dismissed by any click, before anything else happens.
    if (state.dialogue) {
      clearDialogue(state);
      return;
    }
    const slot = slotAt(point.x, point.y);
    if (slot >= 0) {
      const item = state.inventory[slot];
      if (item) {
        state.selectedItem = state.selectedItem === item.id ? null : item.id;
        sfx.click();
      }
      return;
    }
    const hs = hotspotAt(state, point.x, point.y);
    if (hs) {
      state.miraTargetX = hs.groundX;
      state.pendingAction = { hotspot: hs, itemId: state.selectedItem };
      return;
    }
    if (point.y < DIALOGUE_Y) {
      state.miraTargetX = Math.max(60, Math.min(VIEW.width - 60, point.x));
      state.pendingAction = null;
    }
  });

  window.addEventListener('keydown', (event) => {
    sfx.unlock();
    if (event.key === 'Escape') {
      if (state.selectedItem) state.selectedItem = null;
      else if (state.dialogue) clearDialogue(state);
      return;
    }
    if (event.key >= '1' && event.key <= '6') {
      const item = state.inventory[Number(event.key) - 1];
      if (item) state.selectedItem = state.selectedItem === item.id ? null : item.id;
      return;
    }
    if (state.dialogue) {
      clearDialogue(state);
      return;
    }
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      const dir = event.key === 'ArrowLeft' ? -1 : 1;
      state.miraTargetX = Math.max(60, Math.min(VIEW.width - 60, state.miraX + dir * 160));
      state.pendingAction = null;
      event.preventDefault();
      return;
    }
    if (event.key === 'Enter' || event.key.toLowerCase() === 'e') {
      const def = currentSceneDef(state);
      let best = null;
      let bestDist = Infinity;
      for (const hs of def.hotspots) {
        const dist = Math.abs(hs.groundX - state.miraX);
        if (dist < bestDist) {
          bestDist = dist;
          best = hs;
        }
      }
      if (best) {
        state.miraTargetX = best.groundX;
        state.pendingAction = { hotspot: best, itemId: state.selectedItem };
      }
    }
  });
}

/** Move Mira toward her target; run the queued action once she arrives. */
export function updateWalk(state, dt, sfx) {
  if (state.miraTargetX === null) {
    state.miraWalking = false;
    return;
  }
  const dx = state.miraTargetX - state.miraX;
  if (Math.abs(dx) < 4) {
    state.miraX = state.miraTargetX;
    state.miraTargetX = null;
    state.miraWalking = false;
    if (state.pendingAction) {
      const action = state.pendingAction;
      state.pendingAction = null;
      actOnHotspot(state, action.hotspot, action.itemId);
      sfx.afterAction(state);
    }
    return;
  }
  state.miraFacing = dx > 0 ? 1 : -1;
  state.miraWalking = true;
  state.walkBob += dt * 10;
  state.miraX += Math.sign(dx) * Math.min(Math.abs(dx), WALK_SPEED * dt);
}
