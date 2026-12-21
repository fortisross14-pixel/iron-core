import { W } from '../world/runtime';
import { useState } from 'react';
import { G, S, emit, useGame, saveGame, wipeSave, toast, trackedQuest, trackQuest } from '../game/store';
import { maxHp, mechaName, species, stats, xpToNext, maxEnergy, alive, coreSlots, fitProblem, type Mecha } from '../game/mecha';
import { MODEL_LIST, MODELS, RARITY_INFO } from '../data/models';
import { MOVES } from '../data/moves';
import { ITEMS, ITEM_LIST, TIER_LEVEL, type ItemId, type DiskId } from '../data/items';
import { QUEST_LIST } from '../data/quests';
import { TOURNAMENTS } from '../data/tournaments';
import { MechaArt, PersonArt, TypeBadge } from './Art';
import { TYPE_COLOR } from '../engine/assets';
import { sfx, setAmbient } from '../engine/audio';
import { runTournament, pickStarter } from '../game/story';
import { TYPE_INFO } from '../data/types';
import { defaultQuality } from '../world/WorldView';

const close = () => { sfx('click'); G.overlay = null; emit(); };

function Sheet({ title, children, wide }: { title: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className="sheet-wrap" onClick={close}>
      <div className={`sheet ${wide ? 'wide' : ''}`} onClick={e => e.stopPropagation()}>
        <div className="sheet-head"><span>{title}</span><button className="icon-btn" onClick={close} aria-label="Close">✕</button></div>
        <div className="sheet-body">{children}</div>
      </div>
    </div>
  );
}

export function Overlay() {
  const g = useGame();
  const o = g.overlay;
  if (!o) return null;
  switch (o.kind) {
    case 'team': return <TeamSheet />;
    case 'bag': return <BagSheet />;
    case 'dex': return <DexSheet />;
    case 'quests': return <QuestSheet />;
    case 'shop': return <ShopSheet premium={o.premium} />;
    case 'storage': return <StorageSheet />;
    case 'tournament': return <TournamentSheet id={o.id} />;
    case 'card': return <CardSheet sp={o.species} m={o.mecha} pick={o.pick} />;
    case 'core': return <CoreSheet uid={o.uid} />;
    case 'settings': return <SettingsSheet />;
  }
}

function MechaRow({ m, onClick, right }: { m: Mecha; onClick?: () => void; right?: React.ReactNode }) {
  const sp = species(m);
  const f = m.hp / maxHp(m);
  return (
    <div className="mrow" onClick={onClick} role={onClick ? 'button' : undefined}>
      <MechaArt sp={m.species} className="mrow-img" />
      <div className="mrow-main">
        <div className="mrow-top"><b>{mechaName(m)}</b><span className="muted">LV {m.level}</span><TypeBadge type={sp.type} /></div>
        <div className="bar"><div className="bar-fill" style={{ width: `${f * 100}%`, background: f > 0.5 ? '#7fd04b' : f > 0.2 ? '#ffd24a' : '#ff4a3a' }} /></div>
        <div className="muted small">{m.hp}/{maxHp(m)} HP · ϟ {Math.round(m.energy)}/{maxEnergy(m)} · XP {m.xp}/{xpToNext(m.level)}</div>
        {!!m.cores?.length && <div className="core-chips">{m.cores.map(c => <span key={c} className="core-chip" style={{ color: ITEMS[c as ItemId]?.color, borderColor: ITEMS[c as ItemId]?.color }}>◈ {ITEMS[c as ItemId]?.name}</span>)}</div>}
      </div>
      {right}
    </div>
  );
}

function TeamSheet() {
  const s = S();
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= s.party.length) return;
    [s.party[i], s.party[j]] = [s.party[j], s.party[i]];
    sfx('click'); saveGame(); emit();
  };
  return (
    <Sheet title={`Team · ${s.party.length}/6`}>
      <div className="muted small pad">The first mecha leads in battle and follows you. ▲▼ to reorder · Core to fit disks.</div>
      {s.party.map((m, i) => (
        <MechaRow key={m.uid} m={m} onClick={() => { G.overlay = { kind: 'card', species: m.species, mecha: m }; emit(); }}
          right={<div className="team-ctrl" onClick={e => e.stopPropagation()}>
            {i === 0 ? <span className="lead-tag">LEAD</span> : null}
            <div className="team-arrows">
              <button className="btn small" disabled={i === 0} onClick={() => move(i, -1)} aria-label="Move up">▲</button>
              <button className="btn small" disabled={i === s.party.length - 1} onClick={() => move(i, 1)} aria-label="Move down">▼</button>
            </div>
            <button className="btn small btn-primary" onClick={() => { sfx('open'); G.overlay = { kind: 'core', uid: m.uid }; emit(); }}>Core</button>
          </div>} />
      ))}
      {s.storage.length > 0 && <div className="muted small pad">+{s.storage.length} in storage (Uncle’s Workshop / Industrial hall).</div>}
    </Sheet>
  );
}

/** Put a disk from the bag into a mecha's core (same family = upgrade/swap). Returns a problem or null. */
function fitDisk(m: Mecha, id: ItemId): string | null {
  const s = S();
  const fam = ITEMS[id].disk!.family;
  const same = (m.cores ?? []).find(c => ITEMS[c as ItemId]?.disk?.family === fam);
  const why = fitProblem(m, id, same);
  if (why) return why;
  if (same) { m.cores = m.cores!.filter(c => c !== same); s.bag[same as ItemId] = (s.bag[same as ItemId] ?? 0) + 1; }
  (m.cores ??= []).push(id);
  s.bag[id] = (s.bag[id] ?? 0) - 1;
  m.hp = Math.min(m.hp, maxHp(m)); m.energy = Math.min(m.energy, maxEnergy(m));
  sfx('heal'); saveGame(); emit();
  return null;
}
function removeDisk(m: Mecha, id: string) {
  const s = S();
  m.cores = (m.cores ?? []).filter(c => c !== id);
  s.bag[id as ItemId] = (s.bag[id as ItemId] ?? 0) + 1;
  m.hp = Math.min(m.hp, maxHp(m)); m.energy = Math.min(m.energy, maxEnergy(m));
  sfx('click'); saveGame(); emit();
}

function CoreSheet({ uid }: { uid: string }) {
  const s = S();
  const m = [...s.party, ...s.storage].find(x => x.uid === uid);
  if (!m) return null;
  const slots = coreSlots(m);
  const owned = (Object.keys(s.bag) as ItemId[]).filter(k => ITEMS[k]?.disk && (s.bag[k] ?? 0) > 0);
  const back = () => { sfx('click'); G.overlay = { kind: 'team' }; emit(); };
  return (
    <Sheet title={`${mechaName(m)}’s Core · LV ${m.level}`}>
      <div className="core-ring">
        <MechaArt sp={m.species} className="core-img" />
        <div className="core-slots">
          {[0, 1, 2].map(i => {
            const id = m.cores?.[i];
            if (i >= slots) return <div key={i} className="core-slot locked">🔒 Slot {i + 1} · LV{TIER_LEVEL[i]}</div>;
            if (!id) return <div key={i} className="core-slot empty">Empty slot{m.level < TIER_LEVEL[0] ? ' · Learning only until LV10' : ''}</div>;
            const it = ITEMS[id as ItemId];
            return <div key={i} className="core-slot" style={{ borderColor: it.color }}>
              <span style={{ color: it.color }}>◈ <b>{it.name}</b></span><span className="muted small">{it.desc.split(' · ')[0]}</span>
              <button className="btn small" onClick={() => removeDisk(m, id)}>Remove</button>
            </div>;
          })}
        </div>
      </div>
      <div className="muted small pad">Disk tiers: I from LV10, II from LV25, III from LV40. One disk per family; a higher tier replaces the lower one.</div>
      <div className="sheet-sub">Disks in your bag</div>
      {!owned.length && <div className="muted small pad">No disks. Markets sell them under “Core Disks”.</div>}
      {owned.map(k => {
        const it = ITEMS[k];
        const same = (m.cores ?? []).find(c => ITEMS[c as ItemId]?.disk?.family === it.disk!.family);
        const why = fitProblem(m, k, same);
        return (
          <div key={k} className="irow">
            <span className="item-icon" style={{ color: it.color }}>◈</span>
            <div className="irow-main"><b>{it.name}</b><span className="muted small">{it.desc}</span></div>
            <span className="qty">×{s.bag[k]}</span>
            <button className="btn small" disabled={!!why} title={why ?? ''} onClick={() => { const e = fitDisk(m, k); if (e) toast(e, '#ff7a5a'); }}>{why ?? (same ? 'Swap' : 'Fit')}</button>
          </div>
        );
      })}
      <button className="btn" onClick={back}>Back to team</button>
    </Sheet>
  );
}

function BagSheet() {
  const s = S();
  const [use, setUse] = useState<ItemId | null>(null);
  const items = (Object.keys(s.bag) as ItemId[]).filter(k => (s.bag[k] ?? 0) > 0);
  if (use) {
    const it = ITEMS[use];
    return (
      <Sheet title={`${it.disk ? 'Fit' : 'Use'} ${it.name}`}>
        {s.party.map(m => {
          if (it.disk) {
            const same = (m.cores ?? []).find(c => ITEMS[c as ItemId]?.disk?.family === it.disk!.family);
            const why = fitProblem(m, use, same);
            return <MechaRow key={m.uid} m={m} right={<button className="btn small" disabled={!!why} onClick={() => { if (!fitDisk(m, use)) setUse(null); }}>{why ?? (same ? 'Swap' : 'Fit')}</button>} />;
          }
          const ok = it.revive ? !alive(m) : alive(m) && (it.energy ? m.energy < maxEnergy(m) : m.hp < maxHp(m));
          return <MechaRow key={m.uid} m={m} right={<button className="btn small" disabled={!ok} onClick={() => {
            s.bag[use] = (s.bag[use] ?? 0) - 1;
            if (it.revive) m.hp = Math.round(maxHp(m) / 2);
            if (it.heal) m.hp = Math.min(maxHp(m), m.hp + it.heal);
            if (it.fullHeal) m.hp = maxHp(m);
            if (it.energy) m.energy = Math.min(maxEnergy(m), m.energy + it.energy);
            sfx('heal'); saveGame(); setUse(null); emit();
          }}>Use</button>} />;
        })}
        <button className="btn" onClick={() => setUse(null)}>Back</button>
      </Sheet>
    );
  }
  return (
    <Sheet title="Bag">
      {items.length === 0 && <div className="muted pad">Empty.</div>}
      {items.map(k => {
        const it = ITEMS[k];
        const usable = !it.capture;
        return (
          <div key={k} className="irow">
            <span className="item-icon" style={{ color: it.color }}>{it.icon}</span>
            <div className="irow-main"><b>{it.name}</b><span className="muted small">{it.desc}</span></div>
            <span className="qty">×{s.bag[k]}</span>
            {usable ? <button className="btn small" onClick={() => { sfx('click'); setUse(k); }}>{it.disk ? 'Fit' : 'Use'}</button> : <span className="muted small">in battle</span>}
          </div>
        );
      })}
    </Sheet>
  );
}

function DexSheet() {
  const s = S();
  const caught = Object.values(s.dex).filter(v => v === 'caught').length;
  const seen = Object.keys(s.dex).length;
  return (
    <Sheet title={`Dex · ${caught} owned · ${seen} seen`} wide>
      <div className="dex-grid">
        {MODEL_LIST.map(m => {
          const st = s.dex[m.id];
          return (
            <button key={m.id} className={`dex-cell ${st ?? 'unknown'}`} disabled={!st} onClick={() => { sfx('open'); G.overlay = { kind: 'card', species: m.id }; emit(); }}
              style={{ borderColor: st === 'caught' ? TYPE_COLOR[m.type] : undefined }}>
              <MechaArt sp={m.id} className="dex-img" hidden={!st} />
              <span className="dex-no">#{String(m.dexNo).padStart(3, '0')}</span>
              <span className="dex-name">{st ? m.surname : '???'}</span>
            </button>
          );
        })}
      </div>
    </Sheet>
  );
}

function QuestSheet() {
  const s = S();
  const list = QUEST_LIST.filter(q => s.quests[q.id]);
  const order = { ready: 0, active: 1, done: 2 } as const;
  list.sort((a, b) => order[s.quests[a.id].s] - order[s.quests[b.id].s] || Number(b.main) - Number(a.main));
  const cur = trackedQuest()?.q.id;
  return (
    <Sheet title="Quests">
      <div className="muted small pad">Tap a quest to follow it. A beacon on the map shows where to go.</div>
      {!list.length && <div className="muted small pad">No quests yet. Talk to people with a ! over their head.</div>}
      {list.map(q => {
        const st = s.quests[q.id];
        const g = q.goal;
        const n = 'n' in g ? ` (${Math.min(st.n, g.n)}/${g.n})` : '';
        const on = cur === q.id;
        return (
          <div key={q.id} className={`qrow ${st.s} ${on ? 'tracked' : ''}`} role={st.s !== 'done' ? 'button' : undefined}
            onClick={() => { if (st.s !== 'done') { sfx('click'); trackQuest(q.id); } }}>
            <div className="qrow-top"><span className={`tracker-tag ${q.main ? 'main' : ''}`}>{st.s === 'done' ? 'DONE' : st.s === 'ready' ? 'RETURN' : q.main ? 'MAIN' : 'SIDE'}</span><b>{q.title}</b>
              {st.s !== 'done' && <span className={`qtrack ${on ? 'on' : ''}`}>{on ? '◉ Following' : '○ Follow'}</span>}</div>
            {st.s !== 'done' && <div className="small">{q.desc}{n}</div>}
            {st.s !== 'done' && <div className="muted small">{q.where}</div>}
          </div>
        );
      })}
    </Sheet>
  );
}

/** which core disks each market sells (tier III is never sold: tournaments and deep ruins only) */
const DISK_STOCK: Record<string, DiskId[]> = {
  ironhaven: ['guard_1', 'edge_1', 'vital_1', 'surge_1', 'reserve_1', 'mend_1', 'learning_1'],
  voltspire: ['guard_1', 'edge_1', 'vital_1', 'swift_1', 'surge_1', 'reserve_1', 'mend_1', 'ward_1', 'focus_1', 'learning_1',
    'guard_2', 'edge_2', 'vital_2', 'swift_2', 'surge_2', 'reserve_2'],
  emberbold: ['guard_1', 'edge_1', 'vital_1', 'swift_1', 'surge_1', 'reserve_1', 'mend_1', 'siphon_1', 'spike_1', 'ward_1', 'focus_1', 'attune_1', 'learning_1',
    'guard_2', 'edge_2', 'vital_2', 'swift_2', 'surge_2', 'reserve_2', 'mend_2', 'siphon_2', 'spike_2', 'ward_2', 'focus_2', 'attune_2'],
};

function ShopSheet({ premium }: { premium: boolean }) {
  const s = S();
  const [tab, setTab] = useState<'supplies' | 'disks'>('supplies');
  const supplies = ITEM_LIST.filter(i => !i.disk && (premium || !['overclock_core', 'revive_spark'].includes(i.id)));
  const disks = (DISK_STOCK[W.zone] ?? DISK_STOCK.ironhaven).map(id => ITEMS[id]);
  const row = (it: typeof ITEM_LIST[number]) => (
    <div key={it.id} className="irow">
      <span className="item-icon" style={{ color: it.color }}>{it.icon}</span>
      <div className="irow-main"><b>{it.name}</b><span className="muted small">{it.desc} · own {s.bag[it.id] ?? 0}</span></div>
      <button className="btn small" disabled={s.credits < it.price} onClick={() => {
        s.credits -= it.price; s.bag[it.id] = (s.bag[it.id] ?? 0) + 1; sfx('buy'); saveGame(); emit();
      }}>{it.price} cr</button>
    </div>
  );
  return (
    <Sheet title={W.zone === 'emberbold' ? 'Forge Market' : premium ? 'Spire Market' : 'Ironhaven Market'}>
      <div className="tabs">
        <button className={`btn small ${tab === 'supplies' ? 'btn-primary' : ''}`} onClick={() => { sfx('click'); setTab('supplies'); }}>Supplies</button>
        <button className={`btn small ${tab === 'disks' ? 'btn-primary' : ''}`} onClick={() => { sfx('click'); setTab('disks'); }}>◈ Core Disks</button>
        <span className="muted small tabs-cr">You have <b className="gold">{s.credits} cr</b></span>
      </div>
      {tab === 'disks' && <div className="muted small pad">Disks go in a mecha’s core (Team → Core). 1 slot, 2 at LV25, 3 at LV40. Tier I needs LV10, II LV25, III LV40.</div>}
      {(tab === 'supplies' ? supplies : disks).map(row)}
    </Sheet>
  );
}

function StorageSheet() {
  const s = S();
  return (
    <Sheet title="Workshop · Team & Storage" wide>
      <div className="muted small pad">Your team is repaired. Tap to move a mecha between team and storage.</div>
      <div className="two-col">
        <div>
          <div className="col-title">Team {s.party.length}/6</div>
          {s.party.map((m, i) => <MechaRow key={m.uid} m={m} right={<button className="btn small" disabled={s.party.length <= 1} onClick={() => { s.party.splice(i, 1); s.storage.push(m); sfx('click'); saveGame(); emit(); }}>Store</button>} />)}
        </div>
        <div>
          <div className="col-title">Storage {s.storage.length}</div>
          {s.storage.length === 0 && <div className="muted small">Empty. Bind more mechas!</div>}
          {s.storage.map((m, i) => <MechaRow key={m.uid} m={m} right={<button className="btn small" disabled={s.party.length >= 6} onClick={() => { s.storage.splice(i, 1); s.party.push(m); sfx('click'); saveGame(); emit(); }}>Take</button>} />)}
        </div>
      </div>
    </Sheet>
  );
}

function TournamentSheet({ id }: { id: string }) {
  const g = useGame();
  const s = S();
  const t = TOURNAMENTS[id];
  const round = g.tRound;
  const won = s.flags[t.flag];
  const team = s.party.filter(alive).slice(0, t.teamSize);
  const avg = team.length ? Math.round(team.reduce((a, m) => a + m.level, 0) / team.length) : 0;
  const names = ['You', ...t.field.slice(0, 4), ...t.rounds.map(r => r.name)];
  return (
    <Sheet title={t.name} wide>
      <div className="tour">
        <div className="tour-left">
          <div className="tour-round">{round === 0 ? 'Bracket of 8' : ['', 'Semi-final next', 'FINAL next'][round]}</div>
          <div className="bracket">
            {t.rounds.map((r, i) => (
              <div key={r.id} className={`bracket-row ${i < round ? 'beaten' : i === round ? 'next' : ''}`}>
                <span className="b-r">{['QF', 'SF', 'F'][i]}</span>
                <PersonArt id={r.id} className="bracket-face" />
                <div className="irow-main"><b>{r.name}</b><span className="muted small">{r.title} · {r.team.length} mechas · LV {Math.max(...r.team.map(x => x.lv))}</span></div>
                <span>{i < round ? '✓' : i === round ? '▶' : ''}</span>
              </div>
            ))}
          </div>
          <div className="muted small">Other entrants: {names.slice(1, 5).join(', ')}</div>
        </div>
        <div className="tour-right">
          <div className="col-title">Your entry (first {t.teamSize} healthy)</div>
          <div className="tour-team">{team.map(m => <div key={m.uid} className="tour-mecha"><MechaArt sp={m.species} className="tour-img" /><span>{mechaName(m)} · {m.level}</span></div>)}</div>
          {avg < t.minLevelHint && <div className="warn">Recommended level {t.minLevelHint}+. Your team: {avg}.</div>}
          <div className="muted small">Healed between rounds. Prize: {won ? `${t.repeatReward} cr (repeat)` : `${t.reward} cr + trophy`}</div>
          <button className="btn btn-primary big" disabled={!team.length} onClick={() => runTournament(id, round)}>
            {round === 0 ? 'Enter tournament' : 'Fight next round'}
          </button>
          {round > 0 && <button className="btn" onClick={() => { G.tRound = 0; close(); toast('You withdrew.'); }}>Withdraw</button>}
        </div>
      </div>
    </Sheet>
  );
}

export function CardSheet({ sp, m, pick }: { sp: string; m?: Mecha; pick?: boolean }) {
  const d = MODELS[sp];
  const caught = S().dex[sp] === 'caught';
  const st = m ? stats(m) : null;
  const r = RARITY_INFO[d.rarity];
  return (
    <div className="sheet-wrap" onClick={close}>
      <div className="card-view" onClick={e => e.stopPropagation()} style={{ ['--rc' as any]: r.color, ['--tc' as any]: TYPE_COLOR[d.type] }}>
        <div className="mcard">
          <div className="mcard-art"><MechaArt sp={sp} kind="card" className="mcard-img" /></div>
          <div className="mcard-head">
            <span className="mcard-no">#{String(d.dexNo).padStart(3, '0')}</span>
            <span className="mcard-name">{m ? mechaName(m) : d.surname}</span>
            {m && <span className="mcard-lv">LV {m.level}</span>}
          </div>
          <div className="mcard-tags"><TypeBadge type={d.type} /><span className="rarity" style={{ color: r.color }}>{r.name}</span><span className="muted small">{d.role}</span></div>
          {d.quote && <div className="mcard-quote">“{d.quote}”</div>}
        </div>
        <div className="card-info">
          <div className="small">{d.flavor}</div>
          <div className="muted small">{TYPE_INFO[d.type].desc}</div>
          {st && m && (
            <>
              <div className="statgrid">
                <span>HP</span><b>{m.hp}/{maxHp(m)}</b>
                <span>ATK</span><b>{Math.round(st.atk)}</b>
                <span>DEF</span><b>{Math.round(st.def)}</b>
                <span>SPD</span><b>{Math.round(st.spd)}</b>
              </div>
              <div className="movelist">{m.moves.map(id => <span key={id} className="move-chip" style={{ borderColor: MOVES[id].type === 'physical' ? '#8a8378' : TYPE_COLOR[MOVES[id].type] }}>{MOVES[id].name}<small>{MOVES[id].desc}</small></span>)}</div>
            </>
          )}
          {!m && !caught && <div className="muted small">Seen in the wild. Bind one to learn more.</div>}
          {pick ? (
            <div className="card-pick">
              <button className="btn btn-primary big" onClick={() => pickStarter(sp)}>Take {d.surname}</button>
              <button className="btn" onClick={close}>Look at the others</button>
            </div>
          ) : <button className="btn" onClick={close}>Close</button>}
        </div>
      </div>
    </div>
  );
}

function SettingsSheet() {
  const g = useGame();
  const [confirm, setConfirm] = useState(false);
  return (
    <Sheet title="Settings">
      <div className="irow"><div className="irow-main"><b>Sound</b></div>
        <button className="btn small" onClick={() => { G.muted = !G.muted; localStorage.setItem('ic2.muted', G.muted ? '1' : '0'); setAmbient(G.muted ? null : 'town'); emit(); }}>{g.muted ? 'Off' : 'On'}</button></div>
      <div className="irow"><div className="irow-main"><b>Screen shake</b></div>
        <button className="btn small" onClick={() => { G.reduceShake = !G.reduceShake; localStorage.setItem('ic2.shake', G.reduceShake ? '0' : '1'); emit(); }}>{g.reduceShake ? 'Off' : 'On'}</button></div>
      <div className="irow"><div className="irow-main"><b>Graphics</b><span className="muted small">Lower it if your phone gets hot or choppy.</span></div>
        {(['low', 'medium', 'high'] as const).map(q => (
          <button key={q} className={`btn small ${(localStorage.getItem('ic2.quality') ?? defaultQuality()) === q ? 'btn-primary' : ''}`} onClick={() => { localStorage.setItem('ic2.quality', q); saveGame(); location.reload(); }}>{q}</button>
        ))}</div>
      <div className="irow"><div className="irow-main"><b>World view</b><span className="muted small">3D, or the old flat 2D map.</span></div>
        <button className="btn small" onClick={() => { localStorage.setItem('ic2.mode', localStorage.getItem('ic2.mode') === '2d' ? '3d' : '2d'); saveGame(); location.reload(); }}>{localStorage.getItem('ic2.mode') === '2d' ? '2D' : '3D'}</button></div>
      <div className="muted small pad">Tap or click to walk. Hold to keep walking. Tap people, mechas and glints to interact. WASD works on a keyboard. Mouse wheel zooms.</div>
      <div className="irow"><div className="irow-main"><b>New game</b><span className="muted small">Erases this save.</span></div>
        {confirm ? <button className="btn small danger" onClick={() => { wipeSave(); location.reload(); }}>Erase</button> : <button className="btn small" onClick={() => setConfirm(true)}>Reset</button>}
      </div>
    </Sheet>
  );
}
