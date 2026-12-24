import { SCREEN_WIDTH } from "../../../constants/game.js";
import { FLOOR_DEPTH, getCameraDistance, getFloorSpeed } from "./parallax.js";

// A floor as it looks from the middle of the stage. It scrolls faster towards
// the bottom
export class SkewedFloor {
  constructor(image, dimensions) {
    this.image = image;
    this.dimensions = dimensions;
  }

  draw(ctx, camera, y) {
    const [sourceX, sourceY, sourceWidth, sourceHeight] = this.dimensions;
    const distance = getCameraDistance(camera);

    ctx.save();
    ctx.setTransform(
      1,
      0,
      -distance * FLOOR_DEPTH,
      1,
      (SCREEN_WIDTH - sourceWidth) / 2 - distance * getFloorSpeed(y),
      y - camera.position.y
    );
    ctx.drawImage(
      this.image,
      sourceX,
      sourceY,
      sourceWidth,
      sourceHeight,
      0,
      0,
      sourceWidth,
      sourceHeight
    );
    ctx.restore();
  }
}
