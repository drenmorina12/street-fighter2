import { drawFrame } from "../../utils/context.js";
import { BackgroundAnimation } from "./shared/BackgroundAnimation.js";
import { Breakable } from "./shared/Breakable.js";
import { SkewedFloor } from "./shared/SkewedFloor.js";
import { getFloorSpeed, getLayerX } from "./shared/parallax.js";

const BACKGROUND_Y = -24;
const FLOOR_Y = 176;

// The wheels and the shadow of the plane are part of the floor. Down to here it
// doesn't skew, so they stay below the plane
const PLANE_FLOOR_Y = 192;
const PLANE_Y = FLOOR_Y - 112;

export class GuileStage {
  image = document.querySelector('img[alt="guile-stage"]');
  music = document.querySelector("audio#theme-guile");
  floor = new SkewedFloor(this.image, [8, 200, 1024, 48]);

  // prettier-ignore
  frames = new Map([
    ["background", [8, 256, 768, 224]],
    ["plane", [8, 72, 1024, 128]],
    ["plane-fin", [936, 271, 87, 65]],
    ["plane-cockpit", [921, 348, 99, 12]],
    ["fence", [8, 489, 203, 119]],

    // The couple on the railing
    ["railing-top", [224, 544, 48, 16]],
    ["railing-end", [336, 552, 16, 64]],

    // The man on the box
    ["box", [360, 568, 32, 40]],

    // The standing couple
    ["standing-man", [592, 520, 40, 96]],

    // The blond man
    ["blond-man", [480, 536, 40, 80]],
  ]);

  // prettier-ignore
  animations = {
    railingMan: this.createAnimation(
      [[224, 480, 48, 56], [280, 480, 48, 56], [336, 488, 48, 56]],
      [[0, 1400], [1, 120], [2, 300], [1, 120], [2, 300], [1, 120], [2, 300], [1, 120]]
    ),
    railingWoman: this.createAnimation(
      [[224, 568, 48, 48], [280, 568, 48, 48]],
      [[0, 420], [1, 420]]
    ),
    boxManArm: this.createAnimation(
      [[392, 488, 24, 40], [424, 488, 24, 40], [456, 488, 24, 40]],
      [[0, 900], [1, 110], [2, 220], [1, 110], [2, 220], [1, 110]]
    ),
    boxMan: this.createAnimation(
      [[400, 536, 32, 80], [440, 536, 32, 80]],
      [[0, 1100], [1, 700]]
    ),
    standingWoman: this.createAnimation(
      [[488, 480, 24, 48], [520, 480, 24, 48], [552, 480, 24, 48]],
      [[0, 1000], [1, 120], [2, 260], [1, 120], [2, 260], [1, 120]]
    ),
    standingWomanLegs: this.createAnimation(
      [[672, 512, 32, 48], [672, 568, 32, 48]],
      [[0, 500], [1, 500]]
    ),
    standingManArm: this.createAnimation(
      [[640, 528, 24, 16], [640, 552, 24, 16], [640, 576, 24, 16]],
      [[0, 1300], [1, 130], [2, 400], [1, 130]]
    ),
    blondManLegs: this.createAnimation(
      [[528, 560, 24, 56], [560, 560, 24, 56]],
      [[0, 650], [1, 650]]
    ),
  };

  // Everyone is put together from parts: a frame or an animation, and where it
  // goes. The x of a group is the distance to the middle of the stage
  // prettier-ignore
  groups = [
    {
      x: -338, y: 88, height: 112,
      parts: [
        ["railingMan", 0, -8], ["railing-top", 0, 48], ["railingWoman", 0, 64],
        ["railing-end", 48, 48],
      ],
    },
    {
      x: -236, y: 120, height: 80,
      parts: [["boxManArm", 0, 0], ["box", -8, 40], ["boxMan", 24, 0]],
    },
    {
      x: 110, y: 104, height: 96,
      parts: [
        ["standing-man", 0, 0], ["standingWoman", 40, 0],
        ["standingManArm", 8, 32], ["standingWomanLegs", 32, 48],
      ],
    },
    {
      x: 196, y: 120, height: 80,
      parts: [["blond-man", 0, 0], ["blondManLegs", 40, 24]],
    },
  ];

  crate = new Breakable(this.image, {
    x: 312,
    y: 206,
    frames: [
      [784, 256, 96, 80],
      [784, 345, 96, 79],
      [784, 432, 96, 48],
    ],
    pieces: [
      [[888, 392, 16, 16], -110, -240],
      [[888, 420, 16, 9], -50, -300],
      [[890, 441, 11, 13], 40, -290],
      [[889, 464, 15, 16], 90, -220],
    ],
  });

  createAnimation(frames, animation) {
    return new BackgroundAnimation(this.image, frames.entries(), animation);
  }

  update(time, battle) {
    for (const animation of Object.values(this.animations)) {
      animation.update(time);
    }
    this.crate.update(time, battle);
  }

  drawFrame(ctx, frameKey, x, y) {
    drawFrame(ctx, this.image, this.frames.get(frameKey), x, y);
  }

  drawPlane(ctx, camera) {
    const x = getLayerX(camera, -512, getFloorSpeed(PLANE_FLOOR_Y));
    const y = PLANE_Y - camera.position.y;

    this.drawFrame(ctx, "plane", x, y);
    this.drawFrame(ctx, "plane-fin", x + 678, y - 58);
    this.drawFrame(ctx, "plane-cockpit", x + 409, y - 7);
  }

  drawGroup(ctx, camera, { x, y, height, parts }) {
    const groupX = getLayerX(camera, x, getFloorSpeed(y + height));

    for (const [key, partX, partY] of parts) {
      const position = [groupX + partX, y + partY - camera.position.y];

      if (this.animations[key]) {
        this.animations[key].draw(ctx, ...position);
      } else {
        this.drawFrame(ctx, key, ...position);
      }
    }
  }

  drawBackground(ctx, camera) {
    this.drawFrame(
      ctx,
      "background",
      getLayerX(camera, -384, 1 / 3),
      BACKGROUND_Y - camera.position.y
    );
    this.drawPlane(ctx, camera);
    this.floor.draw(ctx, camera, PLANE_FLOOR_Y);
    this.drawFrame(
      ctx,
      "fence",
      getLayerX(camera, -360, getFloorSpeed(PLANE_FLOOR_Y)),
      PLANE_FLOOR_Y - 119 - camera.position.y
    );
    for (const group of this.groups) {
      this.drawGroup(ctx, camera, group);
    }
    this.crate.draw(ctx, camera);
  }

  drawForeground() {}
}
