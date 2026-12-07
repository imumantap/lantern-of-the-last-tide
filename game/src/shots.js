// Lantern of the Last Tide — the staged scenes behind ?shot=cover|play|puzzle|end.
// One job: put the real game into a fixed state and freeze the clock, so a
// screenshot is what a short game really looks like, and the same shot always
// gives the same frame. Nothing here edits art: it only plays the real rules.

import { ITEMS, SCENES } from './config.js';
import { addItem, say } from './state.js';
import { LINES } from './dialogue.js';

const FROZEN_NOW = 12000;

function freeze(game) {
  game.state.frozenNow = FROZEN_NOW;
  game.state.miraTargetX = null;
  game.state.miraWalking = false;
  game.state.pendingAction = null;
  game.state.fade = 0;
  game.state.fadeTarget = 0;
  game.showLabels = true;
}

function stageCover(game) {
  const s = game.state;
  s.scene = SCENES.CLIFF;
  s.miraX = 640;
  s.miraFacing = 1;
  s.flags.metPakTua = true;
  s.flags.hookFound = true;
  s.flags.hookGiven = true;
  s.flags.crankGiven = true;
  s.flags.keyFound = true;
  addItem(s, ITEMS.CRANK);
  addItem(s, ITEMS.OIL);
  addItem(s, ITEMS.MATCHES);
  say(s, LINES.pakTuaThanks.name, LINES.pakTuaThanks.text);
  freeze(game);
}

function stagePlay(game) {
  const s = game.state;
  s.scene = SCENES.COTTAGE;
  s.miraX = 620;
  s.miraFacing = -1;
  s.flags.metPakTua = true;
  s.flags.hookFound = true;
  s.flags.hookGiven = true;
  s.flags.crankGiven = true;
  s.flags.keyFound = true;
  s.flags.doorUnlocked = true;
  s.flags.oilTaken = true;
  s.flags.matchesTaken = true;
  addItem(s, ITEMS.CRANK);
  addItem(s, ITEMS.OIL);
  addItem(s, ITEMS.MATCHES);
  say(s, LINES.miraOilTake.name, LINES.miraOilTake.text);
  freeze(game);
}

function stagePuzzle(game) {
  const s = game.state;
  s.scene = SCENES.LAMP;
  s.miraX = 470;
  s.miraFacing = 1;
  s.flags.metPakTua = true;
  s.flags.hookFound = true;
  s.flags.hookGiven = true;
  s.flags.crankGiven = true;
  s.flags.keyFound = true;
  s.flags.doorUnlocked = true;
  s.flags.oilTaken = true;
  s.flags.matchesTaken = true;
  s.flags.oilPoured = true;
  addItem(s, ITEMS.CRANK);
  addItem(s, ITEMS.MATCHES);
  say(s, LINES.miraLampOilDone.name, LINES.miraLampOilDone.text);
  freeze(game);
}

function stageEnd(game) {
  const s = game.state;
  s.scene = SCENES.LAMP;
  s.miraX = 470;
  s.miraFacing = 1;
  s.flags.metPakTua = true;
  s.flags.hookFound = true;
  s.flags.hookGiven = true;
  s.flags.crankGiven = true;
  s.flags.keyFound = true;
  s.flags.doorUnlocked = true;
  s.flags.oilTaken = true;
  s.flags.matchesTaken = true;
  s.flags.oilPoured = true;
  s.flags.crankFitted = true;
  s.flags.lampLit = true;
  addItem(s, ITEMS.CRANK);
  say(s, LINES.ending.name, LINES.ending.text);
  freeze(game);
}

/** Set `game` to the named shot (cover, play, puzzle or end; anything else is cover). */
export function stageShot(name, game) {
  if (name === 'play') stagePlay(game);
  else if (name === 'puzzle') stagePuzzle(game);
  else if (name === 'end') stageEnd(game);
  else stageCover(game);
}
