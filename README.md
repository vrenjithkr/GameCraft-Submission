# 🏢 Escape the Office

A thrilling, top-down stealth comedy arcade browser game. Clock in, perform the absolute bare minimum of corporate tasks, dodge the boss, and escape before the turnstiles lock at 5:00 PM!

---

## 👥 Contest Team Details
* **Participant/Team Name:** vrenjithkr
* **Team Members:** Renjith K R

---

## 📖 Brief Description
*Escape the Office* is a fast-paced stealth arcade game built using HTML5 Canvas. Players navigate a procedurally populated office layout, complete daily quota tasks (like writing emails, printing NDA documents, or brewing espresso), and manage their stress levels. All the while, the Boss patrols the floor with an adaptive AI, inspecting closets and predicting player routes.

---

## 🎯 Objectives & Rules

### Core Objective:
Complete all quota tasks scattered around the office floor, then sprint to the Security Turnstiles to escape before your **60-second shift** (09:00 AM to 05:00 PM) ends.

### Rules of the Workday:
1. **Dodge the Boss:** Do not enter the Boss's red vision cone. If spotted, the Boss will chase you, and your Stress will skyrocket.
2. **Stress Management:** Running, being near the boss, or failing mini-games raises Stress. Reaching **100% Stress** triggers Executive Burnout (Game Over).
3. **Hiding Spot Inspections:** Enter green closets or bathrooms to fully hide and rapidly decay stress. But beware—at higher difficulty levels, the Boss has a chance to inspect closets!
4. **Coffee Boosts:** Collect and drink coffee boosts to run faster and temporarily shed stress.
5. **CEO Priority Tasks:** Starting at Level 2, completing high-value CEO tasks earns huge scores but alerts the Boss to your exact location.

---

## 🎮 How to Play
1. **Create Profile:** Enter your player name, select a character avatar, and choose your region flag on launch.
2. **Select Role:** Choose from the **Intern** (Panic Dash ability), **Junior Dev** (Bug Report diversion), or **QA Engineer** (Stealth cloak).
3. **Set Difficulty:** Toggle between **Easy** (1.0x score), **Medium** (1.2x score), or **Hard** (1.5x score).
4. **Start Shift:** Click **START SHIFT** and enter the office! Locate glowing task rings on the floor to complete mini-games before time runs out.

---

## ⌨️ Controls
* **Movement:** `WASD` or `Arrow Keys`
* **Sprint:** `Spacebar` (increases speed but builds stress)
* **Crouch:** `C` (slows movement, but reduces detection radius and stress build-up)
* **Interact:** `E` (start tasks, use hiding closets, drink coffee)
* **Special Ability:** `Q` / `F` (triggers role-specific abilities)
* **Pause Menu:** `Escape` / `P`

---

## 📊 Scoring Rules
Scores are calculated dynamically at the end of each shift:
* **Base Task Completion:** `+100 points` per completed task.
* **CEO Priority Task:** `+1000 points` bonus.
* **Task Rarity Modifiers:** Rare (`+500 points`), Epic (`+700 points`), and Legendary (`+1000 points`).
* **Time Bonus:** Up to `+300 points` (awarded for fast completion under 60 seconds).
* **Low Stress Bonus:** `+200 points` if final stress is under 30%.
* **No Detection Bonus:** `+400 points` if you never alert the boss.
* **Perfect Run Bonus:** `+1000 points` (completed under 45s, 0 stress, 0 detection, all tasks done).
* **Difficulty Multiplier:** Easy (`1.0x`), Medium (`1.2x`), and Hard (`1.5x`) applied to the final score.

---

## 🛠️ Technologies Used
* **HTML5 Canvas:** 2D context game rendering pipeline.
* **CSS3:** Custom stylesheet utilizing modern glassmorphism panels, pulse warnings, and layouts.
* **TypeScript:** Strong-typed architecture for engine, entities, managers, and system states.
* **Web Audio API:** Real-time programmatic sound synthesis (footsteps, alerts, failure/victory tunes) with no external audio dependencies.
* **Vite:** High-performance local development build tool.
* **Node.js:** Lightweight server for leaderboard storage.

---

## 🤖 AI Usage Declaration
* **AI Tool Used:** Google DeepMind's Antigravity
* **Purpose:** Brainstorming gameplay progression, structuring collision-detection, organizing adaptive boss scaling paths, designing CSS templates, and drafting local profile storage layers.
* **Participant Validation:** All generated code was reviewed, tested, modified, and validated. No confidential, client, or personal information was entered into the AI tool.

---

## 🚀 Launch Instructions
1. Navigate to the `GameCraft-Submission` directory.
2. Double-click the **`index.html`** file to open and run the game directly in any web browser.
3. *Optional Dev Server:* In the project root, run `npm install` and then `npm run dev` to start the hot-reload server at `http://localhost:3000`.

---

## 🌐 Browsers Tested
* Google Chrome (v120+)
* Mozilla Firefox (v122+)
* Apple Safari (v17+)
* Microsoft Edge (v120+)

---

## ⚠️ Known Limitations
* **Local Storage Isolation:** High Scores and Save Profiles are stored in the browser's local sandbox, meaning progress is slot-isolated per browser.

---

## 📚 Libraries & Asset Credits
* **No External Libraries:** 100% custom game logic and audio synthesis.
* **No External Assets:** No external image, icon, or audio files loaded. All artwork is rendered dynamically on canvas, and UI icons use native emojis.
* **Typography:** *Outfit* and *Inter* imported via Google Fonts.
