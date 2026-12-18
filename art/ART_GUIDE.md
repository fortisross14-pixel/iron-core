# Iron Core — Art Guide (for the art model)

Iron Core is a **3D game seen from above at an angle, in a dark Diablo-like style**, played in the browser.
Claude makes the game. You make the **3D models, as short Blender Python scripts**, plus a few **2D pictures**.

You never open Blender and never upload 3D files. You **commit a `.py` script**. Each build runs it in Blender,
exports a low-poly model, puts it in the game, and saves a **preview picture** for you to check.
Anything you haven't made yet shows as a simple placeholder, so nothing breaks while you work.

## 0. Save tokens — the rules

1. **Read only:** this file, `art/ASSET_LIST.md`, `art/blender/ironkit.py` (once) and the example
   `art/blender/mechas/hearthling.py`. Never open `src/`, `scripts/`, `legacy/` or other code.
2. **Paste the STYLE block (section 1) once** per conversation.
3. **One script per model, kept short (about 20–60 lines).** At most 2 fixes per model after seeing its preview.
   No variations or options.
4. **Don't write text back.** No summaries, docs or explanations, and no edits to `ASSET_LIST.md`
   (the build rewrites it). Your only output is files.
5. **Commit in batches** of 3–6 models, e.g. `art: scrap fields mechas`.
   After the build (≈3 min), check `ASSET_LIST.md`: its Build column shows ✅ with triangles and a preview link, or ❌ with the error.
6. **Work top-down in `ASSET_LIST.md`**, Priority 1 first, skipping ✅.
7. If you're unsure about an asset, skip it. Don't ask long questions.

## 1. STYLE block (paste once per conversation)

```
STYLE — Iron Core. Dark industrial fantasy after a world-ending "Sundering".
LOW-POLY 3D: chunky faceted shapes, few big readable forms, seen from above.
Rusted iron, soot, oil, worn plates, rivets, pipes, exhausts. Warm amber
furnace light vs cold storm blue. Strong silhouettes: oversized heads/
shoulders/fists, short legs. Every mecha has GLOWING eyes/core/vents in its
type color. Mecha type colors: fire orange-red, water deep blue/cyan,
lightning yellow, ice pale cyan, earth brown/gold, bio green, steel gunmetal
+ hazard yellow, mental violet/pink. No text or logos.
```

Look at the six cards in `art/cards/` for each mecha's design. **The model must match its card when one exists.**

## 2. A model script

File: `art/blender/<folder>/<id>.py`, with the folder and id from the File column of `ASSET_LIST.md`.

```python
from ironkit import *

RUST = metal('#b4522a'); DARK = metal('#3a3330', rough=0.7); FIRE = glow('#ff8a2a')

body = joint('body', (0, 0, 0.62))
ball(0.36, at=(0, 0, 0.78), mat=RUST, parent=body, scale=(1, 0.85, 0.95), detail=2)
ball(0.04, at=(0.08, -0.265, 1.15), mat=FIRE, parent=body, mirror=True)     # two eyes

for s, n in ((1, 'legR'), (-1, 'legL')):
    leg = joint(n, (0.16 * s, 0, 0.42))
    box((0.18, 0.2, 0.3), at=(0.16 * s, 0, 0.2), mat=RUST, parent=leg, bevel=0.02)
```

**Rules**
- **Blender coordinates, in metres:** Z is up, feet or base at Z=0, the **front faces −Y**
  (what Blender's Front view shows). Use absolute positions for everything.
- The game sizes each model to its slot, so exact height doesn't matter. Proportions and silhouette do.
- **Joints = free animation.** Attach parts to joints named `legL`/`legR` (any `leg…`), `armL`/`armR` (any `arm…`),
  `head` and `body`. The game swings legs and arms from the joint point, turns the head and bobs the body.
  Put each joint where the hip, shoulder or neck is. Parent `head` and the arms to `body`.
  Four-legged mechas use four `leg…` joints. Props and buildings need no joints.
- Glowing parts (eyes, cores, vents, lanterns, windows) use `glow()`. The game makes them bloom.
- Don't clear the scene, export, save or add lights or cameras: the build does all that.
- Plain `bpy` code is allowed for anything ironkit can't do (e.g. a custom mesh with `from_pydata`).

**ironkit cheat sheet** (all take `at=(x, y, z)`, `rot=(deg x, y, z)`, `mat=`, `parent=`, and `mirror=True` for a copy at −x)

| Call | Makes |
|---|---|
| `metal('#hex', rough=0.55)` / `matte('#hex')` / `glow('#hex', strength=4)` | materials |
| `joint('legL', (x, y, z), parent=None)` | animation joint |
| `box((sx, sy, sz), …, bevel=0.02)` | box (bevel = chamfered edges) |
| `cyl(r, h, …, r2=None, sides=8)` | upright cylinder; `r2` = top radius (tapered) |
| `cone(r, h, …)` | cone pointing up |
| `ball(r, …, scale=(x, y, z), detail=1)` | faceted sphere / egg / dome |
| `torus(r, tube, …)` | ring, lying flat (`rot=(90, 0, 0)` stands it up) |
| `wedge((sx, sy, sz), …)` | ramp or roof prism (high at the back) |
| `gem(r, …, scale=…)` | crystal |

## 3. Budgets and sizes

| Folder | Triangle budget | Notes |
|---|---|---|
| `mechas/` | ≤ 4,000 | Hard limit per model. Prioritize silhouette, joints and visible armor details. |
| `characters/` | ≤ 3,000 | ≈1.7 m human; coat, goggles or hat give personality; joints legL/legR/armL/armR/head/body |
| `props/` | ≤ 1,500 | base on the ground |
| `buildings/` | ≤ 6,000 | footprint (x × y metres) from ASSET_LIST, door centred on the front (−Y) side, no sign text (the game adds signs) |

The build reports triangles. Treat a mecha budget warning as a request to simplify the model before committing. Aim for the same visible detail on characters within their own budget.

## 4. Checking your work

After each build:
- **`art/ASSET_LIST.md`:** ✅ means the model is in the game; ❌ shows the Python error and the line.
- **Preview picture** at `art/previews/<folder>/<id>.jpg` (linked from the Build column): the model from the game's camera angle.
  Check the silhouette, that the front faces you, and that the glow is visible.
- **The game itself:** https://fortisross14-pixel.github.io/iron-core/

## 5. 2D pictures (cards, ground textures, portraits)

| Folder | Used for | Generate at | Framing | Background |
|---|---|---|---|---|
| `art/cards/` | collectible card art (dex, starter pick, fight screen) | 1024×1536 | mecha in a dynamic pose, full scene behind | full scene |
| `art/tiles/` | ground textures in the 3D world | 1024×1024 | straight top-down, flat even light, **seamless**, no objects or shadows | full texture |
| `art/characters/` | dialog portraits | 1024×1536 | head and shoulders to full body | **transparent** (or flat #00FF00) |
| `art/backgrounds/` | fight backdrops | 1536×1024 | wide scene, eye-level, empty ground in the lower half | full scene |
| `art/zones/` | title art when entering an area | 1536×1024 | wide establishing shot | full scene |

Save files as `.png`. The build resizes them and removes flat green backgrounds. No text in any picture.

## 6. Optional: Blender MCP (live, on a computer with Blender)

If the owner has Blender and **Blender MCP** (https://github.com/ahujasid/blender-mcp) running, you can try a script live.
Send it with the `execute_blender_code` tool, starting with:

```python
import sys; sys.path.insert(0, r'<repo>/art/blender'); import importlib, ironkit; importlib.reload(ironkit)
import bpy
for o in list(bpy.data.objects): bpy.data.objects.remove(o)   # clear the scene
```

Then look at it with `get_viewport_screenshot`. When it's right, **commit the same script** to
`art/blender/<folder>/<id>.py`. The script in the repo is what the game uses.
A model you shaped by hand in Blender can instead be exported (`File → Export → glTF Binary`, +Y Up)
to `art/models/<folder>/<id>.glb`. A hand-made file wins over a script.

## 7. Notes (one line each, only if Claude needs to act)

Example: `mechas/tideling — needs a swim animation instead of walking`. Nothing else goes here.

### Notes
