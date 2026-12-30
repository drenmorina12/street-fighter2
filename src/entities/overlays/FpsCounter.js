import { SCREEN_WIDTH } from "../../constants/game.js";
import { settings } from "../../state/settings.js";

const COUNT_TIME = 500;

// The game's own time always moves on in equal steps, so this counts how often
// the game really gets drawn
export class FpsCounter {
  fps = undefined; // Until it has been counted once
  drawCount = 0;
  countStart = performance.now();

  update() {}

  countDraw() {
    const timePassed = performance.now() - this.countStart;

    this.drawCount += 1;
    if (timePassed < COUNT_TIME) {
      return;
    }

    this.fps = Math.round((this.drawCount * 1000) / timePassed);
    this.drawCount = 0;
    this.countStart += timePassed;
  }

  draw(ctx) {
    this.countDraw();

    if (!settings.showFps || this.fps === undefined) {
      return;
    }

    ctx.font = "14px Arial";
    ctx.fillStyle = "#00FF00";
    ctx.textAlign = "right";
    ctx.fillText(`FPS: ${this.fps}`, SCREEN_WIDTH - 2, ctx.canvas.height - 2);
  }
}
