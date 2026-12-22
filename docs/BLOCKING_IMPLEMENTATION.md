# Blocking Mechanic Implementation

## 📋 Overview

Implementing Street Fighter 2 style blocking mechanic where holding back (away from opponent) enters a blocking stance that reduces damage and prevents full hit reactions.

**Planned:** October 27, 2025  
**Status:** Not started, first task in M2  
**Priority:** High (Core gameplay mechanic)

---

## ⚠️ Known Issues (Fix Before Building)

Found while reviewing this plan against the code. The steps below still contain them.

1. **Damage is the wrong way round (steps 6 and 7).** Step 7 treats a missing `position` as a block. Punches and kicks always send a position, so blocked ones would do full damage. Fireballs never send one, so unblocked ones would do chip damage. Pass an explicit `blocked` flag instead.
2. **Step 7 has health and score swapped.** `BattleScene.handleAttackHit` now takes `attackerId, victimId`. Damage goes to the victim and score to the attacker.
3. **Block-stun is too short.** Every hit freezes both fighters for 15 frames (`FIGHTER_HURT_DELAY`), so 8 and 12 frames of stun end during the freeze. Start counting after it.
4. **The 150px rule stops you walking backwards** near the opponent. Only block when the opponent is attacking or a fireball is close.
5. **Some state changes are missing.** `validFrom` has to allow standing block ↔ crouching block, block → idle and crouch, and a second hit during block-stun.
6. **Step 5 only starts a block from idle or crouch.** It also has to work while already walking backwards.
7. **Sprites.** Ken's row is right, but the x positions are off. Ryu's sheet is only 2852px tall and no matching block poses were found on it, so he needs another source or a reused pose.

---

## 🎯 Design Decisions

### Blocking Style: **Auto-Block (SF2 Classic)**

**How it works:**

- Holding **BACK** (away from opponent) = **Blocking stance**
- Player enters visible block animation BEFORE being hit
- When hit while blocking → Reduced damage (25% chip damage) + block-stun
- Cannot attack while blocking (prevents spam)

**When to enter block stance:**

- Holding back + close to opponent (< 150px)
- OR holding back + opponent is attacking
- Otherwise → normal walk backwards

**Blocking prevents:**

- Full damage (takes only 25% chip damage)
- Full hit-stun and knockback
- Being combo'd

**Cannot block:**

- Throws/grabs (to be implemented later)
- While in the air (no air blocking in SF2)
- While attacking
- During recovery frames

---

## 🎨 Sprite Locations

### **Ken Blocking Sprites**

- **Location:** Row 29, Y position ~3200px
- **Sheet:** `images/ken.png`

**Frames needed:**

1. Standing block pose (arms up/defensive)
2. Crouching block pose (low defensive)
3. Block-hit impact frame (optional - shows impact)

### **Ryu Blocking Sprites**

- **Location:** Similar to Ken, needs verification
- **Sheet:** `images/ryu.png`

**Estimated coordinates** (to be verified):

```javascript
// Ken
["block-stand", [[[16, 3176, 56, 88], [30, 85]], PushBox.IDLE, HurtBox.IDLE]],
["block-crouch", [[[80, 3192, 56, 72], [28, 69]], PushBox.CROUCH, HurtBox.CROUCH]],
["block-stand-hit", [[[144, 3176, 56, 88], [30, 85]], PushBox.IDLE, HurtBox.IDLE]],
["block-crouch-hit", [[[208, 3192, 56, 72], [28, 69]], PushBox.CROUCH, HurtBox.CROUCH]],
```

---

## 🔧 Implementation Plan

### **Step 1: Add Constants** ✅ (To Do)

**File:** `src/constants/fighter.js`

```javascript
export const FighterState = {
  // ... existing states ...
  BLOCK_STAND: 'blockStand',
  BLOCK_CROUCH: 'blockCrouch',
  BLOCK_STAND_HIT: 'blockStandHit',
  BLOCK_CROUCH_HIT: 'blockCrouchHit'
}

// Blocking configuration
export const BLOCK_DAMAGE_MULTIPLIER = 0.25 // Take 25% chip damage
export const BLOCK_STUN_DURATION = {
  [FighterAttackStrength.LIGHT]: 8, // frames of block-stun
  [FighterAttackStrength.MEDIUM]: 12,
  [FighterAttackStrength.HEAVY]: 16
}
```

---

### **Step 2: Add Frame Data** ✅ (To Do)

**Files:** `src/entities/fighters/Ken.js`, `src/entities/fighters/Ryu.js`

Add to `frames` Map:

```javascript
// Standing Block
["block-stand", [[[x, y, width, height], [originX, originY]], PushBox.IDLE, HurtBox.IDLE]],

// Crouching Block
["block-crouch", [[[x, y, width, height], [originX, originY]], PushBox.CROUCH, HurtBox.CROUCH]],

// Block Hit Frames (optional)
["block-stand-hit", [[[x, y, width, height], [originX, originY]], PushBox.IDLE, HurtBox.IDLE]],
["block-crouch-hit", [[[x, y, width, height], [originX, originY]], PushBox.CROUCH, HurtBox.CROUCH]],
```

Add to `animations` object:

```javascript
[FighterState.BLOCK_STAND]: [
  ["block-stand", FrameDelay.FREEZE], // Hold this frame
],
[FighterState.BLOCK_CROUCH]: [
  ["block-crouch", FrameDelay.FREEZE],
],
[FighterState.BLOCK_STAND_HIT]: [
  ["block-stand-hit", 3],
  ["block-stand", FrameDelay.TRANSITION],
],
[FighterState.BLOCK_CROUCH_HIT]: [
  ["block-crouch-hit", 3],
  ["block-crouch", FrameDelay.TRANSITION],
],
```

---

### **Step 3: Add State Machine Logic** ✅ (To Do)

**File:** `src/entities/fighters/Fighter.js`

#### Add new properties:

```javascript
class Fighter {
  // ... existing properties ...
  blockStunTimer = 0
  isInBlockStun = false
}
```

#### Add state definitions:

```javascript
states = {
  // ... existing states ...

  [FighterState.BLOCK_STAND]: {
    init: this.handleBlockInit.bind(this),
    update: this.handleBlockStandState.bind(this),
    validFrom: [
      FighterState.IDLE,
      FighterState.WALK_BACKWARDS,
      FighterState.BLOCK_STAND_HIT,
      FighterState.IDLE_TURN
    ]
  },

  [FighterState.BLOCK_CROUCH]: {
    init: this.handleBlockInit.bind(this),
    update: this.handleBlockCrouchState.bind(this),
    validFrom: [
      FighterState.CROUCH,
      FighterState.CROUCH_DOWN,
      FighterState.BLOCK_CROUCH_HIT,
      FighterState.CROUCH_TURN
    ]
  },

  [FighterState.BLOCK_STAND_HIT]: {
    init: this.handleBlockHitInit.bind(this),
    update: this.handleBlockHitState.bind(this),
    validFrom: [FighterState.BLOCK_STAND]
  },

  [FighterState.BLOCK_CROUCH_HIT]: {
    init: this.handleBlockHitInit.bind(this),
    update: this.handleBlockHitState.bind(this),
    validFrom: [FighterState.BLOCK_CROUCH]
  }
}
```

---

### **Step 4: Implement State Handlers** ✅ (To Do)

**File:** `src/entities/fighters/Fighter.js`

```javascript
// Initialize blocking state
handleBlockInit() {
  this.resetVelocities();
}

// Initialize block-hit state
handleBlockHitInit(time, attackStrength) {
  this.resetVelocities();
  this.blockStunTimer = time.previous + BLOCK_STUN_DURATION[attackStrength] * FRAME_TIME;
  this.isInBlockStun = true;
}

// Standing block state update
handleBlockStandState(time) {
  // If no longer holding back, return to idle
  if (!control.isBackward(this.playerId, this.direction)) {
    this.changeState(FighterState.IDLE, time);
    return;
  }

  // If pressing down, switch to crouch block
  if (control.isDown(this.playerId)) {
    this.changeState(FighterState.BLOCK_CROUCH, time);
  }
}

// Crouching block state update
handleBlockCrouchState(time) {
  // If no longer holding back or down, exit block
  if (!control.isBackward(this.playerId, this.direction) ||
      !control.isDown(this.playerId)) {
    this.changeState(FighterState.CROUCH, time);
    return;
  }
}

// Block-hit state update (works for both stand and crouch)
handleBlockHitState(time) {
  // Wait for block-stun to expire
  if (time.previous < this.blockStunTimer) {
    return;
  }

  this.isInBlockStun = false;

  // Return to appropriate block state based on input
  if (control.isBackward(this.playerId, this.direction)) {
    if (control.isDown(this.playerId)) {
      this.changeState(FighterState.BLOCK_CROUCH, time);
    } else {
      this.changeState(FighterState.BLOCK_STAND, time);
    }
  } else {
    // No longer blocking, return to idle/crouch
    const newState = control.isDown(this.playerId)
      ? FighterState.CROUCH
      : FighterState.IDLE;
    this.changeState(newState, time);
  }
}

// Helper: Check if should enter block stance
shouldEnterBlockStance() {
  // Enter block if close to opponent
  const distance = Math.abs(this.position.x - this.opponent.position.x);
  if (distance < 150) return true;

  // Or if opponent is attacking
  if (this.opponent.isAttacking()) return true;

  return false;
}

// Helper: Check if currently attacking
isAttacking() {
  return [
    FighterState.LIGHT_PUNCH,
    FighterState.MEDIUM_PUNCH,
    FighterState.HEAVY_PUNCH,
    FighterState.LIGHT_KICK,
    FighterState.MEDIUM_KICK,
    FighterState.HEAVY_KICK,
    FighterState.SPECIAL_1,
  ].includes(this.currentState);
}

// Helper: Check if currently blocking
isBlocking() {
  return [
    FighterState.BLOCK_STAND,
    FighterState.BLOCK_CROUCH,
    FighterState.BLOCK_STAND_HIT,
    FighterState.BLOCK_CROUCH_HIT,
  ].includes(this.currentState);
}
```

---

### **Step 5: Modify Input Handling** ✅ (To Do)

**File:** `src/entities/fighters/Fighter.js`

Update `handleIdleState()`:

```javascript
handleIdleState(time) {
  // CHECK FOR BLOCKING FIRST (new)
  if (control.isBackward(this.playerId, this.direction)) {
    if (this.shouldEnterBlockStance()) {
      this.changeState(FighterState.BLOCK_STAND, time);
      return;
    }
    // Otherwise walk backwards (existing behavior)
    this.changeState(FighterState.WALK_BACKWARDS, time);
    return;
  }

  // Rest of existing idle state logic...
  if (control.isUp(this.playerId)) {
    this.changeState(FighterState.JUMP_START, time);
  }
  // ... etc
}
```

Update `handleCrouchState()`:

```javascript
handleCrouchState(time) {
  if (!control.isDown(this.playerId)) {
    this.changeState(FighterState.CROUCH_UP, time);
    return;
  }

  // CHECK FOR CROUCH BLOCKING (new)
  if (control.isBackward(this.playerId, this.direction)) {
    this.changeState(FighterState.BLOCK_CROUCH, time);
    return;
  }

  // Existing crouch turn logic...
  const newDirection = this.getDirection();
  if (newDirection !== this.direction) {
    this.direction = newDirection;
    this.changeState(FighterState.CROUCH_TURN, time);
  }
}
```

---

### **Step 6: Modify Attack Detection** ✅ (To Do)

**File:** `src/entities/fighters/Fighter.js`

Update `handleAttackHit()` method:

```javascript
handleAttackHit(time, attackStrength, attackType, hitPosition, hurtLocation, hurtBy) {
  // NEW: Check if opponent is blocking
  if (this.isBlocking()) {
    this.handleBlockedAttack(time, attackStrength, attackType, hitPosition);
    return; // Exit early - don't apply full damage
  }

  // Existing hit logic for non-blocked attacks...
  const newState = this.getHitState(attackStrength, hurtLocation);
  const { velocity, friction } = FighterAttackBaseData[attackStrength].slide;

  this.hurtBy = hurtBy;
  this.slideVelocity = velocity;
  this.slideFriction = friction;
  this.attackStruck = true;

  playSound(this.soundHits[attackStrength][attackType]);
  this.onAttackHit(time, this.opponent.playerId, this.playerId, hitPosition, attackStrength);
  this.changeState(newState, time);

  if (!ENABLE_DEBUG) return;
  DEBUG.logHit(this, attackStrength, hurtLocation);
}

// NEW METHOD: Handle blocked attacks
handleBlockedAttack(time, attackStrength, attackType, hitPosition) {
  // Apply chip damage (25% of normal)
  const chipDamage = Math.floor(
    FighterAttackBaseData[attackStrength].damage * BLOCK_DAMAGE_MULTIPLIER
  );

  // Update score for attacker (partial points)
  this.onAttackHit(
    time,
    this.opponent.playerId,
    this.playerId,
    hitPosition,
    attackStrength
  );

  // Determine which block-hit state to enter
  const blockHitState = this.currentState === FighterState.BLOCK_STAND
    ? FighterState.BLOCK_STAND_HIT
    : FighterState.BLOCK_CROUCH_HIT;

  // Change to block-hit state with attack strength for stun duration
  this.changeState(blockHitState, time, attackStrength);

  // TODO: Play block sound effect
  // TODO: Spawn block spark visual effect at hitPosition

  if (ENABLE_DEBUG) {
    console.log(`BLOCKED! Chip damage: ${chipDamage}, Block-stun: ${BLOCK_STUN_DURATION[attackStrength]} frames`);
  }
}
```

---

### **Step 7: Update BattleScene** ✅ (To Do)

**File:** `src/scenes/BattleScene.js`

Update `handleAttackHit()` to handle chip damage:

```javascript
handleAttackHit(time, playerId, opponentId, position, strength) {
  // Check if attack was blocked (indicated by position being null or specific flag)
  const wasBlocked = !position; // You may need to adjust this logic

  if (wasBlocked) {
    // Partial score for blocked attacks
    gameState.fighters[opponentId].score +=
      Math.floor(FighterAttackBaseData[strength].score * 0.5);

    // Chip damage
    gameState.fighters[playerId].hitPoints -=
      Math.floor(FighterAttackBaseData[strength].damage * BLOCK_DAMAGE_MULTIPLIER);
  } else {
    // Full damage for unblocked attacks
    gameState.fighters[opponentId].score += FighterAttackBaseData[strength].score;
    gameState.fighters[playerId].hitPoints -= FighterAttackBaseData[strength].damage;

    // Spawn hit splash effect
    this.entities.add(
      this.getHitSplashClass(strength),
      time,
      position.x,
      position.y,
      playerId
    );
  }

  this.hurtTimer = time.previous + FIGHTER_HURT_DELAY * FRAME_TIME;
  this.fighterDrawOrder = [opponentId, playerId];
}
```

---

## 🎮 Testing Checklist

Once implemented, test these scenarios:

### Standing Block:

- [ ] Hold back while standing → enters block stance
- [ ] Get hit while in block stance → takes chip damage, enters block-stun
- [ ] Block-stun duration matches attack strength
- [ ] Can block light/medium/heavy punches
- [ ] Can block light/medium/heavy kicks
- [ ] Release back during block → returns to idle
- [ ] Health bar decreases by 25% (chip damage)

### Crouching Block:

- [ ] Hold back + down while crouching → enters crouch block
- [ ] Get hit while crouch blocking → takes chip damage
- [ ] Can block standing attacks while crouching
- [ ] Release back/down → returns to crouch/idle

### Block Stun:

- [ ] Cannot move during block-stun
- [ ] Light attacks = short stun (~8 frames)
- [ ] Heavy attacks = long stun (~16 frames)
- [ ] Can re-enter block after stun ends

### Edge Cases:

- [ ] Cannot block while attacking
- [ ] Cannot block while jumping
- [ ] Cannot block during recovery frames
- [ ] Walk backwards works when far from opponent
- [ ] Block auto-activates when close to opponent

### Visual/Audio:

- [ ] Block animation plays correctly
- [ ] Block-hit animation shows impact
- [ ] Block sound effect plays (TODO: add sound)
- [ ] Block spark effect spawns (TODO: add visual)

---

## 🔊 Assets Needed

### Sound Effects:

- `sound-block-hit.ogg` - Block impact sound
- (Potentially different sounds for light/medium/heavy blocks)

### Visual Effects:

- Block spark sprite (white/yellow flash on impact)
- Similar to hit splash but different visual

---

## 🚀 Future Enhancements

Once basic blocking works:

1. **Guard crush** - Too many blocks in a row = break block
2. **High/low blocking** - Must block high attacks standing, low attacks crouching
3. **Chip KO prevention** - Can't die from chip damage (SF2 rule)
4. **Perfect block** - Frame-perfect block = bonus?
5. **Block animation variety** - Different poses for different attacks

---

## 📝 Notes

- Blocking is a **core defensive mechanic** - get this right before moving to other features
- SF2 blocking is simple but effective - don't overcomplicate
- Test thoroughly with both Ken and Ryu
- Ensure block-stun creates proper spacing for footsies gameplay
- Consider adding visual feedback (screen shake?) for heavy blocked attacks

---

## 🔗 Related Files

**Constants:**

- `src/constants/fighter.js` - Fighter states and blocking constants

**Fighter Logic:**

- `src/entities/fighters/Fighter.js` - Base fighter class with blocking logic
- `src/entities/fighters/Ken.js` - Ken sprite data and animations
- `src/entities/fighters/Ryu.js` - Ryu sprite data and animations

**Battle System:**

- `src/scenes/BattleScene.js` - Attack hit detection and damage calculation

**Utilities:**

- `src/utils/collisions.js` - Hitbox/hurtbox collision detection

---

**Last Updated:** December 22, 2026  
**Next Session:** Fix the known issues above, then extract the sprite coordinates
