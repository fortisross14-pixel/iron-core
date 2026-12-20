/**
 * 3D fight arena. The two active mechas stand on a lit ring; the battle screen
 * drives it with short calls (attack, hurt, faint, heal, capture…) while the
 * React UI keeps the plates, menus and messages on top.
 */
import * as THREE from 'three';
import { EffectComposer } from 'three/examples/jsm/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/examples/jsm/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/examples/jsm/postprocessing/OutputPass.js';
import { makeMecha, makePerson, makeProp, mechaScale, TYPE_HEX, type Rig } from './placeholders';
import { instance, hasModel, findClip } from './models';
import { MODELS } from '../data/models';
import { lookOf } from '../ui/Art';
import type { MechaType } from '../data/types';

type Side = 'p' | 'e';
const POS: Record<Side, THREE.Vector3> = { p: new THREE.Vector3(-1.8, 0, 1.25), e: new THREE.Vector3(1.8, 0, -1.25) };

interface Fighter {
  sp: string;
  holder: THREE.Group;      // position + facing
  pose: THREE.Group;        // animated offsets (lunge, recoil, faint)
  inner: THREE.Object3D;
  rig?: Rig;
  mixer?: THREE.AnimationMixer;
  height: number;
  mats: THREE.MeshStandardMaterial[];
  anim: { kind: string; t: number; dur: number } | null;
  hurtT: number;
  gone: boolean;
}

interface Particle { mesh: THREE.Mesh; vel: THREE.Vector3; life: number; max: number; grav: number; spin: number; grow: number }
interface Timed { obj: THREE.Object3D; life: number; max: number; update?: (k: number, o: THREE.Object3D) => void }

const easeOut = (k: number) => 1 - (1 - k) * (1 - k);

export class BattleStage {
  renderer: THREE.WebGLRenderer;
  scene = new THREE.Scene();
  camera = new THREE.PerspectiveCamera(38, 1, 0.1, 80);
  composer: EffectComposer;
  private f: Partial<Record<Side, Fighter>> = {};
  private parts: Particle[] = [];
  private timed: Timed[] = [];
  private shakeT = 0;
  private time = 0;
  private raf = 0;
  private last = 0;
  private core: THREE.Group | null = null;
  private trainer: THREE.Object3D | null = null;
  private geoBall = new THREE.IcosahedronGeometry(0.06, 0);
  private geoShard = new THREE.BoxGeometry(0.09, 0.09, 0.09);
  private camBase = new THREE.Vector3();
  private look = new THREE.Vector3(0.15, 0.85, -0.1);

  constructor(private canvas: HTMLCanvasElement, opts: { ground: string; accent: string; arena: boolean; reduceShake?: boolean }) {
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.2;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.reduceShake = !!opts.reduceShake;

    const sc = this.scene;
    sc.background = new THREE.Color(0x07060a);
    sc.fog = new THREE.FogExp2(0x07060a, 0.055);
    sc.add(new THREE.HemisphereLight(0x9a9ab8, 0x2a1e12, 1.0));
    const key = new THREE.DirectionalLight(0xffd2a0, 2.6);
    key.position.set(-4, 8, 5); key.castShadow = true;
    key.shadow.mapSize.set(1024, 1024);
    Object.assign(key.shadow.camera, { left: -6, right: 6, top: 6, bottom: -6, near: 1, far: 25 });
    sc.add(key);
    this.fill.position.set(-3, 4, 9); sc.add(this.fill);
    const rim = new THREE.DirectionalLight(0x6f9cff, 1.1); rim.position.set(5, 4, -6); sc.add(rim);

    // arena floor: a stone disc with a glowing ring, in the zone's ground colour
    const floor = new THREE.Mesh(new THREE.CircleGeometry(14, 48), new THREE.MeshStandardMaterial({ color: opts.ground, roughness: 0.95 }));
    floor.rotation.x = -Math.PI / 2; floor.receiveShadow = true; sc.add(floor);
    const disc = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 4.4, 0.12, 40), new THREE.MeshStandardMaterial({ color: new THREE.Color(opts.ground).multiplyScalar(1.35), roughness: 0.8, metalness: 0.2 }));
    disc.position.y = 0.06; disc.receiveShadow = true; sc.add(disc);
    if (opts.arena && hasModel('models/props/arena')) instance('models/props/arena', { width: 9 }).then(r => {
      if (!r) return;
      r.obj.position.z = 4.5;   // models are fitted front-face at z=0; recentre
      sc.add(r.obj); shadows(r.obj); disc.visible = false;
    });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(4.3, 0.04, 6, 64), new THREE.MeshBasicMaterial({ color: opts.accent }));
    ring.rotation.x = -Math.PI / 2; ring.position.y = 0.13; sc.add(ring);
    for (const s of ['p', 'e'] as Side[]) {
      const pad = new THREE.Mesh(new THREE.RingGeometry(0.75, 0.95, 32), new THREE.MeshBasicMaterial({ color: s === 'p' ? 0xffb000 : 0xff4a3a, transparent: true, opacity: 0.55 }));
      pad.rotation.x = -Math.PI / 2; pad.position.copy(POS[s]).setY(0.14); sc.add(pad);
    }
    // scenery around the ring
    const ringProps = opts.arena ? ['lamp', 'pylon', 'lamp', 'barrel', 'lamp', 'pylon', 'lamp', 'crate'] : ['rock', 'scrap', 'tree', 'rock', 'pylon', 'scrap', 'rock', 'barrel'];
    ringProps.forEach((k, i) => {
      // only behind the fighters, never between them and the camera
      const a = Math.PI * (1.05 + (i / (ringProps.length - 1)) * 0.95);
      try {
        const pr = makeProp(k as never, i);
        pr.position.set(Math.cos(a) * 6.8 + 1, 0, Math.sin(a) * 5.2 - 1.2);
        pr.rotation.y = -a;
        sc.add(pr);
      } catch { /* unknown prop kind: skip */ }
    });
    const lamp = new THREE.PointLight(new THREE.Color(opts.accent), 6, 9, 2); lamp.position.set(0, 3, 0); sc.add(lamp);

    this.composer = new EffectComposer(this.renderer);
    this.composer.addPass(new RenderPass(sc, this.camera));
    this.composer.addPass(new UnrealBloomPass(new THREE.Vector2(256, 256), 0.7, 0.5, 0.72));
    this.composer.addPass(new OutputPass());
    this.resize();
    this.last = performance.now();
    const loop = (now: number) => { this.raf = requestAnimationFrame(loop); this.tick(Math.min(0.05, (now - this.last) / 1000)); this.last = now; };
    this.raf = requestAnimationFrame(loop);
  }
  private reduceShake: boolean;
  private fill = new THREE.DirectionalLight(0xffe6cc, 0.9);

  resize() {
    const w = this.canvas.clientWidth || window.innerWidth, h = this.canvas.clientHeight || window.innerHeight;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    this.renderer.setPixelRatio(dpr); this.renderer.setSize(w, h, false);
    this.composer.setPixelRatio(dpr); this.composer.setSize(w, h);
    const aspect = w / h;
    this.camera.aspect = aspect;
    // phones in portrait: pull back and look from more in front so both fit
    const phone = aspect < 0.8;
    const far = phone ? 1.45 : aspect < 1.2 ? 1.25 : 0.9;
    this.camera.fov = phone ? 50 : 38;
    this.camBase.set(-2.2 * far, 3.0 * far, 7.0 * far);
    this.look.set(phone ? 0.1 : 0.2, phone ? 0.0 : 0.7, -0.1);
    this.camera.updateProjectionMatrix();
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    // free the GPU context right away: browsers only allow a handful, and running out blacks out the world view
    this.composer.dispose();
    this.renderer.dispose();
    this.renderer.forceContextLoss();
  }

  /** screen position (CSS px) above a fighter's head, for damage numbers */
  anchor(side: Side) {
    const f = this.f[side];
    const v = POS[side].clone().setY((f?.height ?? 1.4) + 0.25).project(this.camera);
    return { x: (v.x * 0.5 + 0.5) * this.canvas.clientWidth, y: (-v.y * 0.5 + 0.5) * this.canvas.clientHeight };
  }

  // ------------------------------------------------------------ fighters
  setFighter(side: Side, sp: string, enter = true) {
    const old = this.f[side];
    if (old) this.scene.remove(old.holder);
    const height = 1.25 * mechaScale(sp) * (side === 'e' ? 1.05 : 1);
    const holder = new THREE.Group();
    const pose = new THREE.Group();
    holder.add(pose);
    holder.position.copy(POS[side]);
    const other = POS[side === 'p' ? 'e' : 'p'];
    holder.rotation.y = Math.atan2(other.x - POS[side].x, other.z - POS[side].z);
    const inner = makeMecha(sp);
    inner.scale.multiplyScalar(height / 1.15);
    pose.add(inner);
    this.scene.add(holder);
    const f: Fighter = { sp, holder, pose, inner, rig: inner.userData.rig, height, mats: [], anim: enter ? { kind: 'enter', t: 0, dur: 0.7 } : null, hurtT: 0, gone: false };
    this.collectMats(f);
    this.f[side] = f;
    shadows(inner);
    const key = `models/mechas/${sp}`;
    if (hasModel(key)) instance(key, { height }).then(r => {
      if (!r || this.f[side] !== f) return;
      pose.remove(f.inner); pose.add(r.obj);
      f.inner = r.obj; f.rig = r.rig;
      if (r.mixer) { f.mixer = r.mixer; const c = findClip(r.clips, 'idle') ?? r.clips[0]; if (c) r.mixer.clipAction(c).play(); }
      shadows(r.obj); this.collectMats(f);
    });
    if (enter) this.beam(POS[side], TYPE_HEX[MODELS[sp]?.type ?? 'steel']);
  }

  setTrainer(id: string | null) {
    if (this.trainer) this.scene.remove(this.trainer);
    this.trainer = null;
    if (!id) return;
    const g = new THREE.Group();
    g.position.set(3.6, 0, -2.9);
    g.rotation.y = Math.atan2(-3.6, 2.9 + 3);
    g.add(makePerson(lookOf(id)));
    this.scene.add(g);
    this.trainer = g;
    const key = `models/characters/${id}`;
    if (hasModel(key)) instance(key, { height: lookOf(id).big ? 1.9 : 1.72, realSize: [0.9, 2.4] }).then(r => {
      if (!r || this.trainer !== g) return;
      g.clear(); g.add(r.obj); shadows(r.obj);
      if (r.mixer) { const c = findClip(r.clips, 'idle') ?? r.clips[0]; if (c) r.mixer.clipAction(c).play(); this.trainerMixer = r.mixer; }
    });
  }
  private trainerMixer?: THREE.AnimationMixer;

  private collectMats(f: Fighter) {
    f.mats = [];
    f.inner.traverse(o => {
      const m = (o as THREE.Mesh).material as THREE.MeshStandardMaterial | undefined;
      if (m && 'emissive' in m && !f.mats.includes(m)) {
        // clone so flashing one fighter never tints another sharing the material
        const c = m.clone(); (o as THREE.Mesh).material = c;
        c.userData.e0 = c.emissive.clone(); c.userData.i0 = c.emissiveIntensity;
        f.mats.push(c);
      }
    });
  }

  // ------------------------------------------------------------ actions
  /** attacker lunges and fires its move's effect at the other side; resolves when it lands */
  attack(side: Side, type: MechaType | 'physical', power: number): Promise<void> {
    const f = this.f[side];
    const from = POS[side], to = POS[side === 'p' ? 'e' : 'p'];
    if (f) f.anim = { kind: power ? 'lunge' : 'charge', t: 0, dur: power ? 0.55 : 0.6 };
    const col = type === 'physical' ? 0xffffff : TYPE_HEX[type];
    if (!power) { this.aura(from, col); return wait(450); }
    const h = (f?.height ?? 1.3) * 0.55;
    const a = from.clone().setY(h), b = to.clone().setY((this.f[side === 'p' ? 'e' : 'p']?.height ?? 1.3) * 0.5);
    switch (type) {
      case 'fire': this.stream(a, b, col, 0.38, 26, 0.12, 'ball'); break;
      case 'water': this.stream(a, b, col, 0.34, 32, 0.09, 'ball'); break;
      case 'lightning': this.bolt(a, b, col); break;
      case 'ice': this.stream(a, b, col, 0.35, 18, 0.12, 'shard'); break;
      case 'earth': this.lob(a, b, col); break;
      case 'bio': this.stream(a, b, col, 0.45, 20, 0.1, 'ball', 0.5); break;
      case 'mental': this.ringWave(a, b, col); break;
      default: return wait(300);   // steel / physical: pure melee, the lunge reaches
    }
    return wait(type === 'earth' ? 520 : 400);
  }

  hurt(side: Side, type: MechaType | 'physical', big: boolean, crit: boolean) {
    const f = this.f[side];
    if (!f) return;
    f.anim = { kind: 'hurt', t: 0, dur: 0.4 };
    f.hurtT = 0.35;
    const col = type === 'physical' ? 0xffffff : TYPE_HEX[type];
    const at = POS[side].clone().setY(f.height * 0.5);
    this.burst(at, col, big ? 26 : 14, big ? 4 : 2.6, 'shard');
    this.burst(at, 0xffffff, 6, 3, 'ball');
    this.slash(at, crit ? 0xffe14a : col);
    this.flashLight(at, col, big ? 18 : 10);
    if ((big || crit) && !this.reduceShake) this.shakeT = 0.3;
  }

  miss(side: Side) { const f = this.f[side]; if (f) f.anim = { kind: 'dodge', t: 0, dur: 0.45 }; }

  heal(side: Side) {
    const p = POS[side];
    for (let i = 0; i < 22; i++) {
      const a = Math.random() * Math.PI * 2, r = 0.3 + Math.random() * 0.5;
      this.particle(p.clone().add(new THREE.Vector3(Math.cos(a) * r, 0.1, Math.sin(a) * r)), new THREE.Vector3(0, 1 + Math.random() * 1.4, 0), 0x7fff6a, 1.1, 0, 'ball', 0.5);
    }
    this.flashLight(p.clone().setY(1), 0x7fff6a, 8);
  }

  /** golden pillar, spiralling sparks and rings while the camera pushes in on the mecha */
  levelUp(side: Side) {
    const f = this.f[side];
    const at = POS[side];
    if (f) f.anim = { kind: 'charge', t: 0, dur: 0.9 };
    this.beam(at, 0xffd24a);
    for (let i = 0; i < 3; i++) setTimeout(() => this.aura(at, 0xffd24a), i * 260);
    for (let i = 0; i < 40; i++) {
      const a = (i / 40) * Math.PI * 6;
      setTimeout(() => this.particle(at.clone().add(new THREE.Vector3(Math.cos(a) * 0.8, 0.1, Math.sin(a) * 0.8)), new THREE.Vector3(-Math.sin(a) * 0.8, 2.2, Math.cos(a) * 0.8), 0xffe680, 1.2, 0, 'ball', 0.8), i * 25);
    }
    this.flashLight(at.clone().setY(1.5), 0xffd24a, 30);
    this.focus = { side, t: 0 };
  }
  endFocus() { this.focus = null; }
  private focus: { side: Side; t: number } | null = null;

  status(side: Side, color: number) { this.aura(POS[side], color); }

  faint(side: Side) {
    const f = this.f[side];
    if (!f) return;
    f.anim = { kind: 'faint', t: 0, dur: 1.1 };
    const at = POS[side].clone().setY(f.height * 0.5);
    this.burst(at, 0x8a7a6a, 30, 3.5, 'shard', 1, 6);       // scrap pieces
    this.burst(at, 0xffa040, 18, 2.5, 'ball');                // sparks
    for (let i = 0; i < 10; i++) this.particle(at.clone(), new THREE.Vector3((Math.random() - 0.5) * 0.6, 0.8 + Math.random(), (Math.random() - 0.5) * 0.6), 0x332c28, 1.6, -0.3, 'ball', 2.5, false);  // smoke
    this.flashLight(at, 0xff8a30, 22);
    if (!this.reduceShake) this.shakeT = 0.35;
  }

  /** bind core flies to the foe, it shrinks inside, the core shakes `shakes` times */
  async capture(shakes: number, success: boolean) {
    const e = this.f.e;
    const core = new THREE.Group();
    const shell = new THREE.Mesh(new THREE.IcosahedronGeometry(0.22, 1), new THREE.MeshStandardMaterial({ color: 0x2a2018, metalness: 0.8, roughness: 0.3, emissive: 0xffb000, emissiveIntensity: 0.6 }));
    const band = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.03, 6, 24), new THREE.MeshBasicMaterial({ color: 0xffb000 }));
    core.add(shell, band);
    if (hasModel('models/props/bind_core')) instance('models/props/bind_core', { height: 0.45 }).then(r => { if (r) { core.clear(); r.obj.position.y = -0.22; core.add(r.obj); } });
    shadows(core);
    this.scene.add(core);
    this.core = core;
    const from = POS.p.clone().add(new THREE.Vector3(-0.4, 1.4, 0.6)), to = POS.e.clone().setY(0.3);
    await this.tween(0.6, k => { core.position.lerpVectors(from, to, k); core.position.y += Math.sin(k * Math.PI) * 2; core.rotation.x = k * 10; });
    this.flashLight(to.clone().setY(1), 0xffb000, 16);
    if (e) await this.tween(0.35, k => { e.pose.scale.setScalar(Math.max(0.01, 1 - k)); e.pose.position.y = -k * 0.2; });
    core.rotation.set(0, 0, 0);
    for (let i = 0; i < Math.min(shakes, 3); i++) {
      await wait(250);
      await this.tween(0.4, k => { core.rotation.z = Math.sin(k * Math.PI * 2) * 0.45; });
    }
    await wait(200);
    if (success) {
      this.burst(core.position.clone().setY(0.4), 0xffd24a, 24, 2.2, 'ball');
      (shell.material as THREE.MeshStandardMaterial).emissiveIntensity = 2;
    } else {
      this.burst(core.position.clone().setY(0.4), 0xffffff, 16, 3, 'shard');
      this.scene.remove(core); this.core = null;
      if (e) await this.tween(0.3, k => { e.pose.scale.setScalar(Math.max(0.01, k)); e.pose.position.y = 0; });
    }
  }

  // ------------------------------------------------------------ effects
  private particle(pos: THREE.Vector3, vel: THREE.Vector3, color: number, life: number, grav: number, shape: 'ball' | 'shard', size = 1, additive = true) {
    const mat = new THREE.MeshBasicMaterial({ color, transparent: true, depthWrite: false, blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending });
    const mesh = new THREE.Mesh(shape === 'ball' ? this.geoBall : this.geoShard, mat);
    mesh.position.copy(pos); mesh.scale.setScalar(size);
    if (shape === 'shard') mesh.rotation.set(Math.random() * 3, Math.random() * 3, 0);
    this.scene.add(mesh);
    this.parts.push({ mesh, vel, life, max: life, grav, spin: shape === 'shard' ? 8 : 0, grow: additive ? 0 : 1.2 });
  }

  private burst(at: THREE.Vector3, color: number, n: number, speed: number, shape: 'ball' | 'shard', size = 1, grav = 4) {
    for (let i = 0; i < n; i++) {
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() * 0.9 + 0.1, Math.random() - 0.5).normalize().multiplyScalar(speed * (0.4 + Math.random() * 0.8));
      const solid = shape === 'shard' && color === 0x8a7a6a;
      this.particle(at.clone(), v, color, 0.5 + Math.random() * 0.5, grav, shape, size * (0.7 + Math.random() * 0.8), !solid);
    }
  }

  /** a stream of particles from a to b over `dur` seconds */
  private stream(a: THREE.Vector3, b: THREE.Vector3, color: number, dur: number, n: number, spread: number, shape: 'ball' | 'shard', wobble = 0) {
    const dir = b.clone().sub(a);
    const speed = dir.length() / dur;
    dir.normalize();
    for (let i = 0; i < n; i++) {
      setTimeout(() => {
        const v = dir.clone().multiplyScalar(speed).add(new THREE.Vector3((Math.random() - 0.5) * spread * 8, (Math.random() - 0.5) * spread * 8 + wobble, (Math.random() - 0.5) * spread * 8));
        this.particle(a.clone(), v, color, dur, 0, shape, 1.6 + Math.random() * 1.6);
      }, (i / n) * dur * 600);
    }
    this.flashLight(a, color, 6);
  }

  private bolt(a: THREE.Vector3, b: THREE.Vector3, color: number) {
    for (let k = 0; k < 4; k++) {
      setTimeout(() => {
        const pts: THREE.Vector3[] = [];
        for (let i = 0; i <= 10; i++) {
          const p = a.clone().lerp(b, i / 10);
          if (i > 0 && i < 10) p.add(new THREE.Vector3((Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5, (Math.random() - 0.5) * 0.5));
          pts.push(p);
        }
        const tube = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0), 30, 0.035, 4), new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
        this.scene.add(tube);
        this.timed.push({ obj: tube, life: 0.12, max: 0.12, update: (q, o) => (((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = q) });
        this.flashLight(b, color, 14);
      }, k * 90);
    }
  }

  private lob(a: THREE.Vector3, b: THREE.Vector3, color: number) {
    const rock = new THREE.Mesh(new THREE.DodecahedronGeometry(0.28, 0), new THREE.MeshStandardMaterial({ color: 0x6b5843, roughness: 1, emissive: color, emissiveIntensity: 0.25 }));
    rock.castShadow = true;
    this.scene.add(rock);
    const tm: Timed = { obj: rock, life: 0.5, max: 0.5, update: (q, o) => { const k = 1 - q; o.position.lerpVectors(a, b, k); o.position.y += Math.sin(k * Math.PI) * 1.6; o.rotation.x = k * 8; } };
    this.timed.push(tm);
  }

  private ringWave(a: THREE.Vector3, b: THREE.Vector3, color: number) {
    for (let i = 0; i < 3; i++) setTimeout(() => {
      const r = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.03, 6, 24), new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
      r.lookAt(b.clone().sub(a));
      this.scene.add(r);
      this.timed.push({ obj: r, life: 0.4, max: 0.4, update: (q, o) => { const k = 1 - q; o.position.lerpVectors(a, b, k); o.lookAt(b); o.scale.setScalar(1 + k * 1.5); ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = q; } });
    }, i * 110);
  }

  private slash(at: THREE.Vector3, color: number) {
    const arc = new THREE.Mesh(new THREE.TorusGeometry(0.6, 0.035, 4, 24, Math.PI * 0.9), new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    arc.position.copy(at);
    arc.lookAt(this.camera.position);
    arc.rotateZ(Math.random() * Math.PI);
    this.scene.add(arc);
    this.timed.push({ obj: arc, life: 0.25, max: 0.25, update: (q, o) => { o.scale.setScalar(0.7 + (1 - q) * 0.6); ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = q; } });
  }

  private aura(at: THREE.Vector3, color: number) {
    const r = new THREE.Mesh(new THREE.RingGeometry(0.4, 0.55, 32), new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    r.rotation.x = -Math.PI / 2; r.position.copy(at).setY(0.18);
    this.scene.add(r);
    this.timed.push({ obj: r, life: 0.7, max: 0.7, update: (q, o) => { o.scale.setScalar(1 + (1 - q) * 2); ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = q; } });
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2;
      this.particle(at.clone().add(new THREE.Vector3(Math.cos(a) * 0.6, 0.15, Math.sin(a) * 0.6)), new THREE.Vector3(0, 1.6, 0), color, 0.7, 0, 'ball', 1.2);
    }
  }

  private beam(at: THREE.Vector3, color: number) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 0.7, 6, 20, 1, true), new THREE.MeshBasicMaterial({ color, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide }));
    col.position.copy(at).setY(3);
    this.scene.add(col);
    this.timed.push({ obj: col, life: 0.6, max: 0.6, update: (q, o) => { ((o as THREE.Mesh).material as THREE.MeshBasicMaterial).opacity = q * 0.5; o.scale.x = o.scale.z = q; } });
    this.flashLight(at.clone().setY(1), color, 12);
  }

  private flashLight(at: THREE.Vector3, color: number, power: number) {
    const l = new THREE.PointLight(color, power, 7, 2);
    l.position.copy(at);
    this.scene.add(l);
    this.timed.push({ obj: l, life: 0.3, max: 0.3, update: (q, o) => ((o as THREE.PointLight).intensity = power * q) });
  }

  private tween(dur: number, f: (k: number) => void) {
    return new Promise<void>(res => {
      const holder = new THREE.Object3D();
      this.timed.push({ obj: holder, life: dur, max: dur, update: q => { f(1 - q); if (q <= 0) res(); } });
      this.scene.add(holder);
    });
  }

  // ------------------------------------------------------------ frame
  private tick(dt: number) {
    this.time += dt;
    const t = this.time;
    for (const side of ['p', 'e'] as Side[]) {
      const f = this.f[side];
      if (!f) continue;
      f.mixer?.update(dt);
      const p = f.pose;
      let walk = 0;
      p.position.set(0, 0, 0); p.rotation.set(0, 0, 0);
      if (!this.core || side === 'p') p.scale.setScalar(1);
      if (f.anim) {
        f.anim.t += dt;
        const k = Math.min(1, f.anim.t / f.anim.dur);
        switch (f.anim.kind) {
          case 'enter': p.position.y = (1 - easeOut(k)) * 2.5; p.scale.setScalar(0.3 + 0.7 * easeOut(k)); break;
          case 'lunge': { const s = Math.sin(k * Math.PI); p.position.z = s * 1.6; p.position.y = s * 0.25; walk = s; break; }
          case 'charge': p.position.y = Math.sin(k * Math.PI) * 0.35; p.rotation.y = k * Math.PI * 2; break;
          case 'hurt': { const s = Math.sin(k * Math.PI); p.position.z = -s * 0.45; p.rotation.x = -s * 0.25; break; }
          case 'dodge': p.position.x = Math.sin(k * Math.PI) * 0.7; break;
          case 'faint': p.rotation.x = -easeOut(k) * 1.4; p.position.y = -k * 0.5; p.scale.setScalar(1 - k * 0.15); break;
        }
        if (k >= 1) { if (f.anim.kind === 'faint') { f.gone = true; } f.anim = null; }
      }
      if (f.gone) { p.rotation.x = -1.4; p.position.y = -0.5; }
      else {
        // idle: breathing bob and a little sway
        p.position.y += Math.sin(t * 2.2 + (side === 'p' ? 0 : 1.3)) * 0.03;
        const r = f.rig;
        if (r) {
          const sw = Math.sin(t * 14) * 0.7 * walk;
          r.legs.forEach((l, i) => { l.rotation.x = i % 2 ? sw : -sw; });
          r.arms.forEach((a, i) => { a.rotation.x = (i % 2 ? -sw : sw) * 0.8 - walk * 0.6; });
          if (r.head) r.head.rotation.y = Math.sin(t * 0.8 + (side === 'p' ? 0 : 2)) * 0.2;
        }
      }
      // red hit flash
      if (f.hurtT > 0) f.hurtT = Math.max(0, f.hurtT - dt);
      const hk = f.hurtT / 0.35;
      for (const m of f.mats) {
        if (hk > 0) { m.emissive.setRGB(1, 0.15, 0.1); m.emissiveIntensity = (m.userData.i0 ?? 1) * 0.3 + hk * 2.2; }
        else if (m.userData.e0) { m.emissive.copy(m.userData.e0); m.emissiveIntensity = m.userData.i0; }
      }
    }
    this.trainerMixer?.update(dt);
    if (this.trainer) this.trainer.position.y = 0;
    // particles
    for (let i = this.parts.length - 1; i >= 0; i--) {
      const q = this.parts[i];
      q.life -= dt;
      if (q.life <= 0) { this.scene.remove(q.mesh); (q.mesh.material as THREE.Material).dispose(); this.parts.splice(i, 1); continue; }
      q.vel.y -= q.grav * dt;
      q.mesh.position.addScaledVector(q.vel, dt);
      if (q.mesh.position.y < 0.15 && q.grav > 0) { q.mesh.position.y = 0.15; q.vel.multiplyScalar(0.4); q.vel.y = Math.abs(q.vel.y) * 0.3; }
      if (q.spin) { q.mesh.rotation.x += q.spin * dt; q.mesh.rotation.y += q.spin * dt; }
      if (q.grow) q.mesh.scale.multiplyScalar(1 + q.grow * dt);
      (q.mesh.material as THREE.MeshBasicMaterial).opacity = Math.min(1, (q.life / q.max) * 1.5);
    }
    for (let i = this.timed.length - 1; i >= 0; i--) {
      const tm = this.timed[i];
      tm.life = Math.max(0, tm.life - dt);
      tm.update?.(tm.life / tm.max, tm.obj);
      if (tm.life <= 0) { this.scene.remove(tm.obj); this.timed.splice(i, 1); }
    }
    // camera: slow drift + shake
    this.shakeT = Math.max(0, this.shakeT - dt);
    const sh = this.shakeT * 0.5;
    const cam = this.camBase.clone(), look = this.look.clone();
    if (this.focus) {
      this.focus.t = Math.min(1, this.focus.t + dt * 1.5);
      const k = easeOut(this.focus.t);
      const at = POS[this.focus.side];
      look.lerp(at.clone().setY((this.f[this.focus.side]?.height ?? 1.3) * 0.6), k);
      cam.lerp(at.clone().add(new THREE.Vector3(-1.2, 1.6, 3.6)), k * 0.75);
    }
    this.camera.position.set(cam.x + Math.sin(t * 0.25) * 0.3 + (Math.random() - 0.5) * sh, cam.y + (Math.random() - 0.5) * sh, cam.z);
    this.camera.lookAt(look);
    this.composer.render(dt);
  }
}

function shadows(o: THREE.Object3D) { o.traverse(c => { if ((c as THREE.Mesh).isMesh) { c.castShadow = true; } }); }
const wait = (ms: number) => new Promise<void>(r => setTimeout(r, ms));
