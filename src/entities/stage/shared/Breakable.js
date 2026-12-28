import { FighterState } from "../../../constants/fighter.js";
import { playSound } from "../../../engine/soundHandler.js";
import { drawFrame } from "../../../utils/context.js";
import { getFloorSpeed, getLayerX } from "./parallax.js";

const REACH = 40; // How far away from it a fighter can land and still hit it
const GRAVITY = 700;
const VOLUME = 0.1;

// Something on the floor that breaks a little more each time a fighter is
// knocked down onto it.
// - x, y: the middle of its lower edge. The x is the distance to the middle of
//   the stage, as seen from there
// - frames: from whole to broken, all with the same width
// - pieces: [frame, velocityX, velocityY], they fly off with every hit
// - material: what it sounds like, "wood", "glass" or "metal"
export class Breakable {
  damage = 0;
  flyingPieces = [];
  lyingFighters = new Set();

  constructor(image, { x, y, frames, pieces, material = "wood" }) {
    this.sound = document.querySelector(`audio#sound-break-${material}`);
    this.image = image;
    this.x = x;
    this.y = y;
    this.frames = frames;
    this.pieces = pieces;
    this.speed = getFloorSpeed(y);
  }

  isHitBy({ position }, camera) {
    const [, , width] = this.frames[0];
    const x = getLayerX(camera, this.x, this.speed) + camera.position.x;

    return Math.abs(position.x - x) < width / 2 + REACH;
  }

  break() {
    const [, , , height] = this.frames[this.damage];

    this.damage += 1;
    this.flyingPieces = this.pieces.map(([frame, velocityX, velocityY]) => ({
      frame,
      x: this.x,
      y: this.y - height / 2,
      velocityX,
      velocityY,
    }));
    playSound(this.sound, VOLUME);
  }

  updateFighter(fighter, camera) {
    if (fighter.currentState !== FighterState.LYING) {
      this.lyingFighters.delete(fighter);
      return;
    }
    if (this.lyingFighters.has(fighter)) {
      return;
    }

    this.lyingFighters.add(fighter); // Every fall counts once
    if (this.damage < this.frames.length - 1 && this.isHitBy(fighter, camera)) {
      this.break();
    }
  }

  updatePieces({ secondsPassed }) {
    for (const piece of this.flyingPieces) {
      piece.velocityY += GRAVITY * secondsPassed;
      piece.x += piece.velocityX * secondsPassed;
      piece.y += piece.velocityY * secondsPassed;
    }
    this.flyingPieces = this.flyingPieces.filter(({ y }) => y < this.y);
  }

  update(time, { fighters, camera }) {
    this.updatePieces(time);
    for (const fighter of fighters) {
      this.updateFighter(fighter, camera);
    }
  }

  // The x and y are where the middle of the lower edge goes
  drawFrame(ctx, camera, frame, x, y) {
    const [, , width, height] = frame;

    drawFrame(
      ctx,
      this.image,
      frame,
      getLayerX(camera, x - width / 2, this.speed),
      Math.floor(y - height - camera.position.y)
    );
  }

  draw(ctx, camera) {
    this.drawFrame(ctx, camera, this.frames[this.damage], this.x, this.y);

    for (const { frame, x, y } of this.flyingPieces) {
      this.drawFrame(ctx, camera, frame, x, y);
    }
  }
}
