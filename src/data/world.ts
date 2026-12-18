/**
 * WORLD — zones, people, rival collectors, wild spawns.
 * Maps are generated from these definitions (src/world/mapgen.ts), so moving a
 * building or a road is a one-number change here.
 */

export type ZoneId = 'workshop' | 'ironhaven' | 'scrapfields' | 'stormroad' | 'voltspire';
export type PropKind = 'tree' | 'deadtree' | 'rock' | 'scrap' | 'crate' | 'pylon' | 'lamp' | 'barrel' | 'bush' | 'stack' | 'gear' | 'cliff' | 'wall';
export type BuildingAction = 'home' | 'shop' | 'tournament' | 'storage' | 'clinic' | 'enter' | 'none';

export interface Look {
  /** coat / armor color */ coat: string;
  /** accent (scarf, visor) */ accent: string;
  hat?: 'cap' | 'hood' | 'goggles' | 'helmet' | 'none';
  big?: boolean;
}

export interface NpcDef {
  id: string;
  name: string;
  role: string;        // short tag shown under the name
  x: number; y: number;
  look: Look;
}

export interface CollectorDef {
  id: string;
  name: string;
  title: string;       // "Scrap Collector", "Circuit Rookie"
  x: number; y: number;
  sight: number;       // tiles; 0 = only when clicked
  team: { sp: string; lv: number }[];
  hello: string;       // line before the fight (keep it short)
  lose: string;        // line after you beat them
  reward: number;
  look: Look;
}

export interface BuildingDef {
  id: string;
  label: string;
  x: number; y: number; w: number; h: number;   // footprint in tiles (door is centered on the bottom edge)
  action: BuildingAction;
  /** for action 'enter': the interior zone and where you appear in it */
  to?: ZoneId; tx?: number; ty?: number;
  roof: string;
  wall: string;
}

export interface ExitDef {
  x: number; y: number; w: number; h: number;
  to: ZoneId; tx: number; ty: number;
  requires?: string;   // flag
  blockedNpc?: string; // npc that talks when blocked
}

export interface SpawnDef {
  x: number; y: number; w: number; h: number;
  count: number;
  pool: { sp: string; min: number; max: number; w: number }[];
}

export interface SearchDef {
  id: string;
  x: number; y: number;
  kind: 'scrap' | 'crate';
  loot: { item?: string; n?: number; credits?: number };
  questFlag?: string;
}

export interface BossDef {
  id: string;
  name: string;
  x: number; y: number;
  team: { sp: string; lv: number }[];
  hello: string;
  flag: string;        // set when defeated
}

export interface ZoneDef {
  id: ZoneId;
  name: string;
  subtitle: string;
  kind: 'town' | 'wild' | 'interior';
  w: number; h: number;
  seed: number;
  /** ground colors: base, variant, road, water */
  ground: [string, string, string, string];
  border: PropKind;
  dark: number;        // 0..1 how dark outside the player's light
  roads: { pts: [number, number][]; w: number }[];
  water?: { x: number; y: number; w: number; h: number }[];
  bridges?: { x: number; y: number; w: number; h: number }[];
  scatter: { kind: PropKind; density: number }[];
  props?: { kind: PropKind; x: number; y: number }[];
  buildings: BuildingDef[];
  exits: ExitDef[];
  npcs: NpcDef[];
  collectors: CollectorDef[];
  spawns: SpawnDef[];
  search: SearchDef[];
  boss?: BossDef;
  /** starter mechas on workbenches (shown until you pick one) */
  pedestals?: { sp: string; x: number; y: number }[];
  /** things you use: storage rack */
  stations?: { id: string; label: string; action: 'storage'; x: number; y: number }[];
  start: [number, number];
  /** level shown on the zone banner */
  levels?: string;
}

const L = (coat: string, accent: string, hat: Look['hat'] = 'none', big = false): Look => ({ coat, accent, hat, big });

export const ZONES: Record<ZoneId, ZoneDef> = {
  workshop: {
    id: 'workshop', name: "Uncle Bram's Workshop", subtitle: 'Ironhaven', kind: 'interior',
    w: 14, h: 11, seed: 5, dark: 0,
    ground: ['#3b2a1e', '#432f20', '#5a2e24', '#1d3346'],
    border: 'wall',
    roads: [{ pts: [[6, 5], [6, 9]], w: 2 }],
    scatter: [],
    props: [
      { kind: 'lamp', x: 2, y: 2 }, { kind: 'lamp', x: 11, y: 2 }, { kind: 'gear', x: 11, y: 7 },
      { kind: 'crate', x: 2, y: 7 }, { kind: 'barrel', x: 2, y: 8 }, { kind: 'barrel', x: 11, y: 8 },
    ],
    buildings: [],
    exits: [{ x: 6, y: 9, w: 2, h: 2, to: 'ironhaven', tx: 13, ty: 10, requires: 'has_starter', blockedNpc: 'bram' }],
    npcs: [
      { id: 'bram', name: 'Uncle Bram', role: 'Mechanic', x: 7, y: 3, look: L('#5a4636', '#ffb000', 'goggles', true) },
    ],
    pedestals: [{ sp: 'hearthling', x: 4, y: 5 }, { sp: 'tideling', x: 7, y: 5 }, { sp: 'sprouting', x: 10, y: 5 }],
    stations: [{ id: 'rack', label: 'Storage rack', action: 'storage', x: 3, y: 3 }],
    collectors: [],
    spawns: [],
    search: [],
    start: [7, 8],
  },
  ironhaven: {
    id: 'ironhaven', name: 'Ironhaven', subtitle: 'Foundry Village', kind: 'town',
    w: 34, h: 26, seed: 11, dark: 0.25,
    ground: ['#3a2f26', '#463829', '#6b5843', '#1d3346'],
    border: 'wall',
    roads: [
      { pts: [[3, 12], [33, 12]], w: 2 },
      { pts: [[5, 9], [5, 12]], w: 1 }, { pts: [[13, 9], [13, 12]], w: 1 }, { pts: [[21, 9], [21, 12]], w: 1 },
      { pts: [[10, 12], [10, 22]], w: 1 }, { pts: [[10, 22], [31, 22]], w: 1 },
      { pts: [[16, 21], [16, 22]], w: 1 }, { pts: [[28, 21], [28, 22]], w: 1 },
    ],
    scatter: [{ kind: 'barrel', density: 0.012 }, { kind: 'scrap', density: 0.01 }, { kind: 'deadtree', density: 0.008 }, { kind: 'crate', density: 0.008 }],
    props: [
      { kind: 'lamp', x: 9, y: 10 }, { kind: 'lamp', x: 18, y: 10 }, { kind: 'lamp', x: 25, y: 10 }, { kind: 'lamp', x: 31, y: 10 },
      { kind: 'lamp', x: 14, y: 23 }, { kind: 'lamp', x: 19, y: 23 }, { kind: 'gear', x: 8, y: 17 }, { kind: 'gear', x: 23, y: 15 }, { kind: 'stack', x: 26, y: 14 }, { kind: 'stack', x: 30, y: 14 },
    ],
    buildings: [
      { id: 'home', label: 'HOME', x: 3, y: 4, w: 5, h: 5, action: 'home', roof: '#5a2f22', wall: '#6d5a48' },
      { id: 'workshop', label: "UNCLE'S WORKSHOP", x: 10, y: 3, w: 7, h: 6, action: 'enter', to: 'workshop', tx: 7, ty: 8, roof: '#3b3b44', wall: '#5b4a3a' },
      { id: 'market', label: 'MARKET', x: 19, y: 4, w: 5, h: 5, action: 'shop', roof: '#6b4a1f', wall: '#5d4c3d' },
      { id: 'academy', label: 'FOUNDRY ACADEMY', x: 12, y: 15, w: 9, h: 6, action: 'tournament', roof: '#2e3a4a', wall: '#4d4a46' },
      { id: 'foundry', label: 'FOUNDRY', x: 25, y: 15, w: 7, h: 6, action: 'none', roof: '#2a2522', wall: '#3d3028' },
    ],
    exits: [{ x: 33, y: 11, w: 1, h: 3, to: 'scrapfields', tx: 2, ty: 15 }],
    npcs: [
      { id: 'odda', name: 'Odda', role: 'Grower', x: 8, y: 14, look: L('#3f5a33', '#c9a65a', 'hood') },
      { id: 'pell', name: 'Pell', role: 'Trader', x: 24, y: 13, look: L('#6b3a2a', '#e0c070', 'cap') },
      { id: 'ines', name: 'Registrar Ines', role: 'Foundry Cup', x: 18, y: 23, look: L('#2e3a4a', '#7fd6ff', 'none') },
    ],
    collectors: [],
    spawns: [],
    search: [],
    start: [5, 10],
  },

  scrapfields: {
    id: 'scrapfields', name: 'Scrap Fields', subtitle: 'Wilds · LV 2–7', kind: 'wild',
    w: 48, h: 34, seed: 23, dark: 0.55, levels: '2–7',
    ground: ['#2f2a24', '#3a3128', '#55473a', '#1b2b33'],
    border: 'scrap',
    roads: [{ pts: [[0, 15], [10, 15], [16, 10], [26, 12], [32, 20], [40, 18], [47, 17]], w: 2 }],
    water: [{ x: 18, y: 22, w: 7, h: 5 }],
    scatter: [{ kind: 'scrap', density: 0.05 }, { kind: 'deadtree', density: 0.02 }, { kind: 'rock', density: 0.025 }, { kind: 'barrel', density: 0.01 }],
    props: [{ kind: 'gear', x: 30, y: 6 }, { kind: 'gear', x: 9, y: 26 }],
    buildings: [],
    exits: [
      { x: 0, y: 14, w: 1, h: 3, to: 'ironhaven', tx: 31, ty: 12 },
      { x: 47, y: 16, w: 1, h: 3, to: 'stormroad', tx: 2, ty: 14, requires: 'gate_pass', blockedNpc: 'holt' },
    ],
    npcs: [{ id: 'holt', name: 'Warden Holt', role: 'Smelter’s Gate', x: 45, y: 15, look: L('#3d4452', '#ffb000', 'helmet', true) }],
    collectors: [
      { id: 'c_vey', name: 'Vey Pelt', title: 'Scrap Collector', x: 14, y: 13, sight: 4, team: [{ sp: 'scrap_grunt', lv: 4 }], hello: 'Fresh Operator? Let’s see that core.', lose: 'Huh. Uncle Bram teaches well.', reward: 120, look: L('#4b3b2b', '#a0a0a0', 'cap') },
      { id: 'c_mira', name: 'Mira Sol', title: 'Junk Diver', x: 27, y: 15, sight: 4, team: [{ sp: 'rust_husk', lv: 4 }, { sp: 'feral_grub', lv: 5 }], hello: 'These fields are mine. Prove otherwise.', lose: 'Fine. Share the scrap.', reward: 180, look: L('#2f4a4a', '#7fd04b', 'hood') },
      { id: 'c_dorn', name: 'Dorn Ashe', title: 'Foundry Hand', x: 38, y: 20, sight: 5, team: [{ sp: 'iron_jack', lv: 5 }, { sp: 'pebble_kin', lv: 6 }], hello: 'Shift’s over. Time to fight.', lose: 'Back to the line, then.', reward: 260, look: L('#5a3a2a', '#ff7a2f', 'goggles') },
    ],
    spawns: [
      { x: 3, y: 3, w: 14, h: 9, count: 4, pool: [{ sp: 'rust_husk', min: 2, max: 4, w: 4 }, { sp: 'feral_grub', min: 2, max: 4, w: 4 }, { sp: 'scrap_grunt', min: 3, max: 4, w: 2 }] },
      { x: 3, y: 19, w: 14, h: 12, count: 4, pool: [{ sp: 'feral_grub', min: 3, max: 5, w: 4 }, { sp: 'mosspup', min: 4, max: 5, w: 1 }, { sp: 'brittle_charge', min: 3, max: 5, w: 3 }] },
      { x: 26, y: 2, w: 18, h: 9, count: 4, pool: [{ sp: 'iron_jack', min: 4, max: 6, w: 3 }, { sp: 'rivet_kin', min: 4, max: 6, w: 2 }, { sp: 'rust_husk', min: 4, max: 6, w: 3 }] },
      { x: 28, y: 23, w: 16, h: 9, count: 4, pool: [{ sp: 'pebble_kin', min: 5, max: 7, w: 3 }, { sp: 'scrap_knight', min: 6, max: 7, w: 1 }, { sp: 'brittle_charge', min: 5, max: 6, w: 2 }] },
    ],
    search: [
      { id: 's_sf1', x: 7, y: 6, kind: 'scrap', loot: { item: 'repair_kit', n: 1 } },
      { id: 's_sf2', x: 21, y: 6, kind: 'scrap', loot: { credits: 80 } },
      { id: 's_sf3', x: 12, y: 27, kind: 'scrap', loot: { item: 'bind_core', n: 1 } },
      { id: 's_sf4', x: 35, y: 9, kind: 'scrap', loot: { item: 'battery', n: 2 } },
      { id: 's_sf5', x: 33, y: 28, kind: 'scrap', loot: { credits: 150 } },
      { id: 'lost_crate', x: 43, y: 4, kind: 'crate', loot: { credits: 0 }, questFlag: 'found_crate' },
    ],
    start: [2, 15],
  },

  stormroad: {
    id: 'stormroad', name: 'Storm Road', subtitle: 'Wilds · LV 7–12', kind: 'wild',
    w: 52, h: 30, seed: 37, dark: 0.6, levels: '7–12',
    ground: ['#262a2c', '#2e3432', '#4a4c48', '#16283a'],
    border: 'cliff',
    roads: [{ pts: [[0, 14], [12, 14], [20, 8], [30, 10], [36, 15], [44, 15], [51, 14]], w: 2 }],
    water: [{ x: 34, y: 0, w: 3, h: 30 }],
    bridges: [{ x: 34, y: 13, w: 3, h: 4 }],
    scatter: [{ kind: 'rock', density: 0.035 }, { kind: 'pylon', density: 0.008 }, { kind: 'deadtree', density: 0.02 }, { kind: 'bush', density: 0.02 }],
    buildings: [],
    exits: [
      { x: 0, y: 13, w: 1, h: 3, to: 'scrapfields', tx: 45, ty: 17 },
      { x: 51, y: 13, w: 1, h: 3, to: 'voltspire', tx: 2, ty: 13 },
    ],
    npcs: [],
    collectors: [
      { id: 'c_tamsin', name: 'Tamsin Rook', title: 'Road Runner', x: 11, y: 12, sight: 5, team: [{ sp: 'voltrunner', lv: 8 }, { sp: 'sparkfly', lv: 8 }], hello: 'Storm Road toll. Pay in sparks.', lose: 'Toll waived. Go.', reward: 320, look: L('#3a3a22', '#ffe14a', 'goggles') },
      { id: 'c_gessa', name: 'Gessa Vane', title: 'Nature’s Own', x: 24, y: 20, sight: 4, team: [{ sp: 'thorncrawler', lv: 9 }, { sp: 'mosspup', lv: 9 }], hello: 'You smell like a foundry. Fight me.', lose: 'Grow what was broken, Operator.', reward: 360, look: L('#2f4a2a', '#9be06a', 'hood') },
      { id: 'c_kade', name: 'Kade Morrow', title: 'Elementalist', x: 43, y: 12, sight: 5, team: [{ sp: 'emberpup', lv: 8 }, { sp: 'brinekit', lv: 8 }, { sp: 'glassthorn', lv: 8 }], hello: 'The storm decides. Let it.', lose: 'The storm chose you. Today.', reward: 450, look: L('#4a2a2a', '#7fd6ff', 'hood') },
    ],
    spawns: [
      { x: 3, y: 2, w: 14, h: 9, count: 4, pool: [{ sp: 'voltrunner', min: 7, max: 9, w: 3 }, { sp: 'sparkfly', min: 7, max: 9, w: 3 }, { sp: 'digbug', min: 7, max: 8, w: 2 }] },
      { x: 3, y: 18, w: 26, h: 10, count: 5, pool: [{ sp: 'stone_jack', min: 8, max: 10, w: 3 }, { sp: 'thorncrawler', min: 8, max: 10, w: 3 }, { sp: 'conduit_pup', min: 8, max: 10, w: 2 }, { sp: 'storm_cur', min: 9, max: 10, w: 1 }] },
      { x: 38, y: 2, w: 12, h: 9, count: 3, pool: [{ sp: 'arc_marauder', min: 9, max: 11, w: 2 }, { sp: 'glassthorn', min: 9, max: 11, w: 2 }, { sp: 'voltrunner', min: 9, max: 11, w: 3 }] },
      { x: 38, y: 19, w: 12, h: 9, count: 3, pool: [{ sp: 'storm_cur', min: 9, max: 11, w: 2 }, { sp: 'thunder_owl', min: 10, max: 11, w: 1 }, { sp: 'digbug', min: 9, max: 11, w: 3 }] },
    ],
    search: [
      { id: 's_sr1', x: 8, y: 4, kind: 'crate', loot: { item: 'big_repair', n: 1 } },
      { id: 's_sr2', x: 22, y: 26, kind: 'scrap', loot: { item: 'overclock_core', n: 1 } },
      { id: 's_sr3', x: 46, y: 25, kind: 'crate', loot: { credits: 300 } },
      { id: 's_sr4', x: 41, y: 4, kind: 'scrap', loot: { item: 'revive_spark', n: 1 } },
    ],
    boss: { id: 'rust_tyrant', name: 'The Rust Tyrant', x: 32, y: 14, team: [{ sp: 'scrap_knight', lv: 10 }, { sp: 'steel_boar', lv: 11 }], hello: 'A feral war-frame blocks the bridge. Its core is screaming.', flag: 'tyrant_down' },
    start: [2, 14],
  },

  voltspire: {
    id: 'voltspire', name: 'Voltspire', subtitle: 'Storm Town', kind: 'town',
    w: 36, h: 28, seed: 53, dark: 0.35,
    ground: ['#2a2d33', '#323640', '#565a63', '#18283a'],
    border: 'wall',
    roads: [
      { pts: [[0, 13], [33, 13]], w: 2 },
      { pts: [[7, 9], [7, 13]], w: 1 }, { pts: [[17, 8], [17, 13]], w: 1 }, { pts: [[28, 9], [28, 13]], w: 1 },
      { pts: [[12, 13], [12, 22]], w: 1 }, { pts: [[22, 13], [22, 22]], w: 1 }, { pts: [[3, 22], [32, 22]], w: 1 },
      { pts: [[3, 13], [3, 22]], w: 1 }, { pts: [[32, 13], [32, 22]], w: 1 },
      { pts: [[8, 21], [8, 22]], w: 1 }, { pts: [[17, 21], [17, 22]], w: 1 }, { pts: [[27, 21], [27, 22]], w: 1 },
    ],
    scatter: [{ kind: 'barrel', density: 0.008 }, { kind: 'crate', density: 0.008 }],
    props: [
      { kind: 'pylon', x: 12, y: 11 }, { kind: 'pylon', x: 22, y: 11 }, { kind: 'pylon', x: 10, y: 15 }, { kind: 'pylon', x: 24, y: 15 },
      { kind: 'lamp', x: 4, y: 11 }, { kind: 'lamp', x: 31, y: 11 }, { kind: 'lamp', x: 30, y: 15 },
    ],
    buildings: [
      { id: 'clinic', label: 'PYLON CLINIC', x: 4, y: 4, w: 6, h: 5, action: 'clinic', roof: '#2a3b52', wall: '#4c5563' },
      { id: 'circuit', label: 'THE CIRCUIT', x: 13, y: 2, w: 9, h: 6, action: 'tournament', roof: '#3a2f52', wall: '#4b4b5a' },
      { id: 'vmarket', label: 'SPIRE MARKET', x: 25, y: 4, w: 6, h: 5, action: 'shop', roof: '#52432a', wall: '#55504a' },
      { id: 'h_nature', label: "NATURE'S OWN", x: 5, y: 17, w: 6, h: 4, action: 'none', roof: '#2f4a2a', wall: '#4a4a3a' },
      { id: 'h_elemental', label: 'ELEMENTALISTS', x: 14, y: 17, w: 6, h: 4, action: 'none', roof: '#4a2a2a', wall: '#4d4545' },
      { id: 'h_industrial', label: 'INDUSTRIALS', x: 24, y: 17, w: 6, h: 4, action: 'storage', roof: '#3a3f4a', wall: '#55555c' },
    ],
    exits: [{ x: 0, y: 12, w: 1, h: 3, to: 'stormroad', tx: 49, ty: 14 }],
    npcs: [
      { id: 'vasha', name: 'Vasha', role: 'Engineer', x: 11, y: 14, look: L('#3a3f4a', '#ffe14a', 'goggles') },
      { id: 'nim', name: 'Nim', role: 'Kid collector', x: 23, y: 14, look: L('#4a3a5a', '#ff9bd2', 'cap') },
      { id: 'oren', name: 'Oren Vale', role: 'Circuit Steward', x: 20, y: 9, look: L('#3a2f52', '#c896ff', 'none', true) },
      { id: 'sela', name: 'Sela', role: "Nature's Own", x: 9, y: 23, look: L('#2f4a2a', '#9be06a', 'hood') },
      { id: 'brask', name: 'Brask', role: 'Industrial', x: 28, y: 23, look: L('#3a3f4a', '#ffb000', 'helmet', true) },
      { id: 'yuna', name: 'Yuna', role: 'Elementalist', x: 18, y: 23, look: L('#4a2a2a', '#7fd6ff', 'hood') },
    ],
    collectors: [
      { id: 'c_ivo', name: 'Ivo Crane', title: 'Circuit Hopeful', x: 31, y: 19, sight: 0, team: [{ sp: 'conduit_pup', lv: 10 }, { sp: 'iron_jack', lv: 11 }], hello: 'Warm-up match before the Circuit?', lose: 'You’re ready. I’m not.', reward: 400, look: L('#3a3a4a', '#ffb000', 'cap') },
    ],
    spawns: [],
    search: [],
    start: [2, 13],
  },
};

export const ZONE_LIST = Object.values(ZONES);
