import { Fighter } from "./Fighter.js";
import {
  CLOSE_ATTACK_DISTANCE,
  DIVE_MIN_HEIGHT,
  DRILL_KICK_VELOCITY,
  FIGHTER_DEFAULT_WIDTH,
  FIGHTER_HURT_DELAY,
  FighterAttackHeight,
  FighterAttackStrength,
  FighterAttackType,
  FighterDirection,
  FighterState,
  FLAME_BURNS,
  FrameDelay,
  LONG_ATTACK_DISTANCE,
  LOUD_VOICE_VOLUME,
  NOOGIE_THROW_VELOCITY,
  PushBox,
  SpecialMoveButton,
  SpecialMoveDirection,
  TELEPORT_DISTANCE,
  TELEPORT_ESCAPE_DISTANCE,
  YOGA_MUMMY_VELOCITY,
  YOGA_SLIDE_VELOCITY,
  jumpStates,
  specialMoveValidFrom,
} from "../../constants/fighter.js";
import { Control } from "../../constants/control.js";
import { FRAME_TIME } from "../../constants/game.js";
import {
  STAGE_FLOOR,
  STAGE_PADDING,
  STAGE_WIDTH,
} from "../../constants/stage.js";
import * as control from "../../engine/InputHandler.js";
import { playSound } from "../../engine/soundHandler.js";
import { YogaFire } from "./special/YogaFire.js";

// Frames of the animations
const YOGA_FLAME_BURN = { first: 9, last: 14 };
const YOGA_BLAST_BURN = { first: 7, last: 11 };
const TELEPORT_GONE = 6;
const NOOGIES = [3, 6, 9];
const SLIDE = 1;
const FLOAT = { first: 3, last: 6 };

const YOGA_VOICE_TIME = 430; // How long he takes to say "Yoga" (ms)

// Down and one of these in the air
const dives = {
  [Control.LIGHT_PUNCH]: FighterState.YOGA_MUMMY,
  [Control.MEDIUM_PUNCH]: FighterState.YOGA_MUMMY,
  [Control.HEAVY_PUNCH]: FighterState.YOGA_MUMMY,
  [Control.LIGHT_KICK]: FighterState.DRILL_KICK,
  [Control.MEDIUM_KICK]: FighterState.DRILL_KICK,
  [Control.HEAVY_KICK]: FighterState.DRILL_KICK,
};

// He stretches for someone far away. The arms and legs can be hit too
const longAttacks = {
  [FighterState.MEDIUM_PUNCH]: [
    ["medium-punch-1", 5],
    ["medium-punch-2", 4],
    ["medium-punch-3", 2],
    ["medium-punch-4", 6],
    ["medium-punch-5", 5],
    ["medium-punch-2", 7],
    ["medium-punch-1", 5],
    ["medium-punch-1", FrameDelay.TRANSITION],
  ],
  [FighterState.HEAVY_PUNCH]: [
    ["heavy-punch-1", 6],
    ["heavy-punch-2", 6],
    ["heavy-punch-3", 3],
    ["heavy-punch-4", 7],
    ["heavy-punch-5", 6],
    ["heavy-punch-2", 9],
    ["heavy-punch-1", 8],
    ["heavy-punch-1", FrameDelay.TRANSITION],
  ],
  [FighterState.LIGHT_KICK]: [
    ["light-kick-1", 5],
    ["light-kick-2", 3],
    ["light-kick-3", 4],
    ["light-kick-4", 5],
    ["light-kick-1", 7],
    ["light-kick-1", FrameDelay.TRANSITION],
  ],
  [FighterState.MEDIUM_KICK]: [
    ["medium-kick-1", 7],
    ["medium-kick-2", 3],
    ["medium-kick-3", 6],
    ["medium-kick-4", 5],
    ["medium-kick-1", 9],
    ["medium-kick-1", FrameDelay.TRANSITION],
  ],
  [FighterState.HEAVY_KICK]: [
    ["heavy-kick-1", 4],
    ["heavy-kick-2", 3],
    ["heavy-kick-3", 3],
    ["heavy-kick-4", 2],
    ["heavy-kick-5", 8],
    ["heavy-kick-6", 6],
    ["heavy-kick-3", 6],
    ["heavy-kick-1", 8],
    ["heavy-kick-1", FrameDelay.TRANSITION],
  ],
};

// The same buttons for someone right in front of him
const closeAttacks = {
  [FighterState.MEDIUM_PUNCH]: [
    ["close-punch-1", 3],
    ["close-punch-2", 3],
    ["close-punch-3", 6],
    ["close-punch-4", 5],
    ["close-punch-2", 5],
    ["close-punch-2", FrameDelay.TRANSITION],
  ],
  [FighterState.HEAVY_PUNCH]: [
    ["headbutt-1", 4],
    ["headbutt-2", 5],
    ["headbutt-3", 3],
    ["headbutt-4", 7],
    ["headbutt-2", 8],
    ["headbutt-1", 5],
    ["headbutt-1", FrameDelay.TRANSITION],
  ],
  [FighterState.LIGHT_KICK]: [
    ["light-kick-1", 3],
    ["close-light-kick", 5],
    ["light-kick-1", 6],
    ["light-kick-1", FrameDelay.TRANSITION],
  ],
  [FighterState.MEDIUM_KICK]: [
    ["medium-kick-1", 5],
    ["close-medium-kick", 7],
    ["medium-kick-1", 9],
    ["medium-kick-1", FrameDelay.TRANSITION],
  ],
  [FighterState.HEAVY_KICK]: [
    ["heavy-kick-1", 3],
    ["heavy-kick-2", 3],
    ["heavy-kick-3", 2],
    ["close-heavy-kick", 8],
    ["heavy-kick-3", 7],
    ["heavy-kick-1", 7],
    ["heavy-kick-1", FrameDelay.TRANSITION],
  ],
};

// The stronger the kick, the steeper he comes down
const drills = {
  [Control.LIGHT_KICK]: [
    ["light-drill-1", 3],
    ["light-drill-2", 3],
    ["light-drill-3", 3],
    ["light-drill-4", 3],
  ],
  [Control.MEDIUM_KICK]: [
    ["medium-drill-1", 3],
    ["medium-drill-2", 3],
    ["medium-drill-3", 3],
    ["medium-drill-4", 3],
  ],
  [Control.HEAVY_KICK]: [
    ["heavy-drill-1", 3],
    ["heavy-drill-2", 3],
    ["heavy-drill-3", 3],
    ["heavy-drill-4", 3],
  ],
};

const DhalsimHurtBox = {
  STAND: [
    [-2, -92, 24, 20],
    [-20, -74, 42, 40],
    [-30, -38, 56, 38],
  ],
  CROUCH: [
    [6, -62, 24, 18],
    [-22, -54, 48, 30],
    [-28, -26, 60, 26],
  ],
  JUMP: [
    [-6, -108, 24, 20],
    [-24, -90, 46, 40],
    [-18, -52, 40, 34],
  ],
  FLIP: [
    [-10, -102, 24, 20],
    [-26, -88, 52, 40],
    [-20, -50, 44, 24],
  ],
  LUNGE: [
    [8, -84, 24, 18],
    [-20, -76, 48, 38],
    [-40, -40, 80, 40],
  ],
  BEND: [
    [24, -76, 28, 20],
    [-10, -66, 48, 34],
    [-36, -38, 76, 38],
  ],
  KICK: [
    [-12, -106, 24, 20],
    [-28, -90, 50, 46],
    [-24, -46, 38, 46],
  ],
  AIR_PUNCH: [
    [14, -96, 26, 20],
    [-22, -92, 48, 42],
    [-34, -52, 64, 28],
  ],
  BREATH: [
    [30, -74, 28, 26],
    [-20, -88, 54, 46],
    [-34, -44, 66, 44],
  ],
  BLAST: [
    [14, -102, 24, 20],
    [-20, -86, 44, 42],
    [-30, -46, 64, 46],
  ],
  DRILL: [
    [-66, -84, 26, 22],
    [-50, -78, 54, 42],
    [-4, -52, 42, 34],
  ],
};

// The fire in front of his mouth, drawn on top of the frames with these names
// prettier-ignore
const flames = new Map([
  ["flame-1", [[30, 4554, 32, 17], [-56, 58]]],
  ["flame-2", [[93, 4553, 43, 20], [-56, 59]]],
  ["flame-3", [[170, 4549, 51, 27], [-56, 63]]],
  ["flame-4", [[253, 4545, 64, 30], [-56, 67]]],
  ["flame-5", [[346, 4537, 70, 35], [-56, 75]]],
  ["flame-6", [[442, 4528, 75, 45], [-56, 84]]],
  ["flame-7", [[548, 4525, 80, 51], [-56, 87]]],
  ["flame-8", [[31, 4594, 78, 52], [-56, 88]]],
  ["flame-9", [[128, 4590, 79, 56], [-56, 92]]],
  ["flame-10", [[233, 4595, 80, 51], [-56, 87]]],
  ["flame-11", [[336, 4596, 71, 50], [-56, 86]]],
  ["flame-12", [[442, 4598, 59, 44], [-68, 84]]],
  ["flame-13", [[531, 4609, 43, 30], [-80, 73]]],
  ["flame-14", [[609, 4613, 27, 24], [-92, 69]]],
  ["flame-15", [[664, 4621, 20, 14], [-97, 61]]],
  ["blast-1", [[42, 4866, 23, 25], [-26, 124]]],
  ["blast-2", [[75, 4859, 25, 32], [-31, 131]]],
  ["blast-3", [[108, 4841, 45, 50], [-25, 149]]],
  ["blast-4", [[163, 4833, 49, 58], [-25, 157]]],
  ["blast-5", [[222, 4827, 57, 64], [-24, 163]]],
  ["blast-6", [[289, 4822, 57, 69], [-24, 168]]],
  ["blast-7", [[355, 4827, 54, 64], [-27, 163]]],
  ["blast-8", [[421, 4831, 50, 60], [-26, 159]]],
  ["blast-9", [[482, 4842, 43, 49], [-24, 148]]],
  ["blast-10", [[538, 4865, 22, 26], [-32, 125]]],
  ["blast-11", [[572, 4870, 16, 21], [-36, 120]]],
]);

const isInsideStage = (x) =>
  x >= STAGE_PADDING + FIGHTER_DEFAULT_WIDTH &&
  x <= STAGE_PADDING + STAGE_WIDTH - FIGHTER_DEFAULT_WIDTH;

export class Dhalsim extends Fighter {
  image = document.querySelector('img[alt="dhalsim"]');

  // Violet with orange, from the Champion Edition
  secondCostume = [
    [0xf0d0b0, 0xb0b0d0],
    [0xe0b090, 0x9090b0],
    [0xc09070, 0x707090],
    [0xa07050, 0x505070],
    [0x805030, 0x404060],
    [0x603010, 0x303050],
    [0xf0f080, 0xf0a000],
    [0xf0d000, 0xe07000],
    [0xc0a000, 0xb04000],
    [0x906000, 0x703000],
    [0x603000, 0x400000],
    [0xf03000, 0xf060b0],
  ];

  voiceYoga = document.querySelector("audio#sound-dhalsim-voice-yoga");
  voiceFire = document.querySelector("audio#sound-dhalsim-voice-fire");
  voiceFlame = document.querySelector("audio#sound-dhalsim-voice-flame");
  voiceKo = document.querySelector("audio#sound-dhalsim-voice-ko");
  nextWord = undefined; // What he says after "Yoga"
  nextWordTime = 0;

  // Earlier moves win if an input matches more than one, see Shoto
  specialMoves = [
    {
      state: FighterState.YOGA_TELEPORT,
      sequence: [
        SpecialMoveDirection.FORWARD,
        SpecialMoveDirection.DOWN,
        SpecialMoveDirection.FORWARD_DOWN,
        SpecialMoveButton.ANY_PUNCH,
      ],
      cancelledBy: SpecialMoveDirection.FORWARD,
    },
    {
      state: FighterState.YOGA_TELEPORT,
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
      state: FighterState.YOGA_FLAME,
      sequence: [
        SpecialMoveDirection.DOWN,
        [SpecialMoveDirection.BACKWARD, SpecialMoveDirection.BACKWARD_DOWN],
        SpecialMoveButton.ANY_PUNCH,
      ],
    },
    {
      state: FighterState.YOGA_BLAST,
      sequence: [
        SpecialMoveDirection.DOWN,
        [SpecialMoveDirection.BACKWARD, SpecialMoveDirection.BACKWARD_DOWN],
        SpecialMoveButton.ANY_KICK,
      ],
    },
  ];

  gravity = 760; // He almost floats
  fireballClass = YogaFire;
  blockDistance = LONG_ATTACK_DISTANCE;
  isCloseAttack = false;
  teleportOffset = undefined; // From the opponent to where he appears again

  throwHits = { [FighterState.THROW_FORWARD]: NOOGIES };
  throwVelocity = NOOGIE_THROW_VELOCITY;

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1", [[[14, 380, 73, 100], [30, 97]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["idle-2", [[[114, 380, 68, 100], [30, 97]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["idle-3", [[[214, 384, 68, 96], [30, 93]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["idle-4", [[[314, 389, 73, 91], [31, 88]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["idle-5", [[[414, 390, 77, 90], [30, 87]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["idle-6", [[[514, 386, 75, 94], [30, 91]], PushBox.IDLE, DhalsimHurtBox.STAND]],

    // Move Forwards
    ["forwards-1", [[[9, 538, 79, 98], [38, 95]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-2", [[[124, 541, 87, 95], [45, 92]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-3", [[[253, 538, 79, 98], [38, 95]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-4", [[[385, 536, 73, 100], [29, 97]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-5", [[[514, 535, 69, 101], [22, 98]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-6", [[[632, 536, 66, 100], [26, 97]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-7", [[[19, 664, 69, 98], [30, 95]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-8", [[[132, 665, 76, 97], [36, 94]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-9", [[[263, 664, 69, 98], [30, 95]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-10", [[[389, 662, 66, 100], [27, 97]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-11", [[[515, 661, 69, 101], [25, 98]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["forwards-12", [[[630, 662, 73, 100], [30, 97]], PushBox.IDLE, DhalsimHurtBox.STAND]],

    // Move Backwards
    ["backwards-1", [[[24, 831, 72, 102], [39, 99]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-2", [[[135, 834, 87, 99], [49, 96]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-3", [[[262, 831, 72, 102], [39, 99]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-4", [[[383, 829, 65, 104], [31, 101]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-5", [[[496, 828, 69, 105], [31, 102]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-6", [[[631, 829, 66, 104], [28, 101]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-7", [[[19, 962, 74, 102], [33, 99]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-8", [[[134, 963, 84, 101], [36, 98]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-9", [[[258, 962, 74, 102], [33, 99]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-10", [[[374, 960, 66, 104], [30, 101]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-11", [[[494, 959, 69, 105], [28, 102]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["backwards-12", [[[634, 960, 65, 104], [28, 101]], PushBox.IDLE, DhalsimHurtBox.STAND]],

    // Jump
    ["jump-up-1", [[[545, 1122, 58, 123], [28, 112]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-up-2", [[[646, 1137, 58, 89], [28, 100]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-up-3", [[[739, 1125, 59, 70], [28, 90]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-side-1", [[[34, 1309, 57, 115], [28, 112]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-side-2", [[[119, 1322, 67, 90], [32, 104]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-side-3", [[[211, 1319, 60, 68], [30, 94]], PushBox.JUMP, DhalsimHurtBox.FLIP]],
    ["jump-side-4", [[[293, 1319, 95, 91], [50, 104]], PushBox.JUMP, DhalsimHurtBox.FLIP]],

    // Crouch
    ["crouch-1", [[[26, 1162, 64, 88], [30, 85]], PushBox.BEND, [[4, -86, 24, 20], [-22, -72, 46, 38], [-30, -36, 58, 36]]]],
    ["crouch-2", [[[114, 1174, 57, 76], [30, 73]], PushBox.BEND, [[6, -76, 24, 18], [-24, -64, 48, 34], [-28, -32, 56, 32]]]],
    ["crouch-3", [[[205, 1186, 60, 64], [27, 61]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1", [[[37, 1492, 62, 95], [30, 92]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["idle-turn-2", [[[131, 1490, 66, 95], [41, 94]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["idle-turn-3", [[[228, 1488, 73, 95], [45, 96]], PushBox.IDLE, DhalsimHurtBox.STAND]],

    // Crouch Turn
    ["crouch-turn-1", [[[344, 1512, 58, 71], [28, 72]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],
    ["crouch-turn-2", [[[436, 1510, 59, 71], [27, 74]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],
    ["crouch-turn-3", [[[526, 1512, 57, 67], [21, 72]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],

    // Light Punch
    ["light-punch-1", [[[147, 1680, 84, 84], [43, 81]], PushBox.IDLE, DhalsimHurtBox.LUNGE]],
    ["light-punch-2", [[[258, 1683, 136, 81], [40, 78]], PushBox.IDLE, DhalsimHurtBox.LUNGE, [36, -74, 60, 20]]],
    ["light-punch-3", [[[24, 1677, 91, 87], [45, 84]], PushBox.IDLE, DhalsimHurtBox.LUNGE]],

    // Medium Punch, long and close
    ["medium-punch-1", [[[20, 2162, 75, 100], [32, 97]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["medium-punch-2", [[[128, 2184, 87, 78], [38, 75]], PushBox.BEND, DhalsimHurtBox.BEND]],
    ["medium-punch-3", [[[247, 2215, 151, 47], [38, 44]], PushBox.BEND, [[48, -42, 50, 16], [-14, -48, 64, 30], [-38, -36, 80, 36]], [46, -44, 66, 20]]],
    ["medium-punch-4", [[[425, 2215, 215, 47], [38, 44]], PushBox.BEND, [[58, -42, 86, 16], [-14, -48, 74, 30], [-38, -36, 80, 36]], [104, -44, 74, 20]]],
    ["medium-punch-5", [[[247, 2215, 151, 47], [38, 44]], PushBox.BEND, [[48, -42, 50, 16], [-14, -48, 64, 30], [-38, -36, 80, 36]]]],
    ["close-punch-1", [[[449, 1652, 74, 111], [33, 109]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["close-punch-2", [[[542, 1652, 66, 111], [30, 109]], PushBox.IDLE, DhalsimHurtBox.LUNGE]],
    ["close-punch-3", [[[636, 1685, 107, 78], [28, 76]], PushBox.IDLE, [[12, -80, 28, 20], [-22, -78, 50, 40], [-28, -40, 56, 40]], [16, -78, 64, 46]]],
    ["close-punch-4", [[[636, 1685, 107, 78], [28, 76]], PushBox.IDLE, [[12, -80, 28, 20], [-22, -78, 50, 40], [-28, -40, 56, 40]]]],

    // Heavy Punch, long and close
    ["heavy-punch-1", [[[19, 2601, 75, 100], [32, 97]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["heavy-punch-2", [[[130, 2623, 87, 78], [38, 75]], PushBox.BEND, DhalsimHurtBox.BEND]],
    ["heavy-punch-3", [[[256, 2654, 150, 47], [38, 44]], PushBox.BEND, [[48, -46, 50, 34], [-14, -48, 64, 30], [-38, -36, 80, 36]], [46, -46, 66, 34]]],
    ["heavy-punch-4", [[[432, 2654, 248, 47], [38, 44]], PushBox.BEND, [[64, -46, 100, 34], [-14, -48, 80, 30], [-38, -36, 80, 36]], [136, -46, 74, 34]]],
    ["heavy-punch-5", [[[256, 2654, 150, 47], [38, 44]], PushBox.BEND, [[48, -46, 50, 34], [-14, -48, 64, 30], [-38, -36, 80, 36]]]],
    ["headbutt-1", [[[34, 2729, 73, 95], [31, 92]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["headbutt-2", [[[141, 2727, 54, 97], [30, 94]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["headbutt-3", [[[236, 2735, 81, 89], [33, 86]], PushBox.IDLE, [[20, -80, 30, 24], [-22, -82, 46, 42], [-26, -42, 52, 42]], [14, -82, 42, 38]]],
    ["headbutt-4", [[[344, 2731, 85, 93], [30, 90]], PushBox.IDLE, [[26, -66, 30, 24], [-22, -84, 52, 40], [-26, -44, 56, 44]], [18, -74, 44, 46]]],

    // Light Kick, long and close
    ["light-kick-1", [[[30, 3023, 59, 93], [34, 90]], PushBox.IDLE, [[2, -92, 24, 20], [-22, -88, 42, 42], [-20, -48, 36, 48]]]],
    ["light-kick-2", [[[115, 3006, 119, 110], [36, 107]], PushBox.IDLE, DhalsimHurtBox.KICK, [26, -90, 60, 32]]],
    ["light-kick-3", [[[258, 3006, 166, 110], [36, 107]], PushBox.IDLE, [[40, -92, 60, 20], [-28, -106, 50, 58], [-24, -50, 38, 50]], [62, -100, 70, 36]]],
    ["light-kick-4", [[[115, 3006, 119, 110], [36, 107]], PushBox.IDLE, DhalsimHurtBox.KICK]],
    ["close-light-kick", [[[614, 3022, 124, 94], [41, 91]], PushBox.IDLE, [[14, -86, 26, 20], [-26, -90, 50, 44], [-24, -48, 38, 48]], [20, -90, 64, 42]]],

    // Medium Kick, long and close
    ["medium-kick-1", [[[31, 3504, 59, 93], [34, 90]], PushBox.IDLE, [[2, -92, 24, 20], [-22, -88, 42, 42], [-20, -48, 36, 48]]]],
    ["medium-kick-2", [[[126, 3501, 116, 96], [26, 93]], PushBox.IDLE, DhalsimHurtBox.KICK, [34, -94, 58, 36]]],
    ["medium-kick-3", [[[284, 3481, 178, 116], [26, 113]], PushBox.IDLE, [[44, -96, 70, 22], [-28, -94, 50, 46], [-24, -50, 38, 50]], [82, -114, 72, 46]]],
    ["medium-kick-4", [[[126, 3501, 116, 96], [26, 93]], PushBox.IDLE, DhalsimHurtBox.KICK]],
    ["close-medium-kick", [[[597, 3494, 104, 103], [15, 100]], PushBox.IDLE, DhalsimHurtBox.KICK, [18, -92, 72, 44]]],

    // Heavy Kick, long and close
    ["heavy-kick-1", [[[20, 3883, 74, 97], [57, 94]], PushBox.IDLE, DhalsimHurtBox.KICK]],
    ["heavy-kick-2", [[[117, 3873, 55, 107], [28, 104]], PushBox.IDLE, DhalsimHurtBox.KICK]],
    ["heavy-kick-3", [[[199, 3875, 52, 105], [27, 102]], PushBox.IDLE, DhalsimHurtBox.KICK]],
    ["heavy-kick-4", [[[275, 3877, 104, 103], [30, 100]], PushBox.IDLE, DhalsimHurtBox.KICK, [24, -92, 52, 36]]],
    ["heavy-kick-5", [[[408, 3872, 185, 108], [30, 105]], PushBox.IDLE, [[40, -88, 72, 22], [-28, -102, 50, 54], [-24, -50, 38, 50]], [84, -106, 72, 46]]],
    ["heavy-kick-6", [[[275, 3877, 104, 103], [30, 100]], PushBox.IDLE, DhalsimHurtBox.KICK]],
    ["close-heavy-kick", [[[275, 3877, 104, 103], [30, 100]], PushBox.IDLE, DhalsimHurtBox.KICK, [14, -94, 62, 46]]],

    // Crouch Light Punch
    ["crouch-light-punch-1", [[[25, 1909, 67, 63], [33, 60]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],
    ["crouch-light-punch-2", [[[115, 1910, 120, 62], [36, 59]], PushBox.CROUCH, DhalsimHurtBox.CROUCH, [24, -60, 62, 18]]],

    // Crouch Medium Punch
    ["crouch-medium-punch-1", [[[23, 1786, 83, 75], [52, 72]], PushBox.CROUCH, [[-22, -74, 24, 20], [-34, -60, 54, 32], [-28, -30, 58, 30]]]],
    ["crouch-medium-punch-2", [[[137, 1808, 84, 53], [32, 50]], PushBox.CROUCH, [[26, -52, 26, 20], [-12, -42, 50, 24], [-30, -28, 62, 28]]]],
    ["crouch-medium-punch-3", [[[260, 1826, 135, 35], [32, 32]], PushBox.CROUCH, [[42, -28, 50, 16], [-22, -34, 66, 34]], [40, -30, 64, 22]]],
    ["crouch-medium-punch-4", [[[426, 1826, 199, 35], [32, 32]], PushBox.CROUCH, [[46, -28, 88, 16], [-22, -34, 72, 34]], [94, -30, 74, 22]]],
    ["crouch-medium-punch-5", [[[260, 1826, 135, 35], [32, 32]], PushBox.CROUCH, [[42, -28, 50, 16], [-22, -34, 66, 34]]]],

    // Crouch Heavy Punch
    ["crouch-heavy-punch-1", [[[29, 2330, 81, 85], [40, 82]], PushBox.CROUCH, [[-8, -82, 24, 20], [-28, -68, 54, 36], [-38, -34, 78, 34]]]],
    ["crouch-heavy-punch-2", [[[152, 2320, 81, 95], [40, 92]], PushBox.BEND, [[0, -92, 24, 20], [-28, -84, 56, 44], [-38, -42, 78, 42]]]],
    ["crouch-heavy-punch-3", [[[275, 2281, 81, 134], [40, 131]], PushBox.BEND, [[-14, -98, 24, 20], [-20, -84, 38, 40], [-38, -46, 78, 46]], [-30, -134, 74, 72]]],
    ["crouch-heavy-punch-4", [[[275, 2281, 81, 134], [40, 131]], PushBox.BEND, [[-14, -98, 24, 20], [-20, -84, 38, 40], [-38, -46, 78, 46]]]],

    // Crouch Light Kick
    ["crouch-light-kick-1", [[[27, 3255, 67, 61], [28, 58]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],
    ["crouch-light-kick-2", [[[117, 3256, 118, 60], [30, 57]], PushBox.CROUCH, DhalsimHurtBox.CROUCH, [18, -40, 70, 22]]],

    // Crouch Medium Kick (a slide)
    ["crouch-medium-kick-1", [[[29, 3159, 65, 63], [32, 63]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],
    ["crouch-medium-kick-2", [[[120, 3179, 150, 44], [45, 43]], PushBox.CROUCH, [[-42, -44, 24, 20], [-34, -34, 56, 34], [14, -24, 50, 24]], [14, -28, 92, 26]]],

    // Crouch Heavy Kick (a slide)
    ["crouch-heavy-kick-1", [[[26, 3633, 65, 63], [32, 60]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],
    ["crouch-heavy-kick-2", [[[131, 3633, 118, 63], [26, 60]], PushBox.CROUCH, DhalsimHurtBox.CROUCH, [14, -30, 80, 28]]],

    // Jump Light Punch
    ["jump-light-punch-1", [[[686, 1892, 59, 89], [28, 104]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-light-punch-2", [[[343, 1883, 112, 77], [45, 98]], PushBox.JUMP, DhalsimHurtBox.AIR_PUNCH, [20, -70, 50, 32]]],
    ["jump-light-punch-3", [[[485, 1890, 174, 86], [45, 98]], PushBox.JUMP, DhalsimHurtBox.AIR_PUNCH, [64, -52, 66, 44]]],

    // Jump Medium Punch
    ["jump-medium-punch-1", [[[132, 2443, 74, 94], [34, 104]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-medium-punch-2", [[[218, 2443, 72, 82], [32, 104]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-medium-punch-3", [[[706, 2442, 114, 70], [32, 96]], PushBox.JUMP, DhalsimHurtBox.AIR_PUNCH, [28, -86, 54, 20]]],
    ["jump-medium-punch-4", [[[303, 2443, 190, 69], [32, 96]], PushBox.JUMP, DhalsimHurtBox.AIR_PUNCH, [84, -88, 74, 24]]],
    ["jump-medium-punch-5", [[[511, 2443, 182, 69], [32, 96]], PushBox.JUMP, DhalsimHurtBox.AIR_PUNCH, [80, -86, 70, 22]]],
    ["jump-medium-punch-6", [[[706, 2442, 114, 70], [32, 96]], PushBox.JUMP, DhalsimHurtBox.AIR_PUNCH]],

    // Jump Heavy Punch
    ["jump-heavy-punch-1", [[[142, 2003, 70, 94], [34, 104]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-heavy-punch-2", [[[227, 2003, 61, 82], [28, 104]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-heavy-punch-3", [[[303, 2003, 117, 91], [32, 92]], PushBox.JUMP, DhalsimHurtBox.AIR_PUNCH, [32, -58, 54, 58]]],
    ["jump-heavy-punch-4", [[[432, 2004, 110, 84], [30, 92]], PushBox.JUMP, DhalsimHurtBox.AIR_PUNCH, [32, -58, 50, 54]]],

    // Jump Light and Medium Kick
    ["jump-kick-1", [[[323, 3127, 77, 91], [32, 104]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-kick-2", [[[433, 3131, 134, 72], [40, 96]], PushBox.JUMP, DhalsimHurtBox.JUMP, [14, -58, 80, 30]]],
    ["jump-kick-3", [[[586, 3142, 203, 83], [40, 96]], PushBox.JUMP, DhalsimHurtBox.JUMP, [74, -46, 90, 36]]],
    ["jump-kick-4", [[[433, 3131, 134, 72], [40, 96]], PushBox.JUMP, DhalsimHurtBox.JUMP]],

    // Jump Heavy Kick
    ["jump-heavy-kick-1", [[[291, 4010, 56, 95], [27, 98]], PushBox.JUMP, DhalsimHurtBox.JUMP]],
    ["jump-heavy-kick-2", [[[403, 3999, 77, 107], [39, 109]], PushBox.JUMP, DhalsimHurtBox.JUMP, [-4, -94, 48, 62]]],

    // Hit Face
    ["hit-face-1", [[[23, 5543, 73, 95], [30, 92]], PushBox.IDLE, [[-6, -94, 24, 20], [-28, -78, 46, 40], [-28, -40, 56, 40]]]],
    ["hit-face-2", [[[121, 5544, 70, 94], [29, 91]], PushBox.IDLE, [[-20, -94, 24, 20], [-30, -78, 46, 40], [-28, -40, 56, 40]]]],
    ["hit-face-3", [[[320, 5930, 85, 101], [40, 98]], PushBox.IDLE, [[-38, -86, 26, 20], [-32, -74, 56, 42], [-34, -36, 72, 36]]]],

    // Hit Stomach
    ["hit-stomach-1", [[[293, 5546, 68, 92], [30, 89]], PushBox.IDLE, [[0, -90, 24, 20], [-28, -82, 50, 42], [-28, -42, 54, 42]]]],
    ["hit-stomach-2", [[[387, 5546, 81, 89], [41, 89]], PushBox.IDLE, [[6, -82, 24, 20], [-36, -90, 58, 46], [-26, -46, 58, 46]]]],
    ["hit-stomach-3", [[[581, 5540, 77, 80], [40, 95]], PushBox.IDLE, [[-4, -82, 28, 24], [-38, -94, 58, 42], [-16, -56, 44, 46]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[29, 5700, 59, 72], [30, 69]], PushBox.CROUCH, [[-6, -70, 24, 20], [-28, -58, 48, 32], [-28, -28, 58, 28]]]],
    ["hit-crouch-2", [[[111, 5702, 62, 70], [34, 67]], PushBox.CROUCH, [[-24, -68, 24, 20], [-32, -58, 48, 32], [-28, -28, 58, 28]]]],

    // Block
    ["block-stand", [[[40, 6247, 56, 99], [30, 96]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["block-crouch", [[[245, 6279, 64, 67], [28, 64]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],

    // Shocked (no hurtboxes, he falls down right after it)
    ["shocked", [[[508, 5921, 105, 110], [50, 107]], PushBox.IDLE]],

    // Knockdown
    ["knockdown-1", [[[350, 5688, 97, 43], [50, 70]], PushBox.CROUCH]],
    ["knockdown-2", [[[368, 5824, 126, 53], [63, 60]], PushBox.CROUCH]],
    ["upside-down", [[[274, 5791, 68, 92], [35, 90]], PushBox.LYING]],
    ["lying-1", [[[518, 5837, 124, 61], [63, 58]], PushBox.LYING]],
    ["lying-2", [[[667, 5866, 132, 32], [66, 29]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[40, 5984, 123, 47], [62, 44]], PushBox.LYING]],
    ["get-up-2", [[[179, 5960, 117, 71], [62, 68]], PushBox.LYING]],
    ["get-up-3", [[[320, 5930, 85, 101], [40, 98]], PushBox.LYING]],

    // Victory
    ["victory-1", [[[41, 6396, 58, 123], [30, 120]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["victory-2", [[[165, 6409, 58, 89], [34, 107]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["victory-3", [[[281, 6409, 59, 70], [32, 103]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["victory-4", [[[399, 6407, 74, 75], [38, 101]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["victory-5", [[[399, 6407, 74, 75], [38, 103]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["victory-6", [[[399, 6407, 74, 75], [38, 104]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["victory-7", [[[399, 6407, 74, 75], [38, 103]], PushBox.IDLE, DhalsimHurtBox.STAND]],

    // Yoga Fire and Yoga Flame
    ["breath-1", [[[124, 4330, 73, 95], [34, 92]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["breath-2", [[[223, 4328, 73, 97], [42, 94]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["breath-3", [[[315, 4328, 87, 97], [53, 94]], PushBox.IDLE, [[-30, -94, 28, 20], [-38, -84, 60, 44], [-24, -42, 54, 42]]]],
    ["breath-4", [[[422, 4330, 59, 95], [25, 92]], PushBox.IDLE, DhalsimHurtBox.STAND]],
    ["breath-5", [[[503, 4336, 82, 89], [36, 86]], PushBox.IDLE, DhalsimHurtBox.LUNGE]],
    ["breath-6", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH]],
    ["flame-1", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -62, 26, 20]]],
    ["flame-2", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -64, 38, 24]]],
    ["flame-3", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -68, 46, 30]]],
    ["flame-4", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -72, 56, 36]]],
    ["flame-5", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -80, 62, 42]]],
    ["flame-6", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -90, 68, 54]]],
    ["flame-7", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -90, 74, 56]]],
    ["flame-8", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -90, 74, 56]]],
    ["flame-9", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -94, 74, 60]]],
    ["flame-10", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -90, 74, 56]]],
    ["flame-11", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [56, -88, 64, 52]]],
    ["flame-12", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH, [62, -86, 52, 46]]],
    ["flame-13", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH]],
    ["flame-14", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH]],
    ["flame-15", [[[602, 4332, 95, 93], [39, 90]], PushBox.IDLE, DhalsimHurtBox.BREATH]],

    // Yoga Blast
    ["blast-start-1", [[[27, 4718, 91, 68], [47, 65]], PushBox.IDLE, [[-52, -46, 26, 22], [-34, -56, 50, 34], [-24, -38, 66, 38]]]],
    ["blast-start-2", [[[132, 4717, 92, 69], [51, 66]], PushBox.IDLE, [[-54, -52, 26, 22], [-34, -60, 50, 34], [-24, -38, 66, 38]]]],
    ["blast-start-3", [[[242, 4712, 81, 74], [40, 71]], PushBox.IDLE, [[-42, -74, 26, 22], [-34, -66, 50, 34], [-24, -38, 66, 38]]]],
    ["blast-start-4", [[[340, 4679, 77, 107], [34, 104]], PushBox.IDLE, DhalsimHurtBox.BLAST]],
    ["blast-1", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [28, -122, 24, 26]]],
    ["blast-2", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [30, -130, 28, 34]]],
    ["blast-3", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [24, -150, 44, 54]]],
    ["blast-4", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [24, -158, 50, 62]]],
    ["blast-5", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [22, -164, 58, 70]]],
    ["blast-6", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [22, -168, 58, 74]]],
    ["blast-7", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [22, -164, 56, 70]]],
    ["blast-8", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [22, -160, 52, 66]]],
    ["blast-9", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST, [26, -152, 42, 54]]],
    ["blast-10", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST]],
    ["blast-11", [[[436, 4682, 83, 104], [43, 101]], PushBox.IDLE, DhalsimHurtBox.BLAST]],

    // Teleport (no hurtboxes until he is back)
    ["teleport-1", [[[41, 5103, 40, 61], [17, 58]], PushBox.IDLE]],
    ["teleport-2", [[[114, 5097, 57, 67], [25, 64]], PushBox.IDLE]],
    ["teleport-3", [[[184, 5097, 99, 67], [49, 64]], PushBox.IDLE]],
    ["teleport-4", [[[295, 5097, 99, 67], [49, 64]], PushBox.IDLE]],
    ["teleport-5", [[[404, 5097, 99, 67], [49, 64]], PushBox.IDLE]],
    ["teleport-6", [[[515, 5097, 99, 67], [49, 64]], PushBox.IDLE]],
    ["teleport-7", [[[0, 0, 0, 0], [0, 0]], PushBox.IDLE]],
    ["teleport-8", [[[184, 5097, 99, 67], [49, 64]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],
    ["teleport-9", [[[114, 5097, 57, 67], [25, 64]], PushBox.CROUCH, DhalsimHurtBox.CROUCH]],

    // Drill Kick, light
    ["light-drill-1", [[[305, 3352, 145, 44], [75, 60]], PushBox.CROUCH, DhalsimHurtBox.DRILL, [2, -46, 68, 40]]],
    ["light-drill-2", [[[464, 3337, 140, 59], [78, 75]], PushBox.CROUCH, DhalsimHurtBox.DRILL, [2, -46, 68, 40]]],
    ["light-drill-3", [[[625, 3354, 144, 42], [72, 60]], PushBox.CROUCH, DhalsimHurtBox.DRILL, [2, -46, 68, 40]]],
    ["light-drill-4", [[[144, 3337, 144, 59], [80, 75]], PushBox.CROUCH, DhalsimHurtBox.DRILL, [2, -46, 68, 40]]],

    // Drill Kick, medium
    ["medium-drill-1", [[[26, 3731, 126, 68], [65, 84]], PushBox.CROUCH, DhalsimHurtBox.DRILL, [2, -46, 62, 48]]],
    ["medium-drill-2", [[[172, 3731, 121, 82], [62, 84]], PushBox.CROUCH, DhalsimHurtBox.DRILL, [2, -46, 62, 48]]],
    ["medium-drill-3", [[[306, 3731, 121, 76], [62, 84]], PushBox.CROUCH, DhalsimHurtBox.DRILL, [2, -46, 62, 48]]],
    ["medium-drill-4", [[[458, 3731, 123, 82], [62, 84]], PushBox.CROUCH, DhalsimHurtBox.DRILL, [2, -46, 62, 48]]],

    // Drill Kick, heavy
    ["heavy-drill-1", [[[151, 4137, 78, 113], [40, 107]], PushBox.CROUCH, [[-22, -106, 28, 22], [-30, -92, 54, 42], [-14, -54, 38, 30]], [-6, -50, 48, 56]]],
    ["heavy-drill-2", [[[246, 4137, 65, 115], [34, 107]], PushBox.CROUCH, [[-22, -106, 28, 22], [-30, -92, 54, 42], [-14, -54, 38, 30]], [-6, -50, 48, 56]]],
    ["heavy-drill-3", [[[321, 4137, 79, 114], [40, 107]], PushBox.CROUCH, [[-22, -106, 28, 22], [-30, -92, 54, 42], [-14, -54, 38, 30]], [-6, -50, 48, 56]]],
    ["heavy-drill-4", [[[408, 4137, 69, 111], [36, 107]], PushBox.CROUCH, [[-22, -106, 28, 22], [-30, -92, 54, 42], [-14, -54, 38, 30]], [-6, -50, 48, 56]]],

    // Yoga Mummy
    ["mummy-1", [[[27, 2851, 149, 42], [100, 64]], PushBox.CROUCH, [[18, -56, 30, 26], [-40, -62, 60, 38], [-96, -54, 60, 24]], [-6, -66, 60, 46]]],
    ["mummy-2", [[[216, 2861, 150, 28], [100, 56]], PushBox.CROUCH, [[18, -56, 30, 26], [-40, -62, 60, 38], [-96, -54, 60, 24]], [-6, -66, 60, 46]]],
    ["mummy-3", [[[403, 2858, 149, 42], [100, 64]], PushBox.CROUCH, [[18, -56, 30, 26], [-40, -62, 60, 38], [-96, -54, 60, 24]], [-6, -66, 60, 46]]],
    ["mummy-4", [[[581, 2869, 150, 28], [100, 56]], PushBox.CROUCH, [[18, -56, 30, 26], [-40, -62, 60, 38], [-96, -54, 60, 24]], [-6, -66, 60, 46]]],

    // Throws (no hurtboxes, a throw can't be interrupted)
    ["throw-1", [[[21, 5258, 117, 89], [45, 86]], PushBox.IDLE]],
    ["throw-2", [[[171, 5230, 78, 117], [33, 114]], PushBox.IDLE]],
    ["throw-3", [[[282, 5232, 72, 115], [30, 112]], PushBox.IDLE]],
    ["throw-4", [[[376, 5232, 71, 115], [29, 112]], PushBox.IDLE]],
    ["throw-5", [[[17, 5371, 117, 89], [72, 86], true], PushBox.IDLE]],
    ["throw-6", [[[167, 5372, 82, 88], [48, 85], true], PushBox.IDLE]],
    ["throw-7", [[[277, 5365, 73, 94], [39, 92], true], PushBox.IDLE]],
    ["throw-8", [[[377, 5394, 135, 65], [72, 63], true], PushBox.IDLE]],
  ]);

  animations = {
    [FighterState.IDLE]: [
      ["idle-1", 6],
      ["idle-2", 6],
      ["idle-3", 6],
      ["idle-4", 6],
      ["idle-5", 6],
      ["idle-6", 6],
    ],
    [FighterState.WALK_FORWARDS]: [
      ["forwards-1", 4],
      ["forwards-2", 4],
      ["forwards-3", 4],
      ["forwards-4", 4],
      ["forwards-5", 4],
      ["forwards-6", 4],
      ["forwards-7", 4],
      ["forwards-8", 4],
      ["forwards-9", 4],
      ["forwards-10", 4],
      ["forwards-11", 4],
      ["forwards-12", 4],
    ],
    [FighterState.WALK_BACKWARDS]: [
      ["backwards-1", 4],
      ["backwards-2", 4],
      ["backwards-3", 4],
      ["backwards-4", 4],
      ["backwards-5", 4],
      ["backwards-6", 4],
      ["backwards-7", 4],
      ["backwards-8", 4],
      ["backwards-9", 4],
      ["backwards-10", 4],
      ["backwards-11", 4],
      ["backwards-12", 4],
    ],
    [FighterState.JUMP_START]: [
      ["crouch-2", 3],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_UP]: [
      ["jump-up-1", 9],
      ["jump-up-2", 8],
      ["jump-up-3", 24],
      ["jump-up-2", 8],
      ["jump-up-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_FORWARDS]: [
      ["jump-side-1", 14],
      ["jump-side-2", 9],
      ["jump-side-3", 9],
      ["jump-side-4", 11],
      ["jump-up-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_BACKWARDS]: [
      ["jump-side-1", 10],
      ["jump-side-4", 10],
      ["jump-side-3", 9],
      ["jump-side-2", 10],
      ["jump-side-1", FrameDelay.FREEZE],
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
    [FighterState.LIGHT_PUNCH]: [
      ["light-punch-1", 3],
      ["light-punch-2", 5],
      ["light-punch-3", 5],
      ["light-punch-3", FrameDelay.TRANSITION],
    ],
    ...longAttacks,
    [FighterState.CROUCH_LIGHT_PUNCH]: [
      ["crouch-light-punch-1", 3],
      ["crouch-light-punch-2", 5],
      ["crouch-light-punch-1", 5],
      ["crouch-light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_PUNCH]: [
      ["crouch-medium-punch-1", 4],
      ["crouch-medium-punch-2", 4],
      ["crouch-medium-punch-3", 2],
      ["crouch-medium-punch-4", 6],
      ["crouch-medium-punch-5", 4],
      ["crouch-medium-punch-2", 8],
      ["crouch-medium-punch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_PUNCH]: [
      ["crouch-heavy-punch-1", 3],
      ["crouch-heavy-punch-2", 3],
      ["crouch-heavy-punch-3", 9],
      ["crouch-heavy-punch-4", 5],
      ["crouch-heavy-punch-2", 7],
      ["crouch-heavy-punch-1", 6],
      ["crouch-heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_KICK]: [
      ["crouch-light-kick-1", 3],
      ["crouch-light-kick-2", 5],
      ["crouch-light-kick-1", 6],
      ["crouch-light-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_KICK]: [
      ["crouch-medium-kick-1", 5],
      ["crouch-medium-kick-2", 12],
      ["crouch-medium-kick-1", 21],
      ["crouch-medium-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_KICK]: [
      ["crouch-heavy-kick-1", 8],
      ["crouch-heavy-kick-2", 15],
      ["crouch-heavy-kick-1", 29],
      ["crouch-heavy-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_LIGHT_PUNCH]: [
      ["jump-light-punch-1", 3],
      ["jump-light-punch-2", 2],
      ["jump-light-punch-3", 16],
      ["jump-light-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_PUNCH]: [
      ["jump-medium-punch-1", 2],
      ["jump-medium-punch-2", 3],
      ["jump-medium-punch-3", 2],
      ["jump-medium-punch-4", 4],
      ["jump-medium-punch-5", 9],
      ["jump-medium-punch-6", 4],
      ["jump-medium-punch-2", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_PUNCH]: [
      ["jump-heavy-punch-1", 3],
      ["jump-heavy-punch-2", 4],
      ["jump-heavy-punch-3", 4],
      ["jump-heavy-punch-4", 10],
      ["jump-heavy-punch-2", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_KICK]: [
      ["jump-kick-1", 3],
      ["jump-kick-2", 24],
      ["jump-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_KICK]: [
      ["jump-kick-1", 4],
      ["jump-kick-2", 3],
      ["jump-kick-3", 13],
      ["jump-kick-4", 4],
      ["jump-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_KICK]: [
      ["jump-heavy-kick-1", 5],
      ["jump-heavy-kick-2", 14],
      ["jump-heavy-kick-1", FrameDelay.FREEZE],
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
      ["crouch-1", 8],
      ["crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.VICTORY]: [
      ["victory-1", 9],
      ["victory-2", 7],
      ["victory-3", 8],
      ["victory-4", 14],
      ["victory-5", 10],
      ["victory-6", 14],
      ["victory-7", 10],
      ["victory-4", FrameDelay.FREEZE],
    ],
    [FighterState.SPECIAL_1]: [
      ["breath-2", 4],
      ["breath-3", 6],
      ["breath-4", 2],
      ["breath-6", 28],
      ["breath-5", 7],
      ["breath-1", 5],
      ["breath-1", FrameDelay.TRANSITION],
    ],
    [FighterState.YOGA_FLAME]: [
      ["breath-2", 4],
      ["breath-3", 6],
      ["breath-4", 2],
      ["flame-1", 2],
      ["flame-2", 2],
      ["flame-3", 2],
      ["flame-4", 2],
      ["flame-5", 2],
      ["flame-6", 2],
      ["flame-7", 3],
      ["flame-8", 3],
      ["flame-9", 3],
      ["flame-10", 3],
      ["flame-11", 3],
      ["flame-9", 3],
      ["flame-12", 3],
      ["flame-13", 3],
      ["flame-14", 3],
      ["flame-15", 3],
      ["breath-5", 7],
      ["breath-1", 6],
      ["breath-1", FrameDelay.TRANSITION],
    ],
    [FighterState.YOGA_BLAST]: [
      ["blast-start-1", 4],
      ["blast-start-2", 3],
      ["blast-start-3", 3],
      ["blast-start-4", 2],
      ["blast-1", 2],
      ["blast-2", 2],
      ["blast-3", 2],
      ["blast-4", 3],
      ["blast-5", 3],
      ["blast-6", 3],
      ["blast-7", 3],
      ["blast-8", 3],
      ["blast-9", 3],
      ["blast-10", 3],
      ["blast-11", 3],
      ["blast-start-4", 10],
      ["breath-1", 5],
      ["breath-1", FrameDelay.TRANSITION],
    ],
    [FighterState.YOGA_TELEPORT]: [
      ["teleport-1", 3],
      ["teleport-2", 3],
      ["teleport-3", 3],
      ["teleport-4", 3],
      ["teleport-5", 3],
      ["teleport-6", 3],
      ["teleport-7", 12],
      ["teleport-6", 3],
      ["teleport-5", 3],
      ["teleport-4", 3],
      ["teleport-8", 5],
      ["teleport-9", 5],
      ["crouch-2", 5],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.DRILL_KICK]: drills[Control.LIGHT_KICK],
    [FighterState.YOGA_MUMMY]: [
      ["mummy-1", 3],
      ["mummy-2", 3],
      ["mummy-3", 3],
      ["mummy-4", 3],
    ],
    [FighterState.SPECIAL_LAND]: [
      ["crouch-2", 9],
      ["crouch-2", FrameDelay.TRANSITION],
    ],

    // Holds on to their head and knocks on it three times
    [FighterState.THROW_FORWARD]: [
      ["throw-1", 8],
      ["throw-2", 7],
      ["throw-3", 3],
      ["throw-4", 6],
      ["throw-2", 7],
      ["throw-3", 3],
      ["throw-4", 6],
      ["throw-2", 7],
      ["throw-3", 3],
      ["throw-4", 8],
      ["throw-1", 14],
      ["throw-1", FrameDelay.TRANSITION],
    ],

    // Over his shoulder
    [FighterState.THROW_BACKWARD]: [
      ["throw-5", 8],
      ["throw-6", 7],
      ["throw-7", 6],
      ["throw-8", 4],
      ["throw-8", 14],
      ["throw-7", 6],
      ["throw-7", FrameDelay.TRANSITION],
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
      { frame: 0, x: 54, y: 0, facing: -1 },
      ...NOOGIES.flatMap(() => [
        { frame: 1, x: 40, y: 0, facing: -1 },
        { frame: 1, x: 40, y: 0, facing: -1 },
        { frame: 1, x: 40, y: 3, facing: -1 },
      ]),
    ],
    [FighterState.THROW_BACKWARD]: [
      { frame: 0, x: 54, y: 0, facing: -1 },
      { frame: 1, x: 30, y: -34, facing: -1 },
      { frame: 2, x: -14, y: -66, facing: 1 },
      { frame: 3, x: -64, y: -34, facing: 1 },
    ],
  };

  initialVelocity = {
    x: {
      [FighterState.WALK_FORWARDS]: 120,
      [FighterState.WALK_BACKWARDS]: -100,
      [FighterState.JUMP_FORWARDS]: 150,
      [FighterState.JUMP_BACKWARDS]: -170,
    },
    jump: -370,
  };

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    this.states[FighterState.SPECIAL_1] = {
      init: this.handleYogaFireInit.bind(this),
      update: this.handleYogaFireState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.YOGA_FLAME] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleFlameInit.bind(this),
      update: (time) => this.handleFlameState(time, YOGA_FLAME_BURN),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.YOGA_BLAST] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleFlameInit.bind(this),
      update: (time) => this.handleFlameState(time, YOGA_BLAST_BURN),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.YOGA_TELEPORT] = {
      init: this.handleTeleportInit.bind(this),
      update: this.handleTeleportState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.DRILL_KICK] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.MEDIUM,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleDrillKickInit.bind(this),
      update: this.handleDiveState.bind(this),
      validFrom: jumpStates,
    };
    this.states[FighterState.YOGA_MUMMY] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleYogaMummyInit.bind(this),
      update: this.handleDiveState.bind(this),
      validFrom: jumpStates,
    };

    // His long kick is too slow to do it over and over again
    Object.assign(this.states[FighterState.LIGHT_KICK], {
      update: this.handleMediumKickState.bind(this),
    });
    for (const state of Object.keys(YOGA_SLIDE_VELOCITY)) {
      Object.assign(this.states[state], {
        update: this.handleSlideState.bind(this),
      });
    }
    Object.assign(this.states[FighterState.VICTORY], {
      init: this.handleVictoryInit.bind(this),
      update: (time) => this.repeatSpin(FLOAT, time),
    });
  }

  // Some states look different every time, so pick the animation first
  changeState(newState, time, args) {
    if (closeAttacks[newState]) {
      this.isCloseAttack = this.isOpponentClose();
      this.animations[newState] = this.isCloseAttack
        ? closeAttacks[newState]
        : longAttacks[newState];
    } else if (newState === FighterState.DRILL_KICK) {
      this.animations[newState] = drills[args];
    }

    super.changeState(newState, time, args);
  }

  isOpponentClose = () =>
    Math.abs(this.opponent.position.x - this.position.x) <
    CLOSE_ATTACK_DISTANCE;

  isLongAttack = () =>
    this.currentState === FighterState.CROUCH_MEDIUM_PUNCH ||
    (this.currentState in longAttacks && !this.isCloseAttack);

  // His arms and legs have to come back before he can do anything else
  getEarliestSpecialPress(time) {
    if (this.isLongAttack() && !this.isAttackStartup()) {
      return undefined;
    }
    return super.getEarliestSpecialPress(time);
  }

  handleSlideState(time) {
    this.velocity.x =
      this.animationFrame === SLIDE
        ? YOGA_SLIDE_VELOCITY[this.currentState]
        : 0;
    this.handleMediumKickState(time);
  }

  handleVictoryInit() {
    this.spinsLeft = Infinity;
    playSound(this.voiceYoga, LOUD_VOICE_VOLUME);
  }

  // The words are in different files
  sayYoga(time, nextWord) {
    playSound(this.voiceYoga, LOUD_VOICE_VOLUME);
    this.nextWord = nextWord;
    this.nextWordTime = time.previous + YOGA_VOICE_TIME;
  }

  updateVoice(time) {
    if (this.nextWord && time.previous >= this.nextWordTime) {
      playSound(this.nextWord, LOUD_VOICE_VOLUME);
      this.nextWord = undefined;
    }
  }

  handleYogaFireInit(time, button) {
    this.handleSpecialInit(time, button);
    this.sayYoga(time, this.voiceFire);
  }

  handleYogaFireState(time) {
    this.updateVoice(time);
    this.handleFireballState(time);
  }

  handleFlameInit(time, button) {
    this.handleSpecialInit(time, button);
    this.spinsLeft = FLAME_BURNS[button];
    this.sayYoga(time, this.voiceFlame);
  }

  // Burns longer with a stronger button, but only until it hits
  handleFlameState(time, burn) {
    this.updateVoice(time);
    if (this.attackStruck) {
      this.spinsLeft = 1;
    }
    this.repeatSpin(burn, time);

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  handleTeleportInit(time, button) {
    this.handleSpecialInit(time, button);
    this.teleportOffset = undefined;
    playSound(this.voiceYoga, LOUD_VOICE_VOLUME);
  }

  handleTeleportState(time) {
    const isGone = this.animationFrame === TELEPORT_GONE;

    this.states[FighterState.YOGA_TELEPORT].shadow = isGone
      ? [0, 0, 0, 0]
      : undefined;

    if (isGone) {
      this.teleportOffset ??= this.getTeleportOffset();
      this.travelUnseen(time);
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  // Moves there step by step, so the camera can follow
  travelUnseen(time) {
    const target = this.opponent.position.x + this.teleportOffset;
    const framesLeft = (this.animationTimer - time.previous) / FRAME_TIME;

    this.position.x += (target - this.position.x) / Math.max(framesLeft, 1);
    this.direction =
      this.teleportOffset < 0 ? FighterDirection.RIGHT : FighterDirection.LEFT;
  }

  // A punch takes him behind the opponent, a kick far away from them.
  // To the other side if there is no room
  getTeleportOffset() {
    const { x } = this.opponent.position;
    const side = this.position.x < x ? -1 : 1;
    const offset =
      dives[this.specialButton] === FighterState.DRILL_KICK
        ? side * TELEPORT_ESCAPE_DISTANCE
        : -side * TELEPORT_DISTANCE;

    return isInsideStage(x + offset) ? offset : -offset;
  }

  isPassingThrough() {
    return this.currentState === FighterState.YOGA_TELEPORT;
  }

  handleJumpState(time) {
    const button = this.getDiveButton();

    if (button) {
      this.changeState(dives[button], time, button);
      return;
    }
    super.handleJumpState(time);
  }

  getDiveButton() {
    if (
      !jumpStates.includes(this.currentState) ||
      !control.isDown(this.playerId) ||
      STAGE_FLOOR - this.position.y < DIVE_MIN_HEIGHT
    ) {
      return undefined;
    }

    return Object.keys(dives).find((button) =>
      control.isControlPressed(this.playerId, button)
    );
  }

  handleDrillKickInit(time, button) {
    this.handleSpecialInit(time, button);
    this.velocity = { ...DRILL_KICK_VELOCITY[button] };
    playSound(this.soundAttacks[FighterAttackStrength.HEAVY]);
  }

  handleYogaMummyInit(time, button) {
    this.handleSpecialInit(time, button);
    this.velocity = { ...YOGA_MUMMY_VELOCITY };
    playSound(this.soundAttacks[FighterAttackStrength.HEAVY]);
  }

  // Down to the floor, right in front of them if it hits
  handleDiveState(time) {
    if (this.attackStruck) {
      this.velocity.x = 0;
    }
    if (this.position.y < STAGE_FLOOR) {
      return;
    }
    this.position.y = STAGE_FLOOR;
    this.changeState(FighterState.SPECIAL_LAND, time);
  }

  handleThrowInit(time, camera) {
    this.throwsBehind = this.currentState === FighterState.THROW_BACKWARD;
    super.handleThrowInit(time, camera);
  }

  draw(ctx, camera) {
    super.draw(ctx, camera);

    const [frameKey] = this.animations[this.currentState][this.animationFrame];
    if (flames.has(frameKey)) {
      this.drawSprite(ctx, camera, flames.get(frameKey));
    }
  }
}
