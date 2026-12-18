/**
 * PLACEHOLDER 3D MODELS built from primitives. Each one is replaced automatically
 * when a real .glb arrives (see models.ts). Sizes here define the game's scale:
 * 1 unit = 1 map tile ≈ 1 m. People ~1.7 tall, mechas ~1.0–2.4 tall.
 */
import * as THREE from 'three';
import { MODELS } from '../data/models';
import type { MechaType } from '../data/types';
import type { Look, PropKind, BuildingDef } from '../data/world';

export const TYPE_HEX: Record<MechaType, number> = {
  fire: 0xff6a2a, water: 0x3aa0ff, lightning: 0xffd23a, ice: 0x9fe8ff,
  earth: 0xc08a4a, bio: 0x6fd04b, steel: 0x9fc4ff, mental: 0xc27bff,
};
const TYPE_BODY: Record<MechaType, [number, number]> = {
  fire: [0x8a3a1e, 0x3a1a10], water: [0x28507a, 0x142a44], lightning: [0x6b5a1c, 0x2c2a1a],
  ice: [0x5f7f94, 0x2e4352], earth: [0x6b5236, 0x3a2c1e], bio: [0x3f6b2e, 0x1f3a18],
  steel: [0x5f6670, 0x2f343a], mental: [0x4f3a6e, 0x261c38],
};

// ---------- shared materials (cached by key) ----------
const mats = new Map<string, THREE.Material>();
export function metal(color: number, rough = 0.55, metalness = 0.75) {
  const k = `m${color}-${rough}-${metalness}`;
  let m = mats.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness }); mats.set(k, m); }
  return m;
}
export function matte(color: number, rough = 0.9) {
  const k = `d${color}-${rough}`;
  let m = mats.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.05 }); mats.set(k, m); }
  return m;
}
export function glow(color: number, intensity = 3) {
  const k = `g${color}-${intensity}`;
  let m = mats.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ color: 0x000000, emissive: color, emissiveIntensity: intensity, roughness: 0.4 }); mats.set(k, m); }
  return m;
}

// ---------- shared geometries ----------
const G = {
  box: new THREE.BoxGeometry(1, 1, 1),
  sphere: new THREE.SphereGeometry(0.5, 16, 12),
  cyl: new THREE.CylinderGeometry(0.5, 0.5, 1, 12),
  cone: new THREE.ConeGeometry(0.5, 1, 12),
  ico: new THREE.IcosahedronGeometry(0.5, 0),
  dodeca: new THREE.DodecahedronGeometry(0.5, 0),
  torus: new THREE.TorusGeometry(0.5, 0.12, 8, 20),
  capsule: new THREE.CapsuleGeometry(0.5, 1, 4, 10),
};
Object.values(G).forEach(g => { (g as any).__shared = true; });

function part(geo: THREE.BufferGeometry, mat: THREE.Material, sx: number, sy: number, sz: number, x = 0, y = 0, z = 0, parent?: THREE.Object3D) {
  const m = new THREE.Mesh(geo, mat);
  m.scale.set(sx, sy, sz);
  m.position.set(x, y, z);
  m.castShadow = true;
  m.receiveShadow = true;
  parent?.add(m);
  return m;
}

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

export interface Rig {
  body?: THREE.Object3D;
  legs: THREE.Object3D[];
  arms: THREE.Object3D[];
  head?: THREE.Object3D;
}

export function mechaScale(sp: string) {
  const r = MODELS[sp]?.rarity;
  return r === 'legendary' || r === 'god' ? 1.5 : r === 'epic' ? 1.3 : r === 'rare' ? 1.15 : 1;
}

// ---------- mecha ----------
export function makeMecha(sp: string): THREE.Group {
  const d = MODELS[sp];
  const type: MechaType = d?.type ?? 'steel';
  const h = hash(sp);
  const [c1, c2] = TYPE_BODY[type];
  const body = (h % 3);           // 0 round, 1 boxy, 2 tall
  const legsKind = (h >> 3) % 3;  // 0 biped, 1 quad, 2 treads
  const horns = (h >> 7) % 3;
  const twoEyes = ((h >> 5) % 2) === 1;
  const g = new THREE.Group();
  const rig: Rig = { legs: [], arms: [] };
  const mA = metal(c1), mB = metal(c2, 0.7), eye = glow(TYPE_HEX[type], type === 'steel' || type === 'ice' ? 1.3 : 2.2), core = glow(TYPE_HEX[type], type === 'steel' || type === 'ice' ? 1.5 : 2.6);

  const hip = 0.42;
  if (legsKind === 0) {
    for (const s of [-1, 1]) {
      const pivot = new THREE.Group(); pivot.position.set(s * 0.2, hip, 0); g.add(pivot);
      part(G.box, mB, 0.16, 0.42, 0.18, 0, -0.21, 0, pivot);
      part(G.box, mA, 0.24, 0.08, 0.3, 0, -0.4, 0.04, pivot);
      rig.legs.push(pivot);
    }
  } else if (legsKind === 1) {
    for (const [x, z] of [[-0.25, 0.2], [0.25, 0.2], [-0.25, -0.2], [0.25, -0.2]]) {
      const pivot = new THREE.Group(); pivot.position.set(x, hip, z); g.add(pivot);
      part(G.cyl, mB, 0.12, 0.44, 0.12, 0, -0.22, 0, pivot);
      rig.legs.push(pivot);
    }
  } else {
    for (const s of [-1, 1]) {
      const t = part(G.box, matte(0x1a1612, 0.8), 0.2, 0.26, 0.7, s * 0.28, 0.13, 0, g);
      part(G.cyl, mB, 0.22, 0.12, 0.22, s * 0.28, 0.13, 0.28, g).rotation.z = Math.PI / 2;
      part(G.cyl, mB, 0.22, 0.12, 0.22, s * 0.28, 0.13, -0.28, g).rotation.z = Math.PI / 2;
      rig.legs.push(t);
    }
  }

  const torso = new THREE.Group(); torso.position.y = hip + 0.05; g.add(torso); rig.body = torso;
  if (body === 0) part(G.sphere, mA, 0.72, 0.62, 0.6, 0, 0.3, 0, torso);
  if (body === 1) part(G.box, mA, 0.68, 0.56, 0.48, 0, 0.3, 0, torso);
  if (body === 2) part(G.cyl, mA, 0.5, 0.7, 0.44, 0, 0.36, 0, torso);
  part(G.sphere, core, 0.16, 0.16, 0.1, 0, 0.3, body === 1 ? 0.25 : 0.28, torso);
  // shoulder plates + rust plate
  part(G.box, mB, 0.22, 0.12, 0.32, -0.42, 0.52, 0, torso);
  part(G.box, mB, 0.22, 0.12, 0.32, 0.42, 0.52, 0, torso);
  // vents glow on the back for fire/lightning
  if (type === 'fire' || type === 'lightning') { part(G.cyl, mB, 0.08, 0.3, 0.08, -0.15, 0.7, -0.18, torso); part(G.cyl, mB, 0.08, 0.3, 0.08, 0.15, 0.7, -0.18, torso); part(G.sphere, eye, 0.07, 0.07, 0.07, -0.15, 0.86, -0.18, torso); part(G.sphere, eye, 0.07, 0.07, 0.07, 0.15, 0.86, -0.18, torso); }

  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * 0.44, 0.48, 0); torso.add(pivot);
    part(G.box, mB, 0.14, 0.42, 0.16, 0, -0.2, 0, pivot);
    part(G.box, mA, 0.2, 0.16, 0.2, 0, -0.44, 0.02, pivot);
    rig.arms.push(pivot);
  }

  const head = new THREE.Group(); head.position.y = 0.72; torso.add(head); rig.head = head;
  part(body === 0 ? G.sphere : G.box, mA, 0.4, 0.32, 0.36, 0, 0.12, 0, head);
  if (twoEyes) { part(G.sphere, eye, 0.1, 0.1, 0.06, -0.09, 0.14, 0.18, head); part(G.sphere, eye, 0.1, 0.1, 0.06, 0.09, 0.14, 0.18, head); }
  else part(G.box, eye, 0.26, 0.06, 0.04, 0, 0.14, 0.19, head);
  if (horns === 1) { const l = part(G.cone, mB, 0.08, 0.26, 0.08, -0.16, 0.34, 0, head); l.rotation.z = 0.5; const r = part(G.cone, mB, 0.08, 0.26, 0.08, 0.16, 0.34, 0, head); r.rotation.z = -0.5; }
  if (horns === 2) { part(G.cyl, mB, 0.03, 0.3, 0.03, 0, 0.42, 0, head); part(G.sphere, eye, 0.08, 0.08, 0.08, 0, 0.58, 0, head); }

  const s = mechaScale(sp);
  g.scale.setScalar(s);
  g.userData.rig = rig;
  return g;
}

// ---------- person ----------
function hexOf(css: string) { return parseInt(css.replace('#', ''), 16); }
export function makePerson(look: Look): THREE.Group {
  const g = new THREE.Group();
  const rig: Rig = { legs: [], arms: [] };
  const coat = matte(hexOf(look.coat), 0.85), acc = matte(hexOf(look.accent), 0.6), skin = matte(0xc9a184, 0.8), dark = matte(0x1d1915, 0.9);
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * 0.1, 0.78, 0); g.add(pivot);
    part(G.box, dark, 0.13, 0.76, 0.14, 0, -0.38, 0, pivot);
    rig.legs.push(pivot);
  }
  const torso = new THREE.Group(); torso.position.y = 0.78; g.add(torso); rig.body = torso;
  // long coat (Diablo silhouette)
  part(G.cyl, coat, 0.5, 0.62, 0.34, 0, 0.32, 0, torso);
  const skirt = part(G.cone, coat, 0.62, 0.5, 0.42, 0, -0.05, 0, torso); skirt.rotation.x = Math.PI;
  part(G.box, acc, 0.46, 0.06, 0.36, 0, 0.1, 0, torso);       // belt
  part(G.torus, acc, 0.26, 0.26, 0.5, 0, 0.62, 0, torso).rotation.x = Math.PI / 2; // scarf / collar
  for (const s of [-1, 1]) {
    const pivot = new THREE.Group(); pivot.position.set(s * 0.29, 0.58, 0); torso.add(pivot);
    part(G.box, coat, 0.12, 0.52, 0.14, 0, -0.24, 0, pivot);
    part(G.sphere, skin, 0.1, 0.1, 0.1, 0, -0.52, 0, pivot);
    rig.arms.push(pivot);
  }
  const head = new THREE.Group(); head.position.y = 0.86; torso.add(head); rig.head = head;
  part(G.sphere, skin, 0.26, 0.3, 0.27, 0, 0.1, 0, head);
  switch (look.hat) {
    case 'cap': part(G.cyl, acc, 0.3, 0.1, 0.3, 0, 0.24, 0, head); part(G.box, acc, 0.2, 0.03, 0.14, 0, 0.2, 0.16, head); break;
    case 'hood': part(G.sphere, coat, 0.36, 0.38, 0.36, 0, 0.13, -0.03, head); break;
    case 'goggles': part(G.sphere, dark, 0.28, 0.2, 0.28, 0, 0.2, -0.01, head); part(G.box, acc, 0.28, 0.07, 0.06, 0, 0.17, 0.12, head); part(G.sphere, glow(hexOf(look.accent), 0.5), 0.07, 0.07, 0.04, -0.06, 0.17, 0.15, head); part(G.sphere, glow(hexOf(look.accent), 0.5), 0.07, 0.07, 0.04, 0.06, 0.17, 0.15, head); break;
    case 'helmet': part(G.sphere, metal(0x4a4f58), 0.32, 0.26, 0.32, 0, 0.2, 0, head); part(G.box, glow(hexOf(look.accent), 1.5), 0.2, 0.04, 0.04, 0, 0.12, 0.15, head); break;
    default: part(G.sphere, dark, 0.27, 0.16, 0.27, 0, 0.22, -0.02, head);
  }
  if (look.big) g.scale.setScalar(1.12);
  g.userData.rig = rig;
  return g;
}

// ---------- props ----------
/** Height (units) a prop model is scaled to, and whether it blocks light/casts shadow. */
export const PROP_HEIGHT: Record<string, number> = {
  tree: 3.2, deadtree: 2.6, rock: 0.9, scrap: 1.0, crate: 0.75, pylon: 4.2, lamp: 2.4, barrel: 0.9,
  bush: 0.8, wall: 1.4, stack: 4.5, gear: 0.9, cliff: 2.2, crate_loot: 0.8, scrap_loot: 1.0,
};

export function makeProp(kind: PropKind | 'crate_loot' | 'scrap_loot', v = 0): THREE.Group {
  const g = new THREE.Group();
  const rust = metal([0x5a3a24, 0x6b4a2a, 0x4a3a30, 0x5e4632][v % 4], 0.85, 0.6);
  switch (kind) {
    case 'tree': {
      part(G.cyl, matte(0x2a1d14), 0.22, 1.4, 0.22, 0, 0.7, 0, g);
      const leaf = matte([0x2f4a26, 0x3a5a2c, 0x26401f, 0x41552a][v % 4], 0.95);
      part(G.ico, leaf, 1.5, 1.2, 1.5, 0, 1.9, 0, g); part(G.ico, leaf, 1.0, 0.9, 1.0, 0.4, 2.5, 0.2, g);
      break;
    }
    case 'deadtree': {
      const bark = matte(0x2b2119);
      part(G.cyl, bark, 0.18, 2.0, 0.18, 0, 1.0, 0, g);
      const a = part(G.cyl, bark, 0.09, 1.0, 0.09, -0.3, 1.7, 0, g); a.rotation.z = 0.7;
      const b = part(G.cyl, bark, 0.08, 0.9, 0.08, 0.3, 2.0, 0.1, g); b.rotation.z = -0.8;
      break;
    }
    case 'rock': part(G.dodeca, matte([0x4a4640, 0x55504a, 0x3f3b36, 0x4c463d][v % 4], 0.95), 1.0, 0.8, 0.9, 0, 0.35, 0, g).rotation.y = v; break;
    case 'cliff': part(G.dodeca, matte([0x34343a, 0x2e2e33, 0x2a2b30, 0x38363a][v % 4], 0.95), 1.3, 2.3, 1.3, 0, 1.0, 0, g).rotation.y = v * 1.3; break;
    case 'scrap': case 'scrap_loot': {
      part(G.dodeca, rust, 1.0, 0.6, 0.9, 0, 0.25, 0, g);
      const p = part(G.box, rust, 0.8, 0.08, 0.3, 0.1, 0.55, 0, g); p.rotation.z = 0.4;
      const w = part(G.torus, metal(0x2a2420), 0.4, 0.4, 0.8, -0.2, 0.5, 0.2, g); w.rotation.x = 1.2;
      if (kind === 'scrap_loot') part(G.ico, glow(0xffc46a, 4), 0.14, 0.14, 0.14, 0.15, 0.75, 0.2, g);
      break;
    }
    case 'crate': case 'crate_loot': {
      part(G.box, matte(0x6b4a2a), 0.7, 0.7, 0.7, 0, 0.35, 0, g);
      part(G.box, metal(0x3a3a3a), 0.72, 0.08, 0.72, 0, 0.55, 0, g);
      part(G.box, metal(0x3a3a3a), 0.72, 0.08, 0.72, 0, 0.15, 0, g);
      if (kind === 'crate_loot') part(G.box, glow(0xffb000, 3), 0.2, 0.2, 0.02, 0, 0.35, 0.36, g);
      break;
    }
    case 'barrel': {
      part(G.cyl, metal(v % 2 ? 0x5a2a1a : 0x3a4a3a, 0.7), 0.55, 0.85, 0.55, 0, 0.43, 0, g);
      part(G.cyl, matte(0x8a6a20, 0.6), 0.56, 0.08, 0.56, 0, 0.6, 0, g);
      break;
    }
    case 'wall': {
      const st = matte([0x3a3530, 0x423b34, 0x332f2b, 0x3d3833][v % 4], 0.95);
      part(G.box, st, 1.02, 1.3, 0.9, 0, 0.65, 0, g);
      part(G.box, matte(0x2a2622), 1.06, 0.14, 0.96, 0, 1.36, 0, g);
      if (v === 0) part(G.box, metal(0x6b4a2a, 0.8, 0.6), 0.12, 1.5, 0.12, 0.45, 0.75, 0.46, g);
      break;
    }
    case 'bush': part(G.ico, matte(0x3a3a22, 0.95), 0.9, 0.7, 0.9, 0, 0.3, 0, g); break;
    case 'pylon': {
      const m = metal(0x3a3f4a, 0.5, 0.9);
      for (const [x, z] of [[-0.3, -0.3], [0.3, -0.3], [-0.3, 0.3], [0.3, 0.3]]) { const l = part(G.cyl, m, 0.08, 3.8, 0.08, x * 0.6, 1.9, z * 0.6, g); l.rotation.x = z * -0.12; l.rotation.z = x * 0.12; }
      part(G.torus, metal(0xb8743a, 0.4, 1), 0.5, 0.5, 0.6, 0, 3.6, 0, g).rotation.x = Math.PI / 2;
      part(G.torus, metal(0xb8743a, 0.4, 1), 0.4, 0.4, 0.6, 0, 3.8, 0, g).rotation.x = Math.PI / 2;
      part(G.sphere, glow(0xffe14a, 6), 0.3, 0.3, 0.3, 0, 4.1, 0, g);
      g.userData.light = { color: 0xffe14a, y: 4.1, intensity: 6, distance: 7 };
      break;
    }
    case 'lamp': {
      part(G.cyl, metal(0x1f1d1c), 0.08, 2.3, 0.08, 0, 1.15, 0, g);
      part(G.box, metal(0x1f1d1c), 0.3, 0.06, 0.06, 0.12, 2.25, 0, g);
      part(G.sphere, glow(0xffb347, 6), 0.2, 0.24, 0.2, 0.25, 2.1, 0, g);
      g.userData.light = { color: 0xffa040, y: 2.1, x: 0.25, intensity: 10, distance: 8 };
      break;
    }
    case 'stack': {
      part(G.cyl, matte(0x3a2f28), 0.7, 4.4, 0.7, 0, 2.2, 0, g);
      part(G.cyl, glow(0xff7a2f, 1.5), 0.72, 0.1, 0.72, 0, 3.6, 0, g);
      part(G.cyl, matte(0x221c18), 0.8, 0.2, 0.8, 0, 4.4, 0, g);
      g.userData.smoke = 4.6;
      break;
    }
    case 'gear': {
      const m = metal(0x4a3a2c, 0.8, 0.7);
      const t = part(new THREE.TorusGeometry(0.5, 0.18, 6, 12), m, 1.2, 1.2, 1.2, 0, 0.35, 0, g); t.rotation.x = 1.2;
      for (let i = 0; i < 8; i++) { const a = (i / 8) * Math.PI * 2; const b = part(G.box, m, 0.2, 0.2, 0.25, Math.cos(a) * 0.82, 0.35 + Math.sin(a) * 0.82 * Math.cos(1.2), Math.sin(a) * 0.82 * Math.sin(1.2), g); b.lookAt(0, 0.35, 0); }
      break;
    }
  }
  return g;
}

// ---------- building ----------
export function labelTexture(text: string) {
  const c = document.createElement('canvas');
  c.width = 512; c.height = 96;
  const x = c.getContext('2d')!;
  x.fillStyle = '#120c08'; x.fillRect(0, 0, 512, 96);
  x.strokeStyle = '#ffb000'; x.lineWidth = 6; x.strokeRect(3, 3, 506, 90);
  x.fillStyle = '#ffd890'; x.font = '700 44px "JetBrains Mono", monospace'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.fillText(text, 256, 50, 480);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/** Building placeholder; origin at footprint's front-left corner on the ground (x right, z toward the camera). */
export function makeBuilding(b: BuildingDef): THREE.Group {
  const g = new THREE.Group();
  const w = b.w, d = b.h, hWall = 2.6;
  const wall = matte(hexOf(b.wall), 0.9), roof = matte(hexOf(b.roof), 0.8), trim = matte(0x1d1612);
  part(G.box, wall, w, hWall, d, w / 2, hWall / 2, -d / 2, g);
  // pitched roof (triangular prism along x)
  const shape = new THREE.Shape();
  shape.moveTo(-d / 2 - 0.3, 0); shape.lineTo(0, 1.8); shape.lineTo(d / 2 + 0.3, 0); shape.lineTo(-d / 2 - 0.3, 0);
  const rg = new THREE.ExtrudeGeometry(shape, { depth: w + 0.4, bevelEnabled: false });
  const r = new THREE.Mesh(rg, roof);
  r.rotation.y = Math.PI / 2; r.position.set(-0.2, hWall, -d / 2);
  r.castShadow = true; r.receiveShadow = true; g.add(r);
  // timber trims
  for (let i = 0; i <= w; i += 2) part(G.box, trim, 0.12, hWall, 0.12, Math.min(i, w - 0.06) + 0.06 * (i === 0 ? 1 : 0), hWall / 2, 0.02, g);
  part(G.box, trim, w + 0.1, 0.14, 0.14, w / 2, hWall, 0.02, g);
  // door + glow
  const dx = Math.floor(w / 2) + 0.5;
  part(G.box, trim, 0.9, 1.6, 0.1, dx, 0.8, 0.03, g);
  part(G.box, glow(0xff9a40, 1.2), 0.7, 0.3, 0.02, dx, 1.35, 0.09, g);
  // windows
  for (let i = 0; i < w; i++) {
    if (i === Math.floor(w / 2) || i % 2) continue;
    part(G.box, glow(0xffa040, 1.6), 0.5, 0.55, 0.04, i + 0.5, 1.5, 0.04, g);
  }
  // sign
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(Math.min(w - 0.4, 3.6), 0.6), new THREE.MeshBasicMaterial({ map: labelTexture(b.label), toneMapped: false }));
  sign.position.set(dx, 2.15, 0.1); g.add(sign);
  g.userData.light = { color: 0xff9a40, x: dx, y: 1.6, z: 0.8, intensity: 6, distance: 6 };
  return g;
}

// ---------- small bits ----------
export function makeLoot(color: number) {
  const g = new THREE.Group();
  part(G.ico, glow(color, 3), 0.22, 0.22, 0.22, 0, 0.35, 0, g);
  return g;
}
