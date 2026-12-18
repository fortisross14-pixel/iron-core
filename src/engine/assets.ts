/**
 * ART LOADER
 *
 * Every picture in the game has a key like "mechas/hearthling" or "characters/player".
 * `npm run art` turns the files in /art into public/assets/<key>.webp and writes
 * public/assets/manifest.json listing which keys exist. If a key has no art yet,
 * the game draws a procedural placeholder (SVG) instead, so nothing ever breaks.
 */
import { MODELS } from '../data/models';
import type { MechaType } from '../data/types';
import type { Look } from '../data/world';

const BASE = import.meta.env.BASE_URL;
let manifest: Record<string, string> = {};

export async function loadManifest() {
  try {
    const r = await fetch(`${BASE}assets/manifest.json`, { cache: 'no-cache' });
    if (r.ok) manifest = (await r.json()).files ?? {};
  } catch { /* no art yet */ }
}

export function artUrl(key: string): string | null {
  const f = manifest[key];
  return f ? `${BASE}assets/${f}` : null;
}
export const hasArt = (key: string) => !!manifest[key];

const imgCache = new Map<string, HTMLImageElement>();
/** Image for canvas drawing; uses art when present, otherwise the fallback SVG. */
export function img(key: string, fallback?: () => string): HTMLImageElement | null {
  let im = imgCache.get(key);
  if (im) return im;
  const url = artUrl(key) ?? (fallback ? svgUrl(fallback()) : null);
  if (!url) return null;
  im = new Image();
  im.decoding = 'async';
  im.src = url;
  imgCache.set(key, im);
  return im;
}
export const ready = (im: HTMLImageElement | null): im is HTMLImageElement => !!im && im.complete && im.naturalWidth > 0;

export const svgUrl = (svg: string) => `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;

// ------------------------------------------------------------------ colors
export const TYPE_COLOR: Record<MechaType, string> = {
  fire: '#ff6a2a', water: '#3aa0ff', lightning: '#ffd23a', ice: '#9fe8ff',
  earth: '#c08a4a', bio: '#6fd04b', steel: '#b8c0c8', mental: '#c27bff',
};
const TYPE_BODY: Record<MechaType, [string, string]> = {
  fire: ['#8a3a1e', '#4a1f12'], water: ['#28507a', '#142a44'], lightning: ['#6b5a1c', '#2c2a1a'],
  ice: ['#5f7f94', '#2e4352'], earth: ['#6b5236', '#3a2c1e'], bio: ['#3f6b2e', '#1f3a18'],
  steel: ['#5f6670', '#2f343a'], mental: ['#4f3a6e', '#261c38'],
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

// ------------------------------------------------------------------ mecha placeholder
export function mechaSvg(speciesId: string): string {
  const sp = MODELS[speciesId];
  const type: MechaType = sp?.type ?? 'steel';
  const h = hash(speciesId);
  const [c1, c2] = TYPE_BODY[type];
  const glow = TYPE_COLOR[type];
  const body = h % 3;            // 0 round, 1 boxy, 2 tall
  const legs = (h >> 3) % 3;     // 0 biped, 1 quad, 2 treads
  const eyes = (h >> 5) % 2 ? 2 : 1;
  const horns = (h >> 7) % 3;
  const big = sp && ['epic', 'legendary', 'god'].includes(sp.rarity);
  const ol = '#0b0a0a';
  const parts: string[] = [];
  parts.push(`<defs><radialGradient id="g" cx="40%" cy="35%" r="70%"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></radialGradient>
  <radialGradient id="e"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${glow}"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/></radialGradient></defs>`);
  // legs
  if (legs === 0) parts.push(`<rect x="70" y="160" width="22" height="58" rx="6" fill="${c2}" stroke="${ol}" stroke-width="4"/><rect x="108" y="160" width="22" height="58" rx="6" fill="${c2}" stroke="${ol}" stroke-width="4"/><rect x="62" y="210" width="36" height="14" rx="4" fill="${c1}" stroke="${ol}" stroke-width="4"/><rect x="102" y="210" width="36" height="14" rx="4" fill="${c1}" stroke="${ol}" stroke-width="4"/>`);
  if (legs === 1) parts.push([48, 78, 112, 142].map(x => `<rect x="${x}" y="165" width="16" height="52" rx="5" fill="${c2}" stroke="${ol}" stroke-width="4"/>`).join(''));
  if (legs === 2) parts.push(`<rect x="44" y="180" width="112" height="40" rx="18" fill="#2a2522" stroke="${ol}" stroke-width="4"/>${[62, 86, 110, 134].map(x => `<circle cx="${x}" cy="200" r="9" fill="${c2}" stroke="${ol}" stroke-width="3"/>`).join('')}`);
  // arms
  parts.push(`<rect x="22" y="100" width="26" height="62" rx="10" fill="${c2}" stroke="${ol}" stroke-width="4" transform="rotate(10 35 100)"/><rect x="152" y="100" width="26" height="62" rx="10" fill="${c2}" stroke="${ol}" stroke-width="4" transform="rotate(-10 165 100)"/>`);
  // torso
  if (body === 0) parts.push(`<ellipse cx="100" cy="130" rx="62" ry="54" fill="url(#g)" stroke="${ol}" stroke-width="5"/>`);
  if (body === 1) parts.push(`<rect x="42" y="82" width="116" height="96" rx="14" fill="url(#g)" stroke="${ol}" stroke-width="5"/>`);
  if (body === 2) parts.push(`<path d="M60 80 L140 80 L152 178 L48 178 Z" fill="url(#g)" stroke="${ol}" stroke-width="5" stroke-linejoin="round"/>`);
  // core
  parts.push(`<circle cx="100" cy="138" r="16" fill="url(#e)"/><circle cx="100" cy="138" r="9" fill="${glow}" stroke="${ol}" stroke-width="3"/>`);
  // rivets / rust
  parts.push(`<circle cx="66" cy="104" r="3" fill="${ol}"/><circle cx="134" cy="104" r="3" fill="${ol}"/><path d="M70 160 q10 -6 20 0" stroke="#7a3d1a" stroke-width="3" fill="none" opacity=".7"/>`);
  // head
  parts.push(`<rect x="68" y="34" width="64" height="52" rx="${body === 0 ? 24 : 10}" fill="url(#g)" stroke="${ol}" stroke-width="5"/>`);
  if (horns === 1) parts.push(`<path d="M72 40 L58 12 L84 34 Z M128 40 L142 12 L116 34 Z" fill="${c2}" stroke="${ol}" stroke-width="4" stroke-linejoin="round"/>`);
  if (horns === 2) parts.push(`<line x1="100" y1="34" x2="100" y2="10" stroke="${ol}" stroke-width="5"/><circle cx="100" cy="9" r="7" fill="${glow}" stroke="${ol}" stroke-width="3"/>`);
  // eyes
  if (eyes === 2) parts.push(`<circle cx="86" cy="60" r="14" fill="url(#e)"/><circle cx="114" cy="60" r="14" fill="url(#e)"/><circle cx="86" cy="60" r="6" fill="#fff"/><circle cx="114" cy="60" r="6" fill="#fff"/>`);
  else parts.push(`<rect x="78" y="52" width="44" height="14" rx="7" fill="${glow}" stroke="${ol}" stroke-width="3"/><ellipse cx="100" cy="59" rx="30" ry="14" fill="url(#e)" opacity=".8"/>`);
  const scale = big ? 1 : 0.92;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 240" width="400" height="480"><g transform="translate(${100 - 100 * scale} ${240 - 240 * scale}) scale(${scale})">${parts.join('')}</g></svg>`;
}

/** Card placeholder: sprite on a moody type-colored backdrop. */
export function cardSvg(speciesId: string): string {
  const sp = MODELS[speciesId];
  const type: MechaType = sp?.type ?? 'steel';
  const glow = TYPE_COLOR[type];
  const inner = mechaSvg(speciesId).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 400" width="600" height="800">
  <defs><radialGradient id="bg" cx="50%" cy="45%" r="70%"><stop offset="0" stop-color="${glow}" stop-opacity=".35"/><stop offset=".6" stop-color="#15110e"/><stop offset="1" stop-color="#060505"/></radialGradient></defs>
  <rect width="300" height="400" fill="url(#bg)"/>
  <ellipse cx="150" cy="350" rx="100" ry="16" fill="#000" opacity=".5"/>
  <svg x="40" y="80" width="220" height="280" viewBox="0 0 200 240">${inner}</svg></svg>`;
}

// ------------------------------------------------------------------ people placeholder
export function personSvg(look: Look): string {
  const { coat, accent, hat = 'none', big } = look;
  const ol = '#0b0a0a';
  const skin = '#c9a184';
  const w = big ? 1.12 : 1;
  const hatSvg = {
    none: `<path d="M36 30 q14 -14 28 0 v-4 q-14 -12 -28 0z" fill="#2a2018"/>`,
    cap: `<path d="M34 30 q16 -16 32 0 z" fill="${accent}" stroke="${ol}" stroke-width="3"/><rect x="56" y="27" width="16" height="5" rx="2" fill="${accent}" stroke="${ol}" stroke-width="2"/>`,
    hood: `<path d="M30 46 q0 -34 20 -34 q20 0 20 34 l-6 -4 q0 -22 -14 -22 q-14 0 -14 22z" fill="${coat}" stroke="${ol}" stroke-width="3"/>`,
    goggles: `<path d="M36 30 q14 -14 28 0 v-4 q-14 -12 -28 0z" fill="#3a2a1e"/><rect x="36" y="27" width="28" height="9" rx="4" fill="${accent}" stroke="${ol}" stroke-width="3"/>`,
    helmet: `<path d="M33 38 q0 -26 17 -26 q17 0 17 26 z" fill="#4a4f58" stroke="${ol}" stroke-width="3"/><rect x="38" y="31" width="24" height="5" fill="${accent}"/>`,
  }[hat];
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 160" width="200" height="320"><g transform="translate(${50 - 50 * w} ${160 - 160 * w}) scale(${w})">
  <rect x="36" y="112" width="11" height="40" rx="4" fill="#1f1a16" stroke="${ol}" stroke-width="3"/><rect x="53" y="112" width="11" height="40" rx="4" fill="#1f1a16" stroke="${ol}" stroke-width="3"/>
  <path d="M28 64 q22 -14 44 0 l6 70 q-28 10 -56 0 z" fill="${coat}" stroke="${ol}" stroke-width="3.5" stroke-linejoin="round"/>
  <path d="M50 60 v72" stroke="${ol}" stroke-width="2" opacity=".5"/>
  <rect x="20" y="66" width="11" height="44" rx="5" fill="${coat}" stroke="${ol}" stroke-width="3" transform="rotate(8 25 66)"/><rect x="69" y="66" width="11" height="44" rx="5" fill="${coat}" stroke="${ol}" stroke-width="3" transform="rotate(-8 75 66)"/>
  <path d="M34 60 q16 10 32 0 l-2 8 q-14 8 -28 0z" fill="${accent}" stroke="${ol}" stroke-width="2.5"/>
  <rect x="30" y="92" width="40" height="6" fill="#2a1f16" stroke="${ol}" stroke-width="2"/><rect x="46" y="91" width="8" height="8" fill="${accent}"/>
  <circle cx="50" cy="40" r="15" fill="${skin}" stroke="${ol}" stroke-width="3"/>
  <circle cx="45" cy="42" r="2" fill="${ol}"/><circle cx="55" cy="42" r="2" fill="${ol}"/>
  ${hatSvg}
  </g></svg>`;
}
