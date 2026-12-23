import { SCREEN_WIDTH } from "../constants/game.js";
import { getRosterFighter } from "../constants/roster.js";
import { Menu } from "../entities/overlays/Menu.js";
import { LEFT_FIGHTER, RIGHT_FIGHTER } from "../entities/overlays/StatusBar.js";
import { drawFrame } from "../utils/context.js";
import { drawCenteredText } from "../utils/font.js";
import { getMenuImage } from "../utils/menuImage.js";
import { getSecondPortraits } from "../utils/recolor.js";

const CENTER_X = SCREEN_WIDTH / 2;
const BACKGROUND_COLOR = "#000048";

const PORTRAIT_X = 16; // From the edge of the screen
const PORTRAIT_FLOOR = 122;
const PORTRAIT_WIDTH = 128;
const NAME_Y = 126;

const QUOTE_Y = 148;
const QUOTE_LINE_HEIGHT = 13;
const DRAW_QUOTE = ["DRAW GAME"];

const MENU_Y = 180;
const MENU_DELAY = 1000; // Someone could still be pressing buttons (ms)

const BEATEN_FRAME_DURATION = 450; // ms

// After a match: the winner has something to say, the loser doesn't look good.
// After a draw, neither of them does
export class WinScene {
  image = document.querySelector('img[alt="misc"]');
  portraits = document.querySelector('img[alt="portraits"]');
  names = document.querySelector('img[alt="character-select"]');

  startTime = undefined;
  elapsed = 0;

  constructor({ fighterIds, winnerId, onRematch, onSelect, onQuit }) {
    this.sides = fighterIds.map((fighterId, id) => {
      const fighter = getRosterFighter(fighterId);

      return {
        id,
        fighter,
        isWinner: id === winnerId,
        image: getMenuImage(fighter, this.portraits),
      };
    });
    this.quote = this.sides[winnerId]?.fighter.winQuote ?? DRAW_QUOTE;

    this.menu = new Menu(
      [
        { text: "REMATCH", onConfirm: onRematch },
        { text: "CHARACTER SELECT", onConfirm: onSelect },
        { text: "MAIN MENU", onConfirm: onQuit },
      ],
      { y: MENU_Y, lineHeight: 15 }
    );

    const [right, left] = [this.sides[RIGHT_FIGHTER], this.sides[LEFT_FIGHTER]];
    if (right.fighter === left.fighter) {
      this.changeCostume(right);
    }
  }

  async changeCostume(side) {
    side.image = await getSecondPortraits(side.image, side.fighter);
  }

  isMenuOpen = () => this.elapsed >= MENU_DELAY;

  update(time) {
    this.startTime ??= time.previous;
    this.elapsed = time.previous - this.startTime;

    if (this.isMenuOpen()) {
      this.menu.update(time);
    }
  }

  getPortrait({ isWinner, fighter: { winPortrait, beatenPortraits } }) {
    if (isWinner) {
      return winPortrait;
    }

    const frame = Math.floor(this.elapsed / BEATEN_FRAME_DURATION);
    return beatenPortraits[frame % beatenPortraits.length];
  }

  drawSide(ctx, side) {
    const { name } = side.fighter;
    const portrait = this.getPortrait(side);

    // Everyone on the sheet looks to the right
    const [edge, direction] =
      side.id === LEFT_FIGHTER ? [0, 1] : [SCREEN_WIDTH, -1];
    const centerX = edge + (PORTRAIT_X + PORTRAIT_WIDTH / 2) * direction;

    drawFrame(
      ctx,
      side.image,
      portrait,
      edge + PORTRAIT_X * direction,
      PORTRAIT_FLOOR - portrait[3],
      direction
    );
    drawFrame(
      ctx,
      getMenuImage(side.fighter, this.names),
      name,
      Math.floor(centerX - name[2] / 2),
      NAME_Y
    );
  }

  draw(ctx) {
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    for (const side of this.sides) {
      this.drawSide(ctx, side);
    }
    for (const [index, line] of this.quote.entries()) {
      const y = QUOTE_Y + index * QUOTE_LINE_HEIGHT;
      drawCenteredText(ctx, this.image, line, CENTER_X, y);
    }

    if (this.isMenuOpen()) {
      this.menu.draw(ctx);
    }
  }
}
