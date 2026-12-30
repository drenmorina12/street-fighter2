# Street Fighter 2 Clone - Project Roadmap

**Last Updated:** December 30, 2026  
**Status:** M1 to M6 done, Guile, Cammy, Sagat, Blanka, M. Bison, Dhalsim, Zangief and five more stages added, more characters next

---

## 🎯 Milestones

| Milestone                | Done when                                                                          | Status  |
| ------------------------ | ---------------------------------------------------------------------------------- | ------- |
| **M1: Solid base**       | The known bugs are fixed and every hit gets the right damage, score and reaction   | ✅ Done |
| **M2: Full ground game** | Blocking and all six crouch attacks work for both fighters                         | ✅ Done |
| **M3: Complete match**   | A best of three plays from "FIGHT" to a winner. First version worth sharing        | ✅ Done |
| **M4: Full movesets**    | Jump attacks, Shoryuken, Tatsumaki, throws and combos work for both fighters       | ✅ Done |
| **M5: Single player**    | You can play a full match against the computer                                     | ✅ Done |
| **M6: Real game**        | Menus, character select and settings work                                          | ✅ Done |

New characters, stages and extra effects come after M6.

**Workflow:** one branch per milestone, merged into `development` when its "done when" is met.

---

## ✅ Already Working Before M1

- [x] Two playable characters (Ryu, Ken)
- [x] Keyboard + gamepad support
- [x] Basic movement (walk, jump, crouch)
- [x] 6 basic attacks (3 punches, 3 kicks)
- [x] Hadouken special move
- [x] Hitbox/hurtbox collision system
- [x] Health/damage system
- [x] Score tracking
- [x] Dynamic camera with parallax
- [x] Animated stage (Ken's stage)
- [x] Sound effects + background music
- [x] Debug mode for hitboxes
- [x] Hit-stop (15 freeze frames on impact)

---

## ✅ M1: Solid Base

- [x] Attacks check the head, body and feet, not only the head
- [x] One attack hits at most once
- [x] Health and score are stored on the right fighter
- [x] Crouching and airborne fighters react when hit
- [x] Tapping down, or acting while turning, no longer throws errors
- [x] Cropped frames fixed (Ken walking backwards, Ryu jumping)
- [x] Missing hurtbox on the last diagonal jump frame added

**Known limit:** standing punches and kicks pass over a crouching fighter, because their hitboxes sit above the crouching head. Fireballs do hit. Crouch attacks in M2 cover this.

---

## ✅ M2: Full Ground Game

### **Blocking**

- [x] Standing block (hold back)
- [x] Crouching block (hold back + down)
- [x] Chip damage (25% when blocking)
- [x] Block-stun system
- [x] Block animations and spark
- [x] Block poses for Ryu (reused guard poses, his sheet has no block sprites)

### **Crouch Attacks**

- [x] 6 crouching attacks (3 punches, 3 kicks)
- [x] Low hitboxes for crouching attacks
- [x] Frame data and animations
- [x] Crouching hit reaction

The leftovers from this milestone were finished in M4.

---

## ✅ M3: Complete Match

### **Win/Lose Conditions**

- [x] Health reaches 0 = KO (blocked hits always leave at least 1 health)
- [x] Timer reaches 0 = highest health wins
- [x] Round tracking (best of 3, with win icons next to the timer)
- [x] Draws and double KOs (nobody gets the round, up to 4 rounds in total)
- [x] Match state management
- [x] Rematch

### **Knockdown**

- [x] Fall, lie down and get up animations
- [x] Used by KOs and by the sweep (crouching heavy kick)
- [x] Fighters can't be hit while they are down

### **Round Transitions**

- [x] "ROUND 1... FIGHT!" announcement
- [x] Pre-round countdown (3, 2, 1)
- [x] K.O. freeze frame
- [x] Victory poses
- [x] "YOU WIN" / "YOU LOSE" overlays
- [x] Round result screen (time and vital bonus, "PERFECT!")
- [x] Fade transitions between rounds

Timings and rules are in `src/constants/match.js`. The match itself runs in `src/engine/Match.js`.

---

## ✅ M4: Full Movesets

How to do each move is in the README.

### **Leftovers From M2**

- [x] High/low blocking: low kicks have to be blocked crouching, jump attacks standing
- [x] A Hadouken thrown at point-blank range no longer misses
- [x] Block sound

### **Jump Attacks**

- [x] 6 jump attacks (3 punches, 3 kicks), one per jump

### **Additional Special Moves**

- [x] Shoryuken (Dragon Punch) - Forward, Down, Down-Forward + Punch
- [x] Tatsumaki (Hurricane Kick) - Down, Back + Kick
- [x] Air Tatsumaki variant
- [x] Invincibility frames for Shoryuken
- [x] Shoryuken and Tatsumaki voices

### **Throws/Grabs**

- [x] Throw input detection (Forward/Back + MP + MK)
- [x] Two-fighter sync during throw
- [x] Throw animations (attacker + defender)
- [x] Throw immunity in the air, while down, while being hit or blocking a hit, and for a moment after

### **Combo System**

- [x] Hit-stun tracking
- [x] Cancel windows (normal → special)
- [x] Combo counter display
- [x] Attacks that land during hit-stun count as a combo

---

## ✅ M5: Single Player

### **Computer Opponent**

- [x] Presses the same buttons as a player, with the same rules
- [x] Picks its moves by distance and health, with some randomness
- [x] Uses the full moveset: all special moves, throws, jump attacks and combos
- [x] Reacts to jumps, fireballs, missed attacks and someone walking in, but only after its reaction time
- [x] Adapts to habits: jumps in on repeated Hadoukens, throws someone who keeps blocking

### **Difficulty System**

- [x] Easy: reacts after 0.5 s, never blocks, no combos
- [x] Medium: reacts after 0.3 s, sometimes blocks, some combos
- [x] Hard: reacts after 0.2 s, usually blocks and hits back, many combos

### **Playing It**

- [x] Simple start menu: easy, medium, hard or two players
- [x] Esc goes back to the menu
- [x] "You win" and "You lose" at the end, and only the player can start a rematch
- [x] The first gamepad plays Ken in a one player match

**Checked:** in computer against computer matches, hard beats medium and medium beats easy in more than 9 out of 10, and every round ends in a KO. How fun and fair each level feels still needs people to play it.

**Known limit:** easy has no answer to someone who repeats the same strong move, like sweeps or Hadoukens.

---

## ✅ M6: Real Game

### **Main Menu**

- [x] The original intro when the game opens, can be skipped or turned off
- [x] 2 players
- [x] 1 player (one match against the computer)
- [x] Settings
- [x] Credits

### **Character Select Screen**

- [x] The original world map with all eight fighters, the missing six show "soon"
- [x] Big portraits
- [x] P1/P2 cursor navigation
- [x] Character preview animations
- [x] Difficulty selection (vs CPU)
- [x] Same fighter on both sides, the right one in a second costume
- [x] Versus screen before the match, any attack skips it

The stage select came later, see below.

### **Pause Menu**

- [x] Pause overlay (freeze game), also when the window loses focus
- [x] Resume option
- [x] Restart match
- [x] Return to character select
- [x] Settings
- [x] Quit to main menu

### **Win Screen**

- [x] The winner with their quote, next to the loser's beaten face
- [x] Rematch, character select or main menu

### **Settings Menu**

- [x] Volume controls (music, sounds)
- [x] Control remapping, for both keyboards and the gamepads
- [x] Screen settings (full screen, intro, FPS counter)
- [x] The same speed and timing on every monitor
- [x] Move list during a fight, with the player's own keys
- [x] Save/load settings

**Known limit:** the first gamepad is player 1 now, on the left. Before M6 it was the fighter on the right.

---

## 🌟 After M6: Additional Content

### **New Characters**

Voices for everyone except Zangief are already in `sounds/` (`voice-<name>-*.wav`), along with shared grunts, a hurt voice and a laugh.

The portraits, names and win quotes of the original eight are ready for all menu screens too (`src/constants/roster.js`), so only their fighting sprites are missing. The other New Challengers need those as well, the character select has room for one more next to Cammy, Sagat and M. Bison.

**Known limits:**

- There is no voice for Guile's Flash Kick in the sound files, so it uses the sound of a heavy attack.
- There are no voices for Cammy either, so she uses three of Chun-Li's.
- Her sheet has no beaten portrait, so the win screen shows her with her eyes closed or half closed.
- The Hooligan Combination, super combos and air throws are left out.
- The computer's Guile is the strongest one on hard, he wins 7 out of 10 matches against the other computers. Blanka, Cammy and M. Bison hardly ever beat him.
- The computer's Cammy only wins about 1 out of 3 matches against the other computers on medium and hard, and half of them on easy.
- The computer's Sagat wins more often than not too, about 6 out of 10 matches against the other computers on medium and hard, and 7 out of 10 on easy.
- Sagat has no stage of his own yet, so a match against him starts on the other fighter's stage.
- Only the heavy Shoryuken gets through a high Tiger Shot without perfect timing.
- There is only one scream for Blanka in the sound files, so he uses it for winning and for the KO.
- His portraits in the menus are greener than he is in a fight, because the two come from different versions of the game.
- His three bites count as light hits, so his throw scores 300 points instead of 1000.
- The computer's Blanka wins about 6 out of 10 matches against the other computers on easy, 4 on medium and 3 or 4 on hard. Guile, Sagat and Dhalsim beat him most often.
- M. Bison has no stage of his own yet either.
- There is no voice for him in the sound files, so he laughs like Sagat, and his Psycho Crusher has the sound of a strong wind.
- His intro with the cape and the Devil Reverse are left out.
- The computer's M. Bison wins about half of his matches against the other computers on every difficulty. On hard, Guile beats him most often, 7 out of 8 times.
- Nobody burns when Dhalsim's fire hits them, there are no sprites for that on the sheets. They fall down like after any other strong hit.
- He has no air throws, and only one throw from up close for each direction.
- The computer's Dhalsim wins about half of his matches against the other computers on easy and medium, and 6 out of 10 on hard.
- The computer's Blanka has trouble with someone who only uses Dhalsim's long punches and kicks.
- There is no voice for Zangief in the sound files, so he uses the shared grunts and the laugh.
- Some of his attacks share their pictures on the sheet: the crouching medium and heavy punch, and the crouching light and medium kick.
- His grabs only need a half circle instead of the original full circle, that is hard to do with a keyboard.
- The computer's Zangief wins about half of his matches against the other computers on easy and hard, and 6 out of 10 on medium. On hard, Dhalsim beats him most often, 3 out of 4 times.
- On hard, the computer's M. Bison has trouble with someone who only uses the Double Lariat.
- On hard, the computer has trouble with someone who only repeats a medium punch, or a crouching medium punch or kick. As Ryu, that wins about 4 out of 10 matches. Blanka loses nearly all of them, Guile most of them.
- The game shows 60 pictures per second on every monitor, like the original. On a 100 or 144 Hz monitor, movement could look smoother than that.

- [ ] E. Honda
- [x] Blanka (Rolling Attack, Backstep Roll, Vertical Roll and Electric Thunder, and the computer can play him)
- [x] Guile (Sonic Boom and Flash Kick with the original charge inputs, and the computer can play him)
- [ ] Chun-Li
- [x] Zangief (Spinning Piledriver, Running Grab, Double Lariat and Banishing Flat, and the computer can play him)
- [x] Dhalsim (Yoga Fire, Yoga Flame, Yoga Blast, Yoga Teleport and dives, and the computer can play him)
- [x] Cammy (Spiral Arrow, Cannon Spike and Spin Knuckle, and the computer can play her)
- [x] Sagat (high and low Tiger Shot, Tiger Uppercut and Tiger Knee, and the computer can play him)
- [ ] T. Hawk, Fei Long and Dee Jay
- [x] M. Bison (Psycho Crusher, Scissor Kick, Head Press and Skull Diver, and the computer can play him)
- [ ] Balrog and Vega

### **New Stages**

The announcer's country names (`announcer-china.wav` etc.) and more sounds for breaking objects (`break-*.wav`) are already in `sounds/`.

- [x] Stage selection after the character select, with a moving preview. It starts on the home stage of the fighter on the right
- [x] Ryu's stage (Japan), with two signs that break
- [x] Guile's stage (USA), with a crate that breaks
- [x] Blanka's stage (Brazil), with a village that watches the fight
- [x] Dhalsim's stage (India), with six elephants and two vases that break
- [x] Zangief's stage (USSR), with a cheering crowd and a fire extinguisher that flies off
- [ ] Chun-Li's stage (China)
- [ ] Sagat's stage (Thailand)

### **Polish & Effects**

- [ ] Screen shake on heavy hits
- [ ] Particle effects
- [ ] Improved visual effects
- [ ] Better UI animations
- [x] Announcer voice, KO scream, crowd cheering and fall sound
