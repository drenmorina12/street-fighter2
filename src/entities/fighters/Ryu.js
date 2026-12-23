import { Fighter } from "./Fighter.js";
import {
  FighterState,
  PushBox,
  FrameDelay,
  HurtBox,
  FIGHTER_HURT_DELAY,
  SpecialMoveDirection,
  SpecialMoveButton,
} from "../../constants/fighter.js";
import { playSound } from "../../engine/soundHandler.js";
import { Fireball } from "./special/Fireball.js";
import { Control } from "../../constants/control.js";

export class Ryu extends Fighter {
  image = document.querySelector('img[alt="ryu"]');
  voiceHadouken = document.querySelector("audio#sound-ryu-voice-hadouken");

  // prettier-ignore
  frames = new Map([
    // Idle
    ["idle-1",[[[75, 14, 60, 89],[34, 86]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-2",[[[7, 14, 59, 90],[33, 87]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-3",[[[277, 11, 58, 92],[32, 89]], PushBox.IDLE, HurtBox.IDLE]],
    ["idle-4",[[[211, 10, 55, 93],[31, 90]], PushBox.IDLE, HurtBox.IDLE]],

    // Move Forwards
    ["forwards-1",[[[9, 136, 53, 83  ],[27, 81]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-2",[[[78, 131, 60, 89 ],[35, 86]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-3",[[[152, 128, 64, 92],[35, 89]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-4",[[[229, 130, 63, 90],[29, 89]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-5",[[[307, 128, 54, 91],[25, 89]], PushBox.IDLE, HurtBox.FORWARDS]],
    ["forwards-6",[[[371, 128, 50, 89],[25, 86]], PushBox.IDLE, HurtBox.FORWARDS]],

    // Move Backwards
    ["backwards-1",[[[777, 128, 61, 87],[35, 85]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-2",[[[430, 124, 59, 90],[36, 87]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-3",[[[495, 124, 57, 90],[36, 88]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-4",[[[559, 124, 58, 90],[38, 89]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-5",[[[631, 125, 58, 91],[36, 88]], PushBox.IDLE, HurtBox.BACKWARDS]],
    ["backwards-6",[[[707, 126, 57, 89],[36, 87]], PushBox.IDLE, HurtBox.BACKWARDS]],

    // Jump Up
    ["jump-up-1",[[[67, 244, 56, 104 ],[32, 107]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-2",[[[138, 233, 50, 89 ],[25, 103]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-3",[[[197, 233, 54, 77 ],[25, 103]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-4",[[[259, 240, 48, 70 ],[28, 101]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-5",[[[319, 234, 48, 89 ],[25, 106]], PushBox.JUMP, HurtBox.JUMP]],
    ["jump-up-6",[[[375, 244, 55, 109],[31, 113]], PushBox.JUMP, HurtBox.JUMP]],
    
    // Jump Forwards/Backwards
    ["jump-roll-1",[[[375, 224, 55, 127],[25, 120]], PushBox.JUMP, [[-11, -106, 24, 16], [-26, -90, 40, 42], [-26, -31, 40, 32]]]], 
    ["jump-roll-2",[[[442, 261, 61, 78],[22, 90]], PushBox.JUMP, [[17, -90, 24, 16], [-14, -91, 40, 42], [-22, -66, 38, 18]]]],
    ["jump-roll-3",[[[507, 259, 104, 42],[61, 76]], PushBox.JUMP, [[22, -51, 24, 16], [-14, -81, 40, 42], [-22, -66, 38, 18]]]],
    ["jump-roll-4",[[[617, 240, 53, 82],[42, 111]], PushBox.JUMP, [[-39, -46, 24, 16], [-30, -88, 40, 42], [-34, -118, 44, 48]]]],
    ["jump-roll-5",[[[676, 257, 122, 44],[71, 81]], PushBox.JUMP, [[-72, -56, 24, 16], [-54, -77, 52, 40], [-14, -82, 48, 34]]]],
    ["jump-roll-6",[[[804, 258, 71, 87],[53, 98]], PushBox.JUMP, [[-55, -100, 24, 16], [-48, -87, 44, 38], [-22, -66, 38, 18]]]],
    ["jump-roll-7",[[[882, 261, 55, 109],[31, 113]], PushBox.JUMP, HurtBox.JUMP]],

    // Jump first/last frame
    ['jump-land', [[[7, 268, 55, 85], [29, 83]], PushBox.IDLE, HurtBox.IDLE]],

    // Crouch
    ["crouch-1",[[[551, 21, 53, 83],[27, 81]], PushBox.IDLE, HurtBox.IDLE]],
    ["crouch-2",[[[611, 36, 57, 69],[25, 66]], PushBox.BEND, HurtBox.BEND]],
    ["crouch-3",[[[679, 44, 61, 61],[25, 58]], PushBox.CROUCH, HurtBox.CROUCH]],

    // Stand Turn
    ["idle-turn-1",[[[348, 8, 54, 95],[29, 92]], PushBox.IDLE, [[-10, -89, 28, 18], [-14, -74, 40, 42], [-14, -31, 40, 32]]]],
    ["idle-turn-2",[[[414, 6, 58, 97],[30, 94]], PushBox.IDLE, [[-16, -96, 28, 18], [-14, -74, 40, 42], [-14, -31, 40, 32]]]],
    ["idle-turn-3",[[[486, 10, 54, 94],[27, 90]], PushBox.IDLE, [[-16, -96, 28, 18], [-14, -74, 40, 42], [-14, -31, 40, 32]]]],

    // Crouch Turn
    ["crouch-turn-1",[[[751, 46, 53, 61],[26, 58]], PushBox.CROUCH, [[-7, -60, 24, 18], [-28, -46, 44, 24], [-28, -24, 44, 24]]]],
    ["crouch-turn-2",[[[816, 46, 52, 61],[27, 58]], PushBox.CROUCH, [[-7, -60, 24, 18], [-28, -46, 44, 24], [-28, -24, 44, 24]]]],
    ["crouch-turn-3",[[[878, 46, 53, 61],[29, 58]], PushBox.CROUCH, [[-26, -61, 24, 18], [-28, -46, 44, 24], [-28, -24, 44, 24]]]],

    // Light Punch
    ["light-punch-1",[[[9, 365, 64, 91],[32, 88]], PushBox.IDLE, HurtBox.IDLE]],
    ["light-punch-2",[[[98, 365, 92, 91],[32, 88]], PushBox.IDLE, HurtBox.IDLE, [11, -85, 50, 18]]],

    // Medium/Heavy Punch
    ["medium-punch-1",[[[6, 466, 60, 94],[29, 92]], PushBox.IDLE, HurtBox.IDLE]],
    ["medium-punch-2",[[[86, 465, 74, 95],[29, 92]], PushBox.IDLE, HurtBox.PUNCH]],
    ["medium-punch-3",[[[175, 465, 108, 94],[24, 92]], PushBox.IDLE, HurtBox.PUNCH, [17, -85, 68, 14]]],

    // Heavy Punch
    ["heavy-punch-1",[[[175, 465, 108, 94],[24, 92]], PushBox.IDLE, HurtBox.PUNCH, [17, -85, 76, 14]]],

    // Light/Medium Kick
    ["light-kick-1",[[[87, 923, 66, 92],[46, 93]], PushBox.IDLE, [[-33, -96, 30, 18], [-41, -79, 42, 38], [-32, -52, 44, 50]]]],
    ["light-kick-2",[[[162, 922, 114, 94],[68, 95]], PushBox.IDLE, [[-65, -96, 30, 18], [-57, -79, 42, 38], [-32, -52, 44, 50]],[-17, -98, 66, 28]]],

    // Medium Kick
    ["medium-kick-1",[[[162, 922, 114, 94],[68, 95]], PushBox.IDLE, [[-65, -96, 30, 18], [-57, -79, 42, 38], [-32, -52, 44, 50]], [-18, -98, 80, 28]]],

    // Heavy Kick
    ["heavy-kick-1",[[[5, 1196, 61, 90],[37, 87]], PushBox.IDLE, [[-41, -78, 20, 20], [-25, -78, 42, 42], [-11, -50, 42, 50]]]],
    ["heavy-kick-2",[[[72, 1192, 94, 94],[44, 91]], PushBox.IDLE, [[12, -90, 34, 34], [-25, -78, 42, 42], [-11, -50, 42, 50]], [15, -99, 40, 32]]],
    ["heavy-kick-3",[[[176, 1191, 120, 94],[42, 91]], PushBox.IDLE, [[13, -91, 62, 34], [-25, -78, 42, 42], [-11, -50, 42, 50]], [21, -97, 62, 24]]],
    ["heavy-kick-4",[[[306, 1208, 101, 77],[39, 74]], PushBox.IDLE, [[-41, -78, 20, 20], [-25, -78, 42, 42], [-11, -50, 42, 50]]]],
    ["heavy-kick-5",[[[418, 1204, 64, 81],[38, 78]], PushBox.IDLE, [[-41, -78, 20, 20], [-25, -78, 42, 42], [-11, -50, 42, 50]]]],

    // Hit Face
    ['hit-face-1', [[[169, 2152, 62, 90], [41, 87]], PushBox.IDLE, [[-25, -89, 20, 20], [-33, -74, 40, 46], [-30, -37, 40, 38]]]], 
    ['hit-face-2', [[[238, 2153, 68, 89], [47, 86]], PushBox.IDLE, [[-42, -88, 20, 20], [-46, -74, 40, 46], [-33, -37, 40, 38]]]], 
    ['hit-face-3', [[[314, 2153, 72, 88], [53, 85]], PushBox.IDLE, [[-52, -87, 20, 20], [-53, -71, 40, 46], [-33, -37, 40, 38]]]],
    // ['hit-face-4', [[[1031, 2257, 81, 93], [56, 90]], PushBox.IDLE, [[-57, -88, 20, 20], [-53, -71, 40, 46], [-33, -37, 40, 38]]]],

    // Hit Stomach
    ['hit-stomach-1', [[[397, 2157, 58, 85], [37, 83]], PushBox.IDLE, [[-15, -85, 28, 18], [-31, -69, 42, 42], [-30, -34, 42, 34]]]],   
    ['hit-stomach-2', [[[470, 2160, 66, 82], [41, 80]], PushBox.IDLE, [[-17, -82, 28, 18], [-33, -65, 38, 36], [-34, -34, 42, 34]]]], 
    ['hit-stomach-3', [[[544, 2167, 68, 79], [40, 81]], PushBox.IDLE, [[-17, -82, 28, 18], [-41, -59, 38, 30], [-34, -34, 42, 34]]]],
    // ['hit-stomach-4', [[[936, 2280, 75, 72], [50, 69]], PushBox.IDLE, [[-28, -67, 28, 18], [-41, -59, 38, 30], [-40, -34, 42, 34]]]],

    // Stunned
    ['stun-1', [[[7, 2047, 77, 87], [28, 85]], PushBox.IDLE, [[8, -87, 28, 18], [-16, -75, 40, 46], [-26, -31, 40, 32]]]], 
    ['stun-2', [[[93, 2045, 65, 89], [28, 87]], PushBox.IDLE, [[-9, -89, 28, 18], [-23, -75, 40, 46], [-26, -31, 40, 32]]]], 
    ['stun-3', [[[170, 2044, 67, 90], [35, 88]], PushBox.IDLE, [[-22, -91, 28, 18], [-30, -72, 42, 40], [-26, -31, 40, 32]]]],

    // Hadouken
    ['special-1', [[[16, 1790, 74, 90], [28, 89]], PushBox.IDLE, HurtBox.IDLE]], 
    ['special-2', [[[111, 1796, 85, 84], [25, 83]], PushBox.IDLE, HurtBox.IDLE]], 
    ['special-3', [[[209, 1798, 90, 83], [25, 82]], PushBox.IDLE, HurtBox.IDLE]],
    ['special-4', [[[314, 1804, 106, 77], [23, 76]], PushBox.IDLE, [[38, -79, 26, 18], [21, -65, 40, 38], [-12, -30, 78, 30]]]],

    // Crouch Light Punch
    ["crouch-light-punch-1", [[[507, 398, 69, 61], [25, 58]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-light-punch-2", [[[590, 400, 95, 61], [25, 58]], PushBox.CROUCH, HurtBox.CROUCH, [12, -48, 58, 14]]],

    // Crouch Medium Punch
    ["crouch-medium-punch-1", [[[247, 584, 64, 61], [25, 58]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-medium-punch-2", [[[318, 587, 66, 61], [26, 58]], PushBox.CROUCH, HurtBox.CROUCH]],
    ["crouch-medium-punch-3", [[[394, 586, 92, 62], [26, 59]], PushBox.CROUCH, HurtBox.CROUCH, [12, -50, 54, 18]]],

    // Crouch Heavy Punch
    ["crouch-heavy-punch-1", [[[11, 834, 60, 72], [23, 69]], PushBox.BEND, [[0, -70, 24, 18], [-18, -54, 46, 30], [-20, -24, 46, 24]]]],
    ["crouch-heavy-punch-2", [[[83, 816, 73, 91], [27, 88]], PushBox.IDLE, [[0, -90, 24, 18], [-18, -74, 44, 40], [-26, -35, 50, 35]], [14, -88, 34, 38]]],
    ["crouch-heavy-punch-3", [[[167, 781, 57, 126], [25, 123]], PushBox.IDLE, [[2, -98, 24, 18], [-14, -82, 42, 42], [-24, -41, 46, 41]], [8, -122, 28, 50]]],
    ["crouch-heavy-punch-4", [[[83, 816, 73, 91], [27, 88]], PushBox.IDLE, [[0, -90, 24, 18], [-18, -74, 44, 40], [-26, -35, 50, 35]]]],

    // Crouch Light Kick
    ["crouch-light-kick-1", [[[895, 953, 70, 64], [27, 61]], PushBox.CROUCH, [[2, -62, 24, 18], [-20, -46, 44, 24], [-24, -24, 60, 24]]]],
    ["crouch-light-kick-2", [[[977, 953, 112, 64], [27, 61]], PushBox.CROUCH, [[-3, -62, 24, 18], [-20, -46, 44, 24], [-24, -24, 60, 24]], [26, -16, 58, 16]]],

    // Crouch Medium Kick
    ["crouch-medium-kick-1", [[[1022, 1075, 97, 60], [26, 57]], PushBox.CROUCH, [[-10, -58, 24, 18], [-24, -44, 48, 22], [-24, -24, 66, 24]]]],
    ["crouch-medium-kick-2", [[[1135, 1083, 145, 53], [50, 50]], PushBox.CROUCH, [[-22, -51, 24, 18], [-28, -38, 50, 18], [-36, -22, 80, 22]], [32, -18, 63, 16]]],

    // Crouch Heavy Kick
    ["crouch-heavy-kick-1", [[[1425, 1222, 52, 60], [22, 57]], PushBox.CROUCH, [[-5, -58, 24, 18], [-18, -44, 42, 24], [-20, -24, 48, 24]]]],
    ["crouch-heavy-kick-2", [[[1487, 1224, 121, 58], [41, 55]], PushBox.CROUCH, [[-4, -56, 24, 18], [-24, -42, 50, 22], [-24, -22, 66, 22]], [26, -22, 54, 20]]],
    ["crouch-heavy-kick-3", [[[1612, 1227, 62, 57], [28, 54]], PushBox.CROUCH, [[-18, -57, 24, 18], [-22, -44, 42, 24], [-28, -24, 60, 24]]]],
    ["crouch-heavy-kick-4", [[[1682, 1225, 62, 59], [31, 56]], PushBox.CROUCH, [[-16, -58, 24, 18], [-14, -46, 44, 24], [-28, -24, 58, 24]]]],
    ["crouch-heavy-kick-5", [[[751, 46, 53, 61], [26, 58]], PushBox.CROUCH, [[-2, -60, 24, 18], [-20, -46, 44, 24], [-26, -24, 52, 24]]]],

    // Hit Crouching
    ["hit-crouch-1", [[[14, 2175, 65, 65], [29, 62]], PushBox.CROUCH, [[-26, -62, 22, 18], [-28, -48, 42, 24], [-24, -24, 60, 24]]]],
    ["hit-crouch-2", [[[88, 2176, 67, 65], [37, 62]], PushBox.CROUCH, [[-35, -62, 22, 18], [-34, -48, 42, 24], [-24, -24, 54, 24]]]],

    // Block (no block sprites on this sheet, so these reuse other guard poses)
    ["block-stand", [[[6, 466, 60, 94], [29, 92]], PushBox.IDLE, HurtBox.IDLE]],
    ["block-stand-hit", [[[551, 21, 53, 83], [27, 81]], PushBox.IDLE, HurtBox.IDLE]],
    ["block-crouch", [[[751, 46, 53, 61], [26, 58]], PushBox.CROUCH, HurtBox.BLOCK_CROUCH]],
    ["block-crouch-hit", [[[816, 46, 52, 61], [27, 58]], PushBox.CROUCH, HurtBox.BLOCK_CROUCH]],

    // Knockdown (no hurtboxes, a fighter who is down can't be hit)
    ["knockdown-1", [[[636, 2164, 82, 77], [36, 74]], PushBox.CROUCH]],
    ["knockdown-2", [[[726, 2197, 102, 45], [46, 50]], PushBox.CROUCH]],
    ["lying-1", [[[828, 2164, 78, 80], [40, 77]], PushBox.LYING]],
    ["lying-2", [[[457, 2315, 123, 41], [60, 38]], PushBox.LYING]],
    ["lying-3", [[[1040, 2217, 128, 31], [62, 28]], PushBox.LYING]],

    // Get Up
    ["get-up-1", [[[1174, 2220, 93, 34], [46, 31]], PushBox.LYING]],
    ["get-up-2", [[[1280, 2184, 57, 70], [28, 67]], PushBox.LYING]],
    ["get-up-3", [[[1348, 2143, 47, 115], [24, 112]], PushBox.LYING]],
    ["get-up-4", [[[1422, 2184, 80, 69], [40, 66]], PushBox.LYING]],
    ["get-up-5", [[[1535, 2181, 54, 77], [27, 74]], PushBox.CROUCH]],

    // Victory
    ["victory-1", [[[79, 1919, 54, 95], [27, 92]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-2", [[[149, 1920, 54, 95], [27, 92]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-3", [[[221, 1921, 54, 95], [27, 92]], PushBox.IDLE, HurtBox.IDLE]],
    ["victory-4", [[[292, 1921, 54, 96], [27, 93]], PushBox.IDLE, HurtBox.IDLE]],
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
      ["hit-face-3", 11], // Changed from 7 to 11 to make up for missing hit-face-4
      // ["hit-face-4", 4],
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
      ["hit-stomach-3", 8], // Changed from 4 to 8 to make up for missing hit-face-4
      // ["hit-stomach-4", 4],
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
      ["hit-crouch-1", FIGHTER_HURT_DELAY],
      ["hit-crouch-1", 4],
      ["hit-crouch-2", 16],
      ["hit-crouch-2", FrameDelay.TRANSITION],
    ],
    [FighterState.BLOCK_STAND]: [["block-stand", FrameDelay.FREEZE]],
    [FighterState.BLOCK_CROUCH]: [["block-crouch", FrameDelay.FREEZE]],
    [FighterState.BLOCK_STAND_HIT]: [["block-stand-hit", FrameDelay.FREEZE]],
    [FighterState.BLOCK_CROUCH_HIT]: [["block-crouch-hit", FrameDelay.FREEZE]],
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
      ["victory-1", 8],
      ["victory-2", 8],
      ["victory-3", 8],
      ["victory-4", 8],
      ["victory-3", 8],
      ["victory-2", 8],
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

  specialMoves = [
    {
      state: FighterState.SPECIAL_1,
      sequence: [
        SpecialMoveDirection.DOWN,
        // SpecialMoveDirection.BACKWARD,
        SpecialMoveDirection.FORWARD,
        SpecialMoveButton.ANY_PUNCH,
      ],
      cursor: 0,
    },
  ];

  gravity = 1000;

  fireball = { fired: false, strength: undefined };

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    this.states[FighterState.SPECIAL_1] = {
      init: this.handleHadoukenInit.bind(this),
      update: this.handleHadoukenState.bind(this),
      shadow: [1.6, 1, 22, 0],
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.IDLE_TURN,
        FighterState.CROUCH,
        FighterState.CROUCH_DOWN,
        FighterState.CROUCH_UP,
        FighterState.CROUCH_TURN,
        FighterState.CROUCH_LIGHT_PUNCH,
        FighterState.CROUCH_MEDIUM_PUNCH,
        FighterState.CROUCH_HEAVY_PUNCH,
        FighterState.SPECIAL_1,
      ],
    };
    this.states[FighterState.IDLE].validFrom.push(FighterState.SPECIAL_1);
  }

  handleHadoukenInit(_, strength) {
    this.resetVelocities();
    playSound(this.voiceHadouken);
    this.fireball = { fired: false, strength };
  }

  handleHadoukenState(time) {
    if (!this.fireball.fired && this.animationFrame === 3) {
      this.fireball.fired = true;
      this.entityList.add.call(
        this.entityList,
        Fireball,
        time,
        this,
        this.fireball.strength
      );
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }
}
