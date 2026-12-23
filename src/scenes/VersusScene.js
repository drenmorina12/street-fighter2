import { SCREEN_WIDTH } from "../constants/game.js";
import { MenuAction } from "../constants/menu.js";
import { roster } from "../constants/roster.js";
import { isMenuPressed } from "../engine/MenuInput.js";
import { LEFT_FIGHTER, RIGHT_FIGHTER } from "../entities/overlays/StatusBar.js";
import { drawFrame } from "../utils/context.js";
import { getSecondCostume } from "../utils/recolor.js";

const DURATION = 2200; // ms
const BACKGROUND_COLOR = "#0000A8";

const VERSUS_FRAME = [1, 1, 384, 224]; // With holes for portraits and names
const CORNERS_FRAME = [386, 4, 128, 14]; // Rounds off a portrait

const PORTRAIT_X = 16; // From the edge of the screen
const PORTRAIT_Y = 16;
const PORTRAIT_SIZE = 128;
const NAME_Y = 152;

// Shows who fights who before a match, until someone skips it
export class VersusScene {
  image = document.querySelector('img[alt="versus"]');
  startTime = undefined;

  constructor({ fighterIds, onDone }) {
    this.onDone = onDone;

    this.sides = fighterIds.map((fighterId, id) => ({
      id,
      fighter: roster.find(({ id }) => id === fighterId),
      image: this.image,
    }));

    const [right, left] = [this.sides[RIGHT_FIGHTER], this.sides[LEFT_FIGHTER]];
    if (right.fighter === left.fighter) {
      this.changeCostume(right);
    }
  }

  async changeCostume(side) {
    const { secondCostume } = side.fighter;
    side.image = await getSecondCostume({ image: this.image, secondCostume });
  }

  update(time) {
    this.startTime ??= time.previous;

    if (
      time.previous >= this.startTime + DURATION ||
      isMenuPressed(MenuAction.CONFIRM)
    ) {
      this.onDone();
    }
  }

  drawSide(ctx, { id, fighter, image }) {
    const isLeft = id === LEFT_FIGHTER;
    const x = isLeft ? PORTRAIT_X : SCREEN_WIDTH - PORTRAIT_X - PORTRAIT_SIZE;
    const [, , nameWidth] = fighter.versusName;

    // Everyone on the sheet looks to the right
    drawFrame(
      ctx,
      image,
      fighter.versusPortrait,
      isLeft ? x : x + PORTRAIT_SIZE,
      PORTRAIT_Y,
      isLeft ? 1 : -1
    );
    drawFrame(
      ctx,
      this.image,
      CORNERS_FRAME,
      x,
      PORTRAIT_Y + PORTRAIT_SIZE - CORNERS_FRAME[3]
    );
    drawFrame(
      ctx,
      this.image,
      fighter.versusName,
      x + Math.floor((PORTRAIT_SIZE - nameWidth) / 2),
      NAME_Y
    );
  }

  draw(ctx) {
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    for (const side of this.sides) {
      this.drawSide(ctx, side);
    }
    drawFrame(ctx, this.image, VERSUS_FRAME, 0, 0);
  }
}
