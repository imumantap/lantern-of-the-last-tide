// Lantern of the Last Tide — the game state: where Mira is, what she carries,
// what the world remembers. One job: hold the truth; never draw or decide.

import { SCENES } from './config.js';

export function createState() {
  return {
    scene: SCENES.CLIFF,
    // Mira's position on the ground line of the current scene.
    miraX: 640,
    miraTargetX: null,
    miraFacing: 1,
    miraWalking: false,
    walkBob: 0,
    // Story flags: the world remembers what Mira did.
    flags: {
      hookFound: false,
      hookGiven: false,
      crankGiven: false,
      keyFound: false,
      doorUnlocked: false,
      oilTaken: false,
      matchesTaken: false,
      oilPoured: false,
      crankFitted: false,
      lampLit: false,
      metPakTua: false,
      poolLooked: false,
    },
    inventory: [],
    selectedItem: null,
    // Dialogue box content; null hides the box.
    dialogue: null,
    dialogueName: '',
    // One queued action to run once Mira finishes walking to its hotspot.
    pendingAction: null,
    // Which story stage the objective line shows (0..6).
    stage: 0,
    // Ending celebration timer, seconds since the lamp was lit.
    endingTime: 0,
    // Frozen clock for staged screenshots; null means live time.
    frozenNow: null,
    // Scene fade: 0 = clear, 1 = fully black.
    fade: 0,
    fadeTarget: 0,
    nextScene: null,
  };
}

export function hasItem(state, id) {
  return state.inventory.some((item) => item.id === id);
}

export function addItem(state, item) {
  if (!hasItem(state, item.id)) state.inventory.push(item);
}

export function removeItem(state, id) {
  state.inventory = state.inventory.filter((item) => item.id !== id);
  if (state.selectedItem === id) state.selectedItem = null;
}

export function say(state, name, text) {
  state.dialogue = text;
  state.dialogueName = name;
}

export function clearDialogue(state) {
  state.dialogue = null;
  state.dialogueName = '';
}

/** The story stage the objective line shows, derived from the flags. */
export function currentStage(state) {
  const f = state.flags;
  if (f.lampLit) return 6;
  if (f.oilPoured && f.crankFitted) return 5;
  if (f.oilTaken && f.matchesTaken) return 4;
  if (f.doorUnlocked) return 3;
  if (f.hookGiven) return 2;
  if (f.metPakTua) return 1;
  return 0;
}
