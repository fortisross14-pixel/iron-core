/**
 * EMBERBOLD — volcanic town. Fire-themed. Town-tier.
 *
 * Unlock: `world_opened` (the post-Apex "world opens" scene).
 *
 * CHANGES vs. original (see INTEGRATION.md):
 *   - Grind gates fixed. The originals waited on `ember_foothills_unlocked` /
 *     `ember_caldera_unlocked`, flags only the (unwired) Magma-Drake gate
 *     screen would have set, so both zones were permanently locked. Now the
 *     foothills open on arrival (`world_opened`) and the caldera opens after
 *     the Forge Cup (`emberbold_amateur_won`) — the same pattern every town
 *     uses, with the Magma Drake as the cup's top seed.
 *   - The two broken `fight_story` stubs (Drake-Hunter, Korin's Forge) are
 *     removed: all `fight_story` places route to the Krait-hardcoded gate
 *     screen. The Magma Drake is the Forge Cup's top seed; the Official
 *     gatekeeper role is the Official Test's fire/steel examiner.
 *   - Added the Elementalist enclave (fire is Elementalist-aligned).
 */

import type { Place } from './types';

export const EMBERBOLD_PLACES: Place[] = [
  {
    id: 'ember_square',
    cityId: 'emberbold',
    name: 'Emberbold Square',
    kind: 'story_place',
    shortDesc: 'Plaza carved into black volcanic stone.',
    desc: "The plaza is built on the rim of an old lava tube. Heat shimmers up from grates in the floor. To the north the caldera glows orange after dusk. Forges hum nonstop somewhere below your feet.",
    requires: { storyFlags: ['world_opened'] },
  },
  {
    id: 'ember_market',
    cityId: 'emberbold',
    name: 'Emberbold Forge-Market',
    kind: 'store',
    shortDesc: 'Forge-craft weapons. Heat-rated batteries.',
    desc: "Emberbold's forges produce some of the world's best fire-rated gear. The market stalls run on geothermal vents.",
    requires: { storyFlags: ['world_opened'] },
    inventory: {
      items: ['repair_kit', 'shield_cell', 'overclock', 'small_battery_kit', 'battery_kit', 'heavy_battery_kit'],
      weapons: ['iron_fist', 'rail_carbine', 'thunder_rod', 'ember_lance'],
      disks: ['stat_atk_2', 'stat_def_2', 'stat_spd_2', 'atk_disk_strike'],
      batteries: ['reinforced_cell', 'heavy_cell', 'industrial_cell'],
    },
    sellMultiplier: 0.55,
  },

  // ============ Grind zones ============
  {
    id: 'ember_foothills',
    cityId: 'emberbold',
    name: 'The Cinder Foothills',
    kind: 'grind_place',
    shortDesc: 'Beginner fire wilds, LV 5-10.',
    desc: 'Black slopes outside the eastern wall. Wild fire mechas wander among the cinder cones, mostly young or feral.',
    requires: { storyFlags: ['world_opened'] },
    spawnPool: [
      { modelId: 'emberpup',   minLevel: 5, maxLevel: 8 },
      { modelId: 'cinderboar', minLevel: 6, maxLevel: 9 },
      { modelId: 'smokebat',   minLevel: 7, maxLevel: 10 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'cracked_core'],
    diskDropChance: 0.15,
    diskPool: ['stat_atk_2', 'stat_spd_2'],
  },
  {
    id: 'ember_caldera',
    cityId: 'emberbold',
    name: 'The Caldera Rim',
    kind: 'grind_place',
    shortDesc: 'Higher-tier fire wilds, LV 10-16. Rares possible.',
    desc: 'The rim of the active caldera. The heat is unbearable for unprotected mechas, and the wild frames here are battle-hardened — they fight off the Magma Drake for territory.',
    requires: { storyFlags: ['emberbold_amateur_won'] },
    spawnPool: [
      { modelId: 'forge_walker',  minLevel: 10, maxLevel: 13 },
      { modelId: 'magma_lizard',  minLevel: 11, maxLevel: 14 },
      { modelId: 'furnace_hound', minLevel: 12, maxLevel: 15 },
      { modelId: 'flame_phoenix', minLevel: 14, maxLevel: 16 },
    ],
    materialPool: ['scrap_metal', 'cracked_core', 'cracked_core'],
    diskDropChance: 0.25,
    diskPool: ['stat_atk_2', 'stat_def_2', 'stat_spd_2', 'atk_disk_strike'],
  },

  // ============ Local tournaments ============
  {
    id: 'ember_tournament',
    cityId: 'emberbold',
    name: 'The Forge Arena',
    kind: 'tournament',
    shortDesc: 'Amateur, Official, Pro tournaments.',
    desc: 'A circular arena cut directly into volcanic rock. The amateur cup runs year-round; the rest open with your tier. The Magma Drake is said to be the toughest thing the amateur cup ever puts in the ring.',
    requires: { storyFlags: ['world_opened'] },
    tournamentIds: ['emberbold_amateur', 'emberbold_official', 'emberbold_pro'],
  },

  // ============ Faction enclave — Elementalist (fire-aligned) ============
  {
    id: 'ember_elemental',
    cityId: 'emberbold',
    name: 'The Ember Convergence',
    kind: 'faction_house',
    factionId: 'elementalists',
    shortDesc: 'Faction house · The Elementalists.',
    desc: "The Elementalists keep a forge-shrine on the southern slope, where fire is treated as a living thing to bargain with rather than burn. Members heal at the vents and grind the protected upper rim.",
    requires: { storyFlags: ['world_opened'] },
    challengeCoachIds: [],
    storeWeapons: ['ember_lance'],
    grindPool: [
      { modelId: 'magma_lizard',   minLevel: 11, maxLevel: 14 },
      { modelId: 'furnace_hound',  minLevel: 12, maxLevel: 15 },
      { modelId: 'inferno_knight', minLevel: 14, maxLevel: 17 },
    ],
  },
];
