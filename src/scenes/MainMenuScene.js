import { SCREEN_WIDTH } from "../constants/game.js";
import { Ken, Ryu } from "../entities/fighters/index.js";
import { FighterPreview } from "../entities/overlays/FighterPreview.js";
import { Menu } from "../entities/overlays/Menu.js";
import { drawCenteredText } from "../utils/font.js";

const CENTER_X = SCREEN_WIDTH / 2;
const FIGHTER_X = 62; // From the edge of the screen
const FIGHTER_FLOOR = 192;

export class MainMenuScene {
  image = document.querySelector('img[alt="misc"]');

  fighters = [
    new FighterPreview(new Ken(1), FIGHTER_X, FIGHTER_FLOOR, 1),
    new FighterPreview(new Ryu(0), SCREEN_WIDTH - FIGHTER_X, FIGHTER_FLOOR, -1),
  ];

  constructor({ onOnePlayer, onTwoPlayers, onSettings, onCredits }) {
    this.menu = new Menu(
      [
        { text: "1 PLAYER", onConfirm: onOnePlayer },
        { text: "2 PLAYERS", onConfirm: onTwoPlayers },
        { text: "SETTINGS", onConfirm: onSettings },
        { text: "CREDITS", onConfirm: onCredits },
      ],
      { y: 106, lineHeight: 20 }
    );
  }

  update(time) {
    for (const fighter of this.fighters) {
      fighter.update(time);
    }
    this.menu.update(time);
  }

  draw(ctx) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    drawCenteredText(ctx, this.image, "STREET", CENTER_X, 20, 2);
    drawCenteredText(ctx, this.image, "FIGHTER 2", CENTER_X, 46, 2);

    for (const fighter of this.fighters) {
      fighter.draw(ctx);
    }
    this.menu.draw(ctx);

    // Browsers stay silent until the first click or key, gamepads don't count
    if (navigator.userActivation?.hasBeenActive === false) {
      drawCenteredText(
        ctx,
        this.image,
        "CLICK OR PRESS A KEY FOR SOUND",
        CENTER_X,
        206
      );
    }
  }
}
