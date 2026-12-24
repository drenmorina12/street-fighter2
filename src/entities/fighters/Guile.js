import { Fighter } from "./Fighter.js";
import {
  FIGHTER_HURT_DELAY,
  FLASH_KICK_VELOCITY,
  FighterAttackStrength,
  FighterAttackType,
  FighterState,
  FrameDelay,
  HurtBox,
  LATE_KICK_MAX_HEIGHT,
  LOUD_VOICE_VOLUME,
  PushBox,
  SOBAT_VELOCITY,
  SpecialMoveButton,
  SpecialMoveDirection,
  jumpAttackStates,
  jumpStates,
  specialMoveValidFrom,
} from "../../constants/fighter.js";
import { playSound } from "../../engine/soundHandler.js";
import { SonicBoom } from "./special/SonicBoom.js";

// Frames of the animations
const FLASH_KICK_TAKE_OFF = 2;
const SECOND_SWEEP = 7;

export class Guile extends Fighter {
  image = document.querySelector('img[alt="guile"]');

  // Blue instead of green
  secondCostume = [
    [0xd0f0a0, 0x70c0f0],
    [0x80d090, 0x4090f0],
    [0x609070, 0x2060d0],
    [0x407040, 0x103090],
    [0x005000, 0x102060],
  ];

  voiceSonicBoom = document.querySelector("audio#sound-guile-voice-sonic-boom");
  voiceKo = document.querySelector("audio#sound-guile-voice-ko");

  // The charge is the direction to hold before the sequence. Holding back and
  // down charges both moves
  specialMoves = [
    {
      state: FighterState.FLASH_KICK,
      charge: SpecialMoveDirection.DOWN,
      sequence: [SpecialMoveDirection.UP, SpecialMoveButton.ANY_KICK],
      maxHeight: LATE_KICK_MAX_HEIGHT,
    },
    {
      state: FighterState.SPECIAL_1,
      charge: SpecialMoveDirection.BACKWARD,
      sequence: [SpecialMoveDirection.FORWARD, SpecialMoveButton.ANY_PUNCH],
    },
  ];

  fireballClass = SonicBoom;
  gravity = 1000;
  hasSweptTwice = false;

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1", [[[22, 393, 75, 90], [40, 87]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-2", [[[124, 393, 74, 90], [40, 87]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-3", [[[226, 393, 75, 90], [40, 87]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-4", [[[328, 393, 76, 90], [40, 87]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-5", [[[430, 394, 76, 89], [40, 86]], PushBox.IDLE, HurtBox.IDLE]],

    // Move Forwards
    ["forwards-1", [[[17, 553, 84, 91], [47, 88]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-2", [[[145, 551, 68, 91], [30, 88]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-3", [[[264, 548, 59, 92], [21, 89]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-4", [[[374, 549, 58, 93], [22, 90]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-5", [[[485, 554, 60, 90], [23, 87]], PushBox.IDLE, HurtBox.FORWARDS]],

    // Move Backwards
    ["backwards-1", [[[25, 713, 70, 98], [34, 95]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-2", [[[130, 707, 67, 102], [30, 99]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-3", [[[232, 706, 66, 101], [29, 98]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-4", [[[330, 709, 68, 100], [28, 97]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-5", [[[415, 712, 83, 99], [45, 96]], PushBox.IDLE, HurtBox.BACKWARDS]],

    // Jump Up
    ["jump-up-1", [[[477, 870, 68, 106], [34, 107]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-2", [[[563, 870, 65, 90], [32, 104]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-3", [[[645, 870, 57, 78], [28, 102]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-4", [[[726, 870, 51, 66], [25, 98]], PushBox.JUMP, HurtBox.JUMP]],

    // Jump Forwards/Backwards
    ["jump-roll-1", [[[120, 1022, 78, 106], [39, 107]], PushBox.JUMP, [[14, -98, 24, 20], [-10, -96, 40, 42], [-26, -60, 40, 42]]]],
    ["jump-roll-2", [[[214, 1030, 88, 60], [44, 88]], PushBox.JUMP, [[22, -68, 24, 20], [-10, -88, 42, 52], [-34, -82, 34, 42]]]],
    ["jump-roll-3", [[[318, 1029, 81, 58], [40, 87]], PushBox.JUMP, [[10, -50, 26, 20], [-6, -78, 44, 40], [-32, -84, 36, 32]]]],
    ["jump-roll-4", [[[416, 1027, 75, 73], [37, 98]], PushBox.JUMP, [[-18, -48, 26, 20], [-26, -72, 52, 38], [-28, -94, 52, 28]]]],
    ["jump-roll-5", [[[506, 1034, 88, 55], [44, 85]], PushBox.JUMP, [[-44, -50, 26, 20], [-34, -68, 44, 36], [0, -82, 42, 38]]]],
    ["jump-roll-6", [[[611, 1028, 83, 60], [41, 88]], PushBox.JUMP, [[-42, -80, 26, 20], [-32, -84, 46, 42], [-10, -62, 40, 34]]]],
    ["jump-roll-7", [[[708, 1022, 78, 106], [39, 107]], PushBox.JUMP, [[-38, -98, 24, 20], [-30, -96, 40, 42], [-14, -60, 40, 42]]]],

    // Jump first/last frame
    ["jump-land", [[[377, 894, 73, 81], [40, 78]], PushBox.IDLE, HurtBox.IDLE]],

    // Crouch
    ["crouch-1", [[[18, 895, 73, 81], [40, 78]], PushBox.IDLE, HurtBox.IDLE]],
    ["crouch-2", [[[121, 909, 73, 65], [39, 62]], PushBox.BEND, HurtBox.BEND]],
    ["crouch-3", [[[212, 913, 67, 63], [34, 60]], PushBox.CROUCH, HurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1", [[[27, 1188, 65, 91], [40, 88]], PushBox.IDLE, [[-8, -88, 28, 18], [-22, -74, 44, 42], [-26, -31, 48, 32]]]],
    ["idle-turn-2", [[[123, 1189, 68, 90], [43, 87]], PushBox.IDLE, [[-14, -88, 28, 18], [-24, -74, 44, 42], [-28, -31, 48, 32]]]],
    ["idle-turn-3", [[[212, 1189, 71, 90], [44, 87]], PushBox.IDLE, [[-20, -88, 28, 18], [-24, -74, 44, 42], [-26, -31, 48, 32]]]],

    // Crouch Turn
    ["crouch-turn-1", [[[357, 1216, 67, 63], [34, 60]], PushBox.CROUCH, [[-4, -61, 24, 18], [-20, -46, 44, 24], [-20, -24, 44, 24]]]],
    ["crouch-turn-2", [[[447, 1217, 70, 62], [35, 59]], PushBox.CROUCH, [[-10, -61, 24, 18], [-22, -46, 44, 24], [-22, -24, 44, 24]]]],
    ["crouch-turn-3", [[[539, 1217, 63, 62], [30, 59]], PushBox.CROUCH, [[-14, -61, 24, 18], [-22, -46, 44, 24], [-22, -24, 44, 24]]]],

    // Light Punch
    ["light-punch-1", [[[24, 1394, 73, 91], [38, 88]], PushBox.IDLE, HurtBox.IDLE]],
    ["light-punch-2", [[[113, 1394, 102, 91], [38, 88]], PushBox.IDLE, HurtBox.IDLE, [12, -82, 52, 18]]],
    ["light-punch-3", [[[229, 1394, 83, 91], [38, 88]], PushBox.IDLE, HurtBox.IDLE]],

    // Medium Punch
    ["medium-punch-1", [[[32, 1906, 79, 96], [40, 93]], PushBox.IDLE, HurtBox.IDLE]],
    ["medium-punch-2", [[[139, 1910, 100, 92], [40, 89]], PushBox.IDLE, HurtBox.IDLE, [10, -94, 50, 28]]],

    // Heavy Punch
    ["heavy-punch-1", [[[28, 2201, 67, 96], [39, 93]], PushBox.IDLE, HurtBox.IDLE]],
    ["heavy-punch-2", [[[117, 2196, 79, 101], [46, 98]], PushBox.IDLE, HurtBox.PUNCH]],
    ["heavy-punch-3", [[[211, 2197, 79, 100], [46, 97]], PushBox.IDLE, HurtBox.PUNCH]],
    ["heavy-punch-4", [[[317, 2200, 118, 97], [44, 94]], PushBox.IDLE, HurtBox.PUNCH, [14, -86, 60, 18]]],
    ["heavy-punch-5", [[[448, 2201, 120, 96], [46, 93]], PushBox.IDLE, HurtBox.PUNCH, [14, -86, 60, 18]]],
    ["heavy-punch-6", [[[583, 2196, 67, 101], [38, 98]], PushBox.IDLE, HurtBox.PUNCH]],
    ["heavy-punch-7", [[[673, 2200, 63, 97], [37, 94]], PushBox.IDLE, HurtBox.IDLE]],

    // Light Kick
    ["light-kick-1", [[[24, 2845, 61, 93], [31, 90]], PushBox.IDLE, HurtBox.IDLE]],
    ["light-kick-2", [[[109, 2845, 77, 93], [34, 90]], PushBox.IDLE, HurtBox.IDLE]],
    ["light-kick-3", [[[204, 2845, 119, 93], [27, 90]], PushBox.IDLE, HurtBox.IDLE, [14, -62, 76, 32]]],

    // Medium Kick (Rolling Sobat, the hop is part of the frames)
    ["medium-kick-1", [[[25, 3273, 58, 99], [34, 96]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["medium-kick-2", [[[111, 3264, 68, 99], [44, 105]], PushBox.IDLE, [[-12, -104, 26, 18], [-24, -88, 44, 42], [-22, -48, 42, 34]]]],
    ["medium-kick-3", [[[202, 3257, 68, 97], [42, 112]], PushBox.IDLE, [[-8, -111, 26, 18], [-24, -96, 46, 42], [-18, -56, 38, 30]]]],
    ["medium-kick-4", [[[288, 3253, 73, 89], [42, 116]], PushBox.IDLE, [[-14, -115, 26, 18], [-26, -100, 48, 42]]]],
    ["medium-kick-5", [[[379, 3249, 141, 73], [43, 120]], PushBox.IDLE, [[-16, -118, 26, 18], [-30, -106, 48, 44]], [14, -94, 80, 32]]],
    ["medium-kick-6", [[[545, 3256, 61, 81], [28, 113]], PushBox.IDLE, [[-10, -112, 26, 18], [-24, -96, 46, 42]]]],
    ["medium-kick-7", [[[633, 3282, 55, 90], [28, 94]], PushBox.IDLE, HurtBox.IDLE]],

    // Heavy Kick
    ["heavy-kick-1", [[[30, 3792, 78, 98], [31, 95]], PushBox.IDLE, [[-16, -96, 26, 18], [-24, -80, 46, 44], [-10, -42, 34, 42]]]],
    ["heavy-kick-2", [[[136, 3794, 87, 96], [24, 93]], PushBox.IDLE, [[-22, -94, 26, 18], [-20, -78, 42, 42], [-10, -42, 34, 42]]]],
    ["heavy-kick-3", [[[250, 3794, 142, 96], [44, 93]], PushBox.IDLE, [[-32, -94, 28, 20], [-30, -78, 46, 42], [-10, -42, 34, 42]], [16, -94, 78, 32]]],

    // Crouch Light Punch
    ["crouch-light-punch-1", [[[414, 1422, 71, 63], [34, 60]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-light-punch-2", [[[504, 1422, 102, 63], [34, 60]], PushBox.CROUCH, HurtBox.CROUCH, [14, -54, 52, 16]]],
    ["crouch-light-punch-3", [[[621, 1422, 94, 63], [34, 60]], PushBox.CROUCH, HurtBox.CROUCH]],

    // Crouch Medium Punch
    ["crouch-medium-punch-1", [[[28, 1827, 89, 60], [35, 57]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-medium-punch-2", [[[158, 1828, 103, 59], [35, 56]], PushBox.CROUCH, HurtBox.CROUCH, [14, -50, 54, 18]]],
    ["crouch-medium-punch-3", [[[288, 1828, 93, 59], [35, 56]], PushBox.CROUCH, HurtBox.CROUCH]],

    // Crouch Heavy Punch
    ["crouch-heavy-punch-1", [[[27, 2504, 78, 70], [36, 67]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-heavy-punch-2", [[[129, 2493, 80, 80], [34, 77]], PushBox.BEND, [[4, -78, 24, 18], [-16, -64, 44, 36], [-24, -30, 46, 30]]]],
    ["crouch-heavy-punch-3", [[[222, 2478, 99, 95], [44, 92]], PushBox.IDLE, [[0, -94, 24, 18], [-16, -78, 44, 42], [-26, -38, 48, 38]], [14, -84, 40, 40]]],
    ["crouch-heavy-punch-4", [[[334, 2437, 62, 136], [29, 133]], PushBox.IDLE, [[-14, -106, 26, 18], [-22, -90, 44, 44], [-20, -46, 42, 46]], [4, -132, 38, 76]]],
    ["crouch-heavy-punch-5", [[[336, 2609, 78, 107], [38, 104]], PushBox.IDLE, [[-8, -104, 26, 18], [-22, -88, 44, 44], [-24, -44, 46, 44]]]],

    // Crouch Light Kick
    ["crouch-light-kick-1", [[[398, 2878, 59, 60], [34, 57]], PushBox.CROUCH, [[-18, -60, 24, 18], [-26, -46, 44, 24], [-24, -24, 46, 24]]]],
    ["crouch-light-kick-2", [[[472, 2881, 97, 56], [42, 53]], PushBox.CROUCH, [[-32, -56, 24, 18], [-30, -44, 48, 22], [-24, -24, 60, 24]]]],
    ["crouch-light-kick-3", [[[583, 2881, 138, 57], [48, 54]], PushBox.CROUCH, [[-32, -56, 24, 18], [-32, -44, 50, 22], [-24, -26, 70, 26]], [24, -32, 62, 20]]],

    // Crouch Medium Kick
    ["crouch-medium-kick-1", [[[28, 3398, 56, 57], [37, 54]], PushBox.CROUCH, [[-34, -56, 24, 18], [-26, -46, 44, 24], [-22, -24, 44, 24]]]],
    ["crouch-medium-kick-2", [[[112, 3393, 100, 60], [50, 57]], PushBox.CROUCH, [[-34, -58, 24, 18], [-34, -44, 48, 24], [-34, -24, 70, 24]]]],
    ["crouch-medium-kick-3", [[[237, 3396, 143, 66], [48, 63]], PushBox.CROUCH, [[-34, -62, 26, 18], [-34, -48, 50, 26], [-30, -26, 76, 26]], [26, -32, 66, 20]]],
    ["crouch-medium-kick-4", [[[409, 3390, 107, 63], [51, 60]], PushBox.CROUCH, [[-38, -62, 26, 18], [-38, -48, 50, 26], [-30, -26, 62, 26]]]],
    ["crouch-medium-kick-5", [[[534, 3392, 90, 61], [48, 58]], PushBox.CROUCH, [[-30, -60, 26, 18], [-32, -46, 48, 24], [-30, -24, 50, 24]]]],

    // Crouch Heavy Kick (two sweeps)
    ["crouch-heavy-kick-1", [[[38, 4513, 59, 60], [34, 57]], PushBox.CROUCH, [[-18, -60, 24, 18], [-26, -46, 44, 24], [-24, -24, 46, 24]]]],
    ["crouch-heavy-kick-2", [[[120, 4516, 97, 56], [42, 53]], PushBox.CROUCH, [[-32, -56, 24, 18], [-30, -44, 48, 22], [-24, -24, 60, 24]]]],
    ["crouch-heavy-kick-3", [[[233, 4516, 138, 57], [48, 54]], PushBox.CROUCH, [[-32, -56, 24, 18], [-32, -44, 50, 22], [-24, -26, 70, 26]], [24, -32, 62, 20]]],
    ["crouch-heavy-kick-4", [[[386, 4516, 110, 56], [43, 53]], PushBox.CROUCH, [[-30, -56, 24, 18], [-30, -44, 48, 22], [-24, -26, 60, 26]]]],
    ["crouch-heavy-kick-5", [[[516, 4515, 78, 57], [43, 54]], PushBox.CROUCH, [[-30, -56, 24, 18], [-30, -44, 48, 22], [-24, -26, 50, 26]]]],
    ["crouch-heavy-kick-6", [[[638, 4513, 56, 59], [34, 56]], PushBox.CROUCH, [[-26, -58, 24, 18], [-22, -46, 44, 24], [-20, -24, 40, 24]]]],
    ["crouch-heavy-kick-7", [[[37, 4604, 56, 57], [34, 54]], PushBox.CROUCH, [[-32, -56, 24, 18], [-24, -46, 44, 24], [-20, -24, 44, 24]]]],
    ["crouch-heavy-kick-8", [[[125, 4599, 100, 60], [46, 57]], PushBox.CROUCH, [[-30, -58, 24, 18], [-30, -44, 48, 24], [-30, -24, 70, 24]]]],
    ["crouch-heavy-kick-9", [[[241, 4602, 143, 66], [48, 63]], PushBox.CROUCH, [[-34, -62, 26, 18], [-34, -48, 50, 26], [-30, -26, 76, 26]], [26, -32, 66, 20]]],
    ["crouch-heavy-kick-10", [[[411, 4596, 107, 63], [51, 60]], PushBox.CROUCH, [[-38, -62, 26, 18], [-38, -48, 50, 26], [-30, -26, 62, 26]]]],
    ["crouch-heavy-kick-11", [[[542, 4598, 90, 61], [48, 58]], PushBox.CROUCH, [[-30, -60, 26, 18], [-32, -46, 48, 24], [-30, -24, 50, 24]]]],

    // Jump Light Punch
    ["jump-light-punch-1", [[[110, 1512, 58, 78], [29, 102]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-light-punch-2", [[[185, 1515, 89, 75], [44, 100]], PushBox.JUMP, HurtBox.JUMP_ATTACK, [8, -82, 38, 44]]],

    // Jump Medium/Heavy Punch
    ["jump-medium-punch-1", [[[33, 2033, 87, 86], [43, 104]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-medium-punch-2", [[[146, 2028, 87, 110], [46, 112]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-medium-punch-3", [[[257, 2055, 107, 74], [50, 102]], PushBox.JUMP, HurtBox.JUMP_ATTACK, [8, -90, 48, 42]]],

    // Jump Light Kick
    ["jump-light-kick-1", [[[427, 2969, 65, 59], [32, 102]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-light-kick-2", [[[513, 2969, 88, 58], [40, 102]], PushBox.JUMP, [[-36, -104, 26, 18], [-34, -92, 46, 42], [-30, -56, 50, 20]], [4, -74, 44, 38]]],
    ["jump-light-kick-3", [[[328, 2969, 81, 64], [38, 102]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],

    // Jump Medium Kick
    ["jump-medium-kick-1", [[[559, 3488, 120, 62], [42, 102]], PushBox.JUMP, [[-36, -104, 26, 18], [-34, -92, 46, 42], [-30, -56, 50, 20]], [14, -74, 62, 38]]],

    // Jump Heavy Kick
    ["jump-heavy-kick-1", [[[35, 4989, 56, 60], [34, 102]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-heavy-kick-2", [[[110, 4989, 100, 64], [52, 102]], PushBox.JUMP, [[-36, -104, 26, 18], [-34, -92, 46, 42], [-30, -56, 50, 20]]]],
    ["jump-heavy-kick-3", [[[230, 4989, 137, 63], [52, 102]], PushBox.JUMP, [[-36, -104, 26, 18], [-34, -92, 46, 42], [-30, -56, 50, 20]], [14, -78, 68, 40]]],
    ["jump-heavy-kick-4", [[[387, 4989, 107, 63], [53, 102]], PushBox.JUMP, [[-36, -104, 26, 18], [-34, -92, 46, 42], [-30, -56, 50, 20]]]],
    ["jump-heavy-kick-5", [[[514, 4989, 90, 63], [52, 102]], PushBox.JUMP, [[-36, -104, 26, 18], [-34, -92, 46, 42], [-30, -56, 50, 20]]]],

    // Hit Face
    ["hit-face-1", [[[42, 6312, 64, 94], [43, 91]], PushBox.IDLE, [[-25, -89, 20, 20], [-33, -74, 40, 46], [-30, -37, 40, 38]]]],
    ["hit-face-2", [[[132, 6313, 81, 93], [56, 90]], PushBox.IDLE, [[-54, -88, 20, 20], [-44, -76, 42, 40], [-28, -40, 40, 40]]]],
    ["hit-face-3", [[[228, 6325, 76, 81], [58, 78]], PushBox.IDLE, [[-55, -72, 20, 20], [-46, -76, 42, 38], [-30, -40, 42, 40]]]],
    ["hit-face-4", [[[327, 6324, 82, 82], [60, 79]], PushBox.IDLE, [[-58, -70, 20, 20], [-48, -78, 42, 38], [-26, -42, 42, 42]]]],

    // Hit Stomach
    ["hit-stomach-1", [[[34, 6183, 68, 92], [38, 89]], PushBox.IDLE, [[0, -88, 24, 18], [-28, -74, 42, 42], [-32, -34, 48, 34]]]],
    ["hit-stomach-2", [[[129, 6188, 65, 87], [38, 84]], PushBox.IDLE, [[0, -84, 24, 18], [-34, -78, 42, 42], [-34, -36, 50, 36]]]],
    ["hit-stomach-3", [[[222, 6195, 70, 80], [35, 77]], PushBox.IDLE, [[2, -76, 26, 20], [-32, -74, 42, 38], [-28, -38, 42, 38]]]],
    ["hit-stomach-4", [[[315, 6215, 85, 60], [42, 57]], PushBox.IDLE, [[2, -55, 24, 20], [-36, -56, 42, 34], [-16, -30, 44, 30]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[43, 6429, 72, 73], [40, 70]], PushBox.CROUCH, [[-26, -68, 24, 20], [-34, -52, 44, 26], [-30, -26, 52, 26]]]],
    ["hit-crouch-2", [[[138, 6441, 92, 61], [60, 58]], PushBox.CROUCH, [[-58, -60, 22, 20], [-46, -48, 44, 26], [-32, -26, 54, 26]]]],

    // Block
    ["block-stand", [[[22, 6960, 71, 88], [44, 85]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["block-stand-hit", [[[112, 6972, 84, 76], [52, 73]], PushBox.IDLE, [[-18, -76, 24, 18], [-26, -62, 44, 34], [-28, -31, 46, 32]]]],
    ["block-crouch", [[[462, 6980, 68, 68], [31, 65]], PushBox.CROUCH, HurtBox.BLOCK_CROUCH]],
    ["block-crouch-hit", [[[561, 6981, 62, 67], [24, 64]], PushBox.CROUCH, HurtBox.BLOCK_CROUCH]],

    // Shocked, by Blanka's Electric Thunder
    ["shocked", [[[544, 6632, 95, 96], [47, 93]], PushBox.IDLE]],

    // Knockdown (no hurtboxes, a fighter who is down can't be hit)
    ["knockdown-1", [[[22, 6526, 97, 87], [48, 84]], PushBox.CROUCH]],
    ["knockdown-2", [[[254, 6532, 111, 62], [55, 62]], PushBox.CROUCH]],
    ["upside-down", [[[41, 6655, 82, 79], [41, 76]], PushBox.LYING]],
    ["lying-1", [[[387, 6559, 115, 47], [57, 44]], PushBox.LYING]],
    ["lying-2", [[[524, 6572, 139, 34], [69, 31]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[140, 6643, 85, 40], [42, 66]], PushBox.LYING]],
    ["get-up-2", [[[250, 6630, 61, 60], [30, 84]], PushBox.LYING]],
    ["get-up-3", [[[331, 6627, 68, 106], [34, 103]], PushBox.LYING]],

    // Victory
    ["victory-1", [[[20, 7125, 73, 114], [48, 111]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-2", [[[125, 7114, 71, 125], [46, 122]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-3", [[[237, 7119, 62, 120], [37, 117]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-4", [[[340, 7114, 62, 125], [37, 122]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-5", [[[429, 7119, 78, 120], [51, 117]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-6", [[[537, 7119, 73, 120], [46, 117]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-7", [[[640, 7120, 73, 119], [46, 116]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-8", [[[743, 7124, 73, 115], [46, 112]], PushBox.IDLE, HurtBox.IDLE]],

    // Sonic Boom
    ["special-1", [[[35, 5150, 68, 86], [40, 83]], PushBox.IDLE, [[4, -82, 24, 18], [-20, -72, 44, 42], [-28, -33, 48, 33]]]],
    ["special-2", [[[123, 5144, 97, 92], [69, 89]], PushBox.IDLE, [[4, -82, 24, 18], [-20, -72, 44, 42], [-28, -33, 48, 33]]]],
    ["special-3", [[[247, 5151, 93, 85], [40, 82]], PushBox.IDLE, [[4, -82, 24, 18], [-20, -72, 44, 42], [-28, -33, 48, 33]]]],
    ["special-4", [[[353, 5151, 144, 85], [75, 82]], PushBox.IDLE, [[4, -82, 24, 18], [-20, -72, 44, 42], [-28, -33, 48, 33]]]],
    ["special-5", [[[509, 5150, 79, 86], [40, 83]], PushBox.IDLE, [[4, -82, 24, 18], [-20, -72, 44, 42], [-28, -33, 48, 33]]]],
    ["special-6", [[[618, 5144, 115, 92], [40, 89]], PushBox.IDLE, [[4, -82, 24, 18], [-20, -72, 44, 42], [-28, -33, 48, 33]]]],
    ["special-7", [[[746, 5154, 79, 82], [40, 79]], PushBox.IDLE, [[4, -82, 24, 18], [-20, -72, 44, 42], [-28, -33, 48, 33]]]],

    // Flash Kick (no hurtboxes until the flash)
    ["flash-kick-1", [[[25, 5372, 70, 112], [37, 109]], PushBox.IDLE, []]],
    ["flash-kick-2", [[[111, 5393, 56, 91], [28, 88]], PushBox.IDLE, []]],
    ["flash-kick-3", [[[189, 5380, 54, 67], [27, 84]], PushBox.JUMP, []]],
    ["flash-kick-4", [[[260, 5369, 89, 83], [44, 92]], PushBox.JUMP, [], [4, -72, 44, 46]]],
    ["flash-kick-5", [[[360, 5351, 99, 94], [49, 97]], PushBox.JUMP, [], [6, -66, 48, 60]]],
    ["flash-kick-6", [[[481, 5378, 113, 50], [56, 82]], PushBox.JUMP, [], [4, -84, 54, 54]]],
    ["flash-kick-7", [[[615, 5322, 180, 108], [70, 110]], PushBox.JUMP, [[-44, -36, 28, 24], [-24, -72, 46, 56]], [14, -112, 80, 104]]],
    ["flash-kick-8", [[[31, 5507, 127, 90], [70, 100]], PushBox.JUMP, [[-44, -36, 28, 24], [-24, -72, 46, 56]]]],
    ["flash-kick-9", [[[182, 5550, 85, 40], [42, 80]], PushBox.JUMP, [[10, -72, 26, 20], [-26, -80, 50, 40]]]],
    ["flash-kick-10", [[[291, 5533, 61, 60], [30, 90]], PushBox.JUMP, [[0, -90, 26, 20], [-26, -86, 46, 44]]]],
    ["flash-kick-11", [[[382, 5505, 55, 90], [27, 100]], PushBox.JUMP, [[-8, -100, 26, 18], [-24, -86, 44, 42], [-22, -48, 40, 42]]]],

    // Throws (drawn facing the other way. No hurtboxes, a throw can't be interrupted)
    ["throw-1", [[[26, 5677, 95, 90], [33, 87], true], PushBox.IDLE]],
    ["throw-2", [[[144, 5676, 71, 91], [33, 88], true], PushBox.IDLE]],
    ["throw-3", [[[233, 5673, 68, 93], [27, 90], true], PushBox.IDLE]],
    ["throw-4", [[[328, 5691, 77, 75], [57, 72], true], PushBox.IDLE]],
    ["throw-5", [[[426, 5712, 73, 56], [43, 53], true], PushBox.IDLE]],
    ["suplex-1", [[[28, 5798, 99, 86], [44, 83], true], PushBox.IDLE]],
    ["suplex-2", [[[162, 5790, 55, 92], [21, 89], true], PushBox.IDLE]],
    ["suplex-3", [[[256, 5793, 99, 91], [74, 88], true], PushBox.IDLE]],
    ["suplex-4", [[[380, 5836, 113, 49], [88, 46], true], PushBox.IDLE]],
  ]);

  animations = {
    [FighterState.IDLE]: [
      ["idle-1", 5],
      ["idle-2", 5],
      ["idle-3", 5],
      ["idle-4", 5],
      ["idle-5", 5],
    ],
    [FighterState.WALK_FORWARDS]: [
      ["forwards-1", 5],
      ["forwards-2", 5],
      ["forwards-3", 5],
      ["forwards-4", 5],
      ["forwards-5", 5],
    ],
    [FighterState.WALK_BACKWARDS]: [
      ["backwards-1", 5],
      ["backwards-2", 5],
      ["backwards-3", 5],
      ["backwards-4", 5],
      ["backwards-5", 5],
    ],
    [FighterState.JUMP_START]: [
      ["jump-land", 3],
      ["jump-land", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_UP]: [
      ["jump-up-1", 8],
      ["jump-up-2", 6],
      ["jump-up-3", 5],
      ["jump-up-4", 11],
      ["jump-up-3", 5],
      ["jump-up-2", 6],
      ["jump-up-1", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_FORWARDS]: [
      ["jump-roll-1", 13],
      ["jump-roll-2", 5],
      ["jump-roll-3", 3],
      ["jump-roll-4", 3],
      ["jump-roll-5", 3],
      ["jump-roll-6", 5],
      ["jump-roll-7", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_BACKWARDS]: [
      ["jump-roll-7", 15],
      ["jump-roll-6", 3],
      ["jump-roll-5", 3],
      ["jump-roll-4", 3],
      ["jump-roll-3", 3],
      ["jump-roll-2", 3],
      ["jump-roll-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LAND]: [
      ["jump-land", 2],
      ["jump-land", 5],
      ["jump-land", FrameDelay.TRANSITION],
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
      ["light-punch-2", 4],
      ["light-punch-3", 4],
      ["light-punch-3", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_PUNCH]: [
      ["medium-punch-1", 3],
      ["medium-punch-2", 5],
      ["medium-punch-1", 6],
      ["medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_PUNCH]: [
      ["heavy-punch-1", 2],
      ["heavy-punch-2", 2],
      ["heavy-punch-3", 2],
      ["heavy-punch-4", 3],
      ["heavy-punch-5", 5],
      ["heavy-punch-6", 9],
      ["heavy-punch-7", 9],
      ["heavy-punch-7", FrameDelay.TRANSITION],
    ],
    [FighterState.LIGHT_KICK]: [
      ["light-kick-1", 3],
      ["light-kick-2", 3],
      ["light-kick-3", 6],
      ["light-kick-2", 4],
      ["light-kick-1", 3],
      ["light-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_KICK]: [
      ["medium-kick-1", 2],
      ["medium-kick-2", 2],
      ["medium-kick-3", 2],
      ["medium-kick-4", 3],
      ["medium-kick-5", 9],
      ["medium-kick-6", 4],
      ["medium-kick-7", 6],
      ["medium-kick-7", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_KICK]: [
      ["heavy-kick-1", 4],
      ["heavy-kick-2", 3],
      ["heavy-kick-3", 9],
      ["heavy-kick-2", 6],
      ["heavy-kick-1", 8],
      ["heavy-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_PUNCH]: [
      ["crouch-light-punch-1", 2],
      ["crouch-light-punch-2", 4],
      ["crouch-light-punch-3", 4],
      ["crouch-light-punch-3", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_PUNCH]: [
      ["crouch-medium-punch-1", 3],
      ["crouch-medium-punch-2", 5],
      ["crouch-medium-punch-3", 4],
      ["crouch-medium-punch-1", 5],
      ["crouch-medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_PUNCH]: [
      ["crouch-heavy-punch-1", 3],
      ["crouch-heavy-punch-2", 2],
      ["crouch-heavy-punch-3", 3],
      ["crouch-heavy-punch-4", 9],
      ["crouch-heavy-punch-5", 7],
      ["crouch-heavy-punch-2", 5],
      ["crouch-heavy-punch-1", 4],
      ["crouch-heavy-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_KICK]: [
      ["crouch-light-kick-1", 3],
      ["crouch-light-kick-3", 5],
      ["crouch-light-kick-2", 5],
      ["crouch-light-kick-2", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_KICK]: [
      ["crouch-medium-kick-1", 2],
      ["crouch-medium-kick-2", 3],
      ["crouch-medium-kick-3", 7],
      ["crouch-medium-kick-4", 5],
      ["crouch-medium-kick-5", 5],
      ["crouch-medium-kick-5", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_KICK]: [
      ["crouch-heavy-kick-1", 2],
      ["crouch-heavy-kick-2", 3],
      ["crouch-heavy-kick-3", 5],
      ["crouch-heavy-kick-4", 2],
      ["crouch-heavy-kick-5", 2],
      ["crouch-heavy-kick-6", 2],
      ["crouch-heavy-kick-7", 2],
      ["crouch-heavy-kick-8", 2],
      ["crouch-heavy-kick-9", 6],
      ["crouch-heavy-kick-10", 5],
      ["crouch-heavy-kick-11", 6],
      ["crouch-heavy-kick-11", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_LIGHT_PUNCH]: [
      ["jump-light-punch-1", 3],
      ["jump-light-punch-2", 24],
      ["jump-light-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_PUNCH]: [
      ["jump-medium-punch-2", 4],
      ["jump-medium-punch-3", 16],
      ["jump-up-2", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_PUNCH]: [
      ["jump-medium-punch-1", 3],
      ["jump-medium-punch-2", 3],
      ["jump-medium-punch-3", 12],
      ["jump-up-2", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_KICK]: [
      ["jump-light-kick-1", 3],
      ["jump-light-kick-2", 24],
      ["jump-light-kick-3", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_KICK]: [
      ["jump-light-kick-1", 4],
      ["jump-medium-kick-1", 16],
      ["jump-light-kick-3", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_KICK]: [
      ["jump-heavy-kick-1", 3],
      ["jump-heavy-kick-2", 3],
      ["jump-heavy-kick-3", 12],
      ["jump-heavy-kick-4", 4],
      ["jump-heavy-kick-5", FrameDelay.FREEZE],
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
      ["hit-face-2", FIGHTER_HURT_DELAY],
      ["hit-face-3", 4],
      ["hit-face-4", 7],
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
      ["hit-stomach-1", 7],
      ["hit-stomach-2", 9],
      ["hit-stomach-2", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_BODY_HEAVY]: [
      ["hit-stomach-2", FIGHTER_HURT_DELAY],
      ["hit-stomach-2", 3],
      ["hit-stomach-4", 8],
      ["hit-stomach-3", 9],
      ["hit-stomach-3", FrameDelay.TRANSITION],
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
      ["hit-crouch-2", 15],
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
      ["lying-1", 7],
      ["lying-2", 28],
      ["lying-2", FrameDelay.TRANSITION],
    ],
    [FighterState.GET_UP]: [
      ["upside-down", 6],
      ["get-up-1", 5],
      ["get-up-2", 5],
      ["get-up-3", 5],
      ["jump-land", 5],
      ["jump-land", FrameDelay.TRANSITION],
    ],
    [FighterState.VICTORY]: [
      ["victory-1", 8],
      ["victory-2", 8],
      ["victory-3", 8],
      ["victory-4", 8],
      ["victory-3", 8],
      ["victory-2", 8],
      ["victory-3", 8],
      ["victory-4", 8],
      ["victory-5", 14],
      ["victory-6", 7],
      ["victory-7", 7],
      ["victory-8", FrameDelay.FREEZE],
    ],
    [FighterState.SPECIAL_1]: [
      ["special-1", 4],
      ["special-2", 4],
      ["special-3", 2],
      ["special-4", 4],
      ["special-6", 4],
      ["special-5", 4],
      ["special-7", 14],
      ["special-7", FrameDelay.TRANSITION],
    ],
    [FighterState.FLASH_KICK]: [
      ["flash-kick-1", 2],
      ["flash-kick-2", 1],
      ["flash-kick-3", 1],
      ["flash-kick-4", 2],
      ["flash-kick-5", 2],
      ["flash-kick-6", 2],
      ["flash-kick-7", 5],
      ["flash-kick-8", 3],
      ["flash-kick-9", 5],
      ["flash-kick-10", 5],
      ["flash-kick-11", FrameDelay.FREEZE],
    ],
    [FighterState.SPECIAL_LAND]: [
      ["jump-land", 10],
      ["jump-land", FrameDelay.TRANSITION],
    ],
    [FighterState.THROW_FORWARD]: [
      ["throw-1", 8],
      ["throw-2", 6],
      ["throw-3", 6],
      ["throw-4", 6],
      ["throw-5", 18],
      ["throw-5", FrameDelay.TRANSITION],
    ],
    [FighterState.THROW_BACKWARD]: [
      ["suplex-1", 8],
      ["suplex-2", 7],
      ["suplex-3", 7],
      ["suplex-4", 5],
      ["suplex-4", 16],
      ["crouch-2", 6],
      ["crouch-1", 6],
      ["crouch-1", FrameDelay.TRANSITION],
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
      { frame: 0, x: 46, y: 0, facing: -1 },
      { frame: 1, x: 32, y: -24, facing: -1 },
      { frame: 2, x: 4, y: -50, facing: 1 },
      { frame: 3, x: -44, y: -34, facing: 1 },
    ],
    [FighterState.THROW_BACKWARD]: [
      { frame: 0, x: 40, y: 0, facing: -1 },
      { frame: 1, x: 22, y: -30, facing: -1 },
      { frame: 2, x: -34, y: -56, facing: 1 },
      { frame: 2, x: -62, y: -4, facing: 1 },
    ],
  };

  initialVelocity = {
    x: {
      [FighterState.WALK_FORWARDS]: 165,
      [FighterState.WALK_BACKWARDS]: -115,
      [FighterState.JUMP_FORWARDS]: 168,
      [FighterState.JUMP_BACKWARDS]: -225,
    },
    jump: -420,
  };

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    this.states[FighterState.SPECIAL_1] = {
      init: this.handleSonicBoomInit.bind(this),
      update: this.handleFireballState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.FLASH_KICK] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleFlashKickInit.bind(this),
      update: this.handleFlashKickState.bind(this),
      // Pressing up starts a jump, often a moment before the kick
      validFrom: [
        ...specialMoveValidFrom,
        FighterState.JUMP_START,
        ...jumpStates,
        ...jumpAttackStates,
      ],
    };

    Object.assign(this.states[FighterState.MEDIUM_KICK], {
      init: this.handleSobatInit.bind(this),
      update: this.handleSobatState.bind(this),
    });
    Object.assign(this.states[FighterState.CROUCH_HEAVY_KICK], {
      init: this.handleDoubleSweepInit.bind(this),
      update: this.handleDoubleSweepState.bind(this),
    });
  }

  handleSonicBoomInit(time, button) {
    this.handleSpecialInit(time, button);
    playSound(this.voiceSonicBoom, LOUD_VOICE_VOLUME);
  }

  handleFlashKickInit(time, button) {
    this.handleSpecialInit(time, button);
    playSound(this.soundAttacks[FighterAttackStrength.HEAVY]);
  }

  // Nothing can hit him until the flash, on the way down everything can
  handleFlashKickState(time) {
    this.handleSpecialRise(time, FLASH_KICK_TAKE_OFF, FLASH_KICK_VELOCITY);
  }

  handleSobatInit() {
    this.handleAttackInit();
    this.velocity.x = SOBAT_VELOCITY;
  }

  handleSobatState(time) {
    this.velocity.x = this.isAttackActive() ? SOBAT_VELOCITY : 0;
    this.handleMediumKickState(time);
  }

  handleDoubleSweepInit() {
    this.handleAttackInit();
    this.hasSweptTwice = false;
  }

  // The second sweep can hit someone who blocked the first one, or was too far
  // away for it
  handleDoubleSweepState(time) {
    if (this.animationFrame >= SECOND_SWEEP && !this.hasSweptTwice) {
      this.hasSweptTwice = true;
      this.attackStruck = false;
      playSound(this.soundAttacks[FighterAttackStrength.HEAVY]);
    }
    this.handleMediumKickState(time);
  }
}
