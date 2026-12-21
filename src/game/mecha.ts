import { MODELS, type ModelData } from '../data/models';
import { TYPE_MOVES, LEARN_LEVELS, type StatusId } from '../data/moves';
import { ITEMS, TIER_LEVEL, type DiskFamily, type ItemId } from '../data/items';

export interface Mecha {
  uid: string;
  species: string;
  nick?: string;
  level: number;
  xp: number;
  hp: number;
  energy: number;
  moves: string[];
  status?: { id: StatusId; turns: number } | null;
  /** disks fitted in the core (item ids) */
  cores?: string[];
  /** legacy single disk (old saves) */
  disk?: string;
}

// ---------- the iron core: disk slots ----------
/** slots in the core: 1 from the start (Learning only below LV10), 2 at LV25, 3 at LV40 */
export const coreSlots = (m: Mecha) => (m.level >= TIER_LEVEL[2] ? 3 : m.level >= TIER_LEVEL[1] ? 2 : 1);
/** level a disk needs */
export function diskLevel(id: string) {
  const d = ITEMS[id as ItemId]?.disk;
  if (!d) return 999;
  return d.family === 'learning' ? 1 : TIER_LEVEL[d.tier - 1];
}
/** why this disk can't go in this core (null = it fits) */
export function fitProblem(m: Mecha, id: string, replacing?: string): string | null {
  const d = ITEMS[id as ItemId]?.disk;
  if (!d) return 'Not a disk';
  if (m.level < diskLevel(id)) return `Needs LV${diskLevel(id)}`;
  const others = (m.cores ?? []).filter(c => c !== replacing);
  if (others.some(c => ITEMS[c as ItemId]?.disk?.family === d.family)) return `Already has a ${d.family} disk`;
  if (!replacing && others.length >= coreSlots(m)) return 'Core full';
  return null;
}
/** total value of a disk family in this mecha's core (0 if none) */
export function coreVal(m: Mecha, fam: DiskFamily) {
  for (const c of m.cores ?? []) { const d = ITEMS[c as ItemId]?.disk; if (d?.family === fam) return d.value; }
  return 0;
}

export const MAX_ENERGY = 100;
export const maxEnergy = (m: Mecha) => MAX_ENERGY + coreVal(m, 'reserve');
export const MAX_LEVEL = 50;

let uidCounter = Date.now() % 100000;
export const newUid = () => `m${(uidCounter++).toString(36)}${Math.floor(Math.random() * 1e4).toString(36)}`;

export const species = (m: Mecha | string): ModelData => MODELS[typeof m === 'string' ? m : m.species];
export const mechaName = (m: Mecha) => m.nick || species(m).surname;

export function maxHp(m: Mecha) {
  return Math.round(species(m).maxHp * (0.55 + 0.09 * m.level) * (1 + coreVal(m, 'vital') / 100));
}
function scale(base: number, level: number) {
  return base * (1 + 0.09 * (level - 1));
}
export function stats(m: Mecha) {
  const b = species(m).baseStats;
  return {
    atk: scale(b.attack, m.level) * (1 + coreVal(m, 'edge') / 100),
    def: scale(b.defense, m.level) * (1 + coreVal(m, 'guard') / 100),
    spd: scale(b.speed, m.level) * (1 + coreVal(m, 'swift') / 100),
    int: scale(b.intelligence, m.level),
  };
}

export function movesForLevel(speciesId: string, level: number): string[] {
  const t = TYPE_MOVES[species(speciesId).type];
  const learned = LEARN_LEVELS.map((lv, i) => (level >= lv ? t[i] : null)).filter(Boolean) as string[];
  const list = ['strike', ...learned];
  return list.length > 4 ? list.slice(list.length - 4) : list;
}

export function makeMecha(speciesId: string, level: number): Mecha {
  const m: Mecha = { uid: newUid(), species: speciesId, level, xp: 0, hp: 1, energy: MAX_ENERGY, moves: movesForLevel(speciesId, level) };
  m.hp = maxHp(m);
  return m;
}

export function xpToNext(level: number) {
  return Math.round(14 * Math.pow(level, 1.55) + 10);
}

const RARITY_XP: Record<string, number> = { starter: 1, common: 1, uncommon: 1.05, rare: 1.15, epic: 1.25, legendary: 1.4, god: 1.5 };
/**
 * XP is measured against the receiver's own level, as a share of its next level:
 * same level ≈ half a level (2 wins), 3+ below ≈ a fifth (4–5 wins),
 * 2 above ≈ almost a full level, 3+ above = a full level. Trainers give a bit more.
 */
export function xpShare(levelDiff: number) {
  return Math.max(0.05, Math.min(1, 0.5 * Math.pow(1.33, levelDiff)));
}
export function xpYield(defeated: Mecha, trained: boolean, receiver: Mecha) {
  const frac = xpShare(defeated.level - receiver.level) * (RARITY_XP[species(defeated).rarity] ?? 1) * (trained ? 1.2 : 1);
  return Math.max(1, Math.round(xpToNext(receiver.level) * frac));
}

/** Adds XP. Returns levels gained and any newly learned move ids. */
export function gainXp(m: Mecha, amount: number) {
  const before = { level: m.level, moves: [...m.moves], max: maxHp(m) };
  m.xp += amount;
  while (m.level < MAX_LEVEL && m.xp >= xpToNext(m.level)) {
    m.xp -= xpToNext(m.level);
    m.level++;
  }
  if (m.level > before.level) {
    m.moves = movesForLevel(m.species, m.level);
    m.hp = Math.min(maxHp(m), m.hp + (maxHp(m) - before.max));
  }
  const learned = m.moves.filter(x => !before.moves.includes(x));
  return { levels: m.level - before.level, learned };
}

export function healFull(m: Mecha) {
  m.hp = maxHp(m);
  m.energy = maxEnergy(m);
  m.status = null;
}

export const alive = (m: Mecha) => m.hp > 0;
