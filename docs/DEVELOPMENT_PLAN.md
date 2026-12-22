# Development Plan - Implementation Strategy

**Project:** Street Fighter 2 Clone  
**Last Updated:** December 22, 2026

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

### **M2: Full Ground Game** ⏳ Next

1. **Blocking** (1-2 days)

   - Foundation for defense
   - Correct the plan first, then build it for Ken, then Ryu
   - See: `BLOCKING_IMPLEMENTATION.md`

2. **Crouch Attacks** (2-3 days)

   - Extract 6 crouch attack sprites
   - Duplicate attack logic from standing attacks
   - Add to state machine
   - Add a crouching hit reaction

### **M3: Complete Match**

1. **Win/Lose Conditions** (2 days)

   - Add health check in BattleScene
   - Add timer check
   - Freeze fighters on round end
   - Track rounds won

2. **Round Transitions** (3 days)

   - Create overlay system
   - "FIGHT!" announcement
   - "K.O." animation
   - Victory poses
   - Round counter

### **M4: Full Movesets**

1. **Additional Special Moves** (2-3 days)

   - Shoryuken (easier input than Hadouken)
   - Tatsumaki (similar to Hadouken)
   - Reuse special move detection system

2. **Throws** (3-4 days)

   - Most complex - requires two-fighter sync
   - Do this after other mechanics work

3. **Combo Linking** (3-4 days) - OPTIONAL
   - Add if you want advanced gameplay

### **M5: Single Player**

1. **Simple Reactive AI** (1 week)

```javascript
class AIController {
  update(fighter, opponent, time) {
    const distance = this.getDistance(fighter, opponent)

    // Simple behavior tree
    if (distance > 150) this.walkForward()
    else if (distance < 60) this.randomAttack()
    else if (Math.random() < 0.1) this.hadouken()
  }
}
```

2. **Difficulty Levels** (1 week)

   - Extract AI logic into configurable behaviors
   - Easy: Long delays, never blocks
   - Medium: Normal reactions, sometimes blocks
   - Hard: Fast reactions, blocks often, uses combos

**Integration points:**

- Modify `InputHandler.js` to check if player is AI
- Create `AIController.js` with behavior logic
- Difficulty selection goes into character select in M6

### **M6: Real Game**

1. **Pause Menu** (1 day)

   - Easiest - just an overlay
   - Test with existing battle scene

2. **Character Select** (2-3 days)

   - Create new scene: `CharacterSelectScene.js`
   - Grid of portraits
   - Cursor navigation
   - Pass selected characters to BattleScene

3. **Main Menu** (1 day)

   - Simple scene with buttons
   - Navigate to other scenes

4. **Settings Menu** (2 days)
   - Volume sliders
   - Control remapping UI
   - Save to localStorage

### **After M6: More Content**

**Per character (~1 week each):**

1. Extract sprite coordinates
2. Create character class (extend Fighter)
3. Add unique special moves
4. Balance damage/speed values
5. Test against existing characters

**Per stage (~2-3 days each):**

1. Create stage class (similar to KenStage)
2. Add background layers
3. Add animated elements
4. Add music

---

## 🔧 Technical Implementation Notes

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
      Ken.js, Ryu.js      # Character-specific data
      shared/             # Shared components (shadows, effects)
      special/            # Special move entities (fireballs)

  scenes/
    BattleScene.js        # Main gameplay
    CharacterSelectScene.js  # To be created
    MainMenuScene.js      # To be created

  engine/
    AIController.js       # To be created
    InputHandler.js       # Existing - may need AI integration

  constants/
    fighter.js            # Add new states here
    battle.js             # Match/round configuration
```

### **Testing Strategy:**

1. **Unit testing:** Test each state transition
2. **Integration testing:** Test full attack sequences
3. **Play testing:** Actually play the game
4. **Balance testing:** Make sure it's fun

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

**Done:** M1 (Solid base)  
**Next:** M2 (Full ground game), starting with blocking  
**See:** `BLOCKING_IMPLEMENTATION.md`
