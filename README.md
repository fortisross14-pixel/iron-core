# Iron Core

A dark industrial monster-collecting RPG: explore a 3D world seen from above (Diablo IV
style, Three.js), bind wild mechas, train them in turn-based fights, beat rival collectors
and win tournaments. Every model is a placeholder until the art model delivers the real one.

**Play:** https://fortisross14-pixel.github.io/iron-core/ (rebuilds on every push to `main`)

**Controls:** tap or click to walk (hold to keep walking). Tap people, mechas, glints and
doors to interact. WASD / arrows also work on a keyboard; mouse wheel zooms. Phone and
laptop both supported. Settings → Graphics (low/medium/high) and World view (3D/2D fallback).

## Chapter 1 (what's in the game now)

| Area | What happens |
|---|---|
| **Ironhaven** (town) | Pick a starter from Uncle Bram. Home heals, Workshop stores mechas, Market sells cores and kits, the Academy runs the **Foundry Cup**. |
| **Scrap Fields** (wild, LV 2–7) | Wild mechas roam. 3 rival collectors. Searchable scrap piles, Pell's lost crate. Warden Holt guards the gate east. |
| **Storm Road** (wild, LV 7–12) | Lightning wilds, 3 collectors, the **Rust Tyrant** boss on the bridge. |
| **Voltspire** (town) | Clinic, Spire Market, faction houses, the **Storm Circuit** tournament. Winning it ends Chapter 1. |

Main quests: Into the Fields → First Bind → Foundry Cup → Rust Tyrant → Storm Circuit.
Side quests: Grub Problem, Lost Cargo, Spark Hunt, Collector's Pride.

## For the art model (ChatGPT)

Read **`art/ART_GUIDE.md`**, then work through **`art/ASSET_LIST.md`**. 3D models are short
Blender Python scripts in `art/blender/<folder>/<id>.py` (helpers in `art/blender/ironkit.py`);
the build runs Blender, puts the low-poly model in the game and saves a preview to
`art/previews/`. Pictures go in `art/<folder>/<id>.png`. Nothing else to edit.

## For Claude (code)

```
npm install
npm run dev      # converts /art, then starts Vite
npm run build    # art + typecheck + production build (CI does this)
```

```
art/                 source art from the art model (+ ART_GUIDE.md, ASSET_LIST.md)
art/blender/         model scripts (+ ironkit.py helpers); art/models/ = optional hand-made .glb
scripts/art.ts       art pipeline: pictures -> cleaned webp; Blender scripts -> .glb + preview
                     (scripts/blender_build.py, needs `blender` on PATH; CI installs it);
                     .glb -> optimized; writes manifest.json; rewrites ASSET_LIST.md
src/data/            content: models.ts (99 mechas), moves, items, world.ts (zones, people,
                     spawns), quests, tournaments, artHooks.ts (per-mecha art direction)
src/game/            rules: mecha.ts (stats/XP), battle.ts (turn engine), store.ts (save,
                     quests), story.ts (dialog, encounters, tournaments)
src/world/           mapgen.ts (zone maps + pathfinding), runtime.ts (movement, wild AI),
                     draw.ts (2D fallback renderer), WorldView.tsx (input, picks 3D or 2D)
src/world3d/         Scene3D.ts (Three.js world: camera, lights, fog, bloom, particles),
                     placeholders.ts (primitive mechas/people/props/buildings),
                     models.ts (loads + fits .glb models, plays idle/walk clips)
src/engine/          assets.ts (art manifest + placeholder SVGs), audio.ts (synth SFX)
src/ui/              React screens: battle, HUD, dialog, menus, title
.claude/skills/      vendored game-dev skills (Apache-2.0, see LICENSE/NOTICE there)
legacy/v1/           the previous text-based version (lore reference, not built)
```

Every art key (e.g. `models/mechas/hearthling`, `cards/hearthling`) falls back to a
generated placeholder when missing, so art can arrive in any order. Save data lives in the browser (`localStorage`).
