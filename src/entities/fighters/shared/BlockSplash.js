import { HitSplash } from "./HitSplash.js";

// prettier-ignore
const blockFrames = [
  [[15, 116, 11, 11], [5, 5]],
  [[44, 112, 15, 21], [7, 10]],
  [[73, 112, 23, 20], [11, 10]],
  [[104, 109, 31, 30], [15, 15]],
];

export class BlockSplash extends HitSplash {
  // Both players share the same spark
  frames = [...blockFrames, ...blockFrames];
}
