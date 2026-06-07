/**
 * THORNWELL — bio town. Nature's Own heartland. Town-tier.
 *
 * Unlock: `world_opened` (set by the post-Apex "world opens" scene; see
 *          data/storyExpansion.ts). All places gate on it.
 *
 * Structure (Mentor's-Loss motif, data-driven version):
 *   - Square, Market, faction house (Nature's Own bastion)
 *   - Two bio grind zones: Grove Edge (open on arrival) and the Deep Grove
 *     (gated on `thornwell_amateur_won` — i.e. you've proven yourself in the
 *     local cup, which is how the regional boss "Bramble Colossus" is
 *     expressed: it's the top seed of the amateur cup).
 *   - Amateur / Official / Pro cups at the Ring of Roots.
 *
 * All wild pools reuse existing dex ids (see data/models.ts). No new models.
 */

import type { Place } from './types';

export const THORNWELL_PLACES: Place[] = [
  {
    id: 'thorn_square',
    cityId: 'thornwell',
    name: 'The Heartwood',
    kind: 'story_place',
    shortDesc: 'A plaza grown into a living titan-oak.',
    desc: "The town center is a clearing under a single tree the size of a foundry. Its roots make the streets; its hollows make the homes. Bio-frames graze in the shade, half-machine, half-green. Nobody here raises their voice.",
    requires: { storyFlags: ['world_opened'] },
  },
  {
    id: 'thorn_market',
    cityId: 'thornwell',
    name: 'The Graft-Market',
    kind: 'store',
    shortDesc: 'Grown gear and healing supplies.',
    desc: "Stalls woven from living branches. Nature's Own don't sell much steel — but if you need to keep a frame alive between fights, this is the best market in the region.",
    requires: { storyFlags: ['world_opened'] },
    inventory: {
      items: ['repair_kit', 'shield_cell', 'small_battery_kit', 'battery_kit', 'heavy_battery_kit'],
      weapons: ['iron_fist', 'rootmaul'],
      disks: ['stat_def_1', 'stat_def_2', 'stat_spd_2', 'atk_disk_jab'],
      batteries: ['reinforced_cell', 'heavy_cell'],
    },
    sellMultiplier: 0.55,
  },

  // ============ Grind zones ============
  {
    id: 'thorn_grove_edge',
    cityId: 'thornwell',
    name: 'The Grove Edge',
    kind: 'grind_place',
    shortDesc: 'Beginner bio wilds, LV 6-11.',
    desc: 'The bright outer ring of the forest. Young bio-frames root here, healing off the damage they take — bring fire or steel or you will be here all day.',
    requires: { storyFlags: ['world_opened'] },
    spawnPool: [
      { modelId: 'pollen_one',  minLevel: 6,  maxLevel: 9 },
      { modelId: 'mosspup',     minLevel: 6,  maxLevel: 9 },
      { modelId: 'thorncrawler', minLevel: 7, maxLevel: 11 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'copper_wire'],
    diskDropChance: 0.15,
    diskPool: ['stat_def_1', 'stat_spd_2'],
  },
  {
    id: 'thorn_deep_grove',
    cityId: 'thornwell',
    name: 'The Deep Grove',
    kind: 'grind_place',
    shortDesc: 'Stronger bio + earth wilds, LV 11-17. Rares possible.',
    desc: 'Past the inner root-wall, where the canopy closes over and the light goes green. Older frames here — and the territory the Bramble Colossus is said to keep cleared by force.',
    requires: { storyFlags: ['thornwell_amateur_won'] },
    spawnPool: [
      { modelId: 'sap_serpent',  minLevel: 11, maxLevel: 14 },
      { modelId: 'rootbeast',    minLevel: 11, maxLevel: 14 },
      { modelId: 'spore_witch',  minLevel: 12, maxLevel: 15 },
      { modelId: 'bramble_lion', minLevel: 13, maxLevel: 16 },
      { modelId: 'fungal_kraken', minLevel: 14, maxLevel: 17 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'cracked_core'],
    diskDropChance: 0.25,
    diskPool: ['stat_def_2', 'stat_spd_2', 'atk_disk_strike'],
  },

  // ============ Tournaments ============
  {
    id: 'thorn_arena',
    cityId: 'thornwell',
    name: 'The Ring of Roots',
    kind: 'tournament',
    shortDesc: 'Amateur, Official, Pro cups.',
    desc: "A ring of packed earth inside a circle of standing trees. Nature's Own host quiet, honest tournaments here — no sponsors, no spectacle. The amateur cup runs year-round; the rest open with your tier.",
    requires: { storyFlags: ['world_opened'] },
    tournamentIds: ['thornwell_amateur', 'thornwell_official', 'thornwell_pro'],
  },

  // ============ Faction house — Nature's Own heartland ============
  {
    id: 'thorn_sanctum',
    cityId: 'thornwell',
    name: "Nature's Own Bastion",
    kind: 'faction_house',
    factionId: 'naturesOwn',
    shortDesc: "Faction heartland · Nature's Own.",
    desc: "The spiritual home of Nature's Own — a grove-temple at the base of the Heartwood. Members heal free here and grind the protected inner glades. Mother Ysolde tends the seedlings and watches who comes and goes.",
    requires: { storyFlags: ['world_opened'] },
    challengeCoachIds: [],
    storeWeapons: ['rootmaul', 'spore_caster'],
    grindPool: [
      { modelId: 'bramble_lion',  minLevel: 12, maxLevel: 16 },
      { modelId: 'fungal_kraken', minLevel: 13, maxLevel: 17 },
      { modelId: 'grovemother',   minLevel: 15, maxLevel: 18 },
    ],
  },
];
