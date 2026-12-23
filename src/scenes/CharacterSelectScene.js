import { COMPUTER_ID, Difficulty } from "../constants/computer.js";
import { FighterState } from "../constants/fighter.js";
import { SCREEN_WIDTH } from "../constants/game.js";
import { HIGHLIGHT_COLOR, MenuAction } from "../constants/menu.js";
import { isMenuPressed } from "../engine/MenuInput.js";
import { getFighterClass, roster } from "../entities/fighters/index.js";
import { FighterPreview } from "../entities/overlays/FighterPreview.js";
import { LEFT_FIGHTER, RIGHT_FIGHTER } from "../entities/overlays/StatusBar.js";
import { drawFrame } from "../utils/context.js";
import { drawCenteredText, getTextWidth } from "../utils/font.js";
import { playMenuSound } from "../utils/menuSounds.js";
import { getSecondCostume } from "../utils/recolor.js";

const CENTER_X = SCREEN_WIDTH / 2;
const BACKGROUND_COLOR = "#000048";

const TITLE_FRAME = [353, 88, 126, 14];
const PORTRAIT_Y = 26;
const PORTRAIT_WIDTH = 128;

const FACE_SIZE = 32;
const FACE_GAP = 8;
const FACE_Y = 52;

const PREVIEW_X = 34; // From the center
const PREVIEW_FLOOR = 212;

const START_DELAY = 1100; // Long enough to see the victory pose (ms)
const BLINK_DURATION = 150;

const difficulties = Object.values(Difficulty);

// What each side of the screen looks like
const sideLayouts = {
  [LEFT_FIGHTER]: { label: "P1", color: "#FF4040", x: 0, direction: 1 },
  [RIGHT_FIGHTER]: {
    label: "P2",
    color: "#40A0FF",
    x: SCREEN_WIDTH,
    direction: -1,
  },
};

const Step = {
  FIGHTERS: "fighters", // Two players pick at the same time
  FIGHTER: "fighter",
  OPPONENT: "opponent",
  DIFFICULTY: "difficulty",
  DONE: "done",
};

// Two players pick a fighter each. Someone alone picks their own fighter, then
// the computer's, then how good it is
export class CharacterSelectScene {
  image = document.querySelector('img[alt="misc"]');
  faces = roster.map((id) => new (getFighterClass(id))(LEFT_FIGHTER));
  doneTime = undefined;

  constructor({ isOnePlayer, fighterIds, difficulty, onStart, onBack }) {
    this.isOnePlayer = isOnePlayer;
    this.difficulty = difficulty ?? Difficulty.EASY;
    this.onStart = onStart;
    this.onBack = onBack;

    this.steps = isOnePlayer
      ? [Step.FIGHTER, Step.OPPONENT, Step.DIFFICULTY, Step.DONE]
      : [Step.FIGHTERS, Step.DONE];
    this.step = this.steps[0];

    this.sides = fighterIds.map((fighterId, id) => ({
      id,
      selected: roster.indexOf(fighterId),
      isReady: false,
      preview: undefined,
    }));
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
    const { direction } = sideLayouts[side.id];
    const FighterClass = getFighterClass(roster[side.selected]);
    const fighter = new FighterClass(side.id);

    side.preview = new FighterPreview(
      fighter,
      CENTER_X - PREVIEW_X * direction,
      PREVIEW_FLOOR,
      direction
    );
    side.secondCostume = undefined;

    const secondCostume = await getSecondCostume(fighter);
    if (side.preview.fighter === fighter) {
      side.secondCostume = secondCostume; // Unless the cursor has moved on
    }
  }

  // The right side changes clothes if both want the same fighter
  updateCostume() {
    const side = this.sides[RIGHT_FIGHTER];
    const isSame = side.selected === this.sides[LEFT_FIGHTER].selected;

    side.preview.image =
      (isSame && side.secondCostume) || side.preview.fighter.image;
  }

  setStep(change) {
    this.step = this.steps[this.steps.indexOf(this.step) + change];
  }

  moveCursor(side, time) {
    const move =
      Number(this.isPressed(MenuAction.RIGHT, side, time)) -
      Number(this.isPressed(MenuAction.LEFT, side, time));

    if (move === 0 || side.isReady) {
      return;
    }

    side.selected = (side.selected + move + roster.length) % roster.length;
    this.updatePreview(side);
    playMenuSound.move();
  }

  setReady(side, isReady) {
    side.isReady = isReady;
    side.preview.play(isReady ? FighterState.VICTORY : FighterState.IDLE);
  }

  confirm(side) {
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
  }

  start() {
    this.onStart({
      fighterIds: this.sides.map(({ selected }) => roster[selected]),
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
    this.updateCostume();
    for (const { preview } of this.sides) {
      preview.update(time);
    }
  }

  drawText(ctx, text, centerX, y, scale) {
    drawCenteredText(ctx, this.image, text, centerX, y, scale);
  }

  drawFaces(ctx) {
    const width = roster.length * (FACE_SIZE + FACE_GAP) - FACE_GAP;
    const startX = CENTER_X - width / 2;

    for (const [index, { image, face }] of this.faces.entries()) {
      const x = startX + index * (FACE_SIZE + FACE_GAP);

      drawFrame(ctx, image, face, x, FACE_Y);
      this.drawCursors(ctx, index, x);
    }
  }

  // Player 1 on top and player 2 below, so both fit around the same face
  drawCursors(ctx, index, x) {
    for (const side of this.sides) {
      if (side.selected !== index || !this.isVisible(side)) {
        continue;
      }

      const { color } = sideLayouts[side.id];
      const label = this.getLabel(side);
      const isTop = side.id === LEFT_FIGHTER;
      const size = isTop ? 1 : 3;

      if (side.isReady || !this.isBlinkedOff) {
        ctx.strokeStyle = color;
        ctx.lineWidth = 2;
        ctx.strokeRect(
          x - size,
          FACE_Y - size,
          FACE_SIZE + size * 2,
          FACE_SIZE + size * 2
        );
      }
      this.drawText(
        ctx,
        label,
        x + FACE_SIZE / 2,
        isTop ? FACE_Y - 16 : FACE_Y + FACE_SIZE + 7
      );
    }
  }

  getLabel = ({ id }) =>
    this.isOnePlayer && id === COMPUTER_ID ? "CPU" : sideLayouts[id].label;

  drawSide(ctx, side) {
    const { x, direction } = sideLayouts[side.id];
    const centerX = x + (PORTRAIT_WIDTH / 2) * direction;
    const { fighter, image } = side.preview;

    drawFrame(ctx, image, fighter.portrait, x, PORTRAIT_Y, direction);
    this.drawText(ctx, roster[side.selected].toUpperCase(), centerX, 144, 2);
    side.preview.draw(ctx);

    if (side.isReady) {
      const isChoosing = this.step === Step.DIFFICULTY || this.step === Step.DONE;
      if (this.isOnePlayer && side.id === COMPUTER_ID && isChoosing) {
        this.drawDifficulties(ctx, centerX);
      } else {
        this.drawText(ctx, "READY!", centerX, 172);
      }
    }
  }

  drawDifficulties(ctx, centerX) {
    for (const [index, difficulty] of difficulties.entries()) {
      const text = difficulty.toUpperCase();
      const y = 170 + index * 16;

      if (difficulty === this.difficulty) {
        const width = getTextWidth(text) + 16;
        ctx.fillStyle = HIGHLIGHT_COLOR;
        ctx.fillRect(centerX - width / 2, y - 3, width, 16);
      }
      this.drawText(ctx, text, centerX, y);
    }
  }

  draw(ctx) {
    ctx.fillStyle = BACKGROUND_COLOR;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    drawFrame(
      ctx,
      this.image,
      TITLE_FRAME,
      Math.floor(CENTER_X - TITLE_FRAME[2] / 2),
      8
    );

    for (const side of this.sides) {
      if (this.isVisible(side)) {
        this.drawSide(ctx, side);
      }
    }
    this.drawFaces(ctx);
  }
}
