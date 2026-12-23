import { SCREEN_WIDTH } from "../../constants/game.js";
import { HIGHLIGHT_COLOR, MenuAction } from "../../constants/menu.js";
import { isMenuPressed } from "../../engine/MenuInput.js";
import { playMenuSound } from "../../utils/menuSounds.js";
import { drawCenteredText, drawText, getTextWidth } from "../../utils/font.js";

const CENTER_X = SCREEN_WIDTH / 2;
const PADDING = 8;

// A list of options, one of them selected. Each option has a text and can have
// - onConfirm: runs when it is chosen
// - onChange: runs on left (-1) and right (1)
// - getValue: a text to show at the end of the line, this needs a width
export class Menu {
  image = document.querySelector('img[alt="misc"]');
  selected = 0;

  constructor(options, { y, lineHeight = 18, width = undefined }) {
    this.options = options;
    this.y = y;
    this.lineHeight = lineHeight;
    this.width = width;
  }

  update(time) {
    const isPressed = (action) => Number(isMenuPressed(action, { time }));
    const move = isPressed(MenuAction.DOWN) - isPressed(MenuAction.UP);
    const change = isPressed(MenuAction.RIGHT) - isPressed(MenuAction.LEFT);

    if (move !== 0) {
      const { length } = this.options;
      this.selected = (this.selected + move + length) % length;
      playMenuSound.move();
      return;
    }

    const option = this.options[this.selected];

    if (change !== 0 && option.onChange) {
      option.onChange(change);
      playMenuSound.move();
    } else if (option.onConfirm && isMenuPressed(MenuAction.CONFIRM)) {
      playMenuSound.confirm();
      option.onConfirm();
    }
  }

  draw(ctx) {
    for (const [index, { text, getValue }] of this.options.entries()) {
      const y = this.y + index * this.lineHeight;
      const width = this.width ?? getTextWidth(text) + PADDING * 2;
      const x = Math.floor(CENTER_X - width / 2);

      if (index === this.selected) {
        ctx.fillStyle = HIGHLIGHT_COLOR;
        ctx.fillRect(x, y - 3, width, 16);
      }

      if (!getValue) {
        drawCenteredText(ctx, this.image, text, CENTER_X, y);
        continue;
      }

      const value = getValue();
      const valueX = x + width - PADDING - getTextWidth(value);

      drawText(ctx, this.image, text, x + PADDING, y);
      drawText(ctx, this.image, value, valueX, y);
    }
  }
}
