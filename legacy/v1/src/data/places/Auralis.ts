/**
 * AURALIS — mental city. Industrial high-science. Elite-tier crucible.
 * City-tier. Unlock: `pro_test_passed` (granted by the MFC Pro Test).
 *
 * The last city you reach. Quiet, glass-and-concrete, built on the one
 * pre-Sundering site whose machines never died. Mental wilds bypass armor,
 * which is exactly why they sit at the top of the curve.
 *
 * The Elite-tier "gatekeeper" Vesper Quiet-Mind is expressed as the lead
 * examiner of the MFC Elite Test (hosted at Hollowmere's MFC Tower) — see
 * data/tests.ts. Auralis itself hosts the Pro and Elite city cups and the
 * highest-level grind in the game.
 */

import type { Place } from './types';

export const AURALIS_PLACES: Place[] = [
  {
    id: 'aura_square',
    cityId: 'auralis',
    name: 'The Silent Concourse',
    kind: 'story_place',
    shortDesc: 'A plaza where no one speaks above a murmur.',
    desc: "Glass towers, swept concrete, and a quiet that gets into your teeth. Mental-frames drift past on errands no one explains, humming at the very edge of hearing. The Industrials built Auralis to study what the old world left behind. They are still studying it.",
    requires: { storyFlags: ['pro_test_passed'] },
  },
  {
    id: 'aura_market',
    cityId: 'auralis',
    name: 'The Research Exchange',
    kind: 'store',
    shortDesc: 'The best gear in the world, at a price.',
    desc: 'A climate-sealed hall under the central spire. Prototype disks, tournament-grade batteries, weapons that should not legally be on a shelf. If it exists, it is here, and it is expensive.',
    requires: { storyFlags: ['pro_test_passed'] },
    inventory: {
      items: ['repair_kit', 'shield_cell', 'overclock', 'heavy_battery_kit'],
      weapons: ['neural_emitter', 'cogwave_emitter', 'rail_carbine'],
      disks: ['stat_atk_2', 'stat_def_2', 'stat_spd_2', 'atk_disk_strike', 'atk_disk_spark'],
      batteries: ['heavy_cell', 'industrial_cell', 'tournament_cell'],
    },
    sellMultiplier: 0.6,
  },

  // ============ Grind zones ============
  {
    id: 'aura_labs',
    cityId: 'auralis',
    name: 'The Outer Labs',
    kind: 'grind_place',
    shortDesc: 'Mental wilds, LV 15-20.',
    desc: 'Decommissioned test wings where escaped mental-frames roam between the server stacks. They bypass armor, so a tank build wins you nothing here — you have to be faster than they can think.',
    requires: { storyFlags: ['pro_test_passed'] },
    spawnPool: [
      { modelId: 'mindless',  minLevel: 15, maxLevel: 18 },
      { modelId: 'echoling',  minLevel: 15, maxLevel: 18 },
      { modelId: 'daydream',  minLevel: 16, maxLevel: 20 },
    ],
    materialPool: ['copper_wire', 'copper_wire', 'cracked_core'],
    diskDropChance: 0.20,
    diskPool: ['stat_atk_2', 'stat_spd_2', 'atk_disk_spark'],
  },
  {
    id: 'aura_vault',
    cityId: 'auralis',
    name: 'The Psi Vault',
    kind: 'grind_place',
    shortDesc: 'High-tier mental + lightning wilds, LV 20-26. Rares possible.',
    desc: 'The sealed sub-levels, opened only to Elite-tier Operators. The oldest frames in the world are down here, and at least one of them — the so-called Oracle-Frame — is rumored to have been awake since before the Sundering.',
    requires: { storyFlags: ['auralis_pro_won'] },
    spawnPool: [
      { modelId: 'mindlance',  minLevel: 20, maxLevel: 22 },
      { modelId: 'thinker',    minLevel: 20, maxLevel: 22 },
      { modelId: 'oracle_jr',  minLevel: 21, maxLevel: 23 },
      { modelId: 'archivist',  minLevel: 22, maxLevel: 24 },
      { modelId: 'dreamhound', minLevel: 23, maxLevel: 25 },
      { modelId: 'void_walker', minLevel: 24, maxLevel: 26 },
    ],
    materialPool: ['copper_wire', 'copper_wire', 'cracked_core'],
    diskDropChance: 0.30,
    diskPool: ['stat_atk_2', 'stat_def_2', 'stat_spd_2', 'atk_disk_strike', 'atk_disk_spark'],
  },

  // ============ Tournaments — Pro & Elite only (no amateur at an Elite city) ============
  {
    id: 'aura_arena',
    cityId: 'auralis',
    name: 'The Quiet Arena',
    kind: 'tournament',
    shortDesc: 'Pro and Elite cups.',
    desc: "An arena with no crowd noise by design — the walls drink sound so the Operators can hear themselves think. Auralis runs no amateur cup; you do not get here without already being Professional.",
    requires: { storyFlags: ['pro_test_passed'] },
    tournamentIds: ['auralis_pro', 'auralis_elite'],
  },

  // ============ Faction house — Industrial high-science annex ============
  {
    id: 'aura_industrial',
    cityId: 'auralis',
    name: 'The Cogwork Institute',
    kind: 'faction_house',
    factionId: 'industrials',
    shortDesc: 'Faction annex · The Industrials (psi research).',
    desc: "The Industrials' research arm and their flagship beyond Hollowmere. Members get vault access and the only psi-grade weapons in circulation. The Institute decides which discoveries become products and which quietly disappear.",
    requires: { storyFlags: ['pro_test_passed'] },
    challengeCoachIds: [],
    storeWeapons: ['neural_emitter', 'cogwave_emitter'],
    grindPool: [
      { modelId: 'archivist',    minLevel: 22, maxLevel: 24 },
      { modelId: 'void_walker',  minLevel: 23, maxLevel: 25 },
      { modelId: 'oracle_alpha', minLevel: 24, maxLevel: 26 },
    ],
  },
];
