# Street Fighter 2 Clone - Project Roadmap

**Last Updated:** October 27, 2025  
**Status:** In Development

---

## ✅ Completed Features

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

---

## 🚧 Phase 1: Core Gameplay Mechanics

### **Blocking** 🔄 (In Progress)

- [ ] Standing block (hold back)
- [ ] Crouching block (hold back + down)
- [ ] Chip damage (25% when blocking)
- [ ] Block-stun system
- [ ] Block animations and effects

### **Crouch Attacks**

- [ ] 6 crouching attacks (3 punches, 3 kicks)
- [ ] Low hitboxes for crouching attacks
- [ ] Frame data and animations

### **Throws/Grabs**

- [ ] Throw input detection (Forward/Back + MP + MK)
- [ ] Two-fighter sync during throw
- [ ] Throw animations (attacker + defender)
- [ ] Throw immunity during certain states

### **Additional Special Moves**

- [ ] Shoryuken (Dragon Punch) - Forward, Down, Down-Forward + Punch
- [ ] Tatsumaki (Hurricane Kick) - Down, Back + Kick
- [ ] Air Tatsumaki variant
- [ ] Invincibility frames for Shoryuken

### **Combo System**

- [ ] Hit-stun tracking
- [ ] Cancel windows (normal → special)
- [ ] Combo counter display
- [ ] Frame-tight linking

---

## 🎮 Phase 2: Match Structure

### **Win/Lose Conditions**

- [ ] Health reaches 0 = KO
- [ ] Timer reaches 0 = highest health wins
- [ ] Round tracking (best of 3)
- [ ] Match state management

### **Round Transitions**

- [ ] "ROUND 1... FIGHT!" announcement
- [ ] Pre-round countdown (3, 2, 1)
- [ ] K.O. freeze frame
- [ ] Victory poses
- [ ] "YOU WIN" / "YOU LOSE" overlays
- [ ] Round result screen
- [ ] Fade transitions between rounds

---

## 🤖 Phase 3: AI Opponent

### **Simple Reactive AI** (MVP)

- [ ] Distance-based behavior
- [ ] Random attack selection
- [ ] Basic patterns (approach, attack, retreat)
- [ ] Random jumping
- [ ] Occasional blocking

### **Difficulty System**

- [ ] Easy: Slow reactions, no blocking, random moves
- [ ] Medium: Reactive AI, basic combos, sometimes blocks
- [ ] Hard: State-based AI, optimal punishes, good reactions
- [ ] Difficulty selection in character select

---

## 🎨 Phase 4: Menus & Polish

### **Character Select Screen**

- [ ] Character grid with portraits
- [ ] P1/P2 cursor navigation
- [ ] Character preview animations
- [ ] Stage selection
- [ ] Difficulty selection (vs CPU)

### **Pause Menu**

- [ ] Pause overlay (freeze game)
- [ ] Resume option
- [ ] Restart match
- [ ] Return to character select
- [ ] Quit to main menu

### **Settings Menu**

- [ ] Volume controls (music, SFX)
- [ ] Control remapping
- [ ] Screen settings
- [ ] Save/load settings

### **Main Menu**

- [ ] VS Mode (2 players)
- [ ] Arcade Mode (vs CPU)
- [ ] Settings
- [ ] Credits

---

## 🌟 Phase 5: Additional Content

### **New Characters**

- [ ] E. Honda
- [ ] Blanka
- [ ] Guile
- [ ] Chun-Li
- [ ] Zangief
- [ ] Dhalsim

### **New Stages**

- [ ] Ryu's stage (Japan)
- [ ] Guile's stage (USA)
- [ ] Blanka's stage (Brazil)
- [ ] Chun-Li's stage (China)

### **Polish & Effects**

- [ ] Screen shake on heavy hits
- [ ] Hit-stop (freeze frames on impact)
- [ ] Particle effects
- [ ] Improved visual effects
- [ ] Better UI animations

---

## 📅 Estimated Timeline

- **Phase 1:** 3-4 weeks
- **Phase 2:** 1-2 weeks
- **Phase 3:** 1-2 weeks
- **Phase 4:** 2-3 weeks
- **Phase 5:** 4-6 weeks (per character/stage)

**Total MVP (Phases 1-3):** ~6-8 weeks  
**Full Game (All Phases):** ~4-6 months

---

## 🎯 Current Priority

**Blocking Mechanic** - See `BLOCKING_IMPLEMENTATION.md` for details

**Next Up:** Crouch attacks → Win/Lose conditions → Round transitions
