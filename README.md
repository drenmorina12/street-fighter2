# Street Fighter 2 JS Clone

This is a browser-based 2D fighting game inspired by Street Fighter II. The game is built entirely using **vanilla JavaScript**, **HTML**, and **CSS**, and features a custom engine with modular architecture and OOP patterns.

---

## 🕹️ Features

- ✅ Nine playable characters: **Ryu**, **Ken**, **Guile**, **Cammy**, **Sagat**, **Blanka**, **M. Bison**, **Dhalsim** and **Zangief**
- ✅ Controller & keyboard support
- ✅ Fully animated basic attacks:
  - Light, Medium, and Heavy Punch
  - Light, Medium, and Heavy Kick
- ✅ Jumping (vertical and diagonal), with six jump attacks
- ✅ Crouching, with six crouch attacks
- ✅ High and low blocking (hold back)
- ✅ One player against the computer (easy, medium or hard), or two players
- ✅ Main menu, character select, versus and win screens with the original art
- ✅ The original intro, any key skips it (turn it off under **Settings > Intro**)
- ✅ Pause menu and settings
- ✅ Move list on the screen while you fight (**Settings > Move list**)
- ✅ Same fighter on both sides, with a second costume colour
- ✅ Best of three matches with KOs, a timer, victory poses and rematches
- ✅ Special moves: **Hadouken**, **Shoryuken**, **Tatsumaki**, **Sonic Boom**, **Flash Kick**, **Spiral Arrow**, **Cannon Spike**, **Spin Knuckle**, **Tiger Shot** (high and low), **Tiger Uppercut**, **Tiger Knee**, **Rolling Attack**, **Backstep Roll**, **Vertical Roll**, **Electric Thunder**, **Psycho Crusher**, **Scissor Kick**, **Head Press**, **Skull Diver**, **Yoga Fire**, **Yoga Flame**, **Yoga Blast**, **Yoga Teleport**, **Spinning Piledriver**, **Atomic Suplex**, **Flying Powerbomb**, **Double Lariat** and **Banishing Flat**
- ✅ Throws
- ✅ Combos with a hit counter
- ✅ Six stages with their own music: Ryu's, Ken's, Guile's, Blanka's, Dhalsim's and Zangief's
- ✅ Signs, crates and vases that break when someone is knocked down onto them, and a fire extinguisher that flies off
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

The page reloads when you save a file.

- **In the menus:** move with the arrow keys or your own keys, confirm with Enter or any attack, go back with Esc.
- **1 player:** pick your fighter, then the computer's, then how good it is, then the stage. You play on the left.
- **2 players:** both pick at the same time. Player 1 (left) confirms with Space or an attack, player 2 (right) with Enter or an attack. Then either of you picks the stage.
- **Stage:** change it with ← and →. It starts on the home stage of the fighter on the right.
- **Esc** pauses a match. Going to another window does too.

To make a version you can publish:

```bash
npm run build   # creates the dist/ folder
npm run preview # plays the built version locally
```

---

## ⌨️ Controls

|                               | Player 1 (left)   | Player 2 (right)   | Controller (Xbox)     |
| ----------------------------- | ----------------- | ------------------ | --------------------- |
| Move, jump, crouch            | A D, W, S         | ← →, ↑, ↓          | D-pad or left stick   |
| Light / medium / heavy punch  | T / Y / U         | I / O / P          | X / Y / RB            |
| Light / medium / heavy kick   | G / H / J         | K / L / ;          | A / B / LB            |
| Pause                         | Esc               | Esc                | Start                 |

The keys go by their position on a US keyboard. The first controller is player 1, the second one player 2. Change any of these in the game under **Settings > Controls**.

---

## 🥋 Moves

Written for a fighter facing right. Facing left, swap ← and →.

To see the special moves and some combos while you play, turn on **Settings > Move list**, from the main menu or the pause menu. It shows them on your side of the screen, with your own keys, or the buttons if your controller is connected. The arrows turn around together with your fighter. Against the computer, only your own list shows up. The moves of Guile, Blanka and M. Bison light up green when you have held the direction for long enough.

Everything before a `>` in the list has to hit first:

- **A special after it:** do it as soon as the attack hits.
- **After a jump attack:** hit late in the jump, then press the next attack once you have landed.

### Everyone

| Move  | Input                                     | Good to know                                                                                    |
| ----- | ----------------------------------------- | ----------------------------------------------------------------------------------------------- |
| Block | Hold ← (or ↙ to block low)                | Block crouching kicks low, and jump attacks standing                                            |
| Throw | → or ← + medium punch and medium kick     | Only up close. Can't be blocked. ← throws them behind you                                       |
| Combo | A normal attack that hits, then a special | Do the special as soon as the attack hits, for example a crouching medium punch into a Hadouken |

### Ryu and Ken

| Move          | Input                            | Good to know                                                              |
| ------------- | -------------------------------- | ------------------------------------------------------------------------- |
| Hadouken      | ↓ ↘ → + any punch                | Stronger punches make it faster                                           |
| Shoryuken     | → ↓ ↘ + any punch                | Don't end on →. You can't be hit at the start                             |
| Tatsumaki     | ↓ ↙ ← + any kick                 | Goes over crouching fighters                                              |
| Air Tatsumaki | Same as Tatsumaki, during a jump | Follows the jump, stronger kicks fly further. Hits crouching fighters too |

You have 0.3 seconds for each step. For the Hadouken and Tatsumaki you can keep holding ↓ until the end: ↓ ↘ + punch works too. If you are walking forward, end the Hadouken on →, or you get a Shoryuken. To make the timing stricter or easier, change `DIRECTION_DELAY` in `src/engine/controlHistory.js`.

### Guile

| Move          | Input                                           | Good to know                                                    |
| ------------- | ----------------------------------------------- | --------------------------------------------------------------- |
| Sonic Boom    | Hold ← for about a second, then → + any punch   | Stronger punches make it faster                                 |
| Flash Kick    | Hold ↓ for about a second, then ↑ + any kick    | Beats jump attacks. You can't be hit at the start               |
| Rolling Sobat | Medium kick                                     | Hops forward                                                    |
| Double sweep  | ↓ + heavy kick                                  | Two sweeps in one. If the first is blocked, keep blocking       |

Holding ↙ charges both and blocks at the same time. You can also charge during your other attacks: hold ↙, hit with a crouching medium punch, then → + punch for a combo. To change how long it takes, change `CHARGE_TIME` in `src/engine/controlHistory.js`.

### Cammy

| Move         | Input             | Good to know                                                                 |
| ------------ | ----------------- | ---------------------------------------------------------------------------- |
| Spiral Arrow | ↓ ↘ → + any kick  | Has to be blocked low. Stronger kicks slide further                          |
| Cannon Spike | → ↓ ↘ + any kick  | Beats jump attacks. Don't end on →. You can't be hit on the way up           |
| Spin Knuckle | ← ↓ → + any punch | Spins closer. The light one goes through fireballs until the punch comes out |

She has no fireball, but she walks the fastest. For a combo, hit with a crouching medium kick, then do the Spiral Arrow.

### Sagat

| Move           | Input             | Good to know                                                                |
| -------------- | ----------------- | --------------------------------------------------------------------------- |
| Tiger Shot     | ↓ ↘ → + any punch | Flies high: hard to jump over, but it misses crouching fighters             |
| Low Tiger Shot | ↓ ↘ → + any kick  | Hits crouching fighters too, but is easier to jump over                     |
| Tiger Uppercut | → ↓ ↘ + any punch | Beats jump attacks. Don't end on →. You can't be hit on the way up          |
| Tiger Knee     | → ↓ ↘ + any kick  | Leaps forward and knocks down. Stronger kicks go further                    |

He walks slowly and is easy to hit, but his arms and legs reach far. Keep people away with both Tiger Shots, and use the Tiger Uppercut when they jump in. For a combo, hit with a crouching medium punch, then do the Low Tiger Shot.

### Blanka

| Move             | Input                                         | Good to know                                                                  |
| ---------------- | --------------------------------------------- | ----------------------------------------------------------------------------- |
| Rolling Attack   | Hold ← for about a second, then → + any punch | Stronger punches go faster and further, the heavy one across the whole screen |
| Backstep Roll    | Hold ← for about a second, then → + any kick  | Hops back first, then comes down on them. Stronger kicks go further           |
| Vertical Roll    | Hold ↓ for about a second, then ↑ + any kick  | Beats jump attacks. You can't be hit before you take off                      |
| Electric Thunder | Tap any punches four times, fast              | Shocks anyone who touches him. Goes on for as long as you keep tapping        |
| Bite             | → or ← + medium punch and medium kick         | His throw, with three bites                                                   |

Holding ↙ charges all three rolls and blocks at the same time. After a roll hits, or is blocked, he bounces back. If it misses he is easy to hit, so don't roll at people who are waiting for it. For a combo, hold ↙, hit with a crouching medium kick, then → + heavy punch. To make the tapping easier, change `TAPPING_TIME` in `src/engine/controlHistory.js`.

### M. Bison

| Move           | Input                                         | Good to know                                                               |
| -------------- | --------------------------------------------- | -------------------------------------------------------------------------- |
| Psycho Crusher | Hold ← for about a second, then → + any punch | Flies through them and knocks down. Stronger punches go faster and further |
| Scissor Kick   | Hold ← for about a second, then → + any kick  | Hits twice. Stronger kicks go further                                      |
| Head Press     | Hold ↓ for about a second, then ↑ + any kick  | Aims for their head. Stronger kicks reach further. Can go over fireballs   |
| Skull Diver    | Any punch after a Head Press                  | Dives down on them. Has to be blocked standing                             |
| Slide          | ↓ + heavy kick                                | Slides far and knocks down. Has to be blocked low                          |

Holding ↙ charges everything and blocks at the same time. After a Head Press he bounces up, blocked or not: steer with ← and →, or dive with a punch. For a combo, hold ↙, hit with a crouching medium kick, then → + any kick. He has no special move against people who jump in, so block them, or use the standing heavy kick.

### Dhalsim

| Move          | Input                               | Good to know                                                                     |
| ------------- | ----------------------------------- | -------------------------------------------------------------------------------- |
| Yoga Fire     | ↓ ↘ → + any punch                   | His fireball. Stronger punches make it faster                                    |
| Yoga Flame    | ↓ ↙ ← + any punch                   | Fire right in front of him, knocks down. Stronger punches burn longer            |
| Yoga Blast    | ↓ ↙ ← + any kick                    | Fire up into the air, against people who jump in. Misses crouching fighters      |
| Yoga Teleport | → ↓ ↘ + any punch or kick           | A punch takes him behind them, a kick far away from them. Goes through fireballs |
| Dive          | ↓ + any punch or kick during a jump | Head first with a punch, feet first with a kick. Has to be blocked standing      |
| Slide         | ↓ + medium or heavy kick            | Has to be blocked low. The heavy one knocks down                                 |

His arms and legs stretch when the opponent is further away, and are short and fast up close. They can be hit too while they are out, so don't miss with them. He is slow, so keep people away with long punches and the Yoga Fire, and teleport when they get too close. For a combo, hit with a crouching medium kick, then do the Yoga Fire.

### Zangief

| Move                | Input                                        | Good to know                                                                                      |
| ------------------- | -------------------------------------------- | ------------------------------------------------------------------------------------------------- |
| Spinning Piledriver | ← ↙ ↓ ↘ → + any punch                        | A throw that takes a third of the health bar. Heavier punches reach further, but take longer      |
| Running Grab        | ← ↙ ↓ ↘ → + any kick                         | Up close it's an Atomic Suplex, after a few steps a Flying Powerbomb. Stronger kicks run further  |
| Banishing Flat      | → ↓ ↘ + any punch                            | A green hand that knocks down and stops fireballs. Stronger punches go further. Slow if it misses |
| Double Lariat       | Light and medium punch together              | Spins, and fireballs go through him. Move with ← and →. Misses crouching fighters                 |
| Quick Lariat        | Light and medium kick together               | The same, but shorter                                                                             |
| Dive                | ↓ + heavy punch or medium kick during a jump | A body splash or a knee drop. Has to be blocked standing                                          |

Both grabs work in either direction, → ↘ ↓ ↙ ← too, and a quick full circle does as well. They can't be blocked, but a jump gets away from them, and he is easy to hit when he misses. He has no fireball: walk in bit by bit and block in between, get past fireballs with the Double Lariat or the Banishing Flat, and grab them once you are close. For a combo, hit with a crouching medium kick, then do the heavy Banishing Flat.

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
Use **Settings > Controls** in the game. Your browser remembers them, along with the volume.

To change the defaults for everyone, edit `src/config/controls.js`.

### 🟥 Toggle Hitbox Debug Mode  
To display hitboxes for debugging purposes:

**File:** `src/constants/game.js`  
Set the `ENABLE_DEBUG` constant to `true`:

### 🤖 Tune the Computer Opponent  
Reaction times, how often it blocks, and how much it likes each move:

**File:** `src/constants/computer.js`  
Change `difficultySettings` for one level, or `tactics` for all of them (`guileTactics` for Guile, `cammyTactics` for Cammy, `sagatTactics` for Sagat, `blankaTactics` for Blanka, `bisonTactics` for M. Bison, `dhalsimTactics` for Dhalsim, `zangiefTactics` for Zangief).

## 🚧 TODO

Planned features:

- Add more fighters
- Add more stages
- Effects and polish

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