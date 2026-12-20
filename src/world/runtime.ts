/**
 * Live world: player, wild mechas, people, loot. Positions are in tiles
 * (tile x,y has its center at x+0.5, y+0.5).
 */
import { ZONES, type ZoneDef, type ZoneId, type NpcDef, type CollectorDef, type SearchDef, type BossDef, type SpawnDef } from '../data/world';
import { buildMap, findPath, nearestFree, rng, doorOf, type ZoneMap } from './mapgen';
import { G, S, saveGame, emit, setFlag } from '../game/store';
import { sfx, setAmbient } from '../engine/audio';
import { MODELS } from '../data/models';
import type { ItemId } from '../data/items';

export type Ent =
  | { id: string; kind: 'npc'; x: number; y: number; def: NpcDef }
  | { id: string; kind: 'collector'; x: number; y: number; def: CollectorDef; noticed: number; path: [number, number][] }
  | { id: string; kind: 'boss'; x: number; y: number; def: BossDef; noticed: number }
  | { id: string; kind: 'search'; x: number; y: number; def: SearchDef }
  | { id: string; kind: 'wild'; x: number; y: number; sp: string; lv: number; spawn: SpawnDef; path: [number, number][]; wait: number; calm: number; aggro: boolean; face: number }
  | { id: string; kind: 'loot'; x: number; y: number; item?: ItemId; credits?: number; t: number }
  | { id: string; kind: 'pedestal'; x: number; y: number; sp: string }
  | { id: string; kind: 'station'; x: number; y: number; def: NonNullable<ZoneDef['stations']>[number] };

export interface Player {
  x: number; y: number;
  path: [number, number][];
  face: number;
  moving: boolean;
  target: Ent | null;
  door: { x: number; y: number } | null;
  safe: number;        // seconds of encounter immunity
  walkT: number;
}

export const W = {
  map: null as ZoneMap | null,
  zone: 'ironhaven' as ZoneId,
  ents: [] as Ent[],
  player: { x: 5.5, y: 10.5, path: [], face: 1, moving: false, target: null, door: null, safe: 0, walkT: 0 } as Player,
  marker: null as null | { x: number; y: number; t: number },
  keys: new Set<string>(),
  shake: 0,
  time: 0,
  respawnT: 0,
  onAlert: null as null | ((e: Ent) => void),
};

const maps = new Map<ZoneId, ZoneMap>();
export function getMap(id: ZoneId) {
  let m = maps.get(id);
  if (!m) { m = buildMap(ZONES[id]); maps.set(id, m); }
  return m;
}

let uid = 0;
const R = rng(Date.now() & 0xffff);

function pickSpecies(s: SpawnDef) {
  const tot = s.pool.reduce((a, p) => a + p.w, 0);
  let r = R() * tot;
  for (const p of s.pool) { r -= p.w; if (r <= 0) return p; }
  return s.pool[0];
}

export function spawnWild(s: SpawnDef, nearPlayerOk = false): Ent | null {
  const map = W.map!;
  for (let tries = 0; tries < 20; tries++) {
    const x = s.x + Math.floor(R() * s.w), y = s.y + Math.floor(R() * s.h);
    if (x < 2 || y < 2 || x >= map.w - 2 || y >= map.h - 2) continue;
    if (map.block[y * map.w + x] || occupied(x, y)) continue;
    if (!nearPlayerOk && Math.hypot(x + 0.5 - W.player.x, y + 0.5 - W.player.y) < 6) continue;
    const p = pickSpecies(s);
    const lv = p.min + Math.floor(R() * (p.max - p.min + 1));
    const sp = MODELS[p.sp];
    const aggro = !!sp && ['Brawler', 'Skirmisher', 'Boss'].includes(sp.role) && R() < 0.6;
    return { id: `w${uid++}`, kind: 'wild', x: x + 0.5, y: y + 0.5, sp: p.sp, lv, spawn: s, path: [], wait: R() * 2, calm: 0, aggro, face: 1 };
  }
  return null;
}

export function occupied(x: number, y: number, except?: Ent) {
  for (const e of W.ents) {
    if (e === except || e.kind === 'loot' || e.kind === 'wild') continue;
    if (Math.floor(e.x) === x && Math.floor(e.y) === y) return true;
  }
  return false;
}

export function enterZone(zone: ZoneId, tx: number, ty: number) {
  const s = S();
  s.zone = zone; s.x = tx; s.y = ty;
  W.zone = zone;
  W.map = getMap(zone);
  const def = ZONES[zone];
  sfx('door');
  if (zone === 'emberbold' && !s.flags.reached_emberbold) setFlag('reached_emberbold');
  W.player.x = tx + 0.5; W.player.y = ty + 0.5;
  W.player.path = []; W.player.target = null; W.player.door = null; W.player.safe = 2;
  W.marker = null;
  const ents: Ent[] = [];
  for (const n of def.npcs) ents.push({ id: n.id, kind: 'npc', x: n.x + 0.5, y: n.y + 0.5, def: n });
  for (const c of def.collectors) if (!s.flags['col_' + c.id]) ents.push({ id: c.id, kind: 'collector', x: c.x + 0.5, y: c.y + 0.5, def: c, noticed: 0, path: [] });
  for (const c of def.collectors) if (s.flags['col_' + c.id]) ents.push({ id: c.id, kind: 'collector', x: c.x + 0.5, y: c.y + 0.5, def: c, noticed: -1, path: [] });
  if (def.boss && !s.flags[def.boss.flag]) ents.push({ id: def.boss.id, kind: 'boss', x: def.boss.x + 0.5, y: def.boss.y + 0.5, def: def.boss, noticed: 0 });
  for (const se of def.search) if (!s.flags['srch_' + se.id]) ents.push({ id: se.id, kind: 'search', x: se.x + 0.5, y: se.y + 0.5, def: se });
  if (!s.party.length) for (const pd of def.pedestals ?? []) ents.push({ id: 'ped_' + pd.sp, kind: 'pedestal', x: pd.x + 0.5, y: pd.y + 0.5, sp: pd.sp });
  for (const st of def.stations ?? []) ents.push({ id: st.id, kind: 'station', x: st.x + 0.5, y: st.y + 0.5, def: st });
  W.ents = ents;
  for (const sp of def.spawns) for (let i = 0; i < sp.count; i++) { const e = spawnWild(sp); if (e) W.ents.push(e); }
  if (def.kind === 'town') s.respawn = { zone, x: def.start[0], y: def.start[1] };
  G.banner = { title: def.name, sub: def.subtitle, t: Date.now() };
  setAmbient(def.kind === 'wild' ? 'wild' : 'town');
  saveGame();
  emit();
}

const solid = (x: number, y: number) => {
  const m = W.map!;
  const tx = Math.floor(x), ty = Math.floor(y);
  if (tx < 0 || ty < 0 || tx >= m.w || ty >= m.h) return true;
  return !!m.block[ty * m.w + tx] || occupied(tx, ty);
};

/** Path the player to a tile, or next to an entity to interact. */
export function walkTo(tx: number, ty: number, target: Ent | null = null, door: { x: number; y: number } | null = null) {
  const map = W.map!;
  const p = W.player;
  const px = Math.floor(p.x), py = Math.floor(p.y);
  let goal: [number, number] | null = [tx, ty];
  if (target || map.block[ty * map.w + tx] || occupied(tx, ty)) {
    // nearest free neighbour of the target, closest to the player
    let best: [number, number] | null = null, bd = Infinity;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      const nx = tx + dx, ny = ty + dy;
      if ((dx || dy) && !solid(nx + 0.5, ny + 0.5)) {
        const d = Math.hypot(nx - px, ny - py);
        if (d < bd) { bd = d; best = [nx, ny]; }
      }
    }
    goal = best ?? nearestFree(map, tx, ty, (x, y) => occupied(x, y));
  }
  if (!goal) return;
  p.target = target;
  p.door = door;
  if (goal[0] === px && goal[1] === py) { p.path = []; arrive(); return; }
  const path = findPath(map, px, py, goal[0], goal[1], (x, y) => occupied(x, y));
  if (path) {
    p.path = path;
    W.marker = { x: tx + 0.5, y: ty + 0.5, t: 0 };
  }
}

let interactCb: (e: Ent | null, door: { x: number; y: number } | null) => void = () => {};
export function onInteract(cb: typeof interactCb) { interactCb = cb; }
let encounterCb: (e: Ent) => void = () => {};
export function onEncounter(cb: typeof encounterCb) { encounterCb = cb; }

function arrive() {
  const p = W.player;
  const t = p.target, d = p.door;
  p.target = null; p.door = null;
  if (t || d) interactCb(t, d);
}

export const paused = () => !!(G.dialog || G.overlay || G.screen !== 'world');

export function update(dt: number) {
  W.time += dt;
  if (!W.map) return;
  const p = W.player;
  const map = W.map;
  if (W.marker) { W.marker.t += dt; if (W.marker.t > 0.6) W.marker = null; }
  if (paused()) { p.moving = false; return; }
  p.safe = Math.max(0, p.safe - dt);
  S().time += dt;

  // keyboard movement
  let kx = 0, ky = 0;
  if (W.keys.has('a') || W.keys.has('arrowleft')) kx -= 1;
  if (W.keys.has('d') || W.keys.has('arrowright')) kx += 1;
  if (W.keys.has('w') || W.keys.has('arrowup')) ky -= 1;
  if (W.keys.has('s') || W.keys.has('arrowdown')) ky += 1;
  const speed = 4.4;
  p.moving = false;
  if (kx || ky) {
    p.path = []; p.target = null; p.door = null;
    const l = Math.hypot(kx, ky);
    const nx = p.x + (kx / l) * speed * dt, ny = p.y + (ky / l) * speed * dt;
    const r = 0.3;
    if (!solid(nx + Math.sign(kx) * r, p.y)) p.x = nx;
    if (!solid(p.x, ny + Math.sign(ky) * r)) p.y = ny;
    if (kx) p.face = Math.sign(kx);
    p.moving = true;
  } else if (p.path.length) {
    const [tx, ty] = p.path[0];
    const gx = tx + 0.5, gy = ty + 0.5;
    const dx = gx - p.x, dy = gy - p.y;
    const dist = Math.hypot(dx, dy);
    const step = speed * dt;
    if (Math.abs(dx) > 0.05) p.face = Math.sign(dx);
    if (dist <= step) {
      p.x = gx; p.y = gy; p.path.shift();
      if (!p.path.length) arrive();
    } else { p.x += (dx / dist) * step; p.y += (dy / dist) * step; }
    p.moving = true;
  }
  if (p.moving) {
    const before = p.walkT;
    p.walkT += dt;
    if (Math.floor(p.walkT / 0.33) !== Math.floor(before / 0.33)) sfx('step');
  }

  // exits
  const ptx = Math.floor(p.x), pty = Math.floor(p.y);
  for (const ex of map.def.exits) {
    if (ptx >= ex.x && ptx < ex.x + ex.w && pty >= ex.y && pty < ex.y + ex.h) {
      if (ex.requires && !S().flags[ex.requires]) {
        // bounce back and let the gate keeper speak
        p.path = [];
        if (ex.x === 0) p.x += 1; else if (ex.x + ex.w >= map.w) p.x -= 1; else if (ex.y + ex.h >= map.h) p.y = ex.y - 0.5; else p.y += 1;
        const npc = W.ents.find(e => e.id === ex.blockedNpc);
        if (npc) interactCb(npc, null);
        return;
      }
      enterZone(ex.to, ex.tx, ex.ty);
      return;
    }
  }

  // loot pickup on touch
  for (const e of W.ents) {
    if (e.kind === 'loot') {
      e.t += dt;
      if (Math.hypot(e.x - p.x, e.y - p.y) < 0.6) { interactCb(e, null); return; }
    }
  }

  // people noticing you
  for (const e of W.ents) {
    if ((e.kind === 'collector' || e.kind === 'boss') && e.noticed === 0) {
      const sight = e.kind === 'boss' ? 2.6 : e.def.sight;
      if (sight > 0 && Math.hypot(e.x - p.x, e.y - p.y) <= sight && p.safe <= 0) {
        e.noticed = W.time;
        p.path = []; p.target = null;
        sfx('alert');
        encounterCb(e);
        return;
      }
    }
  }

  // wild mechas
  for (const e of W.ents) {
    if (e.kind !== 'wild') continue;
    e.calm = Math.max(0, e.calm - dt);
    const d = Math.hypot(e.x - p.x, e.y - p.y);
    const wspeed = 1.6;
    if (e.aggro && d < 3.5 && e.calm <= 0 && p.safe <= 0) {
      const dx = p.x - e.x, dy = p.y - e.y;
      const nx = e.x + (dx / d) * 2.6 * dt, ny = e.y + (dy / d) * 2.6 * dt;
      if (!map.block[Math.floor(ny) * map.w + Math.floor(nx)]) { e.x = nx; e.y = ny; }
      e.face = Math.sign(dx) || e.face;
      e.path = [];
    } else if (e.path.length) {
      const [tx, ty] = e.path[0];
      const dx = tx + 0.5 - e.x, dy = ty + 0.5 - e.y, dd = Math.hypot(dx, dy);
      if (dd < wspeed * dt) { e.x = tx + 0.5; e.y = ty + 0.5; e.path.shift(); }
      else { e.x += (dx / dd) * wspeed * dt; e.y += (dy / dd) * wspeed * dt; }
      if (Math.abs(dx) > 0.05) e.face = Math.sign(dx);
    } else {
      e.wait -= dt;
      if (e.wait <= 0) {
        e.wait = 1.5 + R() * 3;
        const s = e.spawn;
        const tx = s.x + Math.floor(R() * s.w), ty = s.y + Math.floor(R() * s.h);
        if (Math.hypot(tx - e.x, ty - e.y) < 6) {
          const path = findPath(map, Math.floor(e.x), Math.floor(e.y), tx, ty, (x, y) => occupied(x, y));
          if (path) e.path = path.slice(0, 6);
        }
      }
    }
    if (d < 0.75 && e.calm <= 0 && p.safe <= 0) {
      p.path = []; p.target = null;
      encounterCb(e);
      return;
    }
  }

  // respawn wilds slowly
  W.respawnT += dt;
  if (W.respawnT > 8) {
    W.respawnT = 0;
    for (const sp of map.def.spawns) {
      const n = W.ents.filter(e => e.kind === 'wild' && e.spawn === sp).length;
      if (n < sp.count) { const e = spawnWild(sp); if (e) W.ents.push(e); }
    }
  }
}

export function removeEnt(id: string) {
  W.ents = W.ents.filter(e => e.id !== id);
}

export function dropLoot(x: number, y: number, item?: ItemId, credits?: number) {
  W.ents.push({ id: `l${uid++}`, kind: 'loot', x, y, item, credits, t: 0 });
}

export function doorAt(tx: number, ty: number) {
  const map = W.map!;
  for (const b of map.def.buildings) {
    if (tx >= b.x && tx < b.x + b.w && ty >= b.y - 2 && ty < b.y + b.h) return { b, door: doorOf(b) };
  }
  return null;
}
