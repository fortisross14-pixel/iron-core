/**
 * SALTGILL — optional water/ice village. Village-tier. Off the main spine.
 * Unlock: `official_test_passed` (granted by the MFC Official Test, so the
 *          legendary here can't be cheesed early).
 *
 * A near-abandoned cove past Hollowmere's headland. The retired MFC champion
 * Captain Maro lives here with one legendary frame. Beat his challenge and
 * the Tidepools open — the only place in the world the legendary water/ice
 * apex (PoseidonMk1, "the Tide Sovereign") can be found and captured through
 * the normal wild-capture flow.
 *
 * Maro's duel is expressed as a one-fight event (kind 'tournament') so it
 * runs through the proven tournament-hall path rather than the Krait-only
 * gate screen. See data/tournaments.ts → `saltgill_maro`.
 */

import type { Place } from './types';

export const SALTGILL_PLACES: Place[] = [
  {
    id: 'salt_dock',
    cityId: 'saltgill',
    name: 'The Empty Dock',
    kind: 'story_place',
    shortDesc: 'A cove the tide forgot.',
    desc: "Half the boats here are sunk at their moorings. Gulls, salt, and one lit window up the hill. They say a champion lives there — the real kind, from before the MFC put numbers on everything. He doesn't take students. He takes one good fight.",
    requires: { storyFlags: ['official_test_passed'] },
  },
  {
    id: 'salt_maro',
    cityId: 'saltgill',
    name: "Captain Maro's Challenge",
    kind: 'tournament',
    shortDesc: 'One fight. The old champion. No second chances at his table.',
    desc: "Maro's house is full of dead trophies and one living frame. \"You want the Sovereign's respect? You don't catch her. You earn the right to be near her. Beat me first.\" He says it kindly. He means it completely.",
    requires: { storyFlags: ['official_test_passed'] },
    tournamentIds: ['saltgill_maro'],
  },
  {
    id: 'salt_tidepools',
    cityId: 'saltgill',
    name: 'The Tidepools',
    kind: 'grind_place',
    shortDesc: 'Water + ice wilds, LV 12-18. The Tide Sovereign swims here.',
    desc: 'Once Maro nods you through, the cove opens up. Tidal flats and cold deep channels, the only place the two elements braid together. Somewhere in the deepest channel, the Sovereign hunts alone.',
    requires: { storyFlags: ['saltgill_maro_beaten'] },
    spawnPool: [
      { modelId: 'brinekit',       weight: 5, minLevel: 12, maxLevel: 14 },
      { modelId: 'reefling',       weight: 5, minLevel: 12, maxLevel: 14 },
      { modelId: 'frostpaw',       weight: 5, minLevel: 12, maxLevel: 14 },
      { modelId: 'riptide_runner', weight: 4, minLevel: 14, maxLevel: 16 },
      { modelId: 'bliz_serpent',   weight: 4, minLevel: 14, maxLevel: 16 },
      { modelId: 'abyss_walker',   weight: 3, minLevel: 15, maxLevel: 17 },
      { modelId: 'frostbloom',     weight: 3, minLevel: 16, maxLevel: 18 },
      // The legendary, very rare — capture via the normal KEEP-after-win flow.
      { modelId: 'poseidon_mk1',   weight: 1, minLevel: 18, maxLevel: 18 },
    ],
    materialPool: ['scrap_metal', 'salvaged_plate', 'cracked_core'],
    diskDropChance: 0.25,
    diskPool: ['stat_atk_2', 'stat_def_2', 'stat_spd_2'],
  },
];
