import { SHADE_COLOR } from "../../constants/menu.js";
import { Menu } from "./Menu.js";

const MENU_Y = 85;
const SHADE_HEIGHT = 56;

export class MatchOverMenu extends Menu {
  constructor({ onRematch, onSelect, onQuit }) {
    super(
      [
        { text: "REMATCH", onConfirm: onRematch },
        { text: "CHARACTER SELECT", onConfirm: onSelect },
        { text: "MAIN MENU", onConfirm: onQuit },
      ],
      { y: MENU_Y, lineHeight: 17 }
    );
  }

  draw(ctx) {
    ctx.fillStyle = SHADE_COLOR;
    ctx.fillRect(0, MENU_Y - 6, ctx.canvas.width, SHADE_HEIGHT);

    super.draw(ctx);
  }
}
