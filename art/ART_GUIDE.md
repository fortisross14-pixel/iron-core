# Iron Core — Art Guide (for the art model)

Iron Core is a **3D game seen from above at an angle, in a dark Diablo IV style**, played in the browser.
Claude makes the game. You make the **3D models** and a few **2D pictures**.

The game picks up every file automatically. **Save it with the right name in the right folder and commit. That's all.**
Anything you haven't made yet shows as a placeholder made of simple shapes, so nothing breaks while you work.

## 0. Save tokens — the rules

1. **Read only two files:** this one and `art/ASSET_LIST.md`. Never open `src/`, `legacy/`, `scripts/` or any code.
2. **Paste the STYLE block (section 1) once** per conversation. After that, every request is just
   `Asset: <file> — <subject from ASSET_LIST>`.
3. **Make one version of each asset.** Accept it if it passes the checklist (section 6).
   At most 2 retries. No variations, no options, no mood boards.
4. **Don't write text back.** No summaries, docs or explanations, and no edits to `ASSET_LIST.md`:
   it updates itself on every build. Your only output is files.
5. **Commit in batches**, with a message like `art: 5 scrap fields mechas`.
6. **Work top-down in `ASSET_LIST.md`**, Priority 1 first, skipping anything marked ✅.
7. **Don't optimize.** The build shrinks textures, compresses meshes and cuts backgrounds out by itself.
   Never spend tokens on decimating, resizing or converting files.
8. If you're unsure about an asset, skip it. Don't ask long questions.

## 1. STYLE block (paste once per conversation)

```
STYLE — Iron Core. Dark industrial fantasy after a world-ending "Sundering".
Diablo IV mood: grounded, gritty, realistic proportions, rusted iron, soot, oil,
worn hand-welded plates, rivets, cables. Warm amber furnace light against cold
storm blue. Heavy readable silhouettes, chunky shapes, readable from far above.
Mechas have glowing eyes/core in their type color. NO text, letters or logos.
Mecha type colors: fire orange-red, water deep blue/cyan, lightning yellow,
ice pale cyan, earth brown/gold, bio green, steel gunmetal + hazard yellow,
mental violet/pink.
```

For the look, use the six cards already in `art/cards/` (hearthling, tideling, sprouting, rust_husk, feral_grub, scrap_grunt).
Attach one when you start a conversation.

## 2. How a 3D model gets made

Pick the cheapest route that works for each asset.

### Route A — picture to 3D (mechas, characters; best quality per token)
1. **You make one concept image** of the subject:
   - full body, **3/4 front view**, standing straight (people: arms slightly away from the body, an "A-pose");
   - plain light-grey background, soft even light, no dramatic shadows, nothing cut off;
   - save it as `art/concepts/<id>.png` (the build ignores this folder; it's for the next step).
2. **The image goes through an image-to-3D tool**, which outputs a `.glb`:
   - **TRELLIS.2** (https://github.com/microsoft/TRELLIS.2): free, best quality, needs an NVIDIA GPU (a gaming PC or a rented cloud GPU);
   - or any hosted image-to-3D service the owner has.
3. Save the result as `art/models/<folder>/<id>.glb`. Done.

**A mecha's card and its model must be the same design.** For mechas, the concept image can be the card itself:
make the card first (section 4), then send it to image-to-3D.

### Route B — Blender MCP (buildings, props, fixes)
With **Blender MCP** (https://github.com/ahujasid/blender-mcp) connected, you build or edit in Blender by instruction.
- Use it for **buildings and props**: boxy shapes with exact sizes come out better built than generated.
- Also use it to **fix** a route-A model: wrong scale, wrong facing direction, or merging a rig and animations into one file.
- Export: `File → Export → glTF 2.0`, format **glTF Binary (.glb)**, **+Y Up**, **Apply Modifiers**, include animations if any.
  Leave compression off; the build compresses.

### Route C — free models (props)
**Polyfork** and other **CC0** (public domain) libraries are fine for props such as crates, barrels, rocks and trees.
Use only CC0 models. Add one line per model under *Notes* (section 8): `props/barrel — CC0 — <source link>`.

### Animation (optional)
- **Mechas don't need animation.** The game makes robots stomp, bob and lunge in code.
  If a mecha comes with clips, name them `idle` and `walk`, and they will be used.
- **People:** an un-rigged model works; the game makes it bob and sway.
  For real walking: upload the model to **Mixamo** (free Adobe account) → auto-rig → download "Idle" and "Walking".
  In Blender, merge them into one `.glb` with clips named `idle` and `walk`.
  Do this for the player first; other people can wait.

## 3. 3D model specs

| Folder | What | Real height / size | Triangles (max) | Front faces |
|---|---|---|---|---|
| `art/models/characters/` | people | ≈1.7 m (big NPCs ≈1.9 m) | 20k | +Z |
| `art/models/mechas/` | robots | any; the game scales by type (small 0.9 m to boss 2.6 m) | 25k | +Z |
| `art/models/props/` | trees, rocks, scrap, lamps… | see ASSET_LIST | 5k | any |
| `art/models/buildings/` | town buildings | footprint from ASSET_LIST, in metres | 30k | **+Z = door side** |

- **Format:** `.glb` only (not .gltf, .fbx, .obj or .blend).
- **Scale and position don't need to be exact:** the game sizes each model to its slot and stands it on the ground.
  What matters is **which way it faces** and that **the feet or base are the lowest point**.
- **Facing:** the front of the model looks along **+Z**, which in Blender is **−Y**. That side faces the camera.
- **Materials:** PBR (base color, roughness, metallic). Glowing parts such as eyes, cores, lanterns and windows
  should use an **emissive** color; the game makes them bloom.
- **Textures:** any size; the build shrinks them to 1024 px.
- **File size:** below 20 MB before the build. If the build warns that a file is too big,
  reduce triangles in Blender (Decimate modifier) and re-export.
- **No text or logos** on buildings: the game adds the signs.

## 4. 2D pictures (cards, ground textures, portraits)

| Folder | Used for | Generate at | Framing | Background |
|---|---|---|---|---|
| `art/cards/` | collectible card art (dex, starter pick, fight screen) | 1024×1536 | mecha in a dynamic pose, full scene behind | full scene |
| `art/tiles/` | ground textures in the 3D world | 1024×1024 | straight top-down, flat even light, **seamless/tileable**, no objects, no shadows | full texture |
| `art/characters/` | dialog portraits | 1024×1536 | head and shoulders to full body, 3/4 view | **transparent** (or flat #00FF00) |
| `art/backgrounds/` | fight screen backdrops | 1536×1024 | wide scene, eye-level, empty ground in the lower half | full scene |
| `art/zones/` | title art when entering an area | 1536×1024 | wide establishing shot | full scene |

- `.png` is best; `.webp` and `.jpg` also work (never `.jpg` for transparent ones).
- **Transparent background:** if your tool can't do one, use a **perfectly flat pure green (#00FF00)** background.
  The build removes it. Don't use that green on the subject.

## 5. File names

- Use the exact path from the **File** column of `ASSET_LIST.md`, lowercase:
  `art/models/mechas/rust_husk.glb`, `art/models/characters/bram.glb`, `art/cards/rust_husk.png`.
- To replace something, overwrite the same file name.
- A file whose name the game doesn't know shows as a ⚠️ warning at the top of `ASSET_LIST.md`. That means a typo.

## 6. Checklist before saving (10 seconds)

- [ ] **3D:** one object, `.glb`, front faces +Z, feet or base at the bottom, no floor plane or backdrop in the file.
- [ ] **3D:** reads from above: chunky silhouette, glowing parts set as emissive.
- [ ] **2D:** whole subject visible, nothing cut off; correct background type.
- [ ] No text, letters, numbers, frames or UI anywhere.
- [ ] Matches the STYLE block: rusty, dark, glowing type color.

## 7. Seeing your work in the game

Each build processes the `art/` folder and ticks off `ASSET_LIST.md`.
Each push to `main` rebuilds the live game at https://fortisross14-pixel.github.io/iron-core/.
To check locally (optional): `npm install`, then `npm run dev`, then open the link it prints.

## 8. Notes (one line each, only if Claude needs to act)

Example: `models/mechas/tideling faces backwards — please rotate in game`. Nothing else goes here.

### Notes
