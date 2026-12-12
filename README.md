# ✦ Aetheria RNG

An offline-capable, zero-server **3D WebGL Aura Rolling & Sky-Island Exploration Game** inspired by *Sol's RNG*, built for desktop, tablet, and mobile browsers.

🔗 **Live Game:** [aetheria-rng.ilikecats.workers.dev](https://aetheria-rng.ilikecats.workers.dev)

---

## ✨ Highlights & Latest Features
* **🌅 Dynamic Gradient Sky Dome, Orbiting Sun/Moon & Rim Lighting:** Smoothly interpolates horizon-to-zenith sky gradients through warm orange-purple sunrises/sunsets, crisp daytime blue, and twinkling starry nights with an orbiting 3D sun/moon disc, back-rim character lighting, and glowing ground light pools under every lantern.
* **🎵 Adaptive Procedural Web Audio Music:** Zero-byte synthesized ambient synth pads and arpeggio chimes that dynamically shift harmonies between Day, Starry Night, Rain, Snow, and Starfall (toggleable in `⚙️` Settings and automatically ducking during cutscenes).
* **⚡ 60 FPS Mobile WebGL Engine:** Built with shared/cached Three.js geometries and materials, a `1.25x` pixel-ratio cap, single-draw-call `THREE.Points` particle emitters, and zero per-frame vector allocations for smooth performance on phones and school laptops.
* **🔒 Tamper-Proof Save Codes (`AE3`):** Auto-saves to `localStorage` with debounced writes and signs exported backup strings (`AE3.<base64>.<hash>`) using a salted FNV-1a checksum to prevent manual save editing.
* **👁️ Clean HUD & Custom Luck Limiter:** Includes a one-tap **`👁️` Hide UI** toggle (keeping `ROLL AURA` and `HEAVENLY` usable in full-screen view) plus a **`1.00x` -> Max Luck** slider inside Settings so you can dial down luck to farm Common and Uncommon crafting materials.

---

## 🚀 Core Features

### 1. 🌌 60 Auras, Mutations & Signature 3D Silhouettes
* **60 Collectible Auras (`1 in 2` to `1 in 25,000,000`):** Distributed across 8 rarity tiers (`COMMON`, `UNCOMMON`, `RARE`, `EPIC`, `LEGENDARY`, `MYTHIC`, `GOD ROLL`, `TRANSCENDENT`), including weather-exclusive **Snow** and **Starfall** auras.
* **Custom 3D Aura Builds:** High-tier auras render unique 3D silhouettes around your hooded/caped avatar—including black holes with spinning accretion disks (*Event Horizon*, *ECLIPSE // 0*), rotating clock hands (*Chronos*), crimson crescent moons (*Blood Moon*), 6-wing seraphim halos, spinning ground rune rings, and levitation.
* **Rare Aura Mutations:** Any roll can mutate into **`[RADIANT]` (`5x`)**, **`[CORRUPTED]` (`15x`)**, or **`[GLITCHED]` (`50x`)** rarity multipliers.
* **Active Aura Equip Perks:** Equipping rarer auras grants gameplay buffs including up to **`+35%` movement speed**, higher jump height, an expanded **Crystal Magnet** radius, and up to **`+30%` Essence gain**.
* **Sol's RNG-Style Cutscenes:** Full-screen 4-point star and rotating light-ray reveal cutscenes with synthesized Web Audio risers and a customizable `ALL / MYTHIC+ / OFF` cutscene filter.

### 2. 🏝️ 5 Connected Sky Islands & Secret Locations
* **Multi-Island 3D World:** Explore **Main Sanctuary** (featuring 3 Top-Aura Trophy Pedestals around the Summoning Altar), **Ignis's Volcanic Forge Isle**, **Lyra's Crystal Grove Cauldron Isle**, **Void Ruins Isle**, and the **Sky Shrine Parkour Obby** (`+15` luck rolls).
* **Hidden Void Portal & Architect Vault:** Drop down to the secret under-cliff ledge beneath Void Ruins and enter the hidden Void Portal to reach the floating **Architect Vault** for bonus Heavenly Potions and Essence.
* **📜 12 Dynamic Scaling Stella Quests:** Rotating exploration and roll bounties (Sky Shrine, Void Ruins, Secret Portal, Golden Lucky Chests, Essence Crystals, and rarity milestones) rewarding Essence and **Heavenly Potions (`15x` luck)**.

### 3. ⚒️ 14 Craftable Gears & Alchemist Upgrades
* **14 Hand-Mounted 3D Gauntlets (`L-Hand`, `R-Hand`, and `BOTH`):** Craft and equip glowing 3D gauntlets—including weather-exclusive recipes (*Frostweave Bracer*, *Starlight Gauntlet*, *Leviathan Heart*, *Architect's Conduit*)—up to **`AETHERIA // OMNIPOTENCE`** (`+40.0x` Luck, `-65%` Cooldown, `10x` Essence).
* **Lyra's Cauldron:** Upgrade permanent **Luck Charm**, **Quick Roll**, and **Essence Siphon** levels, or brew **`2.5x` Elemental Potions** (dynamically scaled at `max(120, floor(essence / 4))`).

### 4. 📖 Rarity-Sectioned Aura Index
* **Live Completion Tracker & Sorting:** Displays exact discovery percentage (`INDEX (81.7%)`) with permanent `x0` discovery memory after spending auras in the Forge, plus 4 sort modes (**Rarity Sections**, **Color Hue**, **Alphabetical A–Z**, and **Order Added**) and cutscene replay buttons.

---

## 🛠️ Tech Stack & File Structure
100% static client-side web app—runs offline with zero external CDN dependencies:
* `index.html` — Complete UI, CSS, 60-aura database, 14 gears, procedural Web Audio synthesizer, and Three.js game loop
* `three.module.js` & `three.core.js` — Local ES-module Three.js WebGL rendering engine
