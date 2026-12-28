import { Control } from "./control.js";

export const Difficulty = {
  EASY: "easy",
  MEDIUM: "medium",
  HARD: "hard",
};

// The fighter it plays in a one player match, 0 starts on the right
export const COMPUTER_ID = 0;

// What a tactic is about, so a difficulty can use it more or less often
export const TacticKind = {
  SPECIAL: "special",
  THROW: "throw",
  COMBO: "combo",
  GUARD: "guard",
};

// - reactionTime: how long it takes to notice what the opponent does (ms)
// - pause: shortest and longest wait between two actions (ms)
// - guard, antiAir, jumpFireball: how often it blocks, stops a jump attack and
//   jumps over a fireball (0 to 1)
// - punish: how often it hits back after a missed or blocked attack, and stops
//   someone who walks in (0 to 1)
// - adapts: how much more often it jumps for each fireball in a row
// - keepsDistance: how often Dhalsim makes use of his long arms and legs (0 to 1)
// - weights: multiplies the weight of the tactics below, by kind
// - hasStrongCombos: ends its combos in a rising attack, such as the Shoryuken,
//   if it is close enough
export const difficultySettings = {
  [Difficulty.EASY]: {
    reactionTime: 500,
    pause: [600, 1200],
    guard: 0,
    antiAir: 0.1,
    jumpFireball: 0.3,
    punish: 0.1,
    keepsDistance: 0,
    adapts: 0,
    weights: {
      [TacticKind.SPECIAL]: 0.5,
      [TacticKind.THROW]: 0.3,
      [TacticKind.COMBO]: 0,
      [TacticKind.GUARD]: 0,
    },
    hasStrongCombos: false,
  },
  [Difficulty.MEDIUM]: {
    reactionTime: 300,
    pause: [250, 700],
    guard: 0.45,
    antiAir: 0.35,
    jumpFireball: 0.35,
    punish: 0.3,
    keepsDistance: 0.4,
    adapts: 0.1,
    weights: {
      [TacticKind.SPECIAL]: 1,
      [TacticKind.THROW]: 0.7,
      [TacticKind.COMBO]: 0.5,
      [TacticKind.GUARD]: 0.6,
    },
    hasStrongCombos: false,
  },
  [Difficulty.HARD]: {
    reactionTime: 200,
    pause: [0, 250],
    guard: 0.85,
    antiAir: 0.75,
    jumpFireball: 0.4,
    punish: 0.75,
    keepsDistance: 0.9,
    adapts: 0.3,
    weights: {
      [TacticKind.SPECIAL]: 1,
      [TacticKind.THROW]: 1.2,
      [TacticKind.COMBO]: 2,
      [TacticKind.GUARD]: 1,
    },
    hasStrongCombos: true,
  },
};

// Reaction times differ a little each time, by up to this much
export const REACTION_VARIATION = 0.2;

// What it can do while nothing special is going on. The action is a method of
// ComputerPlayer, the range is the distance to the opponent. A higher weight
// means more often
export const tactics = [
  { action: "walkIn", weight: 4, range: [90, Infinity], isAnswerToFireballs: true },
  { action: "fireball", weight: 3, range: [150, Infinity], kind: TacticKind.SPECIAL },
  { action: "jumpIn", weight: 2, range: [130, 210] },
  { action: "tatsumaki", weight: 1, range: [70, 220], kind: TacticKind.SPECIAL },
  { action: "poke", weight: 4, range: [0, 105] },
  { action: "sweep", weight: 2, range: [0, 88] },
  { action: "combo", weight: 2, range: [0, 100], kind: TacticKind.COMBO },
  { action: "throwOpponent", weight: 2, range: [0, 80], kind: TacticKind.THROW },
  { action: "guard", weight: 2, range: [0, 160], kind: TacticKind.GUARD, isPassive: true },
  { action: "retreat", weight: 1.5, range: [0, 140], isPassive: true },
];

// Guile stays back and charges more often than Ken and Ryu
export const guileTactics = [
  { action: "walkIn", weight: 3, range: [90, Infinity], isAnswerToFireballs: true },
  { action: "fireball", weight: 4, range: [110, Infinity], kind: TacticKind.SPECIAL },
  { action: "jumpIn", weight: 1.5, range: [130, 210] },
  { action: "sobat", weight: 1.5, range: [85, 118] },
  { action: "poke", weight: 4, range: [0, 103] },
  { action: "sweep", weight: 2, range: [0, 92] },
  { action: "combo", weight: 2, range: [0, 95], kind: TacticKind.COMBO },
  { action: "throwOpponent", weight: 2, range: [0, 80], kind: TacticKind.THROW },
  { action: "guard", weight: 3, range: [0, 200], kind: TacticKind.GUARD, isPassive: true },
  { action: "retreat", weight: 1.5, range: [0, 140], isPassive: true },
];

// Cammy has no fireball, so she has to get close
export const cammyTactics = [
  { action: "walkIn", weight: 5, range: [90, Infinity], isAnswerToFireballs: true },
  { action: "spiralArrow", weight: 1, range: [120, 270], kind: TacticKind.SPECIAL },
  { action: "spinKnuckle", weight: 1, range: [100, 200], kind: TacticKind.SPECIAL },
  { action: "jumpIn", weight: 2.5, range: [130, 210] },
  { action: "poke", weight: 5, range: [0, 108] },
  { action: "sweep", weight: 2, range: [0, 96] },
  { action: "combo", weight: 2.5, range: [0, 95], kind: TacticKind.COMBO },
  { action: "throwOpponent", weight: 2, range: [0, 80], kind: TacticKind.THROW },
  { action: "guard", weight: 2, range: [0, 160], kind: TacticKind.GUARD, isPassive: true },
  { action: "retreat", weight: 1, range: [0, 140], isPassive: true },
];

// Sagat keeps everyone away with Tiger Shots and his long arms and legs
export const sagatTactics = [
  { action: "walkIn", weight: 3, range: [100, Infinity], isAnswerToFireballs: true },
  { action: "fireball", weight: 3, range: [130, Infinity], kind: TacticKind.SPECIAL },
  { action: "tigerKnee", weight: 1, range: [95, 135], kind: TacticKind.SPECIAL },
  { action: "jumpIn", weight: 1, range: [130, 200] },
  { action: "poke", weight: 4, range: [0, 125] },
  { action: "sweep", weight: 1.5, range: [0, 115] },
  { action: "combo", weight: 2, range: [0, 100], kind: TacticKind.COMBO },
  { action: "throwOpponent", weight: 1.5, range: [0, 80], kind: TacticKind.THROW },
  { action: "guard", weight: 2, range: [0, 160], kind: TacticKind.GUARD, isPassive: true },
  { action: "retreat", weight: 1.5, range: [0, 130], isPassive: true },
];

// Blanka rolls in from far away and gives shocks from up close
export const blankaTactics = [
  { action: "walkIn", weight: 4, range: [90, Infinity], isAnswerToFireballs: true },
  { action: "rollingAttack", weight: 1.5, range: [110, 300], kind: TacticKind.SPECIAL },
  { action: "backstepRoll", weight: 1, range: [90, 210], kind: TacticKind.SPECIAL },
  { action: "electricThunder", weight: 1.5, range: [40, 100], kind: TacticKind.SPECIAL },
  { action: "jumpIn", weight: 1.5, range: [130, 210] },
  { action: "poke", weight: 6, range: [0, 135] },
  { action: "sweep", weight: 2, range: [0, 115] },
  { action: "combo", weight: 2, range: [0, 95], kind: TacticKind.COMBO },
  { action: "throwOpponent", weight: 2, range: [0, 80], kind: TacticKind.THROW },
  { action: "guard", weight: 2.5, range: [0, 180], kind: TacticKind.GUARD, isPassive: true },
  { action: "retreat", weight: 1.5, range: [0, 140], isPassive: true },
];

// Bison charges all the time, so he rather flies in than walks
export const bisonTactics = [
  { action: "walkIn", weight: 2.5, range: [120, Infinity], isAnswerToFireballs: true },
  { action: "psychoCrusher", weight: 1.5, range: [90, 230], kind: TacticKind.SPECIAL },
  { action: "scissorKick", weight: 2, range: [40, 170], kind: TacticKind.SPECIAL },
  { action: "headPress", weight: 2, range: [80, 300], kind: TacticKind.SPECIAL, isAnswerToFireballs: true },
  { action: "jumpIn", weight: 0.5, range: [150, 210] },
  { action: "poke", weight: 3, range: [0, 118] },
  { action: "sweep", weight: 1.5, range: [0, 140] },
  { action: "combo", weight: 2, range: [0, 80], kind: TacticKind.COMBO },
  { action: "throwOpponent", weight: 2, range: [0, 80], kind: TacticKind.THROW },
  { action: "guard", weight: 2.5, range: [0, 230], kind: TacticKind.GUARD, isPassive: true },
  { action: "retreat", weight: 2, range: [0, 140], isPassive: true },
];

// Dhalsim stays far away, where only his arms and legs reach
export const dhalsimTactics = [
  { action: "walkIn", weight: 3, range: [110, Infinity], isAnswerToFireballs: true },
  { action: "fireball", weight: 2.5, range: [140, Infinity], kind: TacticKind.SPECIAL },
  { action: "yogaFlame", weight: 1.5, range: [70, 135], kind: TacticKind.SPECIAL },
  { action: "teleport", weight: 0.7, range: [90, Infinity], kind: TacticKind.SPECIAL, isAnswerToFireballs: true },
  { action: "escape", weight: 0.7, range: [0, 100], kind: TacticKind.SPECIAL, isPassive: true },
  { action: "dive", weight: 1, range: [110, 270], kind: TacticKind.SPECIAL },
  { action: "jumpIn", weight: 0.5, range: [130, 200] },
  { action: "poke", weight: 3, range: [0, 200] },
  { action: "sweep", weight: 1, range: [60, 145] },
  { action: "combo", weight: 2, range: [0, 100], kind: TacticKind.COMBO },
  { action: "throwOpponent", weight: 2, range: [0, 80], kind: TacticKind.THROW },
  { action: "guard", weight: 2.5, range: [0, 200], kind: TacticKind.GUARD, isPassive: true },
  { action: "retreat", weight: 1.5, range: [0, 160], isPassive: true },
];

// Zangief has to get close, and then he grabs
export const zangiefTactics = [
  { action: "walkIn", weight: 5, range: [105, Infinity], isAnswerToFireballs: true },
  { action: "banishingFlat", weight: 2.5, range: [60, 160], kind: TacticKind.SPECIAL },
  { action: "runningGrab", weight: 0.3, range: [70, 160], kind: TacticKind.SPECIAL },
  { action: "lariat", weight: 1.3, range: [75, 125], kind: TacticKind.SPECIAL },
  { action: "piledriver", weight: 4, range: [0, 95], kind: TacticKind.THROW },
  { action: "jumpIn", weight: 1, range: [140, 200] },
  { action: "poke", weight: 4, range: [0, 115] },
  { action: "sweep", weight: 1.5, range: [0, 95] },
  { action: "combo", weight: 2, range: [0, 95], kind: TacticKind.COMBO },
  { action: "throwOpponent", weight: 0.7, range: [0, 80], kind: TacticKind.THROW },
  { action: "guard", weight: 2, range: [0, 160], kind: TacticKind.GUARD, isPassive: true },
  { action: "retreat", weight: 0.5, range: [0, 120], isPassive: true },
];

// How far ahead or behind on health it has to be to play safer or bolder
export const HEALTH_LEAD = 40;
export const PASSIVE_WEIGHT = { ahead: 1.5, behind: 0.5 };

// Throws work better on someone who keeps blocking: extra weight for each
// attack in a row they blocked
export const THROW_WEIGHT_PER_BLOCK = 1.5;

// Against someone with a much longer reach, such as Dhalsim, jumping in works
// better than coming in along the floor
export const OUTRANGED_WEIGHTS = {
  jumpIn: 2.5,
  walkIn: 0.7,
  rollingAttack: 0.25,
  backstepRoll: 0.25,
  lariat: 0.25,
};

// While the opponent keeps attacking from close by, it blocks more
export const PRESSURE_TIME = 1200; // Since their last attack (ms)
export const PRESSURE_DISTANCE = 125;
export const PRESSURE_GUARD_WEIGHT = 4;

// Normal attacks that reach at least this far. Standing ones go over a
// crouching fighter
export const pokes = [
  { button: Control.LIGHT_PUNCH, isLow: false, reach: 74 },
  { button: Control.LIGHT_PUNCH, isLow: true, reach: 82 },
  { button: Control.LIGHT_KICK, isLow: true, reach: 94 },
  { button: Control.MEDIUM_PUNCH, isLow: false, reach: 98 },
  { button: Control.HEAVY_KICK, isLow: false, reach: 98 },
  { button: Control.MEDIUM_KICK, isLow: true, reach: 106 },
  { button: Control.HEAVY_PUNCH, isLow: false, reach: 106 },
];

export const guilePokes = [
  { button: Control.MEDIUM_PUNCH, isLow: false, reach: 72 },
  { button: Control.LIGHT_PUNCH, isLow: false, reach: 76 },
  { button: Control.LIGHT_PUNCH, isLow: true, reach: 78 },
  { button: Control.MEDIUM_PUNCH, isLow: true, reach: 80 },
  { button: Control.HEAVY_PUNCH, isLow: false, reach: 86 },
  { button: Control.LIGHT_KICK, isLow: true, reach: 98 },
  { button: Control.LIGHT_KICK, isLow: false, reach: 102 },
  { button: Control.MEDIUM_KICK, isLow: true, reach: 103 },
  { button: Control.HEAVY_KICK, isLow: false, reach: 105 },
];

export const cammyPokes = [
  { button: Control.MEDIUM_KICK, isLow: false, reach: 72 },
  { button: Control.MEDIUM_PUNCH, isLow: false, reach: 80 },
  { button: Control.LIGHT_PUNCH, isLow: true, reach: 82 },
  { button: Control.LIGHT_PUNCH, isLow: false, reach: 84 },
  { button: Control.LIGHT_KICK, isLow: true, reach: 86 },
  { button: Control.MEDIUM_PUNCH, isLow: true, reach: 88 },
  { button: Control.MEDIUM_KICK, isLow: true, reach: 100 },
  { button: Control.HEAVY_PUNCH, isLow: false, reach: 108 },
];

export const sagatPokes = [
  { button: Control.LIGHT_PUNCH, isLow: false, reach: 74 },
  { button: Control.MEDIUM_PUNCH, isLow: false, reach: 86 },
  { button: Control.LIGHT_PUNCH, isLow: true, reach: 104 },
  { button: Control.HEAVY_PUNCH, isLow: false, reach: 110 },
  { button: Control.HEAVY_KICK, isLow: false, reach: 110 },
  { button: Control.MEDIUM_KICK, isLow: true, reach: 114 },
  { button: Control.MEDIUM_PUNCH, isLow: true, reach: 116 },
  { button: Control.LIGHT_KICK, isLow: false, reach: 122 },
  { button: Control.MEDIUM_KICK, isLow: false, reach: 128 },
];

export const blankaPokes = [
  { button: Control.HEAVY_PUNCH, isLow: false, reach: 96 },
  { button: Control.LIGHT_PUNCH, isLow: false, reach: 98 },
  { button: Control.LIGHT_KICK, isLow: true, reach: 110 },
  { button: Control.MEDIUM_KICK, isLow: true, reach: 110 },
  { button: Control.LIGHT_PUNCH, isLow: true, reach: 116 },
  { button: Control.MEDIUM_KICK, isLow: false, reach: 118 },
  { button: Control.HEAVY_KICK, isLow: false, reach: 124 },
  { button: Control.MEDIUM_PUNCH, isLow: true, reach: 126 },
  { button: Control.HEAVY_PUNCH, isLow: true, reach: 136 },
];

export const bisonPokes = [
  { button: Control.LIGHT_PUNCH, isLow: true, reach: 80 },
  { button: Control.MEDIUM_PUNCH, isLow: true, reach: 80 },
  { button: Control.LIGHT_KICK, isLow: true, reach: 84 },
  { button: Control.MEDIUM_KICK, isLow: true, reach: 84 },
  { button: Control.MEDIUM_PUNCH, isLow: false, reach: 96 },
  { button: Control.HEAVY_PUNCH, isLow: false, reach: 96 },
  { button: Control.LIGHT_KICK, isLow: false, reach: 118 },
  { button: Control.MEDIUM_KICK, isLow: false, reach: 118 },
  { button: Control.HEAVY_KICK, isLow: false, reach: 118 },
];

export const dhalsimPokes = [
  { button: Control.LIGHT_PUNCH, isLow: true, reach: 93 },
  { button: Control.LIGHT_KICK, isLow: true, reach: 98 },
  { button: Control.LIGHT_PUNCH, isLow: false, reach: 108 },
  { button: Control.LIGHT_KICK, isLow: false, reach: 142 },
  { button: Control.MEDIUM_KICK, isLow: true, reach: 143 },
  { button: Control.MEDIUM_KICK, isLow: false, reach: 162 },
  { button: Control.HEAVY_KICK, isLow: false, reach: 168 },
  { button: Control.MEDIUM_PUNCH, isLow: true, reach: 178 },
  { button: Control.MEDIUM_PUNCH, isLow: false, reach: 188 },
  { button: Control.HEAVY_PUNCH, isLow: false, reach: 218 },
];

export const zangiefPokes = [
  { button: Control.LIGHT_PUNCH, isLow: true, reach: 90 },
  { button: Control.MEDIUM_PUNCH, isLow: true, reach: 90 },
  { button: Control.LIGHT_PUNCH, isLow: false, reach: 95 },
  { button: Control.HEAVY_PUNCH, isLow: false, reach: 95 },
  { button: Control.LIGHT_KICK, isLow: false, reach: 100 },
  { button: Control.MEDIUM_PUNCH, isLow: false, reach: 105 },
  { button: Control.MEDIUM_KICK, isLow: false, reach: 105 },
  { button: Control.LIGHT_KICK, isLow: true, reach: 105 },
  { button: Control.MEDIUM_KICK, isLow: true, reach: 105 },
];

// Up to where the Spiral Arrow hits, from light to heavy
export const SPIRAL_ARROW_REACH = [170, 230, Infinity];
// From here it still arrives in time to hit back after a miss
export const SPIRAL_ARROW_PUNISH_RANGE = [100, 230];

// Cammy often stops just out of reach on her way in. A kick meant to stop her
// misses, and she can hit back
export const BAIT_DISTANCE = 125;
export const BAIT_CHANCE = 0.6;
export const BAIT_TIME = [150, 400];

// Blanka's Electric Thunder: a new tap after each TAP_TIME, for THUNDER_TIME or
// until the opponent is out of reach (ms)
export const TAP_TIME = 60;
export const THUNDER_TIME = [500, 1300];
export const THUNDER_REACH = 95; // Everyone else stays out of it

// Bison
export const DIVE_CHANCE = 0.4; // After a Head Press
export const DIVE_DELAY = [0, 250];
export const SHORT_KICK_REACH = 84; // Crouching medium kick
export const SLIDE_REACH = 145;
export const HIGH_KICK_REACH = 130;
export const HIGH_KICK_CHANCE = 0.4; // Against a jump, else it blocks
export const HEAD_PRESS_ANSWER_TIME = 540; // Any less, and the fireball hits him

// Dhalsim. His jumps are slow, so everything in the air happens later
export const YOGA_DISTANCE = [140, 200]; // Where he likes to stand
export const YOGA_SLIDE_REACH = 143;
export const LONG_PUNCH_REACH = 215;
export const STRETCH_KICK_RANGE = [90, 165]; // Stops a jump, closer it's a chop
export const STRETCH_KICK_CHANCE = 0.5; // Else it blocks
export const YOGA_FIRE_ANSWER_TIME = 420; // Any less, and it's too late (ms)
export const YOGA_FIRE_ANSWER_CHANCE = 0.4;
export const TELEPORT_ANSWER_TIME = 200;
export const TELEPORT_ANSWER_CHANCE = 0.3;
export const YOGA_DIVE_DELAY = [200, 420];
export const STEEP_DIVE_DISTANCE = 130;
export const SLOW_JUMP_ATTACK_DELAY = 600;
export const DHALSIM_FIREBALL_JUMPS = [
  { isForward: true, speed: 150, earliest: 470, latest: 330 },
  { isForward: false, speed: 0, earliest: 500, latest: 360 },
];

// Zangief. The reaches go from the light to the heavy button, a bit less than what
// he can do, since the opponent moves as well
export const PILEDRIVER_GRAB_REACH = [62, 72, 82];
export const RUNNING_GRAB_REACHES = [80, 110, 150];
export const BANISHING_FLAT_REACH = [105, 115, 150];
export const LARIAT_REACH = 125; // Against a jump
export const LARIAT_ANTI_AIR_CHANCE = 0.7; // Else it blocks
export const LARIAT_THROUGH_TIME = [200, 380]; // Before the fireball arrives (ms)
export const LARIAT_THROUGH_CHANCE = 0.6;
export const FLAT_ANSWER_TIME = 700; // Any less, and the hand is too late
export const FLAT_ANSWER_CHANCE = 0.6;
export const ZANGIEF_DOWN_DISTANCE = [55, 85];
export const SPLASH_CHANCE = 0.35; // When he jumps in
export const SPLASH_DELAY = [260, 420];
export const GRAB_APPROACH_CHANCE = 0.4; // Waits with it for someone who walks in
export const ZANGIEF_FIREBALL_JUMPS = [
  { isForward: true, speed: 155, earliest: 245, latest: 175 },
  { isForward: false, speed: 0, earliest: 400, latest: 240 },
];

// Blanka and Bison
export const CLOSE_COMBO_REACH = 75;
export const RUSH_JUMP_CHANCE = 0.4; // More often over fireballs than others
export const BLANKA_FIREBALL_JUMPS = [
  { isForward: true, speed: 172, earliest: 400, latest: 170 },
  { isForward: false, speed: 0, earliest: 320, latest: 220 },
];
export const BISON_FIREBALL_JUMPS = [
  { isForward: true, speed: 180, earliest: 400, latest: 180 },
  { isForward: false, speed: 0, earliest: 340, latest: 230 },
];

// Zangief's Double Lariat: a while after it, only these are safe (ms)
export const LARIAT_CAUTION_TIME = 700;
export const LARIAT_SAFE_ACTIONS = ["fireball", "sweep", "combo", "guard"];

// Distances
export const SWEEP_REACH = 88;
export const COMBO_REACH = 62; // From further away, the second hit is too late
export const STRONG_COMBO_REACH = 45;
export const PUNISH_REACH = 112;
export const LONG_KICK_REACH = 106; // Crouching medium kick
export const APPROACH_DISTANCE = 200; // Walking in from here gets noticed
export const REVERSAL_REACH = 55; // For a rising attack right after blocking
export const JAB_REACH = 82;
export const THROW_REACH = 47;
export const ANTI_AIR_DISTANCE = 105; // A jumper this close can't get away
export const JUMP_IN_RANGE = [130, 210];
export const DOWN_DISTANCE = [60, 120]; // Kept from an opponent on the floor
export const LOW_HEIGHT = 30; // A falling fighter this low can be swept

// Jumping when the fireball is this many milliseconds away gets over it. A
// forward jump meets it halfway, so the speed of the jump counts too
export const FIREBALL_JUMPS = [
  { isForward: true, speed: 172, earliest: 480, latest: 280 },
  { isForward: false, speed: 0, earliest: 340, latest: 180 },
];
export const FIREBALL_CONTACT_DISTANCE = 35;

// Cammy can spin through a fireball instead, starting when it is this close (ms)
export const SPIN_THROUGH_TIME = 170;
export const SPIN_THROUGH_CHANCE = 0.6;

// Sagat answers some fireballs with one of his own. It has to be far enough away
// for that (ms), and high ones need a high Tiger Shot
export const TIGER_SHOT_ANSWER_TIME = 450;
export const TIGER_SHOT_ANSWER_CHANCE = 0.5;
export const HIGH_FIREBALL_HEIGHT = 65;
export const MAX_FIREBALL_JUMP_CHANCE = 0.85;
export const FIREBALL_ANSWER_RANGE = [130, 250];

// Buttons pressed this long before the end of a block come out right after it
export const REVERSAL_LEAD_TIME = 140;

// How long buttons and directions are held (ms)
export const BUTTON_TIME = 60;
export const MOTION_STEP_TIME = 45;
export const CROUCH_TIME = 40;
export const JUMP_ATTACK_DELAY = 480; // Late in the jump, so it hits low enough
