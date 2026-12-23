# Blocking

**Status:** Done in M2  
**Last Updated:** December 23, 2026

---

## 🎯 Rules

- Hold **back** to block standing, **back + down** to block crouching.
- A hit is blocked if you are holding back when it lands, on the ground, and not attacking, jumping or being hit.
- Holding back only shows the guard pose while an attack or fireball is close. Otherwise you walk backwards, or stay crouched.
- You can't attack while guarding. You can jump out of a guard.
- A second hit during block-stun is always blocked.

| Blocked attack | Damage | Score | Block-stun (after the 15-frame hit freeze) |
| -------------- | ------ | ----- | ------------------------------------------ |
| Light          | 3      | 50    | 8 frames                                   |
| Medium         | 5      | 150   | 12 frames                                  |
| Heavy          | 7      | 250   | 16 frames                                  |

A Hadouken counts as a heavy attack. Pushback is the same as for an unblocked hit.

---

## 🔧 Where It Lives

| File                                          | What                                                                       |
| --------------------------------------------- | -------------------------------------------------------------------------- |
| `src/constants/fighter.js`                    | `BLOCK_*` values, block states, `blockValidFrom`                           |
| `src/entities/fighters/Fighter.js`            | `isThreatened`, `shouldGuard`, `isBlockingHit` and the block state handlers |
| `src/scenes/BattleScene.js`                   | Chip damage, half score and the spark, through the `isBlocked` argument    |
| `src/entities/fighters/shared/BlockSplash.js` | Orange block spark from `decals.png`                                       |
| `Ken.js`, `Ryu.js`                            | The `block-*` frames                                                       |

- `shouldGuard` decides when the guard **pose** goes up.
- `isBlockingHit` decides if a hit that landed is **blocked**. It only looks at the input and the current state, so a block also works on the first frame, before the pose is visible.

---

## 🎨 Sprites

- **Ken:** real block sprites, at y 3178 to 3211 on his sheet.
- **Ryu:** no block sprites on his sheet, so he reuses other poses. To replace them, change the four `block-*` frames in `Ryu.js`.

| Frame              | Ryu pose used             |
| ------------------ | ------------------------- |
| `block-stand`      | Start of his medium punch |
| `block-stand-hit`  | First frame of crouching  |
| `block-crouch`     | Crouch turn 1             |
| `block-crouch-hit` | Crouch turn 2             |

---

## 🚀 Later

1. **Block sound** - a real sound instead of the light hit sound
2. **High/low blocking** - low kicks have to be blocked crouching, jump attacks standing
3. **No KO from chip damage** - decide this together with KOs in M3
