/**
 * COACHES — EXPANSION.
 *
 * Real Coach entries for the named opponents the world expansion introduces:
 *   boss_*   — the five regional wild apexes (top seed of each town's amateur cup)
 *   gk_pro   — Marisol Deep-Water, the Professional-tier gatekeeper (lead of the Pro Test)
 *   gk_elite — Vesper Quiet-Mind, the Elite-tier gatekeeper (lead of the Elite Test)
 *   ex_pro_* — the rest of the Professional Test examiners
 *   ex_el_*  — the rest of the Elite Test examiners
 *   maro     — Captain Maro, the retired champion in Saltgill
 *
 * Because a bracket fight with a `trainerId` builds its opponent slot-by-slot
 * from the coach's `team`, these team levels (not the bracket `oppLevel`) are
 * what actually set each fight's difficulty. They're tuned to match.
 *
 * MERGE: spread into ALL_TRAINERS — see INTEGRATION.md (one line in coaches.ts).
 */

import type { Trainer } from './coaches';

export const TRAINERS_EXPANSION: Record<string, Trainer> = {
  // ============================================================
  // REGIONAL BOSSES — top seed of each town's amateur cup (teamSize 2)
  // ============================================================
  boss_drake: {
    id: 'boss_drake', firstName: 'The Magma', surname: 'Drake',
    tier: 'amateur', fame: 700, homeCityId: 'emberbold',
    flavor: 'A feral fire apex that keeps the ash plains empty. The Forge Cup\'s final terror.',
    team: [{ modelId: 'ragnar_drake', level: 12 }, { modelId: 'magma_lizard', level: 11 }],
  },
  boss_bramble: {
    id: 'boss_bramble', firstName: 'The Bramble', surname: 'Colossus',
    tier: 'amateur', fame: 720, homeCityId: 'thornwell',
    flavor: 'A vast feral bio-frame that clears the Deep Grove by force. Heals as fast as you hurt it.',
    team: [{ modelId: 'bramble_lion', level: 13 }, { modelId: 'fungal_kraken', level: 12 }],
  },
  boss_quarry: {
    id: 'boss_quarry', firstName: 'The Quarry', surname: 'Titan',
    tier: 'amateur', fame: 720, homeCityId: 'cairnmark',
    flavor: 'A feral earth apex that moved into the lowest gallery and never left.',
    team: [{ modelId: 'mountain_lord', level: 13 }, { modelId: 'granite_boar', level: 12 }],
  },
  boss_glacier: {
    id: 'boss_glacier', firstName: 'The Glacier', surname: 'Wyrm',
    tier: 'amateur', fame: 740, homeCityId: 'rimefall',
    flavor: 'A feral ice apex that dens in the glacier heart. The cold is its weapon.',
    team: [{ modelId: 'frost_titan', level: 14 }, { modelId: 'glacier_ram', level: 13 }],
  },
  boss_leviathan: {
    id: 'boss_leviathan', firstName: 'The Hollow', surname: 'Leviathan',
    tier: 'amateur', fame: 760, homeCityId: 'hollowmere',
    flavor: 'A feral water apex that haunts the bay depths. Bigger than the boats that hunt it.',
    team: [{ modelId: 'leviathan_ii', level: 13 }, { modelId: 'storm_marlin', level: 12 }],
  },

  // ============================================================
  // PROFESSIONAL TEST — gatekeeper + examiners (teamSize 2)
  // ============================================================
  gk_pro: {
    id: 'gk_pro', firstName: 'Marisol', surname: 'Deep-Water',
    tier: 'professional', fame: 6000, homeCityId: 'hollowmere',
    flavor: 'The MFC Professional gatekeeper. Outlasts you, then drowns you. Passes almost no one.',
    team: [{ modelId: 'abyss_walker', level: 17 }, { modelId: 'storm_marlin', level: 16 }],
  },
  ex_pro_2: {
    id: 'ex_pro_2', firstName: 'Halden', surname: 'Frost',
    tier: 'professional', fame: 5200, homeCityId: 'hollowmere',
    flavor: 'Pro examiner. Sustain specialist — heals more than you can chip away.',
    team: [{ modelId: 'frostbloom', level: 18 }, { modelId: 'abyss_walker', level: 18 }],
  },
  ex_pro_3: {
    id: 'ex_pro_3', firstName: 'Rax', surname: 'Volt',
    tier: 'professional', fame: 5400, homeCityId: 'hollowmere',
    flavor: 'Pro examiner. Pure assault — ends fights before they start.',
    team: [{ modelId: 'inferno_knight', level: 19 }, { modelId: 'storm_lancer', level: 19 }],
  },
  ex_pro_4: {
    id: 'ex_pro_4', firstName: 'Iona', surname: 'Steelgrave',
    tier: 'professional', fame: 5600, homeCityId: 'hollowmere',
    flavor: 'Pro examiner. The closer — the last wall before Professional status.',
    team: [{ modelId: 'ironwolf', level: 20 }, { modelId: 'arc_titan', level: 20 }],
  },

  // ============================================================
  // ELITE TEST — gatekeeper + examiners (teamSize 3)
  // ============================================================
  gk_elite: {
    id: 'gk_elite', firstName: 'Vesper', surname: 'Quiet-Mind',
    tier: 'elite', fame: 21000, homeCityId: 'auralis',
    flavor: 'The MFC Elite gatekeeper. Sees your move before you make it. The last exam there is.',
    team: [{ modelId: 'oracle_alpha', level: 25 }, { modelId: 'void_walker', level: 24 }, { modelId: 'prime_mind', level: 24 }],
  },
  ex_el_2: {
    id: 'ex_el_2', firstName: 'Dorn', surname: 'Bastion',
    tier: 'elite', fame: 20200, homeCityId: 'hollowmere',
    flavor: 'Elite examiner. The wall — built to make a fight last until you make a mistake.',
    team: [{ modelId: 'bastion_xi', level: 25 }, { modelId: 'mountain_lord', level: 25 }, { modelId: 'frost_titan', level: 25 }],
  },
  ex_el_3: {
    id: 'ex_el_3', firstName: 'Sable', surname: 'Hollow',
    tier: 'elite', fame: 20500, homeCityId: 'hollowmere',
    flavor: 'Elite examiner. The blade — fast, precise, merciless.',
    team: [{ modelId: 'void_walker', level: 26 }, { modelId: 'dreamhound', level: 26 }, { modelId: 'iron_centaur', level: 26 }],
  },
  ex_el_4: {
    id: 'ex_el_4', firstName: 'Tovin', surname: 'Arc',
    tier: 'elite', fame: 20800, homeCityId: 'hollowmere',
    flavor: 'Elite examiner. The storm — overwhelms before you can set up.',
    team: [{ modelId: 'thunderbird', level: 27 }, { modelId: 'arc_titan', level: 27 }, { modelId: 'zeus_prime', level: 27 }],
  },
  ex_el_5: {
    id: 'ex_el_5', firstName: 'Cyra', surname: 'Vance',
    tier: 'elite', fame: 21500, homeCityId: 'hollowmere',
    flavor: 'Elite examiner. The champion-in-waiting — the final fight of the registry.',
    team: [{ modelId: 'ragnar_drake', level: 28 }, { modelId: 'juggernaut_a', level: 28 }, { modelId: 'prime_mind', level: 28 }],
  },

  // ============================================================
  // SALTGILL — Captain Maro (one fight, teamSize 3)
  // ============================================================
  maro: {
    id: 'maro', firstName: 'Captain', surname: 'Maro',
    tier: 'elite', fame: 16000, homeCityId: 'saltgill',
    flavor: 'A retired MFC champion from before the rankings. Lives alone with one legendary frame.',
    team: [{ modelId: 'poseidon_mk1', level: 18 }, { modelId: 'leviathan_ii', level: 18 }, { modelId: 'abyss_walker', level: 18 }],
  },
};
