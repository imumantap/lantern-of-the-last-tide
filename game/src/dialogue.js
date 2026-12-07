// Lantern of the Last Tide — every spoken line in one place.
// One job: words. The NPC remembers: Pak Tua's lines change after Mira helps him,
// and the lamp-room lines change as each step of the lighting is done.

export const LINES = {
  intro: {
    name: 'Mira',
    text: 'The lamp is out — and the fishing boats are due back before the storm. I have to relight it tonight.',
  },
  miraPoolFirst: {
    name: 'Mira',
    text: 'Something glints in the tide pool… Pak Tua’s lucky hook! He has been searching for it all evening.',
  },
  miraPoolEmpty: {
    name: 'Mira',
    text: 'Just shells and seawater now. The hook is safe in my pocket.',
  },
  miraDoorLocked: {
    name: 'Mira',
    text: 'Locked. The cottage key must be around here somewhere — Father always hid it close by.',
  },
  miraDoorOpen: {
    name: 'Mira',
    text: 'The brass key turns with a click. In I go — oil and matches, that is what I need.',
  },
  miraMatFirst: {
    name: 'Mira',
    text: 'Under the doormat — the brass key! Father hid it here since I was small.',
  },
  miraMatEmpty: {
    name: 'Mira',
    text: 'Nothing left under the mat but dust and one very patient spider.',
  },
  miraLighthouseLook: {
    name: 'Mira',
    text: 'Our lighthouse, dark for the first time in my life. The boats out there are counting on that light.',
  },
  miraBoatsLook: {
    name: 'Mira',
    text: 'Three little lights on the water — the fishing boats, waiting for a lamp that is not shining.',
  },
  miraOilTake: {
    name: 'Mira',
    text: 'The oil can — still half full. Careful now, it sloshes.',
  },
  miraMatchesTake: {
    name: 'Mira',
    text: 'Matches, dry as bone. One strike is all the lamp will need.',
  },
  miraLampDark: {
    name: 'Mira',
    text: 'The great lamp, cold and dark. It needs oil first, then the crank, then a flame.',
  },
  miraLampOilDone: {
    name: 'Mira',
    text: 'Oil glugs into the reservoir. Now the crank, to lift the wick.',
  },
  miraLampCrankDone: {
    name: 'Mira',
    text: 'The crank fits! One last thing — a match.',
  },
  miraLampLit: {
    name: 'Mira',
    text: 'Light! Look at it go — the beam is sweeping the sea again!',
  },
  miraStairs: {
    name: 'Mira',
    text: 'Up the winding stairs to the lamp room. Mind the loose step.',
  },
  miraStairsDown: {
    name: 'Mira',
    text: 'Back down to the cottage, quick as a cat.',
  },
  miraPortrait: {
    name: 'Mira',
    text: 'Father, keeper before me, watching from the wall. “A lamp is a promise,” he used to say.',
  },
  miraCottageWindow: {
    name: 'Mira',
    text: 'Rain on the glass. The boats are still out there, waiting for my light.',
  },
  miraShelfEmpty: {
    name: 'Mira',
    text: 'The shelf holds only dust and an old tin of biscuits now.',
  },
  miraTableEmpty: {
    name: 'Mira',
    text: 'The table is bare — just a ring where the matchbox sat.',
  },
  miraLampOil: {
    name: 'Mira',
    text: 'Oil glugs into the reservoir — careful, not a drop wasted.',
  },
  miraLampCrank: {
    name: 'Mira',
    text: 'The crank handle slots in and turns smooth as butter. The wick rises into place.',
  },
  miraLampMatch: {
    name: 'Mira',
    text: 'The match flares… and the great lamp catches with a warm, golden roar!',
  },
  miraNeedOil: {
    name: 'Mira',
    text: 'The reservoir is dry as a bone. Oil first.',
  },
  miraNeedCrank: {
    name: 'Mira',
    text: 'The wick sits too low to catch. The crank would lift it into the flame.',
  },
  miraWrongItem: {
    name: 'Mira',
    text: 'That does not belong here. Think, Mira — what does this really need?',
  },
  miraAlready: {
    name: 'Mira',
    text: 'Already done. One thing at a time.',
  },
  pakTuaFirst: {
    name: 'Pak Tua',
    text: 'Mira! The lamp is out, child — and my lucky hook slipped into the tide pool. No hook, no fish, no luck at all.',
  },
  pakTuaWaiting: {
    name: 'Pak Tua',
    text: 'The tide pool, child — by the rocks. My hook glints like a little silver fish. Bring it back and I will owe you one.',
  },
  pakTuaThanks: {
    name: 'Pak Tua',
    text: 'My hook! You have a good heart, Mira. Here — take my spare crank handle. The lamp room crank has been stiff for years; this one turns true.',
  },
  pakTuaAfter: {
    name: 'Pak Tua',
    text: 'Go on, child — oil, crank, match. I will watch the boats from here. The sea listens when the light comes back.',
  },
  pakTuaEnding: {
    name: 'Pak Tua',
    text: 'There she burns! Ha — the boats are turning for home already. Your father would be proud, Mira.',
  },
  ending: {
    name: 'Mira',
    text: 'The light is back, the boats are coming home — and Pulau Senja sleeps safe tonight. Click anywhere to play again.',
  },
};

/** Pak Tua's greeting, chosen by what he remembers about Mira. */
export function pakTuaGreeting(state) {
  const f = state.flags;
  if (f.lampLit) return LINES.pakTuaEnding;
  if (f.hookGiven) return LINES.pakTuaAfter;
  if (f.metPakTua) return LINES.pakTuaWaiting;
  return LINES.pakTuaFirst;
}
