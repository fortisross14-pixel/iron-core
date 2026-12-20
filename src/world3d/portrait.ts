// Head-and-shoulders portraits rendered from the same 3D models the world uses,
// so chat and fight faces always match the character walking around.
import * as THREE from 'three';
import { useEffect, useState } from 'react';
import { instance } from './models';
import { makePerson } from './placeholders';
import { lookOf } from '../ui/Art';

const SIZE = 256;
let renderer: THREE.WebGLRenderer | null = null;
let scene: THREE.Scene, camera: THREE.PerspectiveCamera;
const done = new Map<string, string>();
const pending = new Map<string, Promise<string | null>>();
let queue: Promise<unknown> = Promise.resolve();

function setup() {
  if (renderer) return true;
  try {
    const canvas = document.createElement('canvas');
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true });
  } catch { return false; }
  renderer.setSize(SIZE, SIZE, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  scene = new THREE.Scene();
  scene.add(new THREE.HemisphereLight(0xffe2c0, 0x221a14, 1.4));
  const key = new THREE.DirectionalLight(0xffc58a, 2.6); key.position.set(1.5, 2.5, 2.5); scene.add(key);
  const rim = new THREE.DirectionalLight(0x7fb6ff, 1.6); rim.position.set(-2, 2, -2); scene.add(rim);
  camera = new THREE.PerspectiveCamera(28, 1, 0.05, 20);
  return true;
}

async function render(id: string): Promise<string | null> {
  if (!setup()) return null;
  const height = lookOf(id).big ? 1.9 : 1.72;
  const loaded = await instance(`models/characters/${id}`, { height, realSize: [0.9, 2.4] }).catch(() => null);
  const obj = loaded?.obj ?? makePerson(lookOf(id));
  if (!loaded) obj.scale.setScalar(height / 1.72);
  const holder = new THREE.Group();
  holder.add(obj);
  holder.rotation.y = -0.35;   // three-quarter view
  scene.add(holder);
  // frame the top ~40% of the figure
  const box = new THREE.Box3().setFromObject(holder);
  const top = box.max.y, h = box.max.y - box.min.y;
  const focus = new THREE.Vector3(0, top - h * 0.17, 0);
  camera.position.set(0.18, focus.y + 0.04, h * 0.6 + 0.15);
  camera.lookAt(focus);
  renderer!.render(scene, camera);
  const url = renderer!.domElement.toDataURL('image/png');
  scene.remove(holder);
  return url;
}

/** Portrait URL for a person id, or null while it renders / if WebGL is unavailable. */
export function portrait(id: string): Promise<string | null> {
  const hit = done.get(id);
  if (hit) return Promise.resolve(hit);
  let p = pending.get(id);
  if (!p) {
    const job: Promise<string | null> = queue.then(() => render(id));
    queue = job.catch(() => null);
    p = job.then(u => { if (u) done.set(id, u); return u; }, () => null);
    pending.set(id, p);
  }
  return p;
}

export function usePortrait(id: string): string | null {
  const [url, setUrl] = useState<string | null>(() => done.get(id) ?? null);
  useEffect(() => {
    if (!id) { setUrl(null); return; }
    let live = true;
    setUrl(done.get(id) ?? null);
    portrait(id).then(u => { if (live) setUrl(u); });
    return () => { live = false; };
  }, [id]);
  return url;
}
