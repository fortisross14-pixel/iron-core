import { useEffect, useRef, useState } from 'react';
import { currentObjective } from '../game/objective';
import { W, update, walkTo, onInteract, onEncounter, doorAt, paused } from './runtime';
import { render, pick, type View } from './draw';
import { interact, startWild, startCollector, startBoss } from '../game/story';
import { G } from '../game/store';
import { sfx } from '../engine/audio';
import { World3D, type Quality } from '../world3d/Scene3D';
import { doorOf } from './mapgen';

function webglOk() {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); } catch { return false; }
}
export function defaultQuality(): Quality {
  const saved = localStorage.getItem('ic2.quality') as Quality | null;
  if (saved) return saved;
  return matchMedia('(pointer: coarse)').matches ? 'medium' : 'high';
}

export function WorldView() {
  const ref3d = useRef<HTMLCanvasElement>(null);
  const refUi = useRef<HTMLCanvasElement>(null);
  // bumped when the browser drops the 3D view's graphics: rebuild everything on a fresh canvas
  const [gen, setGen] = useState(0);

  useEffect(() => {
    const c3 = ref3d.current!, cu = refUi.current!;
    const lost = (e: Event) => { e.preventDefault(); console.warn('3D view lost its graphics context, rebuilding'); setTimeout(() => setGen(g => g + 1), 30); };
    c3.addEventListener('webglcontextlost', lost);
    const use3d = webglOk() && localStorage.getItem('ic2.mode') !== '2d';
    const ui = cu.getContext('2d')!;
    let w3: World3D | null = null;
    let g2: CanvasRenderingContext2D | null = null;
    const v: View = { w: 0, h: 0, ts: 48, dpr: 1, camX: 0, camY: 0 };
    if (use3d) {
      try { w3 = new World3D(c3, defaultQuality()); } catch (e) { console.warn('3D failed, using 2D', e); w3 = null; }
      (window as any).__w3 = w3;
    }
    if (!w3) { g2 = cu.getContext('2d'); }

    const resize = () => {
      const r = c3.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      cu.width = Math.round(r.width * dpr); cu.height = Math.round(r.height * dpr);
      if (w3) w3.resize(r.width, r.height);
      v.w = cu.width; v.h = cu.height; v.dpr = dpr;
      v.ts = Math.round(Math.max(38, Math.min(52, Math.min(r.width, r.height) / 10)) * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    onInteract((e, door) => interact(e, door));
    onEncounter(e => {
      if (e.kind === 'wild') startWild(e);
      else if (e.kind === 'collector') startCollector(e);
      else if (e.kind === 'boss') startBoss(e);
    });

    const wheel = (ev: WheelEvent) => { if (w3) { w3.zoom = Math.min(1.5, Math.max(0.6, w3.zoom + Math.sign(ev.deltaY) * 0.08)); ev.preventDefault(); } };
    c3.addEventListener('wheel', wheel, { passive: false });

    let raf = 0, last = performance.now(), objT = 0;
    // auto quality: if frames stay slow for ~3 s, drop a notch (resolution, shadows, glow) and remember it
    let slowT = 0, sumT = 0, nF = 0;
    const loop = (now: number) => {
      const raw = (now - last) / 1000;
      const dt = Math.min(0.05, raw);
      last = now;
      if (w3 && raw < 0.25 && !document.hidden) {   // ignore one-off hitches (area loading)
        sumT += raw; nF++;
        if (sumT >= 3) {
          const fps = nF / sumT; sumT = 0; nF = 0;
          slowT = fps < 40 ? slowT + 1 : 0;
          if (slowT >= 1 && w3.quality !== 'low') {
            // rebuild the 3D view one notch lower (fewer pixels, then no shadows or glow)
            localStorage.setItem('ic2.quality', w3.quality === 'high' ? 'medium' : 'low');
            slowT = 0; setGen(g => g + 1); return;
          }
        }
      }
      update(dt);
      if (w3) {
        objT -= dt;
        if (objT <= 0) { objT = 0.25; w3.objective = currentObjective(); }
        w3.frame(dt); w3.drawLabels(ui);
      }
      else if (g2) render(g2, v, dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // ---- pointer: tap = go/interact, hold = keep walking toward finger
    let down = false, holdTimer = 0, lastRepath = 0, lastPt = { x: 0, y: 0 };
    const css = (ev: PointerEvent) => { const r = c3.getBoundingClientRect(); return { x: ev.clientX - r.left, y: ev.clientY - r.top }; };
    const go = (pt: { x: number; y: number }, allowInteract: boolean) => {
      if (paused() || !W.map) return;
      let tx: number, ty: number;
      if (w3) {
        if (allowInteract) {
          const e = w3.pick(pt.x, pt.y);
          if (e) { walkTo(Math.floor(e.x), Math.floor(e.y), e); sfx('click'); return; }
          const b = w3.buildingAt(pt.x, pt.y);
          if (b) { const d = doorOf(b); walkTo(d.x, d.y, null, d); sfx('click'); return; }
        }
        const gp = w3.groundAt(pt.x, pt.y);
        if (!gp) return;
        tx = Math.floor(gp[0]); ty = Math.floor(gp[1]);
        tx = Math.max(0, Math.min(W.map.w - 1, tx)); ty = Math.max(0, Math.min(W.map.h - 1, ty));
      } else {
        const px = pt.x * v.dpr, py = pt.y * v.dpr;
        tx = Math.floor((px + v.camX) / v.ts); ty = Math.floor((py + v.camY) / v.ts);
        if (allowInteract) {
          const e = pick(v, px, py);
          if (e) { walkTo(Math.floor(e.x), Math.floor(e.y), e); sfx('click'); return; }
          const d = doorAt(tx, ty);
          if (d) { walkTo(d.door.x, d.door.y, null, d.door); sfx('click'); return; }
        }
      }
      walkTo(tx, ty);
    };
    const onDown = (ev: PointerEvent) => {
      down = true;
      c3.setPointerCapture(ev.pointerId);
      lastPt = css(ev);
      go(lastPt, true);
      holdTimer = performance.now();
    };
    const onMove = (ev: PointerEvent) => {
      if (!down) return;
      lastPt = css(ev);
      const now = performance.now();
      if (now - holdTimer > 220 && now - lastRepath > 160) { lastRepath = now; go(lastPt, false); }
    };
    const onUp = () => { down = false; };
    c3.addEventListener('pointerdown', onDown);
    c3.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    const holdLoop = window.setInterval(() => {
      if (down && performance.now() - holdTimer > 300 && performance.now() - lastRepath > 200) { lastRepath = performance.now(); go(lastPt, false); }
    }, 100);

    const kd = (ev: KeyboardEvent) => {
      const k = ev.key.toLowerCase();
      if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(k)) {
        if (G.dialog || G.overlay) return;
        W.keys.add(k); ev.preventDefault();
      }
    };
    const ku = (ev: KeyboardEvent) => W.keys.delete(ev.key.toLowerCase());
    const blur = () => W.keys.clear();
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    window.addEventListener('blur', blur);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(holdLoop);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', blur);
      c3.removeEventListener('pointerdown', onDown);
      c3.removeEventListener('pointermove', onMove);
      c3.removeEventListener('wheel', wheel);
      c3.removeEventListener('webglcontextlost', lost);
      w3?.dispose();
    };
  }, [gen]);

  return (
    <>
      <canvas key={gen} ref={ref3d} className="world-canvas" />
      <canvas ref={refUi} className="world-canvas world-labels" />
    </>
  );
}
