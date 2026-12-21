/**
 * Turn-based battle engine. Pure logic: it mutates the Mecha objects it is given
 * and returns a list of events that the Battle screen plays back one by one.
 */
import { MOVES, STATUS_INFO, type Move } from '../data/moves';
import { getEffectiveness } from '../data/types';
import { ITEMS, type ItemId } from '../data/items';
import { type Mecha, maxHp, stats, species, alive, mechaName, gainXp, xpYield, maxEnergy, coreVal } from './mecha';

export type Side = 'p' | 'e';
export type BattleKind = 'wild' | 'collector' | 'tournament' | 'boss';

export type BattleEvent =
  | { t: 'msg'; text: string }
  | { t: 'use'; side: Side; move: string }
  | { t: 'hit'; side: Side; dmg: number; hp: number; eff: number; crit: boolean }
  | { t: 'miss'; side: Side }
  | { t: 'heal'; side: Side; amount: number; hp: number }
  | { t: 'energy'; side: Side; energy: number }
  | { t: 'status'; side: Side; status: string | null }
  | { t: 'faint'; side: Side }
  | { t: 'send'; side: Side; index: number }
  | { t: 'throw'; item: ItemId; shakes: number; success: boolean }
  | { t: 'xp'; uid: string; amount: number; levels: number; level: number; learned: string[] }
  | { t: 'end'; result: 'win' | 'lose' | 'run' | 'capture' };

export type Action =
  | { kind: 'move'; move: string }
  | { kind: 'item'; item: ItemId; target: number }
  | { kind: 'switch'; index: number }
  | { kind: 'capture'; item: ItemId }
  | { kind: 'run' };

export interface Battle {
  kind: BattleKind;
  title: string;
  party: Mecha[];        // player's party (live objects)
  enemies: Mecha[];
  pi: number;            // active indexes
  ei: number;
  participants: Set<string>;
  /** enemy uid → player mechas that gave or took damage against it (they share its XP) */
  fought: Record<string, Set<string>>;
  turn: number;
  over: null | 'win' | 'lose' | 'run' | 'capture';
  needSwitch: boolean;   // player active fainted, must pick
  buffs: Record<string, number>; // uid -> defUp turns
  heals: Record<string, number>; // uid -> heal moves used this fight
  captured?: Mecha;
  canRun: boolean;
}

const rnd = Math.random;

export function createBattle(kind: BattleKind, title: string, party: Mecha[], enemies: Mecha[]): Battle {
  const pi = Math.max(0, party.findIndex(alive));
  // your energy carries over between fights (refilled at home and clinics);
  // trained foes start full, wild ones somewhere in between
  for (const m of party) m.energy = Math.min(maxEnergy(m), m.energy ?? maxEnergy(m));
  for (const m of enemies) m.energy = kind === 'wild' ? Math.round(maxEnergy(m) * (0.5 + rnd() * 0.5)) : maxEnergy(m);
  return {
    kind, title, party, enemies, pi, ei: 0,
    participants: new Set([party[pi].uid]), fought: {}, turn: 1, over: null, needSwitch: false, buffs: {}, heals: {},
    canRun: kind === 'wild',
  };
}

export const ENERGY_REGEN = 3;
/** energy a mecha gets back each turn: base plus its Surge disk */
export const regenOf = (m: Mecha) => ENERGY_REGEN + coreVal(m, 'surge');
export const MAX_HEALS = 2;
/** Can this mecha still use this move (energy, heal limit)? */
export function canUse(b: Battle, m: Mecha, mv: Move) {
  return mv.cost <= m.energy && !(mv.healPct && (b.heals[m.uid] ?? 0) >= MAX_HEALS);
}
export const activeP = (b: Battle) => b.party[b.pi];
export const activeE = (b: Battle) => b.enemies[b.ei];

function effSpeed(m: Mecha) {
  return stats(m).spd * (m.status?.id === 'slow' ? 0.6 : 1);
}

export function damageFor(att: Mecha, def: Mecha, mv: Move, b?: Battle) {
  const a = stats(att), d = stats(def);
  let defense = d.def;
  if (def.status?.id === 'shred') defense *= 0.7;
  if (b && b.buffs[def.uid] > 0) defense *= 1.5;
  defense *= 1 - (mv.pierce ?? 0);
  const ratio = Math.pow(a.atk / Math.max(1, defense), 0.55);
  const atkType = species(att).type;
  const eff = mv.type === 'physical' ? 1 : getEffectiveness(mv.type, species(def).type);
  const stab = mv.type === atkType ? 1.2 * (1 + coreVal(att, 'attune') / 100) : 1;
  const base = mv.power * ratio * (0.45 + 0.02 * att.level) * eff * stab;
  return { base, eff };
}

/** Enemy AI: best expected damage it can afford, heal when low, some randomness. */
export function chooseEnemyMove(b: Battle): string {
  const e = activeE(b), p = activeP(b);
  const usable = e.moves.map(id => MOVES[id]).filter(mv => mv && canUse(b, e, mv));
  const hpFrac = e.hp / maxHp(e);
  let best = 'strike', bestScore = -1;
  for (const mv of usable) {
    let score: number;
    if (mv.healPct) score = hpFrac < 0.35 && rnd() < 0.6 ? 999 : -1;
    else if (mv.defUp) score = (b.buffs[e.uid] ?? 0) > 0 ? -1 : (hpFrac > 0.6 ? 12 : 4);
    else score = damageFor(e, p, mv).base * mv.accuracy;
    score *= b.kind === 'wild' ? 0.4 + rnd() * 1.2 : 0.8 + rnd() * 0.4;   // wild mechas fight on instinct
    if (score > bestScore) { bestScore = score; best = mv.id; }
  }
  return best;
}

function applyMove(b: Battle, side: Side, moveId: string, ev: BattleEvent[]) {
  const user = side === 'p' ? activeP(b) : activeE(b);
  const target = side === 'p' ? activeE(b) : activeP(b);
  const other: Side = side === 'p' ? 'e' : 'p';
  if (!alive(user)) return;
  if (user.status?.id === 'stun') {
    ev.push({ t: 'msg', text: `${mechaName(user)} is stunned!` });
    user.status = null;
    ev.push({ t: 'status', side, status: null });
    return;
  }
  const mv = MOVES[moveId] && canUse(b, user, MOVES[moveId]) ? MOVES[moveId] : MOVES.strike;
  if (mv.healPct) b.heals[user.uid] = (b.heals[user.uid] ?? 0) + 1;
  user.energy = Math.max(0, user.energy - mv.cost);
  ev.push({ t: 'use', side, move: mv.id });
  ev.push({ t: 'energy', side, energy: user.energy });

  if (mv.power === 0) {
    if (mv.healPct) {
      const amt = Math.min(maxHp(user) - user.hp, Math.round(maxHp(user) * mv.healPct));
      user.hp += amt;
      ev.push({ t: 'heal', side, amount: amt, hp: user.hp });
      if (mv.id === 'coolant' && user.status) { user.status = null; ev.push({ t: 'status', side, status: null }); }
    }
    if (mv.defUp) {
      b.buffs[user.uid] = 3;
      ev.push({ t: 'msg', text: `${mechaName(user)} braces. Defense up!` });
    }
    return;
  }
  if (rnd() > mv.accuracy) { ev.push({ t: 'miss', side: other }); return; }
  const { base, eff } = damageFor(user, target, mv, b);
  const crit = rnd() < 0.06 + stats(user).int / 1200 + coreVal(user, 'focus') / 100;
  const dmg = Math.max(1, Math.round(base * (0.9 + rnd() * 0.2) * (crit ? 1.5 : 1)));
  target.hp = Math.max(0, target.hp - dmg);
  ev.push({ t: 'hit', side: other, dmg, hp: target.hp, eff, crit });
  // whoever trades blows with a foe shares its XP
  const pm = side === 'p' ? user : target, em = side === 'p' ? target : user;
  (b.fought[em.uid] ??= new Set()).add(pm.uid);
  const sip = coreVal(user, 'siphon');
  if (sip && alive(user)) {
    const amt = Math.min(maxHp(user) - user.hp, Math.round(dmg * sip / 100));
    if (amt > 0) { user.hp += amt; ev.push({ t: 'heal', side, amount: amt, hp: user.hp }); }
  }
  const spk = coreVal(target, 'spike');
  if (spk && alive(user)) {
    const back = Math.max(1, Math.round(dmg * spk / 100));
    user.hp = Math.max(0, user.hp - back);
    ev.push({ t: 'hit', side, dmg: back, hp: user.hp, eff: 1, crit: false });
  }
  if (mv.drain && alive(user)) {
    const amt = Math.min(maxHp(user) - user.hp, Math.round(dmg * mv.drain));
    if (amt > 0) { user.hp += amt; ev.push({ t: 'heal', side, amount: amt, hp: user.hp }); }
  }
  if (alive(target) && mv.status && !target.status && rnd() < mv.status.chance) {
    if (rnd() * 100 < coreVal(target, 'ward')) { ev.push({ t: 'msg', text: `${mechaName(target)}'s Ward disk blocks it.` }); return; }
    target.status = { id: mv.status.id, turns: STATUS_INFO[mv.status.id].turns };
    ev.push({ t: 'status', side: other, status: mv.status.id });
  }
}

function endOfTurn(b: Battle, ev: BattleEvent[]) {
  for (const side of ['p', 'e'] as Side[]) {
    const m = side === 'p' ? activeP(b) : activeE(b);
    if (!alive(m)) continue;
    m.energy = Math.min(maxEnergy(m), m.energy + regenOf(m));
    ev.push({ t: 'energy', side, energy: m.energy });
    const mend = coreVal(m, 'mend');
    if (mend && m.hp < maxHp(m)) {
      const amt = Math.min(maxHp(m) - m.hp, Math.max(1, Math.round(maxHp(m) * mend / 100)));
      m.hp += amt; ev.push({ t: 'heal', side, amount: amt, hp: m.hp });
    }
    if (m.status && (m.status.id === 'burn' || m.status.id === 'poison')) {
      const dmg = Math.max(1, Math.round(maxHp(m) * 0.07));
      m.hp = Math.max(0, m.hp - dmg);
      ev.push({ t: 'hit', side, dmg, hp: m.hp, eff: 1, crit: false });
    }
    if (m.status && m.status.id !== 'stun') {
      m.status.turns--;
      if (m.status.turns <= 0) { m.status = null; ev.push({ t: 'status', side, status: null }); }
    }
    if (b.buffs[m.uid] > 0) b.buffs[m.uid]--;
  }
}

function checkFaints(b: Battle, ev: BattleEvent[]) {
  const e = activeE(b);
  if (!alive(e) && !ev.some(x => x.t === 'faint' && x.side === 'e')) {
    ev.push({ t: 'faint', side: 'e' });
    // XP is split between the mechas that fought this foe (2 → 50% each, 3 → 33%).
    // A mecha with a Learning disk earns a fighter's share even from the bench.
    const fought = b.fought[e.uid] ?? new Set<string>();
    let fighters = b.party.filter(m => alive(m) && fought.has(m.uid));
    if (!fighters.length && alive(activeP(b))) fighters = [activeP(b)];
    const n = Math.max(1, fighters.length);
    for (const m of b.party) {
      if (!alive(m)) continue;
      if (!fighters.includes(m) && !coreVal(m, 'learning')) continue;
      const share = Math.max(1, Math.round(xpYield(e, b.kind !== 'wild', m) / n));
      const r = gainXp(m, share);
      ev.push({ t: 'xp', uid: m.uid, amount: share, levels: r.levels, level: m.level, learned: r.learned });
    }
    const next = b.enemies.findIndex(alive);
    if (next >= 0) {
      b.ei = next;
      ev.push({ t: 'send', side: 'e', index: next });
    } else {
      b.over = 'win';
      ev.push({ t: 'end', result: 'win' });
      return;
    }
  }
  const p = activeP(b);
  if (!alive(p) && !ev.some(x => x.t === 'faint' && x.side === 'p')) {
    ev.push({ t: 'faint', side: 'p' });
    if (b.party.some(alive)) b.needSwitch = true;
    else { b.over = 'lose'; ev.push({ t: 'end', result: 'lose' }); }
  }
}

export function captureChance(target: Mecha, mult: number) {
  const r = species(target).rarity;
  const rf: Record<string, number> = { starter: 0.8, common: 1, uncommon: 0.7, rare: 0.45, epic: 0.25, legendary: 0.1, god: 0.02 };
  const hpFrac = target.hp / maxHp(target);
  const c = (1 - hpFrac * 0.8) * 0.75 * (rf[r] ?? 0.5) * mult + (target.status ? 0.1 : 0);
  return Math.max(0.03, Math.min(0.95, c));
}

/** Resolve one full turn: the player's action then the enemy's (speed decides order for moves). */
export function runTurn(b: Battle, act: Action, bag: Record<string, number>): BattleEvent[] {
  const ev: BattleEvent[] = [];
  if (b.over) return ev;

  if (act.kind === 'run') {
    if (!b.canRun) { ev.push({ t: 'msg', text: "Can't run from this fight!" }); return ev; }
    const ok = rnd() < 0.5 + (effSpeed(activeP(b)) / (effSpeed(activeE(b)) * 2 + 1)) * 0.5;
    if (ok) { b.over = 'run'; ev.push({ t: 'msg', text: 'Got away safely.' }, { t: 'end', result: 'run' }); return ev; }
    ev.push({ t: 'msg', text: "Couldn't get away!" });
  }
  if (act.kind === 'switch') {
    b.pi = act.index;
    b.participants.add(activeP(b).uid);
    ev.push({ t: 'send', side: 'p', index: act.index });
  }
  if (act.kind === 'item') {
    const it = ITEMS[act.item];
    const m = b.party[act.target];
    bag[act.item] = (bag[act.item] ?? 0) - 1;
    ev.push({ t: 'msg', text: `Used ${it.name}.` });
    if (it.revive && !alive(m)) { m.hp = Math.round(maxHp(m) / 2); }
    if (it.heal && alive(m)) m.hp = Math.min(maxHp(m), m.hp + it.heal);
    if (it.fullHeal && alive(m)) m.hp = maxHp(m);
    if (it.energy) m.energy = Math.min(maxEnergy(m), m.energy + it.energy);
    if (act.target === b.pi) {
      ev.push({ t: 'heal', side: 'p', amount: 0, hp: m.hp }, { t: 'energy', side: 'p', energy: m.energy });
    }
  }
  if (act.kind === 'capture') {
    const it = ITEMS[act.item];
    bag[act.item] = (bag[act.item] ?? 0) - 1;
    const chance = captureChance(activeE(b), it.capture ?? 1);
    // three independent shake checks; product ≈ chance
    const per = Math.cbrt(chance);
    let shakes = 0;
    while (shakes < 3 && rnd() < per) shakes++;
    const success = shakes === 3;
    ev.push({ t: 'throw', item: act.item, shakes, success });
    if (success) {
      b.over = 'capture';
      b.captured = activeE(b);
      ev.push({ t: 'end', result: 'capture' });
      return ev;
    }
  }

  const eMove = chooseEnemyMove(b);
  if (act.kind === 'move') {
    const pm = MOVES[act.move], em = MOVES[eMove];
    let pFirst = effSpeed(activeP(b)) >= effSpeed(activeE(b));
    if (pm?.priority && !em?.priority) pFirst = true;
    if (em?.priority && !pm?.priority) pFirst = false;
    const order: Side[] = pFirst ? ['p', 'e'] : ['e', 'p'];
    for (const s of order) {
      applyMove(b, s, s === 'p' ? act.move : eMove, ev);
      checkFaints(b, ev);
      if (b.over || b.needSwitch || ev.some(x => x.t === 'faint')) break;
    }
  } else if (!b.over) {
    applyMove(b, 'e', eMove, ev);
    checkFaints(b, ev);
  }
  if (!b.over && !b.needSwitch && !ev.some(x => x.t === 'faint')) {
    endOfTurn(b, ev);
    checkFaints(b, ev);
  }
  b.turn++;
  return ev;
}

/** Player picks a new active after a faint (no enemy action). */
export function forcedSwitch(b: Battle, index: number): BattleEvent[] {
  b.pi = index;
  b.needSwitch = false;
  b.participants.add(activeP(b).uid);
  return [{ t: 'send', side: 'p', index }];
}
