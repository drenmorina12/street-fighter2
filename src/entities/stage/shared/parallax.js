import { SCREEN_WIDTH } from "../../../constants/game.js";
import {
  STAGE_FLOOR,
  STAGE_MID_POINT,
  STAGE_PADDING,
} from "../../../constants/stage.js";

const CENTER_X = SCREEN_WIDTH / 2;

// How much slower the floor scrolls with every pixel away from the fighters
export const FLOOR_DEPTH = 1 / 112;

// Where the fighters stand, the floor scrolls as fast as they do
export const getFloorSpeed = (y) => 1 + (y - STAGE_FLOOR) * FLOOR_DEPTH;

// How far the camera is from the middle of the stage
export const getCameraDistance = (camera) =>
  camera.position.x - (STAGE_PADDING + STAGE_MID_POINT - CENTER_X);

// Where something is on the screen. Its x is the distance to the middle, as
// seen from there
export const getLayerX = (camera, x, speed) =>
  Math.floor(CENTER_X + x - getCameraDistance(camera) * speed);
