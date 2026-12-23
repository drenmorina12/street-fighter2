import { FighterState, FrameDelay } from "../../constants/fighter.js";
import { FRAME_TIME } from "../../constants/game.js";
import { drawFrame } from "../../utils/context.js";

// A fighter that only plays animations, for the menus
export class FighterPreview {
  state = FighterState.IDLE;
  animationFrame = 0;
  animationTimer = undefined;

  constructor(fighter, x, floorY, direction) {
    this.fighter = fighter;
    this.image = fighter.image; // Can be another costume
    this.x = x;
    this.floorY = floorY;
    this.direction = direction;
  }

  play(state) {
    this.state = state;
    this.animationFrame = 0;
    this.animationTimer = undefined;
  }

  update(time) {
    const animation = this.fighter.animations[this.state];
    const [, delay] = animation[this.animationFrame];

    this.animationTimer ??= time.previous;
    if (
      delay === FrameDelay.FREEZE ||
      delay === FrameDelay.TRANSITION ||
      time.previous < this.animationTimer + delay * FRAME_TIME
    ) {
      return;
    }

    this.animationFrame = (this.animationFrame + 1) % animation.length;
    this.animationTimer = time.previous;
  }

  draw(ctx) {
    const { animations, frames, facesLeft } = this.fighter;
    const [frameKey] = animations[this.state][this.animationFrame];
    const [[frame, [originX, originY], isMirrored = facesLeft]] =
      frames.get(frameKey);
    const drawOriginX = isMirrored ? originX - frame[2] : originX;

    drawFrame(
      ctx,
      this.image,
      frame,
      this.x - drawOriginX * this.direction,
      this.floorY - originY,
      isMirrored ? -this.direction : this.direction
    );
  }
}
