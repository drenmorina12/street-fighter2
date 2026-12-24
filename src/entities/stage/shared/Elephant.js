import { drawFrame } from "../../../utils/context.js";
import { getFloorSpeed, getLayerX } from "./parallax.js";

const TRUNK_STEP_TIME = 130; // Between two frames (ms)
const RAISED_TIME = 1100;

// Raises its trunk every now and then.
// - x, y: where the corner of its first frame goes. The x is the distance to the
//   middle of the stage
// - floorY: where it stands, that decides how fast it scrolls
// - frames: [frame, offsetX, offsetY], from a lowered to a raised trunk
// - restTime: how long the trunk stays down in between (ms)
export class Elephant {
  frameIndex = 0;
  stepTimer = 0;
  raiseTimer = undefined;
  lowerTimer = 0;

  constructor(image, { x, y, floorY, frames, restTime }) {
    this.image = image;
    this.x = x;
    this.y = y;
    this.frames = frames;
    this.restTime = restTime;
    this.speed = getFloorSpeed(floorY);
  }

  raiseTrunk(time) {
    this.lowerTimer = time.previous + RAISED_TIME;
    this.raiseTimer = this.lowerTimer + this.restTime;
  }

  update(time) {
    this.raiseTimer ??= time.previous + this.restTime;
    if (time.previous >= this.raiseTimer) {
      this.raiseTrunk(time);
    }

    const target = time.previous < this.lowerTimer ? this.frames.length - 1 : 0;
    if (this.frameIndex !== target && time.previous >= this.stepTimer) {
      this.frameIndex += Math.sign(target - this.frameIndex);
      this.stepTimer = time.previous + TRUNK_STEP_TIME;
    }
  }

  draw(ctx, camera) {
    const [frame, offsetX, offsetY] = this.frames[this.frameIndex];

    drawFrame(
      ctx,
      this.image,
      frame,
      getLayerX(camera, this.x + offsetX, this.speed),
      this.y + offsetY - camera.position.y
    );
  }
}
