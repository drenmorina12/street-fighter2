import { Fighter } from "./Fighter.js";
import {
  BACKSTEP_ROLL_VELOCITY,
  BACKSTEP_VELOCITY,
  BITE_THROW_VELOCITY,
  ELECTRIC_THUNDER_TIME,
  FIGHTER_HURT_DELAY,
  FighterAttackStrength,
  FighterAttackType,
  FighterState,
  FrameDelay,
  LATE_KICK_MAX_HEIGHT,
  PushBox,
  ROLL_BOUNCE_VELOCITY,
  ROLL_HEIGHT,
  ROLL_LIFT_VELOCITY,
  ROLLING_ATTACK_SPINS,
  ROLLING_ATTACK_VELOCITY,
  SCREAM_VOLUME,
  SpecialMoveButton,
  SpecialMoveDirection,
  VERTICAL_ROLL_VELOCITY,
  ZAP_VOLUME,
  jumpAttackStates,
  jumpStates,
  specialMoveValidFrom,
} from "../../constants/fighter.js";
import { STAGE_FLOOR } from "../../constants/stage.js";
import * as control from "../../engine/InputHandler.js";
import { playSound } from "../../engine/soundHandler.js";

// Frames of the animations
const ROLLING_ATTACK_SPIN = { first: 2, last: 9 };
const BACKSTEP_END = 3;
const BACKSTEP_ROLL_SPIN = { first: 9, last: 16 };
const VERTICAL_ROLL_SPIN = { first: 2, last: 9 };
const THUNDER = { first: 1, last: 4 };
const BITES = [2, 4, 6];
const LEAP_BACK = { first: 7, last: 12 };
const LEAP_BACK_VELOCITY = -110;

const ELECTRIC_THUNDER_TAPS = 4;

const roll = [
  ["roll-1", 2],
  ["roll-2", 2],
  ["roll-3", 2],
  ["roll-4", 2],
  ["roll-5", 2],
  ["roll-6", 2],
  ["roll-7", 2],
  ["roll-8", 2],
];

// He opens his arms on the way down
const leap = [
  ["jump-1", 6],
  ["jump-2", 6],
  ["jump-3", 7],
  ["jump-5", 9],
  ["jump-6", 6],
  ["jump-7", FrameDelay.FREEZE],
];

// He holds on to them and bites three times, then leaps off
const bite = [
  ["crouch-1", 6],
  ["bite-1", 9],
  ["bite-2", 7],
  ["bite-1", 9],
  ["bite-2", 7],
  ["bite-1", 9],
  ["bite-2", 7],
  ["leap-back-1", 4],
  ["leap-back-2", 4],
  ["leap-back-3", 4],
  ["leap-back-4", 4],
  ["leap-back-5", 4],
  ["leap-back-6", 4],
  ["leap-back-7", 4],
  ["crouch-1", 5],
  ["crouch-1", FrameDelay.TRANSITION],
];
const biteHolds = [
  { frame: 0, x: 52, y: 0, facing: -1 },
  { frame: 0, x: 54, y: 0, facing: -1 },
  { frame: 1, x: 56, y: 0, facing: -1 },
  { frame: 0, x: 54, y: 0, facing: -1 },
  { frame: 1, x: 56, y: 0, facing: -1 },
  { frame: 0, x: 54, y: 0, facing: -1 },
  { frame: 1, x: 56, y: 0, facing: -1 },
];

const BlankaHurtBox = {
  STAND: [
    [2, -92, 28, 22],
    [-36, -82, 58, 42],
    [-42, -42, 64, 42],
  ],
  FORWARDS: [
    [26, -74, 28, 22],
    [-18, -74, 54, 40],
    [-14, -36, 46, 36],
  ],
  BACKWARDS: [
    [0, -90, 28, 22],
    [-24, -86, 50, 44],
    [-20, -44, 48, 44],
  ],
  JUMP: [
    [-2, -114, 26, 22],
    [-38, -104, 56, 42],
    [-32, -66, 52, 20],
  ],
  CROUCH: [
    [6, -62, 28, 20],
    [-34, -54, 54, 32],
    [-42, -26, 70, 26],
  ],
  LUNGE: [
    [4, -92, 28, 22],
    [-28, -82, 46, 44],
    [-42, -40, 84, 40],
  ],
  KICK: [
    [-8, -92, 28, 22],
    [-32, -78, 54, 40],
    [-34, -40, 56, 40],
  ],
  HANDS: [
    [-28, -106, 60, 38],
    [-34, -84, 38, 50],
    [-16, -40, 46, 36],
  ],
  LOW: [
    [38, -56, 28, 20],
    [-4, -50, 58, 30],
    [-28, -24, 90, 24],
  ],
  SWEEP: [
    [-22, -66, 28, 20],
    [-20, -54, 48, 34],
    [-20, -26, 56, 26],
  ],
  JUMP_ATTACK: [
    [2, -116, 28, 22],
    [-38, -104, 54, 42],
    [-34, -66, 54, 32],
  ],
  ROLL: [
    [-24, -62, 48, 24],
    [-30, -50, 60, 26],
    [-24, -26, 48, 20],
  ],
};

export class Blanka extends Fighter {
  image = document.querySelector('img[alt="blanka"]');

  // Blue with yellow, from the Champion Edition
  secondCostume = [
    [0x883000, 0x885000],
    [0xa84000, 0xa87000],
    [0xd86000, 0xc89800],
    [0xf88800, 0xf8b800],
    [0xf8c800, 0xf8d800],
    [0xf8f8c8, 0xe8e8e8],
    [0xe8e870, 0xb8e8f8],
    [0xd8c840, 0x98c8f8],
    [0xa89800, 0x70a8e8],
    [0x887000, 0x5088c8],
    [0x605000, 0x3060a8],
    [0x503000, 0x104088],
  ];

  voiceVictory = document.querySelector("audio#sound-blanka-voice-victory");
  voiceKo = document.querySelector("audio#sound-blanka-voice-ko");
  voiceKoVolume = SCREAM_VOLUME;
  soundRoll = document.querySelector("audio#sound-blanka-roll");
  soundZap = document.querySelector("audio#sound-blanka-zap");

  // Earlier moves win if an input matches more than one. Holding back and down
  // charges all the rolls
  specialMoves = [
    {
      state: FighterState.VERTICAL_ROLL,
      charge: SpecialMoveDirection.DOWN,
      sequence: [SpecialMoveDirection.UP, SpecialMoveButton.ANY_KICK],
      maxHeight: LATE_KICK_MAX_HEIGHT,
    },
    {
      state: FighterState.ROLLING_ATTACK,
      charge: SpecialMoveDirection.BACKWARD,
      sequence: [SpecialMoveDirection.FORWARD, SpecialMoveButton.ANY_PUNCH],
    },
    {
      state: FighterState.BACKSTEP_ROLL,
      charge: SpecialMoveDirection.BACKWARD,
      sequence: [SpecialMoveDirection.FORWARD, SpecialMoveButton.ANY_KICK],
    },
    {
      state: FighterState.ELECTRIC_THUNDER,
      taps: ELECTRIC_THUNDER_TAPS,
      sequence: [SpecialMoveButton.ANY_PUNCH],
    },
  ];

  gravity = 1000;
  thunderEnd = 0;
  bitesLeft = 0;

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1", [[[9, 13, 97, 95], [46, 92]], PushBox.IDLE, BlankaHurtBox.STAND]],
    ["idle-2", [[[115, 12, 96, 96], [47, 93]], PushBox.IDLE, BlankaHurtBox.STAND]],
    ["idle-3", [[[218, 10, 95, 98], [47, 95]], PushBox.IDLE, BlankaHurtBox.STAND]],

    // Move Forwards
    ["forwards-1", [[[335, 31, 82, 72], [27, 74]], PushBox.IDLE, BlankaHurtBox.FORWARDS]],
    ["forwards-2", [[[439, 34, 79, 68], [21, 71]], PushBox.IDLE, BlankaHurtBox.FORWARDS]],
    ["forwards-3", [[[542, 30, 77, 77], [18, 75]], PushBox.IDLE, BlankaHurtBox.FORWARDS]],
    ["forwards-4", [[[639, 25, 86, 82], [25, 81]], PushBox.IDLE, BlankaHurtBox.FORWARDS]],
    ["forwards-5", [[[751, 30, 77, 77], [18, 75]], PushBox.IDLE, BlankaHurtBox.FORWARDS]],
    ["forwards-6", [[[852, 34, 79, 73], [21, 71]], PushBox.IDLE, BlankaHurtBox.FORWARDS]],
    ["forwards-7", [[[945, 31, 85, 76], [30, 74]], PushBox.IDLE, BlankaHurtBox.FORWARDS]],
    ["forwards-8", [[[1033, 26, 99, 77], [40, 79]], PushBox.IDLE, BlankaHurtBox.FORWARDS]],

    // Move Backwards
    ["backwards-1", [[[5, 124, 96, 90], [40, 92]], PushBox.IDLE, BlankaHurtBox.BACKWARDS]],
    ["backwards-2", [[[118, 128, 78, 90], [30, 88]], PushBox.IDLE, BlankaHurtBox.BACKWARDS]],
    ["backwards-3", [[[215, 132, 78, 86], [24, 84]], PushBox.IDLE, BlankaHurtBox.BACKWARDS]],
    ["backwards-4", [[[314, 125, 79, 93], [24, 91]], PushBox.IDLE, BlankaHurtBox.BACKWARDS]],
    ["backwards-5", [[[413, 124, 84, 94], [25, 93]], PushBox.IDLE, BlankaHurtBox.BACKWARDS]],
    ["backwards-6", [[[518, 125, 79, 93], [24, 91]], PushBox.IDLE, BlankaHurtBox.BACKWARDS]],
    ["backwards-7", [[[620, 132, 78, 81], [24, 84]], PushBox.IDLE, BlankaHurtBox.BACKWARDS]],
    ["backwards-8", [[[717, 128, 75, 86], [27, 88]], PushBox.IDLE, BlankaHurtBox.BACKWARDS]],

    // Jump
    ["jump-1", [[[19, 245, 71, 121], [39, 117]], PushBox.JUMP, BlankaHurtBox.JUMP]],
    ["jump-2", [[[105, 251, 70, 99], [40, 117]], PushBox.JUMP, BlankaHurtBox.JUMP]],
    ["jump-3", [[[186, 260, 70, 85], [42, 114]], PushBox.JUMP, BlankaHurtBox.JUMP]],
    ["jump-4", [[[262, 264, 73, 74], [46, 110]], PushBox.JUMP, BlankaHurtBox.JUMP]],

    // Jump Forwards/Backwards
    ["jump-5", [[[346, 267, 75, 75], [43, 110]], PushBox.JUMP, [[2, -110, 26, 22], [-34, -104, 50, 38], [-42, -68, 60, 30]]]],
    ["jump-6", [[[423, 256, 93, 87], [52, 119]], PushBox.JUMP, [[2, -110, 28, 22], [-32, -104, 44, 38], [-50, -68, 64, 34]]]],
    ["jump-7", [[[521, 238, 115, 107], [63, 135]], PushBox.JUMP, [[4, -110, 28, 22], [-30, -108, 42, 42], [-62, -70, 76, 42]]]],

    // Crouch
    ["crouch-1", [[[1478, 132, 93, 87], [46, 84]], PushBox.BEND, [[10, -82, 28, 22], [-34, -74, 58, 40], [-42, -36, 64, 36]]]],
    ["crouch-2", [[[1580, 147, 86, 72], [46, 69]], PushBox.BEND, [[10, -68, 28, 20], [-34, -62, 58, 36], [-42, -30, 66, 30]]]],
    ["crouch-3", [[[1678, 156, 85, 63], [46, 60]], PushBox.CROUCH, BlankaHurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1", [[[1033, 267, 78, 98], [52, 96]], PushBox.IDLE, [[-8, -94, 28, 22], [-40, -84, 62, 46], [-38, -40, 56, 40]]]],
    ["idle-turn-2", [[[1118, 266, 87, 99], [49, 96]], PushBox.IDLE, [[-16, -94, 28, 22], [-38, -84, 62, 46], [-38, -40, 60, 40]]]],
    ["idle-turn-3", [[[1217, 270, 84, 95], [44, 92]], PushBox.IDLE, [[-36, -88, 28, 22], [-24, -84, 58, 46], [-26, -40, 62, 40]]]],

    // Crouch Turn
    ["crouch-turn-1", [[[1338, 302, 75, 61], [45, 61]], PushBox.CROUCH, BlankaHurtBox.CROUCH]],
    ["crouch-turn-2", [[[1420, 302, 90, 59], [57, 61]], PushBox.CROUCH, [[-14, -61, 28, 20], [-34, -50, 64, 30], [-42, -26, 78, 26]]]],
    ["crouch-turn-3", [[[1517, 302, 75, 61], [50, 61]], PushBox.CROUCH, [[-38, -62, 28, 20], [-26, -54, 54, 32], [-36, -26, 70, 26]]]],

    // Light Punch
    ["light-punch-1", [[[11, 436, 97, 94], [45, 91]], PushBox.IDLE, BlankaHurtBox.LUNGE]],
    ["light-punch-2", [[[121, 433, 135, 97], [45, 94]], PushBox.IDLE, BlankaHurtBox.LUNGE, [24, -76, 62, 18]]],

    // Medium Punch
    ["medium-punch-1", [[[401, 399, 87, 131], [42, 128]], PushBox.IDLE, BlankaHurtBox.LUNGE]],
    ["medium-punch-2", [[[500, 422, 120, 108], [44, 105]], PushBox.IDLE, BlankaHurtBox.LUNGE, [14, -104, 62, 38]]],
    ["medium-punch-3", [[[633, 433, 130, 97], [43, 94]], PushBox.IDLE, BlankaHurtBox.LUNGE, [18, -76, 68, 26]]],
    ["medium-punch-4", [[[779, 437, 103, 93], [43, 90]], PushBox.IDLE, BlankaHurtBox.LUNGE]],

    // Heavy Punch
    ["heavy-punch-1", [[[900, 436, 108, 94], [45, 91]], PushBox.IDLE, BlankaHurtBox.LUNGE]],
    ["heavy-punch-2", [[[1025, 433, 128, 97], [43, 94]], PushBox.IDLE, BlankaHurtBox.LUNGE, [18, -82, 66, 26]]],
    ["heavy-punch-3", [[[1168, 412, 99, 118], [44, 115]], PushBox.IDLE, BlankaHurtBox.LUNGE, [14, -114, 42, 52]]],

    // Light Kick
    ["light-kick-1", [[[10, 730, 81, 97], [49, 94]], PushBox.IDLE, BlankaHurtBox.KICK]],
    ["light-kick-2", [[[105, 732, 97, 95], [49, 92]], PushBox.IDLE, BlankaHurtBox.KICK]],
    ["light-kick-3", [[[219, 733, 137, 94], [49, 91]], PushBox.IDLE, BlankaHurtBox.KICK, [16, -66, 70, 28]]],

    // Medium Kick
    ["medium-kick-1", [[[366, 734, 92, 85], [34, 90]], PushBox.IDLE, [[14, -88, 30, 24], [-14, -80, 54, 42], [4, -40, 46, 40]]]],
    ["medium-kick-2", [[[486, 733, 102, 85], [27, 91]], PushBox.IDLE, [[14, -88, 30, 24], [-14, -80, 54, 42], [4, -40, 46, 40]]]],
    ["medium-kick-3", [[[621, 734, 125, 85], [17, 90]], PushBox.IDLE, [[14, -88, 30, 24], [-14, -80, 54, 42], [0, -40, 50, 40]], [40, -90, 66, 38]]],

    // Heavy Kick
    ["heavy-kick-1", [[[777, 725, 91, 60], [15, 99]], PushBox.IDLE, [[-14, -92, 30, 24], [-14, -92, 70, 40], [0, -60, 60, 24]]]],
    ["heavy-kick-2", [[[882, 722, 163, 53], [50, 102]], PushBox.IDLE, [[-50, -92, 40, 40], [-20, -102, 70, 34], [10, -96, 60, 36]], [28, -98, 84, 40]]],
    ["heavy-kick-3", [[[1056, 718, 122, 100], [35, 106]], PushBox.IDLE, BlankaHurtBox.HANDS]],
    ["heavy-kick-4", [[[1192, 700, 88, 128], [43, 125]], PushBox.IDLE, [[-14, -72, 40, 24], [-38, -116, 40, 60], [-20, -50, 60, 50]]]],
    ["heavy-kick-5", [[[1300, 729, 138, 99], [94, 96]], PushBox.IDLE, [[-20, -72, 32, 24], [-60, -72, 60, 34], [-20, -50, 50, 50]]]],
    ["heavy-kick-6", [[[1448, 751, 103, 70], [59, 73]], PushBox.BEND, [[16, -62, 28, 22], [-30, -68, 58, 36], [-50, -36, 70, 36]]]],

    // Crouch Light Punch
    ["crouch-light-punch-1", [[[539, 914, 110, 57], [28, 56]], PushBox.CROUCH, BlankaHurtBox.LOW]],
    ["crouch-light-punch-2", [[[669, 921, 155, 51], [29, 49]], PushBox.CROUCH, BlankaHurtBox.LOW, [34, -40, 72, 18]]],

    // Crouch Medium Punch
    ["crouch-medium-punch-1", [[[992, 907, 83, 64], [45, 64]], PushBox.CROUCH, [[8, -64, 28, 20], [-34, -54, 58, 32], [-30, -26, 58, 26]]]],
    ["crouch-medium-punch-2", [[[1104, 909, 140, 63], [23, 60]], PushBox.CROUCH, [[74, -62, 28, 22], [34, -56, 56, 32], [-20, -26, 130, 26]]]],
    ["crouch-medium-punch-3", [[[1269, 901, 147, 70], [22, 68]], PushBox.CROUCH, [[54, -64, 28, 22], [20, -58, 60, 32], [-20, -28, 120, 28]], [40, -70, 76, 38]]],
    ["crouch-medium-punch-4", [[[1442, 900, 140, 71], [21, 70]], PushBox.CROUCH, [[62, -66, 28, 22], [30, -60, 60, 34], [-20, -28, 120, 28]]]],

    // Crouch Heavy Punch
    ["crouch-heavy-punch-1", [[[16, 1025, 84, 58], [28, 57]], PushBox.CROUCH, [[34, -60, 28, 20], [-6, -54, 54, 32], [-26, -26, 76, 26]]]],
    ["crouch-heavy-punch-2", [[[121, 1028, 96, 55], [23, 51]], PushBox.CROUCH, [[44, -50, 28, 20], [0, -48, 60, 28], [-22, -24, 80, 24]]]],
    ["crouch-heavy-punch-3", [[[245, 1000, 167, 84], [23, 81]], PushBox.CROUCH, [[66, -62, 30, 22], [24, -60, 70, 36], [-20, -30, 80, 30]], [34, -82, 90, 44]]],

    // Crouch Light and Medium Kick
    ["crouch-kick-1", [[[426, 1015, 75, 78], [33, 66]], PushBox.CROUCH, [[16, -62, 28, 20], [-32, -58, 64, 34], [-34, -26, 64, 26]]]],
    ["crouch-kick-2", [[[522, 1013, 75, 79], [28, 69]], PushBox.CROUCH, [[-14, -68, 30, 20], [-34, -60, 60, 34], [-36, -28, 66, 28]]]],
    ["crouch-kick-3", [[[616, 1009, 139, 68], [36, 72]], PushBox.CROUCH, [[-14, -68, 30, 20], [-34, -60, 60, 34], [-36, -34, 80, 34]], [34, -34, 66, 26]]],

    // Crouch Heavy Kick
    ["crouch-heavy-kick-1", [[[779, 998, 72, 81], [27, 83]], PushBox.CROUCH, BlankaHurtBox.SWEEP]],
    ["crouch-heavy-kick-2", [[[880, 1004, 91, 76], [26, 77]], PushBox.CROUCH, BlankaHurtBox.SWEEP]],
    ["crouch-heavy-kick-3", [[[985, 1010, 161, 69], [36, 71]], PushBox.CROUCH, BlankaHurtBox.SWEEP, [34, -38, 84, 32]]],

    // Jump Light Punch
    ["jump-light-punch-1", [[[6, 1137, 94, 83], [52, 114]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK]],
    ["jump-light-punch-2", [[[106, 1138, 84, 81], [53, 113]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK]],
    ["jump-light-punch-3", [[[200, 1139, 119, 80], [54, 112]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK, [10, -84, 52, 34]]],

    // Jump Medium Punch
    ["jump-medium-punch-1", [[[478, 1137, 78, 80], [42, 116]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK]],
    ["jump-medium-punch-2", [[[328, 1136, 136, 84], [56, 117]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK, [12, -104, 66, 30]]],
    ["jump-medium-punch-3", [[[565, 1133, 65, 82], [39, 119]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK]],

    // Jump Heavy Punch
    ["jump-heavy-punch-1", [[[637, 1110, 85, 117], [48, 147]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK]],
    ["jump-heavy-punch-2", [[[734, 1140, 126, 80], [41, 119]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK, [12, -104, 72, 34]]],
    ["jump-heavy-punch-3", [[[867, 1140, 98, 85], [41, 121]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK, [8, -88, 48, 52]]],
    ["jump-heavy-punch-4", [[[976, 1144, 72, 89], [47, 121]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK]],

    // Jump Light and Medium Kick
    ["jump-kick-1", [[[1059, 1144, 80, 79], [42, 113]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK]],
    ["jump-kick-2", [[[1142, 1138, 102, 86], [53, 114]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK, [4, -72, 46, 36]]],
    ["jump-kick-3", [[[1251, 1135, 127, 85], [40, 114]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK, [14, -66, 72, 36]]],

    // Jump Heavy Kick
    ["jump-heavy-kick-1", [[[1385, 1142, 96, 79], [44, 115]], PushBox.JUMP, BlankaHurtBox.JUMP_ATTACK]],
    ["jump-heavy-kick-2", [[[1482, 1131, 136, 87], [62, 126]], PushBox.JUMP, [[-14, -118, 34, 24], [-46, -112, 60, 44], [-12, -90, 60, 46]]]],
    ["jump-heavy-kick-3", [[[1623, 1125, 170, 88], [59, 129]], PushBox.JUMP, [[-30, -120, 40, 24], [-52, -116, 66, 40], [0, -96, 70, 40]], [20, -86, 92, 44]]],

    // Hit Face
    ["hit-face-1", [[[3, 1615, 88, 101], [55, 97]], PushBox.IDLE, [[-22, -94, 28, 22], [-44, -78, 58, 44], [-48, -38, 70, 38]]]],
    ["hit-face-2", [[[100, 1618, 101, 98], [71, 95]], PushBox.IDLE, [[-46, -94, 34, 24], [-40, -76, 56, 40], [-48, -38, 74, 38]]]],
    ["hit-face-3", [[[216, 1630, 120, 86], [89, 83]], PushBox.IDLE, [[-58, -80, 34, 24], [-44, -72, 60, 38], [-52, -38, 76, 38]]]],
    ["hit-face-4", [[[354, 1630, 85, 86], [55, 83]], PushBox.IDLE, [[-18, -82, 30, 24], [-50, -72, 60, 40], [-50, -36, 74, 36]]]],

    // Hit Stomach
    ["hit-stomach-1", [[[448, 1631, 96, 85], [42, 82]], PushBox.IDLE, [[2, -80, 30, 24], [-40, -76, 62, 42], [-40, -38, 66, 38]]]],
    ["hit-stomach-2", [[[549, 1637, 100, 79], [48, 76]], PushBox.IDLE, [[0, -72, 32, 24], [-46, -70, 62, 38], [-42, -38, 68, 38]]]],
    ["hit-stomach-3", [[[655, 1644, 106, 72], [65, 69]], PushBox.IDLE, [[-20, -66, 34, 26], [-62, -64, 60, 38], [-50, -36, 72, 36]]]],
    ["hit-stomach-4", [[[767, 1625, 96, 90], [38, 88]], PushBox.IDLE, [[12, -86, 30, 24], [-34, -80, 60, 42], [-38, -40, 64, 40]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[869, 1623, 84, 93], [46, 90]], PushBox.CROUCH, [[-28, -86, 34, 24], [-44, -70, 58, 40], [-48, -34, 72, 34]]]],
    ["hit-crouch-2", [[[958, 1626, 101, 90], [69, 87]], PushBox.CROUCH, [[-62, -84, 38, 24], [-54, -70, 60, 40], [-46, -34, 70, 34]]]],
    ["hit-crouch-3", [[[1067, 1638, 109, 78], [78, 75]], PushBox.CROUCH, [[-76, -72, 40, 26], [-58, -66, 62, 38], [-46, -34, 72, 34]]]],

    // Block
    ["block-stand", [[[737, 278, 80, 87], [44, 85]], PushBox.IDLE, [[8, -86, 28, 24], [-34, -80, 58, 44], [-42, -38, 64, 38]]]],
    ["block-crouch", [[[936, 312, 81, 53], [47, 50]], PushBox.CROUCH, [[10, -50, 28, 20], [-36, -50, 60, 28], [-42, -24, 70, 24]]]],

    // Shocked (no hurtboxes, he falls down right after it)
    ["shocked", [[[1579, 1482, 106, 112], [66, 109]], PushBox.IDLE]],

    // Knockdown
    ["knockdown-1", [[[615, 1928, 118, 66], [59, 70]], PushBox.CROUCH]],
    ["knockdown-2", [[[742, 1930, 127, 68], [64, 70]], PushBox.CROUCH]],
    ["upside-down", [[[1385, 1631, 110, 81], [55, 86]], PushBox.LYING]],
    ["lying-1", [[[879, 1973, 163, 52], [81, 52]], PushBox.LYING]],
    ["lying-2", [[[1049, 1992, 177, 39], [89, 34]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[2, 1959, 141, 66], [96, 64]], PushBox.LYING]],
    ["get-up-2", [[[149, 1926, 104, 99], [57, 97]], PushBox.LYING]],
    ["get-up-3", [[[263, 1919, 92, 106], [50, 104]], PushBox.LYING]],
    ["get-up-4", [[[371, 1932, 125, 90], [79, 91]], PushBox.LYING]],

    // Victory
    ["victory-1", [[[1238, 1913, 80, 113], [47, 110]], PushBox.IDLE, BlankaHurtBox.STAND]],
    ["victory-2", [[[1326, 1896, 94, 130], [73, 127]], PushBox.IDLE, BlankaHurtBox.STAND]],
    ["victory-3", [[[1439, 1875, 87, 151], [66, 148]], PushBox.IDLE, BlankaHurtBox.STAND]],

    // Electric Thunder
    ["electric-thunder-1", [[[4, 1254, 93, 75], [46, 75]], PushBox.CROUCH, BlankaHurtBox.CROUCH, [-44, -76, 98, 76]]],
    ["electric-thunder-2", [[[106, 1257, 86, 72], [40, 72]], PushBox.CROUCH, BlankaHurtBox.CROUCH, [-44, -76, 98, 76]]],
    ["electric-thunder-3", [[[199, 1244, 136, 86], [64, 83]], PushBox.CROUCH, BlankaHurtBox.CROUCH, [-44, -76, 98, 76]]],
    ["electric-thunder-4", [[[344, 1266, 85, 63], [39, 63]], PushBox.CROUCH, BlankaHurtBox.CROUCH, [-44, -76, 98, 76]]],

    // Rolls
    ["curl-1", [[[741, 1343, 91, 96], [45, 93]], PushBox.BEND, BlankaHurtBox.CROUCH]],
    ["curl-2", [[[841, 1355, 106, 77], [48, 74]], PushBox.BEND, BlankaHurtBox.CROUCH]],
    ["curl-3", [[[956, 1367, 102, 56], [48, 54]], PushBox.BEND, BlankaHurtBox.CROUCH]],
    ["roll-1", [[[810, 1265, 67, 68], [34, 70]], PushBox.BEND, BlankaHurtBox.ROLL, [-30, -68, 60, 64]]],
    ["roll-2", [[[891, 1268, 76, 59], [38, 66]], PushBox.BEND, BlankaHurtBox.ROLL, [-30, -68, 60, 64]]],
    ["roll-3", [[[976, 1273, 88, 55], [44, 64]], PushBox.BEND, BlankaHurtBox.ROLL, [-30, -68, 60, 64]]],
    ["roll-4", [[[1075, 1271, 82, 56], [41, 64]], PushBox.BEND, BlankaHurtBox.ROLL, [-30, -68, 60, 64]]],
    ["roll-5", [[[448, 1260, 67, 68], [34, 70]], PushBox.BEND, BlankaHurtBox.ROLL, [-30, -68, 60, 64]]],
    ["roll-6", [[[531, 1265, 76, 59], [38, 66]], PushBox.BEND, BlankaHurtBox.ROLL, [-30, -68, 60, 64]]],
    ["roll-7", [[[615, 1269, 88, 55], [44, 64]], PushBox.BEND, BlankaHurtBox.ROLL, [-30, -68, 60, 64]]],
    ["roll-8", [[[711, 1265, 82, 56], [41, 64]], PushBox.BEND, BlankaHurtBox.ROLL, [-30, -68, 60, 64]]],

    // Vertical Roll (nothing can hit him before he takes off)
    ["vertical-roll-1", [[[1580, 147, 86, 72], [46, 69]], PushBox.BEND, []]],
    ["vertical-roll-2", [[[956, 1367, 102, 56], [48, 54]], PushBox.BEND, []]],

    // Backstep Roll
    ["backstep-1", [[[4, 1353, 93, 86], [47, 86]], PushBox.IDLE, [[-42, -84, 30, 22], [-32, -72, 54, 40], [-24, -40, 60, 38]]]],
    ["backstep-2", [[[102, 1350, 122, 100], [54, 97]], PushBox.IDLE, [[-10, -94, 60, 28], [-46, -84, 44, 50], [-28, -40, 44, 38]]]],
    ["backstep-3", [[[234, 1351, 104, 99], [46, 97]], PushBox.IDLE, [[-6, -94, 54, 40], [-18, -60, 42, 34], [-24, -30, 46, 30]]]],
    ["backstep-4", [[[486, 1364, 144, 62], [72, 66]], PushBox.BEND, [[-66, -44, 40, 30], [-36, -52, 56, 32], [10, -62, 52, 40]]]],

    // Throw (no hurtboxes, a throw can't be interrupted)
    ["bite-1", [[[136, 1477, 88, 104], [17, 112]], PushBox.IDLE]],
    ["bite-2", [[[266, 1486, 82, 95], [4, 103]], PushBox.IDLE]],
    ["leap-back-1", [[[364, 1499, 78, 71], [39, 100]], PushBox.JUMP]],
    ["leap-back-2", [[[452, 1483, 93, 86], [47, 112]], PushBox.JUMP]],
    ["leap-back-3", [[[564, 1482, 144, 62], [72, 92]], PushBox.JUMP]],
    ["leap-back-4", [[[1056, 718, 122, 100], [35, 106]], PushBox.JUMP]],
    ["leap-back-5", [[[1192, 700, 88, 128], [43, 125]], PushBox.IDLE]],
    ["leap-back-6", [[[1300, 729, 138, 99], [94, 96]], PushBox.IDLE]],
    ["leap-back-7", [[[1448, 751, 103, 70], [59, 73]], PushBox.BEND]],
  ]);

  animations = {
    [FighterState.IDLE]: [
      ["idle-1", 9],
      ["idle-2", 8],
      ["idle-3", 10],
      ["idle-2", 8],
    ],
    [FighterState.WALK_FORWARDS]: [
      ["forwards-1", 5],
      ["forwards-2", 5],
      ["forwards-3", 5],
      ["forwards-4", 5],
      ["forwards-5", 5],
      ["forwards-6", 5],
      ["forwards-7", 5],
      ["forwards-8", 5],
    ],
    [FighterState.WALK_BACKWARDS]: [
      ["backwards-1", 6],
      ["backwards-2", 6],
      ["backwards-3", 6],
      ["backwards-4", 6],
      ["backwards-5", 6],
      ["backwards-6", 6],
      ["backwards-7", 6],
      ["backwards-8", 6],
    ],
    [FighterState.JUMP_START]: [
      ["crouch-2", 3],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_UP]: [
      ["jump-1", 5],
      ["jump-2", 5],
      ["jump-3", 6],
      ["jump-4", 16],
      ["jump-3", 6],
      ["jump-2", 6],
      ["jump-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_FORWARDS]: leap,
    [FighterState.JUMP_BACKWARDS]: leap,
    [FighterState.JUMP_LAND]: [
      ["crouch-2", 2],
      ["crouch-1", 5],
      ["crouch-1", FrameDelay.TRANSITION],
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
    [FighterState.LIGHT_PUNCH]: [
      ["light-punch-1", 3],
      ["light-punch-2", 5],
      ["light-punch-1", 5],
      ["light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_PUNCH]: [
      ["medium-punch-1", 6],
      ["medium-punch-2", 2],
      ["medium-punch-3", 5],
      ["medium-punch-4", 9],
      ["medium-punch-4", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_PUNCH]: [
      ["heavy-punch-1", 7],
      ["heavy-punch-2", 4],
      ["heavy-punch-3", 7],
      ["heavy-punch-2", 6],
      ["heavy-punch-1", 8],
      ["heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.LIGHT_KICK]: [
      ["light-kick-1", 2],
      ["light-kick-2", 3],
      ["light-kick-3", 6],
      ["light-kick-2", 5],
      ["light-kick-2", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_KICK]: [
      ["medium-kick-1", 4],
      ["medium-kick-2", 4],
      ["medium-kick-3", 7],
      ["medium-kick-2", 6],
      ["medium-kick-1", 4],
      ["medium-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_KICK]: [
      ["heavy-kick-1", 8],
      ["heavy-kick-2", 9],
      ["heavy-kick-3", 4],
      ["heavy-kick-4", 4],
      ["heavy-kick-5", 4],
      ["heavy-kick-6", 4],
      ["crouch-1", 4],
      ["crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_PUNCH]: [
      ["crouch-light-punch-1", 3],
      ["crouch-light-punch-2", 4],
      ["crouch-light-punch-1", 6],
      ["crouch-light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_PUNCH]: [
      ["crouch-medium-punch-1", 3],
      ["crouch-medium-punch-2", 4],
      ["crouch-medium-punch-3", 6],
      ["crouch-medium-punch-4", 5],
      ["crouch-medium-punch-1", 4],
      ["crouch-medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_PUNCH]: [
      ["crouch-heavy-punch-1", 4],
      ["crouch-heavy-punch-2", 4],
      ["crouch-heavy-punch-3", 8],
      ["crouch-heavy-punch-2", 9],
      ["crouch-heavy-punch-1", 6],
      ["crouch-heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_KICK]: [
      ["crouch-kick-2", 4],
      ["crouch-kick-3", 5],
      ["crouch-kick-2", 6],
      ["crouch-kick-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_KICK]: [
      ["crouch-kick-1", 3],
      ["crouch-kick-2", 3],
      ["crouch-kick-3", 7],
      ["crouch-kick-2", 6],
      ["crouch-kick-1", 4],
      ["crouch-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_KICK]: [
      ["crouch-heavy-kick-1", 4],
      ["crouch-heavy-kick-2", 4],
      ["crouch-heavy-kick-3", 8],
      ["crouch-heavy-kick-2", 10],
      ["crouch-heavy-kick-1", 8],
      ["crouch-heavy-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_LIGHT_PUNCH]: [
      ["jump-light-punch-1", 2],
      ["jump-light-punch-2", 2],
      ["jump-light-punch-3", 24],
      ["jump-light-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_PUNCH]: [
      ["jump-medium-punch-1", 4],
      ["jump-medium-punch-2", 14],
      ["jump-medium-punch-1", 4],
      ["jump-medium-punch-3", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_PUNCH]: [
      ["jump-heavy-punch-1", 6],
      ["jump-heavy-punch-2", 4],
      ["jump-heavy-punch-3", 9],
      ["jump-heavy-punch-4", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_KICK]: [
      ["jump-kick-1", 3],
      ["jump-kick-2", 24],
      ["jump-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_KICK]: [
      ["jump-kick-1", 3],
      ["jump-kick-2", 2],
      ["jump-kick-3", 16],
      ["jump-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_KICK]: [
      ["jump-heavy-kick-1", 4],
      ["jump-heavy-kick-2", 3],
      ["jump-heavy-kick-3", 12],
      ["jump-heavy-kick-2", FrameDelay.FREEZE],
    ],
    [FighterState.HURT_HEAD_LIGHT]: [
      ["hit-face-1", FIGHTER_HURT_DELAY],
      ["hit-face-1", 11],
      ["hit-face-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_MEDIUM]: [
      ["hit-face-1", FIGHTER_HURT_DELAY],
      ["hit-face-2", 9],
      ["hit-face-1", 4],
      ["hit-face-4", 3],
      ["hit-face-4", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_HEAVY]: [
      ["hit-face-2", FIGHTER_HURT_DELAY],
      ["hit-face-3", 9],
      ["hit-face-2", 5],
      ["hit-face-1", 3],
      ["hit-face-4", 3],
      ["hit-face-4", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_LIGHT]: [
      ["hit-stomach-1", FIGHTER_HURT_DELAY],
      ["hit-stomach-1", 11],
      ["hit-stomach-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_MEDIUM]: [
      ["hit-stomach-1", FIGHTER_HURT_DELAY],
      ["hit-stomach-2", 9],
      ["hit-stomach-1", 4],
      ["hit-stomach-4", 3],
      ["hit-stomach-4", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_HEAVY]: [
      ["hit-stomach-2", FIGHTER_HURT_DELAY],
      ["hit-stomach-3", 9],
      ["hit-stomach-2", 5],
      ["hit-stomach-1", 3],
      ["hit-stomach-4", 3],
      ["hit-stomach-4", FrameDelay.TRANSITION],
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
      ["hit-crouch-2", FIGHTER_HURT_DELAY],
      ["hit-crouch-3", 9],
      ["hit-crouch-2", 6],
      ["hit-crouch-1", 5],
      ["hit-crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.BLOCK_STAND]: [["block-stand", FrameDelay.FREEZE]],
    [FighterState.BLOCK_CROUCH]: [["block-crouch", FrameDelay.FREEZE]],
    [FighterState.BLOCK_STAND_HIT]: [["block-stand", FrameDelay.FREEZE]],
    [FighterState.BLOCK_CROUCH_HIT]: [["block-crouch", FrameDelay.FREEZE]],
    [FighterState.SHOCKED]: [
      ["shocked", FIGHTER_HURT_DELAY],
      ["hit-face-1", 4],
      ["shocked", 4],
      ["hit-face-1", 4],
      ["shocked", 4],
      ["shocked", FrameDelay.TRANSITION],
    ],
    [FighterState.KNOCKDOWN]: [
      ["knockdown-1", FIGHTER_HURT_DELAY],
      ["knockdown-1", 12],
      ["knockdown-2", FrameDelay.FREEZE],
    ],
    [FighterState.LYING]: [
      ["lying-1", 7],
      ["lying-2", 22],
      ["lying-2", FrameDelay.TRANSITION],
    ],
    [FighterState.GET_UP]: [
      ["get-up-1", 7],
      ["get-up-2", 6],
      ["get-up-3", 6],
      ["get-up-4", 6],
      ["crouch-1", 7],
      ["crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.VICTORY]: [
      ["victory-1", 12],
      ["victory-2", 7],
      ["victory-3", 14],
      ["victory-2", 7],
      ["victory-3", 14],
      ["victory-2", 7],
      ["victory-3", FrameDelay.FREEZE],
    ],
    [FighterState.ROLLING_ATTACK]: [
      ["crouch-2", 2],
      ["curl-3", 2],
      ...roll,
      ["jump-4", FrameDelay.FREEZE],
    ],
    [FighterState.BACKSTEP_ROLL]: [
      ["backstep-1", 4],
      ["backstep-2", 4],
      ["backstep-3", 5],
      ["backstep-2", 4],
      ["backstep-4", 4],
      ["backstep-1", 4],
      ["curl-1", 3],
      ["curl-2", 3],
      ["curl-3", 3],
      ...roll,
    ],
    [FighterState.VERTICAL_ROLL]: [
      ["vertical-roll-1", 2],
      ["vertical-roll-2", 2],
      ...roll,
    ],
    [FighterState.ROLL_BOUNCE]: [...roll].reverse(),
    [FighterState.ELECTRIC_THUNDER]: [
      ["crouch-3", 2],
      ["electric-thunder-1", 3],
      ["electric-thunder-2", 2],
      ["electric-thunder-3", 3],
      ["electric-thunder-4", 2],
      ["crouch-3", 7],
      ["crouch-3", FrameDelay.TRANSITION],
    ],
    [FighterState.SPECIAL_LAND]: [
      ["crouch-2", 5],
      ["crouch-1", 5],
      ["crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.THROW_FORWARD]: bite,
    [FighterState.THROW_BACKWARD]: bite,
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
    [FighterState.THROW_FORWARD]: biteHolds,
    [FighterState.THROW_BACKWARD]: biteHolds,
  };
  throwVelocity = BITE_THROW_VELOCITY;
  throwsBehind = false;

  initialVelocity = {
    x: {
      [FighterState.WALK_FORWARDS]: 165,
      [FighterState.WALK_BACKWARDS]: -115,
      [FighterState.JUMP_FORWARDS]: 185,
      [FighterState.JUMP_BACKWARDS]: -225,
    },
    jump: -420,
  };

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    this.states[FighterState.ROLLING_ATTACK] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleRollingAttackInit.bind(this),
      update: this.handleRollingAttackState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.BACKSTEP_ROLL] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleBackstepRollInit.bind(this),
      update: this.handleBackstepRollState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.VERTICAL_ROLL] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleVerticalRollInit.bind(this),
      update: this.handleVerticalRollState.bind(this),
      // Pressing up starts a jump, often a moment before the kick
      validFrom: [
        ...specialMoveValidFrom,
        FighterState.JUMP_START,
        ...jumpStates,
        ...jumpAttackStates,
      ],
    };
    this.states[FighterState.ROLL_BOUNCE] = {
      init: this.handleRollBounceInit.bind(this),
      update: this.handleSpecialFall.bind(this),
      validFrom: [
        FighterState.ROLLING_ATTACK,
        FighterState.BACKSTEP_ROLL,
        FighterState.VERTICAL_ROLL,
      ],
    };
    this.states[FighterState.ELECTRIC_THUNDER] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      isShocking: true,
      init: this.handleElectricThunderInit.bind(this),
      update: this.handleElectricThunderState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.VICTORY].init = () =>
      playSound(this.voiceVictory, SCREAM_VOLUME);
  }

  handleRollInit(time, button) {
    this.handleSpecialInit(time, button);
    this.spinsLeft = Infinity;
    playSound(this.soundRoll);
  }

  // Bounces back off the opponent, even if they blocked. True if that happened
  handleRollHit(time) {
    if (!this.attackStruck) {
      return false;
    }

    this.changeState(FighterState.ROLL_BOUNCE, time);
    return true;
  }

  handleRollBounceInit() {
    this.velocity = { ...ROLL_BOUNCE_VELOCITY };
  }

  handleRollingAttackInit(time, button) {
    this.handleRollInit(time, button);
    this.spinsLeft = ROLLING_ATTACK_SPINS[button];
  }

  // Lifts off, rolls at the same height, then falls
  handleRollingAttackState(time) {
    const { first, last } = ROLLING_ATTACK_SPIN;
    const speed = ROLLING_ATTACK_VELOCITY[this.specialButton];

    if (this.handleRollHit(time) || this.animationFrame < first) {
      return;
    }

    if (this.animationFrame > last) {
      this.velocity.x = speed / 2;
      this.handleSpecialFall(time);
      return;
    }

    const top = STAGE_FLOOR - ROLL_HEIGHT;
    const isRising = this.position.y > top;

    this.velocity = { x: speed, y: isRising ? ROLL_LIFT_VELOCITY : 0 };
    if (!isRising) {
      this.position.y = top;
    }
    this.repeatSpin(ROLLING_ATTACK_SPIN, time);
  }

  handleBackstepRollInit(time, button) {
    this.handleRollInit(time, button);
  }

  // Backs off first, then comes back down on the opponent from above
  handleBackstepRollState(time) {
    if (this.handleRollHit(time)) {
      return;
    }

    if (this.animationFrame < BACKSTEP_ROLL_SPIN.first) {
      this.velocity.x =
        this.animationFrame < BACKSTEP_END ? BACKSTEP_VELOCITY : 0;
      return;
    }

    this.repeatSpin(BACKSTEP_ROLL_SPIN, time);
    this.handleSpecialRise(
      time,
      BACKSTEP_ROLL_SPIN.first,
      BACKSTEP_ROLL_VELOCITY
    );
  }

  handleVerticalRollInit(time, button) {
    this.handleRollInit(time, button);
  }

  handleVerticalRollState(time) {
    if (this.handleRollHit(time)) {
      return;
    }

    this.repeatSpin(VERTICAL_ROLL_SPIN, time);
    this.handleSpecialRise(
      time,
      VERTICAL_ROLL_SPIN.first,
      VERTICAL_ROLL_VELOCITY
    );
  }

  handleElectricThunderInit(time, button) {
    this.handleSpecialInit(time, button);
    this.thunderEnd = time.previous + ELECTRIC_THUNDER_TIME;
    playSound(this.soundZap, ZAP_VOLUME);
  }

  // Goes on for as long as the player keeps tapping
  handleElectricThunderState(time) {
    const hasTapped = [
      control.isLightPunch(this.playerId),
      control.isMediumPunch(this.playerId),
      control.isHeavyPunch(this.playerId),
    ].includes(true);

    if (hasTapped) {
      this.thunderEnd = time.previous + ELECTRIC_THUNDER_TIME;
    }

    if (
      time.previous < this.thunderEnd &&
      this.hasFinishedSpin(THUNDER, time)
    ) {
      this.attackStruck = false; // It can hurt someone again who blocked it
      this.setAnimationFrame(THUNDER.first, time);
      playSound(this.soundZap, ZAP_VOLUME);
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  handleThrowInit(time, camera) {
    super.handleThrowInit(time, camera);
    this.bitesLeft = BITES.length;
  }

  handleThrowState(time, ctx, camera) {
    const nextBite = BITES[BITES.length - this.bitesLeft];

    if (this.animationFrame === nextBite) {
      this.bitesLeft -= 1;
      this.biteOpponent(time);
    }

    super.handleThrowState(time, ctx, camera);

    if (
      this.animationFrame >= LEAP_BACK.first &&
      this.animationFrame <= LEAP_BACK.last
    ) {
      this.velocity.x = LEAP_BACK_VELOCITY;
    }
  }

  biteOpponent(time) {
    playSound(
      this.soundHits[FighterAttackStrength.LIGHT][FighterAttackType.PUNCH]
    );

    // Nothing counts anymore after the round is over
    if (!this.opponent.isInvincible) {
      this.opponent.takeDamage(
        time,
        undefined,
        FighterAttackStrength.LIGHT,
        false
      );
    }
  }
}
