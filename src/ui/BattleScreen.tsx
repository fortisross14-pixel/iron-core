import { useEffect, useRef, useState } from 'react';
import { G, S, emit, useGame } from '../game/store';
import { runTurn, forcedSwitch, activeE, activeP, captureChance, damageFor, canUse, MAX_HEALS, regenOf, type BattleEvent, type Action } from '../game/battle';
import { maxHp, mechaName, species, alive, MAX_ENERGY, type Mecha } from '../game/mecha';
import { MOVES, STATUS_INFO } from '../data/moves';
import { ITEMS, type ItemId } from '../data/items';
import { MechaArt, PersonArt, TypeBadge } from './Art';
import { TYPE_COLOR, artUrl, hasArt } from '../engine/assets';
import { getEffectiveness, effectivenessLabel } from '../data/types';
import { RARITY_INFO } from '../data/models';
import { sfx } from '../engine/audio';
import { W } from '../world/runtime';

type Side = 'p' | 'e';
interface Disp { hp: number; max: number; energy: number; status: string | null; m: Mecha }
interface Float { id: number; side: Side; text: string; color: string }

const wait = (ms: number) => new Promise(r => setTimeout(r, ms));

export function BattleScreen() {
  useGame();
  const ctx = G.battle!;
  const b = ctx.battle;
  const snap = (m: Mecha): Disp => ({ hp: m.hp, max: maxHp(m), energy: m.energy, status: m.status?.id ?? null, m });
  const [pd, setPd] = useState<Disp>(() => snap(activeP(b)));
  const [ed, setEd] = useState<Disp>(() => snap(activeE(b)));
  const [msg, setMsg] = useState(() => ctx.foe ? `${ctx.foe.name} wants to fight!` : `A wild ${species(activeE(b)).surname} attacks!`);
  const [busy, setBusy] = useState(true);
  const [panel, setPanel] = useState<'moves' | 'bag' | 'switch' | 'bind' | 'force'>('moves');
  const [anim, setAnim] = useState<Record<string, string>>({ p: 'enter', e: 'enter' });
  const [floats, setFloats] = useState<Float[]>([]);
  const [shake, setShake] = useState(0);
  const [result, setResult] = useState<null | 'win' | 'lose' | 'run' | 'capture'>(null);
  const [capture, setCapture] = useState<null | { shakes: number; stage: 'fly' | 'shake' | 'done' | 'fail'; n: number }>(null);
  const [summary, setSummary] = useState<string[]>([]);
  const floatId = useRef(0);

  useEffect(() => { (async () => { await wait(900); setAnim({}); setBusy(false); })(); }, []);

  const pop = (side: Side, text: string, color: string) => {
    const id = floatId.current++;
    setFloats(f => [...f, { id, side, text, color }]);
    setTimeout(() => setFloats(f => f.filter(x => x.id !== id)), 1000);
  };
  const flash = (side: Side, cls: string, ms = 420) => {
    setAnim(a => ({ ...a, [side]: cls }));
    setTimeout(() => setAnim(a => (a[side] === cls ? { ...a, [side]: '' } : a)), ms);
  };

  async function play(evs: BattleEvent[]) {
    setBusy(true);
    const lines: string[] = [];
    for (const ev of evs) {
      switch (ev.t) {
        case 'msg': setMsg(ev.text); await wait(750); break;
        case 'use': {
          const user = ev.side === 'p' ? activeP(b) : activeE(b);
          const mv = MOVES[ev.move];
          setMsg(`${mechaName(user)} used ${mv.name}!`);
          flash(ev.side, mv.power ? 'lunge' : 'charge', 380);
          await wait(420);
          break;
        }
        case 'hit': {
          const set = ev.side === 'p' ? setPd : setEd;
          set(d => ({ ...d, hp: ev.hp }));
          const big = ev.crit || ev.eff >= 1.5;
          flash(ev.side, 'hurt', 360);
          pop(ev.side, `-${ev.dmg}${ev.crit ? '!' : ''}`, ev.crit ? '#ffe14a' : ev.eff >= 1.5 ? '#ff7a2f' : ev.eff < 1 ? '#9aa' : '#fff');
          sfx(ev.crit ? 'crit' : ev.eff < 1 ? 'weak' : 'hit');
          if (big && !G.reduceShake) { setShake(s => s + 1); }
          const lab = effectivenessLabel(ev.eff);
          await wait(380);
          if (ev.crit) { setMsg('Critical hit!'); await wait(500); }
          if (lab) { setMsg(lab === 'RESISTED' ? 'Not very effective…' : 'Super effective!'); await wait(560); }
          break;
        }
        case 'miss': setMsg('It missed!'); sfx('miss'); pop(ev.side, 'MISS', '#9aa'); await wait(600); break;
        case 'heal': {
          const set = ev.side === 'p' ? setPd : setEd;
          set(d => ({ ...d, hp: ev.hp }));
          if (ev.amount > 0) { pop(ev.side, `+${ev.amount}`, '#7fd04b'); sfx('heal'); await wait(500); }
          break;
        }
        case 'energy': (ev.side === 'p' ? setPd : setEd)(d => ({ ...d, energy: ev.energy })); break;
        case 'status': {
          (ev.side === 'p' ? setPd : setEd)(d => ({ ...d, status: ev.status }));
          if (ev.status) {
            const m = ev.side === 'p' ? activeP(b) : activeE(b);
            setMsg(`${mechaName(m)} is affected by ${STATUS_INFO[ev.status as keyof typeof STATUS_INFO].name}!`);
            await wait(650);
          }
          break;
        }
        case 'faint': {
          const m = ev.side === 'p' ? activeP(b) : activeE(b);
          setAnim(a => ({ ...a, [ev.side]: 'faint' }));
          sfx('faint');
          setMsg(`${mechaName(m)} is down!`);
          await wait(1000);
          break;
        }
        case 'send': {
          if (ev.side === 'p') { setPd(snap(activeP(b))); setMsg(`Go, ${mechaName(activeP(b))}!`); }
          else { setEd(snap(activeE(b))); setMsg(`${ctx.foe?.name ?? 'Foe'} sends ${mechaName(activeE(b))}!`); }
          setAnim(a => ({ ...a, [ev.side]: 'enter' }));
          sfx('throw');
          await wait(800);
          setAnim(a => ({ ...a, [ev.side]: '' }));
          break;
        }
        case 'throw': {
          sfx('throw');
          setMsg(`You throw a ${ITEMS[ev.item].name}!`);
          setCapture({ shakes: ev.shakes, stage: 'fly', n: 0 });
          await wait(650);
          setCapture({ shakes: ev.shakes, stage: 'shake', n: 0 });
          for (let i = 0; i < Math.min(ev.shakes, 3); i++) { setCapture({ shakes: ev.shakes, stage: 'shake', n: i + 1 }); sfx('shake'); await wait(650); }
          if (ev.success) { setCapture({ shakes: 3, stage: 'done', n: 3 }); sfx('caught'); setMsg(`Bound ${mechaName(activeE(b))}!`); await wait(1000); }
          else { setCapture({ shakes: ev.shakes, stage: 'fail', n: 0 }); sfx('escape'); setMsg('It broke free!'); await wait(700); setCapture(null); }
          break;
        }
        case 'xp': {
          const m = b.party.find(x => x.uid === ev.uid)!;
          if (m === activeP(b) || ev.levels) lines.push(`${mechaName(m)} +${ev.amount} XP`);
          if (ev.levels) {
            sfx('levelup');
            setMsg(`${mechaName(m)} reached LV ${ev.level}!`);
            pop('p', `LV ${ev.level}`, '#ffd24a');
            lines.push(`${mechaName(m)} → LV ${ev.level}`);
            if (m === activeP(b)) setPd(snap(m));
            await wait(900);
            for (const l of ev.learned) {
              setMsg(`${mechaName(m)} learned ${MOVES[l].name}!`);
              lines.push(`Learned ${MOVES[l].name}`);
              await wait(900);
            }
          }
          break;
        }
        case 'end':
          if (ev.result === 'win') sfx('win');
          if (ev.result === 'lose') sfx('lose');
          setSummary(lines);
          setResult(ev.result);
          break;
      }
    }
    setPd(snap(activeP(b)));
    setEd(snap(activeE(b)));
    if (b.needSwitch && !b.over) { setPanel('force'); setMsg('Choose your next mecha.'); }
    else if (!b.over) setPanel('moves');
    setBusy(false);
  }

  const act = (a: Action) => {
    if (busy || b.over) return;
    sfx('click');
    const evs = runTurn(b, a, S().bag as Record<string, number>);
    emit();
    play(evs);
  };

  const p = activeP(b), e = activeE(b);
  const pType = species(p).type, eType = species(e).type;
  const bag = S().bag;
  const bgKey = b.kind === 'tournament' ? 'backgrounds/arena' : `backgrounds/${W.zone}`;
  const bg = artUrl(bgKey);

  return (
    <div className={`battle ${shake % 2 ? 'shake-a' : shake ? 'shake-b' : ''}`} style={bg ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.15), rgba(0,0,0,.65)), url(${bg})` } : undefined} data-zone={W.zone}>
      <div className="battle-title">{b.title}</div>

      {/* enemy */}
      <div className="b-plate b-plate-e">
        <Plate d={ed} side="e" />
        <Pips list={b.enemies} active={b.ei} />
      </div>
      <div className={`b-sprite b-sprite-e ${anim.e ?? ''}`}>
        <div className="platform" style={{ boxShadow: `0 0 60px ${TYPE_COLOR[eType]}55` }} />
        {capture && capture.stage !== 'fail' ? (
          <div className={`bind-core ${capture.stage} n${capture.n}`} />
        ) : (
          <BattleArt sp={e.species} />
        )}
        {floats.filter(f => f.side === 'e').map(f => <div key={f.id} className="float" style={{ color: f.color }}>{f.text}</div>)}
      </div>
      {ctx.foe?.look && <PersonArt id={ctx.foe.look} className="foe-person" />}

      {/* player */}
      <div className={`b-sprite b-sprite-p ${anim.p ?? ''}`}>
        <div className="platform" style={{ boxShadow: `0 0 60px ${TYPE_COLOR[pType]}55` }} />
        <BattleArt sp={p.species} flip />
        {floats.filter(f => f.side === 'p').map(f => <div key={f.id} className="float" style={{ color: f.color }}>{f.text}</div>)}
      </div>
      <div className="b-plate b-plate-p">
        <Plate d={pd} side="p" />
        <Pips list={b.party} active={b.pi} />
      </div>

      {/* bottom panel */}
      <div className="b-panel">
        <div className="b-msg">{msg}</div>
        {result ? (
          <div className="b-result">
            <div className={`b-result-title r-${result}`}>{{ win: 'VICTORY', lose: 'DEFEAT', run: 'ESCAPED', capture: 'BOUND!' }[result]}</div>
            {summary.slice(0, 4).map((l, i) => <div key={i} className="b-result-line">{l}</div>)}
            <button className="btn btn-primary" onClick={() => { sfx('click'); ctx.onEnd(result); }}>Continue</button>
          </div>
        ) : panel === 'moves' ? (
          <>
            <div className="moves">
              {p.moves.map(id => {
                const mv = MOVES[id];
                const can = canUse(b, p, mv);
                const healsLeft = mv.healPct ? MAX_HEALS - (b.heals[p.uid] ?? 0) : 0;
                const eff = mv.type === 'physical' || !mv.power ? 1 : getEffectiveness(mv.type, eType);
                const est = mv.power ? Math.round(damageFor(p, e, mv, b).base) : 0;
                const col = mv.type === 'physical' ? '#8a8378' : TYPE_COLOR[mv.type];
                return (
                  <button key={id} className="move" disabled={busy || !can} onClick={() => act({ kind: 'move', move: id })} style={{ borderColor: col, ['--c' as any]: col }}>
                    <span className="move-name">{mv.name}</span>
                    <span className="move-meta">
                      {mv.power ? <span>~{est}</span> : <span>{mv.healPct ? `HEAL ×${healsLeft}` : 'BUFF'}</span>}
                      {eff >= 1.35 && <span className="eff up">▲▲</span>}
                      {eff > 1 && eff < 1.35 && <span className="eff up">▲</span>}
                      {eff < 1 && <span className="eff down">▼</span>}
                      <span className={`cost ${mv.cost > p.energy ? 'short' : ''}`}>{mv.cost ? `ϟ${mv.cost}` : 'free'}</span>
                    </span>
                  </button>
                );
              })}
            </div>
            <div className="b-actions">
              <button className="btn" disabled={busy} onClick={() => setPanel('bag')}>Bag</button>
              <button className="btn" disabled={busy || b.party.filter(alive).length < 2} onClick={() => setPanel('switch')}>Switch</button>
              {b.kind === 'wild' && <button className="btn btn-bind" disabled={busy} onClick={() => setPanel('bind')}>Bind</button>}
              {b.canRun && <button className="btn" disabled={busy} onClick={() => act({ kind: 'run' })}>Run</button>}
            </div>
          </>
        ) : panel === 'bag' ? (
          <SubList onBack={() => setPanel('moves')} items={(Object.keys(bag) as ItemId[]).filter(k => (bag[k] ?? 0) > 0 && !ITEMS[k].capture && !ITEMS[k].regen).map(k => ({
            key: k, label: `${ITEMS[k].name} ×${bag[k]}`, sub: ITEMS[k].desc, color: ITEMS[k].color,
            disabled: busy || (ITEMS[k].revive ? !b.party.some(m => !alive(m)) : false),
            run: () => {
              const target = ITEMS[k].revive ? b.party.findIndex(m => !alive(m)) : b.pi;
              act({ kind: 'item', item: k, target });
            },
          }))} empty="No usable items." />
        ) : panel === 'bind' ? (
          <SubList onBack={() => setPanel('moves')} items={(['bind_core', 'overclock_core'] as ItemId[]).filter(k => (bag[k] ?? 0) > 0).map(k => ({
            key: k, label: `${ITEMS[k].name} ×${bag[k]}`, sub: `${Math.round(captureChance(e, ITEMS[k].capture!) * 100)}% chance`, color: ITEMS[k].color,
            disabled: busy, run: () => act({ kind: 'capture', item: k }),
          }))} empty="No Bind Cores. Buy them at the Market." />
        ) : (
          <SubList onBack={panel === 'force' ? undefined : () => setPanel('moves')} items={b.party.map((m, i) => ({
            key: m.uid, label: `${mechaName(m)} · LV ${m.level}`, sub: `${m.hp}/${maxHp(m)} HP`, color: TYPE_COLOR[species(m).type],
            disabled: busy || !alive(m) || i === b.pi,
            run: () => {
              if (panel === 'force') { sfx('click'); play(forcedSwitch(b, i)); }
              else act({ kind: 'switch', index: i });
            },
          }))} empty="" />
        )}
      </div>
    </div>
  );
}

function Plate({ d, side }: { d: Disp; side: Side }) {
  const sp = species(d.m);
  const frac = Math.max(0, d.hp / d.max);
  const col = frac > 0.5 ? '#7fd04b' : frac > 0.2 ? '#ffd24a' : '#ff4a3a';
  return (
    <div className="plate">
      <div className="plate-top">
        <span className="plate-name" style={{ color: RARITY_INFO[sp.rarity].color === '#888' ? undefined : RARITY_INFO[sp.rarity].color }}>{mechaName(d.m)}</span>
        <span className="plate-lv">LV {d.m.level}</span>
      </div>
      <div className="plate-row">
        <TypeBadge type={sp.type} />
        {d.status && <span className="status-chip" style={{ background: STATUS_INFO[d.status as keyof typeof STATUS_INFO].color }}>{STATUS_INFO[d.status as keyof typeof STATUS_INFO].name}</span>}
      </div>
      <div className="bar"><div className="bar-fill" style={{ width: `${frac * 100}%`, background: col }} /></div>
      <div className="bar thin"><div className="bar-fill" style={{ width: `${(d.energy / MAX_ENERGY) * 100}%`, background: '#7fd6ff' }} /></div>
      <div className="plate-hp">{side === 'p' ? `${Math.max(0, Math.round(d.hp))} / ${d.max} HP · ` : ''}<span className="plate-en">ϟ {Math.round(d.energy)}</span>{side === 'p' ? <span className="plate-regen"> +{regenOf(d.m)}/turn</span> : null}</div>
    </div>
  );
}

function Pips({ list, active }: { list: Mecha[]; active: number }) {
  if (list.length < 2) return null;
  return <div className="pips">{list.map((m, i) => <span key={m.uid} className={`pip ${alive(m) ? '' : 'dead'} ${i === active ? 'on' : ''}`} />)}</div>;
}

function SubList({ items, onBack, empty }: { items: { key: string; label: string; sub: string; color: string; disabled: boolean; run: () => void }[]; onBack?: () => void; empty: string }) {
  return (
    <div className="sublist">
      <div className="sublist-items">
        {items.length === 0 && <div className="muted">{empty}</div>}
        {items.map(it => (
          <button key={it.key} className="sub-item" disabled={it.disabled} onClick={it.run} style={{ borderLeftColor: it.color }}>
            <span>{it.label}</span><span className="muted">{it.sub}</span>
          </button>
        ))}
      </div>
      {onBack && <button className="btn" onClick={() => { sfx('click'); onBack(); }}>Back</button>}
    </div>
  );
}

/** Cut-out sprite if it exists; otherwise the card painting in a holo frame; otherwise the placeholder robot. */
function BattleArt({ sp, flip }: { sp: string; flip?: boolean }) {
  if (!hasArt(`mechas/${sp}`) && hasArt(`cards/${sp}`)) {
    return <div className="holo" style={{ ['--tc' as any]: TYPE_COLOR[species(sp).type] }}><MechaArt sp={sp} kind="card" className="holo-img" /></div>;
  }
  return <MechaArt sp={sp} className={`sprite-img ${flip ? 'flip' : ''}`} />;
}
