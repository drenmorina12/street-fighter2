import {
  FireballState,
  tigerShotVelocity,
} from "../../../constants/fireball.js";
import { Fireball } from "./Fireball.js";

// prettier-ignore
const getFrames = (hitBox) => new Map([
  ["tiger-shot-1", [[[3, 2698, 38, 32], [20, 16]], hitBox]],
  ["tiger-shot-2", [[[53, 2699, 26, 30], [8, 15]], hitBox]],
  ["tiger-shot-3", [[[86, 2704, 26, 20], [8, 10]], hitBox]],

  ["tiger-shot-collide-1", [[[117, 2700, 15, 25], [0, 14]], [0, 0, 0, 0]]],
  ["tiger-shot-collide-2", [[[133, 2699, 28, 28], [14, 15]], [0, 0, 0, 0]]],
  ["tiger-shot-collide-3", [[[166, 2698, 16, 32], [4, 16]], [0, 0, 0, 0]]],
]);

const animations = {
  [FireballState.ACTIVE]: [
    ["tiger-shot-1", 2],
    ["tiger-shot-2", 2],
    ["tiger-shot-1", 2],
    ["tiger-shot-3", 2],
  ],
  [FireballState.COLLIDED]: [
    ["tiger-shot-collide-1", 7],
    ["tiger-shot-collide-2", 7],
    ["tiger-shot-collide-3", 7],
  ],
};

const tigerShot = {
  imageName: "sagat",
  facesLeft: true,
  frames: getFrames([-14, -9, 32, 20]),
  animations,
  spawnOffset: { x: 92, y: -77 },
  velocity: tigerShotVelocity,
};

const lowTigerShot = {
  ...tigerShot,
  frames: getFrames([-14, -14, 32, 24]),
  spawnOffset: { x: 104, y: -38 },
};

export class TigerShot extends Fireball {
  constructor(args, time, entityList, type = tigerShot) {
    super(args, time, entityList, type);
  }
}

export class LowTigerShot extends TigerShot {
  constructor(args, time, entityList) {
    super(args, time, entityList, lowTigerShot);
  }
}
