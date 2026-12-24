import { Fighter } from "./Fighter.js";
import {
  CRUSHER_STEP_VELOCITY,
  FIGHTER_HURT_DELAY,
  FighterAttackHeight,
  FighterAttackStrength,
  FighterAttackType,
  FighterState,
  FrameDelay,
  HEAD_STOMP_HEIGHT,
  HEAD_STOMP_VELOCITY,
  LATE_KICK_MAX_HEIGHT,
  LOUD_VOICE_VOLUME,
  PSYCHO_CRUSHER_SPINS,
  PSYCHO_CRUSHER_VELOCITY,
  PushBox,
  SCISSOR_KICK_VELOCITY,
  SKULL_DIVER_VELOCITY,
  SLIDE_VELOCITY,
  SpecialMoveButton,
  SpecialMoveDirection,
  STOMP_BOUNCE_SPEED,
  STOMP_BOUNCE_VELOCITY,
  jumpAttackStates,
  jumpStates,
  specialMoveValidFrom,
} from "../../constants/fighter.js";
import { FRAME_TIME } from "../../constants/game.js";
import * as control from "../../engine/InputHandler.js";
import { playSound } from "../../engine/soundHandler.js";

// Frames of the animations
const CRUSHER_TAKE_OFF = 2;
const CRUSHER_SPIN = { first: 3, last: 6 };
const SCISSOR_KICK = { first: 1, last: 3 };
const SECOND_KICK = 3;
const STOMP_TAKE_OFF = 1;
const SLIDE = 1;

// His hands glow in two colors that take turns, one frame each. Slightly less
// than that here, so none is left out
const GLOW_TIME = FRAME_TIME * 0.75;

// Where the picture with the second color is on the sheet
const secondGlow = {
  "light-punch-1": [1, 1324],
  "light-punch-2": [106, 1324],
  "heavy-punch-1": [342, 1324],
  "heavy-punch-2": [432, 1324],
  "heavy-punch-3": [514, 1324],
  "crouch-punch-1": [713, 1324],
  "crouch-punch-2": [817, 1324],
  "crouch-punch-3": [949, 1324],
};

const leap = [
  ["jump-1", 6],
  ["jump-2", 7],
  ["jump-3", 20],
  ["jump-2", 7],
  ["jump-1", FrameDelay.FREEZE],
];

// Over his head, for both throws
const hurl = [
  ["throw-1", 8],
  ["throw-2", 7],
  ["throw-3", 6],
  ["throw-4", 5],
  ["throw-5", 6],
  ["throw-6", 14],
  ["throw-6", FrameDelay.TRANSITION],
];
const hurlHolds = [
  { frame: 0, x: 48, y: 0, facing: -1 },
  { frame: 1, x: 44, y: -22, facing: -1 },
  { frame: 2, x: 6, y: -72, facing: 1 },
  { frame: 2, x: -8, y: -66, facing: 1 },
  { frame: 3, x: -52, y: -38, facing: 1 },
];

const BisonHurtBox = {
  STAND: [
    [-14, -94, 24, 18],
    [-32, -78, 54, 38],
    [-42, -42, 84, 42],
  ],
  CROUCH: [
    [-8, -60, 24, 18],
    [-38, -50, 52, 28],
    [-44, -24, 88, 24],
  ],
  JUMP: [
    [-10, -104, 24, 18],
    [-28, -92, 52, 40],
    [-22, -58, 40, 24],
  ],
  LUNGE: [
    [16, -82, 24, 18],
    [-26, -76, 58, 40],
    [-42, -38, 84, 38],
  ],
  KICK: [
    [-14, -98, 24, 18],
    [-34, -84, 48, 44],
    [-26, -42, 40, 42],
  ],
  CROUCH_PUNCH: [
    [-2, -66, 24, 18],
    [-32, -56, 52, 30],
    [-46, -28, 86, 28],
  ],
  CROUCH_KICK: [
    [-42, -64, 24, 18],
    [-54, -52, 52, 28],
    [-46, -26, 70, 26],
  ],
  JUMP_PUNCH: [
    [12, -102, 24, 18],
    [-18, -92, 50, 40],
    [-62, -76, 48, 36],
  ],
  JUMP_KICK: [
    [-42, -102, 24, 18],
    [-54, -92, 50, 42],
    [-32, -62, 46, 26],
  ],
  CRUSHER: [
    [26, -70, 24, 28],
    [-24, -72, 52, 38],
    [-76, -66, 54, 28],
  ],
};

export class Bison extends Fighter {
  image = document.querySelector('img[alt="bison"]');
  facesLeft = true;

  // Green with orange, from the Champion Edition
  secondCostume = [
    [0x600000, 0x007030],
    [0x980000, 0x309850],
    [0xc83020, 0x50c870],
    [0xe86050, 0x88e8b8],
    [0xf88870, 0xb8f8e8],
    [0x203040, 0x700000],
    [0x405060, 0xa80000],
    [0x607098, 0xd85000],
    [0xa8a8d8, 0xf88840],
    [0xe8e8f8, 0xf8b870],
    [0x0070f8, 0xc84000],
    [0xa86040, 0xa87040],
    [0xe89860, 0xe8b870],
    [0xf8d898, 0xf8e8b8],

    // His hands glow blue and yellow
    [0x008860, 0x006088],
    [0x00b870, 0x0070b8],
    [0x20d898, 0x2098d8],
    [0x70e8c8, 0x70c8e8],
    [0x884000, 0x887000],
    [0xa86020, 0xa89800],
    [0xc87040, 0xd8c840],
    [0xe8a860, 0xe8f888],
    [0xf8d899, 0xf8f8c8],

    // Psycho Crusher
    [0x705000, 0x700000],
    [0x886020, 0xa85040],
    [0xa88850, 0xd88870],
    [0xd8c8a8, 0xf8c8b8],
    [0xa86000, 0x707000],
    [0xc87020, 0x989830],
    [0xe8a850, 0xc8c850],
    [0xf8d888, 0xd8f898],
    [0xf8e8b8, 0xf8f8b8],
    [0x406070, 0x009850],
    [0x6098b8, 0x40c870],
    [0x98c8d8, 0x70e8a8],
    [0xc8e8f8, 0xa8f8e8],
  ];

  voiceLaugh = document.querySelector("audio#sound-bison-voice-laugh");
  voiceKo = document.querySelector("audio#sound-bison-voice-ko");
  soundCrusher = document.querySelector("audio#sound-bison-crusher");
  soundFlip = document.querySelector("audio#sound-bison-flip");

  // Earlier moves win if an input matches more than one. Holding back and down
  // charges all of them
  specialMoves = [
    {
      state: FighterState.HEAD_STOMP,
      charge: SpecialMoveDirection.DOWN,
      sequence: [SpecialMoveDirection.UP, SpecialMoveButton.ANY_KICK],
      maxHeight: LATE_KICK_MAX_HEIGHT,
    },
    {
      state: FighterState.PSYCHO_CRUSHER,
      charge: SpecialMoveDirection.BACKWARD,
      sequence: [SpecialMoveDirection.FORWARD, SpecialMoveButton.ANY_PUNCH],
    },
    {
      state: FighterState.SCISSOR_KICK,
      charge: SpecialMoveDirection.BACKWARD,
      sequence: [SpecialMoveDirection.FORWARD, SpecialMoveButton.ANY_KICK],
    },
  ];

  gravity = 1000;
  hasKickedTwice = false;
  isGlowSwapped = false;
  glowTimer = 0;

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1", [[[1, 31, 104, 96], [50, 93]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["idle-2", [[[114, 33, 103, 94], [49, 91]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["idle-3", [[[228, 36, 103, 91], [48, 88]], PushBox.IDLE, BisonHurtBox.STAND]],

    // Move Forwards/Backwards
    ["walk-1", [[[346, 25, 66, 102], [36, 99]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["walk-2", [[[425, 29, 68, 97], [30, 95]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["walk-3", [[[509, 26, 80, 101], [32, 98]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["walk-4", [[[602, 33, 103, 94], [49, 91]], PushBox.IDLE, BisonHurtBox.STAND]],

    // Jump
    ["jump-1", [[[582, 148, 71, 97], [35, 103]], PushBox.JUMP, BisonHurtBox.JUMP]],
    ["jump-2", [[[674, 147, 81, 87], [40, 98]], PushBox.JUMP, BisonHurtBox.JUMP]],
    ["jump-3", [[[774, 160, 109, 70], [55, 94]], PushBox.JUMP, BisonHurtBox.JUMP]],
    ["land", [[[893, 174, 87, 82], [45, 79]], PushBox.BEND, [[-2, -84, 24, 18], [-32, -74, 56, 40], [-44, -38, 84, 38]]]],

    // Crouch
    ["crouch-1", [[[716, 37, 103, 90], [47, 87]], PushBox.BEND, [[-8, -90, 24, 18], [-34, -78, 56, 40], [-44, -42, 86, 42]]]],
    ["crouch-2", [[[830, 56, 104, 71], [49, 68]], PushBox.BEND, [[-8, -72, 24, 18], [-36, -60, 54, 34], [-44, -32, 88, 32]]]],
    ["crouch-3", [[[943, 66, 105, 62], [51, 58]], PushBox.CROUCH, BisonHurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1", [[[1, 156, 107, 100], [53, 96]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["idle-turn-2", [[[117, 158, 107, 98], [54, 95]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["idle-turn-3", [[[232, 158, 107, 98], [54, 95]], PushBox.IDLE, BisonHurtBox.STAND]],

    // Crouch Turn
    ["crouch-turn-1", [[[345, 188, 100, 67], [49, 65]], PushBox.CROUCH, BisonHurtBox.CROUCH]],
    ["crouch-turn-2", [[[463, 189, 93, 67], [46, 64]], PushBox.CROUCH, BisonHurtBox.CROUCH]],

    // Light Punch
    ["light-punch-1", [[[343, 308, 103, 90], [47, 87]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["light-punch-2", [[[461, 303, 129, 95], [50, 92]], PushBox.IDLE, BisonHurtBox.STAND, [24, -92, 54, 24]]],

    // Medium and Heavy Punch
    ["heavy-punch-1", [[[716, 308, 88, 90], [48, 87]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["heavy-punch-2", [[[821, 315, 80, 84], [40, 80]], PushBox.BEND, [[-2, -84, 24, 18], [-32, -74, 50, 40], [-44, -38, 80, 38]]]],
    ["heavy-punch-3", [[[913, 318, 107, 81], [25, 77]], PushBox.BEND, BisonHurtBox.LUNGE, [36, -68, 48, 32]]],

    // Kick
    ["kick-1", [[[1, 300, 94, 97], [57, 95]], PushBox.IDLE, BisonHurtBox.KICK]],
    ["kick-2", [[[100, 298, 138, 100], [34, 97]], PushBox.IDLE, BisonHurtBox.KICK, [36, -82, 68, 16]]],
    ["kick-3", [[[248, 299, 83, 99], [41, 96]], PushBox.IDLE, BisonHurtBox.KICK]],

    // Crouch Punch
    ["crouch-punch-1", [[[1, 522, 102, 71], [51, 67]], PushBox.CROUCH, BisonHurtBox.CROUCH_PUNCH]],
    ["crouch-punch-2", [[[117, 528, 130, 65], [63, 61]], PushBox.CROUCH, BisonHurtBox.CROUCH_PUNCH, [26, -58, 42, 26]]],
    ["crouch-punch-3", [[[260, 524, 100, 68], [52, 65]], PushBox.CROUCH, BisonHurtBox.CROUCH_PUNCH]],

    // Crouch Light and Medium Kick
    ["crouch-kick-1", [[[6, 427, 100, 67], [52, 65]], PushBox.CROUCH, BisonHurtBox.CROUCH]],
    ["crouch-kick-2", [[[116, 429, 140, 66], [72, 63]], PushBox.CROUCH, BisonHurtBox.CROUCH_KICK, [12, -28, 60, 26]]],

    // Crouch Heavy Kick (a slide)
    ["slide-1", [[[385, 417, 90, 94], [50, 91]], PushBox.IDLE, [[-30, -94, 24, 18], [-42, -82, 52, 42], [-52, -42, 36, 42]]]],
    ["slide-2", [[[497, 433, 128, 79], [61, 75]], PushBox.CROUCH, [[-34, -78, 24, 18], [-44, -64, 54, 36], [-20, -32, 56, 30]], [8, -34, 60, 32]]],
    ["slide-3", [[[645, 444, 93, 68], [51, 64]], PushBox.CROUCH, BisonHurtBox.CROUCH]],

    // Jump Punch
    ["jump-punch-1", [[[376, 539, 99, 62], [45, 100]], PushBox.JUMP, [[24, -64, 24, 18], [-20, -62, 48, 32], [-48, -66, 32, 34]]]],
    ["jump-punch-2", [[[489, 545, 155, 67], [78, 100]], PushBox.JUMP, BisonHurtBox.JUMP_PUNCH, [20, -90, 58, 40]]],

    // Jump Kick
    ["jump-kick-1", [[[781, 667, 69, 99], [35, 103]], PushBox.JUMP, BisonHurtBox.JUMP]],
    ["jump-kick-2", [[[770, 532, 75, 97], [37, 105]], PushBox.JUMP, BisonHurtBox.JUMP]],
    ["jump-kick-3", [[[864, 542, 140, 66], [70, 100]], PushBox.JUMP, BisonHurtBox.JUMP_KICK, [10, -66, 60, 32]]],

    // Hit Face
    ["hit-face-1", [[[1121, 24, 101, 103], [47, 100]], PushBox.IDLE, [[-22, -102, 24, 18], [-38, -84, 56, 44], [-44, -42, 88, 42]]]],
    ["hit-face-2", [[[1243, 150, 94, 105], [45, 102]], PushBox.IDLE, [[-30, -102, 24, 18], [-38, -86, 54, 46], [-44, -42, 84, 42]]]],
    ["hit-face-3", [[[1358, 279, 92, 104], [58, 101]], PushBox.IDLE, [[-46, -102, 28, 18], [-42, -88, 48, 46], [-42, -44, 72, 44]]]],

    // Hit Stomach
    ["hit-stomach-1", [[[1465, 289, 99, 94], [48, 91]], PushBox.IDLE, [[-16, -92, 24, 18], [-32, -80, 54, 40], [-42, -42, 84, 42]]]],
    ["hit-stomach-2", [[[1586, 298, 92, 85], [46, 82]], PushBox.IDLE, [[-4, -80, 24, 18], [-36, -76, 54, 40], [-36, -40, 62, 40]]]],
    ["hit-stomach-3", [[[1693, 308, 86, 73], [42, 72]], PushBox.IDLE, [[6, -56, 24, 20], [-36, -72, 62, 40], [-30, -36, 56, 36]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[1234, 56, 105, 72], [51, 68]], PushBox.CROUCH, [[-20, -68, 24, 18], [-40, -56, 56, 32], [-44, -26, 88, 26]]]],
    ["hit-crouch-2", [[[1466, 175, 100, 79], [55, 77]], PushBox.CROUCH, [[-38, -78, 24, 18], [-42, -64, 56, 36], [-46, -30, 84, 30]]]],

    // Block
    ["block-stand", [[[1608, 165, 91, 90], [41, 87]], PushBox.IDLE, [[-2, -88, 24, 18], [-36, -78, 56, 40], [-40, -42, 78, 42]]]],
    ["block-crouch", [[[1716, 188, 93, 68], [49, 64]], PushBox.CROUCH, BisonHurtBox.CROUCH]],

    // Shocked (no hurtboxes, he falls down right after it)
    ["shocked", [[[1946, 145, 105, 112], [52, 107]], PushBox.IDLE]],

    // Knockdown
    ["knockdown-1", [[[1123, 525, 118, 59], [59, 68]], PushBox.CROUCH]],
    ["knockdown-2", [[[1253, 524, 121, 54], [61, 62]], PushBox.CROUCH]],
    ["upside-down", [[[1838, 404, 93, 92], [47, 92]], PushBox.LYING]],
    ["lying-1", [[[1386, 534, 111, 59], [53, 55]], PushBox.LYING]],
    ["lying-2", [[[1515, 551, 142, 41], [71, 38]], PushBox.LYING]],
    ["lying-3", [[[1671, 562, 153, 32], [77, 29]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[1201, 611, 111, 47], [55, 43]], PushBox.LYING]],
    ["get-up-2", [[[1314, 596, 87, 62], [43, 58]], PushBox.LYING]],
    ["get-up-3", [[[1415, 596, 84, 61], [42, 58]], PushBox.LYING]],

    // Victory
    ["victory-1", [[[121, 1006, 80, 101], [32, 98]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["victory-2", [[[214, 998, 59, 110], [43, 106]], PushBox.IDLE, BisonHurtBox.STAND]],

    // Psycho Crusher
    ["crusher-1", [[[5, 761, 95, 90], [47, 86]], PushBox.IDLE, BisonHurtBox.STAND]],
    ["crusher-2", [[[115, 768, 87, 82], [45, 79]], PushBox.BEND, BisonHurtBox.STAND]],
    ["crusher-3", [[[219, 772, 149, 67], [73, 86]], PushBox.CROUCH, BisonHurtBox.CRUSHER, [24, -82, 54, 34]]],
    ["crusher-4", [[[378, 781, 170, 44], [84, 72]], PushBox.CROUCH, BisonHurtBox.CRUSHER, [24, -72, 62, 42]]],
    ["crusher-5", [[[556, 780, 168, 47], [84, 74]], PushBox.CROUCH, BisonHurtBox.CRUSHER, [24, -72, 62, 42]]],
    ["crusher-6", [[[734, 779, 172, 46], [84, 72]], PushBox.CROUCH, BisonHurtBox.CRUSHER, [24, -72, 62, 42]]],
    ["crusher-7", [[[926, 781, 168, 47], [84, 72]], PushBox.CROUCH, BisonHurtBox.CRUSHER, [24, -72, 62, 42]]],

    // Scissor Kick
    ["scissor-kick-1", [[[2, 655, 87, 82], [45, 79]], PushBox.BEND, BisonHurtBox.LUNGE]],
    ["scissor-kick-2", [[[99, 664, 110, 73], [55, 70]], PushBox.BEND, [[28, -60, 24, 24], [-16, -74, 56, 40], [-46, -52, 46, 50]]]],
    ["scissor-kick-3", [[[224, 618, 97, 108], [49, 116]], PushBox.BEND, [[-10, -34, 34, 20], [0, -74, 42, 48], [-46, -66, 46, 30]], [2, -112, 52, 62]]],
    ["scissor-kick-4", [[[333, 650, 151, 68], [76, 68]], PushBox.BEND, [[-60, -46, 26, 22], [-66, -38, 60, 36], [-16, -66, 34, 56]], [8, -64, 66, 58]]],
    ["scissor-kick-5", [[[491, 643, 115, 90], [58, 91]], PushBox.BEND, [[-34, -92, 24, 18], [-46, -80, 56, 42], [-24, -42, 54, 40]]]],

    // Head Stomp
    ["stomp-1", [[[9, 892, 66, 88], [33, 84]], PushBox.BEND, [[-6, -86, 24, 18], [-28, -74, 50, 42], [-16, -34, 36, 34]]]],
    ["stomp-2", [[[82, 870, 59, 110], [29, 106]], PushBox.JUMP, [[-14, -106, 24, 18], [-28, -92, 50, 46], [-16, -50, 32, 46]]]],
    ["stomp-3", [[[155, 892, 66, 88], [33, 84]], PushBox.JUMP, [[-6, -86, 24, 18], [-28, -74, 50, 42], [-16, -34, 36, 34]], [-20, -30, 44, 34]]],

    // After a Stomp
    ["bounce-1", [[[240, 888, 68, 92], [32, 88]], PushBox.JUMP, [[-14, -90, 26, 20], [-32, -76, 50, 42], [-24, -36, 44, 34]]]],
    ["bounce-2", [[[313, 916, 117, 49], [59, 60]], PushBox.JUMP, [[-56, -34, 26, 22], [-44, -58, 60, 34], [14, -52, 44, 42]]]],
    ["bounce-3", [[[446, 894, 72, 87], [32, 92]], PushBox.JUMP, [[4, -28, 28, 22], [-32, -50, 54, 42], [-20, -88, 46, 40]]]],

    // Skull Diver
    ["skull-diver-1", [[[618, 894, 99, 62], [45, 100]], PushBox.JUMP, [[24, -64, 24, 18], [-20, -62, 48, 32], [-48, -66, 32, 34]]]],
    ["skull-diver-2", [[[731, 900, 155, 67], [78, 92]], PushBox.JUMP, [[12, -94, 24, 18], [-18, -84, 50, 40], [-62, -68, 48, 36]], [16, -84, 62, 46]]],

    // Throw (no hurtboxes, a throw can't be interrupted)
    ["throw-1", [[[1382, 715, 87, 82], [45, 79]], PushBox.IDLE]],
    ["throw-2", [[[1479, 715, 85, 82], [27, 79]], PushBox.IDLE]],
    ["throw-3", [[[1581, 703, 66, 92], [26, 91]], PushBox.IDLE]],
    ["throw-4", [[[1659, 709, 58, 88], [15, 85]], PushBox.IDLE]],
    ["throw-5", [[[1723, 729, 100, 68], [55, 65]], PushBox.IDLE]],
    ["throw-6", [[[1838, 736, 84, 61], [28, 58]], PushBox.IDLE]],
  ]);

  animations = {
    [FighterState.IDLE]: [
      ["idle-1", 8],
      ["idle-2", 7],
      ["idle-3", 9],
      ["idle-2", 7],
    ],
    [FighterState.WALK_FORWARDS]: [
      ["walk-1", 6],
      ["walk-2", 6],
      ["walk-3", 6],
      ["walk-4", 6],
    ],
    [FighterState.WALK_BACKWARDS]: [
      ["walk-4", 7],
      ["walk-3", 7],
      ["walk-2", 7],
      ["walk-1", 7],
    ],
    [FighterState.JUMP_START]: [
      ["crouch-2", 3],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_UP]: leap,
    [FighterState.JUMP_FORWARDS]: leap,
    [FighterState.JUMP_BACKWARDS]: leap,
    [FighterState.JUMP_LAND]: [
      ["land", 2],
      ["land", 5],
      ["land", FrameDelay.TRANSITION],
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
      ["crouch-turn-2", 3],
      ["crouch-turn-1", 3],
      ["crouch-turn-1", FrameDelay.TRANSITION],
    ],
    [FighterState.LIGHT_PUNCH]: [
      ["light-punch-1", 3],
      ["light-punch-2", 5],
      ["light-punch-1", 5],
      ["light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_PUNCH]: [
      ["heavy-punch-1", 3],
      ["heavy-punch-2", 3],
      ["heavy-punch-3", 6],
      ["heavy-punch-1", 8],
      ["heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_PUNCH]: [
      ["heavy-punch-1", 5],
      ["heavy-punch-2", 4],
      ["heavy-punch-3", 9],
      ["heavy-punch-2", 5],
      ["heavy-punch-1", 8],
      ["heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.LIGHT_KICK]: [
      ["kick-1", 3],
      ["kick-2", 5],
      ["kick-3", 6],
      ["kick-3", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_KICK]: [
      ["kick-1", 5],
      ["kick-2", 7],
      ["kick-3", 6],
      ["kick-1", 4],
      ["kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_KICK]: [
      ["kick-1", 4],
      ["kick-3", 4],
      ["kick-2", 9],
      ["kick-3", 8],
      ["kick-1", 6],
      ["kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_PUNCH]: [
      ["crouch-punch-1", 3],
      ["crouch-punch-2", 4],
      ["crouch-punch-3", 5],
      ["crouch-punch-3", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_PUNCH]: [
      ["crouch-punch-1", 4],
      ["crouch-punch-2", 6],
      ["crouch-punch-3", 8],
      ["crouch-punch-3", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_PUNCH]: [
      ["crouch-punch-1", 6],
      ["crouch-punch-2", 9],
      ["crouch-punch-3", 13],
      ["crouch-punch-3", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_KICK]: [
      ["crouch-kick-1", 3],
      ["crouch-kick-2", 4],
      ["crouch-kick-1", 6],
      ["crouch-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_KICK]: [
      ["crouch-kick-1", 5],
      ["crouch-kick-2", 7],
      ["crouch-kick-1", 8],
      ["crouch-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_KICK]: [
      ["slide-1", 6],
      ["slide-2", 16],
      ["slide-3", 19],
      ["slide-3", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_LIGHT_PUNCH]: [
      ["jump-punch-1", 3],
      ["jump-punch-2", 24],
      ["jump-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_PUNCH]: [
      ["jump-punch-1", 5],
      ["jump-punch-2", 16],
      ["jump-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_PUNCH]: [
      ["jump-punch-1", 7],
      ["jump-punch-2", 12],
      ["jump-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_KICK]: [
      ["jump-kick-2", 3],
      ["jump-kick-3", 24],
      ["jump-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_KICK]: [
      ["jump-kick-1", 3],
      ["jump-kick-2", 2],
      ["jump-kick-3", 16],
      ["jump-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_KICK]: [
      ["jump-kick-1", 4],
      ["jump-kick-2", 3],
      ["jump-kick-3", 12],
      ["jump-1", FrameDelay.FREEZE],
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
      ["knockdown-1", 12],
      ["knockdown-2", FrameDelay.FREEZE],
    ],
    [FighterState.LYING]: [
      ["lying-1", 4],
      ["lying-2", 5],
      ["lying-3", 20],
      ["lying-3", FrameDelay.TRANSITION],
    ],
    [FighterState.GET_UP]: [
      ["get-up-1", 8],
      ["get-up-2", 8],
      ["get-up-3", 8],
      ["land", 8],
      ["land", FrameDelay.TRANSITION],
    ],
    [FighterState.VICTORY]: [
      ["victory-1", 14],
      ["victory-2", FrameDelay.FREEZE],
    ],
    [FighterState.PSYCHO_CRUSHER]: [
      ["crusher-1", 5],
      ["crusher-2", 4],
      ["crusher-3", 3],
      ["crusher-4", 2],
      ["crusher-5", 2],
      ["crusher-6", 2],
      ["crusher-7", 2],
      ["crusher-3", 4],
      ["land", 9],
      ["land", FrameDelay.TRANSITION],
    ],
    [FighterState.SCISSOR_KICK]: [
      ["scissor-kick-1", 4],
      ["scissor-kick-2", 4],
      ["scissor-kick-3", 6],
      ["scissor-kick-4", 7],
      ["scissor-kick-5", 5],
      ["land", 7],
      ["land", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAD_STOMP]: [
      ["stomp-1", 4],
      ["stomp-2", 18],
      ["stomp-3", FrameDelay.FREEZE],
    ],
    [FighterState.STOMP_BOUNCE]: [
      ["bounce-1", 6],
      ["bounce-2", 7],
      ["bounce-3", 8],
      ["jump-1", FrameDelay.FREEZE],
    ],
    [FighterState.SKULL_DIVER]: [
      ["skull-diver-1", 5],
      ["skull-diver-2", FrameDelay.FREEZE],
    ],
    [FighterState.SPECIAL_LAND]: [
      ["land", 8],
      ["land", FrameDelay.TRANSITION],
    ],
    [FighterState.THROW_FORWARD]: hurl,
    [FighterState.THROW_BACKWARD]: hurl,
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
    [FighterState.THROW_FORWARD]: hurlHolds,
    [FighterState.THROW_BACKWARD]: hurlHolds,
  };

  initialVelocity = {
    x: {
      [FighterState.WALK_FORWARDS]: 180,
      [FighterState.WALK_BACKWARDS]: -125,
      [FighterState.JUMP_FORWARDS]: 180,
      [FighterState.JUMP_BACKWARDS]: -225,
    },
    jump: -420,
  };

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    this.states[FighterState.PSYCHO_CRUSHER] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handlePsychoCrusherInit.bind(this),
      update: this.handlePsychoCrusherState.bind(this),
      shadow: [1.6, 1, 0, 0],
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.SCISSOR_KICK] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.LIGHT, // Each of the two kicks
      init: this.handleScissorKickInit.bind(this),
      update: this.handleScissorKickState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.HEAD_STOMP] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.MEDIUM,
      init: this.handleHeadStompInit.bind(this),
      update: this.handleHeadStompState.bind(this),
      // Pressing up starts a jump, often a moment before the kick
      validFrom: [
        ...specialMoveValidFrom,
        FighterState.JUMP_START,
        ...jumpStates,
        ...jumpAttackStates,
      ],
    };
    this.states[FighterState.STOMP_BOUNCE] = {
      init: this.handleStompBounceInit.bind(this),
      update: this.handleStompBounceState.bind(this),
      validFrom: [FighterState.HEAD_STOMP],
    };
    this.states[FighterState.SKULL_DIVER] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.MEDIUM,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleSkullDiverInit.bind(this),
      update: this.handleSpecialFall.bind(this),
      validFrom: [FighterState.STOMP_BOUNCE],
    };

    Object.assign(this.states[FighterState.CROUCH_HEAVY_KICK], {
      update: this.handleSlideState.bind(this),
    });
    this.states[FighterState.VICTORY].init = () =>
      playSound(this.voiceLaugh, LOUD_VOICE_VOLUME);
  }

  handleSlideState(time) {
    this.velocity.x = this.animationFrame === SLIDE ? SLIDE_VELOCITY : 0;
    this.handleMediumKickState(time);
  }

  handlePsychoCrusherInit(time, button) {
    this.handleSpecialInit(time, button);
    this.spinsLeft = PSYCHO_CRUSHER_SPINS[button];
    playSound(this.soundCrusher, LOUD_VOICE_VOLUME);
  }

  handlePsychoCrusherState(time) {
    const isFlying =
      this.animationFrame >= CRUSHER_TAKE_OFF &&
      this.animationFrame <= CRUSHER_SPIN.last;

    this.repeatSpin(CRUSHER_SPIN, time);
    if (isFlying) {
      this.velocity.x = PSYCHO_CRUSHER_VELOCITY[this.specialButton];
    } else {
      this.velocity.x = this.isPassingThrough() ? this.getStepSpeed() : 0;
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  // Once the Psycho Crusher has hit, or was blocked, it goes on behind them
  isPassingThrough() {
    return (
      this.currentState === FighterState.PSYCHO_CRUSHER && this.attackStruck
    );
  }

  // If the flight ends right where they are, he steps off to the closest side
  getStepSpeed() {
    if (!this.hasCollidedWithOpponent()) {
      return 0;
    }

    const distance =
      (this.position.x - this.opponent.position.x) * this.direction;
    return distance > 0 ? CRUSHER_STEP_VELOCITY : -CRUSHER_STEP_VELOCITY;
  }

  handleScissorKickInit(time, button) {
    this.handleSpecialInit(time, button);
    this.hasKickedTwice = false;
    playSound(this.soundFlip);
  }

  // Flips over, and hits with one leg after the other
  handleScissorKickState(time) {
    const { first, last } = SCISSOR_KICK;
    const isFlipping =
      this.animationFrame >= first && this.animationFrame <= last;

    this.velocity.x = isFlipping
      ? SCISSOR_KICK_VELOCITY[this.specialButton]
      : 0;

    if (this.animationFrame >= SECOND_KICK && !this.hasKickedTwice) {
      this.hasKickedTwice = true;
      this.attackStruck = false;
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  handleHeadStompInit(time, button) {
    this.handleSpecialInit(time, button);
    playSound(this.soundFlip);
  }

  // How fast he has to go to come down on the opponent's head. If they walk
  // away in the meantime, he misses
  getStompSpeed({ x: maxSpeed, y }) {
    const height = 2 * this.gravity * HEAD_STOMP_HEIGHT;
    const time = (-y + Math.sqrt(y * y - height)) / this.gravity;
    const distance =
      (this.opponent.position.x - this.position.x) * this.direction;

    return Math.min(Math.max(distance / time, 0), maxSpeed);
  }

  handleHeadStompState(time) {
    if (this.attackStruck) {
      this.changeState(FighterState.STOMP_BOUNCE, time);
      return;
    }
    if (this.animationFrame < STOMP_TAKE_OFF) {
      return;
    }

    if (!this.hasTakenOff) {
      const velocity = HEAD_STOMP_VELOCITY[this.specialButton];

      this.hasTakenOff = true;
      this.velocity = { x: this.getStompSpeed(velocity), y: velocity.y };
    }
    this.handleSpecialFall(time);
  }

  handleStompBounceInit() {
    this.velocity = { ...STOMP_BOUNCE_VELOCITY };
  }

  // The player decides where he lands, or dives down with a punch
  handleStompBounceState(time) {
    const punch = [
      control.isLightPunch,
      control.isMediumPunch,
      control.isHeavyPunch,
    ].find((isPressed) => isPressed(this.playerId));

    if (punch) {
      this.changeState(FighterState.SKULL_DIVER, time);
      return;
    }

    if (control.isForward(this.playerId, this.direction)) {
      this.velocity.x = STOMP_BOUNCE_SPEED;
    } else if (control.isBackward(this.playerId, this.direction)) {
      this.velocity.x = -STOMP_BOUNCE_SPEED;
    }
    this.handleSpecialFall(time);
  }

  handleSkullDiverInit() {
    this.direction = this.getDirection();
    this.attackStruck = false;
    this.velocity = { ...SKULL_DIVER_VELOCITY };
    playSound(this.soundAttacks[FighterAttackStrength.HEAVY]);
  }

  update(time, ctx, camera) {
    super.update(time, ctx, camera);

    if (time.previous >= this.glowTimer) {
      this.isGlowSwapped = !this.isGlowSwapped;
      this.glowTimer = time.previous + GLOW_TIME;
    }
  }

  getSprite(frameKey) {
    const sprite = super.getSprite(frameKey);

    if (!this.isGlowSwapped || !secondGlow[frameKey]) {
      return sprite;
    }

    const [[, , width, height], origin] = sprite;
    return [[...secondGlow[frameKey], width, height], origin];
  }
}
