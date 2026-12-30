# Development Plan - Implementation Strategy

**Project:** Street Fighter 2 Clone  
**Last Updated:** December 23, 2026

---

## 🎯 Implementation Philosophy

1. **Core gameplay first** - Make the game fun to play before adding menus
2. **Test as you go** - Each feature should be playable before moving on
3. **Iterate on feedback** - Polish existing features before adding new ones
4. **Keep it simple** - Start with simple implementations, enhance later

---

## 📋 Milestone Order

The checklists and "done when" for each milestone are in `PROJECT_ROADMAP.md`. This file covers how to build them.

### **M1: Solid Base** ✅ Done

Bug fixes to hit detection, damage and score tracking, hit reactions and sprite frames.

### **M2: Full Ground Game** ✅ Done

Blocking, six crouch attacks and a crouching hit reaction for both fighters. See `BLOCKING_IMPLEMENTATION.md` for how blocking works.

### **M3: Complete Match** ✅ Done

Rounds, KOs, time over, draws, knockdowns, result screens and rematches. `src/engine/Match.js` runs the phases (intro, fight, round over, result, match over, fade) and `src/entities/overlays/Announcer.js` draws them.

### **M4: Full Movesets** ✅ Done

- **Special moves** of Ken and Ryu are in `src/entities/fighters/Shoto.js`, which both extend. Their own files only have frames, animations and numbers. What every fireball and rising attack needs is in `Fighter.js`.
- **Inputs** are matched against the last directions and buttons in `src/engine/controlHistory.js`. Each step has to follow the previous one within `MOVE_DELAY`.
- **Throws:** the attacker places the victim on every frame, using `throwHolds` in their own file.
- **Combos:** a normal attack that hits can be cancelled into a special move for a few frames (`CANCEL_WINDOW`).
- **Tuning values** (speeds, damage, distances, windows) are in `src/constants/fighter.js`.

### **M5: Single Player** ✅ Done

- **The computer** is `src/engine/ComputerPlayer.js`. It holds down controls through `setComputerControls` in `InputHandler.js`, so `Fighter.js` doesn't know who is playing.
- **Actions** (walk in, Hadouken, combo, ...) are generators: each `yield` is one frame. `decide()` picks the next one at random, by the weights in `tactics` that fit the distance.
- **Reactions** can replace the current action. They only look at `view`, which shows what the opponent did one reaction time ago.
- **Difficulty** only changes numbers, all in `src/constants/computer.js`. The logic is the same for every level.
- **To add a move:** write a generator method, then add it to `tactics` with its range and weight.

### **M6: Real Game** ✅ Done

- **Scenes** are in `src/scenes/`, and `StreetFighterGame.js` switches between them. Settings open on top of the scene before them, so a paused match can continue.
- **Menu input** goes through `isMenuPressed` in `src/engine/MenuInput.js`, not through the fighters' controls. A press counts for one step, so a held button can't confirm the next menu too.
- **Lists of options** use `src/entities/overlays/Menu.js`.
- **The game loop** runs in steps of 1/60 second on every monitor. `src/engine/StepClock.js` turns the monitor's frames into steps: slow monitors get two in some frames, fast ones none. Every scene gets the time of the steps in `update`, so something with N frames in its frame data takes exactly N steps.
- **Pausing:** `BattleScene.getGameTime` leaves out the time in the pause menu. Everything in a fight has to use the time it gets in `update`, never the real clock.
- **Settings** are in `src/state/settings.js` and saved in the browser. Only changed controls are saved, so new defaults still reach everyone.
- **The roster** is `src/constants/roster.js`: everyone on the character select, with their win quote and the coordinates of their portraits and names.
- **To add a fighter:** add the class with a `secondCostume` to `src/entities/fighters/index.js`, under the same id as in the roster. Then give the roster entry a `secondCostume` too, for the portraits, and `keptAreas` if eyes or blood would change color with it. That unlocks them. Their moves and combos go into `src/constants/moveLists.js`.
- **The end of a match:** `BattleScene` calls `onMatchOver`, then `WinScene` takes over. A rematch is a new `BattleScene`.

### **After M6: More Content**

**Guile** ✅ Done

- **Charge moves:** give a special move a `charge` direction, see `specialMoves` in `Guile.js`. `controlHistory.js` keeps track of how long it was held, outside of the history, because a charge can take longer than what that remembers.
- **Fireballs:** set `fireballClass` on the fighter. `SonicBoom.js` only has its own frames, sizes and speeds, the rest comes from `Fireball.js`.
- **The computer:** `ChargeComputer.js` extends `ComputerPlayer.js` for everyone who has to charge, and `GuileComputer.js` adds his own tactics. `createComputerPlayer.js` picks the class for each fighter.

**Cammy** ✅ Done

- **Sheets that face left:** set `facesLeft` on the fighter. A single frame can still say otherwise with `isMirrored`.
- **Menu art:** the shared images only have the original eight. `images/cammy-menu.png` has her portraits, face and names, and `menuImage` in the roster points to it. Every coordinate of that entry is in there then.
- **Spins:** `repeatSpin` in `Fighter.js` plays the same frames again until `spinsLeft` is used up. The Tatsumaki uses it too.
- **Rising attacks:** `handleSpecialRise` takes off once and then falls. The Shoryuken, Flash Kick and Cannon Spike share it.
- **Through fireballs:** override `canBeHitByFireball`, see the light Spin Knuckle.
- **The computer:** `CammyComputer.js` has no fireball to keep people away, so it stops just out of reach and hits back when they miss.

**Sagat** ✅ Done

- **Taller fighters:** he has his own hurtboxes in `Sagat.js`, the shared ones would leave out his head. The preview on the character select moves tall fighters down, see `getPreviewFloor`.
- **Two fireballs:** `TigerShot.js` has the high one, and the low one extends it with its own height. Each state picks the class it throws.
- **Fireballs that meet:** both disappear, even at different heights. `getTouchedFireball` in `Fireball.js` looks for that.
- **The computer:** `SagatComputer.js` mixes both heights, and answers a fireball with one of his own. Its other numbers are in `sagatTactics` and `sagatPokes`.

**Blanka** ✅ Done

- **Fast tapping:** give a special move a number of `taps`, see the Electric Thunder in `Blanka.js`. They have to fit into `TAPPING_TIME` in `controlHistory.js`, with any of the three buttons.
- **Shocks:** an attack state with `isShocking` puts the opponent into `SHOCKED`. Every fighter needs a `"shocked"` frame and an animation for it.
- **Rolls that bounce back:** `handleRollHit` changes to `ROLL_BOUNCE` as soon as a roll has struck, blocked or not.
- **Throws that hit several times:** `throwHits` has the frames of the throw in which he bites. `throwHolds` has the positions, and `throwVelocity` how they fly off. With `isHarmless` the landing doesn't hurt, the bites already did. `throwsBehind` says if they go over the attacker or away in front of them.
- **The computer:** `BlankaComputer.js` extends `RushComputer.js`, a `ChargeComputer.js` for fighters without a fireball. It rolls in from far away and taps for a shock up close. The others stay away from the shocks, see `avoidThunder` in `ComputerPlayer.js`.
- **His stage:** the people are part of the picture on the sheet. `villagePieces` in `BlankaStage.js` leaves out the ones who move, and their animations fill the gaps.

**M. Bison** ✅ Done

- **Through the opponent:** fighters don't push each other while `isPassingThrough` is true. The Psycho Crusher uses it from the moment it strikes. If it ends right on top of someone, `getStepSpeed` takes him off to the closest side.
- **Two pictures for one frame:** his hands glow in two colors that take turns. `getSprite` in `Fighter.js` says where a frame is on the sheet, and `Bison.js` overrides it with the places in `secondGlow`.
- **The Head Press** aims: `getStompSpeed` works out how fast he has to go to come down on the opponent's head. After it struck, `STOMP_BOUNCE` can be steered, and a punch turns it into `SKULL_DIVER`.
- **Two hits:** the Scissor Kick clears `attackStruck` before the second kick.
- **The computer:** `BisonComputer.js` extends `RushComputer.js` too. It keeps its charge while it blocks, flies in, and punishes a miss with the slide.

**Dhalsim** ✅ Done

- **Long and close attacks:** `pickAttackAnimation` in `Fighter.js` picks the animation from `farAttacks` or `closeAttacks`, by the distance to the opponent. The stretched arms and legs have hurtboxes, and `blockDistance` is longer, so that people can guard against them.
- **Flames** are drawn on top of him with `drawSprite`, because they are separate pictures on the sheet. `repeatSpin` keeps them burning until they hit.
- **The teleport:** `travelUnseen` moves him a bit in every frame while he is gone, otherwise the camera would jump.
- **Dives:** `getDiveButton` turns a jump into a `DRILL_KICK` or a `YOGA_MUMMY`.
- **The computer:** `DhalsimComputer.js` stays far away and hits from there, `keepsDistance` says how often. The others jump in more when they can't reach him, see `isOutranged` in `ComputerPlayer.js` and `OUTRANGED_WEIGHTS`.
- **His stage:** `shared/Elephant.js` raises its trunk from time to time, and all of them do at a KO. The preview on the character select has no match, so a stage can't count on `battle.match`.

**Zangief** ✅ Done

- **Grabs:** `PILEDRIVER_GRAB` and `RUNNING_GRAB` reach for the opponent. If `canGrab` says yes, `grabOpponent` starts the throw, one of `specialThrowStates`. `throwHolds` has the positions, relative to him, so they can go up into the air together.
- **Damage of a grab:** `throwHitStrength` says how strong the frames in `throwHits` are. The piledriver has its own strength in `FighterAttackBaseData`.
- **Half circles:** they work in both directions, without the last step too. With `isStrict` there can't be a step to the side in between, or they would come out by accident. A full circle ends in a jump, so grabs still work up to `GRAB_MAX_HEIGHT` above the floor.
- **Two buttons:** `isPair` is for special moves with two punches or two kicks, pressed within `PAIR_TIME`.
- **Who is in front:** `updateDrawOrder` in `BattleScene.js` draws whoever is held in a throw behind the other one.
- **The camera** moves at most `SCROLL_SPEED`, so it doesn't jump when a throw takes someone far away.
- **The computer:** `ZangiefComputer.js` walks in and grabs, also after blocking an attack. The others kick when he reaches for them, see `stopGrab` and `duckLariat` in `ComputerPlayer.js`.
- **His stage:** the supports of the scaffold go on at the top of the floor, so both have to scroll equally fast there. `FRONT_FENCE_X` keeps the fence at the front out of the way.

**Per character (~1 week each):**

1. Extract sprite coordinates
2. Create character class (extend Fighter)
3. Add unique special moves
4. Balance damage/speed values
5. Test against existing characters

**Per stage (~2-3 days each):**

1. Create a stage class in `src/entities/stage/`, `RyuStage.js` is the shortest example. It needs `music`, `update`, `drawBackground` and `drawForeground`
2. Add the background layers. `getLayerX` in `shared/parallax.js` gives the position of a layer, its fastest speed follows from its width: (width - 384) / 384. What stands behind the floor should be slower than the floor's far edge
3. Add the floor with `SkewedFloor`. What stands on it scrolls with `getFloorSpeed`
4. Add animated elements with `BackgroundAnimation`, and objects that break with `Breakable`
5. Add the image and the music to `index.html`
6. Unlock it: a `StageId` and an entry in `stages` in `src/constants/stage.js`, the class in `src/entities/stage/index.js`, and the `stageId` of its owner in the roster

Every round gets a new stage, so nothing is broken at the start. The background of a sheet has to be transparent.

---

## 🔧 Technical Implementation Notes

**Move list** ✅ Done

- **What it shows** is in `src/constants/moveLists.js`, `src/entities/overlays/MoveList.js` draws it. Only list combos that were tested at several distances against everyone, many attacks push the opponent too far away for the next one.
- **Behind the fighters:** `BattleScene` draws it right after the background and not with the other overlays, so it never hides anyone.
- **The font** is `src/utils/smallFont.js`. It only has capital letters. For a new letter or symbol, add its pixels there.

### **New Features Checklist:**

Every new feature should include:

- [ ] Constants defined
- [ ] Sprite coordinates extracted
- [ ] State machine logic
- [ ] Input handling
- [ ] Collision detection (if needed)
- [ ] Sound effects
- [ ] Visual effects
- [ ] Debug logging
- [ ] Testing

### **File Organization:**

```
src/
  entities/
    fighters/
      Fighter.js          # Base class - modify for new mechanics
      Shoto.js            # The special moves of Ken and Ryu
      Ken.js, Ryu.js, Guile.js, Cammy.js, Sagat.js, Blanka.js, Bison.js, Dhalsim.js, Zangief.js  # Character-specific data
      shared/             # Shared components (shadows, effects)
      special/            # Special move entities (fireballs)

  scenes/
    BattleScene.js        # Main gameplay
    IntroScene.js, MainMenuScene.js
    CharacterSelectScene.js, VersusScene.js, WinScene.js
    SettingsScene.js, ControlsScene.js, CreditsScene.js

  engine/
    ComputerPlayer.js     # The computer opponent
    ChargeComputer.js     # The same for fighters who charge
    RushComputer.js       # The same for those of them without a fireball
    GuileComputer.js, CammyComputer.js, SagatComputer.js, BlankaComputer.js, BisonComputer.js, DhalsimComputer.js, ZangiefComputer.js  # The same, playing as them
    InputHandler.js       # Keyboard, gamepads and the computer's controls
    MenuInput.js          # The same for the menus
    StepClock.js          # Same speed on every monitor

  constants/
    computer.js           # Difficulty levels and tactics
    fighter.js            # Add new states here
    roster.js             # Everyone on the character select
    moveLists.js          # The moves and combos that a player can show
    battle.js             # Match/round configuration
```

### **Testing Strategy:**

1. **Unit testing:** Test each state transition
2. **Integration testing:** Test full attack sequences
3. **Play testing:** Actually play the game
4. **Balance testing:** Make sure it's fun
5. **Monitors:** a match plays the same at every refresh rate, see `StepClock.js`. After changing the game loop, compare a match at 60, 100 and 144 Hz step by step

---

## 🚀 Quick Start for New Features

### **Template for Adding New Mechanics:**

1. **Add constants:**

   - `src/constants/fighter.js` - new states
   - Define frame data, damage values

2. **Extract sprites:**

   - Identify in sprite sheet
   - Measure coordinates
   - Add to character frames Map

3. **Add animations:**

   - Add to character animations object
   - Define frame sequence and timing

4. **Add state logic:**

   - Define in Fighter.js states object
   - Create init and update handlers
   - Add to validFrom arrays

5. **Wire up inputs:**

   - Modify state update functions
   - Add new control checks

6. **Test:**
   - Enable debug mode
   - Verify hitboxes
   - Test all transitions

---

## 💡 Tips & Best Practices

### **Development:**

- **Commit often** - After each working feature
- **Test in debug mode** - Visualize hitboxes
- **Use console.log** - Track state transitions
- **Start simple** - Get basic version working first
- **Iterate** - Polish after it works

### **Architecture:**

- **Keep Fighter.js generic** - Character-specific logic in character files
- **Use constants** - Don't hardcode values
- **Follow existing patterns** - Look at how attacks are implemented
- **Document sprite locations** - Comment your frame coordinates

### **Performance:**

- **Reuse entities** - Pool hit splashes if needed
- **Limit particle effects** - Start simple
- **Profile if slow** - Use browser dev tools

---

## 📞 When Switching Devices

1. Commit current work
2. Push to GitHub
3. Pull on new device
4. Reference this file + specific implementation docs
5. Tell Copilot: "Continuing [feature name] - check docs/"

---

## 🎯 Current Status

**Done:** M1 (Solid base), M2 (Full ground game), M3 (Complete match), M4 (Full movesets), M5 (Single player), M6 (Real game), Guile, Cammy, Sagat, Blanka, M. Bison, Dhalsim, Zangief, stage select, Ryu's, Guile's, Blanka's, Dhalsim's and Zangief's stage  
**Next:** More characters  
**See:** `PROJECT_ROADMAP.md`
