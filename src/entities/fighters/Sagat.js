import { Fighter } from "./Fighter.js";
import {
  FIGHTER_HURT_DELAY,
  FighterAttackStrength,
  FighterAttackType,
  FighterState,
  FrameDelay,
  LOUD_VOICE_VOLUME,
  PushBox,
  SpecialMoveButton,
  SpecialMoveDirection,
  TIGER_KNEE_VELOCITY,
  TIGER_UPPERCUT_VELOCITY,
  TIGER_VOICE_VOLUME,
  specialMoveValidFrom,
} from "../../constants/fighter.js";
import { playSound } from "../../engine/soundHandler.js";
import { LowTigerShot, TigerShot } from "./special/TigerShot.js";

// Frames of the animations
const TIGER_UPPERCUT_TAKE_OFF = 2;
const TIGER_KNEE_TAKE_OFF = 2;

// He jumps the same way in every direction
const jump = [
  ["jump-1", 9],
  ["jump-2", 7],
  ["jump-3", 18],
  ["jump-2", 7],
  ["jump-1", FrameDelay.FREEZE],
];

const laugh = [
  ["laugh-1", 5],
  ["laugh-2", 5],
  ["laugh-3", 5],
  ["laugh-2", 5],
];

// Over his shoulder, for both throws
const hurl = [
  ["throw-1", 9],
  ["throw-2", 8],
  ["throw-3", 6],
  ["throw-4", 18],
  ["throw-3", 6],
  ["throw-3", FrameDelay.TRANSITION],
];
const hurlHolds = [
  { frame: 0, x: 54, y: 0, facing: -1 },
  { frame: 1, x: 38, y: -36, facing: -1 },
  { frame: 2, x: 2, y: -74, facing: 1 },
  { frame: 3, x: -72, y: -42, facing: 1 },
];

// He is a head taller than the others
const SagatHurtBox = {
  STAND: [
    [2, -114, 24, 20],
    [-20, -96, 44, 50],
    [-28, -47, 54, 47],
  ],
  CROUCH: [
    [2, -61, 24, 18],
    [-24, -46, 56, 26],
    [-32, -24, 72, 24],
  ],
  JUMP: [
    [0, -116, 24, 20],
    [-20, -100, 44, 40],
    [-20, -62, 44, 38],
  ],
  LUNGE: [
    [16, -98, 24, 20],
    [-16, -82, 48, 42],
    [-62, -42, 92, 42],
  ],
  KICK: [
    [22, -104, 26, 20],
    [-22, -94, 50, 38],
    [-14, -58, 32, 58],
  ],
  JUMP_ATTACK: [
    [4, -116, 26, 20],
    [-24, -102, 44, 42],
    [-30, -64, 54, 40],
  ],
  CROUCH_PUNCH: [
    [24, -61, 24, 18],
    [-4, -50, 40, 28],
    [-28, -24, 72, 24],
  ],
};

export class Sagat extends Fighter {
  image = document.querySelector('img[alt="sagat"]');
  facesLeft = true;

  // Red shorts with a green belt, and another skin tone
  secondCostume = [
    [0xff0000, 0x008855],
    [0xaa0000, 0x005533],
    [0xffcc99, 0xffccaa],
    [0xddaa88, 0xdd9977],
    [0xbb9966, 0xbb7755],
    [0x997744, 0x995544],
    [0x775533, 0x774400],
    [0x553300, 0x332200],
    [0x7755ff, 0xff3300],
    [0x5533aa, 0xcc0000],
    [0x440077, 0x880000],
    [0x000055, 0x550000],
  ];

  voiceTiger = document.querySelector("audio#sound-sagat-voice-tiger");
  voiceUppercut = document.querySelector("audio#sound-sagat-voice-uppercut");
  voiceLaugh = document.querySelector("audio#sound-sagat-voice-laugh");
  voiceKo = document.querySelector("audio#sound-sagat-voice-ko");

  // Earlier moves win if an input matches more than one, see Shoto
  specialMoves = [
    {
      state: FighterState.TIGER_UPPERCUT,
      sequence: [
        SpecialMoveDirection.FORWARD,
        SpecialMoveDirection.DOWN,
        SpecialMoveDirection.FORWARD_DOWN,
        SpecialMoveButton.ANY_PUNCH,
      ],
      cancelledBy: SpecialMoveDirection.FORWARD,
    },
    {
      state: FighterState.TIGER_KNEE,
      sequence: [
        SpecialMoveDirection.FORWARD,
        SpecialMoveDirection.DOWN,
        SpecialMoveDirection.FORWARD_DOWN,
        SpecialMoveButton.ANY_KICK,
      ],
      cancelledBy: SpecialMoveDirection.FORWARD,
    },
    {
      state: FighterState.SPECIAL_1,
      sequence: [
        SpecialMoveDirection.DOWN,
        [SpecialMoveDirection.FORWARD, SpecialMoveDirection.FORWARD_DOWN],
        SpecialMoveButton.ANY_PUNCH,
      ],
    },
    {
      state: FighterState.LOW_TIGER_SHOT,
      sequence: [
        SpecialMoveDirection.DOWN,
        [SpecialMoveDirection.FORWARD, SpecialMoveDirection.FORWARD_DOWN],
        SpecialMoveButton.ANY_KICK,
      ],
    },
  ];

  gravity = 1000;

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1", [[[3, 788, 74, 117], [34, 114]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["idle-2", [[[84, 786, 74, 119], [34, 116]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["idle-3", [[[165, 785, 74, 120], [33, 117]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["idle-4", [[[246, 790, 74, 115], [34, 112]], PushBox.IDLE, SagatHurtBox.STAND]],

    // Move Forwards/Backwards
    ["walk-1", [[[3, 1206, 71, 121], [30, 118]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["walk-2", [[[84, 1206, 66, 123], [26, 120]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["walk-3", [[[165, 1206, 65, 124], [22, 121]], PushBox.IDLE, SagatHurtBox.STAND]],

    // Jump
    ["jump-1", [[[6, 1357, 61, 132], [31, 126]], PushBox.JUMP, [[-10, -116, 24, 20], [-18, -98, 36, 44], [-14, -56, 28, 50]]]],
    ["jump-2", [[[96, 1361, 66, 96], [34, 118]], PushBox.JUMP, SagatHurtBox.JUMP]],
    ["jump-3", [[[166, 1358, 61, 77], [35, 118]], PushBox.JUMP, SagatHurtBox.JUMP]],

    // Crouch
    ["crouch-1", [[[3, 1036, 74, 95], [33, 92]], PushBox.BEND, [[0, -92, 24, 20], [-20, -74, 46, 40], [-30, -36, 62, 36]]]],
    ["crouch-2", [[[90, 1067, 88, 64], [33, 61]], PushBox.CROUCH, SagatHurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1", [[[5, 913, 72, 121], [32, 118]], PushBox.IDLE, [[-6, -116, 24, 20], [-26, -98, 52, 52], [-30, -47, 58, 47]]]],
    ["idle-turn-2", [[[88, 912, 71, 122], [31, 119]], PushBox.IDLE, [[0, -116, 24, 20], [-26, -98, 52, 52], [-28, -47, 56, 47]]]],
    ["idle-turn-3", [[[167, 914, 72, 120], [37, 117]], PushBox.IDLE, [[-22, -114, 24, 20], [-26, -98, 52, 52], [-30, -47, 60, 47]]]],

    // Crouch Turn
    ["crouch-turn-1", [[[1, 1132, 85, 64], [32, 61]], PushBox.CROUCH, SagatHurtBox.CROUCH]],
    ["crouch-turn-2", [[[105, 1132, 80, 64], [36, 61]], PushBox.CROUCH, [[-10, -61, 24, 18], [-28, -46, 56, 26], [-36, -24, 72, 24]]]],
    ["crouch-turn-3", [[[206, 1132, 85, 64], [50, 61]], PushBox.CROUCH, [[-20, -61, 24, 18], [-28, -46, 56, 26], [-40, -24, 72, 24]]]],

    // Light and Heavy Punch
    ["punch-1", [[[98, 1519, 91, 112], [58, 109]], PushBox.IDLE, [[0, -109, 24, 20], [-20, -92, 48, 46], [-48, -46, 78, 46]]]],
    ["light-punch-1", [[[10, 1641, 130, 103], [71, 100]], PushBox.IDLE, SagatHurtBox.LUNGE, [24, -88, 36, 16]]],
    ["heavy-punch-1", [[[6, 1509, 77, 122], [35, 119]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["heavy-punch-2", [[[199, 1528, 167, 103], [71, 100]], PushBox.IDLE, SagatHurtBox.LUNGE, [26, -88, 70, 18]]],

    // Medium Punch
    ["medium-punch-1", [[[1, 4953, 91, 112], [58, 109]], PushBox.IDLE, [[0, -109, 24, 20], [-20, -92, 48, 46], [-48, -46, 78, 46]]]],
    ["medium-punch-2", [[[112, 4962, 141, 103], [71, 100]], PushBox.IDLE, SagatHurtBox.LUNGE, [26, -98, 46, 30]]],

    // Kicks
    ["kick-1", [[[232, 1816, 61, 122], [19, 119]], PushBox.IDLE, [[-2, -118, 24, 20], [-18, -100, 40, 46], [-6, -58, 42, 58]]]],
    ["light-kick-1", [[[11, 1943, 131, 108], [20, 105]], PushBox.IDLE, SagatHurtBox.KICK, [24, -64, 86, 34]]],
    ["medium-kick-1", [[[313, 1830, 136, 108], [20, 105]], PushBox.IDLE, SagatHurtBox.KICK, [24, -92, 90, 24]]],
    ["heavy-kick-1", [[[3, 1813, 106, 125], [38, 122]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["heavy-kick-2", [[[125, 1814, 94, 124], [40, 121]], PushBox.IDLE, [[0, -117, 24, 20], [-22, -98, 44, 46], [-34, -54, 56, 54]]]],
    ["heavy-kick-3", [[[9, 2062, 117, 118], [20, 115]], PushBox.IDLE, SagatHurtBox.KICK, [20, -116, 76, 52]]],

    // Crouch Light Punch
    ["crouch-light-punch-1", [[[1, 5066, 96, 64], [33, 61]], PushBox.CROUCH, SagatHurtBox.CROUCH]],
    ["crouch-light-punch-2", [[[99, 5066, 127, 64], [33, 61]], PushBox.CROUCH, SagatHurtBox.CROUCH, [32, -52, 60, 16]]],

    // Crouch Medium and Heavy Punch
    ["crouch-punch-1", [[[106, 2626, 84, 71], [29, 68]], PushBox.CROUCH, SagatHurtBox.CROUCH_PUNCH]],
    ["crouch-punch-2", [[[9, 1745, 84, 64], [29, 61]], PushBox.CROUCH, SagatHurtBox.CROUCH_PUNCH]],
    ["crouch-medium-punch-1", [[[103, 1746, 135, 63], [29, 60]], PushBox.CROUCH, SagatHurtBox.CROUCH_PUNCH, [36, -52, 68, 16]]],
    ["crouch-heavy-punch-1", [[[103, 1746, 135, 63], [29, 60]], PushBox.CROUCH, SagatHurtBox.CROUCH_PUNCH, [36, -54, 68, 22]]],

    // Crouch Kicks
    ["crouch-kick-1", [[[11, 5357, 90, 64], [38, 61]], PushBox.CROUCH, SagatHurtBox.CROUCH]],
    ["crouch-kick-2", [[[115, 5359, 147, 62], [39, 59]], PushBox.CROUCH, SagatHurtBox.CROUCH, [36, -22, 66, 22]]],
    ["crouch-heavy-kick-1", [[[115, 5359, 147, 62], [39, 59]], PushBox.CROUCH, SagatHurtBox.CROUCH, [34, -24, 72, 24]]],

    // Jump Light and Heavy Punch
    ["jump-punch-1", [[[4, 5248, 70, 98], [45, 122]], PushBox.JUMP, SagatHurtBox.JUMP_ATTACK]],
    ["jump-light-punch-1", [[[97, 5257, 101, 98], [43, 118]], PushBox.JUMP, SagatHurtBox.JUMP_ATTACK, [16, -90, 42, 38]]],
    ["jump-heavy-punch-1", [[[97, 5257, 101, 98], [43, 118]], PushBox.JUMP, SagatHurtBox.JUMP_ATTACK, [8, -96, 50, 50]]],

    // Jump Medium Punch
    ["jump-medium-punch-1", [[[4, 5135, 68, 98], [43, 122]], PushBox.JUMP, SagatHurtBox.JUMP_ATTACK]],
    ["jump-medium-punch-2", [[[95, 5141, 119, 101], [43, 121]], PushBox.JUMP, SagatHurtBox.JUMP_ATTACK, [16, -102, 58, 46]]],

    // Jump Light Kick
    ["jump-kick-1", [[[7, 2193, 53, 76], [37, 110]], PushBox.JUMP, [[-8, -108, 24, 20], [-26, -98, 42, 42], [-28, -60, 48, 28]]]],
    ["jump-light-kick-1", [[[7, 2278, 74, 74], [53, 107]], PushBox.JUMP, [[-24, -106, 26, 20], [-36, -96, 44, 42], [-34, -60, 46, 28]], [-8, -74, 34, 38]]],

    // Jump Medium Kick
    ["jump-medium-kick-1", [[[12, 5422, 65, 84], [29, 117]], PushBox.JUMP, [[-10, -116, 26, 20], [-26, -102, 46, 40], [-20, -66, 48, 30]]]],
    ["jump-medium-kick-2", [[[87, 5426, 136, 53], [47, 114]], PushBox.JUMP, [[-26, -114, 28, 20], [-32, -100, 46, 40], [-20, -72, 40, 20]], [14, -100, 74, 42]]],

    // Jump Heavy Kick
    ["jump-heavy-kick-1", [[[77, 2181, 69, 84], [52, 107]], PushBox.JUMP, [[-24, -106, 26, 20], [-40, -94, 46, 40], [-36, -60, 54, 28]]]],
    ["jump-heavy-kick-2", [[[157, 2185, 131, 72], [66, 103]], PushBox.JUMP, [[-28, -102, 28, 20], [-46, -92, 48, 40], [-52, -58, 54, 24]], [4, -76, 58, 44]]],

    // Hit Face
    ["hit-face-1", [[[3, 3220, 66, 123], [31, 120]], PushBox.IDLE, [[-14, -119, 26, 20], [-24, -100, 46, 50], [-28, -48, 56, 48]]]],
    ["hit-face-2", [[[84, 3222, 78, 121], [43, 118]], PushBox.IDLE, [[-36, -117, 26, 20], [-32, -100, 46, 50], [-32, -48, 60, 48]]]],
    ["hit-face-3", [[[163, 3224, 77, 119], [54, 116]], PushBox.IDLE, [[-40, -115, 28, 20], [-38, -98, 48, 50], [-26, -48, 54, 48]]]],
    ["hit-face-4", [[[245, 3224, 79, 119], [51, 116]], PushBox.IDLE, [[-40, -114, 30, 20], [-36, -98, 48, 50], [-26, -48, 48, 48]]]],

    // Hit Stomach
    ["hit-stomach-1", [[[7, 3104, 94, 110], [31, 107]], PushBox.IDLE, [[12, -106, 26, 20], [-22, -92, 48, 44], [-30, -50, 60, 50]]]],
    ["hit-stomach-2", [[[114, 3115, 103, 99], [23, 96]], PushBox.IDLE, [[18, -94, 26, 20], [-18, -90, 46, 44], [-24, -50, 60, 50]]]],
    ["hit-stomach-3", [[[232, 3118, 105, 96], [30, 93]], PushBox.IDLE, [[18, -90, 28, 22], [-26, -92, 50, 44], [-24, -50, 60, 50]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[9, 3351, 88, 73], [33, 70]], PushBox.CROUCH, [[-12, -70, 26, 20], [-22, -52, 50, 30], [-32, -24, 72, 24]]]],

    // Block
    ["block-stand", [[[6, 2913, 81, 123], [32, 120]], PushBox.IDLE, [[-8, -119, 24, 20], [-22, -100, 46, 48], [-18, -56, 46, 56]]]],
    ["block-crouch", [[[9, 3038, 88, 63], [33, 60]], PushBox.CROUCH, SagatHurtBox.CROUCH]],

    // Shocked, by Blanka's Electric Thunder
    ["shocked", [[[1, 3425, 96, 128], [55, 125]], PushBox.IDLE]],

    // Knockdown (no hurtboxes, a fighter who is down can't be hit)
    ["knockdown-1", [[[4, 3690, 107, 118], [54, 115]], PushBox.CROUCH]],
    ["knockdown-2", [[[114, 3717, 118, 58], [59, 62]], PushBox.CROUCH]],
    ["upside-down", [[[246, 3715, 70, 96], [35, 93]], PushBox.LYING]],
    ["lying", [[[437, 3753, 153, 52], [77, 49]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[14, 3812, 83, 72], [47, 69]], PushBox.LYING]],
    ["get-up-2", [[[106, 3816, 80, 76], [45, 73]], PushBox.LYING]],
    ["get-up-3", [[[105, 1132, 80, 64], [36, 61]], PushBox.LYING]],
    ["get-up-4", [[[3, 1036, 74, 95], [33, 92]], PushBox.LYING]],

    // Victory
    ["victory-1", [[[1, 3906, 62, 131], [29, 128]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["victory-2", [[[66, 3906, 63, 131], [30, 128]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["laugh-1", [[[1, 4051, 64, 131], [31, 128]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["laugh-2", [[[66, 4051, 64, 131], [31, 128]], PushBox.IDLE, SagatHurtBox.STAND]],
    ["laugh-3", [[[131, 4051, 64, 131], [31, 128]], PushBox.IDLE, SagatHurtBox.STAND]],

    // Tiger Shot
    ["tiger-shot-1", [[[1, 2493, 70, 123], [39, 120]], PushBox.IDLE, [[-10, -118, 24, 20], [-24, -100, 48, 52], [-32, -48, 58, 48]]]],
    ["tiger-shot-2", [[[97, 2508, 92, 108], [58, 105]], PushBox.IDLE, [[10, -104, 26, 20], [-20, -88, 52, 46], [-52, -44, 82, 44]]]],
    ["tiger-shot-3", [[[198, 2515, 152, 101], [60, 98]], PushBox.IDLE, [[20, -98, 26, 20], [-18, -86, 54, 44], [-52, -44, 82, 44]]]],

    // Low Tiger Shot
    ["low-tiger-shot-1", [[[9, 2623, 88, 74], [33, 71]], PushBox.CROUCH, [[-6, -71, 24, 20], [-24, -54, 56, 32], [-32, -24, 74, 24]]]],
    ["low-tiger-shot-2", [[[106, 2626, 84, 71], [29, 68]], PushBox.CROUCH, [[20, -68, 26, 20], [-12, -54, 50, 32], [-28, -24, 72, 24]]]],
    ["low-tiger-shot-3", [[[195, 2643, 136, 54], [25, 51]], PushBox.CROUCH, [[36, -52, 26, 18], [0, -46, 50, 26], [-24, -24, 72, 24]]]],

    // Tiger Uppercut (nothing can hit him on the way up)
    ["tiger-uppercut-1", [[[9, 2819, 104, 88], [44, 85]], PushBox.BEND, []]],
    ["tiger-uppercut-2", [[[117, 2801, 108, 106], [51, 103]], PushBox.IDLE, [], [8, -84, 46, 50]]],
    ["tiger-uppercut-3", [[[234, 2739, 52, 158], [20, 155]], PushBox.JUMP, [], [-4, -155, 42, 106]]],
    ["tiger-uppercut-4", [[[234, 2739, 52, 158], [20, 155]], PushBox.JUMP, [[-16, -124, 26, 20], [-22, -106, 48, 44], [-14, -64, 38, 40]], [2, -155, 30, 60]]],
    ["tiger-uppercut-5", [[[6, 1357, 61, 132], [28, 130]], PushBox.JUMP, [[-6, -120, 24, 20], [-16, -102, 38, 44], [-12, -60, 30, 50]]]],
    ["tiger-uppercut-6", [[[96, 1361, 66, 96], [32, 118]], PushBox.JUMP, SagatHurtBox.JUMP]],

    // Tiger Knee
    ["tiger-knee-1", [[[111, 5559, 127, 88], [64, 85]], PushBox.BEND, [[10, -84, 26, 20], [-22, -72, 52, 40], [-60, -36, 100, 36]]]],
    ["tiger-knee-2", [[[249, 5571, 75, 76], [26, 73]], PushBox.BEND, [[-14, -73, 26, 20], [-22, -58, 44, 34], [-18, -28, 40, 28]]]],
    ["tiger-knee-3", [[[346, 5519, 99, 108], [48, 105]], PushBox.BEND, [[4, -104, 26, 20], [-12, -90, 46, 44], [-32, -50, 48, 46]], [10, -76, 46, 46]]],
    ["tiger-knee-4", [[[456, 5520, 80, 72], [27, 103]], PushBox.JUMP, [[4, -102, 26, 20], [-18, -88, 48, 44], [-22, -56, 40, 24]], [8, -80, 46, 44]]],
    ["tiger-knee-5", [[[554, 5523, 89, 69], [33, 100]], PushBox.JUMP, [[2, -98, 26, 20], [-18, -86, 48, 44], [-22, -54, 40, 22]]]],

    // Throws (no hurtboxes, a throw can't be interrupted)
    ["throw-1", [[[11, 2362, 114, 125], [38, 122]], PushBox.IDLE]],
    ["throw-2", [[[141, 2364, 85, 123], [31, 120]], PushBox.IDLE]],
    ["throw-3", [[[248, 2366, 91, 121], [34, 118]], PushBox.IDLE]],
    ["throw-4", [[[345, 2384, 170, 103], [100, 100]], PushBox.IDLE]],
  ]);

  animations = {
    [FighterState.IDLE]: [
      ["idle-4", 7],
      ["idle-1", 7],
      ["idle-2", 7],
      ["idle-3", 9],
      ["idle-2", 7],
      ["idle-1", 7],
    ],
    [FighterState.WALK_FORWARDS]: [
      ["walk-1", 6],
      ["walk-2", 6],
      ["walk-3", 6],
      ["walk-2", 6],
    ],
    [FighterState.WALK_BACKWARDS]: [
      ["walk-1", 7],
      ["walk-2", 7],
      ["walk-3", 7],
      ["walk-2", 7],
    ],
    [FighterState.JUMP_START]: [
      ["crouch-1", 3],
      ["crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_UP]: jump,
    [FighterState.JUMP_FORWARDS]: jump,
    [FighterState.JUMP_BACKWARDS]: jump,
    [FighterState.JUMP_LAND]: [
      ["crouch-1", 2],
      ["crouch-1", 5],
      ["crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH]: [["crouch-2", FrameDelay.FREEZE]],
    [FighterState.CROUCH_DOWN]: [
      ["crouch-1", 4],
      ["crouch-2", 2],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_UP]: [
      ["crouch-2", 2],
      ["crouch-1", 4],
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
      ["punch-1", 3],
      ["light-punch-1", 5],
      ["punch-1", 5],
      ["punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_PUNCH]: [
      ["medium-punch-1", 5],
      ["medium-punch-2", 6],
      ["medium-punch-1", 8],
      ["medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_PUNCH]: [
      ["heavy-punch-1", 4],
      ["punch-1", 4],
      ["heavy-punch-2", 8],
      ["punch-1", 11],
      ["heavy-punch-1", 6],
      ["heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.LIGHT_KICK]: [
      ["kick-1", 5],
      ["light-kick-1", 7],
      ["kick-1", 5],
      ["kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_KICK]: [
      ["kick-1", 7],
      ["medium-kick-1", 9],
      ["kick-1", 9],
      ["kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_KICK]: [
      ["heavy-kick-1", 3],
      ["heavy-kick-2", 4],
      ["kick-1", 3],
      ["heavy-kick-3", 9],
      ["kick-1", 7],
      ["heavy-kick-2", 6],
      ["heavy-kick-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_PUNCH]: [
      ["crouch-light-punch-1", 3],
      ["crouch-light-punch-2", 4],
      ["crouch-light-punch-1", 5],
      ["crouch-light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_PUNCH]: [
      ["crouch-punch-2", 5],
      ["crouch-medium-punch-1", 6],
      ["crouch-punch-2", 8],
      ["crouch-punch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_PUNCH]: [
      ["crouch-punch-1", 4],
      ["crouch-punch-2", 3],
      ["crouch-heavy-punch-1", 8],
      ["crouch-punch-2", 8],
      ["crouch-punch-1", 6],
      ["crouch-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_KICK]: [
      ["crouch-kick-1", 4],
      ["crouch-kick-2", 5],
      ["crouch-kick-1", 6],
      ["crouch-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_KICK]: [
      ["crouch-kick-1", 6],
      ["crouch-kick-2", 7],
      ["crouch-kick-1", 10],
      ["crouch-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_KICK]: [
      ["crouch-kick-1", 7],
      ["crouch-heavy-kick-1", 8],
      ["crouch-kick-1", 18],
      ["crouch-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_LIGHT_PUNCH]: [
      ["jump-punch-1", 3],
      ["jump-light-punch-1", 24],
      ["jump-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_PUNCH]: [
      ["jump-medium-punch-1", 4],
      ["jump-medium-punch-2", 16],
      ["jump-medium-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_PUNCH]: [
      ["jump-punch-1", 6],
      ["jump-heavy-punch-1", 12],
      ["jump-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_KICK]: [
      ["jump-kick-1", 3],
      ["jump-light-kick-1", 24],
      ["jump-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_KICK]: [
      ["jump-medium-kick-1", 4],
      ["jump-medium-kick-2", 16],
      ["jump-medium-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_KICK]: [
      ["jump-kick-1", 3],
      ["jump-heavy-kick-1", 3],
      ["jump-heavy-kick-2", 12],
      ["jump-heavy-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.HURT_HEAD_LIGHT]: [
      ["hit-face-1", FIGHTER_HURT_DELAY],
      ["hit-face-1", 11],
      ["hit-face-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_MEDIUM]: [
      ["hit-face-1", FIGHTER_HURT_DELAY],
      ["hit-face-1", 3],
      ["hit-face-2", 9],
      ["hit-face-1", 4],
      ["hit-face-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_HEAVY]: [
      ["hit-face-3", FIGHTER_HURT_DELAY],
      ["hit-face-3", 3],
      ["hit-face-4", 8],
      ["hit-face-2", 5],
      ["hit-face-1", 4],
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
      ["hit-stomach-2", 3],
      ["hit-stomach-3", 9],
      ["hit-stomach-2", 4],
      ["hit-stomach-1", 4],
      ["hit-stomach-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_LIGHT]: [
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-1", 11],
      ["hit-crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_MEDIUM]: [
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-1", 16],
      ["hit-crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_HEAVY]: [
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-1", 20],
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
      ["knockdown-1", 10],
      ["knockdown-2", FrameDelay.FREEZE],
    ],
    [FighterState.LYING]: [
      ["lying", 29],
      ["lying", FrameDelay.TRANSITION],
    ],
    [FighterState.GET_UP]: [
      ["get-up-1", 9],
      ["get-up-2", 9],
      ["get-up-3", 7],
      ["get-up-4", 7],
      ["get-up-4", FrameDelay.TRANSITION],
    ],
    [FighterState.VICTORY]: [
      ["victory-1", 10],
      ["victory-2", 10],
      ...laugh,
      ...laugh,
      ...laugh,
      ...laugh,
      ...laugh,
      ...laugh,
      ["victory-2", 10],
      ["victory-1", FrameDelay.FREEZE],
    ],
    [FighterState.SPECIAL_1]: [
      ["tiger-shot-1", 4],
      ["tiger-shot-2", 7],
      ["tiger-shot-3", 2],
      ["tiger-shot-3", 38],
      ["tiger-shot-2", 6],
      ["tiger-shot-2", FrameDelay.TRANSITION],
    ],
    [FighterState.LOW_TIGER_SHOT]: [
      ["low-tiger-shot-1", 4],
      ["low-tiger-shot-2", 7],
      ["low-tiger-shot-3", 2],
      ["low-tiger-shot-3", 38],
      ["low-tiger-shot-2", 6],
      ["low-tiger-shot-2", FrameDelay.TRANSITION],
    ],
    [FighterState.TIGER_UPPERCUT]: [
      ["tiger-uppercut-1", 3],
      ["tiger-uppercut-2", 2],
      ["tiger-uppercut-3", 7],
      ["tiger-uppercut-4", 11],
      ["tiger-uppercut-5", 8],
      ["tiger-uppercut-6", FrameDelay.FREEZE],
    ],
    [FighterState.TIGER_KNEE]: [
      ["tiger-knee-1", 4],
      ["tiger-knee-2", 3],
      ["tiger-knee-3", 4],
      ["tiger-knee-4", 12],
      ["tiger-knee-5", FrameDelay.FREEZE],
    ],
    [FighterState.SPECIAL_LAND]: [
      ["crouch-1", 10],
      ["crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.THROW_FORWARD]: hurl,
    [FighterState.THROW_BACKWARD]: hurl,
    [FighterState.THROWN]: [
      ["hit-stomach-2", FrameDelay.FREEZE],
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
      [FighterState.WALK_FORWARDS]: 145,
      [FighterState.WALK_BACKWARDS]: -105,
      [FighterState.JUMP_FORWARDS]: 160,
      [FighterState.JUMP_BACKWARDS]: -215,
    },
    jump: -420,
  };

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    this.states[FighterState.SPECIAL_1] = {
      init: this.handleTigerShotInit.bind(this),
      update: this.handleFireballState.bind(this),
      shadow: [1.6, 1, 10, 0],
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.LOW_TIGER_SHOT] = {
      init: this.handleLowTigerShotInit.bind(this),
      update: this.handleFireballState.bind(this),
      shadow: [1.6, 1, 10, 0],
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.TIGER_UPPERCUT] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleTigerUppercutInit.bind(this),
      update: this.handleTigerUppercutState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.TIGER_KNEE] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleTigerKneeInit.bind(this),
      update: this.handleTigerKneeState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.VICTORY].init = () =>
      playSound(this.voiceLaugh, LOUD_VOICE_VOLUME);
  }

  // Goes over someone who is crouching
  handleTigerShotInit(time, button) {
    this.handleSpecialInit(time, button);
    this.fireballClass = TigerShot;
    playSound(this.voiceTiger, TIGER_VOICE_VOLUME);
  }

  handleLowTigerShotInit(time, button) {
    this.handleSpecialInit(time, button);
    this.fireballClass = LowTigerShot;
    playSound(this.voiceTiger, TIGER_VOICE_VOLUME);
  }

  handleTigerUppercutInit(time, button) {
    this.handleSpecialInit(time, button);
    playSound(this.voiceUppercut, TIGER_VOICE_VOLUME);
  }

  handleTigerUppercutState(time) {
    this.handleSpecialRise(
      time,
      TIGER_UPPERCUT_TAKE_OFF,
      TIGER_UPPERCUT_VELOCITY
    );
  }

  handleTigerKneeInit(time, button) {
    this.handleSpecialInit(time, button);
    playSound(this.voiceTiger, TIGER_VOICE_VOLUME);
  }

  // Leaps at the opponent with the knee first
  handleTigerKneeState(time) {
    this.handleSpecialRise(time, TIGER_KNEE_TAKE_OFF, TIGER_KNEE_VELOCITY);
  }
}
