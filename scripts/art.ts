/**
 * ART PIPELINE  —  `npm run art`  (also runs automatically before dev and build)
 *
 * 1. Reads source pictures from /art/<folder>/<name>.(png|webp|jpg|jpeg)
 * 2. Cleans them: removes flat green/magenta/white backgrounds on cut-out
 *    folders, trims empty borders, resizes, converts to .webp
 * 3. Writes them to public/assets/<folder>/<name>.webp + public/assets/manifest.json
 * 3b. Copies 3D models from /art/models/<folder>/<name>.glb to public/assets/models/...
 * 4. Rewrites art/ASSET_LIST.md: every picture the game can use, with ✅/⬜ status.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import sharp from 'sharp';
import { MODEL_LIST, MODELS } from '../src/data/models';
import { ZONE_LIST } from '../src/data/world';
import { TOURNAMENTS } from '../src/data/tournaments';
import { DESIGN_HOOKS, TYPE_SIG } from '../src/data/artHooks';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'art');
const OUT = path.join(ROOT, 'public', 'assets');

type Fit = { cutout: boolean; maxW: number; maxH: number; cover?: [number, number] };
const FOLDERS: Record<string, Fit> = {
  mechas:      { cutout: true,  maxW: 768,  maxH: 768 },
  characters:  { cutout: true,  maxW: 512,  maxH: 768 },
  props:       { cutout: true,  maxW: 512,  maxH: 768 },
  buildings:   { cutout: true,  maxW: 1024, maxH: 1024 },
  cards:       { cutout: false, maxW: 600,  maxH: 800, cover: [600, 800] },
  tiles:       { cutout: false, maxW: 512,  maxH: 512, cover: [512, 512] },
  backgrounds: { cutout: false, maxW: 1600, maxH: 1000, cover: [1600, 1000] },
  zones:       { cutout: false, maxW: 1600, maxH: 1000 },
};

/** Remove a flat background by flood-filling from the borders (keeps holes inside the subject). */
function keyOut(data: Buffer, w: number, h: number) {
  const px = (i: number) => [data[i * 4], data[i * 4 + 1], data[i * 4 + 2], data[i * 4 + 3]];
  const corners = [0, w - 1, (h - 1) * w, h * w - 1].map(px);
  if (corners.some(c => c[3] < 250)) return false;              // already transparent
  const avg = [0, 1, 2].map(k => corners.reduce((a, c) => a + c[k], 0) / 4);
  const spread = Math.max(...corners.map(c => Math.hypot(c[0] - avg[0], c[1] - avg[1], c[2] - avg[2])));
  if (spread > 40) return false;                                 // busy background: leave it
  const tol = 70;
  const dist = (i: number) => Math.hypot(data[i * 4] - avg[0], data[i * 4 + 1] - avg[1], data[i * 4 + 2] - avg[2]);
  const seen = new Uint8Array(w * h);
  const stack: number[] = [];
  for (let x = 0; x < w; x++) { stack.push(x, (h - 1) * w + x); }
  for (let y = 0; y < h; y++) { stack.push(y * w, y * w + w - 1); }
  while (stack.length) {
    const i = stack.pop()!;
    if (seen[i]) continue;
    seen[i] = 1;
    const d = dist(i);
    if (d > tol) continue;
    data[i * 4 + 3] = d < tol * 0.6 ? 0 : Math.round(255 * ((d - tol * 0.6) / (tol * 0.4)));
    const x = i % w, y = (i / w) | 0;
    if (x > 0) stack.push(i - 1);
    if (x < w - 1) stack.push(i + 1);
    if (y > 0) stack.push(i - w);
    if (y < h - 1) stack.push(i + w);
  }
  // de-spill: pull the key color out of semi-transparent edge pixels
  for (let i = 0; i < w * h; i++) {
    const a = data[i * 4 + 3];
    if (a > 0 && a < 255) for (let k = 0; k < 3; k++) data[i * 4 + k] = Math.min(255, Math.max(0, (data[i * 4 + k] - avg[k] * (1 - a / 255)) / Math.max(0.2, a / 255)));
  }
  return true;
}

async function processOne(folder: string, file: string, fit: Fit) {
  const src = path.join(SRC, folder, file);
  const name = path.parse(file).name.toLowerCase();
  const out = path.join(OUT, folder, `${name}.webp`);
  let img = sharp(src).rotate();
  if (fit.cutout) {
    const { data, info } = await img.ensureAlpha().raw().toBuffer({ resolveWithObject: true });
    keyOut(data, info.width, info.height);
    img = sharp(data, { raw: { width: info.width, height: info.height, channels: 4 } }).trim({ threshold: 1 });
    // pad a little so feet are not cut
    const buf = await img.png().toBuffer();
    img = sharp(buf).extend({ top: 4, bottom: 4, left: 4, right: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } });
    img = sharp(await img.png().toBuffer()).resize({ width: fit.maxW, height: fit.maxH, fit: 'inside', withoutEnlargement: true });
  } else if (fit.cover) {
    img = img.resize({ width: fit.cover[0], height: fit.cover[1], fit: 'cover', position: 'attention' });
  } else {
    img = img.resize({ width: fit.maxW, height: fit.maxH, fit: 'inside', withoutEnlargement: true });
  }
  fs.mkdirSync(path.dirname(out), { recursive: true });
  await img.webp({ quality: 82, alphaQuality: 90 }).toFile(out);
  return `${folder}/${name}`;
}

// ------------------------------------------------------------------ 3D model optimizer
/** Shrinks a .glb for the web: textures to ≤1024 webp, merged/deduped data, meshopt-compressed. */
async function optimizeGlb(src: string, dst: string) {
  const { NodeIO, Logger } = await import('@gltf-transform/core');
  const { ALL_EXTENSIONS } = await import('@gltf-transform/extensions');
  const { dedup, prune, weld, resample, textureCompress, meshopt, quantize } = await import('@gltf-transform/functions');
  const { MeshoptEncoder, MeshoptDecoder } = await import('meshoptimizer');
  await MeshoptEncoder.ready; await MeshoptDecoder.ready;
  const io = new NodeIO().registerExtensions(ALL_EXTENSIONS).registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder }).setLogger(new Logger(Logger.Verbosity.WARN));
  const doc = await io.read(src);
  await doc.transform(
    dedup(), prune(), weld(), resample(),
    textureCompress({ encoder: sharp, targetFormat: 'webp', resize: [1024, 1024] }),
    quantize(), meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
  );
  await io.write(dst, doc);
}

// ------------------------------------------------------------------ the plan (what the game can use)
interface Need { key: string; prio: 1 | 2 | 3; what: string; ext: 'glb' | 'png' }
const MODEL_DIRS = ['mechas', 'characters', 'props', 'buildings'];

function plan(): Need[] {
  const needs: Need[] = [];
  const ch1 = new Set<string>(['hearthling', 'tideling', 'sprouting']);
  for (const z of ZONE_LIST) {
    for (const s of z.spawns) for (const p of s.pool) ch1.add(p.sp);
    for (const c of z.collectors) for (const t of c.team) ch1.add(t.sp);
    for (const t of z.boss?.team ?? []) ch1.add(t.sp);
  }
  for (const t of Object.values(TOURNAMENTS)) for (const r of t.rounds) for (const m of r.team) ch1.add(m.sp);
  const mech = (id: string) => {
    const m = MODELS[id];
    return `${m.surname} — ${m.type} ${m.role}, ${m.rarity}. ${DESIGN_HOOKS[id] ?? ''} Palette: ${TYPE_SIG[m.type]?.palette ?? ''}`;
  };
  const hat = (l: { hat?: string; big?: boolean }) => `${l.hat && l.hat !== 'none' ? `, ${l.hat}` : ''}${l.big ? ', big build' : ''}`;
  const people: { id: string; what: string }[] = [
    { id: 'player', what: 'The player: young Operator (gender-ambiguous), long patched work coat, amber goggles, tool belt.' },
  ];
  for (const z of ZONE_LIST) {
    for (const n of z.npcs) people.push({ id: n.id, what: `${n.name} — ${n.role} in ${z.name}. Coat ${n.look.coat}, accent ${n.look.accent}${hat(n.look)}.` });
    for (const c of z.collectors) people.push({ id: c.id, what: `${c.name} — rival collector, "${c.title}". Coat ${c.look.coat}, accent ${c.look.accent}${hat(c.look)}.` });
  }
  const seen = new Set<string>();
  for (const t of Object.values(TOURNAMENTS)) for (const r of t.rounds) {
    if (seen.has(r.id)) continue; seen.add(r.id);
    people.push({ id: r.id, what: `${r.name} — ${r.title} (tournament fighter). Coat ${r.look.coat}, accent ${r.look.accent}${hat(r.look)}.` });
  }
  const props: Record<string, string> = {
    wall: 'Segment of a rough stone town wall (1 m long, 1.4 m high)', tree: 'Gnarled dark tree, sparse leaves', deadtree: 'Dead burnt tree', rock: 'Boulder',
    cliff: 'Dark rock cliff chunk', scrap: 'Pile of rusty scrap metal and gears', crate: 'Wooden supply crate with iron bands',
    barrel: 'Oil barrel with hazard stripe', bush: 'Dry thorny bush', pylon: 'Tall storm pylon, copper coils on top, yellow glowing tip (emissive)',
    lamp: 'Iron street lamp, warm glowing lantern (emissive)', stack: 'Brick factory chimney stack with a glowing band', gear: 'Giant half-buried cog wheel',
    crate_loot: 'Lost cargo crate with a glowing amber seal (searchable)', scrap_loot: 'Scrap pile with something glowing inside (searchable)',
  };
  const zoneWhat: Record<string, string> = {
    ironhaven: 'foundry village: packed dirt, soot, cinders, iron filings', scrapfields: 'scrap wasteland: rusty dirt, bolts, oil stains, dry weeds',
    stormroad: 'storm plateau: dark wet stone, scorched grass, puddles', voltspire: 'storm town: dark stone plaza slabs with copper inlays',
  };

  // PRIORITY 1 — 3D models for Chapter 1 + the 2D bits the 3D world still uses
  for (const p of people) needs.push({ key: `models/characters/${p.id}`, prio: 1, ext: 'glb', what: p.what });
  for (const id of ch1) needs.push({ key: `models/mechas/${id}`, prio: 1, ext: 'glb', what: mech(id) });
  for (const [k, v] of Object.entries(props)) needs.push({ key: `models/props/${k}`, prio: 1, ext: 'glb', what: v + '.' });
  for (const z of ZONE_LIST) for (const b of z.buildings) needs.push({ key: `models/buildings/${b.id}`, prio: 1, ext: 'glb', what: `${b.label} in ${z.name}. Footprint ${b.w}×${b.h} m. Roof ${b.roof}, walls ${b.wall}. Door at front center. No sign text (the game adds it).` });
  for (const id of ch1) needs.push({ key: `cards/${id}`, prio: 1, ext: 'png', what: `${MODELS[id].surname} card art — same design as its 3D model.` });
  for (const z of ZONE_LIST) {
    needs.push({ key: `tiles/${z.id}_ground`, prio: 1, ext: 'png', what: `Seamless ground texture, straight top-down, ${zoneWhat[z.id]}.` });
    needs.push({ key: `tiles/${z.id}_road`, prio: 1, ext: 'png', what: `Seamless road texture, straight top-down, for ${z.name}: worn cobbles / packed gravel.` });
  }
  // PRIORITY 2 — 2D pictures for menus and fight screens
  for (const p of people) needs.push({ key: `characters/${p.id}`, prio: 2, ext: 'png', what: `Dialog portrait of ${p.what.split(' — ')[0]} (same look as the 3D model).` });
  for (const z of ZONE_LIST) {
    needs.push({ key: `backgrounds/${z.id}`, prio: 2, ext: 'png', what: `Battle backdrop in ${z.name} (${zoneWhat[z.id]}). Empty ground in the lower half.` });
    needs.push({ key: `zones/${z.id}`, prio: 2, ext: 'png', what: `Wide establishing shot of ${z.name} — ${z.subtitle}.` });
  }
  needs.push({ key: 'backgrounds/arena', prio: 2, ext: 'png', what: 'Tournament arena: iron ring floor, floodlights, crowd silhouettes behind railings, banners.' });
  // PRIORITY 3 — the rest of the dex
  for (const m of MODEL_LIST) if (!ch1.has(m.id)) {
    needs.push({ key: `models/mechas/${m.id}`, prio: 3, ext: 'glb', what: mech(m.id) });
    needs.push({ key: `cards/${m.id}`, prio: 3, ext: 'png', what: `${m.surname} card art — same design as its 3D model.` });
  }
  return needs;
}

const FORMAT: Record<string, string> = {
  'models/characters': '.glb · ~1.7 m tall human · ≤ 20k triangles · rig + idle/walk clips if you can',
  'models/mechas': '.glb · ≤ 25k triangles · glowing eyes/core as emissive · rig + idle/walk clips if you can',
  'models/props': '.glb · ≤ 5k triangles · base on the ground',
  'models/buildings': '.glb · ≤ 30k triangles · front (door side) faces +Z',
  cards: 'image 1024×1536 · full illustration with scene background · no text/frame',
  tiles: 'image 1024×1024 · straight top-down, flat even light, seamless, no objects/shadows',
  characters: 'image 1024×1536 · head and shoulders to full body · transparent bg (or flat #00FF00)',
  backgrounds: 'image 1536×1024 · scene, no characters, no text',
  zones: 'image 1536×1024 · scene, no text',
};

async function main() {
  const manifest: Record<string, string> = {};
  const prevPath = path.join(OUT, 'manifest.json');
  const prev: Record<string, string> = fs.existsSync(prevPath) ? JSON.parse(fs.readFileSync(prevPath, 'utf8')).files ?? {} : {};
  let made = 0, kept = 0;
  const warnings: string[] = [];
  const hashOf = (f: string) => crypto.createHash('md5').update(fs.readFileSync(f)).digest('hex').slice(0, 8);

  // pictures
  for (const folder of Object.keys(FOLDERS)) {
    const dir = path.join(SRC, folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!/\.(png|webp|jpe?g)$/i.test(file)) continue;
      const name = path.parse(file).name.toLowerCase();
      const key = `${folder}/${name}`;
      const outRel = `${folder}/${name}.webp?v=${hashOf(path.join(dir, file))}`;
      if (prev[key] === outRel && fs.existsSync(path.join(OUT, folder, `${name}.webp`))) { manifest[key] = outRel; kept++; continue; }
      try { await processOne(folder, file, FOLDERS[folder]); manifest[key] = outRel; made++; }
      catch (e) { console.warn(`  ! could not process ${key}: ${(e as Error).message}`); }
    }
  }
  // 3D models (.glb copied as-is)
  for (const sub of MODEL_DIRS) {
    const dir = path.join(SRC, 'models', sub);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!/\.glb$/i.test(file)) { if (/\.(gltf|fbx|obj|blend)$/i.test(file)) warnings.push(`\`art/models/${sub}/${file}\` must be exported as .glb`); continue; }
      const name = path.parse(file).name.toLowerCase();
      const key = `models/${sub}/${name}`;
      const src = path.join(dir, file);
      const mb = fs.statSync(src).size / 1e6;
      if (mb > 20) warnings.push(`\`art/${key}.glb\` is ${mb.toFixed(1)} MB — please keep source models under 20 MB (Decimate in Blender)`);
      const outRel = `${key}.glb?v=${hashOf(src)}`;
      fs.mkdirSync(path.join(OUT, 'models', sub), { recursive: true });
      if (!(prev[key] === outRel && fs.existsSync(path.join(OUT, `${key}.glb`)))) {
        try { await optimizeGlb(src, path.join(OUT, `${key}.glb`)); }
        catch (e) { warnings.push(`\`art/${key}.glb\` could not be optimized (${(e as Error).message.slice(0, 80)}) — copied as-is`); fs.copyFileSync(src, path.join(OUT, `${key}.glb`)); }
        const outMb = fs.statSync(path.join(OUT, `${key}.glb`)).size / 1e6;
        if (outMb > 4) warnings.push(`\`art/${key}.glb\` is still ${outMb.toFixed(1)} MB after optimizing — too many triangles, please decimate`);
        made++;
      } else kept++;
      manifest[key] = outRel;
    }
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(prevPath, JSON.stringify({ files: manifest }, null, 0));

  // ---- ASSET_LIST.md
  const needs = plan();
  const known = new Set(needs.map(n => n.key));
  const unknown = Object.keys(manifest).filter(k => !known.has(k) && !k.startsWith('mechas/'));
  const done = needs.filter(n => manifest[n.key]).length;
  const L: string[] = [];
  L.push('# Asset list (auto-generated — do not edit)', '');
  L.push(`Generated by \`npm run art\`. **${done} / ${needs.length} done.** ✅ = file found, ⬜ = still needed. Read \`art/ART_GUIDE.md\` first.`, '');
  for (const u of unknown) warnings.push(`\`${u}\` is not used by the game — check the spelling`);
  if (warnings.length) L.push('> ⚠️ ' + warnings.join('  \n> ⚠️ '), '');
  const titles = { 1: '## PRIORITY 1 — Chapter 1 in 3D (do these first)', 2: '## PRIORITY 2 — 2D pictures for menus and fight screens', 3: '## PRIORITY 3 — the rest of the dex (later chapters)' };
  const groupOf = (k: string) => k.startsWith('models/') ? k.split('/').slice(0, 2).join('/') : k.split('/')[0];
  for (const prio of [1, 2, 3] as const) {
    L.push(titles[prio], '');
    const groups = [...new Set(needs.filter(n => n.prio === prio).map(n => groupOf(n.key)))];
    for (const gname of groups) {
      const list = needs.filter(n => n.prio === prio && groupOf(n.key) === gname);
      const d = list.filter(n => manifest[n.key]).length;
      L.push(`### ${gname} (${d}/${list.length}) — ${FORMAT[gname] ?? ''}`, '', '| | File | Subject |', '|---|---|---|');
      for (const n of list) L.push(`| ${manifest[n.key] ? '✅' : '⬜'} | \`art/${n.key}.${n.ext}\` | ${n.what.replace(/\|/g, '/').replace(/\s+/g, ' ').trim()} |`);
      L.push('');
    }
  }
  fs.writeFileSync(path.join(SRC, 'ASSET_LIST.md'), L.join('\n'));
  console.log(`art: ${made} converted, ${kept} unchanged, ${done}/${needs.length} planned assets present${warnings.length ? `, ${warnings.length} warnings` : ''}`);
}

main().catch(e => { console.error(e); process.exit(1); });
