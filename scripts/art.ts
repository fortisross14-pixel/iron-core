/**
 * ART PIPELINE  —  `npm run art`  (also runs automatically before dev and build)
 *
 * 1. Reads source pictures from /art/<folder>/<name>.(png|webp|jpg|jpeg)
 * 2. Cleans them: removes flat green/magenta/white backgrounds on cut-out
 *    folders, trims empty borders, resizes, converts to .webp
 * 3. Writes them to public/assets/<folder>/<name>.webp + public/assets/manifest.json
 * 3b. 3D models: builds every Blender script /art/blender/<folder>/<id>.py with Blender
 *     (headless, see scripts/blender_build.py) and writes a preview picture of each to
 *     /art/previews/<folder>/<id>.jpg. Hand-made /art/models/<folder>/<id>.glb files win
 *     over scripts. Every model is optimized into public/assets/models/...
 * 4. Rewrites art/ASSET_LIST.md: every picture the game can use, with ✅/⬜ status.
 */
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import { spawnSync } from 'node:child_process';
import sharp from 'sharp';
import { MODEL_LIST, MODELS } from '../src/data/models';
import { ZONE_LIST } from '../src/data/world';
import { TOURNAMENTS } from '../src/data/tournaments';
import { DESIGN_HOOKS, TYPE_SIG } from '../src/data/artHooks';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');
const SRC = path.join(ROOT, 'art');
const OUT = path.join(ROOT, 'public', 'assets');
const CACHE = path.join(ROOT, '.cache', 'blender');
/** Low-poly triangle budgets per model folder. */
const TRI_BUDGET: Record<string, number> = { mechas: 4000, characters: 4000, props: 1500, buildings: 6000 };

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
interface Need { key: string; prio: 1 | 2 | 3; what: string; ext: 'py' | 'png' }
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
    for (const c of z.collectors) if (!people.some(p => p.id === c.id)) people.push({ id: c.id, what: `${c.name} — rival collector, "${c.title}". Coat ${c.look.coat}, accent ${c.look.accent}${hat(c.look)}.` });
  }
  const seen = new Set<string>(people.map(p => p.id));
  for (const t of Object.values(TOURNAMENTS)) for (const r of t.rounds) {
    if (seen.has(r.id)) continue; seen.add(r.id);
    people.push({ id: r.id, what: `${r.name} — ${r.title} (tournament fighter). Coat ${r.look.coat}, accent ${r.look.accent}${hat(r.look)}.` });
  }
  const props: Record<string, string> = {
    wall: 'Segment of a rough stone town wall (1 m long, 1.4 m high)', tree: 'Gnarled dark tree, sparse leaves', deadtree: 'Dead burnt tree', rock: 'Boulder',
    cliff: 'Dark rock cliff chunk', scrap: 'Pile of rusty scrap metal and gears', crate: 'Wooden supply crate with iron bands',
    barrel: 'Oil barrel with hazard stripe', bush: 'Dry thorny bush', pylon: 'Tall storm pylon, copper coils on top, yellow glowing tip (emissive)',
    lamp: 'Iron street lamp, warm glowing lantern (emissive)', stack: 'Brick factory chimney stack with a glowing band', gear: 'Giant half-buried cog wheel',
    bind_core: 'Bind Core: fist-sized capture sphere, dark iron shell with an amber glowing band and core (emissive). ≤ 600 triangles, about 0.4 m',
    storage_rack: 'Workshop storage rack: iron shelves with 3–4 dormant mecha cores glowing dimly (emissive), 1.2 m wide, 1.8 m high',
    arena: 'Tournament fight ring, about 9 m across: raised iron floor disc with rivets and a glowing amber edge line (emissive), 4 floodlight posts around it. ≤ 6,000 triangles',
    crate_loot: 'Lost cargo crate with a glowing amber seal (searchable)', scrap_loot: 'Scrap pile with something glowing inside (searchable)',
  };
  const zoneWhat: Record<string, string> = {
    cinderpass: 'volcanic pass: black ash, cooled lava crust, glowing cracks, scattered pumice',
    emberbold: 'forge town: soot-black flagstones, ember-orange grout, metal shavings',
    magmaworks: 'deep forge cavern floor: iron grates over dark rock, slag drips, faint red glow',
    workshop: 'workshop floor: worn wooden planks with oil stains and sawdust',
    ironhaven: 'foundry village: packed dirt, soot, cinders, iron filings', scrapfields: 'scrap wasteland: rusty dirt, bolts, oil stains, dry weeds',
    stormroad: 'storm plateau: dark wet stone, scorched grass, puddles', voltspire: 'storm town: dark stone plaza slabs with copper inlays',
  };

  // PRIORITY 1 — 3D models for Chapter 1 + the 2D bits the 3D world still uses
  for (const p of people) needs.push({ key: `models/characters/${p.id}`, prio: 1, ext: 'py', what: p.what });
  for (const id of ch1) needs.push({ key: `models/mechas/${id}`, prio: 1, ext: 'py', what: mech(id) });
  for (const [k, v] of Object.entries(props)) needs.push({ key: `models/props/${k}`, prio: 1, ext: 'py', what: v + '.' });
  for (const z of ZONE_LIST) for (const b of z.buildings) needs.push({ key: `models/buildings/${b.id}`, prio: 1, ext: 'py', what: `${b.label} in ${z.name}. Footprint ${b.w}×${b.h} m. Roof ${b.roof}, walls ${b.wall}. Door at front center. No sign text (the game adds it).` });
  for (const id of ch1) needs.push({ key: `cards/${id}`, prio: 1, ext: 'png', what: `${MODELS[id].surname} card art — same design as its 3D model.` });
  for (const z of ZONE_LIST) {
    needs.push({ key: `tiles/${z.id}_ground`, prio: 1, ext: 'png', what: `Seamless ground texture, straight top-down, ${zoneWhat[z.id]}.` });
    needs.push({ key: `tiles/${z.id}_road`, prio: 1, ext: 'png', what: `Seamless road texture, straight top-down, for ${z.name}: worn cobbles / packed gravel.` });
  }
  // PRIORITY 2 — 2D pictures for menus
  // (dialog portraits and fight scenes are rendered from the 3D models now: no 2D portraits or backdrops needed)
  for (const z of ZONE_LIST) if (z.kind !== 'interior') needs.push({ key: `zones/${z.id}`, prio: 2, ext: 'png', what: `Wide establishing shot of ${z.name} — ${z.subtitle}.` });
  // PRIORITY 3 — the rest of the dex
  for (const m of MODEL_LIST) if (!ch1.has(m.id)) {
    needs.push({ key: `models/mechas/${m.id}`, prio: 3, ext: 'py', what: mech(m.id) });
    needs.push({ key: `cards/${m.id}`, prio: 3, ext: 'png', what: `${m.surname} card art — same design as its 3D model.` });
  }
  return needs;
}

const FORMAT: Record<string, string> = {
  'models/characters': 'Blender script · ≈1.7 m tall · ≤ 4,000 triangles · joints legL/legR/armL/armR/head/body',
  'models/mechas': 'Blender script · ≤ 4,000 triangles · glowing eyes/core · joints leg*/arm*/head/body',
  'models/props': 'Blender script · ≤ 1,500 triangles · base on the ground',
  'models/buildings': 'Blender script · ≤ 6,000 triangles · footprint in metres, door side faces front (−Y)',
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
  // 3D models: Blender scripts -> .glb (+ preview), then hand-made .glb files override
  const status: Record<string, string> = {};   // key -> short note for ASSET_LIST
  const sources = new Map<string, string>();   // key -> .glb to optimize
  const scripts: { key: string; file: string; sub: string; name: string }[] = [];
  for (const sub of MODEL_DIRS) {
    const dir = path.join(SRC, 'blender', sub);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) if (/\.py$/i.test(file)) {
      const name = path.parse(file).name.toLowerCase();
      scripts.push({ key: `models/${sub}/${name}`, file: path.join(dir, file), sub, name });
    }
  }
  if (scripts.length) {
    const kitHash = hashOf(path.join(SRC, 'blender', 'ironkit.py')) + hashOf(path.join(ROOT, 'scripts', 'blender_build.py'));
    const hashFile = path.join(CACHE, 'hashes.json');
    const hashes: Record<string, string> = fs.existsSync(hashFile) ? JSON.parse(fs.readFileSync(hashFile, 'utf8')) : {};
    const reportFile = path.join(CACHE, 'report.json');
    const oldReport: Record<string, { ok: boolean; error?: string; tris?: number }> = fs.existsSync(reportFile) ? JSON.parse(fs.readFileSync(reportFile, 'utf8')) : {};
    const want = (s: typeof scripts[0]) => hashOf(s.file) + kitHash;
    const stale = scripts.filter(s => hashes[s.key] !== want(s) || !fs.existsSync(path.join(CACHE, s.sub, s.name + '.glb')) && oldReport[s.key]?.ok !== false);
    const hasBlender = spawnSync('blender', ['--version'], { stdio: 'ignore' }).status === 0;
    let report = oldReport;
    if (stale.length && !hasBlender) {
      warnings.push(`Blender is not installed on this machine, so ${stale.length} model script(s) were not built here. The online build (GitHub) builds them.`);
    } else if (stale.length) {
      console.log(`art: building ${stale.length} Blender model(s)…`);
      const tmp = path.join(CACHE, 'run');
      fs.rmSync(tmp, { recursive: true, force: true });
      const r = spawnSync('blender', ['-b', '--factory-startup', '-P', path.join(ROOT, 'scripts', 'blender_build.py'), '--',
        path.join(SRC, 'blender'), tmp, path.join(tmp, 'prev'), ...stale.map(s => s.key)], { encoding: 'utf8', maxBuffer: 64 << 20 });
      const runReport = fs.existsSync(path.join(tmp, 'report.json')) ? JSON.parse(fs.readFileSync(path.join(tmp, 'report.json'), 'utf8')) : {};
      if (r.status !== 0 && !Object.keys(runReport).length) warnings.push(`Blender crashed while building models: ${(r.stderr || r.stdout || '').trim().split('\n').pop()?.slice(0, 160)}`);
      report = { ...oldReport };
      for (const s of stale) {
        const rep = runReport[s.key];
        if (!rep) continue;
        report[s.key] = rep;
        hashes[s.key] = want(s);
        fs.mkdirSync(path.join(CACHE, s.sub), { recursive: true });
        const glb = path.join(tmp, s.sub, s.name + '.glb');
        if (rep.ok && fs.existsSync(glb)) fs.copyFileSync(glb, path.join(CACHE, s.sub, s.name + '.glb'));
        else fs.rmSync(path.join(CACHE, s.sub, s.name + '.glb'), { force: true });
        const png = path.join(tmp, 'prev', s.sub, s.name + '.png');
        if (fs.existsSync(png)) {
          fs.mkdirSync(path.join(SRC, 'previews', s.sub), { recursive: true });
          await sharp(png).resize(384).jpeg({ quality: 82 }).toFile(path.join(SRC, 'previews', s.sub, s.name + '.jpg'));
        }
      }
      fs.writeFileSync(hashFile, JSON.stringify(hashes));
      fs.writeFileSync(reportFile, JSON.stringify(report));
    }
    for (const s of scripts) {
      const rep = report[s.key];
      const glb = path.join(CACHE, s.sub, s.name + '.glb');
      if (rep && !rep.ok) {
        status[s.key] = `❌ ${rep.error}`;
        warnings.push(`\`art/blender/${s.sub}/${s.name}.py\` failed: ${rep.error}`);
      } else if (rep?.ok && fs.existsSync(glb)) {
        sources.set(s.key, glb);
        const budget = s.name === 'arena' ? 6000 : TRI_BUDGET[s.sub];
        const over = rep.tris! > budget;
        status[s.key] = `${rep.tris} tris${over ? ' ⚠️ over budget' : ''} · [preview](previews/${s.sub}/${s.name}.jpg)`;
        if (over) warnings.push(`\`art/blender/${s.sub}/${s.name}.py\` has ${rep.tris} triangles (budget ${budget}) — use fewer sides/details`);
      } else status[s.key] = '📝 script saved, not built yet';
    }
  }
  // previews of scripts that were deleted
  const live = new Set(scripts.map(s => `${s.sub}/${s.name}.jpg`));
  for (const sub of MODEL_DIRS) {
    const pd = path.join(SRC, 'previews', sub);
    if (fs.existsSync(pd)) for (const f of fs.readdirSync(pd)) if (f.endsWith('.jpg') && !live.has(`${sub}/${f}`)) fs.rmSync(path.join(pd, f));
  }
  for (const sub of MODEL_DIRS) {
    const dir = path.join(SRC, 'models', sub);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!/\.glb$/i.test(file)) { if (/\.(gltf|fbx|obj|blend)$/i.test(file)) warnings.push(`\`art/models/${sub}/${file}\` must be exported as .glb`); continue; }
      const key = `models/${sub}/${path.parse(file).name.toLowerCase()}`;
      sources.set(key, path.join(dir, file));
      status[key] = 'hand-made .glb';
    }
  }
  for (const [key, src] of sources) {
    const mb = fs.statSync(src).size / 1e6;
    if (mb > 20) warnings.push(`\`${path.relative(ROOT, src)}\` is ${mb.toFixed(1)} MB — far too heavy for a low-poly model`);
    const outRel = `${key}.glb?v=${hashOf(src)}`;
    fs.mkdirSync(path.dirname(path.join(OUT, key)), { recursive: true });
    if (!(prev[key] === outRel && fs.existsSync(path.join(OUT, `${key}.glb`)))) {
      try { await optimizeGlb(src, path.join(OUT, `${key}.glb`)); }
      catch (e) { warnings.push(`\`${key}\` could not be optimized (${(e as Error).message.slice(0, 80)}) — copied as-is`); fs.copyFileSync(src, path.join(OUT, `${key}.glb`)); }
      made++;
    } else kept++;
    manifest[key] = outRel;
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
  L.push(`Generated by \`npm run art\`. **${done} / ${needs.length} done.** ✅ = in the game, ⬜ = still needed, ❌ = script error (see Build column). Read \`art/ART_GUIDE.md\` first.`, '');
  for (const u of unknown) warnings.push(`\`${u}\` is not used by the game — check the spelling`);
  if (warnings.length) L.push('> ⚠️ ' + warnings.join('  \n> ⚠️ '), '');
  const titles = { 1: '## PRIORITY 1 — Chapters 1–2 in 3D (do these first)', 2: '## PRIORITY 2 — 2D pictures for menus', 3: '## PRIORITY 3 — the rest of the dex (later chapters)' };
  const groupOf = (k: string) => k.startsWith('models/') ? k.split('/').slice(0, 2).join('/') : k.split('/')[0];
  for (const prio of [1, 2, 3] as const) {
    L.push(titles[prio], '');
    const groups = [...new Set(needs.filter(n => n.prio === prio).map(n => groupOf(n.key)))];
    for (const gname of groups) {
      const list = needs.filter(n => n.prio === prio && groupOf(n.key) === gname);
      const d = list.filter(n => manifest[n.key]).length;
      const isModel = gname.startsWith('models/');
      L.push(`### ${gname} (${d}/${list.length}) — ${FORMAT[gname] ?? ''}`, '', isModel ? '| | File | Subject | Build |' : '| | File | Subject |', isModel ? '|---|---|---|---|' : '|---|---|---|');
      for (const n of list) {
        const file = isModel ? `art/blender/${n.key.slice(7)}.py` : `art/${n.key}.${n.ext}`;
        const mark = manifest[n.key] ? '✅' : status[n.key]?.startsWith('❌') ? '❌' : '⬜';
        L.push(`| ${mark} | \`${file}\` | ${n.what.replace(/\|/g, '/').replace(/\s+/g, ' ').trim()} |${isModel ? ` ${(status[n.key] ?? '').replace(/\|/g, '/')} |` : ''}`);
      }
      L.push('');
    }
  }
  fs.writeFileSync(path.join(SRC, 'ASSET_LIST.md'), L.join('\n'));
  console.log(`art: ${made} converted, ${kept} unchanged, ${done}/${needs.length} planned assets present${warnings.length ? `, ${warnings.length} warnings` : ''}`);
}

main().catch(e => { console.error(e); process.exit(1); });
