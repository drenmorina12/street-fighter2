import { controls } from "../../config/controls.js";
import { COMPUTER_ID } from "../../constants/computer.js";
import { Control } from "../../constants/control.js";
import { FighterDirection } from "../../constants/fighter.js";
import { SCREEN_WIDTH } from "../../constants/game.js";
import { MatchPhase } from "../../constants/match.js";
import { moveLists } from "../../constants/moveLists.js";
import { isCharged } from "../../engine/controlHistory.js";
import { hasGamePad } from "../../engine/InputHandler.js";
import { gameState } from "../../state/gameState.js";
import { settings } from "../../state/settings.js";
import { getButtonName, getKeyName } from "../../utils/controlNames.js";
import {
  drawSmallText,
  getSmallTextWidth,
  SMALL_TEXT_HEIGHT,
} from "../../utils/smallFont.js";
import { LEFT_FIGHTER } from "./StatusBar.js";

const POSITION = { x: 4, y: 59 }; // From the player's side of the screen
const PADDING = 4;
const LINE_HEIGHT = 7;
const COLUMN_GAP = 8; // Between the names and the inputs, at least
const COMBOS_GAP = 5; // Between the moves and the combos

const BACKGROUND_COLOR = "rgba(0, 0, 0, 0.6)";
const LINE_COLOR = "rgba(255, 255, 255, 0.35)";
const TEXT_COLOR = "#F8F8F8";
const INPUT_COLOR = "#F8D838";
const CHARGED_COLOR = "#58F868";

// Later there are big texts in the same place
const visiblePhases = [
  MatchPhase.INTRO,
  MatchPhase.FIGHT,
  MatchPhase.ROUND_OVER,
];

const buttons = {
  P: [Control.LIGHT_PUNCH, Control.MEDIUM_PUNCH, Control.HEAVY_PUNCH],
  K: [Control.LIGHT_KICK, Control.MEDIUM_KICK, Control.HEAVY_KICK],
  LP: [Control.LIGHT_PUNCH],
  MP: [Control.MEDIUM_PUNCH],
  HP: [Control.HEAVY_PUNCH],
  LK: [Control.LIGHT_KICK],
  MK: [Control.MEDIUM_KICK],
  HK: [Control.HEAVY_KICK],
};

const mirroredArrows = {
  "←": "→",
  "→": "←",
  "↖": "↗",
  "↗": "↖",
  "↙": "↘",
  "↘": "↙",
};

const mirrorArrows = (text) =>
  [...text].map((letter) => mirroredArrows[letter] ?? letter).join("");

// The special moves, the throw and some combos of each player, on their side of
// the screen. The arrows turn around together with the fighter
export class MoveList {
  time = 0;

  constructor(fighters, match) {
    this.match = match;

    // Nobody presses the buttons of the computer
    this.panels = fighters
      .filter(
        ({ playerId }) =>
          gameState.difficulty === undefined || playerId !== COMPUTER_ID
      )
      .map((fighter) => ({
        fighter,
        moveList: moveLists[gameState.fighters[fighter.playerId].id],
        contents: undefined, // What is drawn on the canvas
        canvas: document.createElement("canvas"),
      }));
  }

  update(time) {
    this.time = time.previous;
  }

  getButtonNames({ playerId }, button) {
    const { keyboard, gamePad } = controls[playerId];

    return buttons[button]
      .map((control) =>
        hasGamePad(playerId)
          ? getButtonName(gamePad[control])
          : getKeyName(keyboard[control])
      )
      .join("/");
  }

  // The parts of a text, with their colors
  getParts(fighter, text) {
    return text.split(" ").map((part) => {
      if (buttons[part]) {
        return { text: this.getButtonNames(fighter, part), color: INPUT_COLOR };
      }

      const isLeft = fighter.direction === FighterDirection.LEFT;
      const isArrow = /[←-↙]/.test(part);

      return {
        text: isLeft ? mirrorArrows(part) : part,
        color: isArrow ? INPUT_COLOR : TEXT_COLOR,
      };
    });
  }

  getContents({ fighter, moveList: { moves, combos } }) {
    return {
      moves: moves.map(([name, input, charge]) => ({
        name,
        color:
          charge && isCharged(this.time, fighter.playerId, charge)
            ? CHARGED_COLOR
            : TEXT_COLOR,
        input: this.getParts(fighter, input),
      })),
      combos: combos.map((combo) => this.getParts(fighter, combo)),
    };
  }

  getPartsWidth = (parts) =>
    getSmallTextWidth(parts.map(({ text }) => text).join(" "));

  drawParts(ctx, parts, x, y) {
    let partX = x;

    for (const { text, color } of parts) {
      drawSmallText(ctx, text, partX, y, color);
      partX += getSmallTextWidth(`${text} `) + 1;
    }
  }

  drawPanel(canvas, { moves, combos }) {
    const width =
      Math.max(
        ...moves.map(
          ({ name, input }) =>
            getSmallTextWidth(name) + COLUMN_GAP + this.getPartsWidth(input)
        ),
        ...combos.map(this.getPartsWidth)
      ) +
      PADDING * 2;
    const combosY = PADDING + moves.length * LINE_HEIGHT + COMBOS_GAP - 2;
    const lastY = combosY + (combos.length - 1) * LINE_HEIGHT;

    canvas.width = width;
    canvas.height = lastY + SMALL_TEXT_HEIGHT + PADDING;

    const ctx = canvas.getContext("2d");
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = LINE_COLOR;
    ctx.fillRect(PADDING, combosY - COMBOS_GAP + 1, width - PADDING * 2, 1);

    for (const [index, { name, color, input }] of moves.entries()) {
      const y = PADDING + index * LINE_HEIGHT;
      const inputX = width - PADDING - this.getPartsWidth(input);

      drawSmallText(ctx, name, PADDING, y, color);
      this.drawParts(ctx, input, inputX, y);
    }
    for (const [index, parts] of combos.entries()) {
      this.drawParts(ctx, parts, PADDING, combosY + index * LINE_HEIGHT);
    }
  }

  draw(ctx) {
    if (!settings.showMoves || !visiblePhases.includes(this.match.phase)) {
      return;
    }

    for (const panel of this.panels) {
      const { fighter, canvas } = panel;
      const contents = this.getContents(panel);

      // Only after turning around, with other controls, or for a charge
      if (JSON.stringify(contents) !== panel.contents) {
        panel.contents = JSON.stringify(contents);
        this.drawPanel(canvas, contents);
      }

      const x =
        fighter.playerId === LEFT_FIGHTER
          ? POSITION.x
          : SCREEN_WIDTH - POSITION.x - canvas.width;
      ctx.drawImage(canvas, x, POSITION.y);
    }
  }
}
