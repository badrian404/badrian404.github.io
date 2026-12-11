// Global game state + tiny event bus.
export const T = 16;          // world pixels per tile
export const MW = 96, MH = 72; // map size in tiles
export const M = 8;           // decorative margin (tiles) drawn around the map

export const TT = { LAND: 0, TREE: 1, ROAD: 2, RAIL: 3, WIRE: 4, ROADRAIL: 5, ROADWIRE: 6, ZONE: 7, LOT: 8, RUBBLE: 9 };
export const Z = { NONE: 0, R: 1, C: 2, I: 3 };
export const ZK = ['', 'R', 'C', 'I'];

// Placeable special buildings.
export const BLD = {
  park:    { w: 1, h: 1, cost: 60,   up: 1,  name: 'Pocket Park' },
  plaza:   { w: 2, h: 2, cost: 300,  up: 3,  name: 'Fountain Plaza' },
  police:  { w: 2, h: 2, cost: 600,  up: 20, r: 14, name: 'Police Station', needPower: true },
  fire:    { w: 2, h: 2, cost: 600,  up: 20, r: 14, name: 'Fire Station', needPower: true },
  school:  { w: 2, h: 2, cost: 700,  up: 20, r: 16, name: 'School', needPower: true },
  stadium: { w: 4, h: 4, cost: 5000, up: 40, r: 22, name: 'Stadium', needPower: true },
  coal:    { w: 3, h: 3, cost: 3000, up: 30, cap: 600, name: 'Coal Power Plant' },
  solar:   { w: 3, h: 3, cost: 5000, up: 15, cap: 320, name: 'Solar Farm' },
  wind:    { w: 1, h: 1, cost: 500,  up: 3,  cap: 45,  name: 'Wind Turbine' },
  nuclear: { w: 4, h: 4, cost: 15000, up: 70, cap: 2500, name: 'Nuclear Power Plant' },
  station: { w: 3, h: 2, cost: 1500, up: 10, name: 'Train Station', needPower: true },
  airport: { w: 8, h: 4, cost: 8000, up: 60, name: 'Airport', needPower: true },
};

export const COST = { road: 10, rail: 20, wire: 5, zone: 10, tree: 5, bulldoze: 2, bridge: 5, clearTree: 4 };

export const G = {
  w: null,
  cam: { x: 0, y: 0, z: 3 },
  view: { w: 800, h: 600, dpr: 1 },
  tool: 'look',
  speed: 1,
  aTime: 0,      // animation time (seconds)
  dayT: 0.3,     // 0..1 time of day
  shake: 0,
  started: false,
  settings: { sfx: true, music: true, disasters: false, daynight: true },
  cars: [], trains: [], planes: [], animals: [], parts: [], floats: [], dis: [], balloons: [], flocks: [], confetti: [], moods: [],
  preview: null,
  hover: null,
};

const subs = {};
export function on(n, f) { (subs[n] || (subs[n] = [])).push(f); }
export function emit(n, a) { const l = subs[n]; if (l) for (const f of l) f(a); }
