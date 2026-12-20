/**
 * Builds a playable tile map from a ZoneDef (deterministic per seed).
 * Guarantees every road, door, person, exit and spawn area is reachable.
 */
import type { ZoneDef, PropKind, BuildingDef } from '../data/world';

export const T_GROUND = 0, T_VARIANT = 1, T_ROAD = 2, T_WATER = 3, T_BRIDGE = 4;

export interface Prop { kind: PropKind; x: number; y: number; v: number; border?: boolean }

export interface ZoneMap {
  def: ZoneDef;
  w: number; h: number;
  ground: Uint8Array;
  block: Uint8Array;           // 1 = can't walk
  props: Prop[];
  propAt: Map<number, Prop>;
  doors: { x: number; y: number; b: BuildingDef }[];   // tile in front of each door
}

export function rng(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function doorOf(b: BuildingDef) {
  return { x: b.x + Math.floor(b.w / 2), y: b.y + b.h };
}

export function buildMap(def: ZoneDef): ZoneMap {
  const { w, h } = def;
  const R = rng(def.seed);
  const idx = (x: number, y: number) => y * w + x;
  const inb = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h;
  const ground = new Uint8Array(w * h);
  const block = new Uint8Array(w * h);
  const hard = new Uint8Array(w * h);         // never removable
  const reserved = new Uint8Array(w * h);     // no scatter here
  const propAt = new Map<number, Prop>();

  // ground variation: soft blobs
  for (let i = 0; i < (w * h) / 40; i++) {
    const cx = R() * w, cy = R() * h, r = 1 + R() * 2.5;
    for (let y = Math.floor(cy - r); y <= cy + r; y++) for (let x = Math.floor(cx - r); x <= cx + r; x++) {
      if (inb(x, y) && (x - cx) ** 2 + (y - cy) ** 2 <= r * r) ground[idx(x, y)] = T_VARIANT;
    }
  }

  const stamp = (x: number, y: number, size: number, f: (i: number) => void) => {
    for (let dy = 0; dy < size; dy++) for (let dx = 0; dx < size; dx++) if (inb(x + dx, y + dy)) f(idx(x + dx, y + dy));
  };
  const line = (x0: number, y0: number, x1: number, y1: number, f: (x: number, y: number) => void) => {
    const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0), 1);
    for (let i = 0; i <= n; i++) f(Math.round(x0 + ((x1 - x0) * i) / n), Math.round(y0 + ((y1 - y0) * i) / n));
  };

  // roads
  for (const r of def.roads) {
    for (let i = 0; i < r.pts.length - 1; i++) {
      const [x0, y0] = r.pts[i], [x1, y1] = r.pts[i + 1];
      line(x0, y0, x1, y1, (x, y) => stamp(x, y, r.w, k => { ground[k] = T_ROAD; reserved[k] = 1; }));
    }
  }
  // water + bridges
  for (const wa of def.water ?? []) for (let y = wa.y; y < wa.y + wa.h; y++) for (let x = wa.x; x < wa.x + wa.w; x++) {
    if (inb(x, y)) { ground[idx(x, y)] = T_WATER; block[idx(x, y)] = 1; hard[idx(x, y)] = 1; }
  }
  for (const br of def.bridges ?? []) for (let y = br.y; y < br.y + br.h; y++) for (let x = br.x; x < br.x + br.w; x++) {
    if (inb(x, y)) { const k = idx(x, y); ground[k] = T_BRIDGE; block[k] = 0; hard[k] = 0; reserved[k] = 1; }
  }

  // buildings
  const doors: ZoneMap['doors'] = [];
  for (const b of def.buildings) {
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) {
      const k = idx(x, y); block[k] = 1; hard[k] = 1; reserved[k] = 1;
    }
    // keep a ring clear
    for (let y = b.y - 1; y <= b.y + b.h; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) if (inb(x, y)) reserved[idx(x, y)] = 1;
    const d = doorOf(b);
    doors.push({ ...d, b });
    stamp(d.x - 1, d.y, 3, k => { reserved[k] = 1; });
  }

  const props: Prop[] = [];
  const place = (kind: PropKind, x: number, y: number, border = false) => {
    if (!inb(x, y)) return;
    const k = idx(x, y);
    if (propAt.has(k)) return;
    const p: Prop = { kind, x, y, v: Math.floor(R() * 4), border };
    props.push(p); propAt.set(k, p);
    block[k] = 1;
    if (border) hard[k] = 1;
  };

  // border (2 thick) with exit gaps
  const isExit = (x: number, y: number) => def.exits.some(e => x >= e.x - 0 && x < e.x + e.w && y >= e.y && y < e.y + e.h)
    || def.exits.some(e => (e.x === 0 && x <= 1 && y >= e.y && y < e.y + e.h) || (e.x === w - 1 && x >= w - 2 && y >= e.y && y < e.y + e.h)
      || (e.y === 0 && y <= 1 && x >= e.x && x < e.x + e.w) || (e.y + e.h === h && y >= h - 2 && x >= e.x && x < e.x + e.w));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const edge = x < 2 || y < 2 || x >= w - 2 || y >= h - 2;
    if (!edge) continue;
    if (isExit(x, y)) { reserved[idx(x, y)] = 1; ground[idx(x, y)] = T_ROAD; continue; }
    if (ground[idx(x, y)] === T_WATER) continue;
    place(def.border, x, y, true);
  }

  // fixed props
  for (const p of def.props ?? []) { place(p.kind, p.x, p.y); reserved[idx(p.x, p.y)] = 1; }

  // reserve people, search spots, boss + one ring around them
  const people: [number, number][] = [
    ...def.npcs.map(n => [n.x, n.y] as [number, number]),
    ...def.collectors.map(c => [c.x, c.y] as [number, number]),
    ...def.search.map(s => [s.x, s.y] as [number, number]),
    ...(def.boss ? [[def.boss.x, def.boss.y] as [number, number]] : []),
  ];
  for (const [px, py] of people) for (let y = py - 1; y <= py + 1; y++) for (let x = px - 1; x <= px + 1; x++) if (inb(x, y)) reserved[idx(x, y)] = 1;
  const [sx, sy] = def.start;
  for (let y = sy - 1; y <= sy + 1; y++) for (let x = sx - 1; x <= sx + 1; x++) if (inb(x, y)) reserved[idx(x, y)] = 1;

  // scatter
  for (const sc of def.scatter) {
    const n = Math.round(w * h * sc.density);
    for (let i = 0; i < n; i++) {
      const x = 2 + Math.floor(R() * (w - 4)), y = 2 + Math.floor(R() * (h - 4));
      const k = idx(x, y);
      if (reserved[k] || block[k] || ground[k] === T_WATER) continue;
      // keep one tile away from roads for walk space
      let nearRoad = false;
      for (let dy = -1; dy <= 1 && !nearRoad; dy++) for (let dx = -1; dx <= 1; dx++) if (inb(x + dx, y + dy) && ground[idx(x + dx, y + dy)] === T_ROAD) { nearRoad = true; break; }
      if (nearRoad && R() < 0.85) continue;
      place(sc.kind, x, y);
    }
  }

  // connectivity: carve cheapest path from start to every key point (props cost extra, hard blocks impassable)
  const targets: [number, number][] = [...people];
  for (const d of doors) targets.push([d.x, d.y]);
  for (const e of def.exits) targets.push([Math.min(Math.max(e.x + Math.floor(e.w / 2), 2), w - 3), Math.min(Math.max(e.y + Math.floor(e.h / 2), 2), h - 3)]);
  for (const s of def.spawns) targets.push([s.x + Math.floor(s.w / 2), s.y + Math.floor(s.h / 2)]);
  const removeProp = (k: number) => {
    const p = propAt.get(k);
    if (!p || p.border) return;
    propAt.delete(k);
    props.splice(props.indexOf(p), 1);
    block[k] = 0;
  };
  const occupied = new Set(people.map(([x, y]) => idx(x, y)));
  for (const [tx, ty] of targets) {
    const path = cheapest(w, h, idx(sx, sy), idx(tx, ty), k => (hard[k] ? Infinity : block[k] ? 8 : 1));
    for (const k of path) if (!occupied.has(k)) removeProp(k);
  }
  // also free the ring around each person so they can be reached from some side
  for (const [px, py] of people) {
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) {
      const x = px + dx, y = py + dy;
      if (inb(x, y) && !hard[idx(x, y)]) removeProp(idx(x, y));
    }
  }

  props.sort((a, b) => a.y - b.y);
  return { def, w, h, ground, block, props, propAt, doors };
}

/** Dijkstra on a small grid (4-dir). Returns tile indexes from start to goal. */
function cheapest(w: number, h: number, start: number, goal: number, cost: (k: number) => number): number[] {
  const dist = new Float64Array(w * h).fill(Infinity);
  const prev = new Int32Array(w * h).fill(-1);
  dist[start] = 0;
  const open: number[] = [start];
  while (open.length) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (dist[open[i]] < dist[open[bi]]) bi = i;
    const cur = open.splice(bi, 1)[0];
    if (cur === goal) break;
    const cx = cur % w, cy = (cur / w) | 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
      const nx = cx + dx, ny = cy + dy;
      if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
      const k = ny * w + nx;
      const c = k === goal ? 1 : cost(k);
      if (!isFinite(c)) continue;
      const nd = dist[cur] + c;
      if (nd < dist[k]) { dist[k] = nd; prev[k] = cur; open.push(k); }
    }
  }
  const out: number[] = [];
  for (let k = goal; k !== -1; k = prev[k]) out.push(k);
  return out.reverse();
}

/** A* for movement, 8-directional without corner cutting. Returns tile centers. */
export function findPath(map: ZoneMap, sx: number, sy: number, tx: number, ty: number, blocked: (x: number, y: number) => boolean): [number, number][] | null {
  const { w, h } = map;
  const inb = (x: number, y: number) => x >= 0 && y >= 0 && x < w && y < h;
  const free = (x: number, y: number) => inb(x, y) && !map.block[y * w + x] && !blocked(x, y);
  if (!inb(tx, ty)) return null;
  const start = sy * w + sx, goal = ty * w + tx;
  const g = new Float64Array(w * h).fill(Infinity);
  const prev = new Int32Array(w * h).fill(-1);
  const closed = new Uint8Array(w * h);
  g[start] = 0;
  const open: number[] = [start];
  const hf = (k: number) => { const x = k % w, y = (k / w) | 0; const dx = Math.abs(x - tx), dy = Math.abs(y - ty); return Math.max(dx, dy) + 0.41 * Math.min(dx, dy); };
  let iter = 0;
  while (open.length && iter++ < 6000) {
    let bi = 0;
    for (let i = 1; i < open.length; i++) if (g[open[i]] + hf(open[i]) < g[open[bi]] + hf(open[bi])) bi = i;
    const cur = open.splice(bi, 1)[0];
    if (cur === goal) break;
    closed[cur] = 1;
    const cx = cur % w, cy = (cur / w) | 0;
    for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue;
      const nx = cx + dx, ny = cy + dy;
      const k = ny * w + nx;
      if (!inb(nx, ny) || closed[k]) continue;
      if (k !== goal && !free(nx, ny)) continue;
      if (k === goal && map.block[k]) continue;
      if (dx && dy && (!free(cx + dx, cy) || !free(cx, cy + dy))) continue;
      const ng = g[cur] + (dx && dy ? 1.414 : 1);
      if (ng < g[k]) { g[k] = ng; prev[k] = cur; open.push(k); }
    }
  }
  if (prev[goal] === -1 && goal !== start) return null;
  const out: [number, number][] = [];
  for (let k = goal; k !== start && k !== -1; k = prev[k]) out.push([k % w, (k / w) | 0]);
  return out.reverse();
}

/** Nearest walkable tile to (x,y) (spiral search). */
export function nearestFree(map: ZoneMap, x: number, y: number, blocked: (x: number, y: number) => boolean): [number, number] | null {
  for (let r = 0; r < 6; r++) {
    let best: [number, number] | null = null, bd = Infinity;
    for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      const nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= map.w || ny >= map.h) continue;
      if (map.block[ny * map.w + nx] || blocked(nx, ny)) continue;
      const d = dx * dx + dy * dy;
      if (d < bd) { bd = d; best = [nx, ny]; }
    }
    if (best) return best;
  }
  return null;
}
