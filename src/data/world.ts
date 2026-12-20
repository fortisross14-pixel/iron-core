/**
 * WORLD — zones, people, rival collectors, wild spawns.
 * Maps are generated from these definitions (src/world/mapgen.ts), so moving a
 * building or a road is a one-number change here.
 */

export type ZoneId = 'workshop' | 'ironhaven' | 'scrapfields' | 'stormroad' | 'voltspire' | 'cinderpass' | 'emberbold' | 'magmaworks';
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
  /** the 'water' areas are lava: glowing, still impassable */
  lava?: boolean;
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
      { pts: [[0, 13], [35, 13]], w: 2 },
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
    exits: [
      { x: 0, y: 12, w: 1, h: 3, to: 'stormroad', tx: 49, ty: 14 },
      { x: 35, y: 12, w: 1, h: 3, to: 'cinderpass', tx: 2, ty: 15, requires: 'chapter1_done', blockedNpc: 'scout' },
    ],
    npcs: [
      { id: 'scout', name: 'Dane', role: 'Road Scout', x: 33, y: 11, look: L('#4a3a2a', '#ff9a3a', 'goggles') },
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

  // ================================================================ CHAPTER 2 — The Forge Heart
  cinderpass: {
    id: 'cinderpass', name: 'Cinder Pass', subtitle: 'Wilds · LV 12–16', kind: 'wild',
    w: 54, h: 32, seed: 61, dark: 0.6, levels: '12–16', lava: true,
    ground: ['#2b211d', '#352620', '#4f3a2c', '#5a1a08'],
    border: 'cliff',
    roads: [{ pts: [[0, 15], [10, 15], [18, 9], [28, 11], [34, 17], [44, 17], [53, 16]], w: 2 }],
    water: [{ x: 30, y: 0, w: 3, h: 32 }, { x: 40, y: 24, w: 6, h: 4 }, { x: 12, y: 25, w: 5, h: 3 }],
    bridges: [{ x: 30, y: 11, w: 3, h: 6 }],
    scatter: [{ kind: 'rock', density: 0.04 }, { kind: 'deadtree', density: 0.025 }, { kind: 'cliff', density: 0.008 }, { kind: 'scrap', density: 0.006 }],
    buildings: [],
    exits: [
      { x: 0, y: 14, w: 1, h: 3, to: 'voltspire', tx: 33, ty: 13 },
      { x: 53, y: 15, w: 1, h: 3, to: 'emberbold', tx: 2, ty: 14 },
    ],
    npcs: [],
    collectors: [
      { id: 'c_sora', name: 'Sora Vell', title: 'Ash Walker', x: 12, y: 13, sight: 5, team: [{ sp: 'smokebat', lv: 13 }, { sp: 'cinderboar', lv: 13 }], hello: 'Nobody crosses the ash without a fight.', lose: 'Fine. The ash lets you pass.', reward: 500, look: L('#4a2a1a', '#ff7a2f', 'hood') },
      { id: 'c_brann', name: 'Brann Coal', title: 'Vent Miner', x: 25, y: 21, sight: 4, team: [{ sp: 'loam_lurker', lv: 14 }, { sp: 'granite_boar', lv: 14 }], hello: 'These vents are my claim. Back off or fight.', lose: 'Dig your own vent next time.', reward: 550, look: L('#3a3028', '#c9a65a', 'helmet', true) },
      { id: 'c_wyn', name: 'Wyn Hale', title: 'Frost Hunter', x: 44, y: 14, sight: 5, team: [{ sp: 'frostpaw', lv: 14 }, { sp: 'rimewolf', lv: 15 }, { sp: 'icicle_drone', lv: 14 }], hello: 'Ice in a volcano. Rare. Like a good fight.', lose: 'Cold hands, warm heart. Go on.', reward: 650, look: L('#2a3a4a', '#9fe8ff', 'hood') },
    ],
    spawns: [
      { x: 3, y: 2, w: 14, h: 9, count: 4, pool: [{ sp: 'smokebat', min: 12, max: 13, w: 3 }, { sp: 'cinderboar', min: 12, max: 13, w: 3 }, { sp: 'forge_walker', min: 12, max: 14, w: 2 }] },
      { x: 3, y: 19, w: 24, h: 10, count: 5, pool: [{ sp: 'cinderboar', min: 12, max: 14, w: 3 }, { sp: 'frostpaw', min: 12, max: 14, w: 2 }, { sp: 'loam_lurker', min: 13, max: 14, w: 2 }, { sp: 'granite_boar', min: 13, max: 15, w: 1 }] },
      { x: 36, y: 2, w: 15, h: 10, count: 4, pool: [{ sp: 'magma_lizard', min: 13, max: 15, w: 3 }, { sp: 'forge_walker', min: 13, max: 15, w: 2 }, { sp: 'rimewolf', min: 14, max: 15, w: 2 }, { sp: 'smokebat', min: 13, max: 14, w: 2 }] },
      { x: 35, y: 21, w: 16, h: 9, count: 4, pool: [{ sp: 'furnace_hound', min: 14, max: 16, w: 2 }, { sp: 'magma_lizard', min: 14, max: 15, w: 2 }, { sp: 'icicle_drone', min: 14, max: 15, w: 2 }, { sp: 'granite_boar', min: 14, max: 16, w: 1 }] },
    ],
    search: [
      { id: 's_cp1', x: 8, y: 4, kind: 'crate', loot: { item: 'big_repair', n: 1 } },
      { id: 's_cp2', x: 22, y: 28, kind: 'scrap', loot: { item: 'flow_disk', n: 1 } },
      { id: 's_cp3', x: 48, y: 29, kind: 'crate', loot: { credits: 400 } },
      { id: 'lost_cart', x: 49, y: 4, kind: 'crate', loot: { credits: 0 }, questFlag: 'found_cart' },
    ],
    start: [2, 15],
  },

  emberbold: {
    id: 'emberbold', name: 'Emberbold', subtitle: 'Forge Town', kind: 'town',
    w: 36, h: 28, seed: 71, dark: 0.35,
    ground: ['#2e2420', '#362a23', '#5a4636', '#5a1a08'],
    border: 'wall',
    roads: [
      { pts: [[0, 14], [35, 14]], w: 2 },
      { pts: [[18, 0], [18, 14]], w: 2 },
      { pts: [[7, 9], [7, 14]], w: 1 }, { pts: [[26, 9], [26, 14]], w: 1 },
      { pts: [[3, 14], [3, 25]], w: 1 }, { pts: [[32, 14], [32, 25]], w: 1 }, { pts: [[3, 25], [32, 25]], w: 1 },
      { pts: [[7, 23], [7, 25]], w: 1 }, { pts: [[18, 24], [18, 25]], w: 1 }, { pts: [[29, 23], [29, 25]], w: 1 },
    ],
    scatter: [{ kind: 'barrel', density: 0.008 }, { kind: 'crate', density: 0.006 }],
    props: [
      { kind: 'stack', x: 12, y: 9 }, { kind: 'stack', x: 23, y: 10 }, { kind: 'gear', x: 33, y: 9 },
      { kind: 'lamp', x: 5, y: 12 }, { kind: 'lamp', x: 13, y: 12 }, { kind: 'lamp', x: 23, y: 16 }, { kind: 'lamp', x: 30, y: 12 },
      { kind: 'lamp', x: 16, y: 4 }, { kind: 'lamp', x: 20, y: 4 },
    ],
    buildings: [
      { id: 'eclinic', label: 'EMBER CLINIC', x: 4, y: 4, w: 6, h: 5, action: 'clinic', roof: '#5a2f22', wall: '#5d4c3d' },
      { id: 'forge_arena', label: 'FORGE ARENA', x: 22, y: 3, w: 9, h: 6, action: 'tournament', roof: '#4a2418', wall: '#4d4038' },
      { id: 'emarket', label: 'FORGE MARKET', x: 4, y: 18, w: 6, h: 5, action: 'shop', roof: '#6b4a1f', wall: '#5d4c3d' },
      { id: 'great_forge', label: 'THE GREAT FORGE', x: 13, y: 17, w: 10, h: 7, action: 'none', roof: '#2a2522', wall: '#3d3028' },
      { id: 'elodge', label: 'OPERATOR LODGE', x: 26, y: 18, w: 6, h: 5, action: 'storage', roof: '#3a3f4a', wall: '#55504a' },
    ],
    exits: [
      { x: 0, y: 13, w: 1, h: 3, to: 'cinderpass', tx: 51, ty: 16 },
      { x: 17, y: 0, w: 3, h: 1, to: 'magmaworks', tx: 20, ty: 27, requires: 'forge_pass', blockedNpc: 'rhea' },
    ],
    npcs: [
      { id: 'rhea', name: 'Forgemaster Rhea', role: 'Keeper of the Forge', x: 15, y: 3, look: L('#5a2a1a', '#ff9a3a', 'goggles', true) },
      { id: 'kiln', name: 'Registrar Kiln', role: 'Forge Cup', x: 27, y: 11, look: L('#3a2a2a', '#ffb000') },
      { id: 'ols', name: 'Ols', role: 'Vent Keeper', x: 10, y: 15, look: L('#4a3a28', '#ff7a2f', 'cap') },
      { id: 'dara', name: 'Dara', role: 'Coolant Smith', x: 24, y: 15, look: L('#2a3a44', '#9fe8ff', 'goggles') },
      { id: 'tobb', name: 'Tobb', role: 'Cart Driver', x: 33, y: 16, look: L('#5a4028', '#c9a65a', 'cap', true) },
      { id: 'pip', name: 'Pip', role: 'Kid collector', x: 29, y: 12, look: L('#5a2a3a', '#ffd24a', 'cap') },
    ],
    collectors: [],
    spawns: [],
    search: [],
    start: [2, 14],
  },

  magmaworks: {
    id: 'magmaworks', name: 'The Magmaworks', subtitle: 'Deep Forge · LV 16–20', kind: 'wild',
    w: 44, h: 30, seed: 83, dark: 0.75, levels: '16–20', lava: true,
    ground: ['#221a18', '#2b1f1a', '#3e2e24', '#5a1a08'],
    border: 'cliff',
    roads: [{ pts: [[20, 29], [20, 22], [10, 18], [12, 10], [22, 6], [32, 10], [34, 18]], w: 2 }],
    water: [{ x: 26, y: 0, w: 3, h: 30 }, { x: 3, y: 24, w: 6, h: 3 }, { x: 36, y: 24, w: 5, h: 4 }],
    bridges: [{ x: 26, y: 6, w: 3, h: 4 }],
    scatter: [{ kind: 'rock', density: 0.035 }, { kind: 'scrap', density: 0.012 }, { kind: 'gear', density: 0.004 }, { kind: 'cliff', density: 0.01 }],
    props: [{ kind: 'stack', x: 16, y: 25 }, { kind: 'stack', x: 6, y: 6 }, { kind: 'stack', x: 38, y: 4 }],
    buildings: [],
    exits: [{ x: 19, y: 29, w: 3, h: 1, to: 'emberbold', tx: 18, ty: 2 }],
    npcs: [],
    collectors: [
      { id: 't_kess', name: 'Kess Vardane', title: 'Your rival', x: 13, y: 12, sight: 5, team: [{ sp: 'dreamhound', lv: 17 }, { sp: 'solar_panther', lv: 18 }, { sp: 'frostbloom', lv: 18 }], hello: 'You too? The Heart is calling every core in Emberbold.', lose: 'Go. Whatever is down there, end it.', reward: 900, look: L('#2a2a3a', '#ff5fee', 'hood') },
      { id: 'c_vos', name: 'Vos Tarran', title: 'Slag Diver', x: 33, y: 6, sight: 4, team: [{ sp: 'warforge', lv: 18 }, { sp: 'cannon_squire', lv: 18 }], hello: 'The deep forge pays in steel. Or blood.', lose: 'Keep your steel. Earned it.', reward: 800, look: L('#3a3030', '#ff7a2f', 'helmet', true) },
    ],
    spawns: [
      { x: 4, y: 17, w: 12, h: 6, count: 4, pool: [{ sp: 'furnace_hound', min: 16, max: 17, w: 3 }, { sp: 'magma_lizard', min: 16, max: 17, w: 2 }, { sp: 'obsidian_ape', min: 17, max: 17, w: 1 }] },
      { x: 4, y: 2, w: 16, h: 6, count: 4, pool: [{ sp: 'pyre_serpent', min: 16, max: 18, w: 2 }, { sp: 'cannon_squire', min: 17, max: 18, w: 2 }, { sp: 'forge_walker', min: 16, max: 17, w: 2 }] },
      { x: 31, y: 1, w: 11, h: 6, count: 3, pool: [{ sp: 'warforge', min: 18, max: 19, w: 1 }, { sp: 'furnace_hound', min: 17, max: 18, w: 2 }, { sp: 'cinderboar', min: 17, max: 18, w: 2 }] },
      { x: 31, y: 20, w: 10, h: 4, count: 3, pool: [{ sp: 'obsidian_ape', min: 18, max: 19, w: 1 }, { sp: 'magma_lizard', min: 18, max: 18, w: 2 }, { sp: 'pyre_serpent', min: 18, max: 19, w: 2 }] },
    ],
    search: [
      { id: 's_mw1', x: 6, y: 10, kind: 'crate', loot: { item: 'surge_disk', n: 1 } },
      { id: 's_mw2', x: 40, y: 8, kind: 'scrap', loot: { item: 'revive_spark', n: 2 } },
      { id: 's_mw3', x: 11, y: 27, kind: 'crate', loot: { item: 'overclock_core', n: 1 } },
    ],
    boss: { id: 'slag_colossus', name: 'The Slag Colossus', x: 34, y: 15, team: [{ sp: 'golem_alpha', lv: 19 }, { sp: 'inferno_knight', lv: 20 }], hello: 'A giant of slag, the Forge Heart beating in its chest. Every feral core answers it.', flag: 'colossus_down' },
    start: [20, 27],
  },
};

export const ZONE_LIST = Object.values(ZONES);
