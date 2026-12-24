import { SCREEN_WIDTH } from "../../constants/game.js";
import { drawFrame } from "../../utils/context.js";
import { BirdFlock } from "./shared/BirdFlock.js";
import { Breakable } from "./shared/Breakable.js";
import { SkewedFloor } from "./shared/SkewedFloor.js";
import { getFloorSpeed, getLayerX } from "./shared/parallax.js";

const ROOF_Y = 112; // Of the far one, the castle stands behind it
const ROOF_COLOR = "#111111"; // Under the far roof
const FLOOR_Y = 192;
const FLOOR_EDGE_Y = 228;
const FLOOR_COLOR = "#222222"; // Next to the floor

export class RyuStage {
  image = document.querySelector('img[alt="ryu-stage"]');
  music = document.querySelector("audio#theme-ryu");
  floor = new SkewedFloor(this.image, [8, 461, 896, 36]);

  // prettier-ignore
  frames = new Map([
    ["sky", [9, 10, 512, 144]],
    ["castle", [105, 224, 139, 76]],
    ["far-roof", [277, 166, 544, 212]],
    ["far-roof-end", [837, 206, 32, 16]],
    ["floor-edge", [8, 505, 895, 12]],

    // The near roof. The castle and the far roof are in between on the sheet
    ["near-roof-1", [8, 245, 97, 208]],
    ["near-roof-2", [105, 301, 172, 152]],
    ["near-roof-3", [277, 379, 128, 74]],
    ["near-roof-4", [536, 405, 144, 48]],
  ]);

  birds = new BirdFlock(
    this.image,
    Array.from({ length: 8 }, (_, index) => [832 + index * 24, 248, 24, 12])
  );

  signs = [-314, 314].map(
    (x) =>
      new Breakable(this.image, {
        x,
        y: 203,
        frames: [
          [815, 333, 35, 103],
          [866, 366, 35, 69],
        ],
        pieces: [
          [[917, 366, 16, 26], -90, -230],
          [[917, 393, 23, 29], -40, -170],
          [[938, 366, 24, 41], 70, -250],
          [[938, 407, 24, 28], 50, -140],
        ],
      })
  );

  update(time, battle) {
    this.birds.update(time);
    for (const sign of this.signs) {
      sign.update(time, battle);
    }
  }

  drawFrame(ctx, frameKey, x, y) {
    drawFrame(ctx, this.image, this.frames.get(frameKey), x, y);
  }

  drawSky(ctx, camera) {
    const x = getLayerX(camera, -256, 1 / 3);
    const y = -camera.position.y;

    this.drawFrame(ctx, "sky", x, y);
    this.birds.draw(ctx, x + 330, y + 96);
    this.drawFrame(ctx, "castle", getLayerX(camera, -40, 0.4), y + ROOF_Y - 76);
  }

  drawFarRoof(ctx, camera) {
    const x = getLayerX(camera, -288, 0.5);
    const y = ROOF_Y - camera.position.y;

    ctx.fillStyle = ROOF_COLOR;
    ctx.fillRect(x + 480, y + 14, 96, FLOOR_Y - ROOF_Y - 14);
    this.drawFrame(ctx, "far-roof-end", x, y);
    this.drawFrame(ctx, "far-roof", x + 32, y - 116);
  }

  drawNearRoof(ctx, camera) {
    const x = getLayerX(camera, -336, 0.75);
    const y = FLOOR_Y - camera.position.y;

    this.drawFrame(ctx, "near-roof-1", x, y - 208);
    this.drawFrame(ctx, "near-roof-2", x + 97, y - 152);
    this.drawFrame(ctx, "near-roof-3", x + 269, y - 74);
    this.drawFrame(ctx, "near-roof-4", x + 528, y - 48);
  }

  drawFloor(ctx, camera) {
    ctx.fillStyle = FLOOR_COLOR;
    ctx.fillRect(
      0,
      FLOOR_Y - camera.position.y,
      SCREEN_WIDTH,
      FLOOR_EDGE_Y - FLOOR_Y
    );
    this.floor.draw(ctx, camera, FLOOR_Y);
    this.drawFrame(
      ctx,
      "floor-edge",
      getLayerX(camera, -448, getFloorSpeed(FLOOR_EDGE_Y)),
      FLOOR_EDGE_Y - camera.position.y
    );
  }

  drawBackground(ctx, camera) {
    this.drawSky(ctx, camera);
    this.drawFarRoof(ctx, camera);
    this.drawNearRoof(ctx, camera);
    this.drawFloor(ctx, camera);
    for (const sign of this.signs) {
      sign.draw(ctx, camera);
    }
  }

  drawForeground() {}
}
