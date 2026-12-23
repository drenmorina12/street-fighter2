import {
  isMenuClosed,
  pollGamepads,
  registerGamepadEvents,
  registerKeyboardEvents,
} from "./engine/InputHandler.js";
import { getContext } from "./utils/context.js";
import { BattleScene } from "./scenes/BattleScene.js";
import { StartScene } from "./scenes/StartScene.js";
import { resetMatchState } from "./state/gameState.js";

// TO-DO:
// Fix Input history to properly store button pressed
// At handleHadoukenInit, fix it to work with new strength property coming from parameter

export class StreetFighterGame {
  ctx = getContext();

  frameTime = {
    previous: 0,
    secondsPassed: 0,
  };

  constructor() {
    this.openMenu();
  }

  openMenu = () => {
    this.scene = new StartScene(this.startBattle);
  };

  startBattle = (difficulty) => {
    resetMatchState();
    this.scene = new BattleScene(difficulty);
  };

  frame(time) {
    window.requestAnimationFrame(this.frame.bind(this));

    this.frameTime = {
      secondsPassed: (time - this.frameTime.previous) / 1000,
      previous: time,
    };

    pollGamepads();
    if (isMenuClosed() && this.scene instanceof BattleScene) {
      this.scene.stop();
      this.openMenu();
    }
    this.scene.update(this.frameTime, this.ctx);
    this.scene.draw(this.ctx);
  }

  start() {
    registerKeyboardEvents();
    registerGamepadEvents();

    window.requestAnimationFrame(this.frame.bind(this));
  }
}
