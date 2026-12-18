/**
 * MOVES — every mecha knows Strike plus up to three moves of its own type.
 * Learned automatically: tier 1 at LV1, tier 2 at LV5, tier 3 at LV10, tier 4 at LV16
 * (tier 4 replaces Strike, so a mecha never holds more than 4 moves).
 */
import type { MechaType } from './types';

export type StatusId = 'burn' | 'poison' | 'slow' | 'stun' | 'shred';

export interface Move {
  id: string;
  name: string;
  type: MechaType | 'physical';
  /** 0 = support move (heal / buff) */
  power: number;
  cost: number;          // energy
  accuracy: number;      // 0..1
  priority?: boolean;    // always goes first
  status?: { id: StatusId; chance: number };
  healPct?: number;      // heals self by % of max HP
  drain?: number;        // heals self by % of damage dealt
  pierce?: number;       // ignores this share of defense
  defUp?: boolean;       // raises own defense for 3 turns
  desc: string;
}

const m = (x: Move) => x;

export const MOVES: Record<string, Move> = {
  strike: m({ id: 'strike', name: 'Strike', type: 'physical', power: 18, cost: 0, accuracy: 0.98, desc: 'Free hit. Never runs dry.' }),

  ember_jab:    m({ id: 'ember_jab', name: 'Ember Jab', type: 'fire', power: 28, cost: 14, accuracy: 0.95, status: { id: 'burn', chance: 0.1 }, desc: 'Hot knuckle. May burn.' }),
  cinder_burst: m({ id: 'cinder_burst', name: 'Cinder Burst', type: 'fire', power: 42, cost: 22, accuracy: 0.9, status: { id: 'burn', chance: 0.3 }, desc: '30% burn.' }),
  flame_lance:  m({ id: 'flame_lance', name: 'Flame Lance', type: 'fire', power: 58, cost: 32, accuracy: 0.9, desc: 'Heavy fire thrust.' }),
  meltdown:     m({ id: 'meltdown', name: 'Meltdown', type: 'fire', power: 82, cost: 50, accuracy: 0.85, status: { id: 'burn', chance: 0.5 }, desc: 'Core overload. 50% burn.' }),

  water_jet:    m({ id: 'water_jet', name: 'Water Jet', type: 'water', power: 28, cost: 14, accuracy: 0.97, desc: 'Pressure blast.' }),
  coolant:      m({ id: 'coolant', name: 'Coolant Flush', type: 'water', power: 0, cost: 30, accuracy: 1, healPct: 0.25, desc: 'Heal 25%. Clears burns. Twice per fight.' }),
  tide_cannon:  m({ id: 'tide_cannon', name: 'Tide Cannon', type: 'water', power: 50, cost: 28, accuracy: 0.9, status: { id: 'slow', chance: 0.3 }, desc: '30% slow.' }),
  riptide:      m({ id: 'riptide', name: 'Riptide', type: 'water', power: 80, cost: 50, accuracy: 0.88, desc: 'Crushing wave.' }),

  spark:        m({ id: 'spark', name: 'Spark', type: 'lightning', power: 24, cost: 12, accuracy: 1, priority: true, desc: 'Always strikes first.' }),
  arc_bolt:     m({ id: 'arc_bolt', name: 'Arc Bolt', type: 'lightning', power: 40, cost: 22, accuracy: 0.92, status: { id: 'stun', chance: 0.2 }, desc: '20% stun.' }),
  thunderfork:  m({ id: 'thunderfork', name: 'Thunderfork', type: 'lightning', power: 56, cost: 32, accuracy: 0.9, desc: 'Split lightning.' }),
  storm_call:   m({ id: 'storm_call', name: 'Storm Call', type: 'lightning', power: 80, cost: 50, accuracy: 0.85, status: { id: 'stun', chance: 0.25 }, desc: 'Sky answers. 25% stun.' }),

  frost_jab:    m({ id: 'frost_jab', name: 'Frost Jab', type: 'ice', power: 26, cost: 14, accuracy: 0.97, status: { id: 'slow', chance: 0.2 }, desc: '20% slow.' }),
  frostbite:    m({ id: 'frostbite', name: 'Frostbite', type: 'ice', power: 40, cost: 22, accuracy: 0.92, status: { id: 'slow', chance: 0.4 }, desc: '40% slow.' }),
  ice_spear:    m({ id: 'ice_spear', name: 'Ice Spear', type: 'ice', power: 58, cost: 32, accuracy: 0.9, desc: 'Piercing shard.' }),
  glacier_crash:m({ id: 'glacier_crash', name: 'Glacier Crash', type: 'ice', power: 82, cost: 50, accuracy: 0.85, desc: 'A falling glacier.' }),

  stone_fist:   m({ id: 'stone_fist', name: 'Stone Fist', type: 'earth', power: 30, cost: 14, accuracy: 0.95, desc: 'Solid punch.' }),
  bulwark:      m({ id: 'bulwark', name: 'Bulwark', type: 'earth', power: 0, cost: 15, accuracy: 1, defUp: true, desc: 'Defense up for 3 turns.' }),
  quake_slam:   m({ id: 'quake_slam', name: 'Quake Slam', type: 'earth', power: 50, cost: 28, accuracy: 0.9, desc: 'Ground splits.' }),
  landslide:    m({ id: 'landslide', name: 'Landslide', type: 'earth', power: 84, cost: 55, accuracy: 0.85, desc: 'The hill comes down.' }),

  spore_lash:   m({ id: 'spore_lash', name: 'Spore Lash', type: 'bio', power: 26, cost: 14, accuracy: 0.95, status: { id: 'poison', chance: 0.3 }, desc: '30% poison.' }),
  regrow:       m({ id: 'regrow', name: 'Regrow', type: 'bio', power: 0, cost: 30, accuracy: 1, healPct: 0.28, desc: 'Heal 28%. Twice per fight.' }),
  rot_touch:    m({ id: 'rot_touch', name: 'Rot Touch', type: 'bio', power: 46, cost: 28, accuracy: 0.92, drain: 0.5, desc: 'Steals half as HP.' }),
  overgrowth:   m({ id: 'overgrowth', name: 'Overgrowth', type: 'bio', power: 78, cost: 50, accuracy: 0.88, status: { id: 'poison', chance: 0.4 }, desc: '40% poison.' }),

  rivet_punch:  m({ id: 'rivet_punch', name: 'Rivet Punch', type: 'steel', power: 30, cost: 14, accuracy: 0.96, desc: 'Bolted fist.' }),
  plate_up:     m({ id: 'plate_up', name: 'Plate Up', type: 'steel', power: 0, cost: 15, accuracy: 1, defUp: true, desc: 'Defense up for 3 turns.' }),
  piston_slam:  m({ id: 'piston_slam', name: 'Piston Slam', type: 'steel', power: 50, cost: 28, accuracy: 0.9, status: { id: 'shred', chance: 0.3 }, desc: '30% armor shred.' }),
  hammerfall:   m({ id: 'hammerfall', name: 'Hammerfall', type: 'steel', power: 84, cost: 55, accuracy: 0.85, desc: 'Drop forge.' }),

  neurospike:   m({ id: 'neurospike', name: 'Neurospike', type: 'mental', power: 26, cost: 14, accuracy: 0.97, pierce: 0.3, desc: 'Ignores some armor.' }),
  mind_lance:   m({ id: 'mind_lance', name: 'Mind Lance', type: 'mental', power: 42, cost: 24, accuracy: 0.92, status: { id: 'stun', chance: 0.2 }, desc: '20% stun.' }),
  psi_wave:     m({ id: 'psi_wave', name: 'Psi Wave', type: 'mental', power: 54, cost: 32, accuracy: 0.92, pierce: 0.5, desc: 'Ignores half armor.' }),
  thoughtbreak: m({ id: 'thoughtbreak', name: 'Thoughtbreak', type: 'mental', power: 80, cost: 50, accuracy: 0.88, pierce: 0.3, desc: 'Mind collapse.' }),
};

/** Learn tiers per type: [LV1, LV5, LV10, LV16] */
export const TYPE_MOVES: Record<MechaType, [string, string, string, string]> = {
  fire:      ['ember_jab', 'cinder_burst', 'flame_lance', 'meltdown'],
  water:     ['water_jet', 'tide_cannon', 'coolant', 'riptide'],
  lightning: ['spark', 'arc_bolt', 'thunderfork', 'storm_call'],
  ice:       ['frost_jab', 'frostbite', 'ice_spear', 'glacier_crash'],
  earth:     ['stone_fist', 'quake_slam', 'bulwark', 'landslide'],
  bio:       ['spore_lash', 'rot_touch', 'regrow', 'overgrowth'],
  steel:     ['rivet_punch', 'piston_slam', 'plate_up', 'hammerfall'],
  mental:    ['neurospike', 'mind_lance', 'psi_wave', 'thoughtbreak'],
};

export const LEARN_LEVELS = [1, 5, 10, 16] as const;

export const STATUS_INFO: Record<StatusId, { name: string; color: string; turns: number }> = {
  burn:   { name: 'BURN',   color: '#ff7a2f', turns: 3 },
  poison: { name: 'POISON', color: '#7fd04b', turns: 3 },
  slow:   { name: 'SLOW',   color: '#7fd6ff', turns: 3 },
  stun:   { name: 'STUN',   color: '#ffe14a', turns: 1 },
  shred:  { name: 'SHRED',  color: '#c9c9c9', turns: 3 },
};
