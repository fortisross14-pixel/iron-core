/**
 * CAIRNMARK — earth town. The Industrial⇄Nature's Own land-rights flashpoint.
 * Town-tier. Unlock: `world_opened`.
 *
 * Cairnmark is physically split: Industrial machinery in the lower quarry,
 * a Nature's Own holdout on the upper terraces. BOTH factions keep a house
 * here, so the player's chosen colors decide who greets them warmly.
 *
 * Earth wilds are tanks — this is where players learn to out-damage a wall.
 * Deep zone (Titan's Cut) gates on the local amateur cup win, whose top seed
 * is the wild "Quarry Titan."
 */

import type { Place } from './types';

export const CAIRNMARK_PLACES: Place[] = [
  {
    id: 'cairn_square',
    cityId: 'cairnmark',
    name: 'The Split Terrace',
    kind: 'story_place',
    shortDesc: 'The dividing line of a town at war with itself.',
    desc: "Cairnmark is cut in two. Below: Industrial cranes, ore-trains, the smell of cut stone. Above: terraced gardens the Nature's Own have held for two generations. The Split Terrace is the line between them, and everyone in town knows exactly which side they stand on.",
    requires: { storyFlags: ['world_opened'] },
  },
  {
    id: 'cairn_market',
    cityId: 'cairnmark',
    name: 'The Quarry Exchange',
    kind: 'store',
    shortDesc: 'Earth/steel gear, heavy batteries.',
    desc: 'A trading post wedged into the cliff face, neutral ground by old agreement. Heavy frames, heavy parts, heavy batteries. The merchants take no side and say less.',
    requires: { storyFlags: ['world_opened'] },
    inventory: {
      items: ['repair_kit', 'shield_cell', 'overclock', 'battery_kit', 'heavy_battery_kit'],
      weapons: ['iron_fist', 'earth_drill', 'sledge_arm'],
      disks: ['stat_atk_2', 'stat_def_2', 'atk_disk_strike'],
      batteries: ['reinforced_cell', 'heavy_cell', 'industrial_cell'],
    },
    sellMultiplier: 0.55,
  },

  // ============ Grind zones ============
  {
    id: 'cairn_lower',
    cityId: 'cairnmark',
    name: 'The Lower Quarry',
    kind: 'grind_place',
    shortDesc: 'Beginner earth wilds, LV 7-12.',
    desc: 'The working pit. Loose earth-frames wander the spoil heaps and abandoned cuts — slow, armored, dependable. Good practice for learning to break a tank.',
    requires: { storyFlags: ['world_opened'] },
    spawnPool: [
      { modelId: 'pebble_kin', minLevel: 7,  maxLevel: 10 },
      { modelId: 'digbug',     minLevel: 7,  maxLevel: 10 },
      { modelId: 'stone_jack', minLevel: 8,  maxLevel: 12 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'copper_wire'],
    diskDropChance: 0.15,
    diskPool: ['stat_atk_2', 'stat_def_2'],
  },
  {
    id: 'cairn_deep',
    cityId: 'cairnmark',
    name: "The Titan's Cut",
    kind: 'grind_place',
    shortDesc: 'Stronger earth + steel wilds, LV 12-18. Rares possible.',
    desc: "The deepest gallery, abandoned when the Quarry Titan moved in. Battle-hardened frames hold the upper galleries against it; the rare alloy that started the whole war is still in these walls.",
    requires: { storyFlags: ['cairnmark_amateur_won'] },
    spawnPool: [
      { modelId: 'rockwarden',    minLevel: 12, maxLevel: 15 },
      { modelId: 'granite_boar',  minLevel: 12, maxLevel: 15 },
      { modelId: 'loam_lurker',   minLevel: 13, maxLevel: 16 },
      { modelId: 'obsidian_ape',  minLevel: 14, maxLevel: 17 },
      { modelId: 'geode_serpent', minLevel: 15, maxLevel: 18 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'cracked_core'],
    diskDropChance: 0.25,
    diskPool: ['stat_atk_2', 'stat_def_2', 'atk_disk_strike'],
  },

  // ============ Tournaments ============
  {
    id: 'cairn_arena',
    cityId: 'cairnmark',
    name: 'The Pit',
    kind: 'tournament',
    shortDesc: 'Amateur, Official, Pro cups.',
    desc: 'A natural amphitheatre at the bottom of the old quarry — the one place both factions agree to share. The acoustics are famous. The amateur cup runs year-round; the rest open with your tier.',
    requires: { storyFlags: ['world_opened'] },
    tournamentIds: ['cairnmark_amateur', 'cairnmark_official', 'cairnmark_pro'],
  },

  // ============ Faction houses — both factions contest this town ============
  {
    id: 'cairn_industrial',
    cityId: 'cairnmark',
    name: 'The Dig Authority',
    kind: 'faction_house',
    factionId: 'industrials',
    shortDesc: 'Faction house · The Industrials.',
    desc: 'A prefab steel office overlooking the lower quarry. Foreman Dace runs the dig and the Industrial recruitment desk from the same chair. Members grind the secured galleries and buy mining-grade gear at cost.',
    requires: { storyFlags: ['world_opened'] },
    challengeCoachIds: [],
    storeWeapons: ['factory_press', 'earth_drill'],
    grindPool: [
      { modelId: 'granite_boar', minLevel: 12, maxLevel: 15 },
      { modelId: 'obsidian_ape', minLevel: 13, maxLevel: 16 },
      { modelId: 'golem_alpha',  minLevel: 15, maxLevel: 18 },
    ],
  },
  {
    id: 'cairn_natures',
    cityId: 'cairnmark',
    name: 'The Upper Grove',
    kind: 'faction_house',
    factionId: 'naturesOwn',
    shortDesc: "Faction house · Nature's Own.",
    desc: "Old Brennan's terraced holdout above the quarry, green against all odds. He's held it longer than the Industrials have had a charter. Members heal here and grind the terrace wilds.",
    requires: { storyFlags: ['world_opened'] },
    challengeCoachIds: [],
    grindPool: [
      { modelId: 'loam_lurker',   minLevel: 12, maxLevel: 15 },
      { modelId: 'geode_serpent', minLevel: 13, maxLevel: 16 },
      { modelId: 'mountain_lord', minLevel: 15, maxLevel: 18 },
    ],
  },
];
