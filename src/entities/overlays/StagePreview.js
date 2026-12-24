import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../../constants/game.js";
import { STAGE_MID_POINT, STAGE_PADDING } from "../../constants/stage.js";
import { createStage } from "../stage/index.js";

const CENTER_CAMERA_X = STAGE_PADDING + STAGE_MID_POINT - SCREEN_WIDTH / 2;
const CAMERA_Y = 15; // As high as it is in a fight
const PAN_DURATION = 12000; // From one end to the other and back (ms)

// A small stage for the menus, seen by a camera that goes from side to side
export class StagePreview {
  camera = { position: { x: CENTER_CAMERA_X, y: CAMERA_Y } };
  startTime = undefined;

  constructor(stageId) {
    this.stage = createStage(stageId);

    this.canvas = document.createElement("canvas");
    this.canvas.width = SCREEN_WIDTH;
    this.canvas.height = SCREEN_HEIGHT;
    this.ctx = this.canvas.getContext("2d");
    this.ctx.imageSmoothingEnabled = false;
  }

  update(time) {
    this.startTime ??= time.previous;
    const angle =
      ((time.previous - this.startTime) / PAN_DURATION) * 2 * Math.PI;

    this.camera.position.x =
      CENTER_CAMERA_X + (CENTER_CAMERA_X - STAGE_PADDING) * Math.sin(angle);
    this.stage.update(time, { fighters: [], camera: this.camera });
  }

  draw(ctx, x, y, width, height) {
    this.stage.drawBackground(this.ctx, this.camera);
    this.stage.drawForeground(this.ctx, this.camera);

    ctx.save();
    ctx.imageSmoothingEnabled = true; // It's drawn a lot smaller
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(this.canvas, x, y, width, height);
    ctx.restore();
  }
}
