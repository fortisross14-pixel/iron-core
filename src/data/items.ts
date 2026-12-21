/**
 * Items, plus CORE DISKS: chips fitted into a mecha's core (the "iron core").
 * Disks come in families with tiers I / II / III. A tier needs the mecha's level:
 * I from LV10, II from LV25, III from LV40. The core has 1 slot (LV1), 2 (LV25), 3 (LV40),
 * and holds at most one disk of each family. The Learning disk has one tier and fits at any level.
 */
type BaseId = 'repair_kit' | 'big_repair' | 'battery' | 'bind_core' | 'overclock_core' | 'revive_spark';
export type DiskFamily = 'guard' | 'edge' | 'vital' | 'swift' | 'surge' | 'reserve' | 'mend' | 'siphon' | 'spike' | 'ward' | 'focus' | 'attune' | 'learning';
export type DiskId = `${Exclude<DiskFamily, 'learning'>}_${1 | 2 | 3}` | 'learning_1';
export type ItemId = BaseId | DiskId;

export interface DiskInfo { family: DiskFamily; tier: 1 | 2 | 3; value: number }

export interface Item {
  id: ItemId;
  name: string;
  price: number;
  desc: string;
  /** what it does */
  heal?: number;        // HP
  fullHeal?: boolean;
  energy?: number;
  revive?: boolean;
  capture?: number;     // capture multiplier
  disk?: DiskInfo;      // core disk
  icon: string;         // glyph used until icon art exists
  color: string;
}

const BASE: Record<BaseId, Item> = {
  repair_kit:     { id: 'repair_kit', name: 'Repair Kit', price: 60, desc: '+50 HP', heal: 50, icon: '✚', color: '#7fd04b' },
  big_repair:     { id: 'big_repair', name: 'Heavy Repair', price: 220, desc: 'Full HP', fullHeal: true, icon: '✚', color: '#ffd24a' },
  battery:        { id: 'battery', name: 'Battery Cell', price: 80, desc: '+40 energy', energy: 40, icon: 'ϟ', color: '#7fd6ff' },
  revive_spark:   { id: 'revive_spark', name: 'Revive Spark', price: 300, desc: 'Revive at half HP', revive: true, icon: '✦', color: '#ff9bd2' },
  bind_core:      { id: 'bind_core', name: 'Bind Core', price: 100, desc: 'Capture a wild mecha', capture: 1, icon: '◉', color: '#ffb000' },
  overclock_core: { id: 'overclock_core', name: 'Overclock Core', price: 350, desc: 'Capture, 2× chance', capture: 2, icon: '◎', color: '#ff5fee' },
};

/** family → name, colour, values per tier, description template ({v} = value), prices per tier */
export const DISK_FAMILIES: Record<DiskFamily, { name: string; color: string; v: number[]; desc: string; price: number[] }> = {
  guard:    { name: 'Guard',    color: '#8fb0ff', v: [12, 25, 40], desc: '+{v}% defence',               price: [350, 1300, 4200] },
  edge:     { name: 'Edge',     color: '#ff7a5a', v: [12, 25, 40], desc: '+{v}% attack (all moves)',     price: [400, 1500, 4800] },
  vital:    { name: 'Vital',    color: '#7fd04b', v: [12, 25, 40], desc: '+{v}% max HP',                 price: [350, 1300, 4200] },
  swift:    { name: 'Swift',    color: '#ffe066', v: [12, 25, 40], desc: '+{v}% speed (act first)',      price: [300, 1100, 3800] },
  surge:    { name: 'Surge',    color: '#5fe0c8', v: [2, 4, 7],    desc: '+{v} energy per turn',          price: [300, 1200, 4500] },
  reserve:  { name: 'Reserve',  color: '#7fd6ff', v: [20, 40, 70], desc: '+{v} max energy',               price: [300, 1100, 3800] },
  mend:     { name: 'Mend',     color: '#a6f07a', v: [3, 5, 8],    desc: 'Repairs {v}% HP each turn',     price: [450, 1600, 5200] },
  siphon:   { name: 'Siphon',   color: '#c07bff', v: [8, 15, 25],  desc: 'Heals {v}% of damage dealt',    price: [450, 1600, 5200] },
  spike:    { name: 'Spike',    color: '#d0d4dc', v: [8, 15, 25],  desc: 'Returns {v}% of damage taken',  price: [400, 1400, 4600] },
  ward:     { name: 'Ward',     color: '#ffffff', v: [30, 60, 100], desc: '{v}% chance to block status',  price: [300, 1100, 3600] },
  focus:    { name: 'Focus',    color: '#ffb000', v: [6, 12, 20],  desc: '+{v}% critical-hit chance',    price: [350, 1300, 4200] },
  attune:   { name: 'Attune',   color: '#ff5fee', v: [10, 20, 35], desc: '+{v}% damage with own-type moves', price: [400, 1500, 4800] },
  learning: { name: 'Learning', color: '#ffd24a', v: [100],        desc: 'Earns the same XP as the fighters, even on the bench', price: [900] },
};
const ROMAN = ['I', 'II', 'III'];
/** tier → minimum mecha level */
export const TIER_LEVEL = [10, 25, 40];

function disks(): Record<DiskId, Item> {
  const out = {} as Record<DiskId, Item>;
  for (const [fam, f] of Object.entries(DISK_FAMILIES) as [DiskFamily, typeof DISK_FAMILIES[DiskFamily]][]) {
    f.v.forEach((v, i) => {
      const tier = (i + 1) as 1 | 2 | 3;
      const id = `${fam}_${tier}` as DiskId;
      const one = f.v.length === 1;
      out[id] = {
        id, name: one ? `${f.name} Disk` : `${f.name} ${ROMAN[i]}`, price: f.price[i],
        desc: f.desc.replace('{v}', String(v)) + (one ? ' · any level' : ` · LV${TIER_LEVEL[i]}+`),
        disk: { family: fam, tier, value: v }, icon: '◈', color: f.color,
      };
    });
  }
  return out;
}

export const ITEMS: Record<ItemId, Item> = { ...BASE, ...disks() };
export const ITEM_LIST = Object.values(ITEMS);
/** old save ids → new */
export const ITEM_RENAMES: Record<string, ItemId> = { flow_disk: 'surge_1', surge_disk: 'surge_2' };
