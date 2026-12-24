import { COMPUTER_ID, Difficulty } from "../constants/computer.js";
import { FighterState } from "../constants/fighter.js";
import { SCREEN_WIDTH } from "../constants/game.js";
import { ANNOUNCER_VOLUME } from "../constants/match.js";
import {
  HIGHLIGHT_COLOR,
  MenuAction,
  SHADE_COLOR,
} from "../constants/menu.js";
import { ROSTER_COLUMNS, roster } from "../constants/roster.js";
import { stages } from "../constants/stage.js";
import { isMenuPressed } from "../engine/MenuInput.js";
import { playSound } from "../engine/soundHandler.js";
import {
  getFighterClass,
  isFighterAvailable,
} from "../entities/fighters/index.js";
import { FighterPreview } from "../entities/overlays/FighterPreview.js";
import { StagePreview } from "../entities/overlays/StagePreview.js";
import { LEFT_FIGHTER, RIGHT_FIGHTER } from "../entities/overlays/StatusBar.js";
import { drawFrame } from "../utils/context.js";
import { drawCenteredText, getTextWidth } from "../utils/font.js";
import { getMenuImage } from "../utils/menuImage.js";
import { playMenuSound } from "../utils/menuSounds.js";
import { getSecondCostume, getSecondPortraits } from "../utils/recolor.js";

const CENTER_X = SCREEN_WIDTH / 2;
const FRAME_COLOR = "#A0A0A0";

// In character-select-world-warrior.png
const MAP_FRAME = [30, 429, 384, 224];
const TITLE_FRAME = [159, 5, 126, 14];
const TITLE_Y = 8;

const PORTRAIT_X = 16; // From the edge of the screen
const PORTRAIT_Y = 106;
const PORTRAIT_SIZE = 96;
const NAME_Y = 206;
const STATUS_HEIGHT = 16; // At the bottom of the portrait
const UNAVAILABLE_ALPHA = 0.3;

const FACE_SIZE = 32;
const GRID_X = 128;
const GRID_Y = 124;
const GRID_ROWS = Math.ceil(roster.length / ROSTER_COLUMNS);

// The map comes with a smaller grid
const MAP_GRID = [128, 144, 128, 64];
const MAP_COLOR = "#000066";

const CURSOR_LABEL_HEIGHT = 4; // How far it's above the face

const PREVIEW_X = 34; // From the edge of the screen, more for wide fighters
const PREVIEW_FLOOR = 111; // Lower for someone who doesn't fit above it

const DIFFICULTY_PANEL = [122, 36, 140, 82];

const STAGE_PANEL = [121, 23, 142, 98];
const STAGE_PREVIEW_SIZE = [132, 77]; // The size of the screen divided by 2.91

const START_DELAY = 1100; // Long enough to hear the country (ms)
const BLINK_DURATION = 150;

const difficulties = Object.values(Difficulty);

// Tall fighters stand lower, with their feet behind the portrait
function getPreviewFloor({ animations, frames }) {
  const heights = [
    ...animations[FighterState.IDLE],
    ...animations[FighterState.VICTORY],
  ].map(([frameKey]) => {
    const [[, [, originY]]] = frames.get(frameKey);
    return originY;
  });

  return Math.max(PREVIEW_FLOOR, ...heights);
}

// How far the fighter reaches behind their own position while standing
function getPreviewX({ animations, frames, facesLeft }) {
  const lengths = animations[FighterState.IDLE].map(([frameKey]) => {
    const [[[, , width], [originX]]] = frames.get(frameKey);
    return facesLeft ? width - originX : originX;
  });

  return Math.max(PREVIEW_X, ...lengths);
}

// In faces, how far the last row is moved to be in the middle
function getRow(row) {
  const start = row * ROSTER_COLUMNS;
  const length = Math.min(ROSTER_COLUMNS, roster.length - start);

  return { start, length, offset: (ROSTER_COLUMNS - length) / 2 };
}

// Where a face is on the grid, in faces
function getGridPosition(index) {
  const row = Math.floor(index / ROSTER_COLUMNS);
  const { start, offset } = getRow(row);

  return { row, column: index - start + offset };
}

// What each side of the screen looks like
const sideLayouts = {
  [LEFT_FIGHTER]: { edge: 0, direction: 1, cursorFrame: [149, 97, 34, 36] },
  [RIGHT_FIGHTER]: {
    edge: SCREEN_WIDTH,
    direction: -1,
    cursorFrame: [186, 97, 34, 36],
  },
};

const Step = {
  FIGHTERS: "fighters", // Two players pick at the same time
  FIGHTER: "fighter",
  OPPONENT: "opponent",
  DIFFICULTY: "difficulty",
  STAGE: "stage",
  DONE: "done",
};

// Two players pick a fighter each. Someone alone picks their own fighter, then
// the computer's, then how good it is. The stage always comes last
export class CharacterSelectScene {
  image = document.querySelector('img[alt="misc"]');
  sheet = document.querySelector('img[alt="character-select"]');
  stageIndex = 0;
  stagePreview = undefined;
  doneTime = undefined;

  constructor({ isOnePlayer, fighterIds, difficulty, onStart, onBack }) {
    this.isOnePlayer = isOnePlayer;
    this.difficulty = difficulty ?? Difficulty.EASY;
    this.onStart = onStart;
    this.onBack = onBack;

    this.steps = isOnePlayer
      ? [
          Step.FIGHTER,
          Step.OPPONENT,
          Step.DIFFICULTY,
          Step.STAGE,
          Step.DONE,
        ]
      : [Step.FIGHTERS, Step.STAGE, Step.DONE];
    this.step = this.steps[0];

    this.sides = fighterIds.map((fighterId, id) => {
      const selected = roster.findIndex(({ id }) => id === fighterId);

      return {
        id,
        selected,
        column: getGridPosition(selected).column,
        isReady: false,
        preview: undefined, // Only for fighters that can be picked
        secondCostume: undefined,
        secondPortrait: undefined,
      };
    });
    for (const side of this.sides) {
      this.updatePreview(side);
    }
  }

  // Everyone who can move their cursor right now
  getActiveSides() {
    switch (this.step) {
      case Step.FIGHTERS:
        return this.sides;
      case Step.FIGHTER:
        return [this.sides[LEFT_FIGHTER]];
      case Step.OPPONENT:
        return [this.sides[RIGHT_FIGHTER]];
      default:
        return [];
    }
  }

  isVisible = ({ id }) =>
    !this.isOnePlayer || id !== COMPUTER_ID || this.step !== Step.FIGHTER;

  // Someone alone can use the controls of both players
  isPressed = (action, { id }, time) =>
    isMenuPressed(action, {
      playerId: this.isOnePlayer ? undefined : id,
      time,
    });

  async updatePreview(side) {
    const { edge, direction } = sideLayouts[side.id];
    const { id } = roster[side.selected];

    side.preview = undefined;
    side.secondCostume = undefined;
    side.secondPortrait = undefined;
    if (!isFighterAvailable(id)) {
      return;
    }

    const fighter = new (getFighterClass(id))(side.id);
    const preview = new FighterPreview(
      fighter,
      edge + getPreviewX(fighter) * direction,
      getPreviewFloor(fighter),
      direction
    );
    side.preview = preview;

    const images = await Promise.all([
      getSecondCostume(fighter),
      getSecondPortraits(this.getSheet(side), roster[side.selected]),
    ]);
    // Unless the cursor has moved on
    if (side.preview === preview) {
      [side.secondCostume, side.secondPortrait] = images;
    }
  }

  getSheet = ({ selected }) => getMenuImage(roster[selected], this.sheet);

  // The right side changes clothes if both want the same fighter
  isInSecondCostume = ({ id, selected }) =>
    id === RIGHT_FIGHTER && selected === this.sides[LEFT_FIGHTER].selected;

  updateCostume(side) {
    if (side.preview) {
      side.preview.image =
        (this.isInSecondCostume(side) && side.secondCostume) ||
        side.preview.fighter.image;
    }
  }

  setStep(change) {
    this.step = this.steps[this.steps.indexOf(this.step) + change];

    if (this.step === Step.STAGE) {
      this.selectHomeStage();
    }
  }

  moveCursor(side, time) {
    const isPressed = (action) => Number(this.isPressed(action, side, time));
    const moveX = isPressed(MenuAction.RIGHT) - isPressed(MenuAction.LEFT);
    const moveY = isPressed(MenuAction.DOWN) - isPressed(MenuAction.UP);

    if ((moveX === 0 && moveY === 0) || side.isReady) {
      return;
    }

    const row = Math.floor(side.selected / ROSTER_COLUMNS) + moveY + GRID_ROWS;
    const { start, length, offset } = getRow(row % GRID_ROWS);
    const closest = Math.round(side.column - offset);
    const index =
      (Math.min(Math.max(closest, 0), length - 1) + moveX + length) % length;

    if (start + index === side.selected) {
      return;
    }

    // Going up or down through a shorter row doesn't change the column
    if (moveX !== 0) {
      side.column = index + offset;
    }
    side.selected = start + index;
    this.updatePreview(side);
    playMenuSound.move();
  }

  setReady(side, isReady) {
    side.isReady = isReady;
    side.preview.play(isReady ? FighterState.VICTORY : FighterState.IDLE);
  }

  confirm(side) {
    if (!side.preview) {
      playMenuSound.back();
      return;
    }

    this.setReady(side, true);
    playMenuSound.confirm();

    if (this.getActiveSides().every(({ isReady }) => isReady)) {
      this.setStep(1);
    }
  }

  updateDifficulty(time) {
    const isPressed = (action) => Number(isMenuPressed(action, { time }));
    const move =
      isPressed(MenuAction.DOWN) +
      isPressed(MenuAction.RIGHT) -
      isPressed(MenuAction.UP) -
      isPressed(MenuAction.LEFT);

    if (move !== 0) {
      const index = difficulties.indexOf(this.difficulty) + move;
      this.difficulty =
        difficulties[Math.min(Math.max(index, 0), difficulties.length - 1)];
      playMenuSound.move();
    } else if (isMenuPressed(MenuAction.CONFIRM)) {
      this.setStep(1);
      playMenuSound.confirm();
    }
  }

  selectStage(index) {
    this.stageIndex = index;
    this.stagePreview = new StagePreview(stages[index].id);
  }

  // The fight is where the opponent lives, unless someone picks another stage
  selectHomeStage() {
    const homeStageId = [RIGHT_FIGHTER, LEFT_FIGHTER]
      .map((id) => roster[this.sides[id].selected].stageId)
      .find((stageId) => stageId);

    this.selectStage(
      Math.max(
        stages.findIndex(({ id }) => id === homeStageId),
        0
      )
    );
  }

  updateStage(time) {
    const isPressed = (action) => Number(isMenuPressed(action, { time }));
    const move = isPressed(MenuAction.RIGHT) - isPressed(MenuAction.LEFT);

    if (move !== 0) {
      this.selectStage(
        (this.stageIndex + move + stages.length) % stages.length
      );
      playMenuSound.move();
    } else if (isMenuPressed(MenuAction.CONFIRM)) {
      const { country } = stages[this.stageIndex];

      this.setStep(1);
      playMenuSound.confirm();
      playSound(
        document.querySelector(`audio#sound-announcer-${country}`),
        ANNOUNCER_VOLUME
      );
    }
  }

  // Undoes the last choice. Without one, it goes back to the main menu
  goBack() {
    playMenuSound.back();

    if (this.isOnePlayer) {
      if (this.step === this.steps[0]) {
        this.onBack();
        return;
      }

      this.setStep(-1);
      for (const side of this.getActiveSides()) {
        this.setReady(side, false);
      }
      return;
    }

    const readySides = this.sides.filter(({ isReady }) => isReady);
    const undoneSides = readySides.filter((side) =>
      this.isPressed(MenuAction.BACK, side)
    );

    if (undoneSides.length === 0) {
      this.onBack();
      return;
    }
    for (const side of undoneSides) {
      this.setReady(side, false);
    }
    this.step = Step.FIGHTERS;
  }

  start() {
    this.onStart({
      fighterIds: this.sides.map(({ selected }) => roster[selected].id),
      stageId: stages[this.stageIndex].id,
      difficulty: this.isOnePlayer ? this.difficulty : undefined,
    });
  }

  updateStep(time) {
    if (this.step === Step.DONE) {
      this.doneTime ??= time.previous;
      if (time.previous >= this.doneTime + START_DELAY) {
        this.start();
      }
      return;
    }

    if (isMenuPressed(MenuAction.BACK)) {
      this.goBack();
      return;
    }

    if (this.step === Step.DIFFICULTY) {
      this.updateDifficulty(time);
      return;
    }
    if (this.step === Step.STAGE) {
      this.updateStage(time);
      return;
    }

    for (const side of this.getActiveSides()) {
      this.moveCursor(side, time);

      if (!side.isReady && this.isPressed(MenuAction.CONFIRM, side)) {
        this.confirm(side);
      }
    }
  }

  update(time) {
    this.isBlinkedOff = Math.floor(time.previous / BLINK_DURATION) % 2 === 1;

    this.updateStep(time);
    for (const side of this.sides) {
      this.updateCostume(side);
      side.preview?.update(time);
    }
    this.stagePreview?.update(time);
  }

  drawText(ctx, text, centerX, y, scale) {
    drawCenteredText(ctx, this.image, text, centerX, y, scale);
  }

  drawFaces(ctx) {
    ctx.fillStyle = MAP_COLOR;
    ctx.fillRect(...MAP_GRID);

    for (const [index, fighter] of roster.entries()) {
      const { x, y } = this.getFacePosition(index);

      drawFrame(ctx, getMenuImage(fighter, this.sheet), fighter.face, x, y);
      if (!isFighterAvailable(fighter.id)) {
        ctx.fillStyle = SHADE_COLOR;
        ctx.fillRect(x + 1, y + 1, FACE_SIZE - 2, FACE_SIZE - 2);
      }
    }
  }

  getFacePosition(index) {
    const { row, column } = getGridPosition(index);
    return { x: GRID_X + column * FACE_SIZE, y: GRID_Y + row * FACE_SIZE };
  }

  // They take turns on the same face
  isCursorVisible(side) {
    const [right, left] = [this.sides[RIGHT_FIGHTER], this.sides[LEFT_FIGHTER]];

    if (this.isVisible(right) && right.selected === left.selected) {
      return this.isBlinkedOff === (side === right);
    }
    return this.isVisible(side) && (side.isReady || !this.isBlinkedOff);
  }

  drawCursor(ctx, side) {
    if (!this.isCursorVisible(side)) {
      return;
    }

    const { x, y } = this.getFacePosition(side.selected);
    const { cursorFrame } = sideLayouts[side.id];

    drawFrame(ctx, this.sheet, cursorFrame, x - 1, y - CURSOR_LABEL_HEIGHT);
  }

  drawSide(ctx, side) {
    const { edge, direction } = sideLayouts[side.id];
    const { name, portrait } = roster[side.selected];
    const centerX = edge + (PORTRAIT_X + PORTRAIT_SIZE / 2) * direction;
    const image =
      (this.isInSecondCostume(side) && side.secondPortrait) ||
      this.getSheet(side);

    side.preview?.draw(ctx);
    ctx.globalAlpha = side.preview ? 1 : UNAVAILABLE_ALPHA;
    drawFrame(
      ctx,
      image,
      portrait,
      edge + PORTRAIT_X * direction,
      PORTRAIT_Y,
      direction
    );
    ctx.globalAlpha = 1;

    const nameX = Math.floor(centerX - name[2] / 2);
    drawFrame(ctx, this.getSheet(side), name, nameX, NAME_Y);

    const status = this.getStatus(side);
    if (status) {
      const y = PORTRAIT_Y + PORTRAIT_SIZE - STATUS_HEIGHT;
      ctx.fillStyle = SHADE_COLOR;
      ctx.fillRect(
        centerX - PORTRAIT_SIZE / 2,
        y,
        PORTRAIT_SIZE,
        STATUS_HEIGHT
      );
      this.drawText(ctx, status, centerX, y + 3);
    }
  }

  getStatus({ id, preview, isReady }) {
    if (!preview) return "SOON";
    if (this.isOnePlayer && id === COMPUTER_ID) return "COMPUTER";
    return isReady ? "READY!" : undefined;
  }

  drawPanel(ctx, [x, y, width, height]) {
    ctx.fillStyle = FRAME_COLOR;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = "#000";
    ctx.fillRect(x + 1, y + 1, width - 2, height - 2);
  }

  drawDifficulties(ctx) {
    const [, y] = DIFFICULTY_PANEL;

    this.drawPanel(ctx, DIFFICULTY_PANEL);
    this.drawText(ctx, "DIFFICULTY", CENTER_X, y + 8);

    for (const [index, difficulty] of difficulties.entries()) {
      const text = difficulty.toUpperCase();
      const textY = y + 29 + index * 16;

      if (difficulty === this.difficulty) {
        const textWidth = getTextWidth(text) + 16;
        ctx.fillStyle = HIGHLIGHT_COLOR;
        ctx.fillRect(CENTER_X - textWidth / 2, textY - 3, textWidth, 16);
      }
      this.drawText(ctx, text, CENTER_X, textY);
    }
  }

  drawStage(ctx) {
    const [, y] = STAGE_PANEL;
    const [previewWidth, previewHeight] = STAGE_PREVIEW_SIZE;
    const { name } = stages[this.stageIndex];

    this.drawPanel(ctx, STAGE_PANEL);
    this.stagePreview.draw(
      ctx,
      CENTER_X - previewWidth / 2,
      y + 5,
      previewWidth,
      previewHeight
    );
    this.drawText(
      ctx,
      this.step === Step.STAGE ? `< ${name} >` : name,
      CENTER_X,
      y + 85
    );
  }

  draw(ctx) {
    drawFrame(ctx, this.sheet, MAP_FRAME, 0, 0);
    drawFrame(
      ctx,
      this.sheet,
      TITLE_FRAME,
      Math.floor(CENTER_X - TITLE_FRAME[2] / 2),
      TITLE_Y
    );
    this.drawFaces(ctx);

    for (const side of this.sides) {
      if (this.isVisible(side)) {
        this.drawSide(ctx, side);
      }
    }
    for (const side of this.sides) {
      this.drawCursor(ctx, side);
    }

    if (this.step === Step.DIFFICULTY) {
      this.drawDifficulties(ctx);
    } else if (this.step === Step.STAGE || this.step === Step.DONE) {
      this.drawStage(ctx);
    }
  }
}
