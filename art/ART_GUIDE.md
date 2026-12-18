# Iron Core — Art Guide (for the image model)

You make the pictures. Claude makes the game. The game picks up every picture
automatically: **save the file with the right name in the right folder, commit, done.**
Anything you haven't drawn yet shows as a simple placeholder robot or person, so
nothing breaks while you work.

## 0. Save tokens — the rules

1. **Read only two files:** this one and `art/ASSET_LIST.md`. Never open `src/`, `legacy/`,
   `scripts/` or any code. You don't need them.
2. **Paste the STYLE block (section 1) once** at the start of a conversation. After that,
   each request is just: `Asset: <file> — <subject from ASSET_LIST>`.
3. **One image per asset. Accept it if it passes the checklist (section 4).** At most
   2 retries. No variations, no "options", no mood boards.
4. **Don't write text back.** No summaries, no docs, no explanations, no edits to
   `ASSET_LIST.md` (it updates itself on every build). Your only output is image files.
5. **Commit in batches of 5–10 images** with a message like `art: 6 scrap fields mechas`.
6. **Work top-down in ASSET_LIST.md: Priority 1 first**, in the order listed.
   Skip anything marked ✅.
7. If you're unsure about one asset, skip it and do the next. Don't ask long questions.

## 1. STYLE block (paste once per conversation)

```
STYLE — Iron Core. Dark industrial fantasy after a world-ending "Sundering".
Painterly, gritty, Diablo-like mood: rusted iron, soot, smoke, oil, warm amber
furnace light against cold storm blue. Heavy readable silhouettes, chunky shapes,
worn hand-welded metal, glowing cores and eyes in the mecha's type color.
Lighting from top-left, soft rim light. Rich but muted palette; glow colors pop.
NO text, NO letters, NO logos, NO UI, NO frames, NO watermarks.
Mecha type colors: fire orange-red, water deep blue/cyan, lightning yellow,
ice pale cyan, earth brown/gold, bio green, steel gunmetal/hazard yellow,
mental violet/pink.
```

Reference for the look: the six cards already in `art/cards/` (hearthling, tideling,
sprouting, rust_husk, feral_grub, scrap_grunt) and `art/zones/ironhaven.webp`.
Attach one of them when you start a new conversation so the style stays consistent.

## 2. What each folder is and how to frame it

| Folder | Used for | Generate at | Framing | Background |
|---|---|---|---|---|
| `characters/` | people on the map + dialog portraits | 1024×1536 | full body, head to feet, 3/4 front view turned slightly **left**, standing, feet at bottom edge | **transparent** (or flat #00FF00) |
| `mechas/` | mechas walking on the map + in battle | 1024×1536 or 1024×1024 | full body, 3/4 front view facing **left-ish**, battle-ready stance, feet visible | **transparent** (or flat #00FF00) |
| `cards/` | collectible card art (dex, starter pick, card view) | 1024×1536 | same mecha as `mechas/`, dynamic pose, full scene behind it | full scene |
| `props/` | trees, rocks, scrap piles… on the map | 1024×1024 | one object, 3/4 top-down (like a Diablo map), its base touching the bottom | **transparent** (or flat #00FF00) |
| `buildings/` | town buildings on the map | 1536×1024 | front of the building, 3/4 top-down, door at the bottom center | **transparent** (or flat #00FF00) |
| `tiles/` | ground textures | 1024×1024 | straight top-down, flat even light, **seamless/tileable**, no objects, no shadows | full texture |
| `backgrounds/` | battle backdrops | 1536×1024 | wide scene, eye-level, empty ground in the lower half, no creatures | full scene |
| `zones/` | big title art when you enter an area | 1536×1024 | wide establishing shot, 3/4 top-down | full scene |

**Transparent background:** ask for "transparent background PNG". If the tool can't,
ask for a **perfectly flat pure green (#00FF00) background with no shadow on it** —
the build removes it automatically. Never use green on the subject itself then.

**The same mecha in `mechas/` and `cards/` must be the same design.** Make the
`mechas/` one first, then attach it when you make the card.

## 3. File names and places

- Exact name from the **File** column of `ASSET_LIST.md`, lowercase, e.g.
  `art/mechas/rust_husk.png`, `art/characters/bram.png`, `art/tiles/scrapfields_ground.png`.
- `.png` is best. `.webp` and `.jpg` also work (never `.jpg` for transparent ones).
- Don't resize, crop or compress. The build does it.
- To replace a picture, just overwrite the same file name.
- A file with a name the game doesn't know shows up as a warning at the top of
  `ASSET_LIST.md` — that means a typo.

## 4. Checklist before saving (5 seconds)

- [ ] Whole subject visible, nothing cut off (feet included for characters/mechas).
- [ ] Background is transparent or flat green where the table says so.
- [ ] No text, letters, numbers, frames or UI anywhere.
- [ ] Reads at small size: squint — can you still tell what it is?
- [ ] Matches the STYLE block (rusty, dark, glowing type color).

## 5. How to see your work in the game

Every push to `main` rebuilds the game on GitHub Pages
(https://fortisross14-pixel.github.io/iron-core/). Open it, and your pictures are in.
`ASSET_LIST.md` is regenerated whenever Claude runs the build; the ✅ marks show
what's done.

## 6. Hand-off notes for later (optional, keep it to one line each)

If something needs Claude's attention (e.g. "player sprite faces right, flip in game?"),
add **one line** at the bottom of this file under *Notes*. Don't write anything else.

### Notes
