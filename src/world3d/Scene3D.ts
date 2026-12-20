/**
 * Diablo-style 3D world view (Three.js). Reads the same live state as the 2D
 * renderer (W in world/runtime.ts) and draws it as a lit 3D scene.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { W, type Ent } from '../world/runtime';
import { type ZoneMap, T_WATER } from '../world/mapgen';
import { bake, nameTag, marker } from '../world/draw';
import { makeMecha, makePerson, makeProp, makeBuilding, makeLoot, PROP_HEIGHT, TYPE_HEX, mechaScale, type Rig } from './placeholders';
import { instance, hasModel, findClip } from './models';
import { MODELS } from '../data/models';
import { ITEMS } from '../data/items';
import { G } from '../game/store';
import { npcMarker } from '../game/story';
import type { Objective } from '../game/objective';
import type { BuildingDef, Look } from '../data/world';
import { TYPE_COLOR, img, ready } from '../engine/assets';

export type Quality = 'high' | 'medium' | 'low';
const PLAYER_LOOK: Look = { coat: '#3b2a20', accent: '#ffb000', hat: 'goggles' };

interface View {
  holder: THREE.Group;
  inner: THREE.Object3D;
  rig?: Rig;
  mixer?: THREE.AnimationMixer;
  actions?: { idle?: THREE.AnimationAction; walk?: THREE.AnimationAction; cur?: THREE.AnimationAction };
  lastX: number; lastZ: number;
  yaw: number;
  moving: number;
  seen: boolean;
  phase: number;
}

const LIGHT_POOL = 8;

export class World3D {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.5, 120);
  composer: EffectComposer;
  bloom: UnrealBloomPass;
  quality: Quality;
  zoom = 1;
  private map: ZoneMap | null = null;
  private zoneRoot = new THREE.Group();
  private views = new Map<string, View>();
  private moon = new THREE.DirectionalLight(0x8fa0c8, 0.8);
  private hemi = new THREE.HemisphereLight(0x6a6a8a, 0x1a120a, 0.3);
  private torch = new THREE.PointLight(0xffb060, 14, 11, 1.6);
  /** soft light from the camera's side so faces and fronts of characters read */
  private fill = new THREE.DirectionalLight(0xffe6cc, 1.4);
  private pool: THREE.PointLight[] = [];
  private lightSpots: { p: THREE.Vector3; color: number; intensity: number; distance: number }[] = [];
  private buildingRoots: THREE.Object3D[] = [];
  private exits: { mesh: THREE.Mesh; locked: () => boolean }[] = [];
  private embers!: THREE.Points;
  private smoke!: THREE.Points;
  private smokeSources: THREE.Vector3[] = [];
  private ring: THREE.Mesh;
  private camPos = new THREE.Vector3();
  private camLook = new THREE.Vector3();
  private time = 0;
  private lightTimer = 0;
  private raycaster = new THREE.Raycaster();
  private groundPlane = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);
  private glbBuildings: BuildingDef[] = [];
  /** where the followed quest wants you to go (set by WorldView) */
  objective: Objective | null = null;
  private beacon = new THREE.Group();
  w = 1; h = 1; dpr = 1;

  constructor(canvas: HTMLCanvasElement, quality: Quality) {
    this.quality = quality;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: quality !== 'low', powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.15;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = quality !== 'low';
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene.background = new THREE.Color(0x050407);
    this.scene.add(this.zoneRoot, this.hemi, this.moon, this.moon.target, this.torch, this.fill, this.fill.target);
    const sm = quality === 'high' ? 2048 : 1024;
    this.moon.castShadow = true;
    this.moon.shadow.mapSize.set(sm, sm);
    const sc = this.moon.shadow.camera;
    sc.left = -20; sc.right = 20; sc.top = 20; sc.bottom = -20; sc.near = 1; sc.far = 60;
    this.moon.shadow.bias = -0.0008;
    this.moon.shadow.normalBias = 0.03;
    for (let i = 0; i < LIGHT_POOL; i++) {
      const l = new THREE.PointLight(0xffa040, 0, 6, 1.8);
      this.pool.push(l); this.scene.add(l);
    }
    // click ring
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.28, 0.36, 32), new THREE.MeshBasicMaterial({ color: 0xffb050, transparent: true, depthWrite: false, toneMapped: false }));
    this.ring.rotation.x = -Math.PI / 2; this.ring.visible = false;
    this.scene.add(this.ring);
    // objective beacon: a soft column of light with a ring on the ground
    const colMat = new THREE.MeshBasicMaterial({ color: 0xffc24a, transparent: true, opacity: 0.22, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, toneMapped: false });
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.35, 0.6, 9, 16, 1, true), colMat);
    col.position.y = 4.5;
    const gr = new THREE.Mesh(new THREE.RingGeometry(0.6, 0.8, 32), new THREE.MeshBasicMaterial({ color: 0xffc24a, transparent: true, opacity: 0.8, depthWrite: false, toneMapped: false }));
    gr.rotation.x = -Math.PI / 2; gr.position.y = 0.05;
    this.beacon.add(col, gr);
    this.beacon.visible = false;
    this.scene.add(this.beacon);
    this.makeParticles();
    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(this.scene, this.camera));
    this.bloom = new UnrealBloomPass(new THREE.Vector2(256, 256), 0.85, 0.55, 0.7);
    this.bloom.enabled = quality !== 'low';
    this.composer.addPass(this.bloom);
    this.composer.addPass(new OutputPass());
  }

  resize(cssW: number, cssH: number) {
    this.dpr = Math.min(window.devicePixelRatio || 1, this.quality === 'high' ? 1.5 : this.quality === 'medium' ? 1.25 : 1);
    this.w = cssW; this.h = cssH;
    this.renderer.setPixelRatio(this.dpr);
    this.renderer.setSize(cssW, cssH, false);
    this.composer.setPixelRatio(this.dpr);
    this.composer.setSize(cssW, cssH);
    this.camera.aspect = cssW / cssH;
    // phones in portrait see less width; pull back a little
    this.camera.fov = cssW < cssH ? 46 : 36;
    this.camera.updateProjectionMatrix();
  }

  // ------------------------------------------------------------------ zone
  private buildZone(map: ZoneMap) {
    this.map = map;
    this.zoneRoot.traverse(o => { const m = o as THREE.Mesh; if (m.isMesh && m.geometry && !(m.geometry as any).__shared) m.geometry.dispose(); });
    this.zoneRoot.clear();
    for (const v of this.views.values()) this.scene.remove(v.holder);
    this.views.clear();
    this.buildingRoots = []; this.exits = []; this.lightSpots = []; this.smokeSources = []; this.glbBuildings = [];
    const def = map.def;
    const wild = def.kind === 'wild', inside = def.kind === 'interior';
    this.scene.fog = new THREE.FogExp2(0x07060a, wild ? 0.035 : inside ? 0.01 : 0.024);
    this.hemi.intensity = wild ? 0.75 : inside ? 1.05 : 0.75;
    this.moon.intensity = wild ? 1.0 : inside ? 0.45 : 1.15;
    this.moon.color.set(wild ? 0x7f8fb8 : 0x9fa8c8);

    // ground
    // sharper ground: up to 64 px per metre, kept under the 4096 px texture limit of phones
    const ts = Math.max(16, Math.min(64, Math.floor(4096 / Math.max(map.w, map.h))));
    const tex = new THREE.CanvasTexture(bake(map, ts));
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = this.renderer.capabilities.getMaxAnisotropy();
    // ground textures load in the background: redraw the ground once they arrive
    const pending = [img(`tiles/${map.def.id}_ground`), img(`tiles/${map.def.id}_road`)].filter((im): im is HTMLImageElement => !!im && !ready(im));
    if (pending.length) Promise.all(pending.map(im => new Promise(r => { im.addEventListener('load', r, { once: true }); im.addEventListener('error', r, { once: true }); }))).then(() => {
      if (W.zone !== map.def.id) return;
      tex.image = bake(map, ts);
      tex.needsUpdate = true;
    });
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(map.w, map.h), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.95, metalness: 0 }));
    ground.rotation.x = -Math.PI / 2;
    ground.position.set(map.w / 2, 0, map.h / 2);
    ground.receiveShadow = true;
    this.zoneRoot.add(ground);
    // skirt so the edge of the world is not a hard line
    const skirt = new THREE.Mesh(new THREE.PlaneGeometry(map.w + 60, map.h + 60), new THREE.MeshStandardMaterial({ color: 0x0b0908, roughness: 1 }));
    skirt.rotation.x = -Math.PI / 2; skirt.position.set(map.w / 2, -0.02, map.h / 2);
    this.zoneRoot.add(skirt);

    // water
    const waterMat = def.lava
      ? new THREE.MeshStandardMaterial({ color: 0x2a0802, emissive: 0xff4a10, emissiveIntensity: 1.1, roughness: 0.9 })
      : new THREE.MeshStandardMaterial({ color: 0x0e2233, roughness: 0.12, metalness: 0.6, transparent: true, opacity: 0.88 });
    for (let y = 0; y < map.h; y++) for (let x = 0; x < map.w; x++) {
      if (map.ground[y * map.w + x] !== T_WATER) continue;
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), waterMat);
      m.rotation.x = -Math.PI / 2; m.position.set(x + 0.5, 0.03, y + 0.5);
      this.zoneRoot.add(m);
    }

    // exits
    for (const ex of def.exits) {
      const mat = new THREE.MeshBasicMaterial({ color: 0xffa040, transparent: true, opacity: 0.4, depthWrite: false, toneMapped: false });
      const m = new THREE.Mesh(new THREE.PlaneGeometry(ex.w, ex.h), mat);
      m.rotation.x = -Math.PI / 2; m.position.set(ex.x + ex.w / 2, 0.04, ex.y + ex.h / 2);
      this.zoneRoot.add(m);
      this.exits.push({ mesh: m, locked: () => !!ex.requires && !G.save?.flags[ex.requires] });
    }

    // props: placeholders merged per material (few draw calls); real models instanced
    const byMat = new Map<THREE.Material, THREE.BufferGeometry[]>();
    const glbProps = new Map<string, THREE.Matrix4[]>();
    for (const p of map.props) {
      if (inside && p.border && p.y >= map.h - 2) continue;   // cut-away front wall so you can see in
      // outer border ring: every other tile is enough (it is mostly off-screen and in the dark)
      const outer = p.border && (p.x === 0 || p.y === 0 || p.x === map.w - 1 || p.y === map.h - 1);
      if (outer && p.kind !== 'wall' && (p.x + p.y) % 2 === 1) continue;
      const key = `models/props/${p.kind}`;
      const pos = new THREE.Vector3(p.x + 0.5, 0, p.y + 0.5);
      if (hasModel(key)) {
        // real models: collect placements, merged per material below (one draw per material, not per prop)
        const m = new THREE.Matrix4().compose(pos, new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), (p.v * Math.PI) / 2), new THREE.Vector3(1, 1, 1));
        const ck = `${key}|${Math.floor(p.x / 12)},${Math.floor(p.y / 12)}|${p.border ? 'b' : ''}`;   // 12×12 tile chunks: off-screen chunks get culled
        const list = glbProps.get(ck) ?? [];
        list.push(m); glbProps.set(ck, list);
      } else {
        const g = makeProp(p.kind, p.v);
        g.position.copy(pos);
        g.rotation.y = p.kind === 'lamp' || p.kind === 'pylon' || p.kind === 'stack' ? 0 : p.v * 1.57 + (p.x * 0.37);
        g.updateMatrixWorld(true);
        g.traverse(o => {
          const m = o as THREE.Mesh;
          if (!m.isMesh) return;
          const geo = m.geometry.clone().applyMatrix4(m.matrixWorld);
          const list = byMat.get(m.material as THREE.Material) ?? [];
          list.push(geo.index ? geo.toNonIndexed() : geo);
          byMat.set(m.material as THREE.Material, list);
        });
      }
      const L = makePropLight(p.kind);
      if (L) this.lightSpots.push({ p: new THREE.Vector3(pos.x + (L.x ?? 0), L.y, pos.z + (L.z ?? 0)), color: L.color, intensity: L.intensity, distance: L.distance });
      if (p.kind === 'stack') this.smokeSources.push(new THREE.Vector3(pos.x, 4.6, pos.z));
    }
    for (const [mat, geos] of byMat) {
      const merged = mergeGeometries(geos.map(g => { g.deleteAttribute('uv'); return g; }), false);
      if (!merged) continue;
      const mesh = new THREE.Mesh(merged, mat);
      mesh.castShadow = true; mesh.receiveShadow = true;
      this.zoneRoot.add(mesh);
      geos.forEach(g => g.dispose());
    }

    for (const [ck, mats] of glbProps) {
      const key = ck.split('|')[0];
      const kind = key.split('/').pop()!;
      instance(key, { height: PROP_HEIGHT[kind] ?? 1 }).then(r => {
        if (!r || this.map !== map) return;
        r.obj.updateMatrixWorld(true);
        const parts = new Map<THREE.Material, { geos: THREE.BufferGeometry[]; shadow: boolean }>();
        r.obj.traverse(o => {
          const mesh = o as THREE.Mesh;
          if (!mesh.isMesh) return;
          const base = mesh.geometry.index ? mesh.geometry.toNonIndexed() : mesh.geometry.clone();
          base.applyMatrix4(mesh.matrixWorld);
          for (const a of Object.keys(base.attributes)) if (a !== 'position' && a !== 'normal' && a !== 'color') base.deleteAttribute(a);
          const mat = mesh.material as THREE.Material;
          const e = parts.get(mat) ?? { geos: [], shadow: mesh.castShadow };
          for (const m of mats) e.geos.push(base.clone().applyMatrix4(m));
          parts.set(mat, e);
          base.dispose();
        });
        for (const [mat, e] of parts) {
          const merged = mergeGeometries(e.geos, false);
          e.geos.forEach(g => g.dispose());
          if (!merged) continue;
          const mesh = new THREE.Mesh(merged, mat);
          mesh.castShadow = e.shadow && !ck.endsWith('|b'); mesh.receiveShadow = true;   // border walls: no shadow pass
          this.zoneRoot.add(mesh);
        }
      });
    }

    // buildings
    for (const b of def.buildings) {
      const holder = new THREE.Group();
      holder.position.set(b.x, 0, b.y + b.h);
      holder.userData.building = b;
      this.zoneRoot.add(holder);
      this.buildingRoots.push(holder);
      const key = `models/buildings/${b.id}`;
      if (hasModel(key)) {
        this.glbBuildings.push(b);
        instance(key, { width: b.w + 0.3 }).then(r => { if (r && this.map === map) { r.obj.position.x = b.w / 2; holder.add(r.obj); } });
      } else holder.add(makeBuilding(b));
      this.lightSpots.push({ p: new THREE.Vector3(b.x + Math.floor(b.w / 2) + 0.5, 1.6, b.y + b.h + 0.8), color: 0xff9a40, intensity: 6, distance: 6 });
    }
    this.camPos.set(0, 0, 0);
  }

  // ------------------------------------------------------------------ entities
  private keyOf(e: Ent) {
    switch (e.kind) {
      case 'npc': return { key: `models/characters/${e.id}`, h: e.def.look.big ? 1.9 : 1.72, build: () => makePerson(e.def.look) };
      case 'collector': return { key: `models/characters/${e.id}`, h: 1.72, build: () => makePerson(e.def.look) };
      case 'boss': { const sp = e.def.team[0].sp; return { key: `models/mechas/${sp}`, h: 2.6, build: () => { const g = makeMecha(sp); g.scale.multiplyScalar(2.2 / mechaScale(sp)); return g; } }; }
      case 'wild': return { key: `models/mechas/${e.sp}`, h: 1.15 * mechaScale(e.sp), build: () => makeMecha(e.sp) };
      case 'search': { const k = e.def.kind === 'crate' ? 'crate_loot' : 'scrap_loot'; return { key: `models/props/${k}`, h: PROP_HEIGHT[k], build: () => makeProp(k) }; }
      case 'loot': return { key: '', h: 0.4, build: () => makeLoot(e.item ? parseInt(ITEMS[e.item].color.slice(1), 16) : 0xffd24a) };
      case 'pedestal': return { key: `models/mechas/${e.sp}`, h: 1.2 * mechaScale(e.sp), build: () => makeMecha(e.sp) };
      case 'station': return { key: hasModel('models/props/storage_rack') ? 'models/props/storage_rack' : 'models/props/crate', h: hasModel('models/props/storage_rack') ? 1.8 : 1.1, build: () => makeProp('crate') };
    }
  }

  private makeView(id: string, key: string, height: number, build: () => THREE.Group, x: number, z: number): View {
    const holder = new THREE.Group();
    const inner = build();
    const lift = /characters|mechas/.test(key) || id === 'player';
    if (lift) liftColors(inner);
    holder.add(inner);
    holder.position.set(x, 0, z);
    this.scene.add(holder);
    const v: View = { holder, inner, rig: inner.userData.rig, lastX: x, lastZ: z, yaw: 0, moving: 0, seen: true, phase: Math.random() * 10 };
    this.views.set(id, v);
    if (key && hasModel(key)) {
      instance(key, { height, realSize: key.includes('/characters/') ? [0.9, 2.4] : undefined }).then(r => {
        if (!r || this.views.get(id) !== v) return;
        holder.remove(inner);
        if (lift) liftColors(r.obj);
        holder.add(r.obj);
        v.inner = r.obj; v.rig = r.rig;
        if (r.mixer) {
          v.mixer = r.mixer;
          const idle = findClip(r.clips, 'idle', 'stand') ?? r.clips[0];
          const walk = findClip(r.clips, 'walk', 'run', 'move');
          v.actions = { idle: idle ? r.mixer.clipAction(idle) : undefined, walk: walk ? r.mixer.clipAction(walk) : undefined };
          v.actions.idle?.play(); v.actions.cur = v.actions.idle;
        }
      });
    }
    return v;
  }

  private animate(v: View, dt: number, moving: boolean, faceYaw: number | null) {
    v.moving = THREE.MathUtils.damp(v.moving, moving ? 1 : 0, 10, dt);
    if (faceYaw !== null) {
      let d = faceYaw - v.yaw;
      d = Math.atan2(Math.sin(d), Math.cos(d));
      v.yaw += d * Math.min(1, dt * 12);
    }
    v.holder.rotation.y = v.yaw;
    const t = this.time + v.phase;
    if (v.mixer && v.actions) {
      const want = v.moving > 0.5 && v.actions.walk ? v.actions.walk : v.actions.idle;
      if (want && want !== v.actions.cur) { want.reset().fadeIn(0.2).play(); v.actions.cur?.fadeOut(0.2); v.actions.cur = want; }
      v.mixer.update(dt);
      return;
    }
    const r = v.rig;
    const sw = Math.sin(t * 9) * 0.65 * v.moving;
    if (r) {
      r.legs.forEach((l, i) => { l.rotation.x = (i % 2 ? sw : -sw); });
      r.arms.forEach((a, i) => { a.rotation.x = (i % 2 ? -sw : sw) * 0.7; });
      if (r.body) r.body.position.y = (r.body.userData.y0 ??= r.body.position.y) + Math.abs(Math.sin(t * 9)) * 0.05 * v.moving + Math.sin(t * 2) * 0.012;
      if (r.head) r.head.rotation.y = Math.sin(t * 0.7) * 0.25 * (1 - v.moving);
    } else {
      // a real model without animations: gentle bob + sway
      v.inner.position.y = Math.abs(Math.sin(t * 9)) * 0.06 * v.moving;
      v.inner.rotation.z = Math.sin(t * 9) * 0.05 * v.moving;
    }
  }

  private syncEntities(dt: number) {
    for (const v of this.views.values()) v.seen = false;
    const p = W.player;
    // player
    let pv = this.views.get('player');
    if (!pv) pv = this.makeView('player', 'models/characters/player', 1.72, () => makePerson(PLAYER_LOOK), p.x, p.y);
    pv.seen = true;
    const pdx = p.x - pv.lastX, pdz = p.y - pv.lastZ;
    const pm = Math.hypot(pdx, pdz) > 0.001;
    pv.holder.position.set(p.x, 0, p.y);
    this.animate(pv, dt, pm, pm ? Math.atan2(pdx, pdz) : null);
    pv.lastX = p.x; pv.lastZ = p.y;

    // follower: your lead mecha trots behind you
    const lead = G.save?.party.find(m => m.hp > 0);
    if (lead) {
      const id = `follow:${lead.species}`;
      for (const k of this.views.keys()) if (k.startsWith('follow:') && k !== id) { this.scene.remove(this.views.get(k)!.holder); this.views.delete(k); }
      let fv = this.views.get(id);
      if (!fv) fv = this.makeView(id, `models/mechas/${lead.species}`, 0.95 * mechaScale(lead.species), () => { const g = makeMecha(lead.species); g.scale.multiplyScalar(0.85); return g; }, p.x - 1, p.y);
      fv.seen = true;
      const fx = fv.holder.position.x, fz = fv.holder.position.z;
      const dx = p.x - fx, dz = p.y - fz, d = Math.hypot(dx, dz);
      let moving = false;
      if (d > 1.3) { const k = Math.min(1, (d - 1.3) * dt * 6); fv.holder.position.x += dx * k / d * 1.3; fv.holder.position.z += dz * k / d * 1.3; moving = true; }
      if (d > 6) fv.holder.position.set(p.x - 1, 0, p.y);
      this.animate(fv, dt, moving, moving || d > 0.5 ? Math.atan2(dx, dz) : null);
    }

    for (const e of W.ents) {
      let v = this.views.get(e.id);
      if (!v) {
        const k = this.keyOf(e);
        v = this.makeView(e.id, k.key, k.h, k.build, e.x, e.y);
        if (e.kind === 'pedestal') {   // glowing plinth in the mecha's type color
          const col = TYPE_HEX[MODELS[e.sp]?.type ?? 'steel'];
          const disc = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.7, 0.12, 20), new THREE.MeshStandardMaterial({ color: 0x2a2420, metalness: 0.6, roughness: 0.5, emissive: col, emissiveIntensity: 0.12 }));
          disc.position.y = 0.06; disc.receiveShadow = true;
          v.holder.add(disc);
          this.lightSpots.push({ p: new THREE.Vector3(e.x, 1.4, e.y + 0.6), color: col, intensity: 4, distance: 3.5 });
        }
      }
      v.seen = true;
      const dx = e.x - v.lastX, dz = e.y - v.lastZ;
      const moving = Math.hypot(dx, dz) > 0.002;
      v.holder.position.set(e.x, 0, e.y);
      let face: number | null = moving ? Math.atan2(dx, dz) : null;
      if (!moving && (e.kind === 'npc' || e.kind === 'collector' || e.kind === 'boss')) {
        const tx = p.x - e.x, tz = p.y - e.y;
        face = Math.hypot(tx, tz) < 6 ? Math.atan2(tx, tz) : 0;
      }
      if (e.kind === 'loot') {
        v.holder.position.y = 0.1 + Math.abs(Math.sin(this.time * 3 + v.phase)) * 0.2;
        v.holder.rotation.y += dt * 2;
      } else if (e.kind === 'search' || e.kind === 'station') {
        v.holder.rotation.y = 0;
      } else if (e.kind === 'pedestal') {
        this.animate(v, dt, false, 0);
      } else this.animate(v, dt, moving, face);
      v.lastX = e.x; v.lastZ = e.y;
      // collectors show their lead mecha next to them
      if (e.kind === 'collector' && e.noticed >= 0) {
        const id = `${e.id}:pet`;
        let pv2 = this.views.get(id);
        const sp = e.def.team[0].sp;
        if (!pv2) pv2 = this.makeView(id, `models/mechas/${sp}`, 0.95 * mechaScale(sp), () => { const g = makeMecha(sp); g.scale.multiplyScalar(0.85); return g; }, e.x + 0.8, e.y + 0.3);
        pv2.seen = true;
        pv2.holder.position.set(e.x + 0.8, 0, e.y + 0.3);
        this.animate(pv2, dt, false, v.yaw);
      }
    }
    for (const [k, v] of this.views) if (!v.seen) { this.scene.remove(v.holder); this.views.delete(k); }
  }

  // ------------------------------------------------------------------ fx
  private makeParticles() {
    const n = 260;
    const pos = new Float32Array(n * 3);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    this.embers = new THREE.Points(geo, new THREE.PointsMaterial({ color: 0xff9a40, size: 0.07, transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    this.embers.userData.vel = new Float32Array(n);
    this.embers.frustumCulled = false;
    this.scene.add(this.embers);
    const sn = 120;
    const sgeo = new THREE.BufferGeometry();
    sgeo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(sn * 3), 3));
    this.smoke = new THREE.Points(sgeo, new THREE.PointsMaterial({ color: 0x3a3430, size: 1.4, transparent: true, opacity: 0.35, depthWrite: false, sizeAttenuation: true }));
    this.smoke.frustumCulled = false;
    this.scene.add(this.smoke);
  }

  private updateParticles(dt: number) {
    const p = W.player;
    const wild = this.map?.def.kind === 'wild';
    const pos = this.embers.geometry.attributes.position as THREE.BufferAttribute;
    const vel = this.embers.userData.vel as Float32Array;
    this.embers.visible = true;
    for (let i = 0; i < pos.count; i++) {
      let y = pos.getY(i) + (0.4 + vel[i]) * dt;
      let x = pos.getX(i) + Math.sin(this.time + i) * dt * 0.2;
      let z = pos.getZ(i);
      if (y > 5 || Math.abs(x - p.x) > 12 || Math.abs(z - p.y) > 12 || vel[i] === 0) {
        x = p.x + (Math.random() - 0.5) * 22; z = p.y + (Math.random() - 0.5) * 18; y = Math.random() * (vel[i] === 0 ? 5 : 0.3);
        vel[i] = 0.1 + Math.random() * 0.6;
      }
      pos.setXYZ(i, x, y, z);
    }
    pos.needsUpdate = true;
    (this.embers.material as THREE.PointsMaterial).opacity = wild ? 0.9 : 0.35;
    const sp = this.smoke.geometry.attributes.position as THREE.BufferAttribute;
    this.smoke.visible = this.smokeSources.length > 0;
    if (this.smoke.visible) for (let i = 0; i < sp.count; i++) {
      const src = this.smokeSources[i % this.smokeSources.length];
      let y = sp.getY(i);
      if (y < src.y || y > src.y + 6) { sp.setXYZ(i, src.x, src.y + Math.random() * 6, src.z); continue; }
      sp.setXYZ(i, sp.getX(i) + dt * 0.35, y + dt * 0.8, sp.getZ(i) - dt * 0.1);
    }
    sp.needsUpdate = true;
  }

  private updateLights(dt: number) {
    const p = W.player;
    this.torch.position.set(p.x + 0.4, 3.4, p.y + 1.2);
    this.torch.intensity = (this.map?.def.kind === 'wild' ? 16 : 10) * (0.93 + Math.sin(this.time * 13) * 0.04 + Math.sin(this.time * 7.3) * 0.03);
    this.lightTimer -= dt;
    const extra: typeof this.lightSpots = [];
    for (const e of W.ents) if (e.kind === 'boss') extra.push({ p: new THREE.Vector3(e.x, 1.5, e.y), color: 0xff3020, intensity: 18, distance: 7 });
    if (this.lightTimer <= 0) {
      this.lightTimer = 0.3;
      const all = [...this.lightSpots, ...extra].map(s => ({ s, d: Math.hypot(s.p.x - p.x, s.p.z - p.y) })).sort((a, b) => a.d - b.d);
      this.pool.forEach((l, i) => {
        const it = all[i];
        if (!it || it.d > 18) { l.intensity = 0; return; }
        l.position.copy(it.s.p); l.color.set(it.s.color); l.distance = it.s.distance; l.userData.base = it.s.intensity;
      });
    }
    this.pool.forEach((l, i) => { if (l.userData.base) l.intensity = l.userData.base * (0.9 + Math.sin(this.time * (8 + i) + i) * 0.1); });
  }

  // ------------------------------------------------------------------ frame
  frame(dt: number) {
    this.time += dt;
    if (W.map && W.map !== this.map) this.buildZone(W.map);
    if (!this.map) return;
    this.syncEntities(dt);
    this.updateLights(dt);
    const ob = this.objective;
    const near = ob ? Math.hypot(ob.x - W.player.x, ob.y - W.player.y) : 0;
    this.beacon.visible = !!ob && near > 1.6;
    if (ob) {
      this.beacon.position.set(ob.x, 0, ob.y);
      const k = 0.85 + Math.sin(this.time * 3) * 0.15;
      this.beacon.children[1].scale.setScalar(k);
      const fade = Math.min(1, Math.max(0, (near - 4) / 6));
      ((this.beacon.children[0] as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = (0.14 + Math.sin(this.time * 2) * 0.04) * fade;
    }
    this.updateParticles(dt);
    for (const ex of this.exits) {
      const m = ex.mesh.material as THREE.MeshBasicMaterial;
      const locked = ex.locked();
      m.color.set(locked ? 0x6a1a10 : 0xffa040);
      m.opacity = locked ? 0.22 : 0.12 + 0.08 * Math.sin(this.time * 3);
    }
    if (W.marker) {
      this.ring.visible = true;
      const k = W.marker.t / 0.6;
      this.ring.position.set(W.marker.x, 0.05, W.marker.y);
      this.ring.scale.setScalar(1 + k * 1.5);
      (this.ring.material as THREE.MeshBasicMaterial).opacity = 1 - k;
    } else this.ring.visible = false;

    // camera: Diablo angle, smooth follow, shake
    const p = W.player;
    const dist = (this.w < this.h ? 21 : 17) * this.zoom * (this.map?.def.kind === 'interior' ? 0.72 : 1);
    const target = new THREE.Vector3(p.x, 0.8, p.y);
    const want = new THREE.Vector3(p.x, dist * 0.82, p.y + dist * 0.6);
    if (this.camPos.lengthSq() === 0) { this.camPos.copy(want); this.camLook.copy(target); }
    this.camPos.lerp(want, 1 - Math.exp(-dt * 6));
    this.camLook.lerp(target, 1 - Math.exp(-dt * 8));
    this.camera.position.copy(this.camPos);
    if (W.shake > 0 && !G.reduceShake) {
      this.camera.position.x += (Math.random() - 0.5) * W.shake * 0.5;
      this.camera.position.y += (Math.random() - 0.5) * W.shake * 0.5;
    }
    W.shake = Math.max(0, W.shake - dt * 2.5);
    this.camera.lookAt(this.camLook);
    this.moon.position.set(p.x - 8, 16, p.y + 6);
    this.moon.target.position.set(p.x, 0, p.y);
    this.fill.position.copy(this.camera.position);
    this.fill.target.position.set(p.x, 1, p.y);

    if (this.bloom.enabled) this.composer.render(dt);
    else this.renderer.render(this.scene, this.camera);
  }

  // ------------------------------------------------------------------ picking / labels
  private ndc(sx: number, sy: number) {
    return new THREE.Vector2((sx / this.w) * 2 - 1, -(sy / this.h) * 2 + 1);
  }
  groundAt(sx: number, sy: number): [number, number] | null {
    this.raycaster.setFromCamera(this.ndc(sx, sy), this.camera);
    const hit = new THREE.Vector3();
    if (!this.raycaster.ray.intersectPlane(this.groundPlane, hit)) return null;
    return [hit.x, hit.z];
  }
  buildingAt(sx: number, sy: number): BuildingDef | null {
    this.raycaster.setFromCamera(this.ndc(sx, sy), this.camera);
    const hits = this.raycaster.intersectObjects(this.buildingRoots, true);
    for (const h of hits) {
      let o: THREE.Object3D | null = h.object;
      while (o && !o.userData.building) o = o.parent;
      if (o) return o.userData.building as BuildingDef;
    }
    return null;
  }
  toScreen(x: number, y: number, z: number) {
    const v = new THREE.Vector3(x, y, z).project(this.camera);
    return { x: (v.x + 1) / 2 * this.w, y: (1 - v.y) / 2 * this.h, behind: v.z > 1 };
  }
  pick(sx: number, sy: number): Ent | null {
    let best: Ent | null = null, bd = 46;
    for (const e of W.ents) {
      const h = e.kind === 'loot' ? 0.3 : e.kind === 'search' ? 0.5 : e.kind === 'boss' ? 1.4 : 0.8;
      const s = this.toScreen(e.x, h, e.y);
      const d = Math.hypot(s.x - sx, s.y - sy);
      if (d < bd) { bd = d; best = e; }
    }
    return best;
  }

  /** Name tags, quest markers and level tags on a 2D overlay canvas (CSS pixels). */
  drawLabels(g: CanvasRenderingContext2D) {
    g.clearRect(0, 0, g.canvas.width, g.canvas.height);
    g.save();
    g.scale(g.canvas.width / this.w, g.canvas.height / this.h);
    const ts = Math.max(34, Math.min(52, Math.min(this.w, this.h) / 9));
    const p = W.player;
    for (const e of W.ents) {
      if (Math.hypot(e.x - p.x, e.y - p.y) > 16) continue;
      if (e.kind === 'npc') {
        const s = this.toScreen(e.x, e.def.look.big ? 2.25 : 2.05, e.y);
        const m = npcMarker(e.id);
        if (m) marker(g, m, s.x, s.y - ts * 0.3, ts, this.time, m === '?' ? '#7fd04b' : '#ffb000');
        nameTag(g, e.def.name, s.x, s.y, ts);
      } else if (e.kind === 'collector') {
        const s = this.toScreen(e.x, 2.05, e.y);
        if (e.noticed > 0) marker(g, '!', s.x, s.y - ts * 0.3, ts, this.time, '#ff5a3a');
        nameTag(g, e.noticed < 0 ? e.def.name : `${e.def.name} · ${e.def.title}`, s.x, s.y, ts, e.noticed < 0 ? '#9a9080' : '#ffb27a');
      } else if (e.kind === 'boss') {
        const s = this.toScreen(e.x, 3.0, e.y);
        nameTag(g, e.def.name, s.x, s.y, ts * 1.2, '#ff5a3a');
      } else if (e.kind === 'pedestal') {
        const sp = MODELS[e.sp];
        const s = this.toScreen(e.x, 1.6 * mechaScale(e.sp), e.y);
        nameTag(g, sp?.surname ?? e.sp, s.x, s.y, ts * 0.95, TYPE_COLOR[sp?.type ?? 'steel']);
      } else if (e.kind === 'station') {
        const s = this.toScreen(e.x, 1.5, e.y);
        nameTag(g, e.def.label, s.x, s.y, ts * 0.85, '#ffd890');
      } else if (e.kind === 'wild') {
        const sp = MODELS[e.sp];
        const s = this.toScreen(e.x, 1.35 * mechaScale(e.sp), e.y);
        nameTag(g, `${sp?.surname ?? e.sp} · ${e.lv}`, s.x, s.y, ts * 0.85, TYPE_COLOR[sp?.type ?? 'steel']);
      }
    }
    for (const b of this.glbBuildings) {
      const s = this.toScreen(b.x + b.w / 2, 3.2, b.y + b.h);
      nameTag(g, b.label, s.x, s.y, ts, '#ffd890');
    }
    this.drawObjective(g, ts);
    g.restore();
  }

  /** Diamond over the objective, or an arrow at the screen edge pointing to it. */
  private drawObjective(g: CanvasRenderingContext2D, ts: number) {
    const ob = this.objective;
    if (!ob || !this.beacon.visible) return;
    const s = this.toScreen(ob.x, 1.2, ob.y);
    const m = 34;
    const onScreen = !s.behind && s.x > m && s.x < this.w - m && s.y > m + 60 && s.y < this.h - m - 70;
    g.save();
    g.font = `700 ${Math.round(ts * 0.3)}px system-ui, sans-serif`;
    g.textAlign = 'center';
    if (onScreen) {
      const y = s.y - 18 + Math.sin(this.time * 4) * 4;
      g.fillStyle = '#ffc24a'; g.strokeStyle = '#1a1208'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(s.x, y - 11); g.lineTo(s.x + 8, y); g.lineTo(s.x, y + 11); g.lineTo(s.x - 8, y); g.closePath(); g.stroke(); g.fill();
      g.strokeText(ob.label, s.x, y - 18); g.fillText(ob.label, s.x, y - 18);
    } else {
      // direction from the screen centre (flip when behind the camera)
      let dx = s.x - this.w / 2, dy = s.y - this.h / 2;
      if (s.behind) { dx = -dx; dy = -dy; }
      const a = Math.atan2(dy, dx);
      const hw = this.w / 2 - m - 10, hh = this.h / 2 - m - 40;
      const k = Math.min(hw / Math.max(1e-3, Math.abs(Math.cos(a))), hh / Math.max(1e-3, Math.abs(Math.sin(a))));
      const ax = this.w / 2 + Math.cos(a) * k, ay = this.h / 2 + 10 + Math.sin(a) * k;
      const dist = Math.round(Math.hypot(ob.x - W.player.x, ob.y - W.player.y));
      g.translate(ax, ay);
      g.save(); g.rotate(a);
      g.fillStyle = '#ffc24a'; g.strokeStyle = '#1a1208'; g.lineWidth = 3;
      g.beginPath(); g.moveTo(16, 0); g.lineTo(-8, -11); g.lineTo(-3, 0); g.lineTo(-8, 11); g.closePath(); g.stroke(); g.fill();
      g.restore();
      const ly = Math.sin(a) > 0.3 ? -22 : 30;
      const txt = `${ob.label} · ${dist} m`;
      const tw = g.measureText(txt).width / 2 + 8;
      const lx = Math.max(tw - ax, Math.min(this.w - tw - ax, 0));
      g.strokeText(txt, lx, ly); g.fillText(txt, lx, ly);
    }
    g.restore();
  }

  dispose() {
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }
}

function makePropLight(kind: string): { color: number; y: number; x?: number; z?: number; intensity: number; distance: number } | null {
  if (kind === 'lamp') return { color: 0xffa040, y: 2.1, x: 0.25, intensity: 10, distance: 8 };
  if (kind === 'pylon') return { color: 0xffe14a, y: 4.1, intensity: 8, distance: 8 };
  if (kind === 'stack') return { color: 0xff6a2a, y: 3.6, intensity: 4, distance: 5 };
  return null;
}

export { TYPE_HEX };

/** characters and mechas glow faintly in their own colours so they read at night */
function liftColors(root: THREE.Object3D, amount = 0.4) {
  root.traverse(o => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const list = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const out = list.map(m => {
      const sm = m as THREE.MeshStandardMaterial;
      if (!sm || !('emissive' in sm) || sm.userData.lifted) return m;
      if (sm.emissive.getHex() !== 0 && sm.emissiveIntensity > 0.05) return m;   // already glows (eyes, cores)
      const c = sm.clone();
      if (sm.vertexColors) {
        // merged models carry colour per vertex: tint the lift by it in the shader
        c.emissive.setScalar(amount);
        c.onBeforeCompile = sh => { sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n#ifdef USE_COLOR\ntotalEmissiveRadiance *= vColor.rgb;\n#endif'); };
        c.customProgramCacheKey = () => 'liftvc';
      } else c.emissive.copy(sm.color).multiplyScalar(amount);
      c.emissiveIntensity = 1;
      if (sm.map && !c.emissiveMap) c.emissiveMap = sm.map;
      c.userData.lifted = true;
      return c;
    });
    mesh.material = Array.isArray(mesh.material) ? out : out[0];
  });
}
