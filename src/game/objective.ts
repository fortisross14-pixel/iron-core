/**
 * OBJECTIVE — where the followed quest wants you to go, as a point in the
 * current zone: the target itself, or the exit/door that leads toward it.
 */
import { G, trackedQuest } from './store';
import { ZONES, ZONE_LIST, type ZoneId } from '../data/world';
import { MODELS } from '../data/models';
import type { Quest } from '../data/quests';

export interface Objective { x: number; y: number; label: string; here: boolean }
interface Spot { zone: ZoneId; x: number; y: number; label: string }

const npcSpot = (id: string): Spot | null => {
  for (const z of ZONE_LIST) {
    const n = z.npcs.find(n => n.id === id);
    if (n) return { zone: z.id, x: n.x + 0.5, y: n.y + 0.5, label: n.name };
  }
  return null;
};
const doorSpot = (zone: ZoneId, id: string, label: string): Spot | null => {
  const b = ZONES[zone].buildings.find(b => b.id === id);
  return b ? { zone, x: b.x + b.w / 2, y: b.y + b.h + 0.5, label } : null;
};
const spawnSpot = (zone: ZoneId, label: string, sp?: string): Spot => {
  const s = ZONES[zone].spawns.find(s => !sp || s.pool.some(p => p.sp === sp)) ?? ZONES[zone].spawns[0];
  return { zone, x: s.x + s.w / 2, y: s.y + s.h / 2, label };
};

/** Flags that a place in the world completes. */
const FLAG_SPOTS: Record<string, () => Spot | null> = {
  won_foundry_cup: () => doorSpot('ironhaven', 'academy', 'Foundry Cup'),
  won_storm_circuit: () => doorSpot('voltspire', 'circuit', 'Storm Circuit'),
  tyrant_down: () => { const b = ZONES.stormroad.boss!; return { zone: 'stormroad', x: b.x + 0.5, y: b.y + 0.5, label: b.name }; },
  reached_emberbold: () => ({ zone: 'emberbold', x: 2.5, y: 14.5, label: 'Emberbold' }),
  won_forge_cup: () => doorSpot('emberbold', 'forge_arena', 'Forge Cup'),
  colossus_down: () => { const b = ZONES.magmaworks.boss!; return { zone: 'magmaworks', x: b.x + 0.5, y: b.y + 0.5, label: b.name }; },
  found_cart: () => { const c = ZONES.cinderpass.search.find(s => s.questFlag === 'found_cart')!; return { zone: 'cinderpass', x: c.x + 0.5, y: c.y + 0.5, label: 'Ore cart' }; },
  found_crate: () => { const c = ZONES.scrapfields.search.find(s => s.questFlag === 'found_crate')!; return { zone: 'scrapfields', x: c.x + 0.5, y: c.y + 0.5, label: 'Lost crate' }; },
};

function targetOf(q: Quest, ready: boolean): Spot | null {
  if (ready) return npcSpot(q.giver);
  const g = q.goal;
  const wildHere = ZONES[G.save!.zone].kind === 'wild' ? G.save!.zone : null;
  switch (g.type) {
    case 'win_wild': return spawnSpot(g.zone ?? wildHere ?? 'scrapfields', g.species ? MODELS[g.species]?.surname ?? 'Wild mechas' : 'Wild mechas', g.species);
    case 'capture': {
      if (g.ptype) {
        const z = ZONE_LIST.find(z => z.spawns.some(s => s.pool.some(p => MODELS[p.sp]?.type === g.ptype)));
        const s = z?.spawns.find(s => s.pool.some(p => MODELS[p.sp]?.type === g.ptype));
        return z && s ? { zone: z.id, x: s.x + s.w / 2, y: s.y + s.h / 2, label: `${g.ptype} mechas` } : null;
      }
      return spawnSpot(wildHere ?? 'scrapfields', 'Wild mechas');
    }
    case 'flag': return FLAG_SPOTS[g.flag]?.() ?? null;
    case 'dex': return spawnSpot(wildHere ?? 'scrapfields', 'New species');
  }
}

/** Ways out of a zone: edge exits and doors into interiors. */
function linksOf(zone: ZoneId): { to: ZoneId; x: number; y: number; label: string }[] {
  const z = ZONES[zone];
  const out = z.exits.map(e => ({ to: e.to, x: e.x + e.w / 2, y: e.y + e.h / 2, label: ZONES[e.to].name }));
  for (const b of z.buildings) if (b.action === 'enter' && b.to) out.push({ to: b.to, x: b.x + b.w / 2, y: b.y + b.h + 0.5, label: ZONES[b.to].name });
  return out;
}

/** First step from `from` toward `to` (breadth-first over zone links). */
function nextHop(from: ZoneId, to: ZoneId) {
  const prev = new Map<ZoneId, { zone: ZoneId; link: ReturnType<typeof linksOf>[number] } | null>([[from, null]]);
  const queue: ZoneId[] = [from];
  while (queue.length) {
    const z = queue.shift()!;
    if (z === to) break;
    for (const l of linksOf(z)) if (!prev.has(l.to)) { prev.set(l.to, { zone: z, link: l }); queue.push(l.to); }
  }
  if (!prev.has(to)) return null;
  let cur: ZoneId = to;
  let step = prev.get(cur)!;
  while (step && step.zone !== from) { cur = step.zone; step = prev.get(cur)!; }
  return step?.link ?? null;
}

export function currentObjective(): Objective | null {
  const s = G.save;
  if (!s) return null;
  // before the first quest: the benches / Bram
  if (!s.flags.has_starter && s.zone === 'workshop') {
    const b = ZONES.workshop.npcs[0];
    return s.flags.met_bram ? { x: 7.5, y: 5.5, label: 'Pick a mecha', here: true } : { x: b.x + 0.5, y: b.y + 0.5, label: 'Talk to Uncle Bram', here: true };
  }
  const tq = trackedQuest();
  if (!tq) return null;
  const t = targetOf(tq.q, tq.st.s === 'ready');
  if (!t) return null;
  if (t.zone === s.zone) return { x: t.x, y: t.y, label: t.label, here: true };
  const hop = nextHop(s.zone, t.zone);
  return hop ? { x: hop.x, y: hop.y, label: `To ${hop.label}`, here: false } : null;
}
