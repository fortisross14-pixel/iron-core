/**
 * HOLLOWMERE — coastal trade city. Water-themed. MFC seat / capital / endgame.
 *
 * Unlock: `world_opened` (post-Apex "world opens" scene; storyExpansion.ts).
 *
 * CHANGES vs. original (see INTEGRATION.md):
 *   - The MFC Tower place id is now `holl_officials` (was `holl_mfc`). The
 *     tier Tests, Inter-Faction, and Ultimate all host at `holl_officials`
 *     and the legacy routing maps that id to the OfficialsHall view — so the
 *     Tower now actually renders the Tests. (Previously nothing did.)
 *   - Gate flags switched from the never-set `voltspire_amateur_won` to
 *     `world_opened`.
 *
 * Structure:
 *   - Square, Market, two water grind zones (basic + deep)
 *   - Local cups (amateur/official/pro/elite) at the Hollowmere Arena
 *   - The MFC Tower (holl_officials): Official/Pro/Elite Tests + Inter-Faction
 *     + Ultimate (all data-driven, hosted here)
 *   - Pro-tier gatekeeper (Marisol) — note: also represented as the lead
 *     examiner of the Pro Test (see data/tests.ts)
 *   - The three faction headquarters (presidents)
 */

import type { Place } from './types';

export const HOLLOWMERE_PLACES: Place[] = [
  {
    id: 'holl_square',
    cityId: 'hollowmere',
    name: 'Hollowmere Square',
    kind: 'story_place',
    shortDesc: 'Harbor plaza. Salt air. Trade banners.',
    desc: "The city plaza opens out onto the bay. Ships move on the water. The MFC tower stands at the harbor mouth like a lighthouse — everything in this city orbits around it.",
    requires: { storyFlags: ['world_opened'] },
  },
  {
    id: 'holl_market',
    cityId: 'hollowmere',
    name: 'Hollowmere Market',
    kind: 'store',
    shortDesc: 'Top-tier weapons, batteries, disks.',
    desc: 'A sprawling market that runs three city blocks. The best gear in the world, if you can afford it.',
    requires: { storyFlags: ['world_opened'] },
    inventory: {
      items: ['repair_kit', 'shield_cell', 'overclock', 'small_battery_kit', 'battery_kit', 'heavy_battery_kit'],
      weapons: ['iron_fist', 'rail_carbine', 'thunder_rod', 'tide_blaster', 'ember_lance'],
      disks: ['stat_atk_2', 'stat_def_2', 'stat_spd_2', 'atk_disk_jab', 'atk_disk_strike'],
      batteries: ['reinforced_cell', 'heavy_cell', 'industrial_cell', 'tournament_cell'],
    },
    sellMultiplier: 0.55,
  },

  // ============ Bay grind zones ============
  {
    id: 'holl_bay_shallows',
    cityId: 'hollowmere',
    name: 'The Bay Shallows',
    kind: 'grind_place',
    shortDesc: 'Beginner water wilds, LV 5-10.',
    desc: 'Tidal pools and low-water flats just outside the harbor. Wild water mechas wander in with the tide.',
    requires: { storyFlags: ['world_opened'] },
    spawnPool: [
      { modelId: 'shore_drone', minLevel: 5,  maxLevel: 8 },
      { modelId: 'brinekit',    minLevel: 6,  maxLevel: 9 },
      { modelId: 'reefling',    minLevel: 7,  maxLevel: 10 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'salvaged_plate'],
    diskDropChance: 0.15,
    diskPool: ['stat_atk_2', 'stat_def_2'],
  },
  {
    id: 'holl_bay_depths',
    cityId: 'hollowmere',
    name: 'The Bay Depths',
    kind: 'grind_place',
    shortDesc: 'Deep-water wilds, LV 10-16. Rares possible.',
    desc: 'Past the harbor mouth, where the bay floor drops. Bigger frames here, including rare deep-pressure hunters.',
    requires: { storyFlags: ['hollowmere_amateur_won'] },
    spawnPool: [
      { modelId: 'tidewall',       minLevel: 10, maxLevel: 13 },
      { modelId: 'riptide_runner', minLevel: 11, maxLevel: 14 },
      { modelId: 'hydra_jr',       minLevel: 12, maxLevel: 15 },
      { modelId: 'storm_marlin',   minLevel: 14, maxLevel: 16 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'cracked_core'],
    diskDropChance: 0.25,
    diskPool: ['stat_atk_2', 'stat_def_2', 'stat_spd_2', 'atk_disk_strike'],
  },

  // ============ MFC Tower (officials hall) ============
  // Renders the tier Tests + Inter-Faction + Ultimate, all hosted here.
  {
    id: 'holl_officials',
    cityId: 'hollowmere',
    name: 'The MFC Tower',
    kind: 'tournament',
    shortDesc: 'Mecha Fighting Club. Tier-up Tests + the world finals.',
    desc: 'A vast spire of concrete and glass at the harbor mouth. The Mecha Fighting Club registers every serious trainer in the world. Three tier gates wait at the entry desk: Official, Professional, Elite. Beyond them, the Inter-Faction Championship and, at the very top, the Ultimate Tournament.',
    requires: { storyFlags: ['world_opened'] },
    tournamentIds: ['official_test', 'mfc_pro_test', 'mfc_elite_test', 'inter_faction', 'ultimate'],
  },

  // ============ Local cups (open per-tier) ============
  {
    id: 'holl_tournament_local',
    cityId: 'hollowmere',
    name: 'Hollowmere Arena',
    kind: 'tournament',
    shortDesc: 'Local cups — amateur, official, pro, elite.',
    desc: 'A coastal arena overlooking the bay. Hollowmere\'s own circuit. The amateur cup runs year-round; the rest open with your tier.',
    requires: { storyFlags: ['world_opened'] },
    tournamentIds: ['hollowmere_amateur', 'hollowmere_official', 'hollowmere_pro', 'hollowmere_elite'],
  },

  // ============ Faction headquarters (presidents) ============
  {
    id: 'holl_natures',
    cityId: 'hollowmere',
    name: "Nature's Own Sanctum",
    kind: 'faction_house',
    factionId: 'naturesOwn',
    shortDesc: 'Faction HQ · Saren Greenwall.',
    desc: 'A grove-temple built into the cliffside above the harbor. Saren Greenwall is the world president of Nature\'s Own. He fights at elite tier.',
    requires: { storyFlags: ['world_opened'] },
    challengeCoachIds: [],
    presidentCoachId: 'pres_naturesOwn',
    factionTournamentIds: ['hollowmere_elite'],
  },
  {
    id: 'holl_elemental',
    cityId: 'hollowmere',
    name: 'The Elementalist Convergence',
    kind: 'faction_house',
    factionId: 'elementalists',
    shortDesc: 'Faction HQ · Karro Maelstrom.',
    desc: 'A circle of stone pillars on the outer bay. Karro Maelstrom — world president of the Elementalists — fights at elite tier.',
    requires: { storyFlags: ['world_opened'] },
    challengeCoachIds: [],
    presidentCoachId: 'pres_elementalists',
    factionTournamentIds: ['hollowmere_elite'],
  },
  {
    id: 'holl_industrial',
    cityId: 'hollowmere',
    name: 'The Industrial Tower',
    kind: 'faction_house',
    factionId: 'industrials',
    shortDesc: 'Faction HQ · Garrick Steelvein.',
    desc: 'A black skyscraper at the harbor. Garrick Steelvein — world president of the Industrials — fights at elite tier.',
    requires: { storyFlags: ['world_opened'] },
    challengeCoachIds: [],
    presidentCoachId: 'pres_industrials',
    factionTournamentIds: ['hollowmere_elite'],
  },
];
