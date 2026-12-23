import { SCREEN_WIDTH } from "../constants/game.js";
import { SHADE_COLOR } from "../constants/menu.js";
import { Ken, Ryu } from "../entities/fighters/index.js";
import { FighterPreview } from "../entities/overlays/FighterPreview.js";
import { Menu } from "../entities/overlays/Menu.js";
import { drawFrame } from "../utils/context.js";
import { drawCenteredText } from "../utils/font.js";

const CENTER_X = SCREEN_WIDTH / 2;
const FIGHTER_X = 40; // From the edge of the screen
const FIGHTER_FLOOR = 206;

// The street of the original intro, from back to front. In title.png
const backgroundLayers = [
  { frame: [8, 168, 384, 224], y: 0 }, // Sky
  { frame: [400, 296, 384, 224], y: 0 }, // Building
  { frame: [8, 441, 384, 79], y: 145 }, // Crowd
];
const LOGO_FRAME = [16, 21, 288, 126];
const LOGO_Y = 6;

export class MainMenuScene {
  image = document.querySelector('img[alt="misc"]');
  background = document.querySelector('img[alt="title"]');
  logos = document.querySelector('img[alt="logos"]');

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
      { y: 138 }
    );
  }

  update(time) {
    for (const fighter of this.fighters) {
      fighter.update(time);
    }
    this.menu.update(time);
  }

  drawBackground(ctx) {
    for (const { frame, y } of backgroundLayers) {
      drawFrame(ctx, this.background, frame, 0, y);
    }

    ctx.fillStyle = SHADE_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
  }

  draw(ctx) {
    this.drawBackground(ctx);
    drawFrame(ctx, this.logos, LOGO_FRAME, CENTER_X - LOGO_FRAME[2] / 2, LOGO_Y);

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
        211
      );
    }
  }
}
