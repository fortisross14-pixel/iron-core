/**
 * VOLTSPIRE — town places. Lightning-themed.
 *
 * Story flow (reconciled — see INTEGRATION.md):
 *   1. Arrive (`krait_rematch_won`) → Square, Market, 3 faction houses, the
 *      Outer Storm Fields, and the Circuit (amateur cup) all open.
 *   2. Grind the Outer Storm Fields → win Voltspire Bronze → the Inner Storm
 *      Fields open (`voltspire_bronze_won`).
 *   3. Win the Voltspire Apex Cup (top seed = Halloran, am_030) →
 *      `halloran_defeated` → re-enter the Square → the world opens.
 *   4. Affiliate with a faction at any of the three houses ("Consider
 *      Affiliation"). Official / Pro cups here are visible-but-tier-locked.
 *
 * CHANGES vs. original:
 *   - Both Storm Fields gated on `volt_lounge_intro_done`, which nothing set,
 *     so neither grind zone was reachable. Re-gated to `krait_rematch_won`
 *     (Outer) and `voltspire_bronze_won` (Inner).
 *   - `volt_tournament.tournamentIds` pointed at non-existent ids; corrected to
 *     the real cups (bronze/apex/silver). (The hall renders by hostLocationId,
 *     so this was cosmetic, but now it's accurate.)
 *   - Removed the two `fight_story` stubs (`volt_lounge`, `volt_gatekeeper`):
 *     all `fight_story` places route to the Krait-hardcoded gate screen, and
 *     the gatekeeper's gate flag `volt_factions_all_visited` was never produced.
 *     Faction joining is via the "Consider Affiliation" flow (unaffected);
 *     Halloran is the Apex Cup's #1 seed.
 *   - Fixed non-existent material ids (lightning_capacitor / rare_circuit).
 */

import type { Place } from './types';

export const VOLTSPIRE_PLACES: Place[] = [
  {
    id: 'volt_square',
    cityId: 'voltspire',
    name: 'Voltspire Square',
    kind: 'story_place',
    shortDesc: 'The plaza. All roads meet here.',
    desc: 'The city center. Storm pylons crackle overhead. Three faction houses ring the plaza, each with its banner snapping in the electric wind.',
    requires: { storyFlags: ['krait_rematch_won'] },
  },
  {
    id: 'volt_market',
    cityId: 'voltspire',
    name: 'Voltspire Market',
    kind: 'store',
    shortDesc: 'Bigger market. Better stock.',
    desc: 'Better selection than Ironhaven. Real weapons, rare disks, contract chips for new chassis.',
    requires: { storyFlags: ['krait_rematch_won'] },
    inventory: {
      items: ['repair_kit', 'shield_cell', 'overclock', 'small_battery_kit', 'battery_kit', 'heavy_battery_kit'],
      weapons: ['iron_fist', 'rail_carbine', 'thunder_rod'],
      disks: ['stat_atk_1', 'stat_def_1', 'stat_spd_1', 'stat_atk_2', 'atk_disk_jab', 'atk_disk_spark'],
      batteries: ['reinforced_cell', 'heavy_cell', 'industrial_cell'],
    },
    sellMultiplier: 0.5,
  },

  // ============ Faction houses — visit-able from arrival ============
  // Affiliate via "Consider Affiliation" (the faction_pick flow). Tell their
  // story; the choice is the player's whenever they're ready.
  {
    id: 'volt_natures',
    cityId: 'voltspire',
    name: "Nature's Own Grove",
    kind: 'faction_house',
    factionId: 'naturesOwn',
    shortDesc: "Faction house · Nature's Own.",
    desc: 'A walled garden inside the city. Old bio-frames graze in the back. The Grove-Keeper greets you warmly. "Sit. I\'ll tell you what we stand for. Hear the other two out as well — then, when you\'re ready, choose. We grow things slowly here. We can wait for you."',
    requires: { storyFlags: ['krait_rematch_won'] },
    challengeCoachIds: [],
  },
  {
    id: 'volt_elemental',
    cityId: 'voltspire',
    name: 'The Elementalist Camp',
    kind: 'faction_house',
    factionId: 'elementalists',
    shortDesc: 'Faction house · The Elementalists.',
    desc: 'A circle of wagons just inside the western wall. Smoke, water-pumps, salt-burned banners. Their spokesperson talks fast: "We\'re the wildest of the three, and proud of it. Don\'t sign with your head — sign with your gut. But hear the others first. No regrets in the Convergence."',
    requires: { storyFlags: ['krait_rematch_won'] },
    challengeCoachIds: [],
  },
  {
    id: 'volt_industrial',
    cityId: 'voltspire',
    name: 'The Industrial Hall',
    kind: 'faction_house',
    factionId: 'industrials',
    shortDesc: 'Faction house · The Industrials.',
    desc: 'A clean stone building with a brass door. A receptionist takes your name on a paper ledger. "The Industrials build the cities, the circuits, the MFC itself. Affiliate when you\'re certain — we keep our records, and our records keep us. Hear the other two out first; we don\'t want regrets either."',
    requires: { storyFlags: ['krait_rematch_won'] },
    challengeCoachIds: [],
  },

  // ============ Storm Fields — grind zones ============
  {
    id: 'volt_storm_fields_basic',
    cityId: 'voltspire',
    name: 'The Outer Storm Fields',
    kind: 'grind_place',
    shortDesc: 'Beginner lightning wilds, LV 3-5.',
    desc: 'Just past the eastern wall. Loose lightning mechas drift between the pylons, mostly young or damaged frames. Where every Voltspire trainer starts.',
    requires: { storyFlags: ['krait_rematch_won'] },
    spawnPool: [
      { modelId: 'brittle_charge', minLevel: 3, maxLevel: 5 },
      { modelId: 'sparkfly',       minLevel: 3, maxLevel: 5 },
      { modelId: 'conduit_pup',    minLevel: 3, maxLevel: 5 },
    ],
    materialPool: ['scrap_metal', 'copper_wire', 'salvaged_plate'],
    diskDropChance: 0.10,
    diskPool: ['stat_atk_1', 'stat_spd_1'],
  },
  {
    id: 'volt_storm_fields_deep',
    cityId: 'voltspire',
    name: 'The Inner Storm Fields',
    kind: 'grind_place',
    shortDesc: 'Stronger lightning wilds, LV 5-10. Rares possible. Opens after Bronze.',
    desc: 'Deeper into the pylon network where the air smells like ozone constantly. Bigger frames here, and rumors of rare hunter mechas that pack-hunt the lightning paths.',
    requires: { storyFlags: ['voltspire_bronze_won'] },
    spawnPool: [
      { modelId: 'storm_cur',    minLevel: 5, maxLevel: 8 },
      { modelId: 'arc_marauder', minLevel: 6, maxLevel: 9 },
      { modelId: 'thunder_owl',  minLevel: 7, maxLevel: 10 },
    ],
    materialPool: ['scrap_metal', 'copper_wire', 'cracked_core'],
    diskDropChance: 0.20,
    diskPool: ['stat_atk_2', 'stat_spd_2', 'atk_disk_spark'],
  },

  // ============ Tournament Hall ============
  {
    id: 'volt_tournament',
    cityId: 'voltspire',
    name: 'The Circuit',
    kind: 'tournament',
    shortDesc: 'Voltspire arena. Bronze, Apex, Silver.',
    desc: "The eastern hub of the lightning circuit. Storm-pylons hum directly over the arena floor. The Bronze and Apex amateur cups run year-round; the Silver (official) event opens when you've earned your tier.",
    requires: { storyFlags: ['krait_rematch_won'] },
    tournamentIds: ['voltspire_bronze', 'voltspire_apex', 'voltspire_silver'],
  },

  // ============ Bronze Champion's House ============
  {
    id: 'volt_champ_house',
    cityId: 'voltspire',
    name: "Renn's House",
    kind: 'story_place',
    shortDesc: "Bronze Champion's place. Free repairs, advice, intel.",
    desc: 'A modest house north of the square, with three lightning frames standing in the yard. Renn welcomes you in. "You earned this. Sit down. Let me top off your bots — on the house. Then we should talk. There\'s more cities than just this one, you know."',
    requires: { storyFlags: ['voltspire_amateur_won'] },
  },
];
