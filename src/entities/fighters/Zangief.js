import { Fighter } from "./Fighter.js";
import {
  BANISHING_FLAT_VELOCITY,
  FIGHTER_HURT_DELAY,
  FighterAttackHeight,
  FighterAttackStrength,
  FighterAttackType,
  FighterState,
  FrameDelay,
  GRAB_MAX_HEIGHT,
  LARIAT_SPINS,
  LARIAT_STEP_VELOCITY,
  LOUD_VOICE_VOLUME,
  PILEDRIVER_JUMP,
  PILEDRIVER_REACH,
  PushBox,
  RUNNING_GRAB_REACH,
  RUNNING_GRAB_TIME,
  RUNNING_GRAB_VELOCITY,
  SPIN_KICK_VELOCITY,
  SpecialMoveButton,
  SpecialMoveDirection,
  SUPLEX_TIME,
  WRESTLING_THROW_VELOCITY,
  jumpStates,
  specialMoveValidFrom,
} from "../../constants/fighter.js";
import { Control } from "../../constants/control.js";
import { FireballState } from "../../constants/fireball.js";
import { STAGE_FLOOR } from "../../constants/stage.js";
import * as control from "../../engine/InputHandler.js";
import { playSound } from "../../engine/soundHandler.js";
import { boxOverlap, getActualBoxDimensions } from "../../utils/collisions.js";
import { Fireball } from "./special/Fireball.js";

// Frames of the animations
const GRAB = 1;
const RUN = { first: 1, last: 5 };
const PILEDRIVER_SPIN = { first: 1, last: 4 };
const PILEDRIVER_LANDING = 5;
const SUPLEX_SLAMS = [4, 12];
const POWERBOMB_SLAM = 4;
const LARIAT = { first: 1, last: 4 };
const FLAT = { first: 1, last: 5 };
const SPIN_KICK = { first: 1, last: 5 };

const SUPLEX_ROLL_VELOCITY = -345;
const POWERBOMB_VELOCITY = 200;

// Together with down in the air
const downAttacks = {
  [Control.HEAVY_PUNCH]: FighterState.BODY_SPLASH,
  [Control.LIGHT_KICK]: FighterState.KNEE_DROP,
  [Control.MEDIUM_KICK]: FighterState.KNEE_DROP,
};

const closeAttacks = {
  [FighterState.LIGHT_PUNCH]: [
    ["chop-1", 3],
    ["chop-2", 2],
    ["chop-3", 5],
    ["chop-4", 5],
    ["chop-1", 3],
    ["chop-1", FrameDelay.TRANSITION],
  ],
  [FighterState.MEDIUM_KICK]: [
    ["close-medium-kick-1", 4],
    ["close-medium-kick-2", 3],
    ["close-medium-kick-3", 5],
    ["close-medium-kick-1", 8],
    ["close-medium-kick-1", FrameDelay.TRANSITION],
  ],
  [FighterState.HEAVY_KICK]: [
    ["close-heavy-kick-1", 5],
    ["close-heavy-kick-2", 8],
    ["close-heavy-kick-1", 12],
    ["close-heavy-kick-1", FrameDelay.TRANSITION],
  ],
};

const farAttacks = {
  [FighterState.LIGHT_PUNCH]: [
    ["light-punch-1", 3],
    ["light-punch-2", 5],
    ["light-punch-1", 5],
    ["light-punch-1", FrameDelay.TRANSITION],
  ],
  [FighterState.MEDIUM_KICK]: [
    ["medium-kick-1", 4],
    ["medium-kick-2", 3],
    ["medium-kick-3", 7],
    ["medium-kick-2", 6],
    ["medium-kick-1", 4],
    ["medium-kick-1", FrameDelay.TRANSITION],
  ],

  // Spins around once on his way there
  [FighterState.HEAVY_KICK]: [
    ["heavy-kick-1", 3],
    ["heavy-kick-2", 3],
    ["heavy-kick-3", 3],
    ["heavy-kick-4", 3],
    ["heavy-kick-5", 3],
    ["heavy-kick-6", 6],
    ["heavy-kick-7", 5],
    ["heavy-kick-1", 8],
    ["heavy-kick-1", FrameDelay.TRANSITION],
  ],
};

const createGrab = (startup) => [
  ["grab-1", startup],
  ["grab-2", 4],
  ["grab-3", 6],
  ["grab-4", 16],
  ["grab-3", 6],
  ["grab-3", FrameDelay.TRANSITION],
];

// The stronger the punch, the longer he takes
const piledriverGrabs = {
  [Control.LIGHT_PUNCH]: createGrab(2),
  [Control.MEDIUM_PUNCH]: createGrab(4),
  [Control.HEAVY_PUNCH]: createGrab(6),
};

const createLariat = (spinDelay) => [
  ["lariat-start", 4],
  ["lariat-1", spinDelay],
  ["lariat-2", spinDelay],
  ["lariat-3", spinDelay],
  ["lariat-4", spinDelay],
  ["lariat-start", 8],
  ["lariat-start", FrameDelay.TRANSITION],
];

const slowLariat = createLariat(3);
const quickLariat = createLariat(2);

const lariats = {
  [Control.LIGHT_PUNCH]: slowLariat,
  [Control.MEDIUM_PUNCH]: slowLariat,
  [Control.HEAVY_PUNCH]: slowLariat,
  [Control.LIGHT_KICK]: quickLariat,
  [Control.MEDIUM_KICK]: quickLariat,
  [Control.HEAVY_KICK]: quickLariat,
};

// The original needs a full circle. Half of one is enough here, either way.
// At the end of a full one he has just taken off
const halfCircles = [
  [
    [SpecialMoveDirection.BACKWARD, SpecialMoveDirection.BACKWARD_DOWN],
    SpecialMoveDirection.DOWN,
    [SpecialMoveDirection.FORWARD, SpecialMoveDirection.FORWARD_DOWN],
  ],
  [
    [SpecialMoveDirection.FORWARD, SpecialMoveDirection.FORWARD_DOWN],
    SpecialMoveDirection.DOWN,
    [SpecialMoveDirection.BACKWARD, SpecialMoveDirection.BACKWARD_DOWN],
  ],
];

const createCircleMoves = (state, button) =>
  halfCircles.map((directions) => ({
    state,
    sequence: [...directions, button],
    isStrict: true,
    maxHeight: GRAB_MAX_HEIGHT,
  }));

const ZangiefHurtBox = {
  STAND: [
    [2, -106, 26, 22],
    [-34, -94, 56, 44],
    [-40, -50, 66, 50],
  ],
  CROUCH: [
    [4, -78, 26, 20],
    [-30, -64, 56, 36],
    [-38, -30, 72, 30],
  ],
  JUMP: [
    [2, -112, 26, 22],
    [-34, -98, 58, 46],
    [-32, -54, 48, 36],
  ],
  LUNGE: [
    [14, -104, 26, 22],
    [-26, -92, 60, 44],
    [-50, -48, 86, 48],
  ],
  BEND: [
    [14, -92, 26, 22],
    [-30, -88, 60, 44],
    [-46, -46, 78, 46],
  ],
  KICK: [
    [-20, -108, 26, 22],
    [-34, -92, 52, 46],
    [-24, -50, 44, 50],
  ],
  FLY: [
    [36, -88, 26, 24],
    [-20, -80, 62, 40],
    [-84, -62, 66, 30],
  ],
  SPIN: [
    [0, 0, 0, 0],
    [-22, -72, 44, 36],
    [-24, -38, 46, 38],
  ],
};

export class Zangief extends Fighter {
  image = document.querySelector('img[alt="zangief"]');

  // Blue, from the New Challengers
  secondCostume = [
    [0x700000, 0x000070],
    [0xa00000, 0x0040a0],
    [0xd04040, 0x3060d0],
    [0xf06060, 0x6090f0],
  ];

  voiceGrab = document.querySelector("audio#sound-zangief-voice-grab");
  voiceAttack = document.querySelector("audio#sound-zangief-voice-attack");
  voiceLaugh = document.querySelector("audio#sound-zangief-voice-laugh");
  voiceKo = document.querySelector("audio#sound-zangief-voice-ko");

  // Earlier moves win if an input matches more than one, see Shoto
  specialMoves = [
    ...createCircleMoves(
      FighterState.PILEDRIVER_GRAB,
      SpecialMoveButton.ANY_PUNCH
    ),
    ...createCircleMoves(FighterState.RUNNING_GRAB, SpecialMoveButton.ANY_KICK),
    {
      state: FighterState.BANISHING_FLAT,
      sequence: [
        SpecialMoveDirection.FORWARD,
        SpecialMoveDirection.DOWN,
        SpecialMoveDirection.FORWARD_DOWN,
        SpecialMoveButton.ANY_PUNCH,
      ],
      cancelledBy: SpecialMoveDirection.FORWARD,
    },
    {
      state: FighterState.DOUBLE_LARIAT,
      sequence: [SpecialMoveButton.ANY_PUNCH],
      isPair: true,
    },
    {
      state: FighterState.DOUBLE_LARIAT,
      sequence: [SpecialMoveButton.ANY_KICK],
      isPair: true,
    },
  ];

  gravity = 1000;
  closeAttacks = closeAttacks;
  farAttacks = farAttacks;
  runStartTime = 0;

  throwVelocity = WRESTLING_THROW_VELOCITY;
  throwHits = {
    [FighterState.SPINNING_PILEDRIVER]: [PILEDRIVER_LANDING],
    [FighterState.ATOMIC_SUPLEX]: SUPLEX_SLAMS,
    [FighterState.FLYING_POWERBOMB]: [POWERBOMB_SLAM],
  };
  throwHitStrength = {
    [FighterState.SPINNING_PILEDRIVER]: FighterAttackStrength.PILEDRIVER,
    [FighterState.ATOMIC_SUPLEX]: FighterAttackStrength.MEDIUM,
    [FighterState.FLYING_POWERBOMB]: FighterAttackStrength.THROW,
  };

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1", [[[28, 390, 101, 110], [44, 107]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["idle-2", [[[156, 391, 92, 109], [44, 106]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["idle-3", [[[282, 394, 90, 106], [46, 103]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["idle-4", [[[412, 391, 92, 109], [44, 106]], PushBox.IDLE, ZangiefHurtBox.STAND]],

    // Move Forwards
    ["forwards-1", [[[15, 571, 98, 109], [56, 106]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["forwards-2", [[[146, 569, 92, 106], [44, 108]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["forwards-3", [[[262, 569, 90, 106], [35, 108]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["forwards-4", [[[370, 571, 100, 108], [29, 106]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["forwards-5", [[[496, 569, 90, 111], [35, 108]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["forwards-6", [[[610, 569, 87, 111], [39, 108]], PushBox.IDLE, ZangiefHurtBox.STAND]],

    // Move Backwards
    ["backwards-1", [[[28, 743, 90, 112], [43, 109]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["backwards-2", [[[141, 746, 90, 109], [44, 106]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["backwards-3", [[[255, 746, 82, 109], [41, 106]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["backwards-4", [[[361, 742, 98, 113], [55, 110]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["backwards-5", [[[478, 741, 82, 114], [39, 111]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["backwards-6", [[[582, 741, 90, 114], [43, 111]], PushBox.IDLE, ZangiefHurtBox.STAND]],

    // Jump
    ["jump-1", [[[170, 1069, 106, 111], [50, 111]], PushBox.JUMP, ZangiefHurtBox.JUMP]],
    ["jump-2", [[[299, 1071, 109, 99], [50, 107]], PushBox.JUMP, ZangiefHurtBox.JUMP]],
    ["jump-3", [[[438, 1074, 125, 85], [72, 107]], PushBox.JUMP, ZangiefHurtBox.JUMP]],

    // Crouch
    ["crouch-1", [[[31, 918, 106, 103], [46, 100]], PushBox.BEND, ZangiefHurtBox.STAND]],
    ["crouch-2", [[[150, 934, 96, 87], [46, 84]], PushBox.BEND, [[4, -86, 26, 20], [-32, -72, 56, 38], [-40, -36, 72, 36]]]],
    ["crouch-3", [[[257, 941, 91, 79], [45, 77]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1", [[[33, 1252, 101, 113], [46, 110]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["idle-turn-2", [[[268, 1244, 110, 117], [57, 118]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["idle-turn-3", [[[395, 1244, 103, 115], [60, 118]], PushBox.IDLE, ZangiefHurtBox.STAND]],

    // Crouch Turn
    ["crouch-turn-1", [[[44, 1393, 86, 85], [44, 82]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],
    ["crouch-turn-2", [[[151, 1394, 80, 84], [41, 81]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],
    ["crouch-turn-3", [[[249, 1394, 86, 84], [44, 81]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],

    // Light Punch, far and close
    ["light-punch-1", [[[24, 1590, 101, 108], [46, 105]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["light-punch-2", [[[146, 1592, 130, 106], [47, 103]], PushBox.IDLE, ZangiefHurtBox.LUNGE, [34, -96, 50, 22]]],
    ["chop-1", [[[15, 1719, 83, 124], [44, 121]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["chop-2", [[[122, 1732, 113, 111], [44, 108]], PushBox.IDLE, ZangiefHurtBox.STAND, [16, -108, 48, 36]]],
    ["chop-3", [[[256, 1742, 132, 101], [47, 98]], PushBox.IDLE, ZangiefHurtBox.BEND, [26, -90, 60, 40]]],
    ["chop-4", [[[409, 1755, 117, 88], [49, 85]], PushBox.BEND, [[14, -78, 28, 24], [-36, -78, 60, 40], [-46, -40, 76, 40]]]],

    // Medium Punch
    ["medium-punch-1", [[[29, 2076, 99, 112], [39, 109]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["medium-punch-2", [[[147, 2078, 101, 110], [46, 107]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["medium-punch-3", [[[268, 2079, 136, 109], [46, 106]], PushBox.IDLE, ZangiefHurtBox.LUNGE, [34, -98, 58, 24]]],

    // Heavy Punch
    ["heavy-punch-1", [[[34, 2506, 79, 112], [41, 109]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["heavy-punch-2", [[[143, 2510, 98, 108], [46, 105]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["heavy-punch-3", [[[264, 2512, 130, 106], [50, 103]], PushBox.IDLE, ZangiefHurtBox.LUNGE, [32, -98, 52, 28]]],
    ["heavy-punch-4", [[[413, 2518, 111, 100], [42, 97]], PushBox.IDLE, ZangiefHurtBox.LUNGE]],

    // Light Kick
    ["light-kick-1", [[[31, 2936, 93, 114], [50, 113]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["light-kick-2", [[[146, 2940, 89, 110], [42, 109]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["light-kick-3", [[[255, 2942, 120, 108], [33, 107]], PushBox.IDLE, ZangiefHurtBox.KICK, [30, -60, 60, 42]]],

    // Medium Kick, far and close
    ["medium-kick-1", [[[29, 3538, 93, 114], [48, 111]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["medium-kick-2", [[[152, 3542, 101, 110], [44, 107]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["medium-kick-3", [[[281, 3543, 127, 109], [38, 106]], PushBox.IDLE, ZangiefHurtBox.KICK, [30, -82, 60, 32]]],
    ["close-medium-kick-1", [[[30, 3694, 85, 113], [40, 110]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["close-medium-kick-2", [[[155, 3686, 101, 121], [42, 118]], PushBox.IDLE, ZangiefHurtBox.STAND, [14, -92, 48, 40]]],
    ["close-medium-kick-3", [[[284, 3692, 133, 115], [52, 112]], PushBox.IDLE, ZangiefHurtBox.KICK, [22, -78, 60, 46]]],

    // Heavy Kick, far and close
    ["heavy-kick-1", [[[31, 4045, 90, 106], [42, 103]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["heavy-kick-2", [[[136, 4040, 76, 111], [40, 108]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["heavy-kick-3", [[[233, 4047, 81, 104], [50, 101]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["heavy-kick-4", [[[330, 4049, 96, 102], [60, 99]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["heavy-kick-5", [[[447, 4049, 104, 102], [60, 99]], PushBox.IDLE, ZangiefHurtBox.STAND, [0, -88, 48, 44]]],
    ["heavy-kick-6", [[[570, 4033, 120, 118], [68, 115]], PushBox.IDLE, [[-62, -90, 26, 24], [-44, -88, 60, 44], [-6, -44, 44, 44]], [0, -118, 56, 52]]],
    ["heavy-kick-7", [[[447, 4049, 104, 102], [60, 99]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["close-heavy-kick-1", [[[28, 3883, 88, 113], [42, 110]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["close-heavy-kick-2", [[[139, 3881, 146, 115], [58, 112]], PushBox.IDLE, ZangiefHurtBox.KICK, [10, -112, 78, 46]]],

    // Crouch Light Punch
    ["crouch-light-punch-1", [[[357, 1621, 82, 77], [44, 74]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],
    ["crouch-light-punch-2", [[[463, 1614, 120, 84], [46, 81]], PushBox.CROUCH, ZangiefHurtBox.CROUCH, [28, -76, 48, 24]]],

    // Crouch Medium and Heavy Punch
    ["crouch-punch-1", [[[32, 2207, 86, 86], [46, 83]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],
    ["crouch-punch-2", [[[139, 2210, 84, 83], [44, 80]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],
    ["crouch-punch-3", [[[243, 2206, 123, 87], [47, 84]], PushBox.CROUCH, [[12, -84, 26, 22], [-24, -74, 56, 42], [-46, -34, 78, 34]], [28, -80, 50, 30]]],

    // Crouch Light and Medium Kick
    ["crouch-kick-1", [[[484, 2966, 95, 84], [44, 83]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],
    ["crouch-kick-2", [[[613, 2959, 144, 93], [51, 90]], PushBox.CROUCH, [[-14, -90, 26, 22], [-32, -74, 50, 40], [-44, -34, 72, 34]], [24, -38, 70, 34]]],

    // Crouch Heavy Kick
    ["crouch-heavy-kick-1", [[[183, 4178, 91, 77], [40, 74]], PushBox.CROUCH, [[-14, -74, 26, 20], [-36, -60, 60, 34], [-36, -28, 72, 28]]]],
    ["crouch-heavy-kick-2", [[[38, 4181, 122, 67], [40, 64]], PushBox.CROUCH, [[-36, -56, 26, 22], [-38, -44, 64, 40], [0, -28, 44, 24]], [24, -34, 60, 32]]],

    // Jump Light Punch
    ["jump-light-punch-1", [[[22, 1882, 86, 94], [40, 107]], PushBox.JUMP, ZangiefHurtBox.JUMP]],
    ["jump-light-punch-2", [[[127, 1860, 83, 116], [46, 118]], PushBox.JUMP, ZangiefHurtBox.JUMP]],
    ["jump-light-punch-3", [[[236, 1895, 128, 81], [46, 106]], PushBox.JUMP, ZangiefHurtBox.JUMP, [20, -92, 62, 42]]],
    ["jump-light-punch-4", [[[388, 1908, 88, 89], [46, 100]], PushBox.JUMP, ZangiefHurtBox.JUMP, [-6, -70, 50, 60]]],

    // Jump Medium Punch (a headbutt)
    ["jump-medium-punch-1", [[[297, 2309, 75, 130], [40, 128]], PushBox.JUMP, ZangiefHurtBox.JUMP]],
    ["jump-medium-punch-2", [[[397, 2338, 104, 93], [46, 108]], PushBox.JUMP, ZangiefHurtBox.JUMP, [0, -112, 46, 54]]],
    ["jump-medium-punch-3", [[[519, 2350, 88, 77], [44, 105]], PushBox.JUMP, ZangiefHurtBox.JUMP]],

    // Jump Heavy Punch
    ["jump-heavy-punch-1", [[[37, 2632, 102, 85], [42, 108]], PushBox.JUMP, ZangiefHurtBox.JUMP]],
    ["jump-heavy-punch-2", [[[160, 2642, 158, 63], [84, 92]], PushBox.JUMP, ZangiefHurtBox.FLY]],
    ["jump-heavy-punch-3", [[[341, 2649, 151, 56], [84, 92]], PushBox.JUMP, ZangiefHurtBox.FLY]],
    ["jump-heavy-punch-4", [[[515, 2649, 174, 56], [88, 92]], PushBox.JUMP, ZangiefHurtBox.FLY, [26, -74, 62, 36]]],

    // Down and Heavy Punch in a jump (a body splash)
    ["body-splash", [[[23, 2739, 176, 72], [88, 92]], PushBox.JUMP, [[36, -88, 26, 24], [-30, -80, 74, 54], [-84, -62, 60, 32]], [-34, -66, 92, 38]]],

    // Jump Light Kick
    ["jump-light-kick-1", [[[370, 3089, 108, 106], [48, 109]], PushBox.JUMP, ZangiefHurtBox.JUMP, [-12, -58, 44, 52]]],

    // Jump Medium Kick
    ["jump-medium-kick-1", [[[36, 3244, 104, 102], [46, 109]], PushBox.JUMP, ZangiefHurtBox.JUMP, [14, -94, 46, 44]]],

    // Jump Heavy Kick (a drop kick)
    ["jump-heavy-kick-1", [[[164, 3240, 179, 71], [86, 96]], PushBox.JUMP, [[-60, -94, 28, 24], [-52, -82, 60, 44], [2, -68, 60, 34]], [34, -70, 60, 38]]],

    // Down and Light or Medium Kick in a jump (a knee drop)
    ["knee-drop-1", [[[26, 3382, 88, 77], [44, 107]], PushBox.JUMP, ZangiefHurtBox.JUMP]],
    ["knee-drop-2", [[[148, 3374, 107, 84], [58, 107]], PushBox.JUMP, ZangiefHurtBox.JUMP, [-16, -62, 66, 46]]],

    // Hit Face
    ["hit-face-1", [[[357, 6824, 93, 116], [46, 113]], PushBox.IDLE, [[-16, -110, 26, 24], [-34, -94, 56, 44], [-40, -50, 66, 50]]]],
    ["hit-face-2", [[[583, 6818, 107, 122], [60, 119]], PushBox.IDLE, [[-30, -110, 28, 24], [-40, -94, 58, 44], [-36, -50, 70, 50]]]],
    ["hit-face-3", [[[706, 6813, 125, 127], [74, 124]], PushBox.IDLE, [[-52, -110, 28, 24], [-54, -92, 62, 44], [-40, -50, 76, 50]]]],

    // Hit Stomach
    ["hit-stomach-1", [[[375, 6688, 96, 108], [44, 105]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["hit-stomach-2", [[[493, 6703, 90, 93], [51, 90]], PushBox.IDLE, [[2, -92, 28, 24], [-42, -90, 62, 46], [-40, -46, 70, 46]]]],
    ["hit-stomach-3", [[[600, 6710, 101, 86], [48, 83]], PushBox.IDLE, [[0, -82, 28, 24], [-42, -86, 64, 46], [-32, -44, 66, 44]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[30, 6853, 91, 87], [44, 84]], PushBox.CROUCH, [[-14, -86, 28, 22], [-36, -70, 60, 40], [-38, -32, 72, 32]]]],
    ["hit-crouch-2", [[[146, 6850, 91, 90], [46, 87]], PushBox.CROUCH, [[-34, -86, 28, 22], [-38, -70, 60, 40], [-38, -32, 72, 32]]]],

    // Block
    ["block-stand", [[[552, 7514, 84, 106], [42, 103]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["block-crouch", [[[660, 7551, 84, 69], [46, 66]], PushBox.CROUCH, ZangiefHurtBox.CROUCH]],

    // Shocked (no hurtboxes, he falls down right after it)
    ["shocked", [[[703, 7315, 115, 127], [60, 124]], PushBox.IDLE]],

    // Knockdown
    ["knockdown-1", [[[165, 6979, 124, 94], [56, 88]], PushBox.CROUCH]],
    ["knockdown-2", [[[284, 7114, 124, 63], [60, 60]], PushBox.CROUCH]],
    ["upside-down", [[[359, 7246, 90, 93], [46, 72]], PushBox.LYING]],
    ["lying-1", [[[467, 6986, 145, 61], [66, 58]], PushBox.LYING]],
    ["lying-2", [[[24, 7400, 144, 42], [70, 39]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[195, 7380, 119, 62], [55, 59]], PushBox.LYING]],
    ["get-up-2", [[[334, 7370, 94, 72], [45, 69]], PushBox.LYING]],
    ["get-up-3", [[[449, 7371, 86, 71], [40, 68]], PushBox.LYING]],

    // Victory
    ["victory-1", [[[27, 7863, 92, 114], [46, 111]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["victory-2", [[[131, 7857, 95, 120], [48, 117]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["victory-3", [[[254, 7821, 91, 156], [46, 153]], PushBox.IDLE, ZangiefHurtBox.STAND]],

    // Grab
    ["grab-1", [[[33, 4511, 84, 111], [50, 108]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["grab-2", [[[146, 4520, 135, 102], [70, 99]], PushBox.IDLE, ZangiefHurtBox.LUNGE]],
    ["grab-3", [[[304, 4516, 111, 106], [50, 103]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["grab-4", [[[531, 4522, 123, 99], [65, 97]], PushBox.IDLE, ZangiefHurtBox.STAND]],

    // Run up for a grab
    ["run-1", [[[31, 5110, 116, 119], [69, 116]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["run-2", [[[161, 5111, 108, 118], [60, 115]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["run-3", [[[287, 5112, 106, 117], [54, 114]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["run-4", [[[413, 5111, 115, 118], [60, 115]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["run-5", [[[553, 5107, 106, 122], [53, 119]], PushBox.IDLE, ZangiefHurtBox.STAND]],

    // Spinning Piledriver (no hurtboxes, a throw can't be interrupted)
    ["piledriver-1", [[[35, 4687, 96, 93], [50, 90]], PushBox.IDLE]],
    ["piledriver-2", [[[166, 4679, 76, 101], [40, 98]], PushBox.IDLE]],
    ["piledriver-3", [[[281, 4678, 62, 102], [31, 99]], PushBox.IDLE]],
    ["piledriver-4", [[[380, 4679, 76, 101], [36, 98]], PushBox.IDLE]],
    ["piledriver-5", [[[492, 4679, 64, 101], [32, 98]], PushBox.IDLE]],
    ["piledriver-6", [[[595, 4714, 100, 66], [40, 63]], PushBox.IDLE]],

    // Atomic Suplex
    ["suplex-1", [[[37, 4825, 87, 107], [37, 104]], PushBox.IDLE]],
    ["suplex-2", [[[143, 4837, 86, 95], [50, 92], true], PushBox.IDLE]],
    ["suplex-3", [[[256, 4832, 86, 100], [27, 97], true], PushBox.IDLE]],
    ["suplex-4", [[[359, 4841, 123, 91], [37, 88], true], PushBox.IDLE]],
    ["suplex-5", [[[497, 4877, 141, 55], [36, 52], true], PushBox.IDLE]],
    ["suplex-6", [[[657, 4832, 125, 99], [24, 97], true], PushBox.IDLE]],
    ["suplex-7", [[[46, 4943, 82, 121], [31, 122], true], PushBox.IDLE]],
    ["suplex-8", [[[337, 4936, 78, 132], [96, 129], true], PushBox.IDLE]],
    ["suplex-9", [[[149, 4972, 163, 90], [84, 93], true], PushBox.IDLE]],

    // Flying Powerbomb
    ["powerbomb-1", [[[31, 5303, 96, 93], [50, 90]], PushBox.IDLE]],
    ["powerbomb-2", [[[144, 5286, 79, 110], [40, 107]], PushBox.IDLE]],
    ["powerbomb-3", [[[238, 5279, 83, 117], [40, 114]], PushBox.IDLE]],
    ["powerbomb-4", [[[341, 5298, 118, 89], [45, 86]], PushBox.IDLE]],
    ["powerbomb-5", [[[473, 5303, 162, 67], [80, 64]], PushBox.IDLE]],

    // Throws
    ["slam-1", [[[349, 6269, 128, 68], [50, 65]], PushBox.IDLE]],
    ["fall-back-1", [[[253, 6359, 82, 121], [40, 118]], PushBox.IDLE]],
    ["fall-back-2", [[[358, 6376, 151, 96], [80, 93]], PushBox.IDLE]],
    ["fall-back-3", [[[532, 6373, 162, 67], [90, 64]], PushBox.IDLE]],

    // Double Lariat
    ["lariat-start", [[[27, 4355, 96, 115], [56, 112]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["lariat-1", [[[160, 4357, 62, 113], [34, 110]], PushBox.IDLE, ZangiefHurtBox.SPIN, [-26, -104, 62, 36]]],
    ["lariat-2", [[[246, 4359, 124, 111], [38, 108]], PushBox.IDLE, ZangiefHurtBox.SPIN, [-46, -104, 134, 36]]],
    ["lariat-3", [[[404, 4357, 58, 113], [27, 110]], PushBox.IDLE, ZangiefHurtBox.SPIN, [-26, -104, 62, 36]]],
    ["lariat-4", [[[495, 4357, 142, 113], [80, 110]], PushBox.IDLE, ZangiefHurtBox.SPIN, [-80, -104, 140, 36]]],

    // Banishing Flat
    ["flat-1", [[[38, 5462, 99, 112], [45, 109]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["flat-2", [[[164, 5460, 112, 114], [41, 111]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["flat-3", [[[296, 5461, 98, 113], [50, 110]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["flat-4", [[[408, 5461, 92, 113], [72, 110]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["flat-5", [[[527, 5465, 116, 109], [46, 106]], PushBox.IDLE, ZangiefHurtBox.STAND, [24, -92, 50, 48]]],
    ["flat-6", [[[41, 5586, 121, 109], [48, 106]], PushBox.IDLE, ZangiefHurtBox.STAND, [24, -88, 52, 50]]],
    ["flat-7", [[[191, 5582, 75, 113], [40, 110]], PushBox.IDLE, ZangiefHurtBox.STAND]],
    ["flat-8", [[[298, 5580, 94, 114], [50, 112]], PushBox.IDLE, ZangiefHurtBox.STAND]],
  ]);

  animations = {
    [FighterState.IDLE]: [
      ["idle-1", 10],
      ["idle-2", 10],
      ["idle-3", 10],
      ["idle-4", 10],
    ],
    [FighterState.WALK_FORWARDS]: [
      ["forwards-1", 7],
      ["forwards-2", 7],
      ["forwards-3", 7],
      ["forwards-4", 7],
      ["forwards-5", 7],
      ["forwards-6", 7],
    ],
    [FighterState.WALK_BACKWARDS]: [
      ["backwards-1", 7],
      ["backwards-2", 7],
      ["backwards-3", 7],
      ["backwards-4", 7],
      ["backwards-5", 7],
      ["backwards-6", 7],
    ],
    [FighterState.JUMP_START]: [
      ["crouch-2", 4],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_UP]: [
      ["jump-1", 9],
      ["jump-2", 8],
      ["jump-3", 18],
      ["jump-2", 8],
      ["jump-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_FORWARDS]: [
      ["jump-1", 9],
      ["jump-2", 8],
      ["jump-3", 18],
      ["jump-2", 8],
      ["jump-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_BACKWARDS]: [
      ["jump-1", 9],
      ["jump-2", 8],
      ["jump-3", 18],
      ["jump-2", 8],
      ["jump-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LAND]: [
      ["crouch-2", 2],
      ["crouch-2", 5],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH]: [["crouch-3", FrameDelay.FREEZE]],
    [FighterState.CROUCH_DOWN]: [
      ["crouch-1", 2],
      ["crouch-2", 2],
      ["crouch-3", 2],
      ["crouch-3", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_UP]: [
      ["crouch-3", 2],
      ["crouch-2", 2],
      ["crouch-1", 2],
      ["crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.IDLE_TURN]: [
      ["idle-turn-3", 2],
      ["idle-turn-2", 2],
      ["idle-turn-1", 2],
      ["idle-turn-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_TURN]: [
      ["crouch-turn-3", 2],
      ["crouch-turn-2", 2],
      ["crouch-turn-1", 2],
      ["crouch-turn-1", FrameDelay.TRANSITION],
    ],
    ...farAttacks,
    [FighterState.MEDIUM_PUNCH]: [
      ["medium-punch-1", 3],
      ["medium-punch-2", 3],
      ["medium-punch-3", 6],
      ["medium-punch-2", 5],
      ["medium-punch-1", 6],
      ["medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_PUNCH]: [
      ["heavy-punch-1", 4],
      ["heavy-punch-2", 4],
      ["heavy-punch-3", 6],
      ["heavy-punch-4", 8],
      ["heavy-punch-2", 6],
      ["heavy-punch-1", 6],
      ["heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.LIGHT_KICK]: [
      ["light-kick-1", 3],
      ["light-kick-2", 2],
      ["light-kick-3", 5],
      ["light-kick-2", 5],
      ["light-kick-1", 3],
      ["light-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_PUNCH]: [
      ["crouch-light-punch-1", 3],
      ["crouch-light-punch-2", 5],
      ["crouch-light-punch-1", 5],
      ["crouch-light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_PUNCH]: [
      ["crouch-punch-2", 5],
      ["crouch-punch-3", 6],
      ["crouch-punch-2", 8],
      ["crouch-punch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_PUNCH]: [
      ["crouch-punch-1", 5],
      ["crouch-punch-2", 3],
      ["crouch-punch-3", 8],
      ["crouch-punch-2", 8],
      ["crouch-punch-1", 8],
      ["crouch-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_KICK]: [
      ["crouch-kick-1", 4],
      ["crouch-kick-2", 5],
      ["crouch-kick-1", 7],
      ["crouch-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_KICK]: [
      ["crouch-kick-1", 5],
      ["crouch-kick-2", 7],
      ["crouch-kick-1", 10],
      ["crouch-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_KICK]: [
      ["crouch-heavy-kick-1", 6],
      ["crouch-heavy-kick-2", 8],
      ["crouch-heavy-kick-1", 9],
      ["crouch-3", 7],
      ["crouch-3", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_LIGHT_PUNCH]: [
      ["jump-light-punch-1", 2],
      ["jump-light-punch-2", 2],
      ["jump-light-punch-3", 7],
      ["jump-light-punch-4", 14],
      ["jump-2", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_PUNCH]: [
      ["jump-medium-punch-1", 5],
      ["jump-medium-punch-2", 14],
      ["jump-medium-punch-3", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_PUNCH]: [
      ["jump-heavy-punch-1", 3],
      ["jump-heavy-punch-2", 3],
      ["jump-heavy-punch-3", 2],
      ["jump-heavy-punch-4", 14],
      ["jump-heavy-punch-3", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_KICK]: [
      ["jump-1", 3],
      ["jump-light-kick-1", 24],
      ["jump-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_KICK]: [
      ["jump-2", 4],
      ["jump-medium-kick-1", 16],
      ["jump-2", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_KICK]: [
      ["jump-2", 3],
      ["jump-medium-kick-1", 3],
      ["jump-heavy-kick-1", 14],
      ["jump-2", FrameDelay.FREEZE],
    ],
    [FighterState.BODY_SPLASH]: [
      ["jump-heavy-punch-1", 3],
      ["jump-heavy-punch-2", 3],
      ["body-splash", FrameDelay.FREEZE],
    ],
    [FighterState.KNEE_DROP]: [
      ["knee-drop-1", 4],
      ["knee-drop-2", FrameDelay.FREEZE],
    ],
    [FighterState.HURT_HEAD_LIGHT]: [
      ["hit-face-1", FIGHTER_HURT_DELAY],
      ["hit-face-1", 11],
      ["hit-face-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_MEDIUM]: [
      ["hit-face-1", FIGHTER_HURT_DELAY],
      ["hit-face-2", 9],
      ["hit-face-1", 7],
      ["hit-face-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_HEAVY]: [
      ["hit-face-2", FIGHTER_HURT_DELAY],
      ["hit-face-3", 9],
      ["hit-face-2", 6],
      ["hit-face-1", 5],
      ["hit-face-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_LIGHT]: [
      ["hit-stomach-1", FIGHTER_HURT_DELAY],
      ["hit-stomach-1", 11],
      ["hit-stomach-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_MEDIUM]: [
      ["hit-stomach-1", FIGHTER_HURT_DELAY],
      ["hit-stomach-2", 9],
      ["hit-stomach-1", 7],
      ["hit-stomach-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_HEAVY]: [
      ["hit-stomach-2", FIGHTER_HURT_DELAY],
      ["hit-stomach-3", 9],
      ["hit-stomach-2", 6],
      ["hit-stomach-1", 5],
      ["hit-stomach-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_LIGHT]: [
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-1", 11],
      ["hit-crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_MEDIUM]: [
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-2", 9],
      ["hit-crouch-1", 7],
      ["hit-crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_HEAVY]: [
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-2", 14],
      ["hit-crouch-1", 6],
      ["hit-crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.BLOCK_STAND]: [["block-stand", FrameDelay.FREEZE]],
    [FighterState.BLOCK_CROUCH]: [["block-crouch", FrameDelay.FREEZE]],
    [FighterState.BLOCK_STAND_HIT]: [["block-stand", FrameDelay.FREEZE]],
    [FighterState.BLOCK_CROUCH_HIT]: [["block-crouch", FrameDelay.FREEZE]],
    [FighterState.SHOCKED]: [
      ["shocked", FIGHTER_HURT_DELAY],
      ["hit-face-2", 4],
      ["shocked", 4],
      ["hit-face-2", 4],
      ["shocked", 4],
      ["shocked", FrameDelay.TRANSITION],
    ],
    [FighterState.KNOCKDOWN]: [
      ["knockdown-1", FIGHTER_HURT_DELAY],
      ["knockdown-1", 10],
      ["knockdown-2", FrameDelay.FREEZE],
    ],
    [FighterState.LYING]: [
      ["lying-1", 5],
      ["lying-2", 24],
      ["lying-2", FrameDelay.TRANSITION],
    ],
    [FighterState.GET_UP]: [
      ["get-up-1", 8],
      ["get-up-2", 8],
      ["get-up-3", 8],
      ["crouch-2", 8],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.VICTORY]: [
      ["victory-1", 12],
      ["victory-2", 18],
      ["victory-3", FrameDelay.FREEZE],
    ],
    [FighterState.PILEDRIVER_GRAB]: piledriverGrabs[Control.LIGHT_PUNCH],
    [FighterState.RUNNING_GRAB]: [
      ["grab-1", 3],
      ["run-1", 5],
      ["run-2", 5],
      ["run-3", 5],
      ["run-4", 5],
      ["run-5", 5],
      ["grab-2", 4],
      ["grab-4", 16],
      ["grab-3", 6],
      ["grab-3", FrameDelay.TRANSITION],
    ],
    [FighterState.SPINNING_PILEDRIVER]: [
      ["piledriver-1", 9],
      ["piledriver-2", 3],
      ["piledriver-3", 3],
      ["piledriver-4", 3],
      ["piledriver-5", 3],
      ["piledriver-6", 10],
      ["piledriver-6", 22],
      ["crouch-2", 8],
      ["crouch-2", FrameDelay.TRANSITION],
    ],

    // Rolls over backwards with them for a second one
    [FighterState.ATOMIC_SUPLEX]: [
      ["suplex-1", 7],
      ["suplex-2", 7],
      ["suplex-3", 5],
      ["suplex-4", 4],
      ["suplex-5", 9],
      ["suplex-6", 6],
      ["suplex-7", 6],
      ["suplex-8", 6],
      ["suplex-9", 6],
      ["suplex-2", 7],
      ["suplex-3", 5],
      ["suplex-4", 4],
      ["suplex-5", 9],
      ["suplex-5", 6],
      ["fall-back-3", 9],
      ["get-up-1", 8],
      ["get-up-3", 8],
      ["crouch-2", 6],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.FLYING_POWERBOMB]: [
      ["powerbomb-1", 8],
      ["powerbomb-2", 6],
      ["powerbomb-3", 9],
      ["powerbomb-4", 10],
      ["powerbomb-5", 10],
      ["powerbomb-5", 16],
      ["get-up-3", 9],
      ["crouch-2", 6],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.DOUBLE_LARIAT]: slowLariat,
    [FighterState.BANISHING_FLAT]: [
      ["flat-1", 4],
      ["flat-2", 4],
      ["flat-3", 3],
      ["flat-4", 3],
      ["flat-5", 3],
      ["flat-6", 9],
      ["flat-7", 8],
      ["flat-8", 16],
      ["flat-8", FrameDelay.TRANSITION],
    ],

    // Lifts them over his head and slams them down
    [FighterState.THROW_FORWARD]: [
      ["powerbomb-1", 8],
      ["powerbomb-2", 6],
      ["powerbomb-3", 9],
      ["slam-1", 6],
      ["slam-1", 14],
      ["crouch-2", 6],
      ["crouch-2", FrameDelay.TRANSITION],
    ],

    // Falls back with them
    [FighterState.THROW_BACKWARD]: [
      ["powerbomb-1", 8],
      ["powerbomb-2", 6],
      ["fall-back-1", 6],
      ["fall-back-2", 5],
      ["fall-back-3", 6],
      ["fall-back-3", 16],
      ["get-up-1", 8],
      ["get-up-3", 8],
      ["crouch-2", 6],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.THROWN]: [
      ["hit-stomach-1", FrameDelay.FREEZE],
      ["hit-stomach-3", FrameDelay.FREEZE],
      ["upside-down", FrameDelay.FREEZE],
      ["knockdown-2", FrameDelay.FREEZE],
      ["knockdown-1", FrameDelay.FREEZE],
    ],
    [FighterState.TOSSED]: [
      ["upside-down", 6],
      ["knockdown-2", FrameDelay.FREEZE],
    ],
  };

  throwHolds = {
    [FighterState.THROW_FORWARD]: [
      { frame: 0, x: 40, y: 0, facing: -1 },
      { frame: 1, x: 32, y: -8, facing: -1 },
      { frame: 3, x: 6, y: -98, facing: -1 },
      { frame: 3, x: 58, y: 0, facing: -1 },
    ],
    [FighterState.THROW_BACKWARD]: [
      { frame: 0, x: 40, y: 0, facing: -1 },
      { frame: 1, x: 32, y: -8, facing: -1 },
      { frame: 2, x: 4, y: -78, facing: -1 },
      { frame: 2, x: -52, y: -46, facing: -1 },
      { frame: 3, x: -84, y: 0, facing: 1 },
    ],
    [FighterState.SPINNING_PILEDRIVER]: [
      { frame: 1, x: 34, y: 0, facing: -1 },
      { frame: 2, x: 20, y: -10, facing: -1 },
      { frame: 2, x: 0, y: -10, facing: -1 },
      { frame: 2, x: -20, y: -10, facing: 1 },
      { frame: 2, x: 0, y: -10, facing: 1 },
      { frame: 2, x: 16, y: 0, facing: -1 },
    ],
    [FighterState.ATOMIC_SUPLEX]: [
      { frame: 0, x: 34, y: 0, facing: -1 },
      { frame: 1, x: 34, y: 0, facing: -1 },
      { frame: 3, x: 26, y: -36, facing: -1 },
      { frame: 2, x: -44, y: -52, facing: -1 },
      { frame: 2, x: -98, y: 0, facing: -1 },
      { frame: 3, velocity: SUPLEX_ROLL_VELOCITY },
      { frame: 3, velocity: SUPLEX_ROLL_VELOCITY },
      { frame: 3, velocity: SUPLEX_ROLL_VELOCITY },
      { frame: 1, velocity: SUPLEX_ROLL_VELOCITY },
      { frame: 1, x: 34, y: 0, facing: -1 },
      { frame: 3, x: 26, y: -36, facing: -1 },
      { frame: 2, x: -44, y: -52, facing: -1 },
      { frame: 2, x: -98, y: 0, facing: -1 },
    ],
    [FighterState.FLYING_POWERBOMB]: [
      { frame: 1, x: 36, y: 0, facing: -1 },
      { frame: 1, x: 32, y: -8, facing: -1 },
      { frame: 3, x: 6, y: -98, facing: -1 },
      { frame: 3, x: 40, y: -56, facing: -1, velocity: POWERBOMB_VELOCITY },
      { frame: 3, x: 44, y: 0, facing: -1 },
    ],
  };

  initialVelocity = {
    x: {
      [FighterState.WALK_FORWARDS]: 130,
      [FighterState.WALK_BACKWARDS]: -95,
      [FighterState.JUMP_FORWARDS]: 155,
      [FighterState.JUMP_BACKWARDS]: -180,
    },
    jump: -410,
  };

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    const grabValidFrom = [
      ...specialMoveValidFrom,
      FighterState.JUMP_START,
      ...jumpStates,
    ];

    this.states[FighterState.PILEDRIVER_GRAB] = {
      init: this.handleGrabInit.bind(this),
      update: this.handlePiledriverGrabState.bind(this),
      validFrom: grabValidFrom,
    };
    this.states[FighterState.RUNNING_GRAB] = {
      init: this.handleRunningGrabInit.bind(this),
      update: this.handleRunningGrabState.bind(this),
      validFrom: grabValidFrom,
    };
    this.states[FighterState.SPINNING_PILEDRIVER] = {
      init: this.handleSpecialThrowInit.bind(this),
      update: this.handlePiledriverState.bind(this),
      validFrom: [FighterState.PILEDRIVER_GRAB],
    };
    this.states[FighterState.ATOMIC_SUPLEX] = {
      init: this.handleSpecialThrowInit.bind(this),
      update: this.handleThrowState.bind(this),
      validFrom: [FighterState.RUNNING_GRAB],
    };
    this.states[FighterState.FLYING_POWERBOMB] = {
      init: this.handleSpecialThrowInit.bind(this),
      update: this.handleThrowState.bind(this),
      validFrom: [FighterState.RUNNING_GRAB],
    };
    this.states[FighterState.DOUBLE_LARIAT] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleLariatInit.bind(this),
      update: this.handleLariatState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.BANISHING_FLAT] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleBanishingFlatInit.bind(this),
      update: this.handleBanishingFlatState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.BODY_SPLASH] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleJumpAttackInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: jumpStates,
    };
    this.states[FighterState.KNEE_DROP] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.MEDIUM,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleJumpAttackInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: jumpStates,
    };

    Object.assign(this.states[FighterState.HEAVY_KICK], {
      update: this.handleHeavyKickState.bind(this),
    });
    Object.assign(this.states[FighterState.VICTORY], {
      init: () => playSound(this.voiceLaugh, LOUD_VOICE_VOLUME),
    });
  }

  // These depend on the button, so pick the animation first
  changeState(newState, time, args) {
    if (newState === FighterState.PILEDRIVER_GRAB) {
      this.animations[newState] = piledriverGrabs[args];
    } else if (newState === FighterState.DOUBLE_LARIAT) {
      this.animations[newState] = lariats[args];
    }

    super.changeState(newState, time, args);
  }

  isInFrames = ({ first, last }) =>
    this.animationFrame >= first && this.animationFrame <= last;

  isSpinning = () =>
    this.currentState === FighterState.DOUBLE_LARIAT && this.isInFrames(LARIAT);

  // The Double Lariat goes through them, and the green hand makes them disappear
  canBeHitByFireball() {
    const isBanishing =
      this.currentState === FighterState.BANISHING_FLAT &&
      this.boxes.hit.width > 0;

    return super.canBeHitByFireball() && !this.isSpinning() && !isBanishing;
  }

  handleHeavyKickState(time) {
    const isMoving = !this.isCloseAttack && this.isInFrames(SPIN_KICK);

    this.velocity.x = isMoving ? SPIN_KICK_VELOCITY : 0;
    this.handleMediumKickState(time);
  }

  // Grabs

  canGrab = (reach, time) =>
    this.isOpponentWithin(reach) &&
    this.direction === this.getDirection() &&
    this.opponent.canBeThrown(time);

  handleGrabInit(time, button) {
    this.handleSpecialInit(time, button);
    this.position.y = STAGE_FLOOR;
  }

  handlePiledriverGrabState(time, _, camera) {
    if (
      this.animationFrame === GRAB &&
      this.canGrab(PILEDRIVER_REACH[this.specialButton], time)
    ) {
      this.changeState(FighterState.SPINNING_PILEDRIVER, time, camera);
      return;
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  handleRunningGrabInit(time, button) {
    this.handleGrabInit(time, button);
    this.spinsLeft = Infinity;
    this.runStartTime = undefined;
  }

  // Someone who is already close gets the Atomic Suplex
  handleRunningGrabState(time, _, camera) {
    if (this.animationFrame > RUN.last) {
      this.velocity.x = 0;
      if (this.isAnimationCompleted()) {
        this.changeState(FighterState.IDLE, time);
      }
      return;
    }
    if (this.animationFrame < RUN.first) {
      return;
    }

    this.runStartTime ??= time.previous;
    const runTime = time.previous - this.runStartTime;

    if (this.canGrab(RUNNING_GRAB_REACH, time)) {
      this.changeState(
        runTime < SUPLEX_TIME
          ? FighterState.ATOMIC_SUPLEX
          : FighterState.FLYING_POWERBOMB,
        time,
        camera
      );
      return;
    }

    if (runTime >= RUNNING_GRAB_TIME[this.specialButton]) {
      this.setAnimationFrame(RUN.last + 1, time);
      return;
    }
    this.velocity.x = RUNNING_GRAB_VELOCITY;
    this.repeatSpin(RUN, time);
  }

  handleSpecialThrowInit(time, camera) {
    this.throwsBehind = this.currentState === FighterState.ATOMIC_SUPLEX;
    this.hasTakenOff = false;
    this.spinsLeft = Infinity;
    this.grabOpponent(time, camera);
    playSound(this.voiceGrab, LOUD_VOICE_VOLUME);
  }

  handleThrowInit(time, camera) {
    this.throwsBehind = this.currentState === FighterState.THROW_BACKWARD;
    super.handleThrowInit(time, camera);
  }

  handlePiledriverState(time, ctx, camera) {
    if (this.isInFrames(PILEDRIVER_SPIN)) {
      this.spinInAir(time);
    }
    this.handleThrowState(time, ctx, camera);
  }

  // Jumps up and spins until he is back on the floor
  spinInAir(time) {
    if (!this.hasTakenOff) {
      this.hasTakenOff = true;
      this.velocity.y = PILEDRIVER_JUMP;
    }
    this.velocity.y += this.gravity * time.secondsPassed;

    if (this.velocity.y > 0 && this.position.y >= STAGE_FLOOR) {
      this.velocity.y = 0;
      this.position.y = STAGE_FLOOR;
      this.setAnimationFrame(PILEDRIVER_LANDING, time);
      return;
    }
    this.repeatSpin(PILEDRIVER_SPIN, time);
  }

  // Takes the opponent along into the air
  updatePosition(time) {
    const { y } = this.position;
    super.updatePosition(time);

    if (this.opponent.currentState === FighterState.THROWN) {
      this.opponent.position.y += this.position.y - y;
    }
  }

  // Attacks

  handleLariatInit(time, button) {
    this.handleSpecialInit(time, button);
    this.spinsLeft = LARIAT_SPINS[button];
    playSound(this.soundAttacks[FighterAttackStrength.HEAVY]);
    playSound(this.voiceAttack, LOUD_VOICE_VOLUME);
  }

  // Moves slowly to either side while he spins
  handleLariatState(time) {
    const step =
      Number(control.isForward(this.playerId, this.direction)) -
      Number(control.isBackward(this.playerId, this.direction));

    this.velocity.x = this.isSpinning() ? step * LARIAT_STEP_VELOCITY : 0;
    this.repeatSpin(LARIAT, time);

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  handleBanishingFlatInit(time, button) {
    this.handleSpecialInit(time, button);
    playSound(this.soundAttacks[FighterAttackStrength.HEAVY]);
    playSound(this.voiceAttack, LOUD_VOICE_VOLUME);
  }

  handleBanishingFlatState(time) {
    this.velocity.x = this.isInFrames(FLAT)
      ? BANISHING_FLAT_VELOCITY[this.specialButton]
      : 0;

    if (this.boxes.hit.width > 0) {
      this.banishFireballs(time);
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  banishFireballs(time) {
    const hand = getActualBoxDimensions(
      this.position,
      this.direction,
      this.boxes.hit
    );

    for (const entity of this.entityList.entities) {
      if (
        entity instanceof Fireball &&
        entity.fighter === this.opponent &&
        entity.state === FireballState.ACTIVE &&
        boxOverlap(hand, entity.getActualHitBox())
      ) {
        entity.collide(time);
      }
    }
  }

  handleJumpState(time) {
    const downAttack = this.getDownAttack();

    if (downAttack) {
      this.changeState(downAttack, time);
      return;
    }
    super.handleJumpState(time);
  }

  getDownAttack() {
    if (
      !jumpStates.includes(this.currentState) ||
      !control.isDown(this.playerId)
    ) {
      return undefined;
    }

    const button = Object.keys(downAttacks).find((button) =>
      control.isControlPressed(this.playerId, button)
    );
    return downAttacks[button];
  }
}
