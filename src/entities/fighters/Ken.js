import { Shoto } from "./Shoto.js";
import {
  FighterState,
  PushBox,
  FrameDelay,
  HurtBox,
  FIGHTER_HURT_DELAY,
} from "../../constants/fighter.js";

export class Ken extends Shoto {
  image = document.querySelector('img[alt="ken"]');

  // Purple instead of red
  secondCostume = [
    [0xf86000, 0x8860f8],
    [0xf84000, 0x8830f8],
    [0xf80000, 0x7010c8],
    [0xc80000, 0x6000b8],
    [0x980000, 0x500088],
    [0x600000, 0x400060],
  ];

  voiceHadouken = document.querySelector("audio#sound-ken-voice-hadouken");
  voiceShoryuken = document.querySelector("audio#sound-ken-voice-shoryuken");
  voiceTatsumaki = document.querySelector("audio#sound-ken-voice-tatsumaki");
  voiceKo = document.querySelector("audio#sound-ken-voice-ko");

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1",[[[346, 688, 68, 89],[34, 86]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-2",[[[2, 687, 59, 90],[33, 87]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-3",[[[72, 685, 58, 92],[32, 89]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-4",[[[142, 684, 55, 93],[31, 90]], PushBox.IDLE, HurtBox.IDLE]],

    // Move Forwards
    ["forwards-1",[[[8, 872, 53, 83],[27, 81]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-2",[[[70, 867, 60, 88],[35, 86]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-3",[[[140, 866, 64, 90],[35, 87]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-4",[[[215, 865, 63, 89],[29, 88]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-5",[[[288, 866, 54, 89],[25, 87]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-6",[[[357, 867, 50, 89],[25, 86]], PushBox.IDLE, HurtBox.FORWARDS]],

    // Move Backwards
    ["backwards-1",[[[417, 868, 61, 87],[35, 85]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-2",[[[487, 866, 59, 90],[36, 87]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-3",[[[558, 865, 57, 90],[36, 88]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-4",[[[629, 864, 58, 90],[38, 89]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-5",[[[702, 865, 58, 91],[36, 88]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-6",[[[773, 866, 57, 89],[36, 87]], PushBox.IDLE, HurtBox.BACKWARDS]],

    // Jump Up
    ["jump-up-1",[[[724, 1036, 56, 104 ],[32, 107]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-2",[[[792, 995, 50, 89   ],[25, 103]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-3",[[[853, 967, 54, 77   ],[25, 103]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-4",[[[911, 966, 48, 70   ],[28, 101]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-5",[[[975, 977, 48, 86   ],[25, 103]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-6",[[[1031, 1008, 55, 103],[32, 107]], PushBox.JUMP, HurtBox.JUMP]],

    // Jump Forwards/Backwards
    ["jump-roll-1",[[[1237, 1037, 55, 103],[25, 106]], PushBox.JUMP, [[-11, -106, 24, 16], [-26, -90, 40, 42], [-26, -31, 40, 32]]]],
    ["jump-roll-2",[[[1301, 990, 61, 78  ],[22, 90 ]], PushBox.JUMP, [[17, -90, 24, 16], [-14, -91, 40, 42], [-22, -66, 38, 18]]]],
    ["jump-roll-3",[[[1363, 994, 104, 42 ],[61, 76 ]], PushBox.JUMP, [[22, -51, 24, 16], [-14, -81, 40, 42], [-22, -66, 38, 18]]]],
    ["jump-roll-4",[[[1468, 957, 53, 82  ],[42, 111]], PushBox.JUMP, [[-39, -46, 24, 16], [-30, -88, 40, 42], [-34, -118, 44, 48]]]],
    ["jump-roll-5",[[[1541, 988, 122, 44 ],[71, 81 ]], PushBox.JUMP, [[-72, -56, 24, 16], [-54, -77, 52, 40], [-14, -82, 48, 34]]]],
    ["jump-roll-6",[[[1664, 976, 71, 87  ],[53, 98 ]], PushBox.JUMP, [[-55, -100, 24, 16], [-48, -87, 44, 38], [-22, -66, 38, 18]]]],
    ["jump-roll-7",[[[1748, 977, 55, 103 ],[32, 107]], PushBox.JUMP, HurtBox.JUMP]],

    // Jump first/last frame
    ['jump-land', [[[660, 1060, 55, 85], [29, 83]], PushBox.IDLE, HurtBox.IDLE]],

    // Crouch
    ["crouch-1",[[[8, 779, 53, 83],[27, 82]], PushBox.IDLE, HurtBox.IDLE]],
    ["crouch-2",[[[79, 794, 57, 69],[25, 66]], PushBox.BEND, HurtBox.BACKWARDS]],
    ["crouch-3",[[[148, 802, 61, 61],[25, 58]], PushBox.CROUCH, HurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1",[[[420, 682, 54, 95],[29, 92]], PushBox.IDLE, [[-10, -89, 28, 18], [-14, -74, 40, 42], [-14, -31, 40, 32]]]],
    ["idle-turn-2",[[[488, 678, 58, 98],[30, 95]], PushBox.IDLE, [[-16, -96, 28, 18], [-14, -74, 40, 42], [-14, -31, 40, 32]]]],
    ["idle-turn-3",[[[560, 683, 54, 94],[27, 90]], PushBox.IDLE, [[-16, -96, 28, 18], [-14, -74, 40, 42], [-14, -31, 40, 32]]]],

    // Crouch Turn
    ["crouch-turn-1",[[[356, 802, 53, 61],[26, 58]], PushBox.CROUCH, [[-7, -60, 24, 18], [-28, -46, 44, 24], [-28, -24, 44, 24]]]],
    ["crouch-turn-2",[[[424, 802, 52, 61],[27, 58]], PushBox.CROUCH, [[-7, -60, 24, 18], [-28, -46, 44, 24], [-28, -24, 44, 24]]]],
    ["crouch-turn-3",[[[486, 802, 53, 61],[29, 58]], PushBox.CROUCH, [[-26, -61, 24, 18], [-28, -46, 44, 24], [-28, -24, 44, 24]]]],

    // Light Punch
    ["light-punch-1",[[[3, 1152, 64, 91],[32, 88]], PushBox.IDLE, HurtBox.IDLE]],
    ["light-punch-2",[[[72, 1152, 92, 91],[32, 88]], PushBox.IDLE, HurtBox.IDLE, [11, -85, 50, 18]]],

    // Medium/Heavy Punch
    ["medium-punch-1",[[[517, 1149, 60, 94],[28, 91]], PushBox.IDLE, HurtBox.IDLE]],
    ["medium-punch-2",[[[650, 1148, 74, 95],[29, 92]], PushBox.IDLE, HurtBox.PUNCH]],
    ["medium-punch-3",[[[736, 1148, 108, 94],[24, 92]], PushBox.IDLE, HurtBox.PUNCH, [17, -85, 68, 14]]],

    // Heavy Punch
    ["heavy-punch-1",[[[736, 1148, 108, 94],[24, 92]], PushBox.IDLE, HurtBox.PUNCH, [17, -85, 76, 14]]],

    // Light/Medium Kick
    ["light-kick-1",[[[62, 1565, 66, 92],[46, 93]], PushBox.IDLE  , [[-33, -96, 30, 18], [-41, -79, 42, 38], [-32, -52, 44, 50]]]],
    ["light-kick-2",[[[143, 1565, 114, 92],[68, 93]], PushBox.IDLE, [[-65, -96, 30, 18], [-57, -79, 42, 38], [-32, -52, 44, 50]], [-17, -98, 66, 28]]],
    
    // Medium Kick
    ["medium-kick-1",[[[143, 1565, 114, 92],[68, 93]], PushBox.IDLE, [[-65, -96, 30, 18], [-57, -79, 42, 38], [-32, -52, 44, 50]], [-18, -98, 80, 28]]],

    // Heavy Kick
    ["heavy-kick-1",[[[683, 1571, 61, 90],[37, 87]], PushBox.IDLE, [[-41, -78, 20, 20], [-25, -78, 42, 42], [-11, -50, 42, 50]]]],
    ["heavy-kick-2",[[[763, 1567, 95, 94],[45, 91]], PushBox.IDLE, [[12, -90, 34, 34], [-25, -78, 42, 42], [-11, -50, 42, 50]], [15, -99, 40, 32]]],
    ["heavy-kick-3",[[[870, 1567, 120, 94],[42, 91]], PushBox.IDLE, [[13, -91, 62, 34], [-25, -78, 42, 42], [-11, -50, 42, 50]], [21, -97, 62, 24]]],
    ["heavy-kick-4",[[[1005, 1584, 101, 77],[39, 74]], PushBox.IDLE, [[-41, -78, 20, 20], [-25, -78, 42, 42], [-11, -50, 42, 50]]]],
    ["heavy-kick-5",[[[1147, 1580, 64, 81],[38, 78]], PushBox.IDLE, [[-41, -78, 20, 20], [-25, -78, 42, 42], [-11, -50, 42, 50]]]],

    // Hit Face
    ['hit-face-1', [[[325, 3275, 62, 91], [41, 88]], PushBox.IDLE, [[-25, -89, 20, 20], [-33, -74, 40, 46], [-30, -37, 40, 38]]]], 
    ['hit-face-2', [[[400, 3279, 68, 88], [47, 85]], PushBox.IDLE, [[-42, -88, 20, 20], [-46, -74, 40, 46], [-33, -37, 40, 38]]]], 
    ['hit-face-3', [[[484, 3279, 73, 88], [54, 85]], PushBox.IDLE, [[-52, -87, 20, 20], [-53, -71, 40, 46], [-33, -37, 40, 38]]]],
    ['hit-face-4', [[[575, 3274, 83, 93], [58, 90]], PushBox.IDLE, [[-57, -88, 20, 20], [-53, -71, 40, 46], [-33, -37, 40, 38]]]],

    // Hit Stomach
    ['hit-stomach-1', [[[1, 3279, 58, 85], [37, 83]], PushBox.IDLE, [[-15, -85, 28, 18], [-31, -69, 42, 42], [-30, -34, 42, 34]]]],   
    ['hit-stomach-2', [[[74, 3282, 66, 82], [39, 80]], PushBox.IDLE, [[-17, -82, 28, 18], [-33, -65, 38, 36], [-34, -34, 42, 34]]]], 
    ['hit-stomach-3', [[[149, 3287, 71, 78], [47, 75]], PushBox.IDLE, [[-17, -82, 28, 18], [-41, -59, 38, 30], [-34, -34, 42, 34]]]],
    ['hit-stomach-4', [[[231, 3293, 75, 72], [50, 69]], PushBox.IDLE, [[-28, -67, 28, 18], [-41, -59, 38, 30], [-40, -34, 42, 34]]]],

    // Stunned
    ['stun-1', [[[149, 3370, 77, 87], [28, 85]], PushBox.IDLE, [[8, -87, 28, 18], [-16, -75, 40, 46], [-26, -31, 40, 32]]]], 
    ['stun-2', [[[77, 3368, 65, 89], [28, 87]], PushBox.IDLE, [[-9, -89, 28, 18], [-23, -75, 40, 46], [-26, -31, 40, 32]]]], 
    ['stun-3', [[[1, 3367, 67, 90], [35, 88]], PushBox.IDLE, [[-22, -91, 28, 18], [-30, -72, 42, 40], [-26, -31, 40, 32]]]],

    // Hadouken
    ['special-1', [[[3, 2741, 74, 90], [28, 89]], PushBox.IDLE, HurtBox.IDLE]], 
    ['special-2', [[[91, 2747, 85, 83], [25, 83]], PushBox.IDLE, HurtBox.IDLE]], 
    ['special-3', [[[188, 2750, 90, 81], [25, 80]], PushBox.IDLE, HurtBox.IDLE]],
    ['special-4', [[[293, 2754, 106, 77], [23, 76]], PushBox.IDLE, [[38, -79, 26, 18], [21, -65, 40, 38], [-12, -30, 78, 30]]]],

    // Crouch Light Punch
    ["crouch-light-punch-1", [[[10, 1425, 69, 61], [25, 58]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-light-punch-2", [[[89, 1425, 95, 61], [25, 58]], PushBox.CROUCH, HurtBox.CROUCH, [12, -48, 58, 14]]],

    // Crouch Medium Punch
    ["crouch-medium-punch-1", [[[273, 1425, 64, 61], [25, 58]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-medium-punch-2", [[[347, 1425, 66, 61], [26, 58]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-medium-punch-3", [[[424, 1424, 92, 62], [26, 59]], PushBox.CROUCH, HurtBox.CROUCH, [12, -50, 54, 18]]],

    // Crouch Heavy Punch
    ["crouch-heavy-punch-1", [[[675, 1414, 60, 72], [23, 69]], PushBox.BEND, [[0, -70, 24, 18], [-18, -54, 46, 30], [-20, -24, 46, 24]]]],
    ["crouch-heavy-punch-2", [[[746, 1396, 73, 91], [27, 88]], PushBox.IDLE, [[0, -90, 24, 18], [-18, -74, 44, 40], [-26, -35, 50, 35]], [14, -88, 34, 38]]],
    ["crouch-heavy-punch-3", [[[835, 1360, 57, 126], [25, 123]], PushBox.IDLE, [[2, -98, 24, 18], [-14, -82, 42, 42], [-24, -41, 46, 41]], [8, -122, 28, 50]]],
    ["crouch-heavy-punch-4", [[[746, 1396, 73, 91], [27, 88]], PushBox.IDLE, [[0, -90, 24, 18], [-18, -74, 44, 40], [-26, -35, 50, 35]]]],

    // Crouch Light Kick
    ["crouch-light-kick-1", [[[5, 2015, 70, 64], [27, 61]], PushBox.CROUCH, [[2, -62, 24, 18], [-20, -46, 44, 24], [-24, -24, 60, 24]]]],
    ["crouch-light-kick-2", [[[84, 2015, 112, 64], [27, 61]], PushBox.CROUCH, [[-3, -62, 24, 18], [-20, -46, 44, 24], [-24, -24, 60, 24]], [26, -16, 58, 16]]],

    // Crouch Medium Kick
    ["crouch-medium-kick-1", [[[274, 2019, 97, 60], [26, 57]], PushBox.CROUCH, [[-10, -58, 24, 18], [-24, -44, 48, 22], [-24, -24, 66, 24]]]],
    ["crouch-medium-kick-2", [[[375, 2026, 146, 53], [50, 50]], PushBox.CROUCH, [[-22, -51, 24, 18], [-28, -38, 50, 18], [-36, -22, 80, 22]], [32, -18, 63, 16]]],

    // Crouch Heavy Kick
    ["crouch-heavy-kick-1", [[[785, 2018, 52, 60], [22, 57]], PushBox.CROUCH, [[-5, -58, 24, 18], [-18, -44, 42, 24], [-20, -24, 48, 24]]]],
    ["crouch-heavy-kick-2", [[[848, 2020, 121, 58], [41, 55]], PushBox.CROUCH, [[-4, -56, 24, 18], [-24, -42, 50, 22], [-24, -22, 66, 22]], [26, -22, 54, 20]]],
    ["crouch-heavy-kick-3", [[[978, 2019, 62, 59], [28, 56]], PushBox.CROUCH, [[-18, -57, 24, 18], [-22, -44, 42, 24], [-28, -24, 60, 24]]]],
    ["crouch-heavy-kick-4", [[[1049, 2019, 62, 59], [31, 56]], PushBox.CROUCH, [[-16, -58, 24, 18], [-14, -46, 44, 24], [-28, -24, 58, 24]]]],
    ["crouch-heavy-kick-5", [[[1123, 2017, 53, 61], [26, 58]], PushBox.CROUCH, [[-2, -60, 24, 18], [-20, -46, 44, 24], [-26, -24, 52, 24]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[741, 3303, 65, 64], [29, 61]], PushBox.CROUCH, [[-26, -62, 22, 18], [-28, -48, 42, 24], [-24, -24, 60, 24]]]],
    ["hit-crouch-2", [[[807, 3303, 68, 65], [37, 62]], PushBox.CROUCH, [[-35, -62, 22, 18], [-34, -48, 42, 24], [-24, -24, 54, 24]]]],
    ["hit-crouch-3", [[[882, 3298, 68, 70], [40, 67]], PushBox.CROUCH, [[-41, -62, 24, 18], [-36, -48, 44, 24], [-24, -24, 54, 24]]]],

    // Block
    ["block-stand", [[[1, 3179, 63, 92], [33, 89]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["block-stand-hit", [[[73, 3178, 64, 93], [33, 90]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["block-crouch", [[[228, 3211, 55, 61], [25, 58]], PushBox.CROUCH, HurtBox.BLOCK_CROUCH]],
    ["block-crouch-hit", [[[290, 3208, 58, 64], [28, 61]], PushBox.CROUCH, HurtBox.BLOCK_CROUCH]],

    // Shocked, by Blanka's Electric Thunder
    ["shocked", [[[1264, 3499, 85, 101], [49, 98]], PushBox.IDLE]],

    // Knockdown (no hurtboxes, a fighter who is down can't be hit)
    ["knockdown-1", [[[1, 3504, 82, 68], [36, 65]], PushBox.CROUCH]],
    ["knockdown-2", [[[84, 3460, 102, 45], [46, 50]], PushBox.CROUCH]],
    ["lying-1", [[[187, 3465, 78, 80], [40, 77]], PushBox.LYING]],
    ["lying-2", [[[585, 3555, 123, 41], [60, 38]], PushBox.LYING]],
    ["lying-3", [[[709, 3568, 128, 31], [62, 28]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[838, 3565, 94, 34], [46, 31]], PushBox.LYING]],
    ["get-up-2", [[[933, 3527, 57, 71], [28, 68]], PushBox.LYING]],
    ["get-up-3", [[[1020, 3484, 47, 115], [24, 112]], PushBox.LYING]],
    ["get-up-4", [[[1108, 3520, 80, 69], [40, 66]], PushBox.LYING]],
    ["get-up-5", [[[1208, 3493, 54, 77], [27, 74]], PushBox.CROUCH]],

    // Victory
    ["victory-1", [[[1, 3631, 53, 83], [27, 80]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-2", [[[71, 3625, 60, 89], [30, 86]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-3", [[[140, 3617, 60, 97], [30, 94]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-4", [[[207, 3601, 57, 113], [28, 110]], PushBox.IDLE, HurtBox.IDLE]],

    // Jump Light Punch
    ["jump-light-punch-1", [[[1, 1487, 52, 69], [26, 103]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-light-punch-2", [[[54, 1487, 81, 71], [26, 103]], PushBox.JUMP, HurtBox.JUMP_ATTACK, [10, -80, 46, 38]]],

    // Jump Medium/Heavy Punch
    ["jump-medium-punch-1", [[[189, 1487, 69, 77], [34, 103]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-medium-punch-2", [[[259, 1487, 88, 58], [34, 103]], PushBox.JUMP, HurtBox.JUMP_ATTACK, [12, -86, 46, 42]]],

    // Jump Light Kick
    ["jump-light-kick-1", [[[466, 2092, 61, 76], [30, 103]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-light-kick-2", [[[584, 2092, 77, 67], [34, 103]], PushBox.JUMP, HurtBox.JUMP_ATTACK, [0, -66, 44, 34]]],

    // Jump Medium Kick
    ["jump-medium-kick-1", [[[724, 2092, 63, 72], [30, 103]], PushBox.JUMP, HurtBox.JUMP_ATTACK]],
    ["jump-medium-kick-2", [[[788, 2092, 110, 58], [34, 103]], PushBox.JUMP, HurtBox.JUMP_ATTACK, [14, -72, 62, 36]]],

    // Jump Heavy Kick
    ["jump-heavy-kick-1", [[[199, 2080, 53, 94], [26, 106]], PushBox.JUMP, HurtBox.SPIN]],
    ["jump-heavy-kick-2", [[[253, 2084, 94, 103], [30, 104]], PushBox.JUMP, HurtBox.SPIN, [8, -70, 60, 36]]],
    ["jump-heavy-kick-3", [[[348, 2089, 58, 95], [28, 101]], PushBox.JUMP, HurtBox.SPIN]],

    // Shoryuken (no hurtboxes until after the take-off, and none for the feet while rising)
    ["shoryuken-1", [[[11, 2970, 62, 79], [30, 76]], PushBox.IDLE, []]],
    ["shoryuken-2", [[[86, 2961, 68, 89], [34, 86]], PushBox.IDLE, [], [8, -78, 38, 40]]],
    ["shoryuken-3", [[[155, 2923, 59, 125], [30, 122]], PushBox.JUMP, [], [0, -122, 40, 80]]],
    ["shoryuken-4", [[[217, 2835, 53, 119], [26, 122]], PushBox.JUMP, [[-14, -102, 26, 18], [-20, -86, 42, 40]], [-4, -122, 30, 50]]],
    ["shoryuken-5", [[[286, 2842, 49, 117], [24, 120]], PushBox.JUMP, [[-4, -100, 26, 18], [-20, -84, 42, 40], [-22, -46, 44, 36]]]],
    ["shoryuken-6", [[[348, 2952, 59, 98], [30, 106]], PushBox.JUMP, [[-10, -104, 22, 18], [-20, -88, 42, 42], [-20, -48, 42, 38]]]],

    // Tatsumaki
    ["tatsumaki-1", [[[1, 3072, 69, 104], [34, 101]], PushBox.IDLE, [[-14, -100, 24, 18], [-20, -84, 40, 42], [-18, -44, 42, 42]]]],
    ["tatsumaki-2", [[[71, 3064, 61, 83], [30, 103]], PushBox.JUMP, HurtBox.SPIN]],
    ["tatsumaki-3", [[[137, 3061, 49, 64], [25, 103]], PushBox.JUMP, HurtBox.SPIN]],
    ["tatsumaki-4", [[[199, 3056, 58, 74], [28, 103]], PushBox.JUMP, HurtBox.SPIN]],
    ["tatsumaki-spin-1", [[[302, 3051, 95, 100], [30, 103]], PushBox.JUMP, HurtBox.SPIN, [14, -72, 52, 24]]],
    ["tatsumaki-spin-2", [[[409, 3051, 56, 97], [28, 103]], PushBox.JUMP, HurtBox.SPIN]],
    ["tatsumaki-spin-3", [[[479, 3052, 95, 93], [65, 103]], PushBox.JUMP, HurtBox.SPIN, [-66, -72, 52, 24]]],
    ["tatsumaki-spin-4", [[[619, 3053, 58, 93], [28, 103]], PushBox.JUMP, HurtBox.SPIN]],
    ["tatsumaki-5", [[[692, 3053, 54, 100], [27, 103]], PushBox.JUMP, HurtBox.SPIN]],
    ["tatsumaki-6", [[[752, 3057, 53, 97], [26, 103]], PushBox.JUMP, HurtBox.SPIN]],

    // Throws (no hurtboxes, a throw can't be interrupted)
    ["throw-1", [[[1, 2650, 82, 90], [40, 87]], PushBox.IDLE]],
    ["throw-2", [[[91, 2648, 84, 92], [42, 89]], PushBox.IDLE]],
    ["throw-3", [[[182, 2655, 65, 85], [32, 82]], PushBox.IDLE]],
    ["throw-4", [[[248, 2663, 84, 76], [40, 73]], PushBox.IDLE]],
    ["throw-5", [[[346, 2679, 69, 60], [34, 57]], PushBox.IDLE]],
    ["roll-throw-1", [[[440, 2656, 71, 83], [34, 80]], PushBox.IDLE]],
    ["roll-throw-2", [[[866, 2664, 76, 63], [36, 60]], PushBox.IDLE]],
    ["roll-throw-3", [[[950, 2675, 116, 57], [50, 54]], PushBox.IDLE]],
    ["roll-throw-4", [[[1071, 2691, 95, 50], [40, 47]], PushBox.IDLE]],
    ["roll-throw-5", [[[1172, 2671, 74, 69], [36, 66]], PushBox.IDLE]],
    ["roll-1", [[[523, 2680, 89, 60], [34, 57]], PushBox.IDLE]],
    ["roll-2", [[[618, 2651, 75, 68], [34, 65]], PushBox.IDLE]],
    ["roll-3", [[[694, 2654, 89, 60], [44, 57]], PushBox.IDLE]],
    ["roll-4", [[[785, 2663, 75, 68], [36, 65]], PushBox.IDLE]],
  ]);

  animations = {
    [FighterState.IDLE]: [
      ["idle-1", 4],
      ["idle-2", 4],
      ["idle-3", 4],
      ["idle-4", 4],
      ["idle-3", 4],
      ["idle-2", 4],
    ],
    [FighterState.WALK_FORWARDS]: [
      ["forwards-1", 3],
      ["forwards-2", 6],
      ["forwards-3", 4],
      ["forwards-4", 4],
      ["forwards-5", 4],
      ["forwards-6", 6],
    ],
    [FighterState.WALK_BACKWARDS]: [
      ["backwards-1", 3],
      ["backwards-2", 6],
      ["backwards-3", 4],
      ["backwards-4", 4],
      ["backwards-5", 4],
      ["backwards-6", 6],
    ],
    [FighterState.JUMP_START]: [
      ["jump-land", 3],
      ["jump-land", FrameDelay.TRANSITION],
    ],
    [FighterState.JUMP_UP]: [
      ["jump-up-1", 8],
      ["jump-up-2", 8],
      ["jump-up-3", 8],
      ["jump-up-4", 8],
      ["jump-up-5", 8],
      ["jump-up-6", FrameDelay.TRANSITION],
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
      ["light-punch-1", 4],
      ["light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_PUNCH]: [
      ["medium-punch-1", 1],
      ["medium-punch-2", 2],
      ["medium-punch-3", 4],
      ["medium-punch-2", 3],
      ["medium-punch-1", 3],
      ["medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_PUNCH]: [
      ["medium-punch-1", 3],
      ["medium-punch-2", 2],
      ["heavy-punch-1", 6],
      ["medium-punch-2", 10],
      ["medium-punch-1", 12],
      ["medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.LIGHT_KICK]: [
      ["medium-punch-1", 3],
      ["light-kick-1", 3],
      ["light-kick-2", 8],
      ["light-kick-1", 4],
      ["medium-punch-1", 1],
      ["medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.MEDIUM_KICK]: [
      ["medium-punch-1", 5],
      ["light-kick-1", 6],
      ["medium-kick-1", 12],
      ["light-kick-1", 7],
      ["light-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HEAVY_KICK]: [
      ["heavy-kick-1", 2],
      ["heavy-kick-2", 4],
      ["heavy-kick-3", 8],
      ["heavy-kick-4", 10],
      ["heavy-kick-5", 7],
      ["heavy-kick-5", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_LIGHT]: [
      ["hit-face-1", FIGHTER_HURT_DELAY],
      ["hit-face-1", 3],
      ["hit-face-2", 8],
      ["hit-face-2", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_MEDIUM]: [
      ["hit-face-1", FIGHTER_HURT_DELAY],
      ["hit-face-1", 3],
      ["hit-face-2", 4],
      ["hit-face-3", 9],
      ["hit-face-3", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_HEAD_HEAVY]: [
      ["hit-face-3", FIGHTER_HURT_DELAY],
      ["hit-face-3", 7],
      ["hit-face-4", 4],
      ["stun-3", 9],
      ["stun-3", FrameDelay.TRANSITION],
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
      ["hit-stomach-3", 4],
      ["hit-stomach-4", 4],
      ["stun-3", 9],
      ["stun-3", FrameDelay.TRANSITION],
    ],
    [FighterState.SPECIAL_1]: [
      ["special-1", 2],
      ["special-2", 8],
      ["special-3", 2],
      ["special-4", 40],
      ["special-4", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_LIGHT_PUNCH]: [
      ["crouch-light-punch-1", 2],
      ["crouch-light-punch-2", 4],
      ["crouch-light-punch-1", 4],
      ["crouch-light-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_MEDIUM_PUNCH]: [
      ["crouch-medium-punch-1", 2],
      ["crouch-medium-punch-2", 2],
      ["crouch-medium-punch-3", 5],
      ["crouch-medium-punch-2", 4],
      ["crouch-medium-punch-1", 4],
      ["crouch-medium-punch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_PUNCH]: [
      ["crouch-heavy-punch-1", 4],
      ["crouch-heavy-punch-2", 4],
      ["crouch-heavy-punch-3", 9],
      ["crouch-heavy-punch-4", 8],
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
      ["crouch-light-kick-1", 2],
      ["crouch-medium-kick-1", 3],
      ["crouch-medium-kick-2", 7],
      ["crouch-medium-kick-1", 6],
      ["crouch-light-kick-1", 4],
      ["crouch-light-kick-1", FrameDelay.TRANSITION],
    ],
    [FighterState.CROUCH_HEAVY_KICK]: [
      ["crouch-light-kick-1", 2],
      ["crouch-heavy-kick-1", 3],
      ["crouch-heavy-kick-2", 7],
      ["crouch-heavy-kick-3", 7],
      ["crouch-heavy-kick-4", 7],
      ["crouch-heavy-kick-5", 5],
      ["crouch-heavy-kick-5", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_LIGHT]: [
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-1", 11],
      ["hit-crouch-1", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_MEDIUM]: [
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-1", 7],
      ["hit-crouch-2", 9],
      ["hit-crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.HURT_CROUCH_HEAVY]: [
      ["hit-crouch-2", FIGHTER_HURT_DELAY],
      ["hit-crouch-2", 4],
      ["hit-crouch-3", 11],
      ["hit-crouch-2", 5],
      ["hit-crouch-2", FrameDelay.TRANSITION],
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
      ["lying-1", 5],
      ["lying-2", 5],
      ["lying-3", 25],
      ["lying-3", FrameDelay.TRANSITION],
    ],
    [FighterState.GET_UP]: [
      ["get-up-1", 6],
      ["get-up-2", 5],
      ["get-up-3", 5],
      ["get-up-4", 5],
      ["get-up-5", 5],
      ["get-up-5", FrameDelay.TRANSITION],
    ],
    [FighterState.VICTORY]: [
      ["victory-1", 6],
      ["victory-2", 6],
      ["victory-3", 6],
      ["victory-4", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_PUNCH]: [
      ["jump-light-punch-1", 3],
      ["jump-light-punch-2", 24],
      ["jump-light-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_PUNCH]: [
      ["jump-medium-punch-1", 4],
      ["jump-medium-punch-2", 16],
      ["jump-medium-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_PUNCH]: [
      ["jump-medium-punch-1", 6],
      ["jump-medium-punch-2", 12],
      ["jump-medium-punch-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_LIGHT_KICK]: [
      ["jump-light-kick-1", 3],
      ["jump-light-kick-2", 24],
      ["jump-light-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_MEDIUM_KICK]: [
      ["jump-medium-kick-1", 4],
      ["jump-medium-kick-2", 16],
      ["jump-medium-kick-1", FrameDelay.FREEZE],
    ],
    [FighterState.JUMP_HEAVY_KICK]: [
      ["jump-heavy-kick-1", 6],
      ["jump-heavy-kick-2", 12],
      ["jump-heavy-kick-3", FrameDelay.FREEZE],
    ],
    [FighterState.SHORYUKEN]: [
      ["shoryuken-1", 2],
      ["shoryuken-2", 2],
      ["shoryuken-3", 6],
      ["shoryuken-4", 12],
      ["shoryuken-5", 8],
      ["shoryuken-6", FrameDelay.FREEZE],
    ],
    [FighterState.TATSUMAKI]: [
      ["tatsumaki-1", 3],
      ["tatsumaki-2", 2],
      ["tatsumaki-3", 2],
      ["tatsumaki-4", 2],
      ["tatsumaki-spin-1", 3],
      ["tatsumaki-spin-2", 3],
      ["tatsumaki-spin-3", 3],
      ["tatsumaki-spin-4", 3],
      ["tatsumaki-5", 5],
      ["tatsumaki-6", FrameDelay.FREEZE],
    ],
    [FighterState.AIR_TATSUMAKI]: [
      ["tatsumaki-3", 2],
      ["tatsumaki-4", 2],
      ["tatsumaki-spin-1", 3],
      ["tatsumaki-spin-2", 3],
      ["tatsumaki-spin-3", 3],
      ["tatsumaki-spin-4", 3],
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
      ["roll-throw-1", 8],
      ["roll-1", 5],
      ["roll-2", 5],
      ["roll-3", 5],
      ["roll-4", 5],
      ["roll-throw-2", 7],
      ["roll-throw-3", 14],
      ["roll-throw-4", 8],
      ["roll-throw-5", 8],
      ["roll-throw-5", FrameDelay.TRANSITION],
    ],
    [FighterState.THROWN]: [
      ["hit-stomach-2", FrameDelay.FREEZE],
      ["hit-stomach-3", FrameDelay.FREEZE],
      ["lying-1", FrameDelay.FREEZE],
      ["knockdown-2", FrameDelay.FREEZE],
      ["knockdown-1", FrameDelay.FREEZE],
    ],
    [FighterState.TOSSED]: [
      ["lying-1", 6],
      ["knockdown-2", FrameDelay.FREEZE],
    ],
  };

  throwHolds = {
    [FighterState.THROW_FORWARD]: [
      { frame: 0, x: 44, y: 0, facing: -1 },
      { frame: 1, x: 28, y: -24, facing: -1 },
      { frame: 2, x: 2, y: -44, facing: 1 },
      { frame: 3, x: -42, y: -38, facing: 1 },
    ],
    [FighterState.THROW_BACKWARD]: [
      { frame: 0, x: 42, y: 0, facing: -1 },
      { frame: 1, x: 22, y: -34, facing: -1, velocity: -130 },
      { frame: 2, x: -18, y: -26, facing: 1, velocity: -130 },
      { frame: 3, x: -34, y: -6, facing: 1, velocity: -130 },
      { frame: 4, x: 30, y: -6, facing: -1, velocity: -130 },
      { frame: 3, x: 2, y: -52, facing: 1 },
    ],
  };

  initialVelocity = {
    x: {
      [FighterState.WALK_FORWARDS]: 3 * 60,
      [FighterState.WALK_BACKWARDS]: -(2 * 60),
      [FighterState.JUMP_FORWARDS]: 48 * 3 + 12 * 2,
      [FighterState.JUMP_BACKWARDS]: -(45 * 4 + 15 * 3),
    },
    jump: -420,
  };
}
