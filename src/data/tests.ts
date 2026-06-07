/**
 * TIER TESTS — multi-fight events of kind 'tier_test'.
 *
 * Each Test promotes the player to the next tier on full completion.
 * Per-fight retryable. Lose a fight → just retry that one fight.
 * Once passed, the test is NOT re-enterable (you can't downgrade).
 *
 * Gates: defeated the prior tier's champion + reached the fame threshold.
 *
 * All three Tests host at `holl_officials` (the MFC Tower / Officials' Hall in
 * Hollowmere). The tier "gatekeepers" from the world bible (Marisol, Vesper)
 * are expressed as the lead examiner of each Test rather than as standalone
 * gate screens — see INTEGRATION.md for why.
 *
 * --------
 * EDITING:
 *   - To change fight order, levels, or rewards: edit the bracket below.
 *   - To change the rejection messages: edit `rejectionIfLowFame` / `rejectionIfFlagMissing`.
 */

import type { MultiFightEvent } from './multifight';

export const TIER_TESTS: Record<string, MultiFightEvent> = {
  official_test: {
    id: 'official_test',
    kind: 'tier_test',
    tier: 'official',
    name: 'Official Test',
    hostLocationId: 'holl_officials',
    desc: 'Three sanctioned bouts against Official Examiners. Pass all three to be registered as an Official trainer.',
    flavor: 'Held year-round at the MFC Tower in Hollowmere.',
    entry: 0,
    teamSize: 1,
    requires: {
      storyFlags: ['halloran_defeated'],
      // Raised to 700 now that the mid-game grind path ships (the town cups
      // between Apex and the Official Test give a real fame ramp).
      minFame: 700,
      rejectionIfFlagMissing: 'The receptionist looks you up and down. "We don\'t know your name yet. Come back when you do."',
      rejectionIfLowFame: 'The receptionist checks her ledger. "Seven hundred fame to sit the Official exam. Go make a name in the towns first."',
    },
    championFameBonus: 0,           // each fight already grants +100; no extra champion bonus
    championPrizeBonus: 2000,
    championFlag: 'official_test_passed',
    championTierUpgrade: 'official',
    championCityUnlock: 'saltgill', // passing Official opens the optional cove
    championSpeakerName: 'The Registrar',
    championSpeakerTitle: 'Mecha Fighting Club',
    championMedal: 'Official Registry Pin',
    championSpeech: "Registered. You\'re an Official trainer now, %PLAYER% — the circuit\'s yours to fight. Word of advice: there\'s a cove past the headland the maps don\'t bother with. Saltgill. Someone there might be worth your time, if you\'ve got the spine for it.",
    bracket: [
      { trainerId: 'ex_forge', oppLevel: 12, fameOnWin: 100, prizeOnWin: 500, xpOnWin: 200, subtitle: 'Examiner I · Fire/Steel · 900 fame' },
      { trainerId: 'ex_tide',  oppLevel: 12, fameOnWin: 100, prizeOnWin: 500, xpOnWin: 200, subtitle: 'Examiner II · Water/Bio · 950 fame' },
      { trainerId: 'ex_storm', oppLevel: 13, fameOnWin: 100, prizeOnWin: 500, xpOnWin: 200, subtitle: 'Examiner III · Lightning/Ice · 1000 fame' },
    ],
    retryablePerFight: true,
    reEnterable: false,
  },

  // ============================================================
  // PROFESSIONAL TEST — gate to Professional tier + unlocks Auralis
  // ============================================================
  mfc_pro_test: {
    id: 'mfc_pro_test',
    kind: 'tier_test',
    tier: 'professional',
    name: 'Professional Test',
    hostLocationId: 'holl_officials',
    desc: 'Four bouts of rising difficulty, gated by a Pro Gatekeeper. Pass all four to be registered Professional — and to earn passage to Auralis.',
    flavor: 'They stop letting you in here on reputation alone.',
    entry: 0,
    teamSize: 2,
    requires: {
      storyFlags: ['official_test_passed'],
      minFame: 5000,
      rejectionIfFlagMissing: 'The desk officer doesn\'t look up. "Officials only past this point. Pass the Official Test first."',
      rejectionIfLowFame: 'The desk officer taps the ledger. "Five thousand fame to sit the Pro exam. You\'re not there yet."',
    },
    championFameBonus: 0,
    championPrizeBonus: 8000,
    championFlag: 'pro_test_passed',
    championTierUpgrade: 'professional',
    championCityUnlock: 'auralis',  // Professional status opens the Silent City
    championSpeakerName: 'Marisol Deep-Water',
    championSpeakerTitle: 'Pro Gatekeeper',
    championMedal: 'Professional Registry Pin',
    championSpeech: "Four straight. I don\'t pass many, %PLAYER%. You\'re Professional now — and that means Auralis will open its doors to you. Cold city. Quiet city. The frames there get inside your head before they touch your armor. Go see what you\'re made of.",
    bracket: [
      { trainerId: 'gk_pro', oppLevel: 16, fameOnWin: 150, prizeOnWin: 1500, xpOnWin: 320, subtitle: 'Marisol Deep-Water · Pro Gatekeeper' },
      { trainerId: 'ex_pro_2', oppLevel: 18, fameOnWin: 150, prizeOnWin: 1700, xpOnWin: 350, subtitle: 'Pro Examiner · sustain specialist' },
      { trainerId: 'ex_pro_3', oppLevel: 19, fameOnWin: 150, prizeOnWin: 1900, xpOnWin: 380, subtitle: 'Pro Examiner · assault specialist' },
      { trainerId: 'ex_pro_4', oppLevel: 20, fameOnWin: 150, prizeOnWin: 2100, xpOnWin: 400, subtitle: 'Pro Examiner · the closer' },
    ],
    retryablePerFight: true,
    reEnterable: false,
  },

  // ============================================================
  // ELITE TEST — gate to Elite tier (top of the registry)
  // ============================================================
  mfc_elite_test: {
    id: 'mfc_elite_test',
    kind: 'tier_test',
    tier: 'elite',
    name: 'Elite Test',
    hostLocationId: 'holl_officials',
    desc: 'Five bouts at full team strength, gated by the Elite Gatekeeper. Pass to be registered Elite — the highest tier the MFC recognizes.',
    flavor: 'Beyond this exam there are only the presidents and the world rank.',
    entry: 0,
    teamSize: 3,
    requires: {
      storyFlags: ['pro_test_passed'],
      minFame: 20000,
      rejectionIfFlagMissing: 'The Elite warden studies you. "This exam is for Professionals. You are not one. Yet."',
      rejectionIfLowFame: 'The Elite warden studies you. "Twenty thousand fame to be considered for Elite. Come back when the world knows you."',
    },
    championFameBonus: 0,
    championPrizeBonus: 25000,
    championFlag: 'elite_test_passed',
    championTierUpgrade: 'elite',
    championSpeakerName: 'Vesper Quiet-Mind',
    championSpeakerTitle: 'Elite Gatekeeper',
    championMedal: 'Elite Registry Pin',
    championSpeech: "I saw all five fights before you fought them, %PLAYER%. You won them anyway. That is the difference between a Professional and an Elite. The registry recognizes you at the highest tier it has. What\'s left is not a tier. It is a faction to lead, and a world to beat. Go.",
    bracket: [
      { trainerId: 'gk_elite', oppLevel: 24, fameOnWin: 200, prizeOnWin: 4000, xpOnWin: 460, subtitle: 'Vesper Quiet-Mind · Elite Gatekeeper' },
      { trainerId: 'ex_el_2', oppLevel: 25, fameOnWin: 200, prizeOnWin: 4500, xpOnWin: 480, subtitle: 'Elite Examiner · the wall' },
      { trainerId: 'ex_el_3', oppLevel: 26, fameOnWin: 200, prizeOnWin: 5000, xpOnWin: 500, subtitle: 'Elite Examiner · the blade' },
      { trainerId: 'ex_el_4', oppLevel: 27, fameOnWin: 200, prizeOnWin: 5500, xpOnWin: 520, subtitle: 'Elite Examiner · the storm' },
      { trainerId: 'ex_el_5', oppLevel: 28, fameOnWin: 200, prizeOnWin: 6000, xpOnWin: 560, subtitle: 'Elite Examiner · the champion-in-waiting' },
    ],
    retryablePerFight: true,
    reEnterable: false,
  },
};

export const TIER_TEST_LIST = Object.values(TIER_TESTS);
