import { Difficulty } from "../constants/computer.js";
import { SCREEN_WIDTH } from "../constants/game.js";
import { Ken, Ryu } from "../entities/fighters/index.js";
import {
  isMenuConfirmed,
  isMenuDown,
  isMenuUp,
  lockControls,
  setComputerPlayers,
} from "../engine/InputHandler.js";
import { drawFrame } from "../utils/context.js";
import { drawCenteredText, getTextWidth } from "../utils/font.js";

const CENTER_X = SCREEN_WIDTH / 2;
const OPTIONS_Y = 104;
const OPTION_HEIGHT = 18;
const FIGHTER_FLOOR = 190;

// Without a difficulty, two players fight each other
const options = [
  { text: "1 PLAYER EASY", difficulty: Difficulty.EASY },
  { text: "1 PLAYER MEDIUM", difficulty: Difficulty.MEDIUM },
  { text: "1 PLAYER HARD", difficulty: Difficulty.HARD },
  { text: "2 PLAYERS", difficulty: undefined },
];

// A simple menu to start a match. M6 replaces it with the real one
export class StartScene {
  image = document.querySelector('img[alt="misc"]');

  // Only used as pictures
  fighters = [
    { fighter: new Ken(1), x: 64, direction: 1 },
    { fighter: new Ryu(0), x: SCREEN_WIDTH - 64, direction: -1 },
  ];

  selected = 0;
  wasMoving = true; // Ignores a direction that is still held from before

  constructor(onStart) {
    this.onStart = onStart;
    setComputerPlayers([]);
    lockControls(false);
  }

  update() {
    const move = Number(isMenuDown()) - Number(isMenuUp());

    if (move !== 0 && !this.wasMoving) {
      this.selected = (this.selected + move + options.length) % options.length;
    }
    this.wasMoving = move !== 0;

    if (isMenuConfirmed()) {
      this.onStart(options[this.selected].difficulty);
    }
  }

  drawText(ctx, text, y, scale) {
    drawCenteredText(ctx, this.image, text, CENTER_X, y, scale);
  }

  drawFighters(ctx) {
    for (const { fighter, x, direction } of this.fighters) {
      const [[frame, [originX, originY]]] = fighter.frames.get("idle-1");

      drawFrame(
        ctx,
        fighter.image,
        frame,
        x - originX * direction,
        FIGHTER_FLOOR - originY,
        direction
      );
    }
  }

  drawOptions(ctx) {
    for (const [index, { text }] of options.entries()) {
      const y = OPTIONS_Y + index * OPTION_HEIGHT;

      if (index === this.selected) {
        const width = getTextWidth(text) + 16;

        ctx.fillStyle = "#B00000";
        ctx.fillRect(CENTER_X - width / 2, y - 4, width, OPTION_HEIGHT);
      }
      this.drawText(ctx, text, y);
    }
  }

  draw(ctx) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    this.drawText(ctx, "STREET", 20, 2);
    this.drawText(ctx, "FIGHTER 2", 46, 2);
    this.drawFighters(ctx);
    this.drawOptions(ctx);

    // Browsers stay silent until the first click or key, gamepads don't count
    if (navigator.userActivation?.hasBeenActive === false) {
      this.drawText(ctx, "CLICK OR PRESS A KEY FOR SOUND", 206);
    }
  }
}
