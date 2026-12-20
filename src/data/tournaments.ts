import type { Look } from './world';

export interface Entrant {
  id: string;
  name: string;
  title: string;
  look: Look;
  team: { sp: string; lv: number }[];
}

export interface Tournament {
  id: string;
  name: string;
  host: string;            // building id
  teamSize: number;
  rounds: Entrant[];       // your opponents, in order (quarter, semi, final)
  field: string[];         // filler names for the bracket
  reward: number;
  rewardItems?: Record<string, number>;
  flag: string;
  repeatReward: number;
  minLevelHint: number;
}

const look = (coat: string, accent: string, hat: Look['hat'] = 'none'): Look => ({ coat, accent, hat });

export const TOURNAMENTS: Record<string, Tournament> = {
  foundry_cup: {
    id: 'foundry_cup', name: 'Foundry Cup', host: 'academy', teamSize: 3, minLevelHint: 6,
    rounds: [
      { id: 't_lark', name: 'Lark Osei', title: 'Apprentice', look: look('#4a3a2a', '#c9a65a', 'cap'), team: [{ sp: 'rust_husk', lv: 5 }, { sp: 'feral_grub', lv: 5 }] },
      { id: 't_bett', name: 'Bett Harrow', title: 'Smelter', look: look('#5a3a2a', '#ff7a2f', 'goggles'), team: [{ sp: 'scrap_grunt', lv: 6 }, { sp: 'iron_jack', lv: 6 }] },
      { id: 't_kess', name: 'Kess Vardane', title: 'Your rival', look: look('#2a2a3a', '#ff5fee', 'hood'), team: [{ sp: 'brittle_charge', lv: 6 }, { sp: 'pebble_kin', lv: 7 }, { sp: 'rivet_kin', lv: 7 }] },
    ],
    field: ['Tobin Ree', 'Ash Mallory', 'Juno Kett', 'Perrin Vosk', 'Dace Lumen'],
    reward: 500, rewardItems: { bind_core: 3 }, flag: 'won_foundry_cup', repeatReward: 150,
  },
  storm_circuit: {
    id: 'storm_circuit', name: 'Storm Circuit', host: 'circuit', teamSize: 3, minLevelHint: 12,
    rounds: [
      { id: 't_rho', name: 'Rho Atwell', title: 'Circuit Regular', look: look('#3a3a22', '#ffe14a', 'goggles'), team: [{ sp: 'sparkfly', lv: 12 }, { sp: 'stone_jack', lv: 12 }] },
      { id: 't_kess', name: 'Kess Vardane', title: 'Your rival', look: look('#2a2a3a', '#ff5fee', 'hood'), team: [{ sp: 'storm_cur', lv: 11 }, { sp: 'rockwarden', lv: 12 }, { sp: 'echoling', lv: 12 }] },
      { id: 't_lio', name: 'Lio Strand', title: 'Circuit Champion', look: look('#3a2f52', '#ffe14a', 'helmet'), team: [{ sp: 'arc_marauder', lv: 12 }, { sp: 'steel_boar', lv: 13 }, { sp: 'voltlord', lv: 12 }] },
    ],
    field: ['Mara Quill', 'Fen Holloway', 'Sasha Dren', 'Otto Brisk', 'Nell Carrow'],
    reward: 1500, rewardItems: { overclock_core: 2 }, flag: 'won_storm_circuit', repeatReward: 400,
  },
  forge_cup: {
    id: 'forge_cup', name: 'Forge Cup', host: 'forge_arena', teamSize: 3, minLevelHint: 16,
    rounds: [
      { id: 't_cole', name: 'Cole Ashby', title: 'Forge Apprentice', look: look('#4a2a1a', '#ff9a3a', 'cap'), team: [{ sp: 'forge_walker', lv: 15 }, { sp: 'cinderboar', lv: 15 }] },
      { id: 't_kess', name: 'Kess Vardane', title: 'Your rival', look: look('#2a2a3a', '#ff5fee', 'hood'), team: [{ sp: 'mindlance', lv: 16 }, { sp: 'solar_panther', lv: 16 }, { sp: 'frostbloom', lv: 17 }] },
      { id: 't_ignis', name: 'Ignis Varr', title: 'Forge Champion', look: look('#5a1a10', '#ffd24a', 'helmet'), team: [{ sp: 'furnace_hound', lv: 16 }, { sp: 'magma_lizard', lv: 17 }, { sp: 'helios_guard', lv: 17 }] },
    ],
    field: ['Bryn Hollow', 'Tess Embry', 'Gil Marrow', 'Ada Coalby', 'Ruk Fenn'],
    reward: 2500, rewardItems: { surge_disk: 1 }, flag: 'won_forge_cup', repeatReward: 600,
  },
};
