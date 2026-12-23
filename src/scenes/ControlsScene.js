import { controls } from "../config/controls.js";
import { SCREEN_WIDTH } from "../constants/game.js";
import { HIGHLIGHT_COLOR, MenuAction } from "../constants/menu.js";
import { captureNextKey } from "../engine/InputHandler.js";
import { getNewButton, isMenuPressed } from "../engine/MenuInput.js";
import { resetControls, saveSettings } from "../state/settings.js";
import {
  controlNames,
  getButtonName,
  getKeyName,
} from "../utils/controlNames.js";
import { drawCenteredText, drawText, getTextWidth } from "../utils/font.js";
import { playMenuSound } from "../utils/menuSounds.js";

const CENTER_X = SCREEN_WIDTH / 2;
const NAME_X = 10;
const TABLE_Y = 44;
const LINE_HEIGHT = 14;
const COLUMN_WIDTH = 72;

const START_BUTTON = 9; // Pauses the game, so it can't be anything else
const BLINK_DURATION = 300;

// Both gamepads share one layout
const columns = [
  { title: "P1", x: 193, device: "keyboard", ids: [1] },
  { title: "P2", x: 266, device: "keyboard", ids: [0] },
  { title: "PAD", x: 340, device: "gamePad", ids: [0, 1] },
];

const rows = Object.keys(controlNames);
const RESET_ROW = rows.length;
const BACK_ROW = rows.length + 1;

// A table to change every control. If something else already uses the new key,
// the two swap
export class ControlsScene {
  image = document.querySelector('img[alt="misc"]');

  row = 0;
  column = 0;
  isWaiting = false; // For the new key or button

  constructor({ onClose }) {
    this.onClose = onClose;
  }

  getValue(row, { device, ids: [id] }) {
    return controls[id][device][rows[row]];
  }

  setValue(value) {
    const { device, ids } = columns[this.column];
    const oldValue = this.getValue(this.row, columns[this.column]);

    for (const [id, control] of controls.entries()) {
      for (const name of rows) {
        if (control[device][name] === value) {
          controls[id][device][name] = oldValue;
        }
      }
    }
    for (const id of ids) {
      controls[id][device][rows[this.row]] = value;
    }

    saveSettings();
    this.isWaiting = false;
    playMenuSound.confirm();
  }

  cancel() {
    captureNextKey(undefined);
    this.isWaiting = false;
    playMenuSound.back();
  }

  waitForInput() {
    const isKeyboard = columns[this.column].device === "keyboard";

    this.isWaiting = true;
    captureNextKey((code) => {
      if (code === "Escape") {
        this.cancel();
      } else if (isKeyboard) {
        this.setValue(code);
      } else {
        this.waitForInput();
      }
    });
  }

  updateWaiting() {
    const button = getNewButton();

    if (button === undefined) {
      return;
    }

    if (columns[this.column].device === "keyboard") {
      // Only B, the other buttons do nothing here
      if (isMenuPressed(MenuAction.BACK)) this.cancel();
    } else if (button !== START_BUTTON) {
      captureNextKey(undefined);
      this.setValue(button);
    }
  }

  confirm() {
    if (this.row === BACK_ROW) {
      playMenuSound.back();
      this.onClose();
    } else if (this.row === RESET_ROW) {
      resetControls();
      saveSettings();
      playMenuSound.confirm();
    } else {
      this.waitForInput();
      playMenuSound.move();
    }
  }

  update(time) {
    this.isBlinkedOff = Math.floor(time.previous / BLINK_DURATION) % 2 === 1;

    if (this.isWaiting) {
      this.updateWaiting();
      return;
    }

    if (isMenuPressed(MenuAction.BACK)) {
      playMenuSound.back();
      this.onClose();
      return;
    }

    const isPressed = (action) => Number(isMenuPressed(action, { time }));
    const down = isPressed(MenuAction.DOWN) - isPressed(MenuAction.UP);
    const right = isPressed(MenuAction.RIGHT) - isPressed(MenuAction.LEFT);

    if (down !== 0 || right !== 0) {
      const rowCount = BACK_ROW + 1;

      this.row = (this.row + down + rowCount) % rowCount;
      this.column = (this.column + right + columns.length) % columns.length;
      playMenuSound.move();
    } else if (isMenuPressed(MenuAction.CONFIRM)) {
      this.confirm();
    }
  }

  drawHighlight(ctx, x, y, width) {
    ctx.fillStyle = HIGHLIGHT_COLOR;
    ctx.fillRect(x, y - 2, width, LINE_HEIGHT - 1);
  }

  drawButton(ctx, text, row) {
    const y = TABLE_Y + row * LINE_HEIGHT + 4;

    if (this.row === row) {
      const width = getTextWidth(text) + 16;
      this.drawHighlight(ctx, CENTER_X - width / 2, y, width);
    }
    drawCenteredText(ctx, this.image, text, CENTER_X, y);
  }

  drawTable(ctx) {
    for (const [row, name] of rows.entries()) {
      const y = TABLE_Y + row * LINE_HEIGHT;
      drawText(ctx, this.image, controlNames[name], NAME_X, y);

      for (const [index, column] of columns.entries()) {
        const isSelected = row === this.row && index === this.column;
        const value = this.getValue(row, column);
        const text =
          column.device === "keyboard"
            ? getKeyName(value)
            : getButtonName(value);

        if (isSelected) {
          this.drawHighlight(
            ctx,
            column.x - COLUMN_WIDTH / 2,
            y,
            COLUMN_WIDTH
          );
        }
        if (!isSelected || !this.isWaiting) {
          drawCenteredText(ctx, this.image, text, column.x, y);
        } else if (!this.isBlinkedOff) {
          drawCenteredText(ctx, this.image, "?", column.x, y);
        }
      }
    }
  }

  draw(ctx) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    const isKeyboard = columns[this.column].device === "keyboard";
    const title = isKeyboard ? "PRESS A KEY" : "PRESS A BUTTON";
    drawCenteredText(
      ctx,
      this.image,
      this.isWaiting ? `${title} - ESC TO CANCEL` : "CONTROLS",
      CENTER_X,
      8
    );

    for (const { title, x } of columns) {
      drawCenteredText(ctx, this.image, title, x, 27);
    }

    this.drawTable(ctx);
    this.drawButton(ctx, "RESET ALL", RESET_ROW);
    this.drawButton(ctx, "BACK", BACK_ROW);
  }
}
