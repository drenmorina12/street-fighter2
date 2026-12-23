import { SCREEN_WIDTH } from "../constants/game.js";
import { SHADE_COLOR } from "../constants/menu.js";
import { Menu } from "../entities/overlays/Menu.js";
import { TitleBackdrop } from "../entities/overlays/TitleBackdrop.js";
import { drawCenteredText } from "../utils/font.js";

const CENTER_X = SCREEN_WIDTH / 2;

export class MainMenuScene {
  image = document.querySelector('img[alt="misc"]');
  backdrop = new TitleBackdrop();

  constructor({ onOnePlayer, onTwoPlayers, onSettings, onCredits }) {
    this.menu = new Menu(
      [
        { text: "1 PLAYER", onConfirm: onOnePlayer },
        { text: "2 PLAYERS", onConfirm: onTwoPlayers },
        { text: "SETTINGS", onConfirm: onSettings },
        { text: "CREDITS", onConfirm: onCredits },
      ],
      { y: 142, lineHeight: 17 }
    );
  }

  update(time) {
    this.menu.update(time);
  }

  draw(ctx) {
    this.backdrop.draw(ctx);
    ctx.fillStyle = SHADE_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    this.backdrop.drawLogo(ctx);
    this.menu.draw(ctx);

    // Browsers stay silent until the first click or key, gamepads don't count
    if (navigator.userActivation?.hasBeenActive === false) {
      drawCenteredText(
        ctx,
        this.image,
        "CLICK OR PRESS A KEY FOR SOUND",
        CENTER_X,
        211
      );
    }
  }
}
