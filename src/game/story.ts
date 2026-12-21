/**
 * What people say and what happens when you touch things in the world.
 * Lines are short on purpose: one idea per page.
 */
import { G, S, emit, say, toast, startQuest, turnInQuest, setFlag, addItem, addCredits, healParty, saveGame, markSeen, questEvent, addMecha, type DialogPage } from './store';
import { QUESTS } from '../data/quests';
import { TOURNAMENTS } from '../data/tournaments';
import { W, removeEnt, dropLoot, enterZone, type Ent } from '../world/runtime';
import { makeMecha, alive, healFull, mechaName, species, maxHp, maxEnergy } from './mecha';
import { createBattle } from './battle';
import { ITEMS, type ItemId } from '../data/items';
import { sfx, setAmbient } from '../engine/audio';
import type { BuildingDef } from '../data/world';
import { ZONES } from '../data/world';

const p = (who: string, text: string, look?: string): DialogPage => ({ who, text, look });

// ------------------------------------------------------------ markers over heads
export function npcMarker(id: string): '!' | '?' | null {
  const s = G.save;
  if (!s) return null;
  for (const q of Object.values(QUESTS)) {
    if (q.giver !== id) continue;
    const st = s.quests[q.id];
    if (st?.s === 'ready') return '?';
  }
  const offers: Record<string, string> = { odda: 'q_grubs', pell: 'q_crate', vasha: 'q_spark', nim: 'q_dex', oren: s.flags.chapter1_done ? 'q_ash' : 'q_circuit', ols: 'q_vents', dara: 'q_coolant', tobb: 'q_cart', pip: 'q_dex16' };
  const q = offers[id];
  if (q && !s.quests[q] && (!EARLY_SIDE.includes(id) || sideOpen())) return '!';
  return null;
}

/** Ironhaven's side jobs open once Bram's second mission (First Bind) is done */
const EARLY_SIDE = ['odda', 'pell', 'vasha', 'nim'];
function sideOpen() { const s = S(); return s.quests.q_bind?.s === 'done' || !!s.flags.chapter1_done; }

function offerOrTurnIn(id: string, offer: string | null, intro: DialogPage[], offerLines: DialogPage[], doneLines: DialogPage[], idle: DialogPage[]) {
  const s = S();
  const ready = Object.values(QUESTS).find(q => q.giver === id && s.quests[q.id]?.s === 'ready');
  if (ready) { say(doneLines, { onEnd: () => turnInQuest(ready.id) }); return; }
  if (offer && !s.quests[offer] && EARLY_SIDE.includes(id) && !sideOpen()) {
    say([{ ...idle[0], text: 'Bind your second mecha first, then come see me. I might have work.' }]); return;
  }
  if (offer && !s.quests[offer]) { say([...intro, ...offerLines], { onEnd: () => startQuest(offer) }); return; }
  say(idle);
}

// ------------------------------------------------------------ talking
export function talk(id: string) {
  const s = S();
  const q = (k: string) => s.quests[k]?.s;
  switch (id) {
    case 'bram': {
      const B = (t: string) => p('Uncle Bram', t, 'bram');
      if (!s.flags.met_bram) return say([
        B(`There you are, ${s.name}. Big day.`),
        B('The Foundry needs Operators. You’re ready.'),
        B('Three frames on the benches. Pick one. It’s yours.'),
      ], { onEnd: () => { setFlag('met_bram'); saveGame(); emit(); } });
      if (!s.flags.has_starter) return say([B('Not without a mecha, kid.'), B('Pick one on the benches. Click it to see its card.')]);
      // Bram always patches the team up
      const hurt = s.party.some(m => m.hp < maxHp(m) || m.status || m.energy < maxEnergy(m));
      if (hurt) { healParty(); sfx('heal'); toast('Bram repaired and recharged your team', '#7fd04b'); }
      if (q('q_fields') === 'ready') return say([B('Three down. Not bad.'), B('Take these Bind Cores. Weaken a wild one, then throw.')], { onEnd: () => turnInQuest('q_fields') });
      if (q('q_bind') === 'ready') return say([B('Your first bind! The core hums when it trusts you.'), B('Now: the Foundry Cup at the Academy. Win it.')], { onEnd: () => turnInQuest('q_bind') });
      if (q('q_fields') === 'active') return say([B(hurt ? 'Bolts tightened. Good as new.' : 'Scrap Fields are east, out the door and along the road.'), B('Beat three wild ones. Come back alive.')]);
      if (q('q_bind') === 'active') return say([B(hurt ? 'There. All patched up.' : 'Hit it till it’s weak. Then a Bind Core.'), B('Low HP, better odds.')]);
      return say([B(hurt ? 'There. Team’s good as new.' : 'Come by any time. I’ll patch them up.'), B('The rack by the wall swaps your team.')]);
    }
    case 'ines': {
      const I = (t: string) => p('Registrar Ines', t, 'ines');
      if (q('q_cup') === 'ready') return say([I('Foundry Cup champion. Warden Holt will open the gate.'), I('Here is your Gate Pass.')], { onEnd: () => turnInQuest('q_cup') });
      return say([I('The Foundry Cup: three rounds, up to three mechas.'), I('Enter at the Academy door.')]);
    }
    case 'holt': {
      const H = (t: string) => p('Warden Holt', t, 'holt');
      if (!s.flags.gate_pass) return say([H('Smelter’s Gate is shut.'), H('Win the Foundry Cup, then we talk.')]);
      if (q('q_tyrant') === 'ready') return say([H('The Tyrant is scrap? Ha.'), H('Voltspire’s Circuit is waiting for you.')], { onEnd: () => turnInQuest('q_tyrant') });
      if (q('q_tyrant') === 'active') return say([H('A pass. Fine. The gate is open.'), H('Something feral sits on the Storm Road bridge.'), H('Break it, and Voltspire is yours.')]);
      return say([H('Gate’s open. Mind the storms.')]);
    }
    case 'odda':
      return offerOrTurnIn('odda', 'q_grubs',
        [p('Odda', 'Feral Grubs are chewing my seedlings.', 'odda')],
        [p('Odda', 'Beat four of them in the Scrap Fields?', 'odda')],
        [p('Odda', 'The rows are quiet again. Thank you!', 'odda')],
        [p('Odda', 'Grow what was broken. My mother said that.', 'odda')]);
    case 'pell':
      return offerOrTurnIn('pell', 'q_crate',
        [p('Pell', 'Lost a crate off my cart. Far north-east of the Fields.', 'pell')],
        [p('Pell', 'Bring it back and I’ll make it worth it.', 'pell')],
        [p('Pell', 'My crate! Here, your cut.', 'pell')],
        [p('Pell', 'Buy low, sell to the Industrials.', 'pell')]);
    case 'vasha':
      return offerOrTurnIn('vasha', 'q_spark',
        [p('Vasha', 'I study storm cores.', 'vasha')],
        [p('Vasha', 'Catch me any Lightning mecha. Just to scan it.', 'vasha')],
        [p('Vasha', 'Beautiful readings. Take some cells.', 'vasha')],
        [p('Vasha', 'Lightning beats Water and Mental. Earth eats it.', 'vasha')]);
    case 'nim':
      return offerOrTurnIn('nim', 'q_dex',
        [p('Nim', 'I have SIX species. Bet you don’t!', 'nim')],
        [p('Nim', 'Own eight different ones and I’ll trade you.', 'nim')],
        [p('Nim', 'Eight?! Fine. My best cores.', 'nim')],
        [p('Nim', 'Rare ones hide deeper in the wilds.', 'nim')]);
    case 'oren': {
      const O = (t: string) => p('Oren Vale', t, 'oren');
      if (s.flags.chapter1_done) {
        if (!s.quests.q_ash) return say([O('Ferals are surging in the east, around Emberbold.'), O('The MFC wants a registered Operator there. You.'), O('The Ash Road starts at the east gate.')], { onEnd: () => startQuest('q_ash') });
        return say([O('Emberbold is east, through the Cinder Pass.'), O('Report to Forgemaster Rhea.')]);
      }
      if (!s.quests.q_circuit) return say([O('Win the Circuit, and the MFC will register you.'), O('Enter at The Circuit doors.')], { onEnd: () => startQuest('q_circuit') });
      if (q('q_circuit') === 'ready') return say([O('Champion of the Storm Circuit.'), O('Your MFC papers. The world opens now.')], { onEnd: () => { turnInQuest('q_circuit'); G.screen = 'ending'; emit(); } });
      return say([O('Three rounds. Three mechas. No mercy.')]);
    }
    case 'scout': {
      const D = (t: string) => p('Dane', t, 'scout');
      if (!s.flags.chapter1_done) return say([D('The Ash Road is closed to unregistered Operators.'), D('Win the Circuit first.')]);
      return say([D('Road’s open. The Cinder Pass runs east to Emberbold.'), D('Ferals out there run hot. Bring Repair Kits.')]);
    }
    case 'rhea': {
      const R = (t: string) => p('Forgemaster Rhea', t, 'rhea');
      if (q('q_ash') === 'ready') return say([
        R('So Voltspire sent a kid. Good. Kids don’t scare.'),
        R('The ferals come from below. From the Magmaworks.'),
        R('I open the deep gate only for Forge Cup champions.'),
      ], { onEnd: () => turnInQuest('q_ash') });
      if (q('q_heart') === 'ready') return say([
        R('The Heart has gone quiet. You did that.'),
        R('That colossus was older than the Sundering.'),
        R('Something under the world is waking. The MFC must hear this.'),
      ], { onEnd: () => { turnInQuest('q_heart'); G.screen = 'ending'; emit(); } });
      if (!s.flags.forge_pass) return say([R('The deep gate stays shut.'), R('Win the Forge Cup at the Arena first.')]);
      if (q('q_heart') === 'active') return say([R('The gate is open. Go down.'), R('Whatever drives the ferals sits at the bottom.')]);
      return say([R('The forges burn steady again.'), R('Thornwell’s growers sent word. They need Operators too.')]);
    }
    case 'kiln': {
      const K = (t: string) => p('Registrar Kiln', t, 'kiln');
      if (q('q_forgecup') === 'ready') return say([K('Forge Cup champion! Rhea will want to see this.'), K('Here: your deep gate pass.')], { onEnd: () => turnInQuest('q_forgecup') });
      return say([K('The Forge Cup: three rounds, up to three mechas.'), K('Enter at the Forge Arena.')]);
    }
    case 'ols':
      return offerOrTurnIn('ols', 'q_vents',
        [p('Ols', 'The vents in the Cinder Pass are crawling with ferals.', 'ols')],
        [p('Ols', 'Thin them out? Five should do.', 'ols')],
        [p('Ols', 'Steam’s flowing again. Take these cells.', 'ols')],
        [p('Ols', 'Fire mechas love the vents. Water ones hate them.', 'ols')]);
    case 'dara':
      return offerOrTurnIn('dara', 'q_coolant',
        [p('Dara', 'My coolant lines keep boiling dry.', 'dara')],
        [p('Dara', 'Bind any Ice mecha. There are cold pockets in the Pass.', 'dara')],
        [p('Dara', 'A cold core! Here, a Flow Disk. Fit it to a mecha.', 'dara')],
        [p('Dara', 'Ice beats Earth and Bio. Fire melts it.', 'dara')]);
    case 'tobb':
      return offerOrTurnIn('tobb', 'q_cart',
        [p('Tobb', 'Lost my ore cart in the Pass. Past the lava river.', 'tobb')],
        [p('Tobb', 'Far north-east. Find it and I’ll pay well.', 'tobb')],
        [p('Tobb', 'My cart! Not even scratched. Here.', 'tobb')],
        [p('Tobb', 'Iron in, steel out. That’s Emberbold.', 'tobb')]);
    case 'pip':
      return offerOrTurnIn('pip', 'q_dex16',
        [p('Pip', 'Nim says you’re good. I have FOURTEEN species.', 'pip')],
        [p('Pip', 'Own sixteen and you get my best stuff.', 'pip')],
        [p('Pip', 'Sixteen?! Nim was right. Take them.', 'pip')],
        [p('Pip', 'The Magmaworks has rare ones. Super hot ones.', 'pip')]);
    case 'sela': return say([p('Sela', 'Nature’s Own keep gardens inside their workshops.', 'sela'), p('Sela', 'Bio and Earth frames. We fight when the groves burn.', 'sela')]);
    case 'yuna': return say([p('Yuna', 'Elementalists follow fire, tide and ice.', 'yuna'), p('Yuna', 'The storm decides.', 'yuna')]);
    case 'brask': return say([p('Brask', 'Industrials built these cities. Steel ships on time.', 'brask'), p('Brask', 'Our hall stores mechas. Use it.', 'brask')]);
  }
}

// ------------------------------------------------------------ the starter
export function pickStarter(sp: string) {
  const s = S();
  if (s.party.length) return;
  const m = makeMecha(sp, 5);
  addMecha(m);
  s.dex[sp] = 'caught';
  for (const pd of ZONES.workshop.pedestals ?? []) { markSeen(pd.sp); removeEnt('ped_' + pd.sp); }
  setFlag('has_starter');
  G.overlay = null;
  sfx('levelup');
  const B = (t: string) => p('Uncle Bram', t, 'bram');
  say([
    B(`${species(m).surname}. Good pick.`),
    B('First job: the Scrap Fields, east of town.'),
    B('Beat three wild mechas. Then come back here.'),
  ], { onEnd: () => { startQuest('q_fields', true); saveGame(); emit(); } });
}

// ------------------------------------------------------------ buildings
export function enterBuilding(b: BuildingDef) {
  sfx('open');
  switch (b.action) {
    case 'home':
      healParty(); sfx('heal');
      say([p('Home', 'You rest a while. Your team is repaired and fully charged.')]);
      saveGame();
      return;
    case 'clinic':
      healParty(); sfx('heal');
      say([W.zone === 'emberbold' ? p('Ember Clinic', 'Forge-heated repair bay. HP and energy fully restored.') : p('Pylon Clinic', 'Storm-charged repair bay. HP and energy fully restored.')]);
      saveGame();
      return;
    case 'shop': G.overlay = { kind: 'shop', premium: W.zone === 'voltspire' || W.zone === 'emberbold' }; emit(); return;
    case 'storage':
      G.overlay = { kind: 'storage' }; emit(); return;
    case 'enter':
      if (b.to) { G.tRound = 0; enterZone(b.to, b.tx ?? ZONES[b.to].start[0], b.ty ?? ZONES[b.to].start[1]); }
      return;
    case 'tournament': {
      const t = Object.values(TOURNAMENTS).find(x => x.host === b.id);
      if (t) { G.overlay = { kind: 'tournament', id: t.id }; emit(); }
      return;
    }
    default:
      if (b.id === 'foundry') say([p('Foundry', 'The line roars. Half the village works in there.')]);
      else say([p(b.label, 'The doors are shut today.')]);
  }
}

// ------------------------------------------------------------ battles
function teamFrom(list: { sp: string; lv: number }[]) {
  return list.map(t => { markSeen(t.sp); return makeMecha(t.sp, t.lv); });
}

function lose() {
  const s = S();
  const lost = Math.floor(s.credits * 0.1);
  s.credits -= lost;
  healParty();
  sfx('lose');
  G.screen = 'world';
  enterZone(s.respawn.zone, s.respawn.x, s.respawn.y);
  say([p('…', `Your team was wrecked. You wake up back in town.${lost ? ` Lost ${lost} cr.` : ''}`)]);
}

function finishBattle() {
  G.battle = null;
  G.screen = 'world';
  setAmbient(ZONES[W.zone].kind === 'town' ? 'town' : 'wild');
  saveGame();
  emit();
}

export function startWild(e: Extract<Ent, { kind: 'wild' }>) {
  const s = S();
  if (!s.party.some(alive)) return;
  const foe = makeMecha(e.sp, e.lv);
  markSeen(e.sp);
  sfx('encounter');
  G.battle = {
    battle: createBattle('wild', `Wild ${species(foe).surname}`, s.party, [foe]),
    wildEntityId: e.id,
    onEnd: (r) => {
      if (r === 'win' || r === 'capture') {
        removeEnt(e.id);
        if (r === 'win') {
          questEvent({ kind: 'wild_win', species: e.sp, zone: W.zone });
          const cr = 6 + e.lv * 4;
          // Diablo-style drop on the ground
          const roll = Math.random();
          const item: ItemId | undefined = roll < 0.12 ? 'repair_kit' : roll < 0.2 ? 'bind_core' : roll < 0.26 ? 'battery' : undefined;
          dropLoot(e.x, e.y, undefined, cr);
          if (item) dropLoot(e.x + 0.4, e.y + 0.2, item);
        }
        if (r === 'capture') {
          const m = G.battle!.battle.captured!;
          const where = addMecha(m);
          toast(`${mechaName(m)} joined your ${where === 'party' ? 'team' : 'storage'}!`, '#ffd24a');
        }
        W.player.safe = 1;
      } else if (r === 'run') {
        e.calm = 5; W.player.safe = 2;
      } else { finishBattle(); lose(); return; }
      finishBattle();
    },
  };
  G.screen = 'battle';
  setAmbient('battle');
  emit();
}

export function startCollector(e: Extract<Ent, { kind: 'collector' }>) {
  const s = S();
  const d = e.def;
  if (e.noticed < 0) { say([p(d.name, d.lose, d.id)]); return; }
  say([p(`${d.name} · ${d.title}`, d.hello, d.id)], {
    onEnd: () => {
      sfx('encounter');
      G.battle = {
        battle: createBattle('collector', d.name, s.party, teamFrom(d.team)),
        foe: { name: d.name, title: d.title, look: d.id, id: d.id },
        onEnd: (r) => {
          if (r === 'win') {
            s.flags['col_' + d.id] = true;
            e.noticed = -1;
            addCredits(d.reward);
            toast(`Beat ${d.name}! +${d.reward} cr`, '#ffd24a');
            finishBattle();
            say([p(d.name, d.lose, d.id)]);
          } else { finishBattle(); lose(); }
        },
      };
      G.screen = 'battle'; setAmbient('battle'); emit();
    },
  });
}

export function startBoss(e: Extract<Ent, { kind: 'boss' }>) {
  const s = S();
  const d = e.def;
  say([p(d.name, d.hello)], {
    onEnd: () => {
      sfx('encounter');
      G.battle = {
        battle: createBattle('boss', d.name, s.party, teamFrom(d.team)),
        foe: { name: d.name, title: 'Feral war-frame' },
        onEnd: (r) => {
          if (r === 'win') {
            removeEnt(e.id);
            W.shake = 1;
            setFlag(d.flag);
            addCredits(250);
            dropLoot(e.x, e.y, 'revive_spark');
            finishBattle();
            say([p('…', 'The Tyrant’s core gutters out. The bridge is clear.')]);
          } else { finishBattle(); lose(); }
        },
      };
      G.screen = 'battle'; setAmbient('battle'); emit();
    },
  });
}

// ------------------------------------------------------------ tournament
export function runTournament(id: string, round = 0) {
  const s = S();
  const t = TOURNAMENTS[id];
  const team = s.party.filter(alive).slice(0, t.teamSize);
  if (!team.length) return;
  s.party.forEach(healFull);
  const foe = t.rounds[round];
  const roundName = ['Quarter-final', 'Semi-final', 'Final'][round] ?? `Round ${round + 1}`;
  G.overlay = null;
  sfx('encounter');
  G.battle = {
    battle: createBattle('tournament', `${t.name} · ${roundName}`, team, teamFrom(foe.team)),
    foe: { name: foe.name, title: foe.title, look: foe.id, id: foe.id },
    onEnd: (r) => {
      s.party.forEach(healFull);
      if (r === 'win') {
        if (round + 1 < t.rounds.length) {
          finishBattle();
          G.overlay = { kind: 'tournament', id }; G.tRound = round + 1; emit();
          toast(`${roundName} won!`, '#ffd24a');
          return;
        }
        const first = !s.flags[t.flag];
        const cr = first ? t.reward : t.repeatReward;
        addCredits(cr);
        if (first) for (const [it, n] of Object.entries(t.rewardItems ?? {})) addItem(it as ItemId, n);
        finishBattle();
        sfx('win');
        if (first) setFlag(t.flag);
        G.tRound = 0;
        say([p(t.name, `CHAMPION! +${cr} cr${first ? ' and a trophy' : ''}.`)]);
      } else {
        finishBattle();
        G.tRound = 0;
        say([p(t.name, `Knocked out in the ${roundName}. Train and try again.`)]);
      }
    },
  };
  G.screen = 'battle'; setAmbient('battle'); emit();
}

// ------------------------------------------------------------ world interactions
export function interact(e: Ent | null, door: { x: number; y: number } | null) {
  if (door) {
    const map = W.map!;
    const d = map.doors.find(x => x.x === door.x && x.y === door.y);
    if (d) enterBuilding(d.b);
    return;
  }
  if (!e) return;
  switch (e.kind) {
    case 'npc': talk(e.id); break;
    case 'pedestal':
      if (!S().flags.met_bram) { talk('bram'); break; }
      G.overlay = { kind: 'card', species: e.sp, mecha: makeMecha(e.sp, 5), pick: true }; emit();
      break;
    case 'station':
      if (e.def.action === 'storage') { G.overlay = { kind: 'storage' }; emit(); }
      break;
    case 'collector': startCollector(e); break;
    case 'boss': startBoss(e); break;
    case 'wild': startWild(e); break;
    case 'search': {
      const s = S();
      s.flags['srch_' + e.def.id] = true;
      removeEnt(e.id);
      sfx('pickup');
      const l = e.def.loot;
      if (e.def.questFlag) { setFlag(e.def.questFlag); say([p('Found it', 'Pell’s crate, stamped and sealed. Take it back to Ironhaven.')]); }
      if (l.item) { addItem(l.item as ItemId, l.n ?? 1); toast(`Found ${l.n ?? 1}× ${ITEMS[l.item as ItemId].name}`, '#ffd24a'); }
      if (l.credits) { addCredits(l.credits); toast(`Found ${l.credits} cr`, '#ffd24a'); }
      saveGame(); emit();
      break;
    }
    case 'loot': {
      removeEnt(e.id);
      sfx('pickup');
      if (e.item) { addItem(e.item); toast(`+1 ${ITEMS[e.item].name}`, ITEMS[e.item].color); }
      if (e.credits) { addCredits(e.credits); toast(`+${e.credits} cr`, '#ffd24a'); }
      emit();
      break;
    }
  }
}
