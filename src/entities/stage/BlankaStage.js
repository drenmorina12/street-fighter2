import { drawFrame } from "../../utils/context.js";
import { BackgroundAnimation } from "./shared/BackgroundAnimation.js";
import { SkewedFloor } from "./shared/SkewedFloor.js";
import { getFloorSpeed, getLayerX } from "./shared/parallax.js";

const FLOOR_Y = 192;

// The hut on the water, behind the pier
const HUT_X = -432;
const HUT_Y = FLOOR_Y - 170;
const HUT_SPEED = 0.6;

// The village is the tree, the near hut and everyone around them. They are one
// picture on the sheet: this is the middle of the stage and the top of the world
const VILLAGE_X = 656;
const VILLAGE_Y = 264;
const VILLAGE_SPEED = getFloorSpeed(FLOOR_Y + 4);

// The posts along both edges of the pier. At the back there are only some, the
// tree and the near hut hide the others
const BACK_POSTS = [-260, -168];
const FRONT_POSTS = [-400, -240, -80, 80, 240, 400];
const FRONT_POSTS_Y = 214;

export class BlankaStage {
  image = document.querySelector('img[alt="blanka-stage"]');
  music = document.querySelector("audio#theme-blanka");
  floor = new SkewedFloor(this.image, [8, 192, 896, 48]);

  // prettier-ignore
  frames = new Map([
    ["sky", [8, 264, 512, 160]],
    ["hut", [8, 14, 768, 170]],
    ["fish", [973, 8, 35, 128]],
    ["post", [961, 144, 16, 32]],
  ]);

  // The village without the people who move. Every piece stays where it is on
  // the sheet, unless it has another position
  // prettier-ignore
  villagePieces = [
    [[528, 424, 32, 42]], // The legs of the man with the small fish
    [[560, 264, 160, 202]], // The tree
    [[720, 448, 32, 18]], // The legs of the men next to it
    [[772, 264, 236, 128]], // The roof
    [[880, 392, 128, 74]], // The wall
    [[944, 456, 32, 4], 976, 456], // Its end is too short on the sheet
    [[762, 392, 14, 74]], // The railing
    [[776, 432, 24, 34]], // The legs of the photographer
    [[800, 392, 17, 74]], // One half of the man at the pole
    [[817, 424, 39, 42]], // His legs and the sitting man

    // The pole and the railing continue behind the people
    [[830, 392, 18, 13]], [[841, 405, 7, 19]], [[830, 419, 11, 5]],
    [[844, 415, 7, 4], 825, 415], [[844, 415, 7, 4], 848, 415],
    [[844, 415, 7, 4], 851, 415], [[844, 415, 7, 4], 873, 415],
    [[830, 391, 13, 14], 831, 405],
  ];

  // prettier-ignore
  animations = {
    windowMan: this.createAnimation(
      [[784, 8, 40, 24], [832, 8, 40, 24]],
      [[0, 450], [1, 450]]
    ),
    windowPair: this.createAnimation(
      [[880, 8, 32, 24], [920, 8, 32, 24]],
      [[0, 900], [1, 250], [0, 250], [1, 250]]
    ),
    otherWindowPair: this.createAnimation(
      [[880, 8, 32, 24], [920, 8, 32, 24]],
      [[1, 700], [0, 700]]
    ),
    fishMan: this.createAnimation(
      [[912, 136, 32, 48], [920, 80, 32, 48], [880, 80, 32, 48]],
      [[0, 1000], [1, 80], [2, 260], [1, 80], [0, 160], [1, 80], [2, 260], [1, 80]]
    ),
    strawHatMan: this.createAnimation(
      [[912, 200, 32, 56], [951, 200, 32, 56]],
      [[0, 550], [1, 550]]
    ),
    photographer: this.createAnimation(
      [[992, 146, 24, 22], [992, 178, 24, 22], [992, 210, 24, 22]],
      [[0, 2800], [1, 60], [2, 100], [1, 60]]
    ),
    poleMan: this.createAnimation(
      [[904, 40, 24, 32], [936, 40, 24, 32]],
      [[0, 1300], [1, 260], [0, 180], [1, 260]]
    ),
    railingMan: this.createAnimation(
      [[784, 40, 32, 32], [824, 40, 32, 32], [864, 40, 32, 32]],
      [[0, 1600], [1, 160], [2, 900], [1, 160]]
    ),
    boy: this.createAnimation(
      [[784, 80, 24, 42], [816, 80, 24, 42], [848, 80, 24, 42]],
      [[0, 420], [1, 110], [2, 240], [1, 110]]
    ),
    girl: this.createAnimation(
      [[784, 140, 32, 44], [824, 140, 32, 44], [864, 140, 32, 44]],
      [[0, 220], [1, 110], [2, 220], [1, 110]]
    ),
  };

  // Where they are on the sheet
  // prettier-ignore
  windowPeople = [
    ["windowPair", 24, 96], ["windowMan", 120, 96], ["otherWindowPair", 280, 96],
  ];

  // prettier-ignore
  villagers = [
    ["fishMan", 528, 376], ["strawHatMan", 720, 392], ["photographer", 776, 410],
    ["poleMan", 817, 392], ["railingMan", 848, 392], ["boy", 856, 423],
    ["girl", 880, 410],
  ];

  createAnimation(frames, animation) {
    return new BackgroundAnimation(this.image, frames.entries(), animation);
  }

  update(time) {
    for (const animation of Object.values(this.animations)) {
      animation.update(time);
    }
  }

  drawFrame(ctx, frameKey, x, y) {
    drawFrame(ctx, this.image, this.frames.get(frameKey), x, y);
  }

  drawPeople(ctx, people, x, y) {
    for (const [key, personX, personY] of people) {
      this.animations[key].draw(ctx, x + personX, y + personY);
    }
  }

  drawHut(ctx, camera) {
    const [sheetX, sheetY] = this.frames.get("hut");
    const x = getLayerX(camera, HUT_X, HUT_SPEED);
    const y = HUT_Y - camera.position.y;

    this.drawFrame(ctx, "hut", x, y);
    this.drawPeople(ctx, this.windowPeople, x - sheetX, y - sheetY);
  }

  drawPosts(ctx, camera, posts, y, speed) {
    for (const x of posts) {
      this.drawFrame(
        ctx,
        "post",
        getLayerX(camera, x, speed) - 8,
        y - camera.position.y
      );
    }
  }

  drawVillage(ctx, camera) {
    const x = getLayerX(camera, -VILLAGE_X, VILLAGE_SPEED);
    const y = -VILLAGE_Y - camera.position.y;

    for (const [piece, pieceX, pieceY] of this.villagePieces) {
      drawFrame(
        ctx,
        this.image,
        piece,
        x + (pieceX ?? piece[0]),
        y + (pieceY ?? piece[1])
      );
    }
    this.drawPeople(ctx, this.villagers, x, y);
    this.drawFrame(ctx, "fish", x + 916, y + 326);
  }

  drawBackground(ctx, camera) {
    this.drawFrame(
      ctx,
      "sky",
      getLayerX(camera, -256, 1 / 3),
      -camera.position.y
    );
    this.drawHut(ctx, camera);
    this.floor.draw(ctx, camera, FLOOR_Y);
    this.drawPosts(
      ctx,
      camera,
      BACK_POSTS,
      FLOOR_Y - 30,
      getFloorSpeed(FLOOR_Y)
    );
    this.drawVillage(ctx, camera);
  }

  drawForeground(ctx, camera) {
    this.drawPosts(
      ctx,
      camera,
      FRONT_POSTS,
      FRONT_POSTS_Y,
      getFloorSpeed(FRONT_POSTS_Y + 32)
    );
  }
}
