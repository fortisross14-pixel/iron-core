import { artUrl, mechaSvg, cardSvg, personSvg, svgUrl, TYPE_COLOR } from '../engine/assets';
import { ZONE_LIST, type Look } from '../data/world';
import { TOURNAMENTS } from '../data/tournaments';
import { MODELS } from '../data/models';

export const PLAYER_LOOK: Look = { coat: '#3b2a20', accent: '#ffb000', hat: 'goggles' };

const PEOPLE: Record<string, Look> = { player: PLAYER_LOOK };
for (const z of ZONE_LIST) {
  for (const n of z.npcs) PEOPLE[n.id] = n.look;
  for (const c of z.collectors) PEOPLE[c.id] = c.look;
}
for (const t of Object.values(TOURNAMENTS)) for (const r of t.rounds) PEOPLE[r.id] = r.look;
export const lookOf = (id: string): Look => PEOPLE[id] ?? { coat: '#444', accent: '#999' };

const cache = new Map<string, string>();
function cached(key: string, f: () => string) {
  let u = cache.get(key);
  if (!u) { u = svgUrl(f()); cache.set(key, u); }
  return u;
}

export function mechaSrc(sp: string, kind: 'sprite' | 'card') {
  if (kind === 'card') return artUrl(`cards/${sp}`) ?? cached(`c:${sp}`, () => cardSvg(sp));
  return artUrl(`mechas/${sp}`) ?? cached(`m:${sp}`, () => mechaSvg(sp));
}
export function personSrc(id: string) {
  return artUrl(`characters/${id}`) ?? cached(`p:${id}`, () => personSvg(lookOf(id)));
}

export function MechaArt({ sp, kind = 'sprite', className, style, hidden }: { sp: string; kind?: 'sprite' | 'card'; className?: string; style?: React.CSSProperties; hidden?: boolean }) {
  return <img className={className} style={{ ...style, ...(hidden ? { filter: 'brightness(0)' } : null) }} src={mechaSrc(sp, kind)} alt={MODELS[sp]?.surname ?? sp} draggable={false} />;
}

export function PersonArt({ id, className }: { id: string; className?: string }) {
  return <img className={className} src={personSrc(id)} alt="" draggable={false} />;
}

export function TypeBadge({ type }: { type: keyof typeof TYPE_COLOR }) {
  return <span className="type-badge" style={{ background: TYPE_COLOR[type] }}>{type.toUpperCase()}</span>;
}
