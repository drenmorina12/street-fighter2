import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../../constants/game.js";
import { drawFrame } from "../../utils/context.js";

// In title.png
const SKY_FRAME = [8, 8, 384, 384];
const BUILDING_FRAME = [400, 8, 384, 512];
const CROWD_FRAME = [8, 441, 384, 79]; // At the bottom of the building

// In logos.png
const LOGO_FRAME = [16, 21, 288, 126];
const LOGO_X = (SCREEN_WIDTH - LOGO_FRAME[2]) / 2;
const LOGO_Y = 6;

// How far the camera is from the top of the building when it's on the street
export const STREET_CAMERA_Y = BUILDING_FRAME[3] - SCREEN_HEIGHT;

// The skyscraper of the original intro, with the logo in front of it
export class TitleBackdrop {
  image = document.querySelector('img[alt="title"]');
  logos = document.querySelector('img[alt="logos"]');

  drawLayer(ctx, [x, y, width], cameraY) {
    drawFrame(ctx, this.image, [x, y + cameraY, width, SCREEN_HEIGHT], 0, 0);
  }

  // The sky is lower than the building, so it moves slower
  draw(ctx, cameraY = 0, crowdOffset = 0) {
    const skyRange = SKY_FRAME[3] - SCREEN_HEIGHT;
    const skyY = Math.round((cameraY / STREET_CAMERA_Y) * skyRange);
    const crowdY = BUILDING_FRAME[3] - CROWD_FRAME[3] - cameraY + crowdOffset;

    this.drawLayer(ctx, SKY_FRAME, skyY);
    this.drawLayer(ctx, BUILDING_FRAME, cameraY);
    drawFrame(ctx, this.image, CROWD_FRAME, 0, crowdY);
  }

  drawLogo(ctx) {
    drawFrame(ctx, this.logos, LOGO_FRAME, LOGO_X, LOGO_Y);
  }
}
