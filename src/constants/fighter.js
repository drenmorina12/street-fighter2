import { TIME_DELAY } from "./battle.js";
import { Control } from "./control.js";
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
  GUILE: "Guile",
  CAMMY: "Cammy",
  SAGAT: "Sagat",
  BLANKA: "Blanka",
  BISON: "M.Bison",
  DHALSIM: "Dhalsim",
  ZANGIEF: "Zangief",
};

export const FighterAttackType = {
  PUNCH: "punch",
  KICK: "kick",
};

export const FighterAttackStrength = {
  LIGHT: "light",
  MEDIUM: "medium",
  HEAVY: "heavy",
  THROW: "throw",
  PILEDRIVER: "piledriver",
};

// How an attack has to be blocked. Attacks without a height can be blocked both ways
export const FighterAttackHeight = {
  LOW: "low", // Only crouching
  OVERHEAD: "overhead", // Only standing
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

// Throws have no slide, and the fight doesn't stop for a moment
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
  [FighterAttackStrength.THROW]: {
    score: 1000,
    damage: 32,
  },
  [FighterAttackStrength.PILEDRIVER]: {
    score: 1500,
    damage: 48,
  },
};

// Blocking
export const BLOCK_DAMAGE_MULTIPLIER = 0.25;
export const BLOCK_SCORE_MULTIPLIER = 0.5;
export const BLOCK_ATTACK_DISTANCE = 150; // Just past the longest attack
export const LONG_ATTACK_DISTANCE = 240; // The same for Dhalsim's arms and legs
export const BLOCK_FIREBALL_DISTANCE = 120;

// These files are twice as loud as the other effects
export const BLOCK_SOUND_VOLUME = 0.05;
export const FALL_SOUND_VOLUME = 0.05;

// Frames of block-stun, counted after the hit freeze (FIGHTER_HURT_DELAY)
export const BLOCK_STUN_DURATION = {
  [FighterAttackStrength.LIGHT]: 8,
  [FighterAttackStrength.MEDIUM]: 12,
  [FighterAttackStrength.HEAVY]: 16,
};

// Knockdowns: how fast the victim flies up and back
export const KNOCKDOWN_VELOCITY = { x: -90, y: -220 };
export const KO_VELOCITY = { x: -150, y: -300 };

// Frames after a hit in which a normal attack can still be cancelled into a
// special move, counted after the hit freeze (FIGHTER_HURT_DELAY)
export const CANCEL_WINDOW = 4;
export const COMBO_TEXT_DURATION = 90 * FRAME_TIME;

// Throws
export const THROW_DISTANCE = 50; // Fighters touch at 32
export const THROW_INPUT_WINDOW = 6 * FRAME_TIME; // To press both buttons
export const THROW_PROTECTION = 10 * FRAME_TIME; // After a hit, a block or getting up
export const THROW_STEP_VELOCITY = 110; // Steps away if the victim lands too close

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
  SHOCKED: "shocked",
  KNOCKDOWN: "knockdown",
  LYING: "lying",
  GET_UP: "getUp",
  VICTORY: "victory",
  JUMP_LIGHT_PUNCH: "jumpLightPunch",
  JUMP_MEDIUM_PUNCH: "jumpMediumPunch",
  JUMP_HEAVY_PUNCH: "jumpHeavyPunch",
  JUMP_LIGHT_KICK: "jumpLightKick",
  JUMP_MEDIUM_KICK: "jumpMediumKick",
  JUMP_HEAVY_KICK: "jumpHeavyKick",
  SHORYUKEN: "shoryuken",
  TATSUMAKI: "tatsumaki",
  AIR_TATSUMAKI: "airTatsumaki",
  FLASH_KICK: "flashKick",
  SPIRAL_ARROW: "spiralArrow",
  CANNON_SPIKE: "cannonSpike",
  SPIN_KNUCKLE: "spinKnuckle",
  LOW_TIGER_SHOT: "lowTigerShot",
  TIGER_UPPERCUT: "tigerUppercut",
  TIGER_KNEE: "tigerKnee",
  ROLLING_ATTACK: "rollingAttack",
  BACKSTEP_ROLL: "backstepRoll",
  VERTICAL_ROLL: "verticalRoll",
  ROLL_BOUNCE: "rollBounce",
  ELECTRIC_THUNDER: "electricThunder",
  PSYCHO_CRUSHER: "psychoCrusher",
  SCISSOR_KICK: "scissorKick",
  HEAD_STOMP: "headStomp",
  STOMP_BOUNCE: "stompBounce",
  SKULL_DIVER: "skullDiver",
  YOGA_FLAME: "yogaFlame",
  YOGA_BLAST: "yogaBlast",
  YOGA_TELEPORT: "yogaTeleport",
  DRILL_KICK: "drillKick",
  YOGA_MUMMY: "yogaMummy",
  PILEDRIVER_GRAB: "piledriverGrab",
  RUNNING_GRAB: "runningGrab",
  SPINNING_PILEDRIVER: "spinningPiledriver",
  ATOMIC_SUPLEX: "atomicSuplex",
  FLYING_POWERBOMB: "flyingPowerbomb",
  DOUBLE_LARIAT: "doubleLariat",
  BANISHING_FLAT: "banishingFlat",
  BODY_SPLASH: "bodySplash",
  KNEE_DROP: "kneeDrop",
  SPECIAL_LAND: "specialLand",
  THROW_FORWARD: "throwForward",
  THROW_BACKWARD: "throwBackward",
  THROWN: "thrown",
  TOSSED: "tossed",
};

// How fast a thrown fighter flies up and back when let go
export const THROW_VELOCITY = {
  [FighterState.THROW_FORWARD]: { x: -170, y: -170 },
  [FighterState.THROW_BACKWARD]: { x: -190, y: -260 },
};

// Blanka bites instead. That already does the damage, so letting go doesn't
export const BITE_THROW_VELOCITY = {
  [FighterState.THROW_FORWARD]: { x: -150, y: -200, isHarmless: true },
  [FighterState.THROW_BACKWARD]: { x: -150, y: -200, isHarmless: true },
};

// The same for Dhalsim's forward throw
export const NOOGIE_THROW_VELOCITY = {
  [FighterState.THROW_FORWARD]: { x: -160, y: -190, isHarmless: true },
  [FighterState.THROW_BACKWARD]: { x: -200, y: -230 },
};

// Zangief. His grabs do the damage when someone hits the floor
export const WRESTLING_THROW_VELOCITY = {
  [FighterState.THROW_FORWARD]: { x: -70, y: -130 },
  [FighterState.THROW_BACKWARD]: { x: -120, y: -150 },
  [FighterState.SPINNING_PILEDRIVER]: { x: -150, y: -210, isHarmless: true },
  [FighterState.ATOMIC_SUPLEX]: { x: -110, y: -150, isHarmless: true },
  [FighterState.FLYING_POWERBOMB]: { x: -50, y: -110, isHarmless: true },
};

// The other voice files are louder than the Hadouken one
export const LOUD_VOICE_VOLUME = 0.07;
export const TIGER_VOICE_VOLUME = 0.045; // Louder still
export const SCREAM_VOLUME = 0.045;
export const ZAP_VOLUME = 0.045;

// Special moves: how far they go depends on the button
export const SHORYUKEN_VELOCITY = {
  [Control.LIGHT_PUNCH]: { x: 60, y: -300 },
  [Control.MEDIUM_PUNCH]: { x: 80, y: -370 },
  [Control.HEAVY_PUNCH]: { x: 110, y: -430 },
};

export const FLASH_KICK_VELOCITY = {
  [Control.LIGHT_KICK]: { x: 40, y: -300 },
  [Control.MEDIUM_KICK]: { x: 60, y: -360 },
  [Control.HEAVY_KICK]: { x: 80, y: -410 },
};

// A kick pressed slightly late can still turn a jump into a Flash Kick, a
// Vertical Roll or a Head Press, as long as the feet aren't higher than this
export const LATE_KICK_MAX_HEIGHT = 40;

// The Rolling Sobat, Guile's medium kick, hops towards the opponent
export const SOBAT_VELOCITY = 70;

export const TATSUMAKI_VELOCITY = { x: 200, y: -280 };
export const TATSUMAKI_HEIGHT = 26; // Hits standing fighters, goes over crouching ones
export const TATSUMAKI_SPINS = {
  [Control.LIGHT_KICK]: 2,
  [Control.MEDIUM_KICK]: 3,
  [Control.HEAVY_KICK]: 5,
};

// The air version keeps the speed of the jump, times this
export const AIR_TATSUMAKI_BOOST = {
  [Control.LIGHT_KICK]: 1,
  [Control.MEDIUM_KICK]: 1.2,
  [Control.HEAVY_KICK]: 1.4,
};

export const CANNON_SPIKE_VELOCITY = {
  [Control.LIGHT_KICK]: { x: 50, y: -300 },
  [Control.MEDIUM_KICK]: { x: 70, y: -360 },
  [Control.HEAVY_KICK]: { x: 90, y: -410 },
};

export const SPIRAL_ARROW_VELOCITY = 300;
export const SPIRAL_ARROW_SPINS = {
  [Control.LIGHT_KICK]: 3,
  [Control.MEDIUM_KICK]: 5,
  [Control.HEAVY_KICK]: 7,
};

export const SPIN_KNUCKLE_VELOCITY = 200;
export const SPIN_KNUCKLE_SPINS = {
  [Control.LIGHT_PUNCH]: 2,
  [Control.MEDIUM_PUNCH]: 3,
  [Control.HEAVY_PUNCH]: 4,
};

export const TIGER_UPPERCUT_VELOCITY = {
  [Control.LIGHT_PUNCH]: { x: 60, y: -280 },
  [Control.MEDIUM_PUNCH]: { x: 85, y: -350 },
  [Control.HEAVY_PUNCH]: { x: 110, y: -410 },
};

export const TIGER_KNEE_VELOCITY = {
  [Control.LIGHT_KICK]: { x: 170, y: -210 },
  [Control.MEDIUM_KICK]: { x: 210, y: -240 },
  [Control.HEAVY_KICK]: { x: 250, y: -270 },
};

// Blanka's rolls. He bounces back off whatever he hits
export const ROLL_HEIGHT = 24;
export const ROLL_LIFT_VELOCITY = -240;
export const ROLL_BOUNCE_VELOCITY = { x: -140, y: -230 };

export const ROLLING_ATTACK_VELOCITY = {
  [Control.LIGHT_PUNCH]: 280,
  [Control.MEDIUM_PUNCH]: 330,
  [Control.HEAVY_PUNCH]: 380,
};
export const ROLLING_ATTACK_SPINS = {
  [Control.LIGHT_PUNCH]: 2,
  [Control.MEDIUM_PUNCH]: 3,
  [Control.HEAVY_PUNCH]: 4,
};

export const BACKSTEP_VELOCITY = -170;
export const BACKSTEP_ROLL_VELOCITY = {
  [Control.LIGHT_KICK]: { x: 190, y: -330 },
  [Control.MEDIUM_KICK]: { x: 240, y: -350 },
  [Control.HEAVY_KICK]: { x: 290, y: -370 },
};

export const VERTICAL_ROLL_VELOCITY = {
  [Control.LIGHT_KICK]: { x: 70, y: -330 },
  [Control.MEDIUM_KICK]: { x: 90, y: -390 },
  [Control.HEAVY_KICK]: { x: 110, y: -440 },
};

// How long the Electric Thunder goes on after the last tap (ms)
export const ELECTRIC_THUNDER_TIME = 500;

// Bison's crouching heavy kick
export const SLIDE_VELOCITY = 260;

export const PSYCHO_CRUSHER_VELOCITY = {
  [Control.LIGHT_PUNCH]: 300,
  [Control.MEDIUM_PUNCH]: 350,
  [Control.HEAVY_PUNCH]: 400,
};
export const PSYCHO_CRUSHER_SPINS = {
  [Control.LIGHT_PUNCH]: 4,
  [Control.MEDIUM_PUNCH]: 5,
  [Control.HEAVY_PUNCH]: 6,
};

export const CRUSHER_STEP_VELOCITY = 170;

export const SCISSOR_KICK_VELOCITY = {
  [Control.LIGHT_KICK]: 190,
  [Control.MEDIUM_KICK]: 240,
  [Control.HEAVY_KICK]: 290,
};

// The Head Press looks for the opponent, x is the fastest it can go
export const HEAD_STOMP_VELOCITY = {
  [Control.LIGHT_KICK]: { x: 260, y: -460 },
  [Control.MEDIUM_KICK]: { x: 320, y: -480 },
  [Control.HEAVY_KICK]: { x: 400, y: -500 },
};
export const HEAD_STOMP_HEIGHT = 85; // Of the head it's meant for
export const STOMP_BOUNCE_VELOCITY = { x: -60, y: -310 };
export const STOMP_BOUNCE_SPEED = 150; // While holding left or right
export const SKULL_DIVER_VELOCITY = { x: 170, y: 120 };

// Closer than this, some attacks look different: Dhalsim doesn't have to stretch
export const CLOSE_ATTACK_DISTANCE = 74;

export const YOGA_SLIDE_VELOCITY = {
  [FighterState.CROUCH_MEDIUM_KICK]: 150,
  [FighterState.CROUCH_HEAVY_KICK]: 180,
};

// How many times the big flames of the Yoga Flame and Yoga Blast repeat
export const FLAME_BURNS = {
  [Control.LIGHT_PUNCH]: 1,
  [Control.MEDIUM_PUNCH]: 2,
  [Control.HEAVY_PUNCH]: 3,
  [Control.LIGHT_KICK]: 1,
  [Control.MEDIUM_KICK]: 2,
  [Control.HEAVY_KICK]: 3,
};

export const TELEPORT_DISTANCE = 62; // Behind the opponent
export const TELEPORT_ESCAPE_DISTANCE = 210; // Away from the opponent

// Dives out of a jump, from at least this high
export const DIVE_MIN_HEIGHT = 35;
export const DRILL_KICK_VELOCITY = {
  [Control.LIGHT_KICK]: { x: 290, y: 130 },
  [Control.MEDIUM_KICK]: { x: 230, y: 190 },
  [Control.HEAVY_KICK]: { x: 150, y: 260 },
};
export const YOGA_MUMMY_VELOCITY = { x: 250, y: 150 };

// Zangief. His heavy kick spins closer first
export const SPIN_KICK_VELOCITY = 110;

// A stronger punch reaches further, but it takes longer
export const PILEDRIVER_REACH = {
  [Control.LIGHT_PUNCH]: 70,
  [Control.MEDIUM_PUNCH]: 80,
  [Control.HEAVY_PUNCH]: 90,
};
export const PILEDRIVER_JUMP = -430;

// Right after taking off, his grabs still work
export const GRAB_MAX_HEIGHT = 30;

export const RUNNING_GRAB_REACH = 58;
export const RUNNING_GRAB_VELOCITY = 170;
export const RUNNING_GRAB_TIME = {
  [Control.LIGHT_KICK]: 14 * FRAME_TIME,
  [Control.MEDIUM_KICK]: 24 * FRAME_TIME,
  [Control.HEAVY_KICK]: 36 * FRAME_TIME,
};
export const SUPLEX_TIME = 5 * FRAME_TIME; // Any later, it's a powerbomb

// Punches spin longer, kicks faster
export const LARIAT_SPINS = {
  [Control.LIGHT_PUNCH]: 5,
  [Control.MEDIUM_PUNCH]: 5,
  [Control.HEAVY_PUNCH]: 5,
  [Control.LIGHT_KICK]: 4,
  [Control.MEDIUM_KICK]: 4,
  [Control.HEAVY_KICK]: 4,
};
export const LARIAT_STEP_VELOCITY = 70;

export const BANISHING_FLAT_VELOCITY = {
  [Control.LIGHT_PUNCH]: 90,
  [Control.MEDIUM_PUNCH]: 150,
  [Control.HEAVY_PUNCH]: 210,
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
  JUMP_ATTACK: [
    [2, -104, 24, 18],
    [-22, -92, 42, 42],
    [-24, -54, 44, 20],
  ],
  SPIN: [
    [-12, -103, 26, 18],
    [-22, -88, 44, 42],
    [-16, -48, 36, 38],
  ],
};

export const standingAttackStates = [
  FighterState.LIGHT_PUNCH,
  FighterState.MEDIUM_PUNCH,
  FighterState.HEAVY_PUNCH,
  FighterState.LIGHT_KICK,
  FighterState.MEDIUM_KICK,
  FighterState.HEAVY_KICK,
];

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

export const jumpStates = [
  FighterState.JUMP_UP,
  FighterState.JUMP_FORWARDS,
  FighterState.JUMP_BACKWARDS,
];

export const jumpAttackStates = [
  FighterState.JUMP_LIGHT_PUNCH,
  FighterState.JUMP_MEDIUM_PUNCH,
  FighterState.JUMP_HEAVY_PUNCH,
  FighterState.JUMP_LIGHT_KICK,
  FighterState.JUMP_MEDIUM_KICK,
  FighterState.JUMP_HEAVY_KICK,
  FighterState.BODY_SPLASH,
  FighterState.KNEE_DROP,
];

// Throws that are special moves
export const specialThrowStates = [
  FighterState.SPINNING_PILEDRIVER,
  FighterState.ATOMIC_SUPLEX,
  FighterState.FLYING_POWERBOMB,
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

// A fighter who is down or part of a throw can't be hit
export const invincibleStates = [
  FighterState.SHOCKED,
  FighterState.KNOCKDOWN,
  FighterState.LYING,
  FighterState.GET_UP,
  FighterState.THROW_FORWARD,
  FighterState.THROW_BACKWARD,
  FighterState.THROWN,
  FighterState.TOSSED,
  ...specialThrowStates,
];

// While a throw is going on, the two fighters don't push each other away
export const throwStates = [
  FighterState.THROW_FORWARD,
  FighterState.THROW_BACKWARD,
  FighterState.THROWN,
  FighterState.TOSSED,
  ...specialThrowStates,
];

export const throwValidFrom = [
  FighterState.IDLE,
  FighterState.IDLE_TURN,
  FighterState.WALK_FORWARDS,
  FighterState.WALK_BACKWARDS,
  FighterState.BLOCK_STAND,
  // The first of the two buttons starts one of these
  FighterState.MEDIUM_PUNCH,
  FighterState.MEDIUM_KICK,
];

// Only a fighter on the ground who isn't already being hit can be thrown
export const throwableStates = [
  FighterState.IDLE,
  FighterState.IDLE_TURN,
  FighterState.WALK_FORWARDS,
  FighterState.WALK_BACKWARDS,
  FighterState.JUMP_LAND,
  FighterState.CROUCH,
  FighterState.CROUCH_DOWN,
  FighterState.CROUCH_UP,
  FighterState.CROUCH_TURN,
  FighterState.BLOCK_STAND,
  FighterState.BLOCK_CROUCH,
  FighterState.SPECIAL_1,
  FighterState.LOW_TIGER_SHOT,
  FighterState.SPIRAL_ARROW,
  FighterState.SPIN_KNUCKLE,
  FighterState.YOGA_FLAME,
  FighterState.YOGA_BLAST,
  FighterState.PILEDRIVER_GRAB,
  FighterState.RUNNING_GRAB,
  FighterState.DOUBLE_LARIAT,
  FighterState.BANISHING_FLAT,
  FighterState.SPECIAL_LAND,
  ...standingAttackStates,
  ...crouchAttackStates,
];

// Special moves done from the ground
export const specialMoveValidFrom = [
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
  ...standingAttackStates,
  ...crouchAttackStates,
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
  FighterState.HURT_HEAD_LIGHT,
  FighterState.HURT_HEAD_MEDIUM,
  FighterState.HURT_HEAD_HEAVY,
  FighterState.HURT_BODY_LIGHT,
  FighterState.HURT_BODY_MEDIUM,
  FighterState.HURT_BODY_HEAVY,
  FighterState.SPECIAL_1,
  FighterState.BLOCK_STAND,
  FighterState.BLOCK_CROUCH,
  FighterState.BLOCK_STAND_HIT,
  FighterState.BLOCK_CROUCH_HIT,
  FighterState.SHORYUKEN,
  FighterState.TATSUMAKI,
  FighterState.AIR_TATSUMAKI,
  FighterState.FLASH_KICK,
  FighterState.SPIRAL_ARROW,
  FighterState.CANNON_SPIKE,
  FighterState.SPIN_KNUCKLE,
  FighterState.LOW_TIGER_SHOT,
  FighterState.TIGER_UPPERCUT,
  FighterState.TIGER_KNEE,
  FighterState.ROLLING_ATTACK,
  FighterState.BACKSTEP_ROLL,
  FighterState.VERTICAL_ROLL,
  FighterState.ROLL_BOUNCE,
  FighterState.ELECTRIC_THUNDER,
  FighterState.PSYCHO_CRUSHER,
  FighterState.SCISSOR_KICK,
  FighterState.HEAD_STOMP,
  FighterState.STOMP_BOUNCE,
  FighterState.SKULL_DIVER,
  FighterState.YOGA_FLAME,
  FighterState.YOGA_BLAST,
  FighterState.YOGA_TELEPORT,
  FighterState.DRILL_KICK,
  FighterState.YOGA_MUMMY,
  FighterState.PILEDRIVER_GRAB,
  FighterState.RUNNING_GRAB,
  FighterState.DOUBLE_LARIAT,
  FighterState.BANISHING_FLAT,
  FighterState.SPECIAL_LAND,
  ...standingAttackStates,
  ...crouchAttackStates,
  ...jumpAttackStates,
  ...hurtCrouchStates,
];

export const hurtStates = [
  FighterState.HURT_HEAD_LIGHT,
  FighterState.HURT_HEAD_MEDIUM,
  FighterState.HURT_HEAD_HEAVY,
  FighterState.HURT_BODY_LIGHT,
  FighterState.HURT_BODY_MEDIUM,
  FighterState.HURT_BODY_HEAVY,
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
