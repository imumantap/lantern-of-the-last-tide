// Lantern of the Last Tide — the world: scenes, hotspots and the puzzle chain.
// One job: decide what happens when Mira looks, takes, talks or uses something.
// The chain: hook → crank, key → cottage, oil + matches → lamp room, oil → crank → match.

import { ITEMS, SCENES } from './config.js';
import { addItem, hasItem, removeItem, say } from './state.js';
import { LINES, pakTuaGreeting } from './dialogue.js';

function look(line) {
  return (state) => say(state, line.name, line.text);
}

function requestScene(state, sceneId) {
  state.fadeTarget = 1;
  state.nextScene = sceneId;
}

function enterCottage(state) {
  requestScene(state, SCENES.COTTAGE);
}

function enterLampRoom(state) {
  requestScene(state, SCENES.LAMP);
}

function unlockDoor(state) {
  state.flags.doorUnlocked = true;
  removeItem(state, ITEMS.KEY.id);
  say(state, LINES.miraDoorOpen.name, LINES.miraDoorOpen.text);
  enterCottage(state);
}

function giveHook(state) {
  state.flags.hookGiven = true;
  state.flags.crankGiven = true;
  removeItem(state, ITEMS.HOOK.id);
  addItem(state, ITEMS.CRANK);
  say(state, LINES.pakTuaThanks.name, LINES.pakTuaThanks.text);
}

function takeHook(state) {
  state.flags.hookFound = true;
  addItem(state, ITEMS.HOOK);
  say(state, LINES.miraPoolFirst.name, LINES.miraPoolFirst.text);
}

function takeKey(state) {
  state.flags.keyFound = true;
  addItem(state, ITEMS.KEY);
  say(state, LINES.miraMatFirst.name, LINES.miraMatFirst.text);
}

function takeOil(state) {
  state.flags.oilTaken = true;
  addItem(state, ITEMS.OIL);
  say(state, LINES.miraOilTake.name, LINES.miraOilTake.text);
}

function takeMatches(state) {
  state.flags.matchesTaken = true;
  addItem(state, ITEMS.MATCHES);
  say(state, LINES.miraMatchesTake.name, LINES.miraMatchesTake.text);
}

function pourOil(state) {
  state.flags.oilPoured = true;
  removeItem(state, ITEMS.OIL.id);
  say(state, LINES.miraLampOil.name, LINES.miraLampOil.text);
}

function fitCrank(state) {
  state.flags.crankFitted = true;
  removeItem(state, ITEMS.CRANK.id);
  say(state, LINES.miraLampCrank.name, LINES.miraLampCrank.text);
}

function lightLamp(state) {
  state.flags.lampLit = true;
  state.endingTime = 0;
  removeItem(state, ITEMS.MATCHES.id);
  say(state, LINES.miraLampMatch.name, LINES.miraLampMatch.text);
}

function lampLook(state) {
  const f = state.flags;
  if (f.lampLit) return say(state, LINES.miraLampLit.name, LINES.miraLampLit.text);
  if (f.oilPoured && f.crankFitted) return say(state, LINES.miraLampCrankDone.name, LINES.miraLampCrankDone.text);
  if (f.oilPoured) return say(state, LINES.miraLampOilDone.name, LINES.miraLampOilDone.text);
  return say(state, LINES.miraLampDark.name, LINES.miraLampDark.text);
}

function lampUse(state, itemId) {
  const f = state.flags;
  if (f.lampLit) return say(state, LINES.miraAlready.name, LINES.miraAlready.text);
  if (itemId === ITEMS.MATCHES.id) {
    if (!f.oilPoured) return say(state, LINES.miraNeedOil.name, LINES.miraNeedOil.text);
    if (!f.crankFitted) return say(state, LINES.miraNeedCrank.name, LINES.miraNeedCrank.text);
    return lightLamp(state);
  }
  return say(state, LINES.miraWrongItem.name, LINES.miraWrongItem.text);
}

function reservoirUse(state, itemId) {
  const f = state.flags;
  if (f.lampLit) return say(state, LINES.miraAlready.name, LINES.miraAlready.text);
  if (itemId === ITEMS.OIL.id) {
    if (f.oilPoured) return say(state, LINES.miraAlready.name, LINES.miraAlready.text);
    return pourOil(state);
  }
  return say(state, LINES.miraWrongItem.name, LINES.miraWrongItem.text);
}

function crankUse(state, itemId) {
  const f = state.flags;
  if (f.lampLit) return say(state, LINES.miraAlready.name, LINES.miraAlready.text);
  if (itemId === ITEMS.CRANK.id) {
    if (f.crankFitted) return say(state, LINES.miraAlready.name, LINES.miraAlready.text);
    if (!f.oilPoured) return say(state, LINES.miraNeedOil.name, LINES.miraNeedOil.text);
    return fitCrank(state);
  }
  return say(state, LINES.miraWrongItem.name, LINES.miraWrongItem.text);
}

function pakTuaUse(state, itemId) {
  if (itemId === ITEMS.HOOK.id) {
    if (state.flags.hookGiven) return say(state, LINES.miraAlready.name, LINES.miraAlready.text);
    return giveHook(state);
  }
  return say(state, LINES.miraWrongItem.name, LINES.miraWrongItem.text);
}

function pakTuaTalk(state) {
  const line = pakTuaGreeting(state);
  state.flags.metPakTua = true;
  say(state, line.name, line.text);
}

function doorUse(state, itemId) {
  if (state.flags.doorUnlocked) {
    enterCottage(state);
    return;
  }
  if (itemId === ITEMS.KEY.id) return unlockDoor(state);
  say(state, LINES.miraWrongItem.name, LINES.miraWrongItem.text);
}

function doorLook(state) {
  if (state.flags.doorUnlocked) {
    enterCottage(state);
    return;
  }
  say(state, LINES.miraDoorLocked.name, LINES.miraDoorLocked.text);
}

function matLook(state) {
  if (state.flags.keyFound) return say(state, LINES.miraMatEmpty.name, LINES.miraMatEmpty.text);
  takeKey(state);
}

function poolLook(state) {
  if (state.flags.hookFound) return say(state, LINES.miraPoolEmpty.name, LINES.miraPoolEmpty.text);
  takeHook(state);
}

function oilLook(state) {
  if (state.flags.oilTaken) return say(state, LINES.miraShelfEmpty.name, LINES.miraShelfEmpty.text);
  takeOil(state);
}

function matchesLook(state) {
  if (state.flags.matchesTaken) return say(state, LINES.miraTableEmpty.name, LINES.miraTableEmpty.text);
  takeMatches(state);
}

function boatsLook(state) {
  if (state.flags.lampLit) return say(state, LINES.pakTuaEnding.name, LINES.pakTuaEnding.text);
  say(state, LINES.miraBoatsLook.name, LINES.miraBoatsLook.text);
}

// Hotspot: { id, label, x, y, w, h, groundX, look?, use?(state, itemId)?, talk? }.
// `look` runs on a plain click; `use` runs when an inventory item is selected.
export const SCENE_DEFS = {
  [SCENES.CLIFF]: {
    name: 'The cliff',
    miraStartX: 640,
    hotspots: [
      { id: 'lighthouse', label: 'Lighthouse', x: 980, y: 60, w: 220, h: 480, groundX: 950, look: look(LINES.miraLighthouseLook) },
      { id: 'door', label: 'Cottage door', x: 150, y: 330, w: 110, h: 210, groundX: 210, look: doorLook, use: doorUse },
      { id: 'mat', label: 'Doormat', x: 130, y: 540, w: 130, h: 26, groundX: 195, look: matLook },
      { id: 'pool', label: 'Tide pool', x: 330, y: 500, w: 130, h: 60, groundX: 395, look: poolLook },
      { id: 'paktua', label: 'Pak Tua', x: 470, y: 380, w: 110, h: 180, groundX: 520, look: pakTuaTalk, talk: true, use: pakTuaUse },
      { id: 'boats', label: 'Fishing boats', x: 560, y: 300, w: 300, h: 90, groundX: 640, look: boatsLook },
    ],
  },
  [SCENES.COTTAGE]: {
    name: 'The cottage',
    miraStartX: 640,
    hotspots: [
      { id: 'oil', label: 'Oil can', x: 300, y: 250, w: 120, h: 110, groundX: 360, look: oilLook },
      { id: 'matches', label: 'Matchbox', x: 880, y: 420, w: 110, h: 60, groundX: 930, look: matchesLook },
      { id: 'portrait', label: 'Father’s portrait', x: 560, y: 170, w: 120, h: 150, groundX: 620, look: look(LINES.miraPortrait) },
      { id: 'window', label: 'Rainy window', x: 1010, y: 180, w: 150, h: 180, groundX: 1080, look: look(LINES.miraCottageWindow) },
      { id: 'stairs', label: 'Winding stairs', x: 90, y: 180, w: 110, h: 380, groundX: 150, look: (state) => { say(state, LINES.miraStairs.name, LINES.miraStairs.text); enterLampRoom(state); } },
      { id: 'doorout', label: 'Door to the cliff', x: 1150, y: 330, w: 110, h: 230, groundX: 1200, look: (state) => requestScene(state, SCENES.CLIFF) },
    ],
  },
  [SCENES.LAMP]: {
    name: 'The lamp room',
    miraStartX: 420,
    hotspots: [
      { id: 'lamp', label: 'The great lamp', x: 520, y: 120, w: 240, h: 300, groundX: 640, look: lampLook, use: lampUse },
      { id: 'reservoir', label: 'Oil reservoir', x: 540, y: 420, w: 200, h: 90, groundX: 640, look: lampLook, use: reservoirUse },
      { id: 'crank', label: 'Crank', x: 800, y: 380, w: 120, h: 140, groundX: 860, look: lampLook, use: crankUse },
      { id: 'window', label: 'Window to the sea', x: 150, y: 150, w: 220, h: 220, groundX: 260, look: boatsLook },
      { id: 'stairsdown', label: 'Stairs down', x: 1060, y: 300, w: 130, h: 260, groundX: 1120, look: (state) => { say(state, LINES.miraStairsDown.name, LINES.miraStairsDown.text); requestScene(state, SCENES.COTTAGE); } },
    ],
  },
};

export function currentSceneDef(state) {
  return SCENE_DEFS[state.scene];
}

/** Resolve a click (or a use) on a hotspot: walk there first is handled by input.js. */
export function actOnHotspot(state, hotspot, itemId) {
  if (itemId && hotspot.use) {
    hotspot.use(state, itemId);
    state.selectedItem = null;
    return;
  }
  if (hotspot.look) hotspot.look(state);
}

/** True when the hotspot still has something to do in this state. */
export function hotspotActive(state, hotspot) {
  if (hotspot.id === 'oil' && state.flags.oilTaken) return false;
  if (hotspot.id === 'matches' && state.flags.matchesTaken) return false;
  if (hotspot.id === 'mat' && state.flags.keyFound) return false;
  if (hotspot.id === 'pool' && state.flags.hookFound) return false;
  return true;
}

export function hasItemInInventory(state, id) {
  return hasItem(state, id);
}
