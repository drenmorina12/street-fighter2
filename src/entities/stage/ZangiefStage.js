import { drawFrame } from "../../utils/context.js";
import { BackgroundAnimation } from "./shared/BackgroundAnimation.js";
import { Breakable } from "./shared/Breakable.js";
import { SkewedFloor } from "./shared/SkewedFloor.js";
import { getFloorSpeed, getLayerX } from "./shared/parallax.js";

const FLOOR_Y = 176;

const WALL_Y = -24;
const WALL_SPEED = 0.5;

// The scaffold with the crowd and the fence. Its supports and the pile of chain
// go on at the top of the floor
const SCAFFOLD_X = -384;

const WINCH_FLOOR_Y = 188;

// This one is so close that it's in front of the fighters. Only its end can be
// seen, on the far left, so it doesn't hide a fight in the corner
const FRONT_FENCE_X = -858;
const FRONT_FENCE_Y = 134;
const FRONT_FENCE_SPEED = 1.5;

export class ZangiefStage {
  image = document.querySelector('img[alt="zangief-stage"]');
  music = document.querySelector("audio#theme-zangief");
  floor = new SkewedFloor(this.image, [8, 264, 896, 74]);

  // prettier-ignore
  frames = new Map([
    ["wall", [8, 8, 768, 256]],
    ["scaffold", [8, 392, 768, 176]],
    ["winch", [848, 10, 112, 238]],
    ["front-fence", [8, 584, 428, 109]],
  ]);

  crowd = new BackgroundAnimation(
    this.image,
    [
      [448, 584, 128, 160],
      [584, 584, 128, 160],
      [720, 584, 128, 160],
    ].entries(),
    [
      [0, 260],
      [1, 130],
      [2, 260],
      [1, 130],
    ]
  );

  // It flies off in one piece
  extinguisher = new Breakable(this.image, {
    x: -122,
    y: 194,
    frames: [
      [968, 256, 16, 32],
      [0, 0, 16, 0],
    ],
    pieces: [[[968, 256, 16, 32], -90, -260]],
    material: "metal",
  });

  update(time, battle) {
    this.crowd.update(time);
    this.extinguisher.update(time, battle);
  }

  drawFrame(ctx, camera, frameKey, x, y, speed) {
    drawFrame(
      ctx,
      this.image,
      this.frames.get(frameKey),
      getLayerX(camera, x, speed),
      y - camera.position.y
    );
  }

  drawScaffold(ctx, camera) {
    const speed = getFloorSpeed(FLOOR_Y);

    this.drawFrame(ctx, camera, "scaffold", SCAFFOLD_X, 0, speed);
    this.crowd.draw(
      ctx,
      getLayerX(camera, SCAFFOLD_X, speed) + 112,
      16 - camera.position.y
    );
  }

  drawBackground(ctx, camera) {
    this.drawFrame(ctx, camera, "wall", -384, WALL_Y, WALL_SPEED);
    this.drawScaffold(ctx, camera);
    this.floor.draw(ctx, camera, FLOOR_Y);
    this.drawFrame(
      ctx,
      camera,
      "winch",
      190,
      WINCH_FLOOR_Y - 238,
      getFloorSpeed(WINCH_FLOOR_Y)
    );
    this.extinguisher.draw(ctx, camera);
  }

  drawForeground(ctx, camera) {
    this.drawFrame(
      ctx,
      camera,
      "front-fence",
      FRONT_FENCE_X,
      FRONT_FENCE_Y,
      FRONT_FENCE_SPEED
    );
  }
}
