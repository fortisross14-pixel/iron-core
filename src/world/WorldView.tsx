import { useEffect, useRef } from 'react';
import { W, update, walkTo, onInteract, onEncounter, doorAt, paused } from './runtime';
import { render, pick, type View } from './draw';
import { interact, startWild, startCollector, startBoss } from '../game/story';
import { G } from '../game/store';
import { sfx } from '../engine/audio';

export function WorldView() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const c = ref.current!;
    const g = c.getContext('2d')!;
    const v: View = { w: 0, h: 0, ts: 48, dpr: 1, camX: 0, camY: 0 };

    const resize = () => {
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const r = c.getBoundingClientRect();
      c.width = Math.round(r.width * dpr); c.height = Math.round(r.height * dpr);
      v.w = c.width; v.h = c.height; v.dpr = dpr;
      // ~9 tiles across the short side on phones, bigger view on laptops
      const short = Math.min(r.width, r.height);
      v.ts = Math.round(Math.max(38, Math.min(52, short / 10)) * dpr);
    };
    resize();
    window.addEventListener('resize', resize);

    onInteract((e, door) => interact(e, door));
    onEncounter(e => {
      if (e.kind === 'wild') startWild(e);
      else if (e.kind === 'collector') startCollector(e);
      else if (e.kind === 'boss') startBoss(e);
    });

    let raf = 0, last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      update(dt);
      render(g, v, dt);
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    // ---- pointer: tap = go/interact, hold = keep walking toward finger
    let down = false, holdTimer = 0, lastRepath = 0, lastPt = { x: 0, y: 0 };
    const toCanvas = (ev: PointerEvent) => {
      const r = c.getBoundingClientRect();
      return { x: (ev.clientX - r.left) * v.dpr, y: (ev.clientY - r.top) * v.dpr };
    };
    const go = (pt: { x: number; y: number }, allowInteract: boolean) => {
      if (paused() || !W.map) return;
      const tx = Math.floor((pt.x + v.camX) / v.ts), ty = Math.floor((pt.y + v.camY) / v.ts);
      if (allowInteract) {
        const e = pick(v, pt.x, pt.y);
        if (e) { walkTo(Math.floor(e.x), Math.floor(e.y), e); sfx('click'); return; }
        const d = doorAt(tx, ty);
        if (d) { walkTo(d.door.x, d.door.y, null, d.door); sfx('click'); return; }
      }
      walkTo(tx, ty);
    };
    const onDown = (ev: PointerEvent) => {
      down = true;
      c.setPointerCapture(ev.pointerId);
      lastPt = toCanvas(ev);
      go(lastPt, true);
      holdTimer = performance.now();
    };
    const onMove = (ev: PointerEvent) => {
      if (!down) return;
      lastPt = toCanvas(ev);
      const now = performance.now();
      if (now - holdTimer > 220 && now - lastRepath > 160) { lastRepath = now; go(lastPt, false); }
    };
    const onUp = () => { down = false; };
    c.addEventListener('pointerdown', onDown);
    c.addEventListener('pointermove', onMove);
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
    window.addEventListener('keydown', kd);
    window.addEventListener('keyup', ku);
    const blur = () => W.keys.clear();
    window.addEventListener('blur', blur);

    return () => {
      cancelAnimationFrame(raf);
      clearInterval(holdLoop);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointerup', onUp);
      c.removeEventListener('pointerdown', onDown);
      c.removeEventListener('pointermove', onMove);
      window.removeEventListener('keydown', kd);
      window.removeEventListener('keyup', ku);
      window.removeEventListener('blur', blur);
    };
  }, []);

  return <canvas ref={ref} className="world-canvas" />;
}
