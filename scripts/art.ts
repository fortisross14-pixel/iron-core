/**
 * ART PIPELINE  —  `npm run art`  (also runs automatically before dev and build)
 *
 * 1. Reads source pictures from /art/<folder>/<name>.(png|webp|jpg|jpeg)
 * 2. Cleans them: removes flat green/magenta/white backgrounds on cut-out
 *    folders, trims empty borders, resizes, converts to .webp
 * 3. Writes them to public/assets/<folder>/<name>.webp + public/assets/manifest.json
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

// ------------------------------------------------------------------ the plan (what the game can use)
interface Need { key: string; prio: 1 | 2; what: string }
function plan(): Need[] {
  const needs: Need[] = [];
  const ch1Species = new Set<string>(['hearthling', 'tideling', 'sprouting']);
  for (const z of ZONE_LIST) {
    for (const s of z.spawns) for (const p of s.pool) ch1Species.add(p.sp);
    for (const c of z.collectors) for (const t of c.team) ch1Species.add(t.sp);
    for (const t of z.boss?.team ?? []) ch1Species.add(t.sp);
  }
  for (const t of Object.values(TOURNAMENTS)) for (const r of t.rounds) for (const m of r.team) ch1Species.add(m.sp);

  const mech = (id: string) => {
    const m = MODELS[id];
    return `${m.surname} — ${m.type} ${m.role}, ${m.rarity}. ${DESIGN_HOOKS[id] ?? ''} Palette: ${TYPE_SIG[m.type]?.palette ?? ''}`;
  };
  needs.push({ key: 'characters/player', prio: 1, what: 'The player: young Operator (gender-ambiguous), long patched work coat, amber goggles on forehead, tool belt, determined.' });
  for (const z of ZONE_LIST) {
    for (const n of z.npcs) needs.push({ key: `characters/${n.id}`, prio: 1, what: `${n.name} — ${n.role} in ${z.name}. Coat ${n.look.coat}, accent ${n.look.accent}${n.look.hat && n.look.hat !== 'none' ? `, ${n.look.hat}` : ''}${n.look.big ? ', big build' : ''}.` });
    for (const c of z.collectors) needs.push({ key: `characters/${c.id}`, prio: 1, what: `${c.name} — rival collector, "${c.title}". Coat ${c.look.coat}, accent ${c.look.accent}${c.look.hat && c.look.hat !== 'none' ? `, ${c.look.hat}` : ''}.` });
  }
  const seenT = new Set<string>();
  for (const t of Object.values(TOURNAMENTS)) for (const r of t.rounds) {
    if (seenT.has(r.id)) continue; seenT.add(r.id);
    needs.push({ key: `characters/${r.id}`, prio: 1, what: `${r.name} — ${r.title} (tournament fighter). Coat ${r.look.coat}, accent ${r.look.accent}${r.look.hat && r.look.hat !== 'none' ? `, ${r.look.hat}` : ''}.` });
  }
  for (const id of ch1Species) { needs.push({ key: `mechas/${id}`, prio: 1, what: mech(id) }); }
  for (const id of ch1Species) { needs.push({ key: `cards/${id}`, prio: 1, what: `${MODELS[id].surname} card art (same design as mechas/${id}).` }); }
  const zoneWhat: Record<string, string> = {
    ironhaven: 'foundry village: packed dirt, soot, cinders, iron filings',
    scrapfields: 'scrap wasteland: rusty dirt, bolts, oil stains, dry weeds',
    stormroad: 'storm plateau: dark wet stone, scorched grass, puddles',
    voltspire: 'storm town: dark stone plaza slabs with copper inlays',
  };
  for (const z of ZONE_LIST) {
    needs.push({ key: `tiles/${z.id}_ground`, prio: 1, what: `Seamless ground texture, top-down, ${zoneWhat[z.id]}.` });
    needs.push({ key: `tiles/${z.id}_road`, prio: 1, what: `Seamless road texture, top-down, for ${z.name}: worn cobbles / packed gravel path.` });
    needs.push({ key: `backgrounds/${z.id}`, prio: 1, what: `Battle backdrop in ${z.name} (${zoneWhat[z.id]}). Empty ground in the lower half for two mechas to stand on.` });
    needs.push({ key: `zones/${z.id}`, prio: 1, what: `Wide establishing shot of ${z.name} — ${z.subtitle}.` });
  }
  needs.push({ key: 'backgrounds/arena', prio: 1, what: 'Tournament arena: iron ring floor, floodlights, crowd silhouettes behind railings, banners.' });
  const props: Record<string, string> = {
    tree: 'Gnarled dark tree with sparse leaves', deadtree: 'Dead burnt tree', rock: 'Boulder', scrap: 'Pile of rusty scrap metal and gears',
    crate: 'Wooden supply crate with iron bands', pylon: 'Tall storm pylon, copper coil top, yellow glow', lamp: 'Iron street lamp with warm light',
    barrel: 'Oil barrel with hazard stripe', bush: 'Dry thorny bush', stack: 'Brick factory chimney stack', gear: 'Giant half-buried cog wheel', cliff: 'Dark rock cliff chunk',
    crate_loot: 'Lost cargo crate, glowing seal (searchable)', scrap_loot: 'Scrap pile with something glinting inside (searchable)',
  };
  for (const [k, v] of Object.entries(props)) needs.push({ key: `props/${k}`, prio: 1, what: v + '.' });
  for (const z of ZONE_LIST) for (const b of z.buildings) needs.push({ key: `buildings/${b.id}`, prio: 1, what: `${b.label} in ${z.name}. Roof ${b.roof}, walls ${b.wall}. Door at bottom center.` });
  for (const m of MODEL_LIST) if (!ch1Species.has(m.id)) {
    needs.push({ key: `mechas/${m.id}`, prio: 2, what: mech(m.id) });
    needs.push({ key: `cards/${m.id}`, prio: 2, what: `${m.surname} card art (same design as mechas/${m.id}).` });
  }
  return needs;
}

const FORMAT: Record<string, string> = {
  characters: 'portrait 1024×1536 · full body, 3/4 front view turned slightly left, feet visible · transparent bg (or flat #00FF00)',
  mechas: 'portrait 1024×1536 (or square) · full body, 3/4 front view facing left, feet visible · transparent bg (or flat #00FF00)',
  cards: 'portrait 1024×1536 · full illustration with scene background · no text/frame',
  props: 'square 1024×1024 · one object, 3/4 top-down view, base at bottom · transparent bg (or flat #00FF00)',
  buildings: 'landscape 1536×1024 · building front in 3/4 top-down view · transparent bg (or flat #00FF00)',
  tiles: 'square 1024×1024 · straight top-down, flat even light, seamless, no objects/shadows',
  backgrounds: 'landscape 1536×1024 · scene, no characters, no text',
  zones: 'landscape 1536×1024 · scene, no text',
};

async function main() {
  const manifest: Record<string, string> = {};
  const prevPath = path.join(OUT, 'manifest.json');
  const prev: Record<string, string> = fs.existsSync(prevPath) ? JSON.parse(fs.readFileSync(prevPath, 'utf8')).files ?? {} : {};
  let made = 0, kept = 0;
  const unknown: string[] = [];
  for (const folder of Object.keys(FOLDERS)) {
    const dir = path.join(SRC, folder);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir)) {
      if (!/\.(png|webp|jpe?g)$/i.test(file)) continue;
      const name = path.parse(file).name.toLowerCase();
      const key = `${folder}/${name}`;
      const hash = crypto.createHash('md5').update(fs.readFileSync(path.join(dir, file))).digest('hex').slice(0, 8);
      const outRel = `${folder}/${name}.webp?v=${hash}`;
      if (prev[key] === outRel && fs.existsSync(path.join(OUT, folder, `${name}.webp`))) { manifest[key] = outRel; kept++; continue; }
      try {
        await processOne(folder, file, FOLDERS[folder]);
        manifest[key] = outRel; made++;
      } catch (e) { console.warn(`  ! could not process ${key}: ${(e as Error).message}`); }
    }
  }
  fs.mkdirSync(OUT, { recursive: true });
  fs.writeFileSync(prevPath, JSON.stringify({ files: manifest }, null, 0));

  // ---- ASSET_LIST.md
  const needs = plan();
  const known = new Set(needs.map(n => n.key));
  for (const k of Object.keys(manifest)) if (!known.has(k)) unknown.push(k);
  const done = needs.filter(n => manifest[n.key]).length;
  const lines: string[] = [];
  lines.push('# Asset list (auto-generated — do not edit)', '');
  lines.push(`Generated by \`npm run art\`. **${done} / ${needs.length} done.** ✅ = file found, ⬜ = still needed.`, '');
  lines.push('Save each picture as `art/<folder>/<name>.png` exactly as written in the File column. Read `art/ART_GUIDE.md` first.', '');
  if (unknown.length) lines.push(`> ⚠️ These files are not used by the game (check the spelling): ${unknown.map(u => '`' + u + '`').join(', ')}`, '');
  for (const prio of [1, 2] as const) {
    lines.push(prio === 1 ? '## PRIORITY 1 — needed for Chapter 1 (do these first)' : '## PRIORITY 2 — the rest of the dex (later chapters)', '');
    const folders = [...new Set(needs.filter(n => n.prio === prio).map(n => n.key.split('/')[0]))];
    const order = ['characters', 'mechas', 'cards', 'props', 'buildings', 'tiles', 'backgrounds', 'zones'];
    folders.sort((a, b) => order.indexOf(a) - order.indexOf(b));
    for (const f of folders) {
      const list = needs.filter(n => n.prio === prio && n.key.startsWith(f + '/'));
      const d = list.filter(n => manifest[n.key]).length;
      lines.push(`### ${f} (${d}/${list.length}) — ${FORMAT[f]}`, '', '| | File | Subject |', '|---|---|---|');
      for (const n of list) lines.push(`| ${manifest[n.key] ? '✅' : '⬜'} | \`art/${n.key}.png\` | ${n.what.replace(/\|/g, '/').replace(/\s+/g, ' ').trim()} |`);
      lines.push('');
    }
  }
  fs.writeFileSync(path.join(SRC, 'ASSET_LIST.md'), lines.join('\n'));
  console.log(`art: ${made} converted, ${kept} unchanged, ${done}/${needs.length} planned assets present${unknown.length ? `, ${unknown.length} unused` : ''}`);
}

main().catch(e => { console.error(e); process.exit(1); });
