/**
 * STORY EXPANSION — scenes added by the world expansion.
 *
 * MERGE: this object is mixed into STORY_SCENES. See INTEGRATION.md — two
 * lines in data/story.ts:
 *     import { STORY_EXPANSION_SCENES } from './storyExpansion';
 *     Object.assign(STORY_SCENES, STORY_EXPANSION_SCENES);
 *
 * The keystone is `world_opens`: it auto-fires at Voltspire square the first
 * time you return there after winning the Apex Cup (flag `halloran_defeated`),
 * and it is what actually unlocks the mid-game belt of cities. It also sets
 * the legacy `voltspire_amateur_won` flag that the original Emberbold /
 * Hollowmere place gates were waiting on, so those existing places reveal too.
 *
 * Speakers are restricted to the existing Speaker union
 * (narrator / player / grove_keeper / elemental_chief / industrial_clerk / …).
 */

import type { Scene } from './story';

export const STORY_EXPANSION_SCENES: Record<string, Scene> = {
  // ============================================================
  // THE WORLD OPENS — fires at Voltspire square after the Apex Cup
  // ============================================================
  world_opens: {
    id: 'world_opens',
    trigger: {
      locationId: 'volt_square',
      requireFlags: ['halloran_defeated'],
      forbidFlags: ['world_opened'],
      oncePerFlag: 'world_opened',
    },
    lines: [
      { speaker: 'narrator', text: 'You come back through Voltspire square with the Apex Cup still warm in your hands. Word travels faster than you do. People you\'ve never met nod as you pass.' },
      { speaker: 'narrator', text: 'A courier in three faction colors at once — neutral, MFC-sealed — is waiting by the pylons. She hands you a folded map and a registry slip.' },
      { speaker: 'industrial_clerk', text: 'Apex champion. That makes you a regional name. The roads open to regional names.' },
      { speaker: 'industrial_clerk', text: 'Emberbold, on the volcanic shelf. Thornwell, in the Heartwood. Cairnmark — careful there, it\'s a war zone with a quarry in it. Rimefall, up on the ice. And Hollowmere. The capital. The MFC.' },
      { speaker: 'industrial_clerk', text: 'Make your name in the towns. Then go to the MFC Tower and sit the Official Test. That\'s the only door to the tiers above amateur.' },
      { speaker: 'player', text: '…All of them. At once.' },
      { speaker: 'industrial_clerk', text: 'All of them at once. That\'s what "open" means. Go where you like. Just don\'t expect the towns to go easy on a Voltspire champion.' },
      { speaker: 'narrator', text: 'The map unfolds bigger than you expected. The world just got much, much larger.' },
    ],
    effects: [
      { kind: 'setFlag', flag: 'world_opened' },
      { kind: 'setFlag', flag: 'voltspire_amateur_won' }, // back-compat for original Emberbold/Hollowmere gates
      { kind: 'unlockCity', cityId: 'emberbold' },
      { kind: 'unlockCity', cityId: 'thornwell' },
      { kind: 'unlockCity', cityId: 'cairnmark' },
      { kind: 'unlockCity', cityId: 'rimefall' },
      { kind: 'unlockCity', cityId: 'hollowmere' },
    ],
  },

  // ============================================================
  // ARRIVAL FLAVOR — one per new city
  // ============================================================
  thornwell_arrive: {
    id: 'thornwell_arrive',
    trigger: { locationId: 'thorn_square', requireFlags: ['world_opened'], forbidFlags: ['thornwell_arrived'], oncePerFlag: 'thornwell_arrived' },
    lines: [
      { speaker: 'narrator', text: 'The road ends under a tree the size of a foundry. Thornwell isn\'t built so much as grown — the streets are roots, the houses are hollows.' },
      { speaker: 'grove_keeper', text: 'You smell of engine oil and other people\'s tournaments. That\'s alright. Most who come here do.' },
      { speaker: 'grove_keeper', text: 'The frames in our groves heal as fast as you can hurt them. If you fight here, you\'ll learn to finish things. Or you\'ll learn to leave.' },
    ],
  },
  cairnmark_arrive: {
    id: 'cairnmark_arrive',
    trigger: { locationId: 'cairn_square', requireFlags: ['world_opened'], forbidFlags: ['cairnmark_arrived'], oncePerFlag: 'cairnmark_arrived' },
    lines: [
      { speaker: 'narrator', text: 'Cairnmark is a wound in a mountain. Below you, Industrial cranes strip the rare alloy. Above you, a green terrace nobody has surrendered in two generations.' },
      { speaker: 'narrator', text: 'You\'re standing on the line between them. Everyone in town can see which way you lean before you say a word.' },
      { speaker: 'industrial_clerk', text: 'Pick a side or pick neither. Just know the quarry remembers.' },
    ],
  },
  rimefall_arrive: {
    id: 'rimefall_arrive',
    trigger: { locationId: 'rime_square', requireFlags: ['world_opened'], forbidFlags: ['rimefall_arrived'], oncePerFlag: 'rimefall_arrived' },
    lines: [
      { speaker: 'narrator', text: 'The town smells of woodsmoke and quenched steel. The Elementalist caravans are in, pitched on blue ice that creaks under everything.' },
      { speaker: 'elemental_chief', text: 'A Voltspire name comes north. Good. The Convergence has been dull this season.' },
      { speaker: 'elemental_chief', text: 'We don\'t fight under the MFC seal here. We fight the old way, on the open ice. If the storm decides you\'re worthy, fight in the Convergence. If not, the slopes will teach you cheaper.' },
    ],
  },
  emberbold_arrive: {
    id: 'emberbold_arrive',
    trigger: { locationId: 'ember_square', requireFlags: ['world_opened'], forbidFlags: ['emberbold_arrived'], oncePerFlag: 'emberbold_arrived' },
    lines: [
      { speaker: 'narrator', text: 'Emberbold rises out of black rock, half its buildings carved into old lava tubes. The heat hits you like a wall, then becomes ordinary.' },
      { speaker: 'narrator', text: 'Out past the wall, the ash plains are empty for miles. The locals say a Magma Drake keeps them that way. They say it like a warning and a dare at once.' },
    ],
  },
  hollowmere_arrive: {
    id: 'hollowmere_arrive',
    trigger: { locationId: 'holl_square', requireFlags: ['world_opened'], forbidFlags: ['hollowmere_capital_seen'], oncePerFlag: 'hollowmere_capital_seen' },
    lines: [
      { speaker: 'narrator', text: 'Hollowmere wraps a bay so deep the ships seem to float on the sky. At the harbor mouth, the MFC Tower stands over all of it like a lighthouse that watches back.' },
      { speaker: 'narrator', text: 'This is the capital. This is where names become records. The Official Test is inside that tower — the only door to every tier above amateur.' },
    ],
  },

  // ============================================================
  // AURALIS — arrival (after Pro Test) + Elite hint
  // ============================================================
  auralis_arrive: {
    id: 'auralis_arrive',
    trigger: { locationId: 'aura_square', requireFlags: ['pro_test_passed'], forbidFlags: ['auralis_arrived'], oncePerFlag: 'auralis_arrived' },
    lines: [
      { speaker: 'narrator', text: 'Auralis is the quietest place you have ever stood. Glass towers, swept concrete, and a hum at the edge of hearing that you feel more than you hear.' },
      { speaker: 'industrial_clerk', text: 'Professional. Welcome to the Institute\'s city. We don\'t study fighting here. We study what fighting is for.' },
      { speaker: 'industrial_clerk', text: 'The frames in the labs bypass armor entirely. Tank builds win nothing. If you want the Vault — and the Oracle-Frame they say still sleeps in it — win the Quiet Open first. Then sit the Elite Test back at the Tower.' },
    ],
  },

  // ============================================================
  // SALTGILL — arrival + the Sovereign hint after Maro is beaten
  // ============================================================
  saltgill_arrive: {
    id: 'saltgill_arrive',
    trigger: { locationId: 'salt_dock', requireFlags: ['official_test_passed'], forbidFlags: ['saltgill_arrived'], oncePerFlag: 'saltgill_arrived' },
    lines: [
      { speaker: 'narrator', text: 'The cove is half-drowned and mostly silent. Sunk boats, gulls, salt. One window lit up the hill.' },
      { speaker: 'narrator', text: 'The maps don\'t name this place. The Registrar did. "Someone there might be worth your time, if you\'ve got the spine for it."' },
    ],
  },
  saltgill_sovereign: {
    id: 'saltgill_sovereign',
    trigger: { locationId: 'salt_dock', requireFlags: ['saltgill_maro_beaten'], forbidFlags: ['saltgill_sovereign_hint'], oncePerFlag: 'saltgill_sovereign_hint' },
    lines: [
      { speaker: 'narrator', text: 'Maro walks you down to the water without a word and points at the deepest channel. Something pale and enormous turns over below the surface and is gone.' },
      { speaker: 'narrator', text: '"The Tidepools are yours now," he says. "She\'s down there. She won\'t come to you. Go find her — and if she lets you, bring her home."' },
      { speaker: 'narrator', text: 'The Tide Sovereign hunts the Tidepools. Fight your way down and she may, eventually, surface. (Capture her like any wild frame — win, then choose to keep.)' },
    ],
  },
};
