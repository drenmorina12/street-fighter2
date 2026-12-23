import { SHADE_COLOR } from "../constants/menu.js";
import { getNewButton } from "../engine/MenuInput.js";
import { playSound } from "../engine/soundHandler.js";
import {
  STREET_CAMERA_Y,
  TitleBackdrop,
} from "../entities/overlays/TitleBackdrop.js";
import { drawFrame } from "../utils/context.js";

// The frames are in title.png, with their position on the screen
// prettier-ignore
const Pose = {
  GUARD: [
    { frame: [800, 19, 131, 85], x: 50, y: 139 },
    { frame: [946, 10, 118, 94], x: 220, y: 130 },
  ],
  BLOCK: [{ frame: [792, 116, 280, 132], x: 52, y: 92 }],
  HIT: [
    { frame: [793, 368, 111, 144], x: 60, y: 80 },
    { frame: [851, 256, 221, 96], x: 111, y: 128 },
  ],
};

// When each pose starts (ms)
const poses = [
  { time: 0, pose: Pose.GUARD },
  { time: 1100, pose: Pose.BLOCK },
  { time: 1400, pose: Pose.GUARD },
  { time: 1900, pose: Pose.HIT },
];

const FADE_DURATION = 300;
const CAMERA_START = 2700; // It goes up the building
const CAMERA_DURATION = 2200;
const LOGO_START = CAMERA_START + CAMERA_DURATION;
const FLASH_DURATION = 300;
const DURATION = LOGO_START + 1300;
const MENU_FADE_START = DURATION - 300; // Gets as dark as the main menu

const FIGHTERS_SPEED = 1.5; // They are closer to the camera than the building
const BOUNCE_DURATION = 200;

const limit = (value) => Math.min(1, Math.max(0, value));

// The intro of the original game. Any key, click or button skips it
export class IntroScene {
  image = document.querySelector('img[alt="title"]');
  backdrop = new TitleBackdrop();

  soundBlock = document.querySelector("audio#sound-fighter-block");
  soundHit = document.querySelector("audio#sound-fighter-heavy-punch-hit");
  sounds = [
    { time: poses[1].time, sound: this.soundBlock },
    { time: poses[3].time, sound: this.soundHit },
    { time: LOGO_START, sound: this.soundHit },
  ];

  startTime = undefined;
  elapsed = 0;
  isSkipped = false;

  constructor({ onDone }) {
    this.onDone = onDone;

    window.addEventListener("keydown", this.skip);
    window.addEventListener("pointerdown", this.skip);
  }

  stop() {
    window.removeEventListener("keydown", this.skip);
    window.removeEventListener("pointerdown", this.skip);
  }

  // A key that is held down since before the page was loaded doesn't count
  skip = ({ repeat }) => {
    this.isSkipped ||= !repeat;
  };

  update(time) {
    this.startTime ??= time.previous;
    this.elapsed = time.previous - this.startTime;

    if (
      this.isSkipped ||
      getNewButton() !== undefined ||
      this.elapsed >= DURATION
    ) {
      this.onDone();
      return;
    }

    if (this.sounds[0]?.time <= this.elapsed) {
      playSound(this.sounds.shift().sound);
    }
  }

  // Starts and stops smoothly
  getCameraY() {
    const progress = limit((this.elapsed - CAMERA_START) / CAMERA_DURATION);
    const smoothProgress = progress * progress * (3 - 2 * progress);

    return Math.round(STREET_CAMERA_Y * (1 - smoothProgress));
  }

  drawFighters(ctx, cameraY, bounce) {
    const { pose } = poses.findLast(({ time }) => time <= this.elapsed);
    const offset = Math.round((STREET_CAMERA_Y - cameraY) * FIGHTERS_SPEED);

    for (const { frame, x, y } of pose) {
      const bounceY = pose === Pose.GUARD ? bounce : 0;
      drawFrame(ctx, this.image, frame, x, y + offset + bounceY);
    }
  }

  drawShade(ctx, color, opacity) {
    ctx.globalAlpha = limit(opacity);
    ctx.fillStyle = color;
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);
    ctx.globalAlpha = 1;
  }

  draw(ctx) {
    const cameraY = this.getCameraY();
    const bounce = Math.floor(this.elapsed / BOUNCE_DURATION) % 2;

    this.backdrop.draw(ctx, cameraY, 1 - bounce);
    this.drawFighters(ctx, cameraY, bounce);
    this.drawShade(ctx, "#000", 1 - this.elapsed / FADE_DURATION);

    if (this.elapsed >= LOGO_START) {
      const menuFade =
        (this.elapsed - MENU_FADE_START) / (DURATION - MENU_FADE_START);

      this.drawShade(ctx, SHADE_COLOR, menuFade);
      this.backdrop.drawLogo(ctx);
      this.drawShade(
        ctx,
        "#FFF",
        1 - (this.elapsed - LOGO_START) / FLASH_DURATION
      );
    }
  }
}
