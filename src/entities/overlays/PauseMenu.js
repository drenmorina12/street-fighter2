import { SCREEN_WIDTH } from "../../constants/game.js";
import { MenuAction, SHADE_COLOR } from "../../constants/menu.js";
import { isMenuPressed } from "../../engine/MenuInput.js";
import { drawCenteredText } from "../../utils/font.js";
import { Menu } from "./Menu.js";

export class PauseMenu extends Menu {
  constructor({ onResume, onRestart, onSettings, onSelect, onQuit }) {
    super(
      [
        { text: "RESUME", onConfirm: onResume },
        { text: "RESTART MATCH", onConfirm: onRestart },
        { text: "CHARACTER SELECT", onConfirm: onSelect },
        { text: "SETTINGS", onConfirm: onSettings },
        { text: "MAIN MENU", onConfirm: onQuit },
      ],
      { y: 92 }
    );
    this.onResume = onResume;
  }

  update(time) {
    // The same button that paused the game also continues it
    if (isMenuPressed(MenuAction.PAUSE) || isMenuPressed(MenuAction.BACK)) {
      this.onResume();
      return;
    }

    super.update(time);
  }

  draw(ctx) {
    ctx.fillStyle = SHADE_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    drawCenteredText(ctx, this.image, "PAUSED", SCREEN_WIDTH / 2, 56, 2);
    super.draw(ctx);
  }
}
