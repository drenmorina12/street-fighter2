# Street Fighter 2 JS Clone

This is a browser-based 2D fighting game inspired by Street Fighter II. The game is built entirely using **vanilla JavaScript**, **HTML**, and **CSS**, and features a custom engine with modular architecture and OOP patterns.

---

## 🕹️ Features

- ✅ Two playable characters: **Ryu** and **Ken**
- ✅ Controller & keyboard support
- ✅ Fully animated basic attacks:
  - Light, Medium, and Heavy Punch
  - Light, Medium, and Heavy Kick
- ✅ Jumping (vertical and diagonal), with six jump attacks
- ✅ Crouching, with six crouch attacks
- ✅ High and low blocking (hold back)
- ✅ One player against the computer (easy, medium or hard), or two players
- ✅ Best of three matches with KOs, a timer, victory poses and rematches
- ✅ Special moves: **Hadouken**, **Shoryuken** and **Tatsumaki**
- ✅ Throws
- ✅ Combos with a hit counter
- ✅ Camera system with sliding stage
- ✅ Depth illusion with animated background
- ✅ UI with animated health bars
- ✅ Proper hitboxes & hurtboxes system
- ✅ Well-organized modular code (OOP with classes/modules)

---

## 🔧 How to Run

You need [Node.js](https://nodejs.org) 20.19+ or 22.12+.

```bash
npm install     # first time only
npm run dev     # starts the game and opens it in your browser
```

Then pick a mode in the menu with up and down, and press Enter or any attack. The page reloads when you save a file.

- **1 player:** you play Ken, on the left. The computer plays Ryu.
- **2 players:** one plays Ken, the other one Ryu.
- **Esc** goes back to the menu at any time.

To make a version you can publish:

```bash
npm run build   # creates the dist/ folder
npm run preview # plays the built version locally
```

---

## ⌨️ Controls

|                               | Ken (starts left) | Ryu (starts right) | Controller (Xbox)     |
| ----------------------------- | ----------------- | ------------------ | --------------------- |
| Move, jump, crouch            | A D, W, S         | ← →, ↑, ↓          | D-pad or left stick   |
| Light / medium / heavy punch  | T / Y / U         | I / O / P          | X / Y / RB            |
| Light / medium / heavy kick   | G / H / J         | K / L / ;          | A / B / LB            |

The keys go by their position on a US keyboard. With two players, the first controller plays Ryu and the second one Ken. In a one player match, the first controller plays Ken.

---

## 🥋 Moves

Written for a fighter facing right. Facing left, swap ← and →.

| Move          | Input                                     | Good to know                                                                                    |
| ------------- | ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Block         | Hold ← (or ↙ to block low)                | Block crouching kicks low, and jump attacks standing                                            |
| Hadouken      | ↓ ↘ → + any punch                         | Stronger punches make it faster                                                                 |
| Shoryuken     | → ↓ ↘ + any punch                         | Don't end on →. You can't be hit at the start                                                   |
| Tatsumaki     | ↓ ↙ ← + any kick                          | Goes over crouching fighters                                                                    |
| Air Tatsumaki | Same as Tatsumaki, during a jump          | Follows the jump, stronger kicks fly further. Hits crouching fighters too                       |
| Throw         | → or ← + medium punch and medium kick     | Only up close. Can't be blocked. ← throws them behind you                                       |
| Combo         | A normal attack that hits, then a special | Do the special as soon as the attack hits, for example a crouching medium punch into a Hadouken |

You have 0.3 seconds for each step. For the Hadouken and Tatsumaki you can keep holding ↓ until the end: ↓ ↘ + punch works too. If you are walking forward, end the Hadouken on →, or you get a Shoryuken. To make the timing stricter or easier, change `DIRECTION_DELAY` in `src/engine/controlHistory.js`.

---

## 🧠 Project Structure

- `src/` – All source code lives here
  - `engine/`, `constants/`, `utils/` – Core engine logic
  - `entities/fighters/` – Character classes & animations
  - `stage/` – Stage logic and rendering
  - `overlays/`, `scenes/` – UI and game states
- `index.html` – Entry point

---

## 🎮 Customization

### 🔧 Change Key Bindings  
You can update keyboard or controller mappings by editing:

**File:** `src/config/controls.js`  
Search for `Player 1` or `Player 2` to locate their respective bindings.  
Modify keys or buttons as needed to match your preferences.

### 🟥 Toggle Hitbox Debug Mode  
To display hitboxes for debugging purposes:

**File:** `src/constants/game.js`  
Set the `ENABLE_DEBUG` constant to `true`:

### 🤖 Tune the Computer Opponent  
Reaction times, how often it blocks, and how much it likes each move:

**File:** `src/constants/computer.js`  
Change `difficultySettings` for one level, or `tactics` for all of them.

## 🚧 TODO

Planned features:

- Intro screen with character selection
- Settings page for bindings, volume, etc.
- Add more fighters
- Responsive design and polish

---

## 📸 Screenshots

![Gameplay Screenshot](images/screenshot.png)

---

## 💡 Credits

Sprites, SFX & sounds adapted from original Street Fighter II assets.  
This project is built for educational purposes.

---

## 📜 License

MIT – feel free to use or modify with credit.

## 🤝 Collaborations

This project is open to collaboration!

If you're interested in contributing (bug fixes, features, animations, or anything creative), feel free to fork the repository, open a pull request, or reach out directly.