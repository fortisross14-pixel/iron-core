/**
 * TOURNAMENTS — multi-fight events of kind 'tournament'.
 *
 * Re-enterable. Lose on any fight → tournament ends; you keep fame and prize
 * from cleared rounds, but you'll need to start from R1 next time.
 *
 * (Tier tests are in tests.ts. Both use the same MultiFightEvent shape and
 * the same MultiFightEventView component.)
 *
 * EXPANSION NOTE: every cup below is selected for rendering by its
 * `hostLocationId` (the tournament-hall / officials-hall views filter on it).
 * The regional "boss" of each town (Magma Drake, Bramble Colossus, Quarry
 * Titan, Glacier Wyrm, Hollow Leviathan) is expressed as the top seed of that
 * town's amateur cup. Winning a town's amateur cup sets `<city>_amateur_won`,
 * which unlocks that town's deep grind zone.
 */

import type { MultiFightEvent } from './multifight';

export const TOURNAMENTS: Record<string, MultiFightEvent> = {
  // ============================================================
  // IRONHAVEN
  // ============================================================
  senior_cup: {
    id: 'senior_cup',
    kind: 'tournament',
    tier: 'amateur',
    name: 'Senior Cup',
    hostLocationId: 'iron_academy',
    desc: 'High school graduation tournament. Two rounds, escalating difficulty.',
    flavor: 'Held in the academy yard every spring.',
    entry: 0,
    teamSize: 1,
    requires: { storyFlags: ['academy_first_seen'] },
    championFameBonus: 5,
    championPrizeBonus: 150,
    championFlag: 'senior_cup_won',
    championSpeakerName: 'Principal Halward',
    championSpeakerTitle: 'Ironhaven Academy',
    championMedal: 'Senior Cup Medal',
    championSpeech: "I knew you had it in you. Every spring this town watches our seniors fight, and every spring most of them go back to the foundry. You won't. You belong out there — in the official circuit, on the inter-faction stage, maybe even the Ultimate Tournament one day. Make your school proud, %PLAYER%. Come back when you're champion of the world. We'll be watching.",
    bracket: [
      { trainerId: 'am_001', oppLevel: 1, fameOnWin: 1, prizeOnWin: 75,  xpOnWin: 60, subtitle: 'A nervous classmate' },
      { trainerId: 'am_005', oppLevel: 3, fameOnWin: 1, prizeOnWin: 125, xpOnWin: 90, subtitle: 'Last year\'s runner-up' },
    ],
    retryablePerFight: false,
    reEnterable: true,
  },

  // ============================================================
  // VOLTSPIRE (existing spine — unchanged)
  // ============================================================
  voltspire_bronze: {
    id: 'voltspire_bronze',
    kind: 'tournament',
    tier: 'amateur',
    name: 'Voltspire Bronze',
    hostLocationId: 'volt_tournament',
    desc: "Three rounds. The official circuit's entry event.",
    flavor: 'Storm-pylons hum over the arena.',
    entry: 200,
    teamSize: 2,
    requires: { storyFlags: ['krait_rematch_won'] },
    championFameBonus: 15,
    championPrizeBonus: 600,
    championFlag: 'voltspire_bronze_won',
    championMedal: 'Voltspire Bronze Medal',
    bracket: [
      { trainerId: 'am_006', oppLevel: 4, fameOnWin: 2, prizeOnWin: 200, xpOnWin: 100, subtitle: 'Junkyard regular' },
      { trainerId: 'am_013', oppLevel: 5, fameOnWin: 3, prizeOnWin: 300, xpOnWin: 120, subtitle: 'Convergence specialist' },
      { trainerId: 'am_020', oppLevel: 6, fameOnWin: 4, prizeOnWin: 400, xpOnWin: 140, subtitle: 'Defending Bronze champion' },
    ],
    retryablePerFight: false,
    reEnterable: true,
  },
  voltspire_apex: {
    id: 'voltspire_apex',
    kind: 'tournament',
    tier: 'amateur',
    name: 'Voltspire Apex Cup',
    hostLocationId: 'volt_tournament',
    desc: 'Regional amateur championship. The top three amateurs in the region. Win this and the Officials\' Hall will recognize you.',
    flavor: 'Standing-room only. The crowd is here to see Halloran.',
    entry: 500,
    teamSize: 2,
    requires: { storyFlags: ['voltspire_bronze_won'] },
    championFameBonus: 50,
    championPrizeBonus: 1500,
    championFlag: 'halloran_defeated',
    championCityUnlock: 'hollowmere',
    championMedal: 'Voltspire Apex Cup',
    bracket: [
      { trainerId: 'am_028', oppLevel: 7,  fameOnWin: 8,  prizeOnWin: 500,  xpOnWin: 180, subtitle: '#3 Amateur · 620 fame' },
      { trainerId: 'am_029', oppLevel: 8,  fameOnWin: 12, prizeOnWin: 700,  xpOnWin: 220, subtitle: '#2 Amateur · 720 fame' },
      { trainerId: 'am_030', oppLevel: 9,  fameOnWin: 20, prizeOnWin: 1000, xpOnWin: 280, subtitle: '#1 Amateur · 820 fame' },
    ],
    retryablePerFight: false,
    reEnterable: true,
  },
  voltspire_silver: {
    id: 'voltspire_silver',
    kind: 'tournament',
    tier: 'official',
    name: 'Voltspire Silver',
    hostLocationId: 'volt_tournament',
    desc: 'Official-tier circuit event. Three rounds, sanctioned opponents.',
    flavor: 'For Officials only. Don\'t come here without your registry pin.',
    entry: 1000,
    teamSize: 2,
    requires: { storyFlags: ['official_test_passed'] },
    championFameBonus: 60,
    championPrizeBonus: 3000,
    championFlag: 'voltspire_silver_won',
    championMedal: 'Voltspire Silver Medal',
    bracket: [
      { oppLevel: 14, fameOnWin: 12, prizeOnWin: 800,  xpOnWin: 250, subtitle: 'Official challenger I' },
      { oppLevel: 15, fameOnWin: 15, prizeOnWin: 1000, xpOnWin: 280, subtitle: 'Official challenger II' },
      { oppLevel: 16, fameOnWin: 18, prizeOnWin: 1200, xpOnWin: 300, subtitle: 'Silver defending champion' },
    ],
    retryablePerFight: false,
    reEnterable: true,
  },

  // ============================================================
  // EMBERBOLD (fire) — host: ember_tournament
  // ============================================================
  emberbold_amateur: {
    id: 'emberbold_amateur', kind: 'tournament', tier: 'amateur',
    name: 'The Forge Cup', hostLocationId: 'ember_tournament',
    desc: 'Emberbold\'s year-round amateur cup. Three rounds in a furnace.',
    flavor: 'The arena floor is warm enough to cook on.',
    entry: 250, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 30, championPrizeBonus: 900,
    championFlag: 'emberbold_amateur_won', championMedal: 'Forge Cup',
    bracket: [
      { oppLevel: 7,  fameOnWin: 4, prizeOnWin: 300, xpOnWin: 150, subtitle: 'Foothill drifter' },
      { oppLevel: 9,  fameOnWin: 6, prizeOnWin: 450, xpOnWin: 180, subtitle: 'Forge apprentice' },
      { trainerId: 'boss_drake', oppLevel: 11, fameOnWin: 12, prizeOnWin: 700, xpOnWin: 220, subtitle: 'The Magma Drake · feral fire apex' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  emberbold_official: {
    id: 'emberbold_official', kind: 'tournament', tier: 'official',
    name: 'The Ember Crown', hostLocationId: 'ember_tournament',
    desc: 'Official-tier fire circuit. Sanctioned, brutal, hot.',
    entry: 1000, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 60, championPrizeBonus: 3000,
    championFlag: 'emberbold_official_won', championMedal: 'Ember Crown',
    bracket: [
      { oppLevel: 13, fameOnWin: 12, prizeOnWin: 900,  xpOnWin: 260, subtitle: 'Official challenger I' },
      { oppLevel: 15, fameOnWin: 15, prizeOnWin: 1100, xpOnWin: 290, subtitle: 'Official challenger II' },
      { oppLevel: 17, fameOnWin: 20, prizeOnWin: 1400, xpOnWin: 320, subtitle: 'Crown defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  emberbold_pro: {
    id: 'emberbold_pro', kind: 'tournament', tier: 'professional',
    name: 'The Caldera Open', hostLocationId: 'ember_tournament',
    desc: 'Professional-tier event on the caldera rim.',
    entry: 2500, teamSize: 3, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 150, championPrizeBonus: 8000,
    championFlag: 'emberbold_pro_won', championMedal: 'Caldera Open',
    bracket: [
      { oppLevel: 18, fameOnWin: 30, prizeOnWin: 2000, xpOnWin: 400, subtitle: 'Pro challenger I' },
      { oppLevel: 20, fameOnWin: 40, prizeOnWin: 2600, xpOnWin: 440, subtitle: 'Pro challenger II' },
      { oppLevel: 22, fameOnWin: 55, prizeOnWin: 3400, xpOnWin: 480, subtitle: 'Open defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },

  // ============================================================
  // THORNWELL (bio) — host: thorn_arena
  // ============================================================
  thornwell_amateur: {
    id: 'thornwell_amateur', kind: 'tournament', tier: 'amateur',
    name: 'The Greenfast', hostLocationId: 'thorn_arena',
    desc: "Nature's Own amateur cup. Quiet, honest, and harder than it looks.",
    flavor: 'No sponsors. No spectacle. Just the ring of roots.',
    entry: 250, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 30, championPrizeBonus: 900,
    championFlag: 'thornwell_amateur_won', championMedal: 'Greenfast Wreath',
    bracket: [
      { oppLevel: 7,  fameOnWin: 4, prizeOnWin: 300, xpOnWin: 150, subtitle: 'Grove tender' },
      { oppLevel: 9,  fameOnWin: 6, prizeOnWin: 450, xpOnWin: 180, subtitle: "Nature's Own initiate" },
      { trainerId: 'boss_bramble', oppLevel: 12, fameOnWin: 12, prizeOnWin: 700, xpOnWin: 220, subtitle: 'The Bramble Colossus · feral bio apex' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  thornwell_official: {
    id: 'thornwell_official', kind: 'tournament', tier: 'official',
    name: 'The Solstice Rite', hostLocationId: 'thorn_arena',
    desc: 'Official-tier bio circuit, held at solstice.',
    entry: 1000, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 60, championPrizeBonus: 3000,
    championFlag: 'thornwell_official_won', championMedal: 'Solstice Rite',
    bracket: [
      { oppLevel: 13, fameOnWin: 12, prizeOnWin: 900,  xpOnWin: 260, subtitle: 'Official challenger I' },
      { oppLevel: 15, fameOnWin: 15, prizeOnWin: 1100, xpOnWin: 290, subtitle: 'Official challenger II' },
      { oppLevel: 17, fameOnWin: 20, prizeOnWin: 1400, xpOnWin: 320, subtitle: 'Rite defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  thornwell_pro: {
    id: 'thornwell_pro', kind: 'tournament', tier: 'professional',
    name: 'The Heartwood Trial', hostLocationId: 'thorn_arena',
    desc: 'Professional-tier event beneath the titan-oak.',
    entry: 2500, teamSize: 3, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 150, championPrizeBonus: 8000,
    championFlag: 'thornwell_pro_won', championMedal: 'Heartwood Trial',
    bracket: [
      { oppLevel: 18, fameOnWin: 30, prizeOnWin: 2000, xpOnWin: 400, subtitle: 'Pro challenger I' },
      { oppLevel: 20, fameOnWin: 40, prizeOnWin: 2600, xpOnWin: 440, subtitle: 'Pro challenger II' },
      { oppLevel: 22, fameOnWin: 55, prizeOnWin: 3400, xpOnWin: 480, subtitle: 'Trial defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },

  // ============================================================
  // CAIRNMARK (earth) — host: cairn_arena
  // ============================================================
  cairnmark_amateur: {
    id: 'cairnmark_amateur', kind: 'tournament', tier: 'amateur',
    name: 'The Pit Cup', hostLocationId: 'cairn_arena',
    desc: 'The quarry amphitheatre amateur cup. The acoustics are famous.',
    flavor: 'Both factions in the stands. Nobody sitting together.',
    entry: 250, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 30, championPrizeBonus: 900,
    championFlag: 'cairnmark_amateur_won', championMedal: 'Pit Cup',
    bracket: [
      { oppLevel: 8,  fameOnWin: 4, prizeOnWin: 300, xpOnWin: 150, subtitle: 'Quarry hand' },
      { oppLevel: 10, fameOnWin: 6, prizeOnWin: 450, xpOnWin: 180, subtitle: 'Terrace defender' },
      { trainerId: 'boss_quarry', oppLevel: 12, fameOnWin: 12, prizeOnWin: 700, xpOnWin: 220, subtitle: 'The Quarry Titan · feral earth apex' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  cairnmark_official: {
    id: 'cairnmark_official', kind: 'tournament', tier: 'official',
    name: 'The Stoneward', hostLocationId: 'cairn_arena',
    desc: 'Official-tier earth circuit. A war of attrition by design.',
    entry: 1000, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 60, championPrizeBonus: 3000,
    championFlag: 'cairnmark_official_won', championMedal: 'Stoneward',
    bracket: [
      { oppLevel: 14, fameOnWin: 12, prizeOnWin: 900,  xpOnWin: 260, subtitle: 'Official challenger I' },
      { oppLevel: 16, fameOnWin: 15, prizeOnWin: 1100, xpOnWin: 290, subtitle: 'Official challenger II' },
      { oppLevel: 18, fameOnWin: 20, prizeOnWin: 1400, xpOnWin: 320, subtitle: 'Stoneward defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  cairnmark_pro: {
    id: 'cairnmark_pro', kind: 'tournament', tier: 'professional',
    name: 'The Deepcut Open', hostLocationId: 'cairn_arena',
    desc: 'Professional-tier event in the lowest gallery.',
    entry: 2500, teamSize: 3, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 150, championPrizeBonus: 8000,
    championFlag: 'cairnmark_pro_won', championMedal: 'Deepcut Open',
    bracket: [
      { oppLevel: 19, fameOnWin: 30, prizeOnWin: 2000, xpOnWin: 400, subtitle: 'Pro challenger I' },
      { oppLevel: 21, fameOnWin: 40, prizeOnWin: 2600, xpOnWin: 440, subtitle: 'Pro challenger II' },
      { oppLevel: 23, fameOnWin: 55, prizeOnWin: 3400, xpOnWin: 480, subtitle: 'Open defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },

  // ============================================================
  // RIMEFALL (ice) — host: rime_arena (+ Convergence at rime_convergence)
  // ============================================================
  rimefall_amateur: {
    id: 'rimefall_amateur', kind: 'tournament', tier: 'amateur',
    name: 'The Cold Cup', hostLocationId: 'rime_arena',
    desc: 'Amateur cup on black ice. The footing is half the fight.',
    flavor: 'The crowd loves a slip.',
    entry: 250, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 30, championPrizeBonus: 900,
    championFlag: 'rimefall_amateur_won', championMedal: 'Cold Cup',
    bracket: [
      { oppLevel: 9,  fameOnWin: 4, prizeOnWin: 300, xpOnWin: 150, subtitle: 'Caravan hand' },
      { oppLevel: 11, fameOnWin: 6, prizeOnWin: 450, xpOnWin: 180, subtitle: 'Snowfield runner' },
      { trainerId: 'boss_glacier', oppLevel: 13, fameOnWin: 12, prizeOnWin: 700, xpOnWin: 220, subtitle: 'The Glacier Wyrm · feral ice apex' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  rimefall_official: {
    id: 'rimefall_official', kind: 'tournament', tier: 'official',
    name: 'The Whiteout', hostLocationId: 'rime_arena',
    desc: 'Official-tier ice circuit. Visibility optional.',
    entry: 1000, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 60, championPrizeBonus: 3000,
    championFlag: 'rimefall_official_won', championMedal: 'Whiteout',
    bracket: [
      { oppLevel: 15, fameOnWin: 12, prizeOnWin: 900,  xpOnWin: 260, subtitle: 'Official challenger I' },
      { oppLevel: 17, fameOnWin: 15, prizeOnWin: 1100, xpOnWin: 290, subtitle: 'Official challenger II' },
      { oppLevel: 19, fameOnWin: 20, prizeOnWin: 1400, xpOnWin: 320, subtitle: 'Whiteout defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  rimefall_pro: {
    id: 'rimefall_pro', kind: 'tournament', tier: 'professional',
    name: 'The Glacier Open', hostLocationId: 'rime_arena',
    desc: 'Professional-tier event inside the glacier.',
    entry: 2500, teamSize: 3, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 150, championPrizeBonus: 8000,
    championFlag: 'rimefall_pro_won', championMedal: 'Glacier Open',
    bracket: [
      { oppLevel: 20, fameOnWin: 30, prizeOnWin: 2000, xpOnWin: 400, subtitle: 'Pro challenger I' },
      { oppLevel: 22, fameOnWin: 40, prizeOnWin: 2600, xpOnWin: 440, subtitle: 'Pro challenger II' },
      { oppLevel: 24, fameOnWin: 55, prizeOnWin: 3400, xpOnWin: 480, subtitle: 'Open defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  // The Convergence — non-MFC open cup hosted at the Elementalist grounds.
  rimefall_convergence: {
    id: 'rimefall_convergence', kind: 'tournament', tier: 'professional',
    name: 'The Convergence', hostLocationId: 'rime_convergence',
    desc: 'The one cup that bears no MFC seal. Fought the old way, on the open ice.',
    flavor: 'When the caravans are in, the storm decides.',
    entry: 1500, teamSize: 3, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 120, championPrizeBonus: 6000,
    championFlag: 'convergence_won', championMedal: 'Convergence Mark',
    bracket: [
      { oppLevel: 18, fameOnWin: 25, prizeOnWin: 1500, xpOnWin: 380, subtitle: 'A river-folk rider' },
      { oppLevel: 21, fameOnWin: 35, prizeOnWin: 2200, xpOnWin: 430, subtitle: 'A salt-miner of the caravans' },
      { oppLevel: 24, fameOnWin: 60, prizeOnWin: 3500, xpOnWin: 490, subtitle: 'The Convergence champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },

  // ============================================================
  // HOLLOWMERE (water) local cups — host: holl_tournament_local
  // ============================================================
  hollowmere_amateur: {
    id: 'hollowmere_amateur', kind: 'tournament', tier: 'amateur',
    name: 'The Harbor Cup', hostLocationId: 'holl_tournament_local',
    desc: 'The capital\'s amateur cup. Bigger crowd than any town event.',
    flavor: 'Ships in the bay sound their horns when the champion is crowned.',
    entry: 300, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 35, championPrizeBonus: 1000,
    championFlag: 'hollowmere_amateur_won', championMedal: 'Harbor Cup',
    bracket: [
      { oppLevel: 8,  fameOnWin: 5, prizeOnWin: 350, xpOnWin: 160, subtitle: 'Dockside hopeful' },
      { oppLevel: 10, fameOnWin: 7, prizeOnWin: 500, xpOnWin: 190, subtitle: 'Bay regular' },
      { trainerId: 'boss_leviathan', oppLevel: 12, fameOnWin: 14, prizeOnWin: 750, xpOnWin: 230, subtitle: 'The Hollow Leviathan · feral water apex' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  hollowmere_official: {
    id: 'hollowmere_official', kind: 'tournament', tier: 'official',
    name: 'The Tideline', hostLocationId: 'holl_tournament_local',
    desc: 'Official-tier coastal circuit.',
    entry: 1200, teamSize: 2, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 70, championPrizeBonus: 3500,
    championFlag: 'hollowmere_official_won', championMedal: 'Tideline',
    bracket: [
      { oppLevel: 14, fameOnWin: 14, prizeOnWin: 1000, xpOnWin: 270, subtitle: 'Official challenger I' },
      { oppLevel: 16, fameOnWin: 18, prizeOnWin: 1200, xpOnWin: 300, subtitle: 'Official challenger II' },
      { oppLevel: 18, fameOnWin: 24, prizeOnWin: 1500, xpOnWin: 330, subtitle: 'Tideline defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  hollowmere_pro: {
    id: 'hollowmere_pro', kind: 'tournament', tier: 'professional',
    name: 'The Deepwater Open', hostLocationId: 'holl_tournament_local',
    desc: 'Professional-tier event over the bay depths.',
    entry: 3000, teamSize: 3, requires: { storyFlags: ['world_opened'] },
    championFameBonus: 180, championPrizeBonus: 9000,
    championFlag: 'hollowmere_pro_won', championMedal: 'Deepwater Open',
    bracket: [
      { oppLevel: 20, fameOnWin: 35, prizeOnWin: 2400, xpOnWin: 420, subtitle: 'Pro challenger I' },
      { oppLevel: 22, fameOnWin: 45, prizeOnWin: 3000, xpOnWin: 460, subtitle: 'Pro challenger II' },
      { oppLevel: 24, fameOnWin: 60, prizeOnWin: 3800, xpOnWin: 500, subtitle: 'Open defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  hollowmere_elite: {
    id: 'hollowmere_elite', kind: 'tournament', tier: 'elite',
    name: 'The Capital Crown', hostLocationId: 'holl_tournament_local',
    desc: 'Elite-tier championship of the capital. The last cup before the MFC finals.',
    flavor: 'Broadcast to every city on the coast.',
    entry: 5000, teamSize: 3, requires: { storyFlags: ['elite_test_passed'] },
    championFameBonus: 400, championPrizeBonus: 20000,
    championFlag: 'capital_crown_won', championMedal: 'Capital Crown',
    bracket: [
      { oppLevel: 25, fameOnWin: 70,  prizeOnWin: 5000, xpOnWin: 520, subtitle: 'Elite challenger I' },
      { oppLevel: 27, fameOnWin: 100, prizeOnWin: 6500, xpOnWin: 560, subtitle: 'Elite challenger II' },
      { oppLevel: 28, fameOnWin: 140, prizeOnWin: 8500, xpOnWin: 600, subtitle: 'Crown defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },

  // ============================================================
  // AURALIS (mental) — host: aura_arena (Pro + Elite only)
  // ============================================================
  auralis_pro: {
    id: 'auralis_pro', kind: 'tournament', tier: 'professional',
    name: 'The Quiet Open', hostLocationId: 'aura_arena',
    desc: 'Professional-tier event in the soundless arena. Mental specialists abound.',
    entry: 3000, teamSize: 3, requires: { storyFlags: ['pro_test_passed'] },
    championFameBonus: 180, championPrizeBonus: 9000,
    championFlag: 'auralis_pro_won', championMedal: 'Quiet Open',
    bracket: [
      { oppLevel: 21, fameOnWin: 35, prizeOnWin: 2400, xpOnWin: 420, subtitle: 'Pro challenger I' },
      { oppLevel: 23, fameOnWin: 45, prizeOnWin: 3000, xpOnWin: 460, subtitle: 'Pro challenger II' },
      { oppLevel: 25, fameOnWin: 60, prizeOnWin: 3800, xpOnWin: 500, subtitle: 'Open defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },
  auralis_elite: {
    id: 'auralis_elite', kind: 'tournament', tier: 'elite',
    name: 'The Oracle Cup', hostLocationId: 'aura_arena',
    desc: 'Elite-tier event in the Psi Vault. The strongest field outside the MFC finals.',
    flavor: 'The frames here seem to know your move before you do.',
    entry: 5000, teamSize: 3, requires: { storyFlags: ['elite_test_passed'] },
    championFameBonus: 400, championPrizeBonus: 20000,
    championFlag: 'oracle_cup_won', championMedal: 'Oracle Cup',
    bracket: [
      { oppLevel: 26, fameOnWin: 75,  prizeOnWin: 5500, xpOnWin: 540, subtitle: 'Elite challenger I' },
      { oppLevel: 27, fameOnWin: 105, prizeOnWin: 7000, xpOnWin: 570, subtitle: 'Elite challenger II' },
      { oppLevel: 28, fameOnWin: 150, prizeOnWin: 9000, xpOnWin: 600, subtitle: 'Cup defending champion' },
    ],
    retryablePerFight: false, reEnterable: true,
  },

  // ============================================================
  // SALTGILL (optional) — Captain Maro's one-fight challenge
  // ============================================================
  saltgill_maro: {
    id: 'saltgill_maro', kind: 'tournament', tier: 'official',
    name: "Captain Maro's Challenge", hostLocationId: 'salt_maro',
    desc: 'One fight against a retired champion. Win to earn passage to the Tidepools, where the Tide Sovereign hunts.',
    flavor: '"You don\'t catch her. You earn the right to be near her."',
    entry: 0, teamSize: 3, requires: { storyFlags: ['official_test_passed'] },
    championFameBonus: 120, championPrizeBonus: 5000,
    championFlag: 'saltgill_maro_beaten', championMedal: "Maro's Respect",
    bracket: [
      { trainerId: 'maro', oppLevel: 18, fameOnWin: 60, prizeOnWin: 3000, xpOnWin: 450, subtitle: 'Captain Maro · retired MFC champion' },
    ],
    retryablePerFight: false, reEnterable: false,
  },

  // ============================================================
  // INTER-FACTION CHAMPIONSHIP (existing — unchanged)
  // ============================================================
  inter_faction: {
    id: 'inter_faction',
    kind: 'tournament',
    tier: 'elite',
    name: 'Inter-Faction Championship',
    hostLocationId: 'holl_officials',
    desc: 'Three fights against the presidents of the other three factions. Win to claim your faction as the dominant force.',
    flavor: 'The arena floor is sand. The crowds are bigger than any tournament you have seen.',
    entry: 5000,
    teamSize: 3,
    requires: { storyFlags: ['faction_president'] },
    championFameBonus: 500,
    championPrizeBonus: 25000,
    championFlag: 'inter_faction_won',
    championMedal: 'Inter-Faction Champion',
    bracket: [
      { trainerId: 'pres_naturesOwn',    oppLevel: 28, fameOnWin: 80,  prizeOnWin: 4000, xpOnWin: 400, subtitle: "Nature's Own President" },
      { trainerId: 'pres_elementalists', oppLevel: 28, fameOnWin: 100, prizeOnWin: 5000, xpOnWin: 450, subtitle: "Elementalist President" },
      { trainerId: 'pres_industrials',   oppLevel: 28, fameOnWin: 120, prizeOnWin: 6000, xpOnWin: 500, subtitle: 'Industrial President' },
    ],
    retryablePerFight: false,
    reEnterable: false,
  },

  // ============================================================
  // ULTIMATE TOURNAMENT (existing — unchanged)
  // ============================================================
  ultimate: {
    id: 'ultimate',
    kind: 'tournament',
    tier: 'elite',
    name: 'Ultimate Tournament',
    hostLocationId: 'holl_officials',
    desc: 'The world rank, top to bottom. Eight fights. The final is against the reigning champion.',
    flavor: 'Once a year. Broadcast everywhere. Only one trainer leaves with the title.',
    entry: 10000,
    teamSize: 3,
    requires: { storyFlags: ['inter_faction_won'] },
    championFameBonus: 5000,
    championPrizeBonus: 200000,
    championFlag: 'world_champion',
    championMedal: 'World Champion',
    bracket: [
      { trainerId: 'ult_1', oppLevel: 28, fameOnWin: 100, prizeOnWin: 3000,  xpOnWin: 400, subtitle: '#8 World Rank' },
      { trainerId: 'ult_2', oppLevel: 29, fameOnWin: 150, prizeOnWin: 4000,  xpOnWin: 420, subtitle: '#7 World Rank' },
      { trainerId: 'ult_3', oppLevel: 29, fameOnWin: 200, prizeOnWin: 5000,  xpOnWin: 440, subtitle: '#6 World Rank' },
      { trainerId: 'ult_4', oppLevel: 30, fameOnWin: 280, prizeOnWin: 6500,  xpOnWin: 460, subtitle: '#5 World Rank' },
      { trainerId: 'ult_5', oppLevel: 30, fameOnWin: 360, prizeOnWin: 8000,  xpOnWin: 480, subtitle: '#4 World Rank' },
      { trainerId: 'ult_6', oppLevel: 30, fameOnWin: 480, prizeOnWin: 10000, xpOnWin: 500, subtitle: '#3 World Rank' },
      { trainerId: 'ult_7', oppLevel: 30, fameOnWin: 640, prizeOnWin: 13000, xpOnWin: 520, subtitle: '#2 World Rank' },
      { trainerId: 'ult_8', oppLevel: 30, fameOnWin: 1000, prizeOnWin: 20000, xpOnWin: 600, subtitle: '#1 World Rank · CHAMPION' },
    ],
    retryablePerFight: false,
    reEnterable: false,
  },
};

export const TOURNAMENT_LIST = Object.values(TOURNAMENTS);
