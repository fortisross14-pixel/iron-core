import { useState } from 'react';
import { G, emit, hasSave, loadGame, newGame, S, startQuest, trackQuest } from '../game/store';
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

/** Name your Operator, then wake up in Uncle Bram's workshop. */
export function StarterScreen() {
  const [name, setName] = useState('');
  const go = () => { sfx('click'); newGame(name.trim()); start(); };
  return (
    <div className="title starter">
      <div className="starter-head">
        <div className="dialog-who">Operator registry</div>
        <div className="intro-small">What do they call you?</div>
      </div>
      <div className="starter-foot">
        <input className="name-input" placeholder="Your name" maxLength={14} value={name} autoFocus
          onChange={e => setName(e.target.value)} onKeyDown={e => { if (e.key === 'Enter') go(); }} />
        <button className="btn btn-primary big" onClick={go}>Begin</button>
      </div>
    </div>
  );
}

export function EndingScreen() {
  const s = S();
  const caught = Object.values(s.dex).filter(v => v === 'caught').length;
  const two = !!s.flags.chapter2_done;
  const bg = artUrl(two ? 'zones/emberbold' : 'zones/voltspire');
  return (
    <div className="title" style={bg ? { backgroundImage: `linear-gradient(180deg, rgba(5,4,5,.4), rgba(5,4,5,.95)), url(${bg})` } : undefined}>
      <div className="title-inner">
        <div className="logo small">{two ? 'CHAPTER II' : 'CHAPTER I'}<span>COMPLETE</span></div>
        <div className="tagline">{s.name}, registered Operator of the MFC.</div>
        <div className="ending-stats">
          <div><b>{caught}</b><span>species</span></div>
          <div><b>{Math.max(...s.party.map(m => m.level))}</b><span>top level</span></div>
          <div><b>{Math.round(s.time / 60)}</b><span>minutes</span></div>
        </div>
        <div className="muted">{two ? 'Thornwell and the MFC Tower are next. Keep exploring meanwhile.' : 'Chapter II: the Ash Road east of Voltspire leads to Emberbold.'}</div>
        <button className="btn btn-primary big" onClick={() => {
          G.screen = 'world';
          // Chapter II starts right away: Oren's brief becomes the followed quest
          if (!two && !s.quests.q_ash) { startQuest('q_ash'); trackQuest('q_ash'); }
          emit();
        }}>{two ? 'Keep playing' : 'Begin Chapter II'}</button>
      </div>
    </div>
  );
}
