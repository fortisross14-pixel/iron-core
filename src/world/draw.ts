/**
 * World renderer (canvas 2D). Draws real art when it exists in the manifest,
 * otherwise procedural shapes in the same dark, rusty palette.
 */
import { W, type Ent } from './runtime';
import { T_ROAD, T_WATER, T_BRIDGE, T_VARIANT, rng, type ZoneMap, type Prop } from './mapgen';
import { img, ready, mechaSvg, personSvg, hasArt, TYPE_COLOR } from '../engine/assets';
import { MODELS } from '../data/models';
import { ZONES, type BuildingDef, type Look } from '../data/world';
import { G } from '../game/store';
import { npcMarker } from '../game/story';
import { ITEMS } from '../data/items';

export interface View { w: number; h: number; ts: number; dpr: number; camX: number; camY: number }

let baked: { zone: string; ts: number; canvas: HTMLCanvasElement } | null = null;

function shade(hex: string, f: number) {
  const n = parseInt(hex.slice(1), 16);
  const r = Math.min(255, Math.max(0, ((n >> 16) & 255) * f)), g = Math.min(255, Math.max(0, ((n >> 8) & 255) * f)), b = Math.min(255, Math.max(0, (n & 255) * f));
  return `rgb(${r | 0},${g | 0},${b | 0})`;
}

export function bake(map: ZoneMap, ts: number) {
  const c = document.createElement('canvas');
  c.width = map.w * ts; c.height = map.h * ts;
  const g = c.getContext('2d')!;
  const [base, variant, road, water] = map.def.ground;
  const R = rng(map.def.seed * 7);
  const zone = map.def.id;
  const groundArt = img(`tiles/${zone}_ground`), roadArt = img(`tiles/${zone}_road`);
  const pat = (im: HTMLImageElement | null) => {
    if (!ready(im)) return null;
    const p = g.createPattern(im, 'repeat')!;
    const s = (ts * 4) / im.naturalWidth;     // one texture covers 4×4 tiles
    p.setTransform(new DOMMatrix().scale(s, s));
    return p;
  };
  const gp = pat(groundArt), rp = pat(roadArt);
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    const t = map.ground[y * map.w + x];
    const px = x * ts, py = y * ts;
    if (t === T_WATER) {
      g.fillStyle = water; g.fillRect(px, py, ts, ts);
      g.strokeStyle = 'rgba(140,200,255,0.10)'; g.lineWidth = 2;
      g.beginPath(); g.moveTo(px + ts * 0.2, py + ts * (0.3 + R() * 0.4)); g.lineTo(px + ts * 0.6, py + ts * (0.3 + R() * 0.4)); g.stroke();
      continue;
    }
    if (t === T_BRIDGE) {
      g.fillStyle = water; g.fillRect(px, py, ts, ts);
      g.fillStyle = '#4a3828'; g.fillRect(px, py + 2, ts, ts - 4);
      g.fillStyle = '#2a1f16';
      for (let i = 0; i < 4; i++) g.fillRect(px, py + (i * ts) / 4, ts, 2);
      continue;
    }
    if (t === T_ROAD) {
      g.fillStyle = rp ?? road; g.fillRect(px, py, ts, ts);
      if (rp) { g.fillStyle = 'rgba(255, 214, 160, 0.13)'; g.fillRect(px, py, ts, ts); }   // roads read lighter than the ground
      if (!rp) for (let i = 0; i < 3; i++) { g.fillStyle = `rgba(0,0,0,${0.08 + R() * 0.1})`; g.fillRect(px + R() * ts, py + R() * ts, ts * 0.18, ts * 0.12); }
      continue;
    }
    g.fillStyle = gp ?? (t === T_VARIANT ? variant : base); g.fillRect(px, py, ts, ts);
    if (gp && t === T_VARIANT) { g.fillStyle = 'rgba(0,0,0,0.12)'; g.fillRect(px, py, ts, ts); }
    if (!gp) for (let i = 0; i < 5; i++) {
      g.fillStyle = R() < 0.5 ? 'rgba(0,0,0,0.12)' : 'rgba(255,220,170,0.04)';
      const s = 1 + R() * ts * 0.08;
      g.fillRect(px + R() * ts, py + R() * ts, s, s);
    }
  }
  // soft road edges
  g.globalAlpha = 0.25;
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    if (map.ground[y * map.w + x] !== T_ROAD) continue;
    g.fillStyle = road;
    g.beginPath(); g.arc(x * ts + ts / 2, y * ts + ts / 2, ts * 0.72, 0, Math.PI * 2); g.fill();
  }
  g.globalAlpha = 1;
  // water edge
  for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
    if (map.ground[y * map.w + x] !== T_WATER) continue;
    if (y > 0 && map.ground[(y - 1) * map.w + x] !== T_WATER) { g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x * ts, y * ts, ts, ts * 0.18); }
  }
  baked = { zone, ts, canvas: c };
  return c;
}

export function invalidateBake() { baked = null; }

// -------------------------------------------------------------- props
const PROP_SIZE: Record<string, number> = { tree: 1.6, deadtree: 1.5, rock: 1, scrap: 1.15, crate: 0.85, pylon: 1.2, lamp: 0.6, barrel: 0.7, bush: 0.9, stack: 1.1, gear: 1.2, cliff: 1.1, wall: 1.1 };

function drawPropShape(g: CanvasRenderingContext2D, p: Prop, cx: number, by: number, ts: number, t: number) {
  const v = p.v;
  g.lineWidth = Math.max(1.5, ts * 0.05);
  g.strokeStyle = '#0b0a0a';
  switch (p.kind) {
    case 'tree': case 'bush': {
      const big = p.kind === 'tree';
      if (big) { g.fillStyle = '#2a1d14'; g.fillRect(cx - ts * 0.08, by - ts * 0.7, ts * 0.16, ts * 0.7); }
      const greens = ['#2f4a26', '#3a5a2c', '#26401f', '#41552a'];
      const r = big ? ts * 0.55 : ts * 0.38;
      const cy = big ? by - ts * 1.0 : by - r * 0.8;
      g.fillStyle = greens[v];
      g.beginPath(); g.arc(cx, cy, r, 0, 7); g.arc(cx - r * 0.6, cy + r * 0.3, r * 0.7, 0, 7); g.arc(cx + r * 0.6, cy + r * 0.25, r * 0.7, 0, 7); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,200,0.07)'; g.beginPath(); g.arc(cx - r * 0.3, cy - r * 0.35, r * 0.4, 0, 7); g.fill();
      break;
    }
    case 'deadtree': {
      g.strokeStyle = '#2b2119'; g.lineWidth = ts * 0.12; g.lineCap = 'round';
      g.beginPath(); g.moveTo(cx, by); g.lineTo(cx, by - ts * 1.1);
      g.moveTo(cx, by - ts * 0.6); g.lineTo(cx - ts * 0.35, by - ts * 1.0);
      g.moveTo(cx, by - ts * 0.8); g.lineTo(cx + ts * 0.4, by - ts * 1.25); g.stroke();
      g.lineCap = 'butt';
      break;
    }
    case 'rock': case 'cliff': case 'wall': {
      const cols = p.kind === 'cliff' ? ['#3a3a3e', '#323236', '#2c2d31', '#38363a'] : ['#4a4640', '#55504a', '#3f3b36', '#4c463d'];
      g.fillStyle = cols[v];
      const hgt = p.kind === 'cliff' ? ts * 1.1 : ts * 0.6;
      g.beginPath();
      g.moveTo(cx - ts * 0.48, by); g.lineTo(cx - ts * 0.4, by - hgt * 0.7); g.lineTo(cx - ts * 0.1, by - hgt); g.lineTo(cx + ts * 0.3, by - hgt * 0.85); g.lineTo(cx + ts * 0.48, by - hgt * 0.3); g.lineTo(cx + ts * 0.45, by);
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,0.06)'; g.fillRect(cx - ts * 0.3, by - hgt * 0.8, ts * 0.25, hgt * 0.3);
      break;
    }
    case 'scrap': {
      const cols = ['#5a3a24', '#6b4a2a', '#4a3a30', '#5e4632'];
      g.fillStyle = cols[v];
      g.beginPath(); g.moveTo(cx - ts * 0.55, by); g.lineTo(cx - ts * 0.25, by - ts * 0.55); g.lineTo(cx + ts * 0.05, by - ts * 0.4); g.lineTo(cx + ts * 0.3, by - ts * 0.7); g.lineTo(cx + ts * 0.55, by); g.closePath(); g.fill(); g.stroke();
      g.strokeStyle = '#8a5a30'; g.beginPath(); g.moveTo(cx - ts * 0.2, by - ts * 0.3); g.lineTo(cx + ts * 0.3, by - ts * 0.2); g.stroke();
      g.fillStyle = '#2a2420'; g.beginPath(); g.arc(cx + ts * 0.15, by - ts * 0.25, ts * 0.12, 0, 7); g.fill(); g.stroke();
      break;
    }
    case 'crate': {
      g.fillStyle = '#6b4a2a'; g.fillRect(cx - ts * 0.35, by - ts * 0.6, ts * 0.7, ts * 0.6); g.strokeRect(cx - ts * 0.35, by - ts * 0.6, ts * 0.7, ts * 0.6);
      g.beginPath(); g.moveTo(cx - ts * 0.35, by - ts * 0.6); g.lineTo(cx + ts * 0.35, by); g.stroke();
      break;
    }
    case 'barrel': {
      g.fillStyle = v % 2 ? '#5a2a1a' : '#3a4a3a';
      g.fillRect(cx - ts * 0.25, by - ts * 0.6, ts * 0.5, ts * 0.6); g.strokeRect(cx - ts * 0.25, by - ts * 0.6, ts * 0.5, ts * 0.6);
      g.fillStyle = '#ffb000'; g.fillRect(cx - ts * 0.25, by - ts * 0.4, ts * 0.5, ts * 0.06);
      break;
    }
    case 'pylon': {
      g.fillStyle = '#3a3f4a';
      g.beginPath(); g.moveTo(cx - ts * 0.3, by); g.lineTo(cx - ts * 0.06, by - ts * 2.2); g.lineTo(cx + ts * 0.06, by - ts * 2.2); g.lineTo(cx + ts * 0.3, by); g.closePath(); g.fill(); g.stroke();
      const flick = 0.6 + 0.4 * Math.sin(t * 9 + p.x);
      g.fillStyle = `rgba(255,225,74,${flick})`; g.beginPath(); g.arc(cx, by - ts * 2.25, ts * 0.13, 0, 7); g.fill();
      break;
    }
    case 'lamp': {
      g.fillStyle = '#1f1d1c'; g.fillRect(cx - ts * 0.04, by - ts * 1.3, ts * 0.08, ts * 1.3);
      g.fillStyle = '#ffc45a'; g.beginPath(); g.arc(cx, by - ts * 1.35, ts * 0.12, 0, 7); g.fill(); g.stroke();
      break;
    }
    case 'stack': {
      g.fillStyle = '#3a2f28';
      g.fillRect(cx - ts * 0.25, by - ts * 1.9, ts * 0.5, ts * 1.9); g.strokeRect(cx - ts * 0.25, by - ts * 1.9, ts * 0.5, ts * 1.9);
      g.fillStyle = '#ffb000'; g.fillRect(cx - ts * 0.25, by - ts * 1.6, ts * 0.5, ts * 0.08);
      break;
    }
    case 'gear': {
      g.save(); g.translate(cx, by - ts * 0.35); g.scale(1, 0.55);
      g.fillStyle = '#4a3a2c'; g.beginPath();
      for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2; const r = i % 2 ? ts * 0.5 : ts * 0.62; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
      g.closePath(); g.fill(); g.stroke();
      g.fillStyle = '#1a1512'; g.beginPath(); g.arc(0, 0, ts * 0.18, 0, 7); g.fill();
      g.restore();
      break;
    }
  }
}

function drawProp(g: CanvasRenderingContext2D, p: Prop, v: View, t: number) {
  const ts = v.ts;
  const cx = (p.x + 0.5) * ts - v.camX, by = (p.y + 1) * ts - v.camY - ts * 0.1;
  const key = `props/${p.kind}`;
  if (hasArt(key)) {
    const im = img(key);
    if (ready(im)) {
      const wpx = ts * (PROP_SIZE[p.kind] ?? 1) * 1.1;
      const hpx = wpx * (im.naturalHeight / im.naturalWidth);
      g.drawImage(im, cx - wpx / 2, by - hpx + ts * 0.1, wpx, hpx);
      return;
    }
  }
  drawPropShape(g, p, cx, by, ts, t);
}

// -------------------------------------------------------------- buildings
function drawBuilding(g: CanvasRenderingContext2D, b: BuildingDef, v: View) {
  const ts = v.ts;
  const x = b.x * ts - v.camX, y = b.y * ts - v.camY, w = b.w * ts, h = b.h * ts;
  const key = `buildings/${b.id}`;
  if (hasArt(key)) {
    const im = img(key);
    if (ready(im)) {
      const iw = w * 1.08, ih = iw * (im.naturalHeight / im.naturalWidth);
      g.drawImage(im, x - (iw - w) / 2, y + h - ih + ts * 0.15, iw, ih);
      label(g, b.label, x + w / 2, y + h - ih + ts * 0.15 - 4, ts);
      return;
    }
  }
  const wallH = ts * 1.8;
  g.lineWidth = 3; g.strokeStyle = '#0b0a0a';
  // shadow
  g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + ts * 0.2, y + h - ts * 0.1, w, ts * 0.35);
  // wall
  g.fillStyle = b.wall; g.fillRect(x, y + h - wallH, w, wallH); g.strokeRect(x, y + h - wallH, w, wallH);
  for (let i = 1; i < b.w; i++) { g.fillStyle = 'rgba(0,0,0,0.15)'; g.fillRect(x + i * ts - 1, y + h - wallH, 2, wallH); }
  // roof
  g.fillStyle = b.roof;
  g.beginPath();
  g.moveTo(x - ts * 0.25, y + h - wallH);
  g.lineTo(x + ts * 0.25, y - ts * 0.3);
  g.lineTo(x + w - ts * 0.25, y - ts * 0.3);
  g.lineTo(x + w + ts * 0.25, y + h - wallH);
  g.closePath(); g.fill(); g.stroke();
  g.fillStyle = 'rgba(255,255,255,0.05)';
  for (let i = 0; i < 6; i++) g.fillRect(x, y - ts * 0.3 + ((h - wallH + ts * 0.3) * i) / 6, w, 2);
  // windows
  const win = '#ffb347';
  for (let i = 0; i < b.w; i++) {
    if (i === Math.floor(b.w / 2)) continue;
    if (i % 2) continue;
    const wx = x + i * ts + ts * 0.3, wy = y + h - wallH + ts * 0.45;
    g.fillStyle = win; g.globalAlpha = 0.85; g.fillRect(wx, wy, ts * 0.4, ts * 0.45); g.globalAlpha = 1; g.strokeRect(wx, wy, ts * 0.4, ts * 0.45);
  }
  // door
  const dx = x + Math.floor(b.w / 2) * ts + ts * 0.18;
  g.fillStyle = '#1a120d'; g.fillRect(dx, y + h - ts * 1.05, ts * 0.64, ts * 1.05); g.strokeRect(dx, y + h - ts * 1.05, ts * 0.64, ts * 1.05);
  g.fillStyle = 'rgba(255,170,60,0.35)'; g.fillRect(dx + 3, y + h - ts * 1.0, ts * 0.64 - 6, ts * 0.2);
  label(g, b.label, x + w / 2, y + h - wallH - ts * 0.05, ts);
}

function label(g: CanvasRenderingContext2D, text: string, cx: number, y: number, ts: number) {
  g.font = `700 ${Math.max(10, ts * 0.26)}px 'JetBrains Mono', monospace`;
  const tw = g.measureText(text).width + 12;
  g.fillStyle = 'rgba(10,8,6,0.85)'; g.fillRect(cx - tw / 2, y - ts * 0.38, tw, ts * 0.36);
  g.strokeStyle = '#ffb000'; g.lineWidth = 1; g.strokeRect(cx - tw / 2, y - ts * 0.38, tw, ts * 0.36);
  g.fillStyle = '#ffd890'; g.textAlign = 'center'; g.textBaseline = 'middle';
  g.fillText(text, cx, y - ts * 0.2);
}

// -------------------------------------------------------------- characters
function personImg(key: string, look: Look) {
  return img(`characters/${key}`, () => personSvg(look));
}
function mechaImg(sp: string) {
  return img(`mechas/${sp}`, () => mechaSvg(sp));
}

function drawSprite(g: CanvasRenderingContext2D, im: HTMLImageElement | null, cx: number, by: number, heightPx: number, face: number, bob: number, squash = 1) {
  // shadow
  g.fillStyle = 'rgba(0,0,0,0.45)';
  g.beginPath(); g.ellipse(cx, by, heightPx * 0.26, heightPx * 0.08, 0, 0, 7); g.fill();
  if (!ready(im)) return;
  const ar = im.naturalWidth / im.naturalHeight;
  const hh = heightPx * squash, ww = heightPx * ar * (2 - squash);
  g.save();
  g.translate(cx, by - bob);
  if (face > 0) g.scale(-1, 1);   // art faces left; mirror when moving right
  g.drawImage(im, -ww / 2, -hh, ww, hh);
  g.restore();
}

export function nameTag(g: CanvasRenderingContext2D, text: string, cx: number, y: number, ts: number, color = '#e8e0d0') {
  g.font = `600 ${Math.max(10, ts * 0.24)}px 'DM Sans', sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'bottom';
  g.lineWidth = 3; g.strokeStyle = 'rgba(0,0,0,0.85)'; g.strokeText(text, cx, y);
  g.fillStyle = color; g.fillText(text, cx, y);
}

export function marker(g: CanvasRenderingContext2D, ch: string, cx: number, y: number, ts: number, t: number, color: string) {
  const b = Math.sin(t * 5) * ts * 0.06;
  g.font = `900 ${ts * 0.55}px Anton, sans-serif`;
  g.textAlign = 'center'; g.textBaseline = 'bottom';
  g.lineWidth = 4; g.strokeStyle = '#000'; g.strokeText(ch, cx, y + b);
  g.fillStyle = color; g.fillText(ch, cx, y + b);
}

// -------------------------------------------------------------- particles
type Part = { x: number; y: number; vx: number; vy: number; life: number; max: number; c: string; s: number };
const parts: Part[] = [];
export function burst(x: number, y: number, c: string, n = 10) {
  for (let i = 0; i < n; i++) parts.push({ x, y, vx: (Math.random() - 0.5) * 3, vy: -Math.random() * 3, life: 0, max: 0.5 + Math.random() * 0.4, c, s: 0.06 + Math.random() * 0.06 });
}

// -------------------------------------------------------------- main
export function render(g: CanvasRenderingContext2D, v: View, dt: number) {
  const map = W.map;
  if (!map) return;
  const ts = v.ts, t = W.time;
  if (!baked || baked.zone !== map.def.id || baked.ts !== ts) bake(map, ts);
  const p = W.player;

  // camera with shake
  let sx = 0, sy = 0;
  if (W.shake > 0 && !G.reduceShake) { sx = (Math.random() - 0.5) * W.shake * 14; sy = (Math.random() - 0.5) * W.shake * 14; }
  W.shake = Math.max(0, W.shake - dt * 2.5);
  const mw = map.w * ts, mh = map.h * ts;
  v.camX = mw <= v.w ? (mw - v.w) / 2 : Math.min(mw - v.w, Math.max(0, p.x * ts - v.w / 2)) + sx;
  v.camY = mh <= v.h ? (mh - v.h) / 2 : Math.min(mh - v.h, Math.max(0, p.y * ts - v.h / 2)) + sy;
  v.camX = Math.round(v.camX); v.camY = Math.round(v.camY);

  g.fillStyle = '#050405'; g.fillRect(0, 0, v.w, v.h);
  g.drawImage(baked!.canvas, -v.camX, -v.camY);

  // exits glow
  for (const ex of map.def.exits) {
    const locked = ex.requires && !G.save?.flags[ex.requires];
    const a = 0.25 + 0.15 * Math.sin(t * 3);
    g.fillStyle = locked ? `rgba(255,60,40,${a})` : `rgba(255,190,80,${a})`;
    g.fillRect(ex.x * ts - v.camX, ex.y * ts - v.camY, ex.w * ts, ex.h * ts);
  }

  // click marker
  if (W.marker) {
    const k = W.marker.t / 0.6;
    g.strokeStyle = `rgba(255,190,80,${1 - k})`; g.lineWidth = 2;
    g.beginPath(); g.ellipse(W.marker.x * ts - v.camX, W.marker.y * ts - v.camY, ts * (0.2 + k * 0.4), ts * (0.1 + k * 0.2), 0, 0, 7); g.stroke();
  }

  // y-sorted drawables
  type D = { y: number; f: () => void };
  const list: D[] = [];
  const inView = (x: number, y: number, m = 3) => x * ts > v.camX - m * ts && x * ts < v.camX + v.w + m * ts && y * ts > v.camY - m * ts && y * ts < v.camY + v.h + m * 2 * ts;
  for (const pr of map.props) if (inView(pr.x, pr.y)) list.push({ y: pr.y + 0.9, f: () => drawProp(g, pr, v, t) });
  for (const b of map.def.buildings) list.push({ y: b.y + b.h - 0.05, f: () => drawBuilding(g, b, v) });
  for (const e of W.ents) if (inView(e.x, e.y)) list.push({ y: e.y, f: () => drawEnt(g, e, v, t) });
  list.push({
    y: p.y, f: () => {
      const cx = p.x * ts - v.camX, by = p.y * ts - v.camY + ts * 0.3;
      const bob = p.moving ? Math.abs(Math.sin(p.walkT * 11)) * ts * 0.08 : Math.sin(t * 2) * ts * 0.015;
      const sq = p.moving ? 1 - Math.abs(Math.sin(p.walkT * 11)) * 0.04 : 1;
      drawSprite(g, personImg('player', { coat: '#3b2a20', accent: '#ffb000', hat: 'goggles' }), cx, by, ts * 1.45, p.face, bob, sq);
      // starter follows
      const lead = G.save?.party.find(m => m.hp > 0);
      if (lead) {
        const fx = cx - p.face * ts * 0.75, fb = by - ts * 0.05;
        drawSprite(g, mechaImg(lead.species), fx, fb, ts * 0.95, p.face, Math.abs(Math.sin(t * 4)) * ts * 0.05);
      }
    },
  });
  list.sort((a, b) => a.y - b.y);
  for (const d of list) d.f();

  // particles: ambient embers in wild zones
  if (map.def.kind === 'wild' && Math.random() < dt * 6) {
    parts.push({ x: (v.camX + Math.random() * v.w) / ts, y: (v.camY + v.h) / ts, vx: (Math.random() - 0.5) * 0.4, vy: -0.6 - Math.random() * 0.6, life: 0, max: 4 + Math.random() * 3, c: Math.random() < 0.5 ? '#ff8a3a' : '#ffc46a', s: 0.04 });
  }
  for (let i = parts.length - 1; i >= 0; i--) {
    const q = parts[i];
    q.life += dt;
    if (q.life > q.max) { parts.splice(i, 1); continue; }
    q.x += q.vx * dt; q.y += q.vy * dt;
    g.globalAlpha = 1 - q.life / q.max;
    g.fillStyle = q.c;
    g.fillRect(q.x * ts - v.camX, q.y * ts - v.camY, q.s * ts, q.s * ts);
  }
  g.globalAlpha = 1;

  drawLight(g, v, map, t);

  // name tags and markers on top of darkness
  for (const e of W.ents) {
    if (!inView(e.x, e.y)) continue;
    const cx = e.x * ts - v.camX, top = e.y * ts - v.camY - ts * 1.25;
    if (e.kind === 'npc') {
      const m = npcMarker(e.id);
      if (m) marker(g, m, cx, top - ts * 0.3, ts, t, m === '?' ? '#7fd04b' : '#ffb000');
      nameTag(g, e.def.name, cx, top, ts);
    } else if (e.kind === 'collector') {
      if (e.noticed > 0) marker(g, '!', cx, top - ts * 0.3, ts, t, '#ff5a3a');
      nameTag(g, e.noticed < 0 ? e.def.name : `${e.def.name} · ${e.def.title}`, cx, top, ts, e.noticed < 0 ? '#9a9080' : '#ffb27a');
    } else if (e.kind === 'boss') {
      nameTag(g, e.def.name, cx, e.y * ts - v.camY - ts * 1.9, ts, '#ff5a3a');
    } else if (e.kind === 'pedestal') {
      const sp = MODELS[e.sp];
      nameTag(g, sp?.surname ?? e.sp, cx, e.y * ts - v.camY - ts * 0.95, ts * 0.9, TYPE_COLOR[sp?.type ?? 'steel']);
    } else if (e.kind === 'station') {
      nameTag(g, e.def.label, cx, e.y * ts - v.camY - ts * 0.6, ts * 0.85, '#ffd890');
    } else if (e.kind === 'wild') {
      const sp = MODELS[e.sp];
      nameTag(g, `${sp?.surname ?? e.sp} · ${e.lv}`, cx, e.y * ts - v.camY - ts * 0.85, ts * 0.85, TYPE_COLOR[sp?.type ?? 'steel']);
    }
  }
}

function drawEnt(g: CanvasRenderingContext2D, e: Ent, v: View, t: number) {
  const ts = v.ts;
  const cx = e.x * ts - v.camX, by = e.y * ts - v.camY + ts * 0.3;
  const p = W.player;
  const faceToPlayer = p.x < e.x ? -1 : 1;
  switch (e.kind) {
    case 'npc':
      drawSprite(g, personImg(e.id, e.def.look), cx, by, ts * (e.def.look.big ? 1.55 : 1.4), faceToPlayer, Math.sin(t * 2 + e.x) * ts * 0.015);
      break;
    case 'collector': {
      drawSprite(g, personImg(e.id, e.def.look), cx, by, ts * 1.4, faceToPlayer, Math.sin(t * 2 + e.x) * ts * 0.015);
      const lead = e.def.team[0];
      if (e.noticed >= 0) drawSprite(g, mechaImg(lead.sp), cx + ts * 0.7, by, ts * 0.85, faceToPlayer, Math.abs(Math.sin(t * 3 + e.y)) * ts * 0.04);
      break;
    }
    case 'boss': {
      const pulse = 1 + Math.sin(t * 3) * 0.03;
      g.fillStyle = `rgba(255,60,30,${0.18 + 0.1 * Math.sin(t * 4)})`;
      g.beginPath(); g.ellipse(cx, by, ts * 1.1, ts * 0.4, 0, 0, 7); g.fill();
      drawSprite(g, mechaImg(e.def.team[0].sp), cx, by, ts * 2.3 * pulse, faceToPlayer, 0);
      break;
    }
    case 'pedestal':
      drawSprite(g, mechaImg(e.sp), cx, by, ts * 1.1, 1, Math.sin(t * 2.5 + e.x * 3) * ts * 0.02);
      break;
    case 'wild': {
      const moving = e.path.length > 0;
      const bob = moving ? Math.abs(Math.sin(t * 10 + e.x)) * ts * 0.06 : Math.sin(t * 2.5 + e.x * 3) * ts * 0.02;
      drawSprite(g, mechaImg(e.sp), cx, by, ts * 1.0, e.face, bob);
      break;
    }
    case 'search': {
      const key = `props/${e.def.kind === 'crate' ? 'crate_loot' : 'scrap_loot'}`;
      const im = hasArt(key) ? img(key) : null;
      if (ready(im)) {
        const wpx = ts * 1.1, hpx = wpx * (im.naturalHeight / im.naturalWidth);
        g.drawImage(im, cx - wpx / 2, by - hpx, wpx, hpx);
      } else drawPropShape(g, { kind: e.def.kind, x: 0, y: 0, v: 1 }, cx, by, ts, t);
      // glint
      const a = (Math.sin(t * 3 + e.x) + 1) / 2;
      g.fillStyle = `rgba(255,220,120,${0.3 + a * 0.6})`;
      star(g, cx + ts * 0.2, by - ts * 0.75, ts * (0.08 + a * 0.06));
      break;
    }
    case 'loot': {
      const it = e.item ? ITEMS[e.item] : null;
      const y = by - ts * 0.2 - Math.abs(Math.sin(e.t * 4)) * ts * 0.1;
      g.fillStyle = 'rgba(0,0,0,0.4)'; g.beginPath(); g.ellipse(cx, by - ts * 0.1, ts * 0.2, ts * 0.06, 0, 0, 7); g.fill();
      g.fillStyle = it ? it.color : '#ffd24a';
      g.beginPath(); g.arc(cx, y, ts * 0.16, 0, 7); g.fill();
      g.strokeStyle = '#000'; g.lineWidth = 2; g.stroke();
      g.fillStyle = `rgba(255,255,255,${0.5 + 0.5 * Math.sin(e.t * 6)})`;
      star(g, cx + ts * 0.12, y - ts * 0.15, ts * 0.08);
      break;
    }
  }
}

function star(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  g.beginPath();
  g.moveTo(x, y - r); g.lineTo(x + r * 0.3, y - r * 0.3); g.lineTo(x + r, y); g.lineTo(x + r * 0.3, y + r * 0.3);
  g.lineTo(x, y + r); g.lineTo(x - r * 0.3, y + r * 0.3); g.lineTo(x - r, y); g.lineTo(x - r * 0.3, y - r * 0.3);
  g.closePath(); g.fill();
}

// -------------------------------------------------------------- lighting
let lightCanvas: HTMLCanvasElement | null = null;
function drawLight(g: CanvasRenderingContext2D, v: View, map: ZoneMap, t: number) {
  const dark = map.def.dark;
  if (dark <= 0) return;
  if (!lightCanvas) lightCanvas = document.createElement('canvas');
  if (lightCanvas.width !== v.w || lightCanvas.height !== v.h) { lightCanvas.width = v.w; lightCanvas.height = v.h; }
  const l = lightCanvas.getContext('2d')!;
  l.globalCompositeOperation = 'source-over';
  l.clearRect(0, 0, v.w, v.h);
  l.fillStyle = `rgba(6,4,8,${dark})`;
  l.fillRect(0, 0, v.w, v.h);
  l.globalCompositeOperation = 'destination-out';
  const hole = (x: number, y: number, r: number, a = 1) => {
    const gr = l.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
    l.fillStyle = gr; l.beginPath(); l.arc(x, y, r, 0, 7); l.fill();
  };
  const ts = v.ts;
  const p = W.player;
  hole(p.x * ts - v.camX, p.y * ts - v.camY, ts * (map.def.kind === 'town' ? 9 : 6.5));
  const flick = 0.9 + 0.1 * Math.sin(t * 7);
  for (const pr of map.props) {
    if (pr.kind === 'lamp') hole((pr.x + 0.5) * ts - v.camX, (pr.y - 0.3) * ts - v.camY, ts * 3.2 * flick, 0.9);
    if (pr.kind === 'pylon') hole((pr.x + 0.5) * ts - v.camX, (pr.y - 1.2) * ts - v.camY, ts * 2.6, 0.7);
  }
  for (const b of map.def.buildings) hole((b.x + b.w / 2) * ts - v.camX, (b.y + b.h) * ts - v.camY, ts * 2.5, 0.6);
  for (const e of W.ents) if (e.kind === 'search' || e.kind === 'loot') hole(e.x * ts - v.camX, e.y * ts - v.camY, ts * 1.2, 0.6);
  g.drawImage(lightCanvas, 0, 0);
  // warm vignette
  const vg = g.createRadialGradient(v.w / 2, v.h / 2, Math.min(v.w, v.h) * 0.35, v.w / 2, v.h / 2, Math.max(v.w, v.h) * 0.75);
  vg.addColorStop(0, 'rgba(0,0,0,0)'); vg.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = vg; g.fillRect(0, 0, v.w, v.h);
  // lamp glow (additive)
  g.globalCompositeOperation = 'lighter';
  for (const pr of map.props) {
    if (pr.kind !== 'lamp') continue;
    const x = (pr.x + 0.5) * ts - v.camX, y = (pr.y - 0.3) * ts - v.camY;
    const gr = g.createRadialGradient(x, y, 0, x, y, ts * 1.6);
    gr.addColorStop(0, 'rgba(255,170,60,0.25)'); gr.addColorStop(1, 'rgba(255,170,60,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, ts * 1.6, 0, 7); g.fill();
  }
  g.globalCompositeOperation = 'source-over';
}

/** Entity under a screen point (for tap/click). */
export function pick(v: View, sx: number, sy: number): Ent | null {
  const wx = (sx + v.camX) / v.ts, wy = (sy + v.camY) / v.ts;
  let best: Ent | null = null, bd = 0.85;
  for (const e of W.ents) {
    // sprites stand up from their tile, so test a point a bit above the feet too
    const d = Math.min(Math.hypot(e.x - wx, e.y - wy), Math.hypot(e.x - wx, e.y - 0.6 - wy));
    if (d < bd) { bd = d; best = e; }
  }
  return best;
}
export { ZONES };
