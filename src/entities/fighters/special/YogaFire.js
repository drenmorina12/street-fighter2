import {
  FireballState,
  yogaFireVelocity,
} from "../../../constants/fireball.js";
import { Fireball } from "./Fireball.js";

const HIT_BOX = [-18, -9, 38, 18];

// prettier-ignore
const frames = new Map([
  ["yoga-fire-1", [[[27, 4462, 44, 20], [24, 10]], HIT_BOX]],
  ["yoga-fire-2", [[[95, 4462, 43, 20], [23, 10]], HIT_BOX]],
  ["yoga-fire-3", [[[160, 4462, 44, 20], [24, 10]], HIT_BOX]],
  ["yoga-fire-4", [[[241, 4463, 40, 19], [20, 9]], HIT_BOX]],
  ["yoga-fire-5", [[[312, 4462, 44, 20], [24, 10]], HIT_BOX]],
  ["yoga-fire-6", [[[390, 4462, 43, 20], [23, 10]], HIT_BOX]],
  ["yoga-fire-7", [[[463, 4462, 44, 20], [24, 10]], HIT_BOX]],
  ["yoga-fire-8", [[[535, 4462, 40, 19], [20, 9]], HIT_BOX]],

  ["yoga-fire-collide-1", [[[615, 4461, 26, 20], [6, 10]], [0, 0, 0, 0]]],
  ["yoga-fire-collide-2", [[[690, 4457, 15, 25], [-2, 13]], [0, 0, 0, 0]]],
  ["yoga-fire-collide-3", [[[769, 4456, 15, 27], [-3, 14]], [0, 0, 0, 0]]],
]);

const animations = {
  [FireballState.ACTIVE]: [
    ["yoga-fire-1", 3],
    ["yoga-fire-2", 3],
    ["yoga-fire-3", 3],
    ["yoga-fire-4", 3],
    ["yoga-fire-5", 3],
    ["yoga-fire-6", 3],
    ["yoga-fire-7", 3],
    ["yoga-fire-8", 3],
  ],
  [FireballState.COLLIDED]: [
    ["yoga-fire-collide-1", 5],
    ["yoga-fire-collide-2", 6],
    ["yoga-fire-collide-3", 8],
  ],
};

const yogaFire = {
  imageName: "dhalsim",
  frames,
  animations,
  spawnOffset: { x: 82, y: -52 },
  velocity: yogaFireVelocity,
};

export class YogaFire extends Fireball {
  constructor(args, time, entityList) {
    super(args, time, entityList, yogaFire);
  }
}
