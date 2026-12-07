// Lantern of the Last Tide — everything the player sees, painted on one canvas.
// One job: draw. It reads state, never changes it.

import { GROUND_Y, DIALOGUE_Y, INVENTORY_Y, PALETTE, SCENES, VIEW } from './config.js';
import { scatter } from './random.js';
import { currentStage } from './state.js';
import { OBJECTIVES } from './config.js';
import { currentSceneDef, hotspotActive } from './world.js';

const STARS = scatter(7, 90, 0, 0, 1280, 300);
const SPARKS = scatter(21, 24, 0, 0, 1280, 620);

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else {
      line = test;
    }
  }
  if (line) lines.push(line);
  return lines;
}

function duskSky(ctx, lit) {
  const sky = ctx.createLinearGradient(0, 0, 0, 360);
  sky.addColorStop(0, PALETTE.duskTop);
  sky.addColorStop(0.55, PALETTE.duskMid);
  sky.addColorStop(1, PALETTE.duskLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW.width, 360);
  for (const s of STARS) {
    ctx.globalAlpha = s.a * (lit ? 0.25 : 1);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Moon, high over the cottage roof.
  ctx.fillStyle = '#f7efce';
  ctx.beginPath();
  ctx.arc(140, 80, 34, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.duskTop;
  ctx.beginPath();
  ctx.arc(152, 72, 30, 0, Math.PI * 2);
  ctx.fill();
  // Storm clouds drifting low.
  ctx.fillStyle = 'rgba(38, 32, 66, 0.85)';
  for (const [cx, cy, cw] of [[180, 120, 260], [520, 80, 320], [900, 150, 280]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, cw / 2, 26, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 60, cy + 14, cw / 3, 20, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function sea(ctx, now, lit) {
  const seaGrad = ctx.createLinearGradient(0, 330, 0, 560);
  seaGrad.addColorStop(0, PALETTE.seaLight);
  seaGrad.addColorStop(1, PALETTE.seaDeep);
  ctx.fillStyle = seaGrad;
  ctx.fillRect(0, 330, VIEW.width, 230);
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 5; row += 1) {
    const y = 350 + row * 38;
    ctx.beginPath();
    for (let x = 0; x <= VIEW.width; x += 40) {
      const wave = Math.sin((x + now * 40 + row * 90) / 90) * 5;
      if (x === 0) ctx.moveTo(x, y + wave);
      else ctx.lineTo(x, y + wave);
    }
    ctx.stroke();
  }
  // Three fishing boats, little lights on the water.
  for (const [bx, by, s] of [[600, 380, 1], [740, 410, 0.8], [880, 370, 0.9]]) {
    ctx.fillStyle = '#2b2118';
    ctx.beginPath();
    ctx.moveTo(bx - 34 * s, by);
    ctx.lineTo(bx + 34 * s, by);
    ctx.lineTo(bx + 22 * s, by + 12 * s);
    ctx.lineTo(bx - 22 * s, by + 12 * s);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = '#2b2118';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(bx, by);
    ctx.lineTo(bx, by - 34 * s);
    ctx.stroke();
    ctx.fillStyle = lit ? '#ffe9a8' : '#ffd97a';
    ctx.beginPath();
    ctx.arc(bx, by - 38 * s, 5, 0, Math.PI * 2);
    ctx.fill();
    if (lit) {
      ctx.fillStyle = 'rgba(255, 217, 122, 0.5)';
      ctx.beginPath();
      ctx.arc(bx, by - 38 * s, 12, 0, Math.PI * 2);
      ctx.fill();
    }
  }
}

function cliffGround(ctx) {
  ctx.fillStyle = PALETTE.rock;
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(0, 618);
  ctx.lineTo(1280, 618);
  ctx.lineTo(1280, 540);
  ctx.lineTo(900, 545);
  ctx.lineTo(700, 560);
  ctx.lineTo(420, 552);
  ctx.lineTo(180, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#6d6478';
  ctx.beginPath();
  ctx.moveTo(0, 560);
  ctx.lineTo(1280, 540);
  ctx.lineTo(1280, 560);
  ctx.lineTo(0, 580);
  ctx.closePath();
  ctx.fill();
  // Grass tufts and pebbles.
  ctx.strokeStyle = '#7d9b6a';
  ctx.lineWidth = 2;
  for (const [gx, gy] of [[80, 585], [300, 590], [620, 588], [760, 592], [1060, 586]]) {
    ctx.beginPath();
    ctx.moveTo(gx, gy);
    ctx.lineTo(gx - 5, gy - 12);
    ctx.moveTo(gx + 4, gy);
    ctx.lineTo(gx + 8, gy - 11);
    ctx.stroke();
  }
}

function drawCottage(ctx, doorOpen) {
  // Walls and roof.
  ctx.fillStyle = '#e8dcc0';
  ctx.fillRect(90, 330, 210, 210);
  ctx.fillStyle = '#a34a3a';
  ctx.beginPath();
  ctx.moveTo(70, 335);
  ctx.lineTo(195, 250);
  ctx.lineTo(320, 335);
  ctx.closePath();
  ctx.fill();
  // Warm window.
  ctx.fillStyle = '#ffd97a';
  ctx.fillRect(235, 380, 46, 54);
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 4;
  ctx.strokeRect(235, 380, 46, 54);
  ctx.beginPath();
  ctx.moveTo(258, 380);
  ctx.lineTo(258, 434);
  ctx.moveTo(235, 407);
  ctx.lineTo(281, 407);
  ctx.stroke();
  // Door.
  ctx.fillStyle = doorOpen ? '#2c2118' : PALETTE.cottageWood;
  ctx.fillRect(150, 360, 72, 180);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.strokeRect(150, 360, 72, 180);
  ctx.fillStyle = '#e8b64c';
  ctx.beginPath();
  ctx.arc(210, 450, 5, 0, Math.PI * 2);
  ctx.fill();
  // Doormat.
  ctx.fillStyle = '#7a5c3e';
  roundRect(ctx, 130, 540, 130, 26, 6);
  ctx.fill();
  ctx.strokeStyle = '#a08055';
  ctx.lineWidth = 2;
  ctx.strokeRect(140, 546, 110, 14);
}

function drawLighthouse(ctx, lit, now) {
  const x = 980;
  ctx.fillStyle = PALETTE.lighthouseWhite;
  ctx.beginPath();
  ctx.moveTo(x, 540);
  ctx.lineTo(x + 28, 120);
  ctx.lineTo(x + 192, 120);
  ctx.lineTo(x + 220, 540);
  ctx.closePath();
  ctx.fill();
  // Red bands.
  ctx.fillStyle = PALETTE.lighthouseRed;
  ctx.beginPath();
  ctx.moveTo(x + 12, 430);
  ctx.lineTo(x + 208, 430);
  ctx.lineTo(x + 214, 490);
  ctx.lineTo(x + 6, 490);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(x + 20, 250);
  ctx.lineTo(x + 200, 250);
  ctx.lineTo(x + 204, 310);
  ctx.lineTo(x + 16, 310);
  ctx.closePath();
  ctx.fill();
  // Lamp room and cap.
  ctx.fillStyle = '#2c3242';
  ctx.fillRect(x + 22, 78, 176, 44);
  ctx.fillStyle = lit ? PALETTE.lampGlow : '#3a4152';
  ctx.fillRect(x + 34, 86, 152, 28);
  ctx.fillStyle = '#1c2130';
  ctx.beginPath();
  ctx.moveTo(x + 14, 78);
  ctx.lineTo(x + 110, 34);
  ctx.lineTo(x + 206, 78);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    const angle = (now / 4000) % (Math.PI * 2);
    ctx.save();
    ctx.globalAlpha = 0.35;
    ctx.fillStyle = '#ffe9a8';
    ctx.translate(x + 110, 100);
    ctx.rotate(angle);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(700, -46);
    ctx.lineTo(700, 46);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
    const glow = ctx.createRadialGradient(x + 110, 100, 10, x + 110, 100, 150);
    glow.addColorStop(0, 'rgba(255, 217, 122, 0.55)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(x + 110, 100, 150, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawTidePool(ctx, hookThere, now) {
  ctx.fillStyle = '#2e6f8e';
  ctx.beginPath();
  ctx.ellipse(395, 528, 68, 26, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.ellipse(395, 528, 52, 18, 0, 0, Math.PI * 2);
  ctx.stroke();
  if (hookThere) {
    const glint = 0.6 + 0.4 * Math.sin(now / 300);
    ctx.globalAlpha = glint;
    ctx.strokeStyle = '#e8ecf2';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(395, 526, 10, 0.3, Math.PI * 1.4);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Shells.
  ctx.fillStyle = '#e8b4c8';
  ctx.beginPath();
  ctx.arc(360, 540, 6, 0, Math.PI * 2);
  ctx.arc(430, 544, 5, 0, Math.PI * 2);
  ctx.fill();
}

function drawPakTua(ctx, x, now) {
  const bob = Math.sin(now / 900) * 2;
  ctx.save();
  ctx.translate(x, GROUND_Y + bob);
  // Robe.
  ctx.fillStyle = '#5b4a68';
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(-18, -92);
  ctx.lineTo(18, -92);
  ctx.lineTo(26, 0);
  ctx.closePath();
  ctx.fill();
  // Beard and face.
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(0, -108, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(-16, -100);
  ctx.quadraticCurveTo(0, -72, 16, -100);
  ctx.quadraticCurveTo(0, -88, -16, -100);
  ctx.fill();
  // Straw hat.
  ctx.fillStyle = '#d9b96a';
  ctx.beginPath();
  ctx.ellipse(0, -124, 34, 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(0, -126, 18, Math.PI, 0);
  ctx.fill();
  // Fishing rod leaning on his shoulder.
  ctx.strokeStyle = '#8a6b4f';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(24, -40);
  ctx.lineTo(52, -170);
  ctx.stroke();
  ctx.restore();
}

function drawMira(ctx, x, facing, walking, bobPhase, now) {
  const bob = walking ? Math.abs(Math.sin(bobPhase)) * 5 : Math.sin(now / 900) * 1.5;
  ctx.save();
  ctx.translate(x, GROUND_Y - bob);
  ctx.scale(facing, 1);
  const legSwing = walking ? Math.sin(bobPhase) * 14 : 0;
  // Legs.
  ctx.strokeStyle = '#3a2f4a';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-4, -58);
  ctx.lineTo(-4 + legSwing, 0);
  ctx.moveTo(6, -58);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Tunic.
  ctx.fillStyle = '#2e7f8e';
  ctx.beginPath();
  ctx.moveTo(-22, -58);
  ctx.lineTo(-14, -118);
  ctx.lineTo(16, -118);
  ctx.lineTo(24, -58);
  ctx.closePath();
  ctx.fill();
  // Arms.
  ctx.strokeStyle = '#2e7f8e';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(-12, -108);
  ctx.lineTo(-26, -76);
  ctx.moveTo(14, -108);
  ctx.lineTo(28, -78);
  ctx.stroke();
  // Head and hair.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(2, -138, 20, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#2b2118';
  ctx.beginPath();
  ctx.arc(2, -142, 20, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(2, -158, 9, 0, Math.PI * 2);
  ctx.fill();
  // Red scarf, fluttering at the neck.
  ctx.strokeStyle = '#c93a2e';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-16, -114);
  ctx.quadraticCurveTo(-34, -108 + Math.sin(now / 300) * 3, -46, -100);
  ctx.stroke();
  ctx.fillStyle = '#c93a2e';
  ctx.fillRect(-18, -118, 36, 7);
  ctx.restore();
}

function drawCliffScene(ctx, state, now) {
  const lit = state.flags.lampLit;
  duskSky(ctx, lit);
  sea(ctx, now, lit);
  cliffGround(ctx);
  drawCottage(ctx, state.flags.doorUnlocked);
  drawLighthouse(ctx, lit, now);
  drawTidePool(ctx, !state.flags.hookFound, now);
  drawPakTua(ctx, 525, now);
  drawMira(ctx, state.miraX, state.miraFacing, state.miraWalking, state.walkBob, now);
}

function drawCottageScene(ctx, state, now) {
  // Walls and floor.
  ctx.fillStyle = PALETTE.cottageWall;
  ctx.fillRect(0, 0, VIEW.width, 480);
  ctx.fillStyle = '#7a5c3e';
  ctx.fillRect(0, 480, VIEW.width, 138);
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.lineWidth = 2;
  for (let y = 500; y < 618; y += 24) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW.width, y);
    ctx.stroke();
  }
  // Rug.
  ctx.fillStyle = '#8e3b34';
  roundRect(ctx, 420, 540, 440, 56, 10);
  ctx.fill();
  ctx.strokeStyle = '#e8b64c';
  ctx.strokeRect(436, 548, 408, 40);
  // Shelf with the oil can.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(300, 360, 150, 12);
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(310, 372, 10, 60);
  ctx.fillRect(430, 372, 10, 60);
  if (!state.flags.oilTaken) {
    ctx.fillStyle = '#7fb069';
    roundRect(ctx, 345, 296, 62, 64, 8);
    ctx.fill();
    ctx.fillStyle = '#4a7a3a';
    ctx.fillRect(388, 278, 30, 20);
    ctx.fillStyle = '#e8b64c';
    ctx.fillRect(352, 318, 48, 10);
  }
  // Jar shelf above the table.
  ctx.fillStyle = '#4a3220';
  ctx.fillRect(880, 300, 140, 10);
  ctx.fillStyle = '#7fae8a';
  roundRect(ctx, 890, 268, 28, 32, 4);
  ctx.fill();
  ctx.fillStyle = '#8aa8c8';
  roundRect(ctx, 930, 264, 24, 36, 4);
  ctx.fill();
  ctx.fillStyle = '#c8a06a';
  roundRect(ctx, 965, 270, 30, 30, 4);
  ctx.fill();
  // Table with the matchbox.
  ctx.fillStyle = '#5d4028';
  ctx.fillRect(860, 470, 160, 12);
  ctx.fillRect(880, 482, 12, 70);
  ctx.fillRect(988, 482, 12, 70);
  if (!state.flags.matchesTaken) {
    ctx.fillStyle = '#e4572e';
    roundRect(ctx, 905, 438, 64, 34, 4);
    ctx.fill();
    ctx.fillStyle = '#f5edd8';
    ctx.fillRect(915, 446, 44, 18);
  }
  // Portrait of Father.
  ctx.fillStyle = '#e8b64c';
  ctx.fillRect(556, 166, 128, 158);
  ctx.fillStyle = '#2e4a68';
  ctx.fillRect(564, 174, 112, 142);
  ctx.fillStyle = '#e8c39a';
  ctx.beginPath();
  ctx.arc(620, 232, 26, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d8d8';
  ctx.beginPath();
  ctx.moveTo(598, 250);
  ctx.quadraticCurveTo(620, 290, 642, 250);
  ctx.quadraticCurveTo(620, 262, 598, 250);
  ctx.fill();
  ctx.fillStyle = '#3a2f4a';
  ctx.fillRect(584, 278, 72, 38);
  // Rainy window.
  ctx.fillStyle = '#1b2a52';
  ctx.fillRect(1010, 180, 150, 180);
  ctx.fillStyle = '#9db8d8';
  for (const [rx, ry, rl] of [[1030, 200, 26], [1080, 230, 34], [1120, 200, 22], [1045, 300, 30], [1105, 310, 26]]) {
    ctx.beginPath();
    ctx.moveTo(rx, ry);
    ctx.lineTo(rx - 3, ry + rl);
    ctx.stroke();
  }
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 6;
  ctx.strokeRect(1010, 180, 150, 180);
  ctx.beginPath();
  ctx.moveTo(1085, 180);
  ctx.lineTo(1085, 360);
  ctx.moveTo(1010, 270);
  ctx.lineTo(1160, 270);
  ctx.stroke();
  // Winding stairs, on a diagonal beam so the steps do not float.
  ctx.fillStyle = '#3a2718';
  ctx.beginPath();
  ctx.moveTo(88, 540);
  ctx.lineTo(196, 192);
  ctx.lineTo(214, 200);
  ctx.lineTo(106, 548);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  for (let i = 0; i < 7; i += 1) {
    ctx.fillRect(96 + i * 4, 520 - i * 52, 96 - i * 8, 14);
  }
  // The cottage cat, asleep on the rug.
  ctx.fillStyle = '#4a4a58';
  ctx.beginPath();
  ctx.ellipse(790, 556, 36, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(758, 548, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(750, 538);
  ctx.lineTo(754, 528);
  ctx.lineTo(760, 538);
  ctx.moveTo(764, 538);
  ctx.lineTo(768, 528);
  ctx.lineTo(772, 538);
  ctx.fill();
  ctx.strokeStyle = '#4a4a58';
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(822, 556);
  ctx.quadraticCurveTo(842, 548, 836, 532);
  ctx.stroke();
  // Door out.
  ctx.fillStyle = PALETTE.cottageWood;
  ctx.fillRect(1150, 330, 110, 230);
  ctx.strokeStyle = '#4a3220';
  ctx.lineWidth = 4;
  ctx.strokeRect(1150, 330, 110, 230);
  drawMira(ctx, state.miraX, state.miraFacing, state.miraWalking, state.walkBob, now);
}

function drawLampScene(ctx, state, now) {
  const f = state.flags;
  // Round stone walls.
  const wall = ctx.createLinearGradient(0, 0, 0, 618);
  wall.addColorStop(0, '#3a3348');
  wall.addColorStop(1, '#241f30');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, VIEW.width, 618);
  ctx.fillStyle = '#4a4258';
  ctx.beginPath();
  ctx.ellipse(640, 618, 700, 60, 0, Math.PI, 0);
  ctx.fill();
  ctx.fillStyle = '#2c2536';
  ctx.fillRect(0, 520, VIEW.width, 98);
  // Window to the sea.
  ctx.fillStyle = '#1b2a52';
  ctx.fillRect(150, 150, 220, 220);
  ctx.fillStyle = PALETTE.seaLight;
  ctx.fillRect(150, 280, 220, 90);
  ctx.fillStyle = f.lampLit ? '#ffe9a8' : '#ffd97a';
  for (const [bx, by] of [[200, 320], [270, 335], [330, 315]]) {
    ctx.beginPath();
    ctx.arc(bx, by, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 6;
  ctx.strokeRect(150, 150, 220, 220);
  ctx.beginPath();
  ctx.moveTo(260, 150);
  ctx.lineTo(260, 370);
  ctx.moveTo(150, 260);
  ctx.lineTo(370, 260);
  ctx.stroke();
  // The great lamp.
  const lampX = 640;
  const lampY = 250;
  if (f.lampLit) {
    const glow = ctx.createRadialGradient(lampX, lampY, 20, lampX, lampY, 320);
    glow.addColorStop(0, 'rgba(255, 217, 122, 0.6)');
    glow.addColorStop(1, 'rgba(255, 217, 122, 0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(lampX, lampY, 320, 0, Math.PI * 2);
    ctx.fill();
    // Sweeping beam through the window.
    const angle = (now / 3500) % (Math.PI * 2);
    ctx.save();
    ctx.globalAlpha = 0.4;
    ctx.fillStyle = '#ffe9a8';
    ctx.translate(260, 260);
    ctx.rotate(angle - Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(420, -40);
    ctx.lineTo(420, 40);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    ctx.globalAlpha = 1;
  }
  // Brass base and glass dome.
  ctx.fillStyle = '#8a6b3a';
  ctx.fillRect(lampX - 110, 420, 220, 26);
  ctx.fillRect(lampX - 80, 380, 160, 44);
  ctx.fillStyle = f.lampLit ? 'rgba(255, 233, 168, 0.95)' : 'rgba(180, 200, 220, 0.28)';
  ctx.beginPath();
  ctx.moveTo(lampX - 100, 380);
  ctx.quadraticCurveTo(lampX - 110, 180, lampX, 130);
  ctx.quadraticCurveTo(lampX + 110, 180, lampX + 100, 380);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#8a6b3a';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(lampX - 100, 380);
  ctx.quadraticCurveTo(lampX - 110, 180, lampX, 130);
  ctx.quadraticCurveTo(lampX + 110, 180, lampX + 100, 380);
  ctx.closePath();
  ctx.stroke();
  // Flame.
  if (f.lampLit) {
    const flick = Math.sin(now / 120) * 6;
    ctx.fillStyle = '#ffdf6b';
    ctx.beginPath();
    ctx.ellipse(lampX, 300 + flick, 34, 62, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.ellipse(lampX, 310 + flick, 16, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  } else if (f.oilPoured && f.crankFitted) {
    ctx.fillStyle = '#5c5468';
    ctx.beginPath();
    ctx.ellipse(lampX, 320, 14, 30, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  // Oil reservoir gauge.
  ctx.fillStyle = '#2c2536';
  roundRect(ctx, 540, 452, 200, 52, 8);
  ctx.fill();
  ctx.fillStyle = f.oilPoured ? '#7fb069' : '#4a4258';
  roundRect(ctx, 548, 460, f.oilPoured ? 184 : 30, 36, 6);
  ctx.fill();
  ctx.fillStyle = '#f5edd8';
  ctx.font = '14px sans-serif';
  ctx.fillText(f.oilPoured ? 'OIL · FULL' : 'OIL · EMPTY', 560, 484);
  // Crank.
  ctx.strokeStyle = '#b08968';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.arc(860, 440, 34, 0, Math.PI * 2);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(860, 440);
  ctx.lineTo(860 + (f.crankFitted ? 30 : 12), 440 - (f.crankFitted ? 12 : 30));
  ctx.stroke();
  if (!f.crankFitted) {
    ctx.fillStyle = '#b08968';
    ctx.fillRect(846, 380, 28, 20);
  }
  // Stairs down, on a diagonal beam so the steps do not float.
  ctx.fillStyle = '#3a2718';
  ctx.beginPath();
  ctx.moveTo(1062, 552);
  ctx.lineTo(1110, 330);
  ctx.lineTo(1126, 338);
  ctx.lineTo(1078, 560);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#4a3220';
  for (let i = 0; i < 6; i += 1) {
    ctx.fillRect(1070 + i * 4, 540 - i * 40, 110 - i * 8, 12);
  }
  drawMira(ctx, state.miraX, state.miraFacing, state.miraWalking, state.walkBob, now);
}

function drawHotspotMarkers(ctx, state, hoverId, now, showLabels) {
  const def = currentSceneDef(state);
  for (const hs of def.hotspots) {
    if (!hotspotActive(state, hs)) continue;
    const cx = hs.x + hs.w / 2;
    const cy = hs.y + hs.h / 2;
    const pulse = 0.55 + 0.35 * Math.sin(now / 400 + cx);
    const isHover = hoverId === hs.id;
    ctx.globalAlpha = pulse;
    ctx.fillStyle = PALETTE.hotspot;
    ctx.beginPath();
    ctx.arc(cx, cy, isHover ? 12 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.strokeStyle = 'rgba(255, 233, 168, 0.8)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, isHover ? 20 : 14, 0, Math.PI * 2);
    ctx.stroke();
    if (isHover) {
      ctx.strokeStyle = PALETTE.hotspot;
      ctx.lineWidth = 3;
      roundRect(ctx, hs.x, hs.y, hs.w, hs.h, 10);
      ctx.stroke();
    }
    if (showLabels || isHover) {
      ctx.font = 'bold 15px sans-serif';
      const label = hs.label;
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(VIEW.width - tw - 20, cx - tw / 2));
      const ly = Math.min(DIALOGUE_Y - 34, hs.y + hs.h + 24);
      ctx.fillStyle = 'rgba(10, 14, 30, 0.85)';
      roundRect(ctx, lx - 6, ly - 18, tw + 12, 24, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.hotspot;
      ctx.fillText(label, lx, ly);
    }
  }
}

function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  const s = size / 64;
  ctx.scale(s, s);
  if (id === 'hook') {
    ctx.strokeStyle = '#e8ecf2';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(32, 34, 16, 0.3, Math.PI * 1.5);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(32, 18);
    ctx.lineTo(32, 8);
    ctx.stroke();
  } else if (id === 'key') {
    ctx.strokeStyle = '#e8b64c';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(24, 32, 12, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(36, 32);
    ctx.lineTo(56, 32);
    ctx.moveTo(50, 32);
    ctx.lineTo(50, 42);
    ctx.moveTo(56, 32);
    ctx.lineTo(56, 42);
    ctx.stroke();
  } else if (id === 'oil') {
    ctx.fillStyle = '#7fb069';
    roundRect(ctx, 14, 20, 36, 34, 6);
    ctx.fill();
    ctx.fillStyle = '#4a7a3a';
    ctx.fillRect(40, 10, 16, 12);
  } else if (id === 'matches') {
    ctx.fillStyle = '#e4572e';
    roundRect(ctx, 12, 22, 40, 22, 3);
    ctx.fill();
    ctx.fillStyle = '#f5edd8';
    ctx.fillRect(18, 27, 28, 12);
  } else if (id === 'crank') {
    ctx.strokeStyle = '#b08968';
    ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.arc(28, 34, 14, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(28, 34);
    ctx.lineTo(48, 20);
    ctx.stroke();
  }
  ctx.restore();
}

function drawInventory(ctx, state, hoverSlot, now) {
  ctx.fillStyle = PALETTE.panelBg;
  ctx.fillRect(0, INVENTORY_Y, VIEW.width, VIEW.height - INVENTORY_Y);
  ctx.strokeStyle = 'rgba(232, 182, 76, 0.5)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_Y);
  ctx.lineTo(VIEW.width, INVENTORY_Y);
  ctx.stroke();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = 'bold 13px sans-serif';
  ctx.fillText('INVENTORY', 16, INVENTORY_Y + 24);
  ctx.font = '13px sans-serif';
  ctx.fillStyle = '#8d8778';
  ctx.fillText('Click an item, then click the world to use it · 1–6 select · Esc put away', 16, INVENTORY_Y + 52);
  const slots = state.inventory;
  for (let i = 0; i < 6; i += 1) {
    const x = 430 + i * 92;
    const y = INVENTORY_Y + 8;
    const item = slots[i];
    const isSelected = item && state.selectedItem === item.id;
    const isHover = hoverSlot === i;
    ctx.fillStyle = isSelected ? 'rgba(232, 182, 76, 0.35)' : 'rgba(255, 255, 255, 0.06)';
    roundRect(ctx, x, y, 82, 60, 8);
    ctx.fill();
    ctx.strokeStyle = isSelected ? PALETTE.dialogueBorder : isHover ? '#c9c2b0' : 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = isSelected ? 3 : 1;
    ctx.strokeRect(x, y, 82, 60);
    if (item) {
      drawItemIcon(ctx, item.id, x + 9, y + 2, 56);
      ctx.fillStyle = PALETTE.text;
      ctx.font = '12px sans-serif';
      ctx.fillText(item.name, x + 6, y + 56);
    }
  }
  // Ending sparkle.
  if (state.flags.lampLit) {
    for (const sp of SPARKS) {
      ctx.globalAlpha = 0.4 + 0.4 * Math.sin(now / 500 + sp.x);
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }
}

function drawDialogue(ctx, state) {
  if (!state.dialogue) return;
  ctx.fillStyle = PALETTE.dialogueBg;
  roundRect(ctx, 24, DIALOGUE_Y + 6, VIEW.width - 48, 96, 12);
  ctx.fill();
  ctx.strokeStyle = PALETTE.dialogueBorder;
  ctx.lineWidth = 2;
  ctx.strokeRect(24, DIALOGUE_Y + 6, VIEW.width - 48, 96);
  ctx.fillStyle = PALETTE.dialogueBorder;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText(state.dialogueName, 48, DIALOGUE_Y + 34);
  ctx.fillStyle = PALETTE.text;
  ctx.font = '19px sans-serif';
  const lines = wrapText(ctx, state.dialogue, VIEW.width - 120);
  lines.slice(0, 2).forEach((line, i) => {
    ctx.fillText(line, 48, DIALOGUE_Y + 62 + i * 26);
  });
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '13px sans-serif';
  ctx.fillText('click to continue', VIEW.width - 130, DIALOGUE_Y + 34);
}

function drawObjective(ctx, state) {
  const stage = currentStage(state);
  ctx.fillStyle = 'rgba(10, 14, 30, 0.72)';
  roundRect(ctx, 16, 14, 620, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.lampGlow;
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('★ ' + OBJECTIVES[stage], 30, 37);
  ctx.fillStyle = 'rgba(10, 14, 30, 0.72)';
  roundRect(ctx, VIEW.width - 216, 14, 200, 34, 8);
  ctx.fill();
  ctx.fillStyle = PALETTE.muted;
  ctx.font = '14px sans-serif';
  ctx.fillText(currentSceneDef(state).name, VIEW.width - 202, 37);
}

/** Paint one frame. `game` carries state, hover, mouse, cursor label and shot mode. */
export function drawGame(ctx, game, now) {
  const state = game.state;
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  if (state.scene === SCENES.CLIFF) drawCliffScene(ctx, state, now);
  else if (state.scene === SCENES.COTTAGE) drawCottageScene(ctx, state, now);
  else drawLampScene(ctx, state, now);
  drawHotspotMarkers(ctx, state, game.hoverId, now, game.showLabels);
  drawObjective(ctx, state);
  drawInventory(ctx, state, game.hoverSlot, now);
  drawDialogue(ctx, state);
  // Cursor label follows the mouse when a hotspot is hovered.
  if (game.hoverId && game.mouse) {
    const def = currentSceneDef(state);
    const hs = def.hotspots.find((h) => h.id === game.hoverId);
    if (hs) {
      const verb = state.selectedItem ? 'Use' : hs.talk ? 'Talk to' : 'Look at';
      const label = verb + ' ' + hs.label;
      ctx.font = 'bold 14px sans-serif';
      const tw = ctx.measureText(label).width;
      const lx = Math.max(8, Math.min(VIEW.width - tw - 16, game.mouse.x + 14));
      const ly = Math.max(20, game.mouse.y - 12);
      ctx.fillStyle = 'rgba(10, 14, 30, 0.9)';
      roundRect(ctx, lx - 6, ly - 18, tw + 12, 24, 6);
      ctx.fill();
      ctx.fillStyle = PALETTE.hotspot;
      ctx.fillText(label, lx, ly);
    }
  }
  // Fade between scenes.
  if (state.fade > 0) {
    ctx.fillStyle = 'rgba(5, 7, 16, ' + state.fade.toFixed(3) + ')';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
