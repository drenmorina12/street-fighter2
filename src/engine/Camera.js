import { SCREEN_WIDTH } from "../constants/game.js";
import {
  SCROLL_BOUNDRY,
  SCROLL_SPEED,
  STAGE_FLOOR,
  STAGE_HEIGHT,
  STAGE_PADDING,
  STAGE_WIDTH,
} from "../constants/stage.js";

export class Camera {
  constructor(x, y, fighters) {
    this.position = { x, y };
    this.fighters = fighters;
  }

  update(time, ctx) {
    const previousX = this.position.x;

    this.position.y =
      -6 +
      Math.floor(
        Math.min(this.fighters[1].position.y, this.fighters[0].position.y) / 10
      );

    const lowX = Math.min(
      this.fighters[1].position.x,
      this.fighters[0].position.x
    );
    const highX = Math.max(
      this.fighters[1].position.x,
      this.fighters[0].position.x
    );

    if (highX - lowX > SCREEN_WIDTH - SCROLL_BOUNDRY * 2) {
      const midPoint = (highX - lowX) / 2;
      this.position.x = lowX + midPoint - SCREEN_WIDTH / 2;
    } else {
      for (const fighter of this.fighters) {
        if (fighter.position.x < this.position.x + SCROLL_BOUNDRY) {
          this.position.x = fighter.position.x - SCROLL_BOUNDRY;
        } else if (
          fighter.position.x >
          this.position.x + SCREEN_WIDTH - SCROLL_BOUNDRY
        ) {
          this.position.x = fighter.position.x - SCREEN_WIDTH + SCROLL_BOUNDRY;
        }
      }
    }

    if (this.position.x < STAGE_PADDING) {
      this.position.x = STAGE_PADDING;
    }
    if (this.position.x > STAGE_WIDTH + STAGE_PADDING - SCREEN_WIDTH) {
      this.position.x = STAGE_WIDTH + STAGE_PADDING - SCREEN_WIDTH;
    }

    // Throws and teleports can move a fighter far away at once
    const maxStep = SCROLL_SPEED * time.secondsPassed;
    this.position.x = Math.max(
      previousX - maxStep,
      Math.min(previousX + maxStep, this.position.x)
    );

    if (this.position.y < 0) {
      this.position.y = 0;
    }
    if (this.position.y > STAGE_HEIGHT - ctx.canvas.height) {
      this.position.y = STAGE_HEIGHT - ctx.canvas.height;
    }
  }
}
