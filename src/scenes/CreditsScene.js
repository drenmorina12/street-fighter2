import { SCREEN_WIDTH } from "../constants/game.js";
import { MenuAction } from "../constants/menu.js";
import { isMenuPressed } from "../engine/MenuInput.js";
import { drawCenteredText } from "../utils/font.js";
import { playMenuSound } from "../utils/menuSounds.js";

const lines = [
  "MADE BY",
  "DREN MORINA",
  "",
  "ORIGINAL GAME, ART AND SOUND",
  "CAPCOM",
  "",
  "SPRITES RIPPED BY",
  "SHEZZOR, JOHNNIEWALKER2005",
  "LUIS-MORTAL KOMBAT-14",
  "CAVERY210, OMNIGAMERX",
  "MARTIN MAYONNAISE, ALEXF1LIP",
  "THE SHIRT NINJA, 16-BIT GLOBE",
];

export class CreditsScene {
  image = document.querySelector('img[alt="misc"]');

  constructor({ onClose }) {
    this.onClose = onClose;
  }

  update() {
    if (isMenuPressed(MenuAction.BACK) || isMenuPressed(MenuAction.CONFIRM)) {
      playMenuSound.back();
      this.onClose();
    }
  }

  draw(ctx) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    drawCenteredText(ctx, this.image, "CREDITS", SCREEN_WIDTH / 2, 14, 2);
    for (const [index, line] of lines.entries()) {
      drawCenteredText(ctx, this.image, line, SCREEN_WIDTH / 2, 50 + index * 14);
    }
  }
}
