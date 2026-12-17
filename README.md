# ✦ Aetheria RNG

An offline-capable, zero-server **3D WebGL Aura Rolling & Sky-Island Exploration Game** inspired by *Sol's RNG*, built for desktop, tablet, and mobile browsers.

🔗 **Live Game:** [aetheria-rng.ilikecats.workers.dev](https://aetheria-rng.ilikecats.workers.dev)

---

## ✨ Highlights & Latest Features
* **🔮 Aura Fusion & 19 Craftable Gears:** Fuse duplicate high-tier auras and Essence inside **Ignis's Forge** (`⚒ GEARS` / `🔮 FUSION` tabs) to unlock endgame drops up to **THE ARCHITECT (`1 in 25M`)**, or forge **19 hand-mounted 3D gauntlets** (`L-Hand`, `R-Hand`, and `BOTH`) up to **`AETHERIA // OMNIPOTENCE`**.
* **🎛️ Cutscene Filter Dropdown & Auto-Equip Best Toggle:** Pick the exact rarity threshold (`All`, `Uncommon+`, `Rare+`, `Epic+`, `Legendary+`, `Mythic+`, `God Roll+`, `Transcendent`, `New Auras Only`, or `Off`) inside `⚙️` Settings, and toggle **Auto-Equip Best Aura** on or off so you never lose your favorite equipped look while auto-rolling.
* **⏱️ Frame-Rate Independent `deltaTime` Physics & Timers:** Smooth 60/120 Hz movement, jumping, weather particles, and real-second station cooldowns powered by `deltaTime` and `performance.now()` timer tracking.
* **🎬 Tier-Unique Cutscenes & Multi-Chord Synth Audio:** Every high-rarity tier has its own visual & audio signature—**Legendary (`5,000+`)** 4-point star shockwaves, **Mythic (`75,000+`)** dual 8-point celestial stars, **God Roll (`1,000,000+`)** reality-cracking lightning bolts with screen shake, and **Transcendent (`10,000,000+`)** 4-arm galaxy spirals, rotating sacred-geometry polygons, and black-hole singularity implosions.
* **🧬 Dedicated Mutation Index Tabs (`NORMAL | ✨ RADIANT | 🩸 CORRUPTED | 👾 GLITCHED`):** Switch tabs at the top of the Index to view, replay cutscenes for, and re-equip your discovered mutated auras (`5x`, `15x`, and `50x` effective rarities) anytime without losing them when swapping auras.
* **🌅 Dynamic Gradient Sky Dome, Orbiting Sun/Moon & Rim Lighting:** Smoothly interpolates horizon-to-zenith sky gradients through warm orange-purple sunrises/sunsets, crisp daytime blue, and twinkling starry nights with an orbiting 3D sun/moon disc, back-rim character lighting, and glowing ground light pools under every lantern.
* **🎵 Adaptive Procedural Web Audio Music:** Zero-byte synthesized ambient synth pads and arpeggio chimes that dynamically shift harmonies between Day, Starry Night, Rain, Snow, and Starfall (toggleable in `⚙️` Settings and automatically ducking during cutscenes).
* **⚡ Ultra-Lightweight Modular WebGL Engine (`~2.18 MB` Total):** Split into 5 clean modular game files plus local Three.js (`1.25x` pixel-ratio cap, shared geometries/materials, and single-draw-call `THREE.Points` emitters) for instant loading and smooth performance on phones and school laptops.
* **🔒 Tamper-Proof Save Codes (`AE3`):** Auto-saves to `localStorage` with debounced writes and signs exported backup strings (`AE3.<base64>.<hash>`) using a salted FNV-1a checksum to prevent manual save editing.
* **👁️ Clean HUD & Custom Luck Limiter:** Includes a one-tap **`👁️` Hide UI** toggle plus a **`1.00x` -> Max Luck** slider inside Settings so you can dial down luck to farm Common and Uncommon crafting materials.

---

## 🚀 Core Features

### 1. 🌌 80 Auras, Mutations & Signature 3D Silhouettes
* **80 Collectible Auras (`1 in 2` to `1 in 25,000,000`):** Distributed across 8 color-coded rarity tiers (`COMMON`, `UNCOMMON`, `RARE`, `EPIC`, `LEGENDARY`, `MYTHIC`, `GOD ROLL`, `TRANSCENDENT`), including weather-exclusive **Rain**, **Snow**, and **Starfall** auras.
* **Custom 3D Aura Builds:** High-tier auras render unique 3D silhouettes around your hooded/caped avatar—including black holes with spinning accretion disks (*Event Horizon*, *ECLIPSE // 0*), a blazing solar corona (*SOL INVICTUS*), a floating cosmic wireframe pyramid (*THE ARCHITECT*), rotating clock hands (*Chronos*), crimson crescent moons (*Blood Moon*), 6-wing seraphim halos, spinning ground rune rings, and levitation.
* **Rare Aura Mutations:** Any roll can mutate into **`[RADIANT]` (`5x`)**, **`[CORRUPTED]` (`15x`)**, or **`[GLITCHED]` (`50x`)** rarity multipliers—complete with 3D golden/crimson tints and `[GLITCHED]` spatial jitter.
* **Active Aura Equip Perks:** Equipping rarer auras grants gameplay buffs including up to **`+35%` movement speed**, higher jump height, an expanded **Crystal Magnet** radius, and up to **`+30%` Essence gain**.

### 2. 🏝️ 9 Connected Sky Islands & Secret Locations
* **Multi-Island 3D World:** Explore **Main Sanctuary** (featuring 3 Top-Aura Trophy Pedestals around the Summoning Altar), **Ignis's Volcanic Forge Isle**, **Lyra's Crystal Grove Cauldron Isle**, **Void Ruins Isle**, **Sky Shrine Parkour Obby** (`+5:00` Luck), **Frost Obelisk Isle** (`+2:30` Luck), **Star Observatory Isle** (`+500` Essence), and **Celestia Citadel** (`+1` Cosmic Potion).
* **Hidden Void Portal & Architect Vault:** Drop down to the secret under-cliff ledge beneath Void Ruins and enter the hidden Void Portal to reach the floating **Architect Vault** for bonus Heavenly Potions and Essence.
* **📜 12 Dynamic Scaling Stella Quests:** Rotating exploration and roll bounties (Sky Shrine, Void Ruins, Secret Portal, Golden Lucky Chests, Essence Crystals, and rarity milestones) rewarding Essence and **Heavenly Potions (`15x` luck)**.

### 3. ⚒️ 19 Craftable Gears, 8 Aura Fusions & Alchemist Potions
* **19 Hand-Mounted 3D Gauntlets (`L-Hand`, `R-Hand`, and `BOTH`):** Craft and equip glowing 3D gauntlets up to **`AETHERIA // OMNIPOTENCE`** (`+40.0x` Luck, `-65%` Cooldown, `10x` Essence).
* **8 Aura Fusion Recipes:** Combine duplicate Legendaries, Mythics, and God Rolls with Essence inside Ignis's Forge (`🔮 FUSION` tab) to forge rare auras directly.
* **Lyra's Cauldron:** Upgrade permanent **Luck Charm**, **Quick Roll**, and **Essence Siphon** levels, or brew **`2.5x` Elemental Potions** (`+5:00` timer), **`15x` Heavenly Potions**, and **`250x` Cosmic Potions**.

### 4. 📖 Multi-Tab Aura Index & Flex Cards
* **Live Completion Tracker & Sorting:** Displays exact discovery percentage across all 80 auras with permanent `x0` discovery memory after spending auras in the Forge, 4 mutation filter tabs (`NORMAL`, `RADIANT`, `CORRUPTED`, `GLITCHED`), 4 persistent sort modes (**Rarity Sections**, **Color Hue**, **Alphabetical A–Z**, and **Order Added**), cutscene replay buttons, and a 1-tap **Copy Flex Stats Card** button.

---

## 🛠️ Tech Stack & Modular File Structure
100% static client-side web app (`~2.18 MB` total)—runs offline with zero external CDN dependencies:
* `index.html` (`2.6 KB`) — HUD layout, modals, cutscene canvas, and script loader
* `style.css` (`7.7 KB`) — Responsive UI styling, animated tier gradients, and mobile touch controls
* `data.js` (`12.2 KB`) — 80-aura database, 19 craftable gears, weather multipliers, and equip perks
* `main.js` (`~19 KB`) — Roll engine, 8 Aura Fusion recipes, procedural Web Audio synth, cutscene renderer, and `AE3` save system
* `world.js` (`~15 KB`) — `deltaTime` Three.js 3D world, 9 sky islands, day/night sky dome, NPCs, and 3D aura builder
* `three.module.js` (`659 KB`) & `three.core.js` (`1.47 MB`) — Local ES-module Three.js WebGL rendering engine