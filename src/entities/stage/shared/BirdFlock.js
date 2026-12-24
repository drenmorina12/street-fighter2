import { drawFrame } from "../../../utils/context.js";

const DELAY = 9000; // Until the next one comes
const FRAME_DURATION = 110;

// Every step the birds are closer. They start as dots
const steps = [
  { duration: 900, frames: [0] },
  { duration: 900, frames: [1] },
  { duration: 1800, frames: [2, 3, 2, 4] },
  { duration: 5400, frames: [5, 6, 5, 7] },
];
const DURATION = steps.reduce((total, { duration }) => total + duration, 0);

const birds = [
  { x: 0, y: 0, delay: 0 },
  { x: 9, y: 5, delay: 60 },
  { x: 15, y: -4, delay: 170 },
  { x: 24, y: 3, delay: 280 },
];

// Birds that fly over the stage from right to left every now and then
export class BirdFlock {
  startTime = undefined;
  age = undefined;

  // The frames are from far away to close, all of the same size
  constructor(image, frames) {
    this.image = image;
    this.frames = frames;
  }

  update(time) {
    this.startTime ??= time.previous + DELAY / 3; // The first one comes sooner
    this.age = time.previous - this.startTime;

    if (this.age >= DURATION) {
      this.startTime = time.previous + DELAY;
    }
  }

  getFrame(age) {
    let start = 0;
    for (const { duration, frames } of steps) {
      if (age < start + duration) {
        const index = Math.floor(age / FRAME_DURATION) % frames.length;
        return this.frames[frames[index]];
      }
      start += duration;
    }
    return undefined;
  }

  // The x and y are where they first show up
  draw(ctx, x, y) {
    if (this.age === undefined || this.age < 0) {
      return;
    }

    const seconds = this.age / 1000;
    const spread = 1 + seconds / 3; // They seem further apart up close

    for (const bird of birds) {
      const frame = this.getFrame(this.age + bird.delay);
      if (frame) {
        drawFrame(
          ctx,
          this.image,
          frame,
          Math.floor(x + bird.x * spread - 8 * seconds ** 2),
          Math.floor(y + bird.y * spread - 7 * seconds)
        );
      }
    }
  }
}
