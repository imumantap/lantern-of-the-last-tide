// Lantern of the Last Tide — boot and the game loop.
// One job: wire the modules together, run the frames, and honour ?shot=.

import { VIEW } from './config.js';
import { createState, say } from './state.js';
import { drawGame } from './render.js';
import { attachInput, updateWalk } from './input.js';
import { createSfx } from './audio.js';
import { stageShot } from './shots.js';
import { currentSceneDef } from './world.js';
import { LINES } from './dialogue.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const game = {
  state: createState(),
  hoverId: null,
  hoverSlot: -1,
  mouse: null,
  showLabels: false,
};

const sfx = createSfx();
attachInput(canvas, game, sfx);

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  stageShot(shot, game);
} else {
  say(game.state, LINES.intro.name, LINES.intro.text);
}

let last = performance.now();

function frame(now) {
  const state = game.state;
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  const frozen = state.frozenNow !== null;
  const clock = frozen ? state.frozenNow : now;
  if (!frozen) {
    updateWalk(state, dt, sfx);
    if (state.flags.lampLit) state.endingTime += dt;
    // Fade between scenes: black out, swap, fade back in.
    if (state.fadeTarget === 1 && state.fade < 1) {
      state.fade = Math.min(1, state.fade + dt * 3);
      if (state.fade >= 1 && state.nextScene) {
        state.scene = state.nextScene;
        state.nextScene = null;
        state.miraX = currentSceneDef(state).miraStartX;
        state.miraTargetX = null;
        state.pendingAction = null;
        state.fadeTarget = 0;
      }
    } else if (state.fadeTarget === 0 && state.fade > 0) {
      state.fade = Math.max(0, state.fade - dt * 3);
    }
  }
  drawGame(ctx, game, clock);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
