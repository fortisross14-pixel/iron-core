/**
 * REAL 3D MODELS. A model is a .glb listed in the art manifest under a key like
 * "models/mechas/hearthling". It is auto-normalized: scaled to the slot's height
 * (or footprint width for buildings), centered, feet on the ground, facing +Z
 * (toward the camera). If the file has animation clips, names containing
 * idle / walk|run / attack / hit / die are used.
 */
import * as THREE from 'three';
import { GLTFLoader } from 'three/examples/jsm/loaders/GLTFLoader.js';
import { clone as skeletonClone } from 'three/examples/jsm/utils/SkeletonUtils.js';
import { MeshoptDecoder } from 'three/examples/jsm/libs/meshopt_decoder.module.js';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { artUrl } from '../engine/assets';

/** Max emissive strength for loaded models (Blender glow() defaults to 4). */
const GLOW_CAP = 0.9;
const loader = new GLTFLoader().setMeshoptDecoder(MeshoptDecoder);
const cache = new Map<string, Promise<{ scene: THREE.Object3D; clips: THREE.AnimationClip[] } | null>>();

export function hasModel(key: string) { return !!artUrl(key); }

function load(key: string) {
  let p = cache.get(key);
  if (!p) {
    const url = artUrl(key);
    p = url
      ? loader.loadAsync(url).then(g => {
          g.scene.traverse(o => {
            const m = o as THREE.Mesh;
            if (m.isMesh) {
              m.castShadow = true; m.receiveShadow = true;
              // keep glow readable: big emissive surfaces (windows, bands) would wash out the bloom
              for (const mat of ([] as THREE.Material[]).concat(m.material)) {
                const sm = mat as THREE.MeshStandardMaterial;
                if (sm.emissive && sm.emissive.getHex() !== 0) {
                  sm.emissiveIntensity = Math.min(sm.emissiveIntensity, GLOW_CAP);
                  m.castShadow = false;
                }
              }
            }
          });
          if (!g.animations.length) compact(g.scene);
          return { scene: g.scene, clips: g.animations };
        }).catch(e => { console.warn('model failed', key, e); return null; })
      : Promise.resolve(null);
    cache.set(key, p);
  }
  return p;
}

const JOINT = /^(leg|arm|head|body)/i;
const vcMats = new Map<string, THREE.MeshStandardMaterial>();

/** Plain coloured parts (no glow, no texture) can share one vertex-coloured material per finish. */
function plain(m: THREE.Material): m is THREE.MeshStandardMaterial {
  const sm = m as THREE.MeshStandardMaterial;
  return !!sm.isMeshStandardMaterial && !sm.map && !sm.transparent && !sm.vertexColors && (sm.emissive.getHex() === 0 || sm.emissiveIntensity < 0.05);
}
function vcMat(sm: THREE.MeshStandardMaterial) {
  const k = `${Math.round(sm.roughness * 4)}|${Math.round(sm.metalness * 4)}|${sm.side}|${sm.flatShading}`;
  let m = vcMats.get(k);
  if (!m) { m = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: Math.round(sm.roughness * 4) / 4, metalness: Math.round(sm.metalness * 4) / 4, side: sm.side, flatShading: sm.flatShading }); vcMats.set(k, m); }
  return m;
}

/** Compressed (quantized) attributes clamp to −1..1 when transformed: expand to plain floats first. */
function toFloat(g: THREE.BufferGeometry) {
  for (const name of Object.keys(g.attributes)) {
    const a = g.getAttribute(name) as THREE.BufferAttribute | THREE.InterleavedBufferAttribute;
    if (!(a as THREE.InterleavedBufferAttribute).isInterleavedBufferAttribute && a.array instanceof Float32Array && !a.normalized) continue;
    const n = a.count, k = a.itemSize, out = new Float32Array(n * k);
    for (let i = 0; i < n; i++) for (let j = 0; j < k; j++) out[i * k + j] = a.getComponent(i, j);
    g.setAttribute(name, new THREE.BufferAttribute(out, k));
  }
  return g;
}

/**
 * Many small parts → one mesh per material per moving piece (root, each leg/arm/head/body joint).
 * Cuts a 40-part mecha from ~80 draws (with shadows) to a handful; joints still animate.
 */
function compact(root: THREE.Object3D) {
  root.updateMatrixWorld(true);
  const segs: THREE.Object3D[] = [root];
  root.traverse(o => { if (o !== root && !(o as THREE.Mesh).isMesh && JOINT.test(o.name)) segs.push(o); });
  const segOf = (o: THREE.Object3D) => { let p = o.parent; while (p && !segs.includes(p)) p = p.parent; return p ?? root; };
  const groups = new Map<THREE.Object3D, Map<THREE.Material, { geos: THREE.BufferGeometry[]; shadow: boolean }>>();
  const victims: THREE.Mesh[] = [];
  root.traverse(o => {
    const m = o as THREE.Mesh;
    if (!m.isMesh || (m as THREE.SkinnedMesh).isSkinnedMesh || Array.isArray(m.material)) return;
    const seg = segOf(m);
    const inv = new THREE.Matrix4().copy(seg.matrixWorld).invert();
    const g = toFloat(m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone()).applyMatrix4(inv.multiply(m.matrixWorld));
    for (const a of Object.keys(g.attributes)) if (a !== 'position' && a !== 'normal') g.deleteAttribute(a);
    let mat: THREE.Material = m.material;
    if (plain(mat)) {
      // bake the part's colour into its vertices so all plain parts of this piece draw together
      const c = mat.color, n = g.attributes.position.count, arr = new Float32Array(n * 3);
      for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
      g.setAttribute('color', new THREE.BufferAttribute(arr, 3));
      mat = vcMat(mat);
    }
    const per = groups.get(seg) ?? new Map();
    const e = per.get(mat) ?? { geos: [], shadow: m.castShadow };
    e.geos.push(g); e.shadow ||= m.castShadow;
    per.set(mat, e); groups.set(seg, per);
    victims.push(m);
  });
  // only merge when attribute sets line up; otherwise leave the model untouched
  const plan: [THREE.Object3D, THREE.Mesh][] = [];
  for (const [seg, per] of groups) for (const [mat, e] of per) {
    const merged = mergeGeometries(e.geos, false);
    e.geos.forEach(g => g.dispose());
    if (!merged) return;
    const mesh = new THREE.Mesh(merged, mat);
    mesh.castShadow = e.shadow; mesh.receiveShadow = true;
    plan.push([seg, mesh]);
  }
  for (const m of victims) m.removeFromParent();
  for (const [seg, mesh] of plan) seg.add(mesh);
}

/** realSize: keep the model's own size in metres when its height falls in this range (people of different heights) */
export interface Fit { height?: number; width?: number; realSize?: [number, number] }

/** Resolves to a fitted instance of the model, or null when there is no file. */
export interface NodeRig { body?: THREE.Object3D; legs: THREE.Object3D[]; arms: THREE.Object3D[]; head?: THREE.Object3D }

// Joints named leg…, arm…, head…, body… (from the Blender scripts) become a simple rig the game animates.
function rigOf(obj: THREE.Object3D): NodeRig | undefined {
  const rig: NodeRig = { legs: [], arms: [] };
  obj.traverse(o => {
    if ((o as THREE.Mesh).isMesh || o === obj) return;
    const n = o.name.toLowerCase();
    if (/^leg/.test(n)) rig.legs.push(o);
    else if (/^arm/.test(n)) rig.arms.push(o);
    else if (/^head/.test(n)) rig.head ??= o;
    else if (/^body/.test(n)) rig.body ??= o;
  });
  // alternate left/right so the walk swing reads as steps
  const side = (o: THREE.Object3D) => o.position.x;
  rig.legs.sort((a, b) => side(a) - side(b));
  rig.arms.sort((a, b) => side(a) - side(b));
  return rig.legs.length || rig.arms.length || rig.body || rig.head ? rig : undefined;
}

export async function instance(key: string, fit: Fit): Promise<{ obj: THREE.Object3D; mixer?: THREE.AnimationMixer; clips: THREE.AnimationClip[]; rig?: NodeRig } | null> {
  const src = await load(key);
  if (!src) return null;
  // measure the ORIGINAL (a fresh skinned clone has unposed bones and gives wrong bounds)
  src.scene.updateMatrixWorld(true);
  const box = new THREE.Box3().setFromObject(src.scene, true);
  const size = box.getSize(new THREE.Vector3());
  const real = fit.realSize && size.y >= fit.realSize[0] && size.y <= fit.realSize[1];
  const s = real ? 1 : fit.width ? fit.width / Math.max(0.001, size.x) : (fit.height ?? 1) / Math.max(0.001, size.y);
  const c = box.getCenter(new THREE.Vector3());
  const inner = skeletonClone(src.scene);
  const fitG = new THREE.Group();   // keeps the model's own root transform intact
  fitG.add(inner);
  fitG.scale.setScalar(s);
  fitG.position.set(-c.x * s, -box.min.y * s, -(fit.width ? box.max.z : c.z) * s);   // buildings: front face at z=0
  const wrap = new THREE.Group();
  wrap.add(fitG);
  let mixer: THREE.AnimationMixer | undefined;
  if (src.clips.length) mixer = new THREE.AnimationMixer(inner);
  return { obj: wrap, mixer, clips: src.clips, rig: mixer ? undefined : rigOf(inner) };
}

export function findClip(clips: THREE.AnimationClip[], ...names: string[]) {
  for (const n of names) {
    const c = clips.find(c => c.name.toLowerCase().includes(n));
    if (c) return c;
  }
  return null;
}
