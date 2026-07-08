# Clean Your Room! — Game Spec

> A frantic tidy-up game. Mom is knocking on your door. Fling the mess into the
> right container before she gets in — but everything is floppy and physics-y,
> so nothing goes where you want on the first try.

---

## 1. Concept

You are staring at a messy bedroom floor covered in clothes, trash, and random
junk. **Mom is knocking on the door.** A countdown/door-progress bar is filling
up. You have to grab each item and drag-throw it into the correct container
before she opens the door:

| Container | Accepts |
|---|---|
| 🧺 **Laundry basket** | Clothes (shirts, socks, pants) |
| 🗑️ **Trash can** | Trash (wrappers, cans, paper) |
| 📚 **Shelf** | Random things (books, toys, gadgets) |

The twist: items are **ragdoll / physics objects**. When you grab and throw one,
it flops, spins, tumbles, and can bounce back out of a container or knock other
items around. Clean-up is never clean.

**Win:** All items sorted into the correct containers before the timer fills.
**Lose:** Timer fills (door opens) while mess is still on the floor.

---

## 2. Tech Stack

- **Engine:** Phaser 3 (latest v3.x)
- **Physics:** Matter.js (built into Phaser, `physics: { default: 'matter' }`)
  — gives us the floppy ragdoll drag/throw feel.
- **Language:** Plain JavaScript (ES modules or a single bundled file).
- **Run target:** A local web project. `index.html` + `main.js`, served with any
  static server (e.g. `npx serve`). No build step required to start.

### Suggested project layout
```
Harold!/
├── index.html
├── src/
│   ├── main.js          # Phaser game config + scene registration
│   ├── scenes/
│   │   ├── BootScene.js  # loads assets
│   │   ├── GameScene.js  # the room, items, containers, physics
│   │   └── UIScene.js    # timer bar, score, win/lose overlay
│   └── objects/
│       ├── Item.js       # a draggable physics item + its category
│       └── Bin.js        # a container (laundry / trash / shelf) + sensor zone
└── assets/
    └── placeholders/     # placeholder art (see §5)
```

---

## 3. Core Requirements

### Gameplay
- **R1.** Three fixed containers on screen: laundry basket, trash can, shelf.
- **R2.** Each item has a category: `clothes`, `trash`, or `random`.
- **R3.** Player drags an item with the pointer; on release the item keeps its
  throw velocity (Matter.js drag with a mouse/pointer constraint), so it can be
  flung. Items are ragdoll-floppy — they rotate and tumble freely.
- **R4.** An item counts as "sorted" only when it comes to rest **inside the
  correct container's sensor zone**. Wrong container = not sorted (item can rest
  there but doesn't count, or is rejected — see milestone notes).
- **R5.** Items collide with each other, the floor, walls, and container rims —
  so a bad throw can knock things loose again.
- **R6.** A countdown represents Mom reaching the door (the "door progress bar").
  When it reaches full, the round ends.

### Win / Lose
- **R7.** **Win** when every item is resting in its correct container before the
  timer fills.
- **R8.** **Lose** when the timer fills while ≥1 item is still unsorted.
- **R9.** End state shows a result screen (win or lose) with a **Restart** button.

### Feel / UX
- **R10.** Clear visual feedback when an item lands in the correct container
  (flash / particle / checkmark) vs. wrong container (shake / red flash).
- **R11.** A live "X of N cleaned" counter and the door/timer bar are always
  visible.
- **R12.** Runs at 60fps on desktop; playable with mouse (touch is a nice-to-have).

### Non-goals (for now)
- No multiple rooms/levels beyond difficulty tuning.
- No accounts, saving, or online leaderboards.
- No real pixel art yet — placeholders only (art gets swapped in later).

---

## 4. Milestones

Each milestone is **independently playable** — you can open it in the browser and
do something fun. Later milestones build on earlier ones.

### 🥇 Milestone 1 — "Physics Sandbox" (playable toy)
**Goal:** Prove the core feel: floppy items you can grab and throw into bins.

Includes:
- Phaser + Matter.js project boots to a room with a floor and walls.
- The three containers rendered as placeholder shapes with **sensor zones**.
- ~6–8 placeholder items spawned on the floor, each tagged with a category.
- **Drag-and-throw with ragdoll physics** (pointer constraint; items tumble,
  bounce, collide with each other and the container rims).
- Console-logs (or on-screen debug text) when an item settles inside a
  container, and whether it's the *correct* one for that item's category.

**Playable experience:** A physics playground — pick up junk and chuck it at the
laundry basket, trash can, and shelf. No timer, no win/lose yet. Just juicy,
frustrating-in-a-fun-way throwing. This is the "is the core fun?" checkpoint.

---

### 🥈 Milestone 2 — "The Full Round" (real game loop)
**Goal:** Turn the sandbox into a beat-the-clock game with win/lose.

Adds:
- **Mom's door timer:** a progress bar that fills over a set duration (e.g. 45s).
- **Sorting logic (R4):** items only count when resting in the *correct*
  container; a live **"cleaned X / N"** counter.
- **Win state** (all sorted before timer fills) and **Lose state** (timer fills
  first), each with a result overlay + **Restart** button (R7–R9).
- Basic feedback (R10): green flash / tick on correct placement, red flash on
  wrong container.
- A fixed starting mess (same set of items each round) so difficulty is tunable.

**Playable experience:** A complete, replayable mini-game. Knock-knock, timer
starts, scramble to sort everything before Mom walks in. Clear win and lose
screens. This is the "is it a real game?" checkpoint.

---

### 🥉 Milestone 3 — "Juice & Panic" (polish + difficulty)
**Goal:** Make it feel alive and tense, and give it replay value.

Adds:
- **Mom presence:** knocking sound + escalating door animation/rattle as the
  timer fills; muffled "Almost done in there?" style callouts at thresholds.
- **Difficulty ramp:** more items, tighter timer, and/or **items that fall out**
  of a container if you overfill or throw too hard (leaning into the ragdoll
  chaos).
- **Scoring:** points for speed and accuracy; combo bonus for a clean streak;
  penalty for wrong-bin (ties to the "wrong-bin" feel).
- **Full juice (R10):** particle bursts, screen shake on the door slam, sound
  effects for pickups/drops/success/fail, a start menu, and a restart flow.
- Optional: a short "Mom opens the door" reaction cutscene on win vs lose.

**Playable experience:** The finished feel — tense, funny, and satisfying, with a
score to beat and a reason to hit replay. This is the "is it shippable?"
checkpoint.

---

## 5. Placeholder Art Plan

No pixel art yet. Every visual is a **labeled placeholder** built from Phaser
`Graphics` / simple colored rectangles + text, loaded through a single
`assetKey → placeholder` map so real pixel art can be dropped in later **without
touching game logic**. Each art slot below is a named key you'll later point at a
real sprite.

| Asset key | Placeholder | Category / role |
|---|---|---|
| `item_shirt`, `item_socks`, `item_pants` | colored rect + label | clothes → laundry |
| `item_wrapper`, `item_can`, `item_paper` | colored rect + label | trash → trash can |
| `item_book`, `item_toy`, `item_gadget` | colored rect + label | random → shelf |
| `bin_laundry` | tall rounded rect, "LAUNDRY" | clothes container |
| `bin_trash` | cylinder-ish rect, "TRASH" | trash container |
| `bin_shelf` | wide flat rect, "SHELF" | random container |
| `bg_room` | flat color / grid floor | room background |
| `mom_door` | rectangle + progress fill | timer / Mom's door |

**Swap-in rule:** when real assets arrive, we only change the loader in
`BootScene` (`this.load.image(key, path)`) and the placeholder generator gets
removed — no gameplay code changes. Categories, sizes, and physics bodies stay
keyed to these names.

> Art sourcing note: you said you'll provide pixel art later, so no external
> links are included here. When you drop assets in `assets/`, we map them onto
> the keys above.

---

## 6. Open Questions / Decisions Deferred

- Exact round length and item count per difficulty (tune during Milestone 2–3).
- Touch/mobile support (desktop-first; revisit after Milestone 3).
- Whether wrong-bin items get *rejected* (bounce out) or just *don't count*
  (decide by feel in Milestone 2).
