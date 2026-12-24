import { Fighter } from "./Fighter.js";
import {
  CANNON_SPIKE_VELOCITY,
  FIGHTER_HURT_DELAY,
  FighterAttackHeight,
  FighterAttackStrength,
  FighterAttackType,
  FighterState,
  FrameDelay,
  HurtBox,
  LOUD_VOICE_VOLUME,
  PushBox,
  SPIN_KNUCKLE_SPINS,
  SPIN_KNUCKLE_VELOCITY,
  SPIRAL_ARROW_SPINS,
  SPIRAL_ARROW_VELOCITY,
  SpecialMoveButton,
  SpecialMoveDirection,
  specialMoveValidFrom,
} from "../../constants/fighter.js";
import { Control } from "../../constants/control.js";
import { playSound } from "../../engine/soundHandler.js";

// Frames of the animations
const SPIRAL_ARROW_SPIN = { first: 2, last: 4 };
const SPIRAL_ARROW_STOP = 8;
const CANNON_SPIKE_TAKE_OFF = 2;
const SPIN_KNUCKLE_SPIN = { first: 1, last: 3 };

export class Cammy extends Fighter {
  image = document.querySelector('img[alt="cammy"]');
  facesLeft = true;

  // Blue instead of green, with another skin tone
  secondCostume = [
    [0xa0c080, 0x70c0e0],
    [0x80a060, 0x40a0d0],
    [0x608040, 0x3080b0],
    [0x406020, 0x106090],
    [0x404000, 0x005080],
    [0xf0e0c0, 0xf0f0c0],
    [0xe0b070, 0xf0b060],
    [0xd09060, 0xe09030],
    [0xb06030, 0xc07020],
    [0x804000, 0xa04010],
  ];

  voiceLight = document.querySelector("audio#sound-cammy-voice-light");
  voiceHeavy = document.querySelector("audio#sound-cammy-voice-heavy");
  voiceKo = document.querySelector("audio#sound-cammy-voice-ko");

  // Earlier moves win if an input matches more than one, see Shoto
  specialMoves = [
    {
      state: FighterState.CANNON_SPIKE,
      sequence: [
        SpecialMoveDirection.FORWARD,
        SpecialMoveDirection.DOWN,
        SpecialMoveDirection.FORWARD_DOWN,
        SpecialMoveButton.ANY_KICK,
      ],
      cancelledBy: SpecialMoveDirection.FORWARD,
    },
    {
      state: FighterState.SPIRAL_ARROW,
      sequence: [
        SpecialMoveDirection.DOWN,
        [SpecialMoveDirection.FORWARD, SpecialMoveDirection.FORWARD_DOWN],
        SpecialMoveButton.ANY_KICK,
      ],
    },
    {
      state: FighterState.SPIN_KNUCKLE,
      sequence: [
        SpecialMoveDirection.BACKWARD,
        [SpecialMoveDirection.DOWN, SpecialMoveDirection.FORWARD_DOWN],
        [SpecialMoveDirection.FORWARD, SpecialMoveDirection.FORWARD_DOWN],
        SpecialMoveButton.ANY_PUNCH,
      ],
    },
  ];

  gravity = 1000;

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1", [[[2, 118, 72, 92], [32, 89]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-2", [[[83, 117, 72, 93], [32, 90]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-3", [[[165, 116, 71, 94], [33, 91]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-4", [[[245, 117, 72, 93], [33, 90]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-5", [[[326, 118, 70, 92], [30, 89]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-6", [[[407, 117, 72, 93], [33, 90]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-7", [[[489, 116, 71, 94], [33, 91]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-8", [[[569, 117, 72, 93], [33, 90]], PushBox.IDLE, HurtBox.IDLE]],

    // Move Forwards
    ["forwards-1", [[[3, 1009, 72, 97], [45, 94]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-2", [[[84, 1009, 72, 94], [45, 91]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-3", [[[165, 1009, 72, 99], [46, 96]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-4", [[[255, 1012, 64, 96], [45, 93]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-5", [[[325, 1013, 46, 94], [32, 91]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-6", [[[385, 1012, 64, 98], [45, 95]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-7", [[[457, 1009, 72, 96], [44, 93]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-8", [[[538, 1009, 72, 97], [44, 94]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-9", [[[619, 1009, 73, 99], [44, 96]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-10", [[[709, 1012, 64, 96], [44, 93]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-11", [[[779, 1013, 51, 92], [36, 89]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-12", [[[855, 1012, 64, 93], [44, 90]], PushBox.IDLE, HurtBox.FORWARDS]],

    // Move Backwards
    ["backwards-1", [[[935, 1007, 68, 99], [43, 96]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-2", [[[1016, 1007, 68, 96], [44, 93]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-3", [[[1097, 1007, 68, 101], [46, 98]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-4", [[[1169, 1010, 49, 98], [35, 95]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-5", [[[1234, 1010, 42, 97], [27, 94]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-6", [[[1283, 1010, 49, 100], [33, 97]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-7", [[[1357, 1007, 68, 98], [43, 95]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-8", [[[1438, 1007, 68, 99], [43, 96]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-9", [[[1514, 1007, 73, 101], [44, 98]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-10", [[[1601, 1010, 55, 98], [32, 95]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-11", [[[1684, 1010, 46, 95], [25, 92]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-12", [[[1737, 1010, 49, 95], [32, 92]], PushBox.IDLE, HurtBox.BACKWARDS]],

    // Jump Up
    ["jump-up-1", [[[680, 496, 57, 117], [24, 114]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-2", [[[755, 508, 45, 82], [26, 104]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-3", [[[820, 502, 49, 66], [30, 100]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-4", [[[883, 506, 58, 55], [35, 94]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-5", [[[964, 502, 54, 66], [33, 100]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-6", [[[1031, 496, 53, 94], [34, 120]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-7", [[[1086, 492, 57, 121], [27, 118]], PushBox.JUMP, HurtBox.JUMP]],

    // Jump Forwards
    ["jump-forwards-1", [[[5, 494, 100, 99], [50, 104]], PushBox.JUMP, [[4, -76, 24, 20], [-30, -78, 46, 30], [-36, -50, 30, 40]]]],
    ["jump-forwards-2", [[[119, 490, 118, 64], [64, 90]], PushBox.JUMP, [[-10, -60, 26, 20], [-20, -88, 44, 34], [-58, -80, 42, 28]]]],
    ["jump-forwards-3", [[[258, 462, 100, 93], [50, 108]], PushBox.JUMP, [[-30, -50, 26, 20], [-16, -80, 40, 40], [-46, -108, 44, 34]]]],
    ["jump-forwards-4", [[[376, 485, 82, 64], [37, 94]], PushBox.JUMP, [[-42, -60, 24, 22], [-24, -78, 44, 40], [10, -98, 34, 30]]]],
    ["jump-forwards-5", [[[469, 510, 104, 55], [46, 88]], PushBox.JUMP, [[-42, -84, 24, 20], [-32, -72, 46, 30], [14, -76, 40, 34]]]],
    ["jump-forwards-6", [[[595, 499, 78, 103], [36, 108]], PushBox.JUMP, [[-12, -100, 26, 20], [-20, -82, 40, 38], [6, -60, 40, 40]]]],

    // Jump Backwards
    ["jump-backwards-1", [[[1163, 504, 66, 98], [31, 104]], PushBox.JUMP, [[-12, -98, 26, 20], [-20, -80, 40, 38], [4, -58, 40, 40]]]],
    ["jump-backwards-2", [[[1231, 510, 94, 55], [46, 88]], PushBox.JUMP, [[-42, -84, 24, 20], [-32, -72, 46, 30], [14, -76, 40, 34]]]],
    ["jump-backwards-3", [[[1332, 501, 82, 64], [37, 94]], PushBox.JUMP, [[-42, -60, 24, 22], [-24, -78, 44, 40], [10, -98, 34, 30]]]],
    ["jump-backwards-4", [[[1440, 494, 100, 93], [50, 108]], PushBox.JUMP, [[-30, -50, 26, 20], [-16, -80, 40, 40], [-46, -108, 44, 34]]]],
    ["jump-backwards-5", [[[1559, 522, 118, 64], [64, 90]], PushBox.JUMP, [[-10, -60, 26, 20], [-20, -88, 44, 34], [-58, -80, 42, 28]]]],
    ["jump-backwards-6", [[[1687, 526, 100, 99], [50, 104]], PushBox.JUMP, [[4, -76, 24, 20], [-30, -78, 46, 30], [-36, -50, 30, 40]]]],

    // Crouch
    ["crouch-1", [[[3, 224, 66, 83], [25, 80]], PushBox.IDLE, [[0, -81, 24, 16], [-20, -66, 42, 34], [-26, -32, 56, 32]]]],
    ["crouch-2", [[[88, 240, 61, 67], [22, 64]], PushBox.BEND, HurtBox.BEND]],
    ["crouch-3", [[[167, 252, 64, 57], [30, 54]], PushBox.CROUCH, HurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1", [[[650, 117, 69, 93], [29, 90]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-turn-2", [[[733, 115, 68, 95], [28, 92]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-turn-3", [[[821, 117, 69, 93], [30, 90]], PushBox.IDLE, HurtBox.BACKWARDS]],

    // Crouch Turn
    ["crouch-turn-1", [[[250, 247, 60, 60], [29, 57]], PushBox.CROUCH, [[-2, -61, 24, 18], [-20, -46, 44, 24], [-20, -24, 44, 24]]]],
    ["crouch-turn-2", [[[334, 247, 58, 60], [26, 57]], PushBox.CROUCH, [[-10, -61, 24, 18], [-22, -46, 44, 24], [-22, -24, 44, 24]]]],
    ["crouch-turn-3", [[[420, 248, 60, 59], [25, 56]], PushBox.CROUCH, [[-18, -61, 24, 18], [-22, -46, 44, 24], [-22, -24, 44, 24]]]],

    // Light Punch
    ["light-punch-1", [[[1, 1246, 69, 94], [28, 91]], PushBox.IDLE, [[0, -90, 24, 16], [-14, -74, 40, 42], [-26, -33, 62, 33]]]],
    ["light-punch-2", [[[86, 1246, 80, 94], [27, 91]], PushBox.IDLE, [[12, -90, 24, 16], [-6, -74, 40, 42], [-22, -33, 62, 33]]]],
    ["light-punch-3", [[[172, 1246, 107, 94], [26, 91]], PushBox.IDLE, [[12, -90, 24, 16], [-6, -74, 40, 42], [-22, -33, 62, 33]], [16, -82, 56, 18]]],

    // Medium Punch
    ["medium-punch-1", [[[293, 1246, 67, 94], [34, 91]], PushBox.IDLE, HurtBox.IDLE]],
    ["medium-punch-2", [[[388, 1247, 68, 93], [46, 90]], PushBox.IDLE, HurtBox.IDLE]],
    ["medium-punch-3", [[[485, 1250, 115, 90], [48, 87]], PushBox.IDLE, [[6, -86, 24, 18], [-8, -72, 40, 42], [-32, -33, 60, 33]], [14, -80, 54, 20]]],

    // Heavy Punch
    ["heavy-punch-1", [[[619, 1247, 65, 93], [29, 90]], PushBox.IDLE, [[0, -90, 24, 16], [-12, -74, 40, 42], [-26, -33, 56, 33]]]],
    ["heavy-punch-2", [[[702, 1255, 95, 85], [29, 82]], PushBox.IDLE, [[2, -82, 24, 18], [-14, -66, 42, 38], [-26, -30, 60, 30]]]],
    ["heavy-punch-3", [[[813, 1261, 97, 79], [29, 76]], PushBox.IDLE, [[16, -78, 24, 18], [2, -62, 44, 34], [-26, -30, 76, 30]]]],
    ["heavy-punch-4", [[[929, 1263, 123, 77], [27, 74]], PushBox.IDLE, [[22, -76, 24, 18], [10, -60, 42, 32], [-26, -30, 82, 30]], [26, -70, 70, 18]]],

    // Light Kick
    ["light-kick-1", [[[12, 1376, 57, 93], [38, 90]], PushBox.IDLE, [[-16, -90, 24, 16], [-28, -74, 42, 42], [-30, -33, 44, 33]]]],
    ["light-kick-2", [[[2, 1491, 87, 91], [38, 88]], PushBox.IDLE, [[-24, -88, 24, 16], [-28, -72, 40, 40], [-26, -33, 34, 33]], [4, -44, 44, 42]]],

    // Medium Kick
    ["medium-kick-1", [[[167, 1378, 52, 91], [46, 88]], PushBox.IDLE, [[-32, -88, 24, 16], [-36, -72, 40, 40], [-32, -33, 34, 33]]]],
    ["medium-kick-2", [[[239, 1379, 55, 90], [41, 87]], PushBox.IDLE, [[-30, -88, 24, 16], [-34, -72, 40, 40], [-32, -33, 34, 33]]]],
    ["medium-kick-3", [[[323, 1378, 102, 91], [43, 88]], PushBox.IDLE, [[-34, -88, 24, 16], [-36, -72, 40, 40], [-30, -33, 34, 33]], [4, -84, 56, 32]]],

    // Heavy Kick
    ["heavy-kick-1", [[[313, 1492, 77, 90], [75, 87]], PushBox.IDLE, [[-42, -88, 24, 18], [-38, -72, 42, 40], [-34, -33, 40, 33]]]],
    ["heavy-kick-2", [[[407, 1484, 118, 98], [85, 95]], PushBox.IDLE, [[-54, -86, 24, 18], [-44, -72, 42, 40], [-34, -33, 36, 33]], [-8, -58, 44, 52]]],
    ["heavy-kick-3", [[[543, 1471, 120, 111], [63, 108]], PushBox.IDLE, [[-66, -78, 24, 18], [-46, -68, 44, 30], [-28, -38, 34, 38]], [4, -84, 56, 34]]],

    // Crouch Light Punch
    ["crouch-light-punch-1", [[[7, 1852, 62, 56], [30, 53]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-light-punch-2", [[[97, 1851, 101, 57], [31, 54]], PushBox.CROUCH, HurtBox.CROUCH, [14, -46, 56, 16]]],

    // Crouch Medium Punch
    ["crouch-medium-punch-1", [[[222, 1851, 73, 57], [29, 54]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-medium-punch-2", [[[408, 1851, 65, 57], [29, 54]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-medium-punch-3", [[[497, 1855, 105, 53], [29, 50]], PushBox.CROUCH, [[10, -58, 24, 18], [-16, -46, 46, 24], [-20, -24, 52, 24]], [16, -46, 60, 18]]],

    // Crouch Heavy Punch
    ["crouch-heavy-punch-1", [[[621, 1851, 94, 58], [31, 55]], PushBox.CROUCH, [[6, -60, 24, 18], [-16, -46, 44, 24], [-26, -24, 66, 24]]]],
    ["crouch-heavy-punch-2", [[[734, 1847, 94, 61], [33, 58]], PushBox.CROUCH, [[8, -62, 24, 18], [-14, -48, 44, 26], [-26, -24, 66, 24]]]],
    ["crouch-heavy-punch-3", [[[856, 1839, 100, 66], [37, 63]], PushBox.CROUCH, [[10, -66, 24, 18], [-12, -50, 44, 28], [-30, -24, 72, 24]], [16, -60, 34, 34]]],
    ["crouch-heavy-punch-4", [[[985, 1821, 115, 84], [36, 81]], PushBox.BEND, [[14, -72, 24, 18], [-2, -56, 42, 34], [-28, -28, 74, 28]], [14, -88, 64, 46]]],
    ["crouch-heavy-punch-5", [[[1121, 1847, 94, 58], [30, 55]], PushBox.CROUCH, [[10, -60, 24, 18], [-12, -46, 44, 24], [-26, -24, 66, 24]]]],

    // Crouch Light Kick
    ["crouch-light-kick-1", [[[3, 1936, 67, 51], [25, 48]], PushBox.CROUCH, [[2, -52, 24, 18], [-16, -38, 42, 20], [-20, -20, 52, 20]]]],
    ["crouch-light-kick-2", [[[85, 1936, 97, 51], [23, 48]], PushBox.CROUCH, [[4, -52, 24, 18], [-16, -38, 42, 20], [-20, -20, 62, 20]], [22, -22, 52, 20]]],

    // Crouch Medium Kick
    ["crouch-medium-kick-1", [[[210, 1933, 68, 55], [32, 52]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-medium-kick-2", [[[294, 1936, 78, 59], [40, 56]], PushBox.CROUCH, [[-12, -60, 24, 18], [-18, -46, 44, 24], [-20, -24, 54, 24]]]],
    ["crouch-medium-kick-3", [[[386, 1939, 110, 47], [22, 44]], PushBox.CROUCH, [[-2, -48, 24, 18], [-16, -36, 44, 20], [-14, -20, 60, 20]], [22, -24, 66, 22]]],

    // Crouch Heavy Kick
    ["crouch-heavy-kick-1", [[[513, 1935, 39, 65], [18, 62]], PushBox.CROUCH, [[-4, -63, 24, 18], [-18, -46, 44, 24], [-16, -24, 36, 24]]]],
    ["crouch-heavy-kick-2", [[[575, 1922, 80, 65], [36, 62]], PushBox.CROUCH, [[10, -50, 26, 20], [-18, -42, 46, 22], [-26, -24, 52, 24]]]],
    ["crouch-heavy-kick-3", [[[670, 1935, 72, 65], [40, 62]], PushBox.CROUCH, [[2, -64, 26, 20], [-18, -48, 44, 28], [-10, -24, 30, 24]]]],
    ["crouch-heavy-kick-4", [[[757, 1933, 109, 53], [24, 50]], PushBox.CROUCH, [[-16, -52, 24, 18], [-16, -40, 42, 24], [-14, -26, 66, 24]], [20, -32, 66, 28]]],
    ["crouch-heavy-kick-5", [[[875, 1932, 82, 54], [22, 51]], PushBox.CROUCH, [[-6, -54, 26, 18], [-18, -42, 44, 24], [-18, -24, 60, 24]]]],
    ["crouch-heavy-kick-6", [[[973, 1933, 61, 53], [24, 50]], PushBox.CROUCH, [[0, -54, 26, 18], [-18, -42, 44, 24], [-20, -22, 54, 22]]]],

    // Jump Light Punch
    ["jump-light-punch-1", [[[6, 2226, 67, 92], [36, 121]], PushBox.JUMP, [[-4, -104, 24, 18], [-10, -88, 34, 40], [-34, -54, 50, 30]]]],
    ["jump-light-punch-2", [[[95, 2220, 92, 97], [37, 126]], PushBox.JUMP, [[-4, -104, 24, 18], [-10, -88, 34, 40], [-34, -54, 50, 30]], [2, -80, 42, 42]]],

    // Jump Medium Punch
    ["jump-medium-punch-1", [[[202, 2218, 66, 100], [38, 129]], PushBox.JUMP, [[-4, -104, 24, 18], [-10, -88, 34, 40], [-34, -54, 50, 30]]]],
    ["jump-medium-punch-2", [[[280, 2222, 84, 96], [36, 125]], PushBox.JUMP, [[-4, -104, 24, 18], [-10, -88, 34, 40], [-34, -54, 50, 30]], [2, -112, 46, 48]]],
    ["jump-medium-punch-3", [[[386, 2220, 92, 97], [37, 126]], PushBox.JUMP, [[-4, -104, 24, 18], [-10, -88, 34, 40], [-34, -54, 50, 30]], [2, -80, 42, 42]]],

    // Jump Heavy Punch
    ["jump-heavy-punch-1", [[[500, 2218, 59, 100], [37, 129]], PushBox.JUMP, [[-4, -104, 24, 18], [-10, -88, 34, 40], [-34, -54, 50, 30]]]],
    ["jump-heavy-punch-2", [[[570, 2223, 70, 94], [39, 123]], PushBox.JUMP, [[-4, -104, 24, 18], [-10, -88, 34, 40], [-34, -54, 50, 30]]]],
    ["jump-heavy-punch-3", [[[658, 2220, 116, 79], [49, 108]], PushBox.JUMP, [[14, -92, 26, 20], [-10, -80, 44, 34], [-42, -54, 40, 30]], [8, -80, 58, 42]]],

    // Jump Light Kick
    ["jump-light-kick-1", [[[513, 2127, 94, 75], [55, 112]], PushBox.JUMP, [[-32, -100, 24, 20], [-22, -84, 46, 40], [-14, -52, 42, 22]], [2, -84, 38, 46]]],

    // Jump Medium Kick
    ["jump-medium-kick-1", [[[628, 2133, 78, 67], [44, 104]], PushBox.JUMP, [[-32, -100, 24, 20], [-22, -84, 46, 40], [-14, -52, 42, 22]]]],
    ["jump-medium-kick-2", [[[713, 2132, 133, 65], [56, 102]], PushBox.JUMP, [[-34, -96, 24, 20], [-26, -82, 44, 38], [-52, -48, 40, 30]], [8, -76, 66, 38]]],

    // Jump Heavy Kick
    ["jump-heavy-kick-1", [[[211, 2107, 60, 86], [28, 119]], PushBox.JUMP, [[-26, -98, 26, 20], [-18, -82, 44, 40], [-6, -52, 30, 30]]]],
    ["jump-heavy-kick-2", [[[280, 2107, 75, 97], [42, 130]], PushBox.JUMP, [[-22, -104, 26, 20], [-18, -88, 44, 40], [-16, -52, 30, 34]]]],
    ["jump-heavy-kick-3", [[[362, 2114, 132, 81], [60, 114]], PushBox.JUMP, [[-32, -92, 26, 20], [-22, -80, 46, 36], [-46, -54, 44, 24]], [4, -96, 68, 60]]],

    // Hit Face
    ["hit-face-1", [[[362, 345, 72, 91], [40, 88]], PushBox.IDLE, [[-42, -88, 24, 18], [-30, -72, 40, 42], [-30, -36, 50, 36]]]],
    ["hit-face-2", [[[443, 347, 82, 89], [50, 86]], PushBox.IDLE, [[-54, -86, 26, 18], [-40, -76, 44, 42], [-30, -36, 50, 36]]]],
    ["hit-face-3", [[[545, 350, 96, 86], [64, 83]], PushBox.IDLE, [[-62, -84, 26, 20], [-46, -78, 46, 42], [-28, -38, 48, 38]]]],
    ["hit-face-4", [[[655, 352, 56, 84], [36, 81]], PushBox.IDLE, [[-28, -82, 26, 18], [-34, -68, 42, 38], [-20, -34, 44, 34]]]],

    // Hit Stomach
    ["hit-stomach-1", [[[5, 348, 72, 88], [56, 85]], PushBox.IDLE, [[-26, -86, 26, 20], [-14, -74, 36, 42], [-30, -36, 50, 36]]]],
    ["hit-stomach-2", [[[86, 353, 88, 83], [57, 80]], PushBox.IDLE, [[-24, -82, 26, 20], [-12, -76, 38, 42], [-24, -38, 44, 38]]]],
    ["hit-stomach-3", [[[194, 336, 81, 100], [45, 97]], PushBox.IDLE, [[-20, -84, 28, 20], [-8, -78, 40, 42], [-20, -40, 40, 40]]]],
    ["hit-stomach-4", [[[282, 356, 71, 79], [35, 76]], PushBox.IDLE, [[-6, -76, 28, 20], [-24, -64, 44, 36], [-34, -32, 70, 32]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[718, 374, 66, 65], [32, 62]], PushBox.CROUCH, [[-8, -62, 26, 20], [-20, -46, 44, 24], [-28, -24, 50, 24]]]],
    ["hit-crouch-2", [[[799, 379, 83, 60], [49, 57]], PushBox.CROUCH, [[-46, -58, 26, 20], [-36, -46, 44, 26], [-28, -24, 52, 24]]]],
    ["hit-crouch-3", [[[896, 379, 95, 60], [61, 57]], PushBox.CROUCH, [[-56, -52, 28, 20], [-46, -42, 50, 24], [-28, -24, 52, 24]]]],

    // Block
    ["block-stand", [[[8, 602, 63, 92], [28, 89]], PushBox.IDLE, HurtBox.IDLE]],
    ["block-stand-hit", [[[93, 603, 63, 91], [29, 88]], PushBox.IDLE, HurtBox.IDLE]],
    ["block-crouch", [[[169, 640, 62, 57], [25, 54]], PushBox.CROUCH, HurtBox.BLOCK_CROUCH]],
    ["block-crouch-hit", [[[250, 639, 63, 59], [21, 56]], PushBox.CROUCH, HurtBox.BLOCK_CROUCH]],

    // Shocked, by Blanka's Electric Thunder
    ["shocked", [[[11, 2688, 111, 119], [54, 107]], PushBox.IDLE]],

    // Knockdown (no hurtboxes, a fighter who is down can't be hit)
    ["knockdown-1", [[[6, 828, 113, 74], [57, 82]], PushBox.CROUCH]],
    ["knockdown-2", [[[140, 822, 130, 50], [62, 58]], PushBox.CROUCH]],
    ["upside-down", [[[242, 924, 111, 60], [60, 57]], PushBox.LYING]],
    ["lying", [[[275, 844, 125, 25], [56, 22]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[3, 1762, 123, 30], [60, 27]], PushBox.LYING]],
    ["get-up-2", [[[136, 1756, 136, 34], [62, 31]], PushBox.LYING]],
    ["get-up-3", [[[280, 1739, 95, 59], [62, 56]], PushBox.LYING]],
    ["get-up-4", [[[393, 1732, 122, 72], [71, 69]], PushBox.LYING]],
    ["get-up-5", [[[519, 1718, 74, 82], [35, 79]], PushBox.LYING]],
    ["get-up-6", [[[604, 1685, 31, 114], [14, 111]], PushBox.LYING]],
    ["get-up-7", [[[656, 1735, 28, 72], [11, 69]], PushBox.LYING]],
    ["get-up-8", [[[696, 1728, 44, 34], [21, 31]], PushBox.LYING]],

    // Victory
    ["victory-1", [[[7, 2829, 73, 93], [40, 90]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-2", [[[88, 2816, 64, 106], [32, 103]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-3", [[[166, 2830, 68, 92], [33, 89]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-4", [[[249, 2827, 67, 95], [34, 92]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-5", [[[330, 2827, 67, 95], [34, 92]], PushBox.IDLE, HurtBox.IDLE]],

    // Spiral Arrow
    ["spiral-arrow-1", [[[15, 2329, 71, 82], [40, 79]], PushBox.BEND, [[-14, -54, 24, 20], [-26, -70, 44, 40], [-14, -34, 44, 30]]]],
    ["spiral-arrow-2", [[[110, 2337, 91, 57], [75, 54]], PushBox.CROUCH, [[-58, -42, 26, 20], [-46, -44, 50, 30], [-20, -54, 40, 48]]]],
    ["spiral-arrow-3", [[[221, 2354, 170, 33], [94, 30]], PushBox.CROUCH, [[-54, -34, 28, 28], [-32, -50, 60, 46], [28, -30, 30, 24]], [10, -34, 66, 30]]],
    ["spiral-arrow-4", [[[417, 2358, 166, 30], [93, 27]], PushBox.CROUCH, [[-54, -34, 28, 28], [-32, -50, 60, 46], [28, -30, 30, 24]], [10, -34, 66, 30]]],
    ["spiral-arrow-5", [[[608, 2360, 167, 33], [95, 30]], PushBox.CROUCH, [[-54, -34, 28, 28], [-32, -50, 60, 46], [28, -30, 30, 24]], [10, -34, 66, 30]]],
    ["spiral-arrow-6", [[[800, 2354, 170, 29], [94, 26]], PushBox.CROUCH, [[-54, -34, 28, 28], [-32, -50, 60, 46], [28, -30, 30, 24]]]],
    ["spiral-arrow-7", [[[996, 2359, 166, 28], [93, 25]], PushBox.CROUCH, [[-54, -34, 28, 28], [-32, -50, 60, 46], [28, -30, 30, 24]]]],
    ["spiral-arrow-8", [[[1187, 2364, 167, 29], [95, 26]], PushBox.CROUCH, [[-54, -34, 28, 28], [-32, -50, 60, 46], [28, -30, 30, 24]]]],
    ["spiral-arrow-9", [[[1370, 2359, 153, 36], [83, 33]], PushBox.CROUCH, [[-50, -42, 28, 22], [-34, -50, 52, 46], [10, -26, 40, 22]]]],

    // Cannon Spike (no hurtboxes until she comes down)
    ["cannon-spike-1", [[[5, 2497, 66, 86], [30, 83]], PushBox.IDLE, []]],
    ["cannon-spike-2", [[[256, 2480, 74, 103], [36, 100]], PushBox.IDLE, []]],
    ["cannon-spike-3", [[[343, 2489, 110, 92], [58, 89]], PushBox.JUMP, [], [0, -84, 46, 56]]],
    ["cannon-spike-4", [[[467, 2438, 116, 112], [54, 109]], PushBox.JUMP, [], [2, -112, 60, 76]]],
    ["cannon-spike-5", [[[612, 2438, 82, 113], [20, 110]], PushBox.JUMP, [[-22, -48, 26, 22], [-6, -64, 44, 40], [14, -32, 26, 32]]]],
    ["cannon-spike-6", [[[709, 2438, 82, 113], [20, 110]], PushBox.JUMP, [[-22, -48, 26, 22], [-6, -64, 44, 40], [14, -32, 26, 32]]]],

    // Spin Knuckle
    ["spin-knuckle-1", [[[10, 2934, 65, 90], [40, 87]], PushBox.IDLE, [[-2, -80, 24, 18], [-22, -66, 42, 38], [-38, -40, 36, 40]]]],
    ["spin-knuckle-2", [[[95, 2939, 66, 92], [47, 89]], PushBox.IDLE, [[-16, -82, 24, 18], [-24, -68, 40, 38], [-44, -34, 40, 34]]]],
    ["spin-knuckle-3", [[[171, 2930, 101, 99], [50, 96]], PushBox.IDLE, [[-14, -72, 24, 18], [-22, -58, 40, 34], [-46, -32, 46, 32]]]],
    ["spin-knuckle-4", [[[602, 1156, 83, 87], [23, 84]], PushBox.IDLE, [[10, -86, 24, 18], [-8, -70, 42, 40], [-20, -32, 64, 32]]]],
    ["spin-knuckle-5", [[[706, 1157, 92, 86], [30, 83]], PushBox.IDLE, [[8, -84, 24, 18], [-10, -68, 42, 40], [-26, -32, 68, 32]]]],
    ["spin-knuckle-6", [[[818, 1157, 110, 86], [31, 83]], PushBox.IDLE, [[10, -84, 24, 18], [-8, -68, 42, 40], [-28, -32, 68, 32]], [14, -76, 66, 24]]],

    // Throws (no hurtboxes, a throw can't be interrupted. The suplex is drawn facing the other way)
    ["throw-1", [[[2, 2584, 119, 47], [50, 44]], PushBox.IDLE]],
    ["throw-2", [[[131, 2609, 123, 62], [41, 59]], PushBox.IDLE]],
    ["throw-3", [[[268, 2588, 75, 84], [18, 81]], PushBox.IDLE]],
    ["throw-4", [[[365, 2617, 114, 43], [83, 40]], PushBox.IDLE]],
    ["suplex-1", [[[499, 2589, 68, 91], [38, 88], false], PushBox.IDLE]],
    ["suplex-2", [[[588, 2599, 68, 81], [10, 78], false], PushBox.IDLE]],
    ["suplex-3", [[[677, 2594, 77, 86], [32, 83], false], PushBox.IDLE]],
    ["suplex-4", [[[762, 2614, 90, 66], [59, 63], false], PushBox.IDLE]],
    ["suplex-5", [[[870, 2641, 109, 39], [75, 36], false], PushBox.IDLE]],
    ["suplex-6", [[[986, 2624, 118, 56], [88, 53], false], PushBox.IDLE]],
  ]);

  animations = {
    [FighterState.IDLE]: [
      ["idle-1", 5],
      ["idle-2", 5],
      ["idle-3", 5],
      ["idle-4", 5],
      ["idle-5", 5],
      ["idle-6", 5],
      ["idle-7", 5],
      ["idle-8", 5],
    ],
    [FighterState.WALK_FORWARDS]: [
      ["forwards-1", 3],
      ["forwards-2", 3],
      ["forwards-3", 3],
      ["forwards-4", 3],
      ["forwards-5", 3],
      ["forwards-6", 3],
      ["forwards-7", 3],
      ["forwards-8", 3],
      ["forwards-9", 3],
      ["forwards-10", 3],
      ["forwards-11", 3],
      ["forwards-12", 3],
    ],
    [FighterState.WALK_BACKWARDS]: [
      ["backwards-1", 3],
      ["backwards-2", 3],
      ["backwards-3", 3],
      ["backwards-4", 3],
      ["backwards-5", 3],
      ["backwards-6", 3],
      ["backwards-7", 3],
      ["backwards-8", 3],
      ["backwards-9", 3],
      ["backwards-10", 3],
      ["backwards-11", 3],
      ["backwards-12", 3],
    ],
    [FighterState.JUMP_START]: [
      ["crouch-2", 3],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_UP]: [
      ["jump-up-1", 8],
      ["jump-up-2", 6],
      ["jump-up-3", 6],
      ["jump-up-4", 10],
      ["jump-up-5", 6],
      ["jump-up-6", 6],
      ["jump-up-7", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_FORWARDS]: [
      ["jump-up-1", 7],
      ["jump-forwards-1", 6],
      ["jump-forwards-2", 5],
      ["jump-forwards-3", 5],
      ["jump-forwards-4", 5],
      ["jump-forwards-5", 5],
      ["jump-forwards-6", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_BACKWARDS]: [
      ["jump-backwards-1", 11],
      ["jump-backwards-2", 5],
      ["jump-backwards-3", 5],
      ["jump-backwards-4", 5],
      ["jump-backwards-5", 5],
      ["jump-backwards-6", 6],
      ["jump-up-1", FrameDelay.FREEZE],
    ],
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
      ["light-punch-1", 2],
      ["light-punch-3", 4],
      ["light-punch-2", 4],
      ["light-punch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_PUNCH]: [
      ["medium-punch-1", 2],
      ["medium-punch-2", 2],
      ["medium-punch-3", 5],
      ["medium-punch-1", 6],
      ["medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_PUNCH]: [
      ["heavy-punch-1", 3],
      ["heavy-punch-2", 2],
      ["heavy-punch-3", 2],
      ["heavy-punch-4", 8],
      ["heavy-punch-3", 7],
      ["heavy-punch-1", 6],
      ["heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.LIGHT_KICK]: [
      ["light-kick-1", 3],
      ["light-kick-2", 6],
      ["light-kick-1", 4],
      ["light-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_KICK]: [
      ["medium-kick-1", 2],
      ["medium-kick-2", 3],
      ["medium-kick-3", 7],
      ["medium-kick-2", 4],
      ["medium-kick-1", 3],
      ["medium-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_KICK]: [
      ["heavy-kick-1", 4],
      ["heavy-kick-2", 2],
      ["heavy-kick-3", 9],
      ["heavy-kick-1", 11],
      ["heavy-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_PUNCH]: [
      ["crouch-light-punch-1", 2],
      ["crouch-light-punch-2", 4],
      ["crouch-light-punch-1", 4],
      ["crouch-light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_PUNCH]: [
      ["crouch-medium-punch-2", 3],
      ["crouch-medium-punch-3", 5],
      ["crouch-medium-punch-1", 7],
      ["crouch-medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_PUNCH]: [
      ["crouch-heavy-punch-1", 2],
      ["crouch-heavy-punch-2", 2],
      ["crouch-heavy-punch-3", 2],
      ["crouch-heavy-punch-4", 9],
      ["crouch-heavy-punch-5", 7],
      ["crouch-heavy-punch-1", 6],
      ["crouch-heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_KICK]: [
      ["crouch-light-kick-1", 3],
      ["crouch-light-kick-2", 5],
      ["crouch-light-kick-1", 5],
      ["crouch-light-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_KICK]: [
      ["crouch-medium-kick-1", 2],
      ["crouch-medium-kick-2", 3],
      ["crouch-medium-kick-3", 7],
      ["crouch-medium-kick-2", 4],
      ["crouch-medium-kick-1", 6],
      ["crouch-medium-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_KICK]: [
      ["crouch-heavy-kick-1", 2],
      ["crouch-heavy-kick-2", 3],
      ["crouch-heavy-kick-3", 3],
      ["crouch-heavy-kick-4", 6],
      ["crouch-heavy-kick-5", 7],
      ["crouch-heavy-kick-6", 7],
      ["crouch-heavy-kick-6", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_LIGHT_PUNCH]: [
      ["jump-light-punch-1", 3],
      ["jump-light-punch-2", 24],
      ["jump-light-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_PUNCH]: [
      ["jump-medium-punch-1", 3],
      ["jump-medium-punch-2", 4],
      ["jump-medium-punch-3", 12],
      ["jump-light-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_PUNCH]: [
      ["jump-heavy-punch-1", 4],
      ["jump-heavy-punch-2", 3],
      ["jump-heavy-punch-3", 12],
      ["jump-light-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_KICK]: [
      ["jump-medium-kick-1", 3],
      ["jump-light-kick-1", 24],
      ["jump-medium-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_KICK]: [
      ["jump-medium-kick-1", 4],
      ["jump-medium-kick-2", 16],
      ["jump-medium-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_KICK]: [
      ["jump-heavy-kick-1", 3],
      ["jump-heavy-kick-2", 3],
      ["jump-heavy-kick-3", 12],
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
      ["hit-face-4", 4],
      ["hit-face-4", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_HEAVY]: [
      ["hit-face-2", FIGHTER_HURT_DELAY],
      ["hit-face-2", 4],
      ["hit-face-3", 7],
      ["hit-face-1", 5],
      ["hit-face-4", 4],
      ["hit-face-4", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_LIGHT]: [
      ["hit-stomach-1", FIGHTER_HURT_DELAY],
      ["hit-stomach-1", 11],
      ["hit-stomach-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_MEDIUM]: [
      ["hit-stomach-1", FIGHTER_HURT_DELAY],
      ["hit-stomach-2", 7],
      ["hit-stomach-1", 9],
      ["hit-stomach-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_HEAVY]: [
      ["hit-stomach-2", FIGHTER_HURT_DELAY],
      ["hit-stomach-2", 3],
      ["hit-stomach-3", 8],
      ["hit-stomach-4", 9],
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
      ["hit-crouch-3", 10],
      ["hit-crouch-2", 5],
      ["hit-crouch-1", 5],
      ["hit-crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.BLOCK_STAND]: [["block-stand", FrameDelay.FREEZE]],
    [FighterState.BLOCK_CROUCH]: [["block-crouch", FrameDelay.FREEZE]],
    [FighterState.BLOCK_STAND_HIT]: [["block-stand-hit", FrameDelay.FREEZE]],
    [FighterState.BLOCK_CROUCH_HIT]: [["block-crouch-hit", FrameDelay.FREEZE]],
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
    // Takes as long as it does for the others, together with the time she lies
    [FighterState.GET_UP]: [
      ["get-up-1", 3],
      ["get-up-2", 4],
      ["get-up-3", 4],
      ["get-up-4", 4],
      ["get-up-5", 4],
      ["get-up-6", 5],
      ["get-up-7", 4],
      ["get-up-8", 4],
      ["get-up-8", FrameDelay.TRANSITION],
    ],
    [FighterState.VICTORY]: [
      ["victory-1", 10],
      ["victory-2", 10],
      ["victory-3", 14],
      ["victory-4", 10],
      ["victory-5", FrameDelay.FREEZE],
    ],
    [FighterState.SPIRAL_ARROW]: [
      ["spiral-arrow-1", 5],
      ["spiral-arrow-2", 4],
      ["spiral-arrow-3", 2],
      ["spiral-arrow-4", 2],
      ["spiral-arrow-5", 2],
      ["spiral-arrow-6", 3],
      ["spiral-arrow-7", 3],
      ["spiral-arrow-8", 3],
      ["spiral-arrow-9", 9],
      ["crouch-3", 5],
      ["crouch-2", 4],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CANNON_SPIKE]: [
      ["cannon-spike-1", 2],
      ["cannon-spike-2", 2],
      ["cannon-spike-3", 3],
      ["cannon-spike-4", 11],
      ["cannon-spike-5", 4],
      ["cannon-spike-6", 4],
      ["cannon-spike-5", FrameDelay.FREEZE],
    ],
    [FighterState.SPIN_KNUCKLE]: [
      ["heavy-punch-1", 4],
      ["spin-knuckle-1", 3],
      ["spin-knuckle-2", 3],
      ["spin-knuckle-3", 3],
      ["spin-knuckle-4", 2],
      ["spin-knuckle-5", 2],
      ["spin-knuckle-6", 7],
      ["spin-knuckle-4", 12],
      ["spin-knuckle-4", FrameDelay.TRANSITION],
    ],
    [FighterState.SPECIAL_LAND]: [
      ["crouch-2", 10],
      ["crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.THROW_FORWARD]: [
      ["throw-1", 8],
      ["throw-2", 7],
      ["throw-3", 7],
      ["throw-4", 16],
      ["get-up-8", 6],
      ["get-up-8", FrameDelay.TRANSITION],
    ],
    [FighterState.THROW_BACKWARD]: [
      ["suplex-1", 6],
      ["suplex-2", 6],
      ["suplex-3", 6],
      ["suplex-4", 6],
      ["suplex-5", 14],
      ["suplex-6", 8],
      ["get-up-8", 5],
      ["get-up-8", FrameDelay.TRANSITION],
    ],
    [FighterState.THROWN]: [
      ["hit-stomach-2", FrameDelay.FREEZE],
      ["hit-stomach-4", FrameDelay.FREEZE],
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
      { frame: 0, x: 48, y: 0, facing: -1 },
      { frame: 1, x: 50, y: -16, facing: -1 },
      { frame: 2, x: 22, y: -62, facing: 1 },
      { frame: 3, x: -58, y: -26, facing: 1 },
    ],
    [FighterState.THROW_BACKWARD]: [
      { frame: 0, x: 40, y: 0, facing: -1 },
      { frame: 0, x: 42, y: 0, facing: -1 },
      { frame: 1, x: 26, y: -34, facing: -1 },
      { frame: 2, x: -36, y: -56, facing: 1 },
      { frame: 2, x: -64, y: -4, facing: 1 },
    ],
  };

  initialVelocity = {
    x: {
      [FighterState.WALK_FORWARDS]: 190,
      [FighterState.WALK_BACKWARDS]: -130,
      [FighterState.JUMP_FORWARDS]: 175,
      [FighterState.JUMP_BACKWARDS]: -225,
    },
    jump: -420,
  };

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    this.states[FighterState.SPIRAL_ARROW] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      attackHeight: FighterAttackHeight.LOW,
      knocksDown: true,
      init: this.handleSpiralArrowInit.bind(this),
      update: this.handleSpiralArrowState.bind(this),
      shadow: [1.7, 1, 0, 0],
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.CANNON_SPIKE] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleCannonSpikeInit.bind(this),
      update: this.handleCannonSpikeState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.SPIN_KNUCKLE] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleSpinKnuckleInit.bind(this),
      update: this.handleSpinKnuckleState.bind(this),
      validFrom: specialMoveValidFrom,
    };
  }

  handleSpiralArrowInit(time, button) {
    this.handleSpecialInit(time, button);
    this.spinsLeft = SPIRAL_ARROW_SPINS[button];
    playSound(this.voiceHeavy, LOUD_VOICE_VOLUME);
  }

  // Slides along the floor until it hits something. Then, and after a miss, it
  // takes her a while to get up
  handleSpiralArrowState(time) {
    const { first, last } = SPIRAL_ARROW_SPIN;

    if (this.animationFrame < first) {
      return;
    }

    if (this.animationFrame <= last && this.attackStruck) {
      this.setAnimationFrame(last + 1, time);
    } else {
      this.repeatSpin(SPIRAL_ARROW_SPIN, time);
    }

    if (this.animationFrame <= last) {
      this.velocity.x = SPIRAL_ARROW_VELOCITY;
    } else {
      const isSliding =
        this.animationFrame < SPIRAL_ARROW_STOP && !this.attackStruck;
      this.velocity.x = isSliding ? SPIRAL_ARROW_VELOCITY / 2 : 0;
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  handleCannonSpikeInit(time, button) {
    this.handleSpecialInit(time, button);
    playSound(this.voiceHeavy, LOUD_VOICE_VOLUME);
  }

  // Nothing can hit her on the way up, on the way down everything can
  handleCannonSpikeState(time) {
    this.handleSpecialRise(time, CANNON_SPIKE_TAKE_OFF, CANNON_SPIKE_VELOCITY);
  }

  handleSpinKnuckleInit(time, button) {
    this.handleSpecialInit(time, button);
    this.spinsLeft = SPIN_KNUCKLE_SPINS[button];
    playSound(this.voiceLight, LOUD_VOICE_VOLUME);
  }

  // Spins closer, then hits with the back of her fist
  handleSpinKnuckleState(time) {
    const { first, last } = SPIN_KNUCKLE_SPIN;

    this.repeatSpin(SPIN_KNUCKLE_SPIN, time);
    this.velocity.x =
      this.animationFrame >= first && this.animationFrame <= last
        ? SPIN_KNUCKLE_VELOCITY
        : 0;

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  // The light Spin Knuckle goes through them until the punch
  canBeHitByFireball() {
    const isSpinningThrough =
      this.currentState === FighterState.SPIN_KNUCKLE &&
      this.specialButton === Control.LIGHT_PUNCH &&
      this.animationFrame <= SPIN_KNUCKLE_SPIN.last;

    return !isSpinningThrough && super.canBeHitByFireball();
  }
}
