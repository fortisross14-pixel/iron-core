import { useEffect, useRef, useState } from 'react';
import { G, S, emit, useGame } from '../game/store';
import { runTurn, forcedSwitch, activeE, activeP, captureChance, damageFor, canUse, MAX_HEALS, regenOf, type BattleEvent, type Action } from '../game/battle';
import { maxHp, mechaName, species, alive, stats, maxEnergy, type Mecha } from '../game/mecha';
import { MOVES, STATUS_INFO } from '../data/moves';
import { ITEMS, type ItemId } from '../data/items';
import { TypeBadge } from './Art';
import { TYPE_COLOR, artUrl } from '../engine/assets';
import { getEffectiveness, effectivenessLabel } from '../data/types';
import { RARITY_INFO } from '../data/models';
import { sfx, sfxMove } from '../engine/audio';
import { W } from '../world/runtime';
import { ZONES } from '../data/world';
import { BattleStage } from '../world3d/BattleStage';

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
  const [floats, setFloats] = useState<Float[]>([]);
  const [result, setResult] = useState<null | 'win' | 'lose' | 'run' | 'capture'>(null);
  const [summary, setSummary] = useState<string[]>([]);
  const [lvl, setLvl] = useState<null | { name: string; from: number; to: number; rows: [string, number, number][]; learned: string[]; done: () => void }>(null);
  const floatId = useRef(0);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stageRef = useRef<BattleStage | null>(null);
  const lastType = useRef<string>('physical');
  const [, setTick] = useState(0);

  // the 3D arena lives for the whole fight
  useEffect(() => {
    const zone = ZONES[W.zone as keyof typeof ZONES];
    const st = new BattleStage(canvasRef.current!, { ground: zone?.ground?.[0] ?? '#3a2f26', accent: b.kind === 'tournament' ? '#ffb000' : '#ff7a2f', arena: b.kind === 'tournament', reduceShake: !!G.reduceShake });
    stageRef.current = st;
    st.setFighter('e', activeE(b).species);
    st.setFighter('p', activeP(b).species);
    st.setTrainer(ctx.foe?.look ?? null);
    const onR = () => { st.resize(); setTick(t => t + 1); };
    window.addEventListener('resize', onR);
    return () => { window.removeEventListener('resize', onR); st.dispose(); stageRef.current = null; };
  }, []);
  const stage = () => stageRef.current;

  useEffect(() => { (async () => { await wait(900); setBusy(false); })(); }, []);

  const pop = (side: Side, text: string, color: string) => {
    const id = floatId.current++;
    setFloats(f => [...f, { id, side, text, color }]);
    setTimeout(() => setFloats(f => f.filter(x => x.id !== id)), 1000);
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
          lastType.current = mv.type;
          if (mv.power) sfxMove(mv.type); else sfx('charge');
          await (stage()?.attack(ev.side, mv.type as never, mv.power) ?? wait(420));
          break;
        }
        case 'hit': {
          const set = ev.side === 'p' ? setPd : setEd;
          set(d => ({ ...d, hp: ev.hp }));
          const big = ev.crit || ev.eff >= 1.5;
          stage()?.hurt(ev.side, lastType.current as never, ev.eff >= 1.35, ev.crit);
          pop(ev.side, `-${ev.dmg}${ev.crit ? '!' : ''}`, ev.crit ? '#ffe14a' : ev.eff >= 1.5 ? '#ff7a2f' : ev.eff < 1 ? '#9aa' : '#fff');
          sfx(ev.crit ? 'crit' : ev.eff < 1 ? 'weak' : 'hit');
          void big;
          const lab = effectivenessLabel(ev.eff);
          await wait(380);
          if (ev.crit) { setMsg('Critical hit!'); await wait(500); }
          if (lab) { setMsg(lab === 'RESISTED' ? 'Not very effective…' : 'Super effective!'); await wait(560); }
          break;
        }
        case 'miss': stage()?.miss(ev.side); setMsg('It missed!'); sfx('miss'); pop(ev.side, 'MISS', '#9aa'); await wait(600); break;
        case 'heal': {
          const set = ev.side === 'p' ? setPd : setEd;
          set(d => ({ ...d, hp: ev.hp }));
          if (ev.amount > 0) { stage()?.heal(ev.side); pop(ev.side, `+${ev.amount}`, '#7fd04b'); sfx('heal'); await wait(500); }
          break;
        }
        case 'energy': (ev.side === 'p' ? setPd : setEd)(d => ({ ...d, energy: ev.energy })); break;
        case 'status': {
          (ev.side === 'p' ? setPd : setEd)(d => ({ ...d, status: ev.status }));
          if (ev.status) {
            stage()?.status(ev.side, parseInt(STATUS_INFO[ev.status as keyof typeof STATUS_INFO].color.slice(1), 16));
            const m = ev.side === 'p' ? activeP(b) : activeE(b);
            setMsg(`${mechaName(m)} is affected by ${STATUS_INFO[ev.status as keyof typeof STATUS_INFO].name}!`);
            await wait(650);
          }
          break;
        }
        case 'faint': {
          const m = ev.side === 'p' ? activeP(b) : activeE(b);
          stage()?.faint(ev.side);
          sfx('faint');
          setMsg(`${mechaName(m)} is down!`);
          await wait(1000);
          break;
        }
        case 'send': {
          if (ev.side === 'p') { setPd(snap(activeP(b))); setMsg(`Go, ${mechaName(activeP(b))}!`); }
          else { setEd(snap(activeE(b))); setMsg(`${ctx.foe?.name ?? 'Foe'} sends ${mechaName(activeE(b))}!`); }
          stage()?.setFighter(ev.side, (ev.side === 'p' ? activeP(b) : activeE(b)).species);
          sfx('throw');
          await wait(800);
          break;
        }
        case 'throw': {
          sfx('throw');
          setMsg(`You throw a ${ITEMS[ev.item].name}!`);
          const n = Math.min(ev.shakes, 3);
          for (let i = 0; i < n; i++) setTimeout(() => sfx('shake'), 950 + i * 650 + 250);
          await (stage()?.capture(ev.shakes, ev.success) ?? wait(1500));
          if (ev.success) { sfx('caught'); setMsg(`Bound ${mechaName(activeE(b))}!`); await wait(1000); }
          else { sfx('escape'); setMsg('It broke free!'); await wait(700); }
          break;
        }
        case 'xp': {
          const m = b.party.find(x => x.uid === ev.uid)!;
          if (m === activeP(b) || ev.levels) lines.push(`${mechaName(m)} +${ev.amount} XP`);
          if (ev.levels) {
            sfx('levelup');
            lines.push(`${mechaName(m)} → LV ${ev.level}`);
            for (const l of ev.learned) lines.push(`Learned ${MOVES[l].name}`);
            const active = m === activeP(b);
            if (active) { setPd(snap(m)); stage()?.levelUp('p'); }
            setMsg(`${mechaName(m)} reached LV ${ev.level}!`);
            await wait(active ? 900 : 200);
            // a proper moment: before/after stats and new moves, tap to continue
            const prev = { ...m, level: ev.level - ev.levels };
            const a = stats(prev), z = stats(m);
            const rows: [string, number, number][] = [['HP', maxHp(prev), maxHp(m)], ['ATK', a.atk, z.atk], ['DEF', a.def, z.def], ['SPD', a.spd, z.spd], ['INT', a.int, z.int]];
            await new Promise<void>(done => setLvl({ name: mechaName(m), from: ev.level - ev.levels, to: ev.level, rows, learned: ev.learned, done }));
            setLvl(null);
            stage()?.endFocus();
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
    <div className="battle" style={bg ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.15), rgba(0,0,0,.65)), url(${bg})` } : undefined} data-zone={W.zone}>
      <div className="battle-title">{b.title}</div>

      <canvas ref={canvasRef} className="b-stage" />
      <div className="b-plate b-plate-e">
        <Plate d={ed} side="e" />
        <Pips list={b.enemies} active={b.ei} />
      </div>
      <div className="b-plate b-plate-p">
        <Plate d={pd} side="p" />
        <Pips list={b.party} active={b.pi} />
      </div>
      {floats.map(f => { const a = stage()?.anchor(f.side); return a ? <div key={f.id} className="float float3d" style={{ color: f.color, left: a.x, top: a.y }}>{f.text}</div> : null; })}

      {lvl && (
        <div className="lvlup" onClick={() => { sfx('click'); lvl.done(); }}>
          <div className="lvlup-card">
            <div className="lvlup-title">LEVEL UP</div>
            <div className="lvlup-name">{lvl.name}</div>
            <div className="lvlup-lv"><span>LV {lvl.from}</span><b>→</b><span className="gold">LV {lvl.to}</span></div>
            <div className="lvlup-stats">
              {lvl.rows.map(([k, x, y], i) => (
                <div key={k} className="lvlup-row" style={{ animationDelay: `${0.25 + i * 0.12}s` }}>
                  <span className="muted">{k}</span><span>{Math.round(x)}</span><b className="lvlup-plus">+{Math.max(1, Math.round(y) - Math.round(x))}</b><span>{Math.round(y)}</span>
                </div>
              ))}
            </div>
            {lvl.learned.map(l => (
              <div key={l} className="lvlup-move" style={{ borderColor: TYPE_COLOR[MOVES[l].type as keyof typeof TYPE_COLOR] ?? '#fff' }}>
                <span className="muted small">NEW MOVE</span><b>{MOVES[l].name}</b><span className="muted small">{MOVES[l].desc}</span>
              </div>
            ))}
            <div className="muted small lvlup-tap">tap to continue</div>
          </div>
        </div>
      )}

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
          <SubList onBack={() => setPanel('moves')} items={(Object.keys(bag) as ItemId[]).filter(k => (bag[k] ?? 0) > 0 && !ITEMS[k].capture && !ITEMS[k].disk).map(k => ({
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
      <div className="bar thin"><div className="bar-fill" style={{ width: `${(d.energy / maxEnergy(d.m)) * 100}%`, background: '#7fd6ff' }} /></div>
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
