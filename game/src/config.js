// Lantern of the Last Tide — shared constants: canvas, palette, scenes and items.
// One job: the numbers every other module agrees on.

export const VIEW = { width: 1280, height: 800 };
export const GROUND_Y = 560;
export const DIALOGUE_Y = 618;
export const INVENTORY_Y = 724;

export const SCENES = {
  CLIFF: 'cliff',
  COTTAGE: 'cottage',
  LAMP: 'lamp',
};

export const ITEMS = {
  HOOK: { id: 'hook', name: 'Lucky Hook', color: '#c8ccd4' },
  KEY: { id: 'key', name: 'Brass Key', color: '#e8b64c' },
  OIL: { id: 'oil', name: 'Oil Can', color: '#7fb069' },
  MATCHES: { id: 'matches', name: 'Matches', color: '#e4572e' },
  CRANK: { id: 'crank', name: 'Crank Handle', color: '#b08968' },
};

export const PALETTE = {
  duskTop: '#1b2a52',
  duskMid: '#4a3a6e',
  duskLow: '#c96f4a',
  seaDeep: '#16324a',
  seaLight: '#2e6f8e',
  sand: '#c9a06a',
  rock: '#5c5468',
  lighthouseWhite: '#f2ead8',
  lighthouseRed: '#b3402f',
  lampGlow: '#ffd97a',
  cottageWood: '#6b4a2f',
  cottageWall: '#8a6b4f',
  dialogueBg: 'rgba(12, 16, 34, 0.88)',
  dialogueBorder: '#e8b64c',
  panelBg: 'rgba(10, 14, 30, 0.82)',
  text: '#f5edd8',
  muted: '#b9b3a4',
  hotspot: '#ffe9a8',
};

// Objective line shown at the top, one per story stage.
export const OBJECTIVES = [
  'The lamp has gone out. Relight it before the boats come home.',
  'Pak Tua lost his lucky hook in the tide pool. Help him, and he may help you.',
  'The cottage door is locked. Find a way inside.',
  'Fetch oil and matches from the cottage.',
  'Carry everything up to the lamp room.',
  'Pour the oil, fit the crank, and strike a match.',
  'The light is back. The boats are coming home.',
];
