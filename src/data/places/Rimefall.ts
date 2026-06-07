/**
 * RIMEFALL — ice town. Elementalist frontier. Town-tier.
 * Unlock: `world_opened`.
 *
 * The northern edge of the map, where the Elementalist caravans winter over
 * and the roaming Convergence actually meets. Ice wilds slow your frames, so
 * speed builds struggle here — bring fire or steady water.
 *
 * Deep zone (Glacier Heart) gates on the local amateur cup win, whose top
 * seed is the wild "Glacier Wyrm." The Convergence Grounds double as the
 * Elementalist faction house and host a high-fame, non-MFC open cup.
 */

import type { Place } from './types';

export const RIMEFALL_PLACES: Place[] = [
  {
    id: 'rime_square',
    cityId: 'rimefall',
    name: 'The Frost Market Square',
    kind: 'story_place',
    shortDesc: 'Tents and sleds pitched on blue ice.',
    desc: "A market square that moves a little every year as the glacier creeps. Right now the Elementalist caravans are in: woodsmoke, salt, and the smell of hot metal quenched in snow. Everyone is wrapped to the eyes and nobody is in a hurry.",
    requires: { storyFlags: ['world_opened'] },
  },
  {
    id: 'rime_market',
    cityId: 'rimefall',
    name: 'The Caravan Market',
    kind: 'store',
    shortDesc: 'Cold-rated gear, heat items, batteries.',
    desc: 'A loose ring of caravan stalls that packs up at the first sign of a storm. Heat-cores to keep your frames from seizing, and the kind of disks that only get traded this far north.',
    requires: { storyFlags: ['world_opened'] },
    inventory: {
      items: ['repair_kit', 'shield_cell', 'overclock', 'battery_kit', 'heavy_battery_kit'],
      weapons: ['iron_fist', 'cryo_coil', 'rimecutter'],
      disks: ['stat_atk_2', 'stat_spd_2', 'atk_disk_strike'],
      batteries: ['reinforced_cell', 'heavy_cell', 'industrial_cell'],
    },
    sellMultiplier: 0.55,
  },

  // ============ Grind zones ============
  {
    id: 'rime_slopes',
    cityId: 'rimefall',
    name: 'The Snowfields',
    kind: 'grind_place',
    shortDesc: 'Beginner ice wilds, LV 8-13.',
    desc: 'The wind-scoured slopes above the town. Cold-runner frames pack-hunt here in the half-light. They slow you before they hit you — speed alone will not save you.',
    requires: { storyFlags: ['world_opened'] },
    spawnPool: [
      { modelId: 'glassthorn', minLevel: 8,  maxLevel: 11 },
      { modelId: 'frostpaw',   minLevel: 8,  maxLevel: 11 },
      { modelId: 'rimewolf',   minLevel: 9,  maxLevel: 13 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'salvaged_plate'],
    diskDropChance: 0.15,
    diskPool: ['stat_atk_2', 'stat_spd_2'],
  },
  {
    id: 'rime_glacier',
    cityId: 'rimefall',
    name: 'The Glacier Heart',
    kind: 'grind_place',
    shortDesc: 'Stronger ice + water wilds, LV 13-19. Rares possible.',
    desc: 'Deep inside the glacier, where the ice glows from within and the temperature would kill an unshielded frame. The Glacier Wyrm dens somewhere down here; everything else is built to survive next to it.',
    requires: { storyFlags: ['rimefall_amateur_won'] },
    spawnPool: [
      { modelId: 'frost_titan_jr', minLevel: 13, maxLevel: 16 },
      { modelId: 'bliz_serpent',   minLevel: 13, maxLevel: 16 },
      { modelId: 'glacier_ram',    minLevel: 14, maxLevel: 17 },
      { modelId: 'ice_archer',     minLevel: 15, maxLevel: 18 },
      { modelId: 'frostbloom',     minLevel: 16, maxLevel: 19 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'cracked_core'],
    diskDropChance: 0.25,
    diskPool: ['stat_atk_2', 'stat_def_2', 'stat_spd_2'],
  },

  // ============ Tournaments ============
  {
    id: 'rime_arena',
    cityId: 'rimefall',
    name: 'The Cold Circuit',
    kind: 'tournament',
    shortDesc: 'Amateur, Official, Pro cups.',
    desc: 'A rink of cleared black ice ringed by spectator sleds. The footing is treacherous and the crowd loves it. The amateur cup runs year-round; the rest open with your tier.',
    requires: { storyFlags: ['world_opened'] },
    tournamentIds: ['rimefall_amateur', 'rimefall_official', 'rimefall_pro'],
  },

  // ============ Faction house — Elementalist frontier + Convergence ============
  {
    id: 'rime_convergence',
    cityId: 'rimefall',
    name: 'The Convergence Grounds',
    kind: 'faction_house',
    factionId: 'elementalists',
    shortDesc: 'Faction house · The Elementalists (+ Convergence cup).',
    desc: "When the caravans are in, this frozen field is where the Elementalists call their Convergence — the one cup that bears no MFC seal. Members grind the storm-ice wilds and fight on the open ice, the old way. Karro's people set the terms; outsiders fight on invitation.",
    requires: { storyFlags: ['world_opened'] },
    challengeCoachIds: [],
    storeWeapons: ['cryo_coil'],
    grindPool: [
      { modelId: 'ice_archer',  minLevel: 14, maxLevel: 17 },
      { modelId: 'frostbloom',  minLevel: 15, maxLevel: 18 },
      { modelId: 'cryogon',     minLevel: 16, maxLevel: 19 },
    ],
    factionTournamentIds: ['rimefall_convergence'],
  },
];
