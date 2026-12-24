import { MatchPhase, RoundEnd } from "../../constants/match.js";
import { playSound } from "../../engine/soundHandler.js";
import { drawFrame } from "../../utils/context.js";
import { Breakable } from "./shared/Breakable.js";
import { Elephant } from "./shared/Elephant.js";
import { SkewedFloor } from "./shared/SkewedFloor.js";
import { getFloorSpeed, getLayerX } from "./shared/parallax.js";

const FLOOR_Y = 176;
const WALL_X = -384;
const TRUMPET_VOLUME = 0.12;

// Where the others stand. The ones at the back are part of the wall
const MIDDLE_FLOOR_Y = 194;
const FRONT_FLOOR_Y = 214;

export class DhalsimStage {
  image = document.querySelector('img[alt="dhalsim-stage"]');
  music = document.querySelector("audio#theme-dhalsim");
  trumpet = document.querySelector("audio#sound-elephant");
  floor = new SkewedFloor(this.image, [8, 192, 896, 80]);
  wall = [8, 8, 768, 176];
  hasTrumpeted = false;

  // From the back to the front, on the left and on the right
  // prettier-ignore
  elephants = [
    {
      x: WALL_X + 191, y: 78, floorY: FLOOR_Y, restTime: 6100,
      frames: [[[8, 280, 114, 84], 0, 0], [[130, 280, 114, 84], 0, 0], [[252, 280, 114, 84], 0, 0]],
    },
    {
      x: WALL_X + 463, y: 78, floorY: FLOOR_Y, restTime: 8300,
      frames: [[[374, 280, 114, 84], 0, 0], [[496, 280, 114, 84], 0, 0], [[618, 280, 114, 84], 0, 0]],
    },
    {
      x: -384, y: MIDDLE_FLOOR_Y - 121, floorY: MIDDLE_FLOOR_Y, restTime: 7300,
      frames: [[[11, 413, 205, 123], 0, 0], [[307, 413, 261, 123], 0, 0], [[603, 411, 269, 125], 0, -2]],
    },
    {
      x: 179, y: MIDDLE_FLOOR_Y - 121, floorY: MIDDLE_FLOOR_Y, restTime: 5200,
      frames: [[[88, 581, 205, 123], 0, 0], [[328, 581, 261, 123], -56, 0], [[616, 579, 269, 125], -64, -2]],
    },
    {
      x: -382, y: FRONT_FLOOR_Y - 165, floorY: FRONT_FLOOR_Y, restTime: 9700,
      frames: [[[8, 757, 128, 171], 0, 0], [[208, 772, 190, 164], 0, -1]],
    },
    {
      x: 254, y: FRONT_FLOOR_Y - 165, floorY: FRONT_FLOOR_Y, restTime: 11900,
      frames: [[[403, 757, 128, 171], 0, 0], [[541, 772, 190, 164], -62, -1]],
    },
  ].map((elephant) => new Elephant(this.image, elephant));

  // Nothing is left of a broken vase but its pieces
  // prettier-ignore
  vases = [
    { x: -214, sheetX: 808, width: 31, height: 29 },
    { x: 214, sheetX: 848, width: 32, height: 32 },
  ].map(
    ({ x, sheetX, width, height }) =>
      new Breakable(this.image, {
        x,
        y: 206,
        frames: [[sheetX, 712, width, height], [0, 0, width, 0]],
        pieces: [
          [[sheetX, 712, 16, 12], -80, -210],
          [[sheetX + 16, 712, width - 16, 12], 70, -240],
          [[sheetX, 724, 12, height - 12], -50, -130],
          [[sheetX + 12, 724, 10, height - 12], 10, -170],
          [[sheetX + 22, 724, width - 22, height - 12], 60, -120],
        ],
        material: "glass",
      })
  );

  // All of them trumpet when someone is knocked out
  updateTrumpet(time, match) {
    const isKo =
      match?.phase === MatchPhase.ROUND_OVER &&
      match.roundEnd !== RoundEnd.TIME_OVER;

    if (isKo && !this.hasTrumpeted) {
      for (const elephant of this.elephants) {
        elephant.raiseTrunk(time);
      }
      playSound(this.trumpet, TRUMPET_VOLUME);
    }
    this.hasTrumpeted = isKo;
  }

  update(time, battle) {
    this.updateTrumpet(time, battle.match);
    for (const elephant of this.elephants) {
      elephant.update(time);
    }
    for (const vase of this.vases) {
      vase.update(time, battle);
    }
  }

  drawBackground(ctx, camera) {
    drawFrame(
      ctx,
      this.image,
      this.wall,
      getLayerX(camera, WALL_X, getFloorSpeed(FLOOR_Y)),
      -camera.position.y
    );
    this.floor.draw(ctx, camera, FLOOR_Y);
    for (const elephant of this.elephants) {
      elephant.draw(ctx, camera);
    }
    for (const vase of this.vases) {
      vase.draw(ctx, camera);
    }
  }

  drawForeground() {}
}
