/**
 * Global game state: the save file (serializable) + UI state.
 * React reads it through useGame(); the canvas world reads G directly.
 */
import { useSyncExternalStore } from 'react';
import { type Mecha, makeMecha, healFull, species, fitProblem } from './mecha';
import { ITEM_RENAMES, type ItemId } from '../data/items';
import type { ZoneId } from '../data/world';
import { QUESTS } from '../data/quests';
import type { Battle } from './battle';
import { sfx } from '../engine/audio';

export interface QuestState { s: 'active' | 'ready' | 'done'; n: number }

export interface SaveData {
  v: 2;
  name: string;
  credits: number;
  party: Mecha[];
  storage: Mecha[];
  bag: Partial<Record<ItemId, number>>;
  zone: ZoneId;
  x: number; y: number;
  respawn: { zone: ZoneId; x: number; y: number };
  flags: Record<string, boolean>;
  quests: Record<string, QuestState>;
  dex: Record<string, 'seen' | 'caught'>;
  time: number;
  tracked?: string;   // quest followed in the HUD
}

export interface DialogPage { who: string; text: string; look?: string }
export interface DialogState {
  pages: DialogPage[];
  i: number;
  choices?: { label: string; run: () => void }[];
  onEnd?: () => void;
}

export type Overlay =
  | { kind: 'team' }
  | { kind: 'bag' }
  | { kind: 'dex' }
  | { kind: 'quests' }
  | { kind: 'shop'; premium: boolean }
  | { kind: 'storage' }
  | { kind: 'tournament'; id: string }
  | { kind: 'card'; species: string; mecha?: Mecha; pick?: boolean }
  | { kind: 'core'; uid: string }
  | { kind: 'settings' };

export interface BattleCtx {
  battle: Battle;
  foe?: { name: string; title: string; look?: string; id?: string };
  onEnd: (result: 'win' | 'lose' | 'run' | 'capture') => void;
  wildEntityId?: string;
}

export const G = {
  version: 0,
  screen: 'title' as 'title' | 'intro' | 'starter' | 'world' | 'battle' | 'ending',
  save: null as SaveData | null,
  overlay: null as Overlay | null,
  dialog: null as DialogState | null,
  battle: null as BattleCtx | null,
  toasts: [] as { id: number; text: string; color?: string }[],
  banner: null as null | { title: string; sub: string; t: number },
  tRound: 0,
  muted: localStorage.getItem('ic2.muted') === '1',
  reduceShake: localStorage.getItem('ic2.shake') === '0',
};

const subs = new Set<() => void>();
export function emit() {
  G.version++;
  subs.forEach(f => f());
}
export function useGame() {
  useSyncExternalStore(
    cb => { subs.add(cb); return () => subs.delete(cb); },
    () => G.version,
  );
  return G;
}

export const S = () => G.save!;

let toastId = 1;
export function toast(text: string, color?: string) {
  const id = toastId++;
  G.toasts = [...G.toasts, { id, text, color }].slice(-3);
  emit();
  setTimeout(() => { G.toasts = G.toasts.filter(t => t.id !== id); emit(); }, 2600);
}

// ---------- save / load ----------
const KEY = 'ironcore2.save';
export function hasSave() { return !!localStorage.getItem(KEY); }
export function saveGame() {
  if (!G.save) return;
  try { localStorage.setItem(KEY, JSON.stringify(G.save)); } catch { /* storage full: ignore */ }
}
export function loadGame(): boolean {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return false;
    const s = JSON.parse(raw) as SaveData;
    if (s.v !== 2) return false;
    if (s.party.length) { s.flags.has_starter = true; s.flags.met_bram = true; }   // saves from before the workshop intro
    // old single energy disks → core disks (back to the bag if the mecha can't hold it yet)
    for (const [o, n] of Object.entries(ITEM_RENAMES)) {
      const k = o as ItemId;
      if (s.bag[k]) { s.bag[n] = (s.bag[n] ?? 0) + (s.bag[k] ?? 0); delete s.bag[k]; }
    }
    for (const m of [...s.party, ...s.storage]) {
      if (!m.disk) continue;
      const id = ITEM_RENAMES[m.disk] ?? (m.disk as ItemId);
      delete m.disk;
      if (!fitProblem(m, id)) (m.cores ??= []).push(id); else s.bag[id] = (s.bag[id] ?? 0) + 1;
    }
    G.save = s;
    return true;
  } catch { return false; }
}
export function wipeSave() { localStorage.removeItem(KEY); }

/** A new game starts inside Uncle Bram's workshop with no mecha yet: you pick one there. */
export function newGame(name: string) {
  G.save = {
    v: 2, name: name || 'Operator', credits: 200,
    party: [], storage: [],
    bag: { repair_kit: 3, battery: 1 },
    zone: 'workshop', x: 7, y: 8,
    respawn: { zone: 'ironhaven', x: 13, y: 10 },
    flags: {}, quests: {}, dex: {}, time: 0,
  };
  saveGame();
}

// ---------- inventory / party ----------
export function addItem(id: ItemId, n = 1) {
  const s = S();
  s.bag[id] = (s.bag[id] ?? 0) + n;
}
export function addCredits(n: number) { S().credits += n; }

export function addMecha(m: Mecha) {
  const s = S();
  healFull(m);
  if (s.party.length < 6) s.party.push(m); else s.storage.push(m);
  s.dex[m.species] = 'caught';
  questEvent({ kind: 'capture', species: m.species });
  return s.party.includes(m) ? 'party' : 'storage';
}

export function markSeen(sp: string) {
  const s = S();
  if (!s.dex[sp]) s.dex[sp] = 'seen';
}

export function healParty() {
  S().party.forEach(healFull);
}

export function setFlag(f: string) {
  S().flags[f] = true;
  questEvent({ kind: 'flag', flag: f });
}

// ---------- quests ----------
export function startQuest(id: string, silent = false) {
  const s = S();
  if (s.quests[id]) return;
  s.quests[id] = { s: 'active', n: 0 };
  if (!silent) { toast(`New quest: ${QUESTS[id].title}`, '#ffb000'); sfx('quest'); }
  // goals that may already be met
  questEvent({ kind: 'check' });
}

export type QEvent =
  | { kind: 'wild_win'; species: string; zone: ZoneId }
  | { kind: 'capture'; species: string }
  | { kind: 'flag'; flag: string }
  | { kind: 'check' };

export function questEvent(e: QEvent) {
  const s = S();
  for (const [id, st] of Object.entries(s.quests)) {
    if (st.s !== 'active') continue;
    const q = QUESTS[id];
    const g = q.goal;
    let done = false;
    if (g.type === 'win_wild' && (e.kind === 'wild_win' || e.kind === 'capture')) {
      const zoneOk = !g.zone || (e.kind === 'wild_win' ? e.zone === g.zone : s.zone === g.zone);
      if (zoneOk && (!g.species || g.species === e.species)) { st.n++; toast(`${q.title}: ${Math.min(st.n, g.n)}/${g.n}`); }
      done = st.n >= g.n;
    }
    if (g.type === 'capture' && e.kind === 'capture') {
      if (!g.ptype || species(e.species).type === g.ptype) st.n++;
      done = st.n >= g.n;
    }
    if (g.type === 'flag') done = !!s.flags[g.flag];
    if (g.type === 'dex') {
      st.n = Object.values(s.dex).filter(v => v === 'caught').length;
      done = st.n >= g.n;
    }
    if (done) {
      st.s = 'ready';
      toast(`${q.title}: done! Return to ${npcName(q.giver)}`, '#7fd04b');
      sfx('quest');
    }
  }
  emit();
}

const NPC_NAMES: Record<string, string> = { bram: 'Uncle Bram', ines: 'Ines', holt: 'Warden Holt', oren: 'Oren', odda: 'Odda', pell: 'Pell', vasha: 'Vasha', nim: 'Nim' };
export const npcName = (id: string) => NPC_NAMES[id] ?? id;

export function turnInQuest(id: string) {
  const s = S();
  const q = QUESTS[id];
  const st = s.quests[id];
  if (!st || st.s !== 'ready') return false;
  st.s = 'done';
  const r = q.reward;
  const bits: string[] = [];
  if (r.credits) { addCredits(r.credits); bits.push(`+${r.credits} cr`); }
  for (const [it, n] of Object.entries(r.items ?? {})) { addItem(it as ItemId, n!); bits.push(`${n}× ${it.replace('_', ' ')}`); }
  for (const f of r.flags ?? []) s.flags[f] = true;
  toast(`Quest complete! ${bits.join(' · ')}`, '#ffd24a');
  sfx('levelup');
  if (q.next) startQuest(q.next);
  saveGame();
  return true;
}

/** The quest the HUD follows: the one you picked in the Quests menu, else the main quest. */
export function trackedQuest() {
  const s = G.save;
  if (!s) return null;
  const open = (id?: string) => !!id && !!s.quests[id] && s.quests[id].s !== 'done' && !!QUESTS[id];
  let id = open(s.tracked) ? s.tracked : undefined;
  if (!id) {
    const ids = Object.keys(s.quests).filter(open);
    ids.sort((a, b) => Number(QUESTS[b].main) - Number(QUESTS[a].main));
    id = ids[0];
  }
  return id ? { q: QUESTS[id], st: s.quests[id] } : null;
}
export function trackQuest(id: string) { S().tracked = id; saveGame(); emit(); }

// ---------- dialog helpers ----------
export function say(pages: DialogPage[], opts: Partial<DialogState> = {}) {
  G.dialog = { pages, i: 0, ...opts };
  emit();
}
