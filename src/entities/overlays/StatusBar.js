import {
  HEALTH_CRITICAL_HIT_POINTS,
  HEALTH_DAMAGE_COLOR,
  HEALTH_MAX_HIT_POINTS,
  KO_ANIMATION,
  KO_FLASH_DELAY,
  TIME_FLASH_DELAY,
  TIME_FRAME_KEYS,
} from "../../constants/battle.js";
import { getRosterFighter } from "../../constants/roster.js";
import { gameState } from "../../state/gameState.js";
import { drawFrame } from "../../utils/context.js";
import { drawText } from "../../utils/font.js";
import { getMenuImage } from "../../utils/menuImage.js";
import { FPS } from "../../constants/game.js";

// Fighter 1 starts on the left of the screen, fighter 0 on the right
export const LEFT_FIGHTER = 1;
export const RIGHT_FIGHTER = 0;

const WIN_ICON_SIZE = 16;
const HEALTH_BARS_END = 352;

export class StatusBar {
  timeFlashTimer = 0;
  useFlashFrames = false;

  healthBars = [
    {
      timer: 0,
      hitPoints: HEALTH_MAX_HIT_POINTS,
    },
    {
      timer: 0,
      hitPoints: HEALTH_MAX_HIT_POINTS,
    },
  ];

  koFrame = 0;
  koAnimationTimer = 0;

  // prettier-ignore
  frames = new Map([
    ["health-bar", [16, 18, 145, 11]],
    ["win-icon", [344, 16, 16, 16]],

    ["ko-white", [161, 16, 32, 14]],
    ["ko-red", [161, 1, 32, 14]],

    // Numbers 0-9
    [`${TIME_FRAME_KEYS[0]}-0`, [16, 32, 14, 16]],  
    [`${TIME_FRAME_KEYS[0]}-1`, [32, 32, 14, 16]],
    [`${TIME_FRAME_KEYS[0]}-2`, [48, 32, 14, 16]],
    [`${TIME_FRAME_KEYS[0]}-3`, [64, 32, 14, 16]],
    [`${TIME_FRAME_KEYS[0]}-4`, [80, 32, 14, 16]],
    [`${TIME_FRAME_KEYS[0]}-5`, [96, 32, 14, 16]],
    [`${TIME_FRAME_KEYS[0]}-6`, [112, 32, 14, 16]],
    [`${TIME_FRAME_KEYS[0]}-7`, [128, 32, 14, 16]],
    [`${TIME_FRAME_KEYS[0]}-8`, [144, 32, 14, 16]],  
    [`${TIME_FRAME_KEYS[0]}-9`, [160, 32, 14, 16]], 

    // Flashy numbers 0-9
    [`${TIME_FRAME_KEYS[1]}-0`, [16, 192, 14, 16]],  
    [`${TIME_FRAME_KEYS[1]}-1`, [32, 192, 14, 16]],
    [`${TIME_FRAME_KEYS[1]}-2`, [48, 192, 14, 16]],
    [`${TIME_FRAME_KEYS[1]}-3`, [64, 192, 14, 16]],
    [`${TIME_FRAME_KEYS[1]}-4`, [80, 192, 14, 16]],
    [`${TIME_FRAME_KEYS[1]}-5`, [96, 192, 14, 16]],
    [`${TIME_FRAME_KEYS[1]}-6`, [112, 192, 14, 16]],
    [`${TIME_FRAME_KEYS[1]}-7`, [128, 192, 14, 16]],
    [`${TIME_FRAME_KEYS[1]}-8`, [144, 192, 14, 16]],  
    [`${TIME_FRAME_KEYS[1]}-9`, [160, 192, 14, 16]], 
  ]);

  constructor() {
    this.image = document.querySelector('img[alt="misc"]');
    this.fighters = gameState.fighters.map(({ id }) => getRosterFighter(id));
  }

  updateTime(time) {
    if (
      gameState.time < 15 &&
      time.previous > this.timeFlashTimer + TIME_FLASH_DELAY
    ) {
      this.useFlashFrames = !this.useFlashFrames;
      this.timeFlashTimer = time.previous;
    }
  }

  updateHealthBars(time) {
    for (const index in this.healthBars) {
      if (
        this.healthBars[index].hitPoints <= gameState.fighters[index].hitPoints
      ) {
        continue;
      }
      this.healthBars[index].hitPoints = Math.max(
        0,
        this.healthBars[index].hitPoints - time.secondsPassed * FPS
      );
    }
  }

  updateKoIcon(time) {
    if (
      this.healthBars.every(
        (healthBar) => healthBar.hitPoints > HEALTH_CRITICAL_HIT_POINTS
      )
    ) {
      return;
    }
    if (time.previous < this.koAnimationTimer + KO_FLASH_DELAY[this.koFrame]) {
      return;
    }

    this.koFrame = 1 - this.koFrame;
    this.koAnimationTimer = time.previous;
  }

  update(time) {
    this.updateTime(time);
    this.updateHealthBars(time);
    this.updateKoIcon(time);
  }

  drawFrame(ctx, frameKey, x, y, direction = 1) {
    drawFrame(ctx, this.image, this.frames.get(frameKey), x, y, direction);
  }

  drawHealthBars(ctx) {
    const leftHitPoints = Math.floor(this.healthBars[LEFT_FIGHTER].hitPoints);
    const rightHitPoints = Math.floor(this.healthBars[RIGHT_FIGHTER].hitPoints);

    this.drawFrame(ctx, "health-bar", 31, 20);
    this.drawFrame(ctx, KO_ANIMATION[this.koFrame], 176, 18 - this.koFrame);
    this.drawFrame(ctx, "health-bar", 353, 20, -1);

    ctx.fillStyle = HEALTH_DAMAGE_COLOR;

    ctx.beginPath();
    ctx.fillRect(32, 21, HEALTH_MAX_HIT_POINTS - leftHitPoints, 9);

    ctx.fillRect(
      208 + rightHitPoints,
      21,
      HEALTH_MAX_HIT_POINTS - rightHitPoints,
      9
    );
  }

  drawTime(ctx) {
    const timeString = String(gameState.time).padStart(2, "00");
    const flashFrame = TIME_FRAME_KEYS[Number(this.useFlashFrames)];

    this.drawFrame(ctx, `${flashFrame}-${timeString.charAt(0)}`, 178, 33);
    this.drawFrame(ctx, `${flashFrame}-${timeString.charAt(1)}`, 194, 33);
  }

  drawNameTags(ctx) {
    for (const [id, fighter] of this.fighters.entries()) {
      const image = getMenuImage(fighter, this.image);
      const [, , width] = fighter.tag;
      const x = id === LEFT_FIGHTER ? 32 : HEALTH_BARS_END - width;

      drawFrame(ctx, image, fighter.tag, x, 33);
    }
  }

  // One icon per round won, from the timer outwards
  drawWinIcons(ctx) {
    for (let i = 0; i < gameState.fighters[LEFT_FIGHTER].roundsWon; i++) {
      this.drawFrame(ctx, "win-icon", 158 - i * (WIN_ICON_SIZE + 2), 33);
    }

    for (let i = 0; i < gameState.fighters[RIGHT_FIGHTER].roundsWon; i++) {
      this.drawFrame(ctx, "win-icon", 212 + i * (WIN_ICON_SIZE + 2), 33);
    }
  }

  drawScoreLabel(ctx, label, x) {
    drawText(ctx, this.image, label, x, 1);
  }

  drawScore(ctx, score, x) {
    const strScore = String(score);
    const padding = 6 * 12 - strScore.length * 12;

    this.drawScoreLabel(ctx, strScore, x + padding);
  }

  drawScores(ctx) {
    this.drawScoreLabel(ctx, "P1", 4);
    this.drawScore(ctx, gameState.fighters[LEFT_FIGHTER].score, 45);

    this.drawScoreLabel(ctx, "ANT".toUpperCase(), 133);
    this.drawScore(ctx, 50000, 177);

    this.drawScoreLabel(ctx, "P2", 269);
    this.drawScore(ctx, gameState.fighters[RIGHT_FIGHTER].score, 309);
  }

  draw(ctx) {
    this.drawScores(ctx);
    this.drawHealthBars(ctx);
    this.drawTime(ctx);
    this.drawNameTags(ctx);
    this.drawWinIcons(ctx);
  }
}
