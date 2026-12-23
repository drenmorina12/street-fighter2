import { TIME_DELAY } from "./battle.js";
import { FRAME_TIME } from "./game.js";

export const PUSH_FRICTION = 66;
export const FIGHTER_START_DISTANCE = 88;
export const FIGHTER_HURT_DELAY = 7 + 8;
export const FIGHTER_DEFAULT_WIDTH = 40;

export const FighterDirection = {
  LEFT: -1,
  RIGHT: 1,
};

export const FighterId = {
  KEN: "Ken",
  RYU: "Ryu",
};

export const FighterAttackType = {
  PUNCH: "punch",
  KICK: "kick",
};

export const FighterAttackStrength = {
  LIGHT: "light",
  MEDIUM: "medium",
  HEAVY: "heavy",
};

export const FighterHurtBox = {
  HEAD: "head",
  BODY: "body",
  FEET: "feet",
};

export const FighterHurtBy = {
  FIGHTER: "fighter",
  FIREBALL: "fireball",
};

export const FighterAttackBaseData = {
  [FighterAttackStrength.LIGHT]: {
    score: 100,
    damage: 12,
    slide: {
      velocity: -12 * FRAME_TIME,
      friction: 600,
    },
  },
  [FighterAttackStrength.MEDIUM]: {
    score: 300,
    damage: 20,
    slide: {
      velocity: -16 * FRAME_TIME,
      friction: 600,
    },
  },
  [FighterAttackStrength.HEAVY]: {
    score: 500,
    damage: 28,
    slide: {
      velocity: -22 * FRAME_TIME,
      friction: 800,
    },
  },
};

// Blocking
export const BLOCK_DAMAGE_MULTIPLIER = 0.25;
export const BLOCK_SCORE_MULTIPLIER = 0.5;
export const BLOCK_ATTACK_DISTANCE = 130; // Just past the longest attack
export const BLOCK_FIREBALL_DISTANCE = 120;

// Frames of block-stun, counted after the hit freeze (FIGHTER_HURT_DELAY)
export const BLOCK_STUN_DURATION = {
  [FighterAttackStrength.LIGHT]: 8,
  [FighterAttackStrength.MEDIUM]: 12,
  [FighterAttackStrength.HEAVY]: 16,
};

// Knockdowns: how fast the victim flies up and back
export const KNOCKDOWN_VELOCITY = { x: -90, y: -220 };
export const KO_VELOCITY = { x: -150, y: -300 };

export const FighterState = {
  IDLE: "idle",
  WALK_FORWARDS: "walkForwards",
  WALK_BACKWARDS: "walkBackwards",
  JUMP_START: "jumpStart",
  JUMP_UP: "jumpUp",
  JUMP_FORWARDS: "jumpForwards",
  JUMP_BACKWARDS: "jumpBackwards",
  JUMP_LAND: "jumpLand",
  CROUCH: "crouch",
  CROUCH_DOWN: "crouchDown",
  CROUCH_UP: "crouchUp",
  IDLE_TURN: "idleTurn",
  CROUCH_TURN: "crouchTurn",
  LIGHT_PUNCH: "lightPunch",
  MEDIUM_PUNCH: "mediumPunch",
  HEAVY_PUNCH: "heavyPunch",
  LIGHT_KICK: "lightKick",
  MEDIUM_KICK: "mediumKick",
  HEAVY_KICK: "heavyKick",
  HURT_HEAD_LIGHT: "hurt-head-light",
  HURT_HEAD_MEDIUM: "hurt-head-medium",
  HURT_HEAD_HEAVY: "hurt-head-heavy",
  HURT_BODY_LIGHT: "hurt-body-light",
  HURT_BODY_MEDIUM: "hurt-body-medium",
  HURT_BODY_HEAVY: "hurt-body-heavy",
  SPECIAL_1: "special-1",
  BLOCK_STAND: "blockStand",
  BLOCK_CROUCH: "blockCrouch",
  BLOCK_STAND_HIT: "blockStandHit",
  BLOCK_CROUCH_HIT: "blockCrouchHit",
  CROUCH_LIGHT_PUNCH: "crouchLightPunch",
  CROUCH_MEDIUM_PUNCH: "crouchMediumPunch",
  CROUCH_HEAVY_PUNCH: "crouchHeavyPunch",
  CROUCH_LIGHT_KICK: "crouchLightKick",
  CROUCH_MEDIUM_KICK: "crouchMediumKick",
  CROUCH_HEAVY_KICK: "crouchHeavyKick",
  HURT_CROUCH_LIGHT: "hurt-crouch-light",
  HURT_CROUCH_MEDIUM: "hurt-crouch-medium",
  HURT_CROUCH_HEAVY: "hurt-crouch-heavy",
  KNOCKDOWN: "knockdown",
  LYING: "lying",
  GET_UP: "getUp",
  VICTORY: "victory",
};

export const FrameDelay = {
  FREEZE: 0,
  TRANSITION: -1,
};

export const PushBox = {
  IDLE: [-16, -80, 32, 78],
  JUMP: [-16, -91, 32, 66],
  BEND: [-16, -58, 32, 58],
  CROUCH: [-16, -50, 32, 50],
  LYING: [-16, -20, 32, 20],
};

export const HurtBox = {
  IDLE: [
    [-8, -88, 24, 16],
    [-26, -74, 40, 42],
    [-26, -31, 40, 32],
  ],
  BACKWARDS: [
    [-19, -88, 24, 16],
    [-26, -74, 40, 42],
    [-26, -31, 40, 32],
  ],
  FORWARDS: [
    [-3, -88, 24, 16],
    [-26, -74, 40, 42],
    [-26, -31, 40, 32],
  ],
  JUMP: [
    [-13, -106, 28, 18],
    [-26, -90, 40, 42],
    [-22, -66, 38, 18],
  ],
  BEND: [
    [-2, -68, 24, 18],
    [-16, -53, 44, 24],
    [-16, -24, 44, 24],
  ],
  CROUCH: [
    [6, -61, 24, 18],
    [-16, -46, 44, 24],
    [-16, -24, 44, 24],
  ],
  BLOCK_CROUCH: [
    [-5, -61, 24, 18],
    [-16, -46, 44, 24],
    [-16, -24, 44, 24],
  ],
  PUNCH: [
    [11, -94, 24, 18],
    [-7, -77, 40, 43],
    [-7, -33, 40, 33],
  ],
};

export const crouchAttackStates = [
  FighterState.CROUCH_LIGHT_PUNCH,
  FighterState.CROUCH_MEDIUM_PUNCH,
  FighterState.CROUCH_HEAVY_PUNCH,
  FighterState.CROUCH_LIGHT_KICK,
  FighterState.CROUCH_MEDIUM_KICK,
  FighterState.CROUCH_HEAVY_KICK,
];

export const crouchAttackValidFrom = [
  FighterState.CROUCH,
  FighterState.CROUCH_DOWN,
  FighterState.CROUCH_TURN,
];

export const hurtCrouchStates = [
  FighterState.HURT_CROUCH_LIGHT,
  FighterState.HURT_CROUCH_MEDIUM,
  FighterState.HURT_CROUCH_HEAVY,
];

// States that use the crouching hit reaction and go back to a crouch when done
export const crouchingStates = [
  FighterState.CROUCH,
  FighterState.CROUCH_DOWN,
  FighterState.CROUCH_UP,
  FighterState.CROUCH_TURN,
  FighterState.BLOCK_CROUCH,
  FighterState.BLOCK_CROUCH_HIT,
  ...crouchAttackStates,
  ...hurtCrouchStates,
];

// A fighter who is down can't be hit
export const invincibleStates = [
  FighterState.KNOCKDOWN,
  FighterState.LYING,
  FighterState.GET_UP,
];

// States that can still block an attack while holding back
export const blockValidFrom = [
  FighterState.IDLE,
  FighterState.IDLE_TURN,
  FighterState.WALK_FORWARDS,
  FighterState.WALK_BACKWARDS,
  FighterState.CROUCH,
  FighterState.CROUCH_DOWN,
  FighterState.CROUCH_UP,
  FighterState.CROUCH_TURN,
  FighterState.BLOCK_STAND,
  FighterState.BLOCK_CROUCH,
  FighterState.BLOCK_STAND_HIT,
  FighterState.BLOCK_CROUCH_HIT,
];

export const hurtStateValidFrom = [
  FighterState.IDLE,
  FighterState.WALK_BACKWARDS,
  FighterState.WALK_FORWARDS,
  FighterState.JUMP_START,
  FighterState.JUMP_UP,
  FighterState.JUMP_FORWARDS,
  FighterState.JUMP_BACKWARDS,
  FighterState.JUMP_LAND,
  FighterState.CROUCH,
  FighterState.CROUCH_DOWN,
  FighterState.CROUCH_UP,
  FighterState.IDLE_TURN,
  FighterState.CROUCH_TURN,
  FighterState.LIGHT_PUNCH,
  FighterState.MEDIUM_PUNCH,
  FighterState.HEAVY_PUNCH,
  FighterState.LIGHT_KICK,
  FighterState.MEDIUM_KICK,
  FighterState.HEAVY_KICK,
  FighterState.HURT_HEAD_LIGHT,
  FighterState.HURT_HEAD_MEDIUM,
  FighterState.HURT_HEAD_HEAVY,
  FighterState.HURT_BODY_LIGHT,
  FighterState.HURT_BODY_MEDIUM,
  FighterState.HURT_BODY_HEAVY,
  FighterState.SPECIAL_1,
  FighterState.BLOCK_STAND,
  FighterState.BLOCK_CROUCH,
  ...crouchAttackStates,
  ...hurtCrouchStates,
];

export const SpecialMoveDirection = {
  BACKWARD: "backward",
  BACKWARD_UP: "backward-up",
  UP: "up",
  FORWARD_UP: "forward-up",
  FORWARD: "forward",
  FORWARD_DOWN: "forward-down",
  DOWN: "down",
  BACKWARD_DOWN: "backward-down",
  NONE: "none",
};

export const SpecialMoveButton = {
  ANY_PUNCH: "any-punch",
  ANY_KICK: "any-kick",
};
