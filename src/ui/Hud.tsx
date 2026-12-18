import { useEffect, useState } from 'react';
import { G, emit, useGame, trackedQuest } from '../game/store';
import { maxHp, mechaName, species } from '../game/mecha';
import { MechaArt, PersonArt } from './Art';
import { TYPE_COLOR, artUrl } from '../engine/assets';
import { sfx } from '../engine/audio';
import { W } from '../world/runtime';

export function Hud() {
  const g = useGame();
  const s = g.save!;
  const tq = trackedQuest();
  const open = (kind: 'team' | 'bag' | 'dex' | 'quests' | 'settings') => { sfx('open'); G.overlay = { kind } as any; emit(); };
  return (
    <>
      <div className="hud-top">
        <div className="hud-party">
          {s.party.map(m => {
            const f = m.hp / maxHp(m);
            return (
              <button key={m.uid} className="hud-mecha" onClick={() => { sfx('open'); G.overlay = { kind: 'card', species: m.species, mecha: m }; emit(); }} title={mechaName(m)}>
                <MechaArt sp={m.species} className="hud-mecha-img" style={{ opacity: m.hp > 0 ? 1 : 0.35 }} />
                <span className="hud-lv" style={{ background: TYPE_COLOR[species(m).type] }}>{m.level}</span>
                <span className="hud-hp"><span style={{ width: `${f * 100}%`, background: f > 0.5 ? '#7fd04b' : f > 0.2 ? '#ffd24a' : '#ff4a3a' }} /></span>
              </button>
            );
          })}
        </div>
        <div className="hud-right">
          <span className="credits">{s.credits.toLocaleString()} cr</span>
          <button className="icon-btn" onClick={() => open('settings')} aria-label="Settings">⚙</button>
        </div>
      </div>
      {!s.flags.has_starter && (
        <div className="tracker">
          <span className="tracker-tag main">START</span>
          <span className="tracker-title">A mecha of your own</span>
          <span className="tracker-sub">{s.flags.met_bram ? 'Click a mecha on the benches' : 'Talk to Uncle Bram'}</span>
        </div>
      )}
      {tq && (
        <button className="tracker" onClick={() => open('quests')}>
          <span className={`tracker-tag ${tq.q.main ? 'main' : ''}`}>{tq.st.s === 'ready' ? 'RETURN' : tq.q.main ? 'MAIN' : 'SIDE'}</span>
          <span className="tracker-title">{tq.q.title}</span>
          <span className="tracker-sub">{tq.st.s === 'ready' ? `Talk to ${giverName(tq.q.giver)}` : progress(tq) ?? tq.q.where}</span>
          <span className="tracker-hint">Tap to switch quest</span>
        </button>
      )}
      <div className="hud-bottom">
        <button className="hud-btn" onClick={() => open('team')}><span>◈</span>Team</button>
        <button className="hud-btn" onClick={() => open('bag')}><span>▣</span>Bag</button>
        <button className="hud-btn" onClick={() => open('dex')}><span>◎</span>Dex</button>
        <button className="hud-btn" onClick={() => open('quests')}><span>✦</span>Quests</button>
      </div>
    </>
  );
}

function giverName(id: string) {
  return ({ bram: 'Uncle Bram', ines: 'Ines (Academy)', holt: 'Warden Holt', oren: 'Oren (Circuit)', odda: 'Odda', pell: 'Pell', vasha: 'Vasha', nim: 'Nim' } as Record<string, string>)[id] ?? id;
}
function progress(tq: NonNullable<ReturnType<typeof trackedQuest>>) {
  const g = tq.q.goal;
  if (g.type === 'win_wild' || g.type === 'capture' || g.type === 'dex') return `${Math.min(tq.st.n, g.n)}/${g.n} · ${tq.q.where}`;
  return null;
}

export function DialogBox() {
  const g = useGame();
  const d = g.dialog;
  useEffect(() => {
    if (!d) return;
    const k = (e: KeyboardEvent) => { if (e.key === ' ' || e.key === 'Enter' || e.key === 'e') { e.preventDefault(); next(); } };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  });
  if (!d) return null;
  const page = d.pages[d.i];
  const last = d.i >= d.pages.length - 1;
  function next() {
    const dd = G.dialog;
    if (!dd) return;
    sfx('click');
    if (dd.i < dd.pages.length - 1) { G.dialog = { ...dd, i: dd.i + 1 }; emit(); return; }
    if (dd.choices) return;
    G.dialog = null;
    emit();
    dd.onEnd?.();
  }
  return (
    <div className="dialog-wrap" onClick={next}>
      <div className="dialog">
        {page.look && <PersonArt id={page.look} className="dialog-portrait" />}
        <div className="dialog-body">
          <div className="dialog-who">{page.who}</div>
          <div className="dialog-text">{page.text}</div>
          {last && d.choices ? (
            <div className="dialog-choices">
              {d.choices.map(c => <button key={c.label} className="btn" onClick={ev => { ev.stopPropagation(); G.dialog = null; emit(); c.run(); }}>{c.label}</button>)}
            </div>
          ) : <div className="dialog-next">{last ? '▪' : '▸'} tap</div>}
        </div>
      </div>
    </div>
  );
}

export function Toasts() {
  const g = useGame();
  return <div className="toasts">{g.toasts.map(t => <div key={t.id} className="toast" style={{ borderColor: t.color ?? '#ffb000' }}>{t.text}</div>)}</div>;
}

export function ZoneBanner() {
  const g = useGame();
  const [, force] = useState(0);
  const b = g.banner;
  useEffect(() => {
    if (!b) return;
    const id = setTimeout(() => { if (G.banner === b) { G.banner = null; force(x => x + 1); emit(); } }, 2600);
    return () => clearTimeout(id);
  }, [b]);
  if (!b) return null;
  const art = artUrl(`zones/${W.zone}`);
  return (
    <div className="zone-banner">
      {art && <img src={art} alt="" className="zone-banner-art" />}
      <div className="zone-banner-title">{b.title}</div>
      <div className="zone-banner-sub">{b.sub}</div>
    </div>
  );
}
