import { drawFrame } from "./context.js";

const LETTER_SPACING = 12;

// Letters in misc.png
// prettier-ignore
const letters = new Map([
  ["0", [17, 101, 10, 10]],
  ["1", [29, 101, 10, 10]],
  ["2", [41, 101, 10, 10]],
  ["3", [53, 101, 10, 10]],
  ["4", [65, 101, 10, 10]],
  ["5", [77, 101, 10, 10]],
  ["6", [89, 101, 10, 10]],
  ["7", [101, 101, 10, 10]],
  ["8", [113, 101, 10, 10]],
  ["9", [125, 101, 10, 10]],
  ["A", [29, 113, 11, 10]],
  ["B", [41, 113, 10, 10]],
  ["C", [53, 113, 10, 10]],
  ["D", [65, 113, 10, 10]],
  ["E", [77, 113, 10, 10]],
  ["F", [89, 113, 10, 10]],
  ["G", [101, 113, 10, 10]],
  ["H", [113, 113, 10, 10]],
  ["I", [125, 113, 9, 10]],
  ["J", [136, 113, 10, 10]],
  ["K", [149, 113, 10, 10]],
  ["L", [161, 113, 10, 10]],
  ["M", [173, 113, 10, 10]],
  ["N", [185, 113, 10, 10]],
  ["O", [197, 113, 10, 10]],
  ["P", [17, 125, 10, 10]],
  ["Q", [29, 125, 10, 10]],
  ["R", [41, 125, 10, 10]],
  ["S", [53, 125, 10, 10]],
  ["T", [65, 125, 10, 10]],
  ["U", [77, 125, 10, 10]],
  ["V", [89, 125, 10, 10]],
  ["W", [101, 125, 10, 10]],
  ["X", [113, 125, 10, 10]],
  ["Y", [125, 125, 10, 10]],
  ["Z", [136, 125, 10, 10]],
  ["!", [22, 89, 3, 10]],
]);

export const getTextWidth = (text, scale = 1) =>
  (text.length * LETTER_SPACING - 2) * scale;

export function drawText(ctx, image, text, x, y, scale = 1) {
  for (const [index, letter] of [...text].entries()) {
    if (letter === " ") {
      continue;
    }

    drawFrame(
      ctx,
      image,
      letters.get(letter),
      x + index * LETTER_SPACING * scale,
      y,
      1,
      scale
    );
  }
}

export function drawCenteredText(ctx, image, text, centerX, y, scale = 1) {
  const x = Math.floor(centerX - getTextWidth(text, scale) / 2);
  drawText(ctx, image, text, x, y, scale);
}
