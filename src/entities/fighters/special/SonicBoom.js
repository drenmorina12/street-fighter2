import { FireballState, sonicBoomVelocity } from "../../../constants/fireball.js";
import { Fireball } from "./Fireball.js";

// prettier-ignore
const frames = new Map([
  ["sonic-boom-1", [[[32, 5286, 60, 10], [30, 9]], [-22, -11, 46, 22]]],
  ["sonic-boom-2", [[[106, 5286, 63, 18], [31, 9]], [-22, -11, 46, 22]]],
  ["sonic-boom-3", [[[189, 5294, 60, 10], [30, 1]], [-22, -11, 46, 22]]],
  ["sonic-boom-4", [[[266, 5286, 63, 18], [31, 9]], [-22, -11, 46, 22]]],

  ["sonic-boom-collide-1", [[[370, 5280, 26, 20], [13, 10]], [0, 0, 0, 0]]],
  ["sonic-boom-collide-2", [[[420, 5276, 15, 25], [9, 13]], [0, 0, 0, 0]]],
  ["sonic-boom-collide-3", [[[452, 5275, 28, 28], [26, 14]], [0, 0, 0, 0]]],
]);

const animations = {
  [FireballState.ACTIVE]: [
    ["sonic-boom-1", 2],
    ["sonic-boom-2", 2],
    ["sonic-boom-3", 2],
    ["sonic-boom-4", 2],
  ],
  [FireballState.COLLIDED]: [
    ["sonic-boom-collide-1", 9],
    ["sonic-boom-collide-2", 5],
    ["sonic-boom-collide-3", 9],
  ],
};

export class SonicBoom extends Fireball {
  constructor(args, time, entityList) {
    super(args, time, entityList, {
      imageName: "guile",
      frames,
      animations,
      spawnOffset: { x: 70, y: -60 },
      velocity: sonicBoomVelocity,
    });
  }
}
