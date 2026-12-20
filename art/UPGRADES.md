# Model upgrades — round 1

Only rewrite the scripts listed here. Same file, same id, same rules as `ART_GUIDE.md`
(triangle budgets, joints, glowing eyes/core). Check each against its preview in `art/previews/`.
Tick the box when its new preview looks right.

## Why these
- **People all share one body.** Same height, same coat, same pose: only colours differ.
  Brask and Holt are identical. People need their own **silhouettes** (height, build, coat length, headgear, one prop).
- **Some mechas are near-copies** of another one, and the box-head template repeats a lot.
- **Starters and the champion's ace** are seen most and should be the best models in the game.

## People (art/blender/characters/)

- [x] `player.py` — the hero, seen all game. Long coat that flares below the knee, backpack with 2–3 small glowing bind cores, goggles pushed up on the forehead, slightly lighter skin tones so the face reads at night.
- [x] `bram.py` — Uncle Bram, the mentor. Broad and heavy (big build), thick grey beard, leather apron over the coat, giant wrench across his back, rolled sleeves.
- [x] `holt.py` — Warden Holt, guards the gate. Tall, armoured shoulder plates, round helmet with a visor slit, a ring of big keys and a lantern on the belt.
- [x] `brask.py` — Brask, foundry worker. Short and wide, welding mask flipped up, oversized glowing gauntlets, no coat: heavy work vest.
- [x] `t_kess.py` — Kess, your rival. Slim, asymmetric hooded jacket with one long tail, magenta glowing trim, a bind core on a chain at the hip.
- [x] `t_lio.py` — Lio, Circuit Champion. Tallest person in the game, short cape, crown-like visor with a yellow glow, gold shoulder plates.
- [x] `nim.py` — Nim, a kid: about 1.2 m tall (shorter legs, bigger head), oversized cap, small backpack.
- [x] `odda.py` — Odda, grower: short and round, wide straw-like hat, a basket of green sprouts.
- [x] `vasha.py` — Vasha, engineer: tool belt with glowing tools, one mechanical arm.
- [x] `oren.py` — Oren, steward: long formal coat to the ankles, high collar, clipboard.

All other people: give each **one** distinct thing (hat shape, coat length, height ±10 %, a carried prop) so no two read alike from above.

## Mechas (art/blender/mechas/)

- [x] `hearthling.py` — fire starter, the most-seen mecha. Rounder body, two short chimney vents on the shoulders with glowing tips, big friendly eyes, glowing furnace grille on the belly. Cute but sturdy.
- [x] `voltlord.py` — the champion's ace, the final fight of Chapter 1. Make it the most impressive mecha so far: tall, crown of 5 copper coils with glowing tips, long fin-like shoulder plates, glowing chest core, digitigrade legs.
- [x] `thunder_owl.py` — too close to `sparkfly`. Make it a perched owl: round face disc with two big glowing eyes, wings folded, stormcloud tail feathers, bigger than sparkfly.
- [x] `storm_cur.py` — identical to `conduit_pup`. Make it a lean wolf: longer legs, coil spikes down the back, open jaw with a spark inside.
- [ ] `stone_jack.py` — box-head again. Body made of stacked rock slabs, moss in the cracks, one huge stone fist.
- [ ] `arc_marauder.py` — box-head again. Hunched raider, two arc-blade arms with glowing edges, small head sunk between the shoulders.
- [ ] `rockwarden.py` — box-head again. A walking wall: giant shield plate on the front, short stubby legs, eyes peeking over the top.
- [ ] `steel_boar.py` — the boss's mecha. Bigger tusks, armoured back plates like a ridge, glowing nostrils.

## When done
Commit 3–6 at a time. After each build (~3 min), open the new previews and compare them to this list.
