import type { ItemId } from './items';
import type { ZoneId } from './world';
import type { MechaType } from './types';

export type Goal =
  | { type: 'win_wild'; n: number; zone?: ZoneId; species?: string }
  | { type: 'capture'; n: number; ptype?: MechaType }
  | { type: 'flag'; flag: string }
  | { type: 'dex'; n: number };

export interface Quest {
  id: string;
  title: string;
  main: boolean;
  giver: string;            // npc id that turns it in
  where: string;            // short hint shown in the tracker
  desc: string;             // one line
  goal: Goal;
  reward: { credits?: number; items?: Partial<Record<ItemId, number>>; flags?: string[] };
  next?: string;            // main quest given right after turn-in
}

export const QUESTS: Record<string, Quest> = {
  q_fields: {
    id: 'q_fields', title: 'Into the Fields', main: true, giver: 'bram', where: 'Scrap Fields (east)',
    desc: 'Beat 3 wild mechas in the Scrap Fields.', goal: { type: 'win_wild', n: 3, zone: 'scrapfields' },
    reward: { credits: 100, items: { bind_core: 5 } }, next: 'q_bind',
  },
  q_bind: {
    id: 'q_bind', title: 'First Bind', main: true, giver: 'bram', where: 'Scrap Fields',
    desc: 'Weaken a wild mecha, then throw a Bind Core.', goal: { type: 'capture', n: 1 },
    reward: { items: { repair_kit: 3 } }, next: 'q_cup',
  },
  q_cup: {
    id: 'q_cup', title: 'The Foundry Cup', main: true, giver: 'ines', where: 'Foundry Academy',
    desc: 'Win the Foundry Cup. Holt only opens the gate for winners.', goal: { type: 'flag', flag: 'won_foundry_cup' },
    reward: { credits: 300, flags: ['gate_pass'] }, next: 'q_tyrant',
  },
  q_tyrant: {
    id: 'q_tyrant', title: 'The Rust Tyrant', main: true, giver: 'holt', where: 'Storm Road bridge',
    desc: 'Something feral holds the Storm Road bridge. Break it.', goal: { type: 'flag', flag: 'tyrant_down' },
    reward: { credits: 400, items: { big_repair: 2 } }, next: 'q_circuit',
  },
  q_circuit: {
    id: 'q_circuit', title: 'The Storm Circuit', main: true, giver: 'oren', where: 'Voltspire · The Circuit',
    desc: 'Win the Circuit and earn your MFC registration.', goal: { type: 'flag', flag: 'won_storm_circuit' },
    reward: { credits: 1000, flags: ['chapter1_done'] },
  },

  // ---------------------------------------------------------------- Chapter 2 — The Forge Heart
  q_ash: {
    id: 'q_ash', title: 'Ash on the Wind', main: true, giver: 'rhea', where: 'Cinder Pass → Emberbold (east of Voltspire)',
    desc: 'Cross the Cinder Pass and find Forgemaster Rhea in Emberbold.', goal: { type: 'flag', flag: 'reached_emberbold' },
    reward: { credits: 300 }, next: 'q_forgecup',
  },
  q_forgecup: {
    id: 'q_forgecup', title: 'The Forge Cup', main: true, giver: 'kiln', where: 'Emberbold · Forge Arena',
    desc: 'Win the Forge Cup. Rhea opens the deep gate only for champions.', goal: { type: 'flag', flag: 'won_forge_cup' },
    reward: { credits: 500, flags: ['forge_pass'] }, next: 'q_heart',
  },
  q_heart: {
    id: 'q_heart', title: 'The Forge Heart', main: true, giver: 'rhea', where: 'The Magmaworks (Emberbold north gate)',
    desc: 'Go down into the Magmaworks and silence what drives the ferals.', goal: { type: 'flag', flag: 'colossus_down' },
    reward: { credits: 1500, items: { big_repair: 3 }, flags: ['chapter2_done'] },
  },

  q_grubs: {
    id: 'q_grubs', title: 'Grub Problem', main: false, giver: 'odda', where: 'Scrap Fields',
    desc: 'Beat 4 Feral Grubs eating Odda’s seedlings.', goal: { type: 'win_wild', n: 4, species: 'feral_grub' },
    reward: { credits: 150, items: { repair_kit: 3 } },
  },
  q_crate: {
    id: 'q_crate', title: 'Lost Cargo', main: false, giver: 'pell', where: 'Scrap Fields (far north-east)',
    desc: 'Find Pell’s crate that fell off the cart.', goal: { type: 'flag', flag: 'found_crate' },
    reward: { credits: 300, items: { overclock_core: 1 } },
  },
  q_spark: {
    id: 'q_spark', title: 'Spark Hunt', main: false, giver: 'vasha', where: 'Storm Road',
    desc: 'Capture any Lightning mecha for Vasha’s tests.', goal: { type: 'capture', n: 1, ptype: 'lightning' },
    reward: { credits: 300, items: { battery: 4 } },
  },
  q_dex: {
    id: 'q_dex', title: 'Collector’s Pride', main: false, giver: 'nim', where: 'Anywhere',
    desc: 'Own 8 different species.', goal: { type: 'dex', n: 8 },
    reward: { items: { overclock_core: 2 } },
  },

  // Chapter 2 side quests
  q_vents: {
    id: 'q_vents', title: 'Hot Vents', main: false, giver: 'ols', where: 'Cinder Pass',
    desc: 'Beat 5 wild mechas around the Cinder Pass vents.', goal: { type: 'win_wild', n: 5, zone: 'cinderpass' },
    reward: { credits: 400, items: { battery: 3 } },
  },
  q_coolant: {
    id: 'q_coolant', title: 'Cold Core', main: false, giver: 'dara', where: 'Cinder Pass (ice pockets)',
    desc: 'Capture any Ice mecha. Dara needs its core for coolant.', goal: { type: 'capture', n: 1, ptype: 'ice' },
    reward: { credits: 500, items: { flow_disk: 1 } },
  },
  q_cart: {
    id: 'q_cart', title: 'The Ore Cart', main: false, giver: 'tobb', where: 'Cinder Pass (far north-east)',
    desc: 'Find Tobb’s ore cart, lost past the lava river.', goal: { type: 'flag', flag: 'found_cart' },
    reward: { credits: 600, items: { overclock_core: 1 } },
  },
  q_dex16: {
    id: 'q_dex16', title: 'Sixteen Cores', main: false, giver: 'pip', where: 'Anywhere',
    desc: 'Own 16 different species.', goal: { type: 'dex', n: 16 },
    reward: { items: { overclock_core: 2, surge_disk: 1 } },
  },
};

export const QUEST_LIST = Object.values(QUESTS);
