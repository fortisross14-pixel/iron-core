import { useState } from 'react';
import { G, emit, hasSave, loadGame, newGame, S } from '../game/store';
import { enterZone } from '../world/runtime';
import { MechaArt, TypeBadge } from './Art';
import { artUrl } from '../engine/assets';
import { MODELS } from '../data/models';
import { sfx } from '../engine/audio';

function start() {
  const s = S();
  G.screen = 'world';
  enterZone(s.zone, Math.floor(s.x), Math.floor(s.y));
}

export function TitleScreen() {
  const bg = artUrl('zones/ironhaven');
  return (
    <div className="title" style={bg ? { backgroundImage: `linear-gradient(180deg, rgba(5,4,5,.35), rgba(5,4,5,.92)), url(${bg})` } : undefined}>
      <div className="title-inner">
        <div className="logo">IRON<span>CORE</span></div>
        <div className="tagline">Bind wild mechas. Fight collectors. Win the Circuit.</div>
        <div className="title-btns">
          {hasSave() && <button className="btn btn-primary big" onClick={() => { sfx('click'); if (loadGame()) start(); }}>Continue</button>}
          <button className={`btn big ${hasSave() ? '' : 'btn-primary'}`} onClick={() => { sfx('click'); G.screen = 'intro'; emit(); }}>New game</button>
        </div>
      </div>
    </div>
  );
}

const INTRO = [
  'Forty years after the Sundering, the old machines still walk.',
  'Operators bind wild mechas, train them, and fight in the circuits.',
  'In Ironhaven, your Uncle Bram has finished three cores. One is yours.',
];

export function IntroScreen() {
  const [i, setI] = useState(0);
  const bg = artUrl('zones/ironhaven');
  return (
    <div className="title intro" onClick={() => { sfx('click'); if (i < INTRO.length - 1) setI(i + 1); else { G.screen = 'starter'; emit(); } }}
      style={bg ? { backgroundImage: `linear-gradient(180deg, rgba(5,4,5,.55), rgba(5,4,5,.95)), url(${bg})` } : undefined}>
      <div className="intro-text" key={i}>{INTRO[i]}</div>
      <div className="dialog-next">tap ▸</div>
    </div>
  );
}

const STARTERS = ['hearthling', 'tideling', 'sprouting'];

export function StarterScreen() {
  const [pick, setPick] = useState<string | null>(null);
  const [name, setName] = useState('');
  return (
    <div className="title starter">
      <div className="starter-head">
        <div className="dialog-who">Uncle Bram</div>
        <div className="intro-small">Pick one. It will grow with you.</div>
      </div>
      <div className="starter-row">
        {STARTERS.map(id => {
          const m = MODELS[id];
          return (
            <button key={id} className={`starter-card ${pick === id ? 'on' : ''}`} onClick={() => { sfx('click'); setPick(id); }}>
              <MechaArt sp={id} kind="card" className="starter-img" />
              <div className="starter-name">{m.surname}</div>
              <TypeBadge type={m.type} />
              <div className="muted small">{m.role}</div>
            </button>
          );
        })}
      </div>
      <div className="starter-foot">
        <input className="name-input" placeholder="Your name" maxLength={14} value={name} onChange={e => setName(e.target.value)} />
        <button className="btn btn-primary big" disabled={!pick} onClick={() => { sfx('levelup'); newGame(name.trim(), pick!); start(); }}>
          {pick ? `Take ${MODELS[pick].surname}` : 'Choose a mecha'}
        </button>
      </div>
    </div>
  );
}

export function EndingScreen() {
  const s = S();
  const caught = Object.values(s.dex).filter(v => v === 'caught').length;
  const bg = artUrl('zones/voltspire');
  return (
    <div className="title" style={bg ? { backgroundImage: `linear-gradient(180deg, rgba(5,4,5,.4), rgba(5,4,5,.95)), url(${bg})` } : undefined}>
      <div className="title-inner">
        <div className="logo small">CHAPTER I<span>COMPLETE</span></div>
        <div className="tagline">{s.name}, registered Operator of the MFC.</div>
        <div className="ending-stats">
          <div><b>{caught}</b><span>species</span></div>
          <div><b>{Math.max(...s.party.map(m => m.level))}</b><span>top level</span></div>
          <div><b>{Math.round(s.time / 60)}</b><span>minutes</span></div>
        </div>
        <div className="muted">Emberbold, Thornwell and the MFC tower are next. Keep exploring meanwhile.</div>
        <button className="btn btn-primary big" onClick={() => { G.screen = 'world'; emit(); }}>Keep playing</button>
      </div>
    </div>
  );
}
