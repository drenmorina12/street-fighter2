import { FighterId, SpecialMoveDirection } from "./fighter.js";

// What the move list shows for each fighter, facing right. There has to be a
// space between directions, buttons and words. P and K are any punch or kick,
// LP to HK a certain one, and the list shows the player's own keys for them.
// The small font only has capital letters.
//
// Moves that need a charge can have its direction at the end. Their name lights
// up when it's ready.
//
// The combos all work from up close, against everyone. The special can have any
// strength, unless there is a button in front of its name
const THROW = ["THROW", "→/← MP + MK"];

const shotoMoveList = {
  moves: [
    ["HADOUKEN", "↓↘→ P"],
    ["SHORYUKEN", "→↓↘ P"],
    ["TATSUMAKI", "↓↙← K"],
    ["AIR TATSUMAKI", "↓↙← K"],
    THROW,
  ],
  combos: ["↓ MP > HADOUKEN", "↓ HP > HP HADOUKEN", "JUMP HK > ↓ MK"],
};

export const moveLists = {
  [FighterId.RYU]: shotoMoveList,
  [FighterId.KEN]: shotoMoveList,
  [FighterId.GUILE]: {
    moves: [
      ["SONIC BOOM", "HOLD ←, → P", SpecialMoveDirection.BACKWARD],
      ["FLASH KICK", "HOLD ↓, ↑ K", SpecialMoveDirection.DOWN],
      THROW,
    ],
    combos: [
      "HOLD ↙ MK > SONIC BOOM",
      "HOLD ↙ MK > FLASH KICK",
      "JUMP HP > ↓ HK",
    ],
  },
  [FighterId.CAMMY]: {
    moves: [
      ["SPIRAL ARROW", "↓↘→ K"],
      ["CANNON SPIKE", "→↓↘ K"],
      ["SPIN KNUCKLE", "←↓→ P"],
      THROW,
    ],
    combos: ["↓ MK > SPIRAL ARROW", "↓ HP > SPIRAL ARROW", "JUMP HK > ↓ MK"],
  },
  [FighterId.SAGAT]: {
    moves: [
      ["TIGER SHOT", "↓↘→ P"],
      ["LOW TIGER SHOT", "↓↘→ K"],
      ["TIGER UPPERCUT", "→↓↘ P"],
      ["TIGER KNEE", "→↓↘ K"],
      THROW,
    ],
    combos: [
      "↓ MP > LOW TIGER SHOT",
      "↓ HP > LOW TIGER SHOT",
      "JUMP HK > ↓ MP",
    ],
  },
  [FighterId.BLANKA]: {
    moves: [
      ["ROLLING ATTACK", "HOLD ←, → P", SpecialMoveDirection.BACKWARD],
      ["BACKSTEP ROLL", "HOLD ←, → K", SpecialMoveDirection.BACKWARD],
      ["VERTICAL ROLL", "HOLD ↓, ↑ K", SpecialMoveDirection.DOWN],
      ["ELECTRIC THUNDER", "TAP P FAST"],
      THROW,
    ],
    combos: [
      "HOLD ↙ MK > HP ROLLING ATTACK",
      "HOLD ↙ MP > HP ROLLING ATTACK",
      "JUMP HP > ↓ HK",
    ],
  },
  [FighterId.BISON]: {
    moves: [
      ["PSYCHO CRUSHER", "HOLD ←, → P", SpecialMoveDirection.BACKWARD],
      ["SCISSOR KICK", "HOLD ←, → K", SpecialMoveDirection.BACKWARD],
      ["HEAD PRESS", "HOLD ↓, ↑ K", SpecialMoveDirection.DOWN],
      ["SKULL DIVER", "HEAD PRESS > P"],
      THROW,
    ],
    combos: [
      "HOLD ↙ MK > SCISSOR KICK",
      "HOLD ↙ HP > PSYCHO CRUSHER",
      "JUMP HK > ↓ HK",
    ],
  },
  [FighterId.DHALSIM]: {
    moves: [
      ["YOGA FIRE", "↓↘→ P"],
      ["YOGA FLAME", "↓↙← P"],
      ["YOGA BLAST", "↓↙← K"],
      ["TELEPORT", "→↓↘ P OR K"],
      ["DIVE", "JUMP ↓ + P OR K"],
      THROW,
    ],
    combos: ["↓ MK > YOGA FIRE", "HP > YOGA FIRE", "JUMP HK > ↓ MK"],
  },
  [FighterId.ZANGIEF]: {
    moves: [
      ["PILEDRIVER", "←↙↓↘→ P"],
      ["RUNNING GRAB", "←↙↓↘→ K"],
      ["BANISHING FLAT", "→↓↘ P"],
      ["DOUBLE LARIAT", "LP + MP"],
      ["QUICK LARIAT", "LK + MK"],
      ["DIVE", "JUMP ↓ + HP OR MK"],
      THROW,
    ],
    combos: [
      "↓ MK > HP BANISHING FLAT",
      "↓ HP > HP BANISHING FLAT",
      "JUMP HP > ↓ MK",
    ],
  },
};
