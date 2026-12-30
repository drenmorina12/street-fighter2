import {
  pollGamepads,
  registerGamepadEvents,
  registerKeyboardEvents,
} from "./engine/InputHandler.js";
import { pollMenuInput } from "./engine/MenuInput.js";
import { StepClock } from "./engine/StepClock.js";
import { getContext } from "./utils/context.js";
import { BattleScene } from "./scenes/BattleScene.js";
import { CharacterSelectScene } from "./scenes/CharacterSelectScene.js";
import { ControlsScene } from "./scenes/ControlsScene.js";
import { CreditsScene } from "./scenes/CreditsScene.js";
import { IntroScene } from "./scenes/IntroScene.js";
import { MainMenuScene } from "./scenes/MainMenuScene.js";
import { SettingsScene } from "./scenes/SettingsScene.js";
import { VersusScene } from "./scenes/VersusScene.js";
import { WinScene } from "./scenes/WinScene.js";
import { STEP_TIME } from "./constants/game.js";
import { gameState, resetMatchState } from "./state/gameState.js";
import { loadSettings, settings } from "./state/settings.js";

// TO-DO:
// Fix Input history to properly store button pressed
// At handleHadoukenInit, fix it to work with new strength property coming from parameter

export class StreetFighterGame {
  ctx = getContext();

  clock = new StepClock();

  // Only counts the steps, so the game runs the same on every monitor
  gameTime = {
    previous: 0,
    secondsPassed: STEP_TIME / 1000,
  };

  difficulty = undefined; // The last one that was picked

  constructor() {
    loadSettings();

    if (settings.showIntro) {
      this.setScene(new IntroScene({ onDone: this.openMainMenu }));
    } else {
      this.openMainMenu();
    }
  }

  setScene(scene) {
    this.scene?.stop?.();
    this.scene = scene;
  }

  openMainMenu = () => {
    this.setScene(
      new MainMenuScene({
        onOnePlayer: () => this.openCharacterSelect(true),
        onTwoPlayers: () => this.openCharacterSelect(false),
        onSettings: this.openSettings,
        onCredits: () => this.openSubmenu(CreditsScene),
      })
    );
  };

  // Comes back to the current scene when it's closed. That one doesn't stop, so
  // a paused match can continue
  openSubmenu(SceneClass, actions) {
    const { scene } = this;

    this.scene = new SceneClass({
      ...actions,
      onClose: () => {
        this.scene = scene;
      },
    });
  }

  openSettings = () => {
    this.openSubmenu(SettingsScene, {
      onControls: () => this.openSubmenu(ControlsScene),
    });
  };

  openCharacterSelect(isOnePlayer) {
    this.setScene(
      new CharacterSelectScene({
        isOnePlayer,
        fighterIds: gameState.fighters.map(({ id }) => id),
        difficulty: this.difficulty,
        onStart: this.openVersus,
        onBack: this.openMainMenu,
      })
    );
  }

  openVersus = ({ fighterIds, stageId, difficulty }) => {
    this.setScene(
      new VersusScene({
        fighterIds,
        onDone: () => this.startBattle({ fighterIds, stageId, difficulty }),
      })
    );
  };

  startBattle = ({ fighterIds, stageId, difficulty }) => {
    this.difficulty = difficulty ?? this.difficulty;

    this.scene.stop?.(); // Before the new one starts its music
    this.scene = undefined;
    resetMatchState(fighterIds, stageId);

    const onRestart = () =>
      this.startBattle({ fighterIds, stageId, difficulty });
    const onSelect = () => this.openCharacterSelect(difficulty !== undefined);
    const onQuit = this.openMainMenu;

    this.setScene(
      new BattleScene(difficulty, {
        onRestart,
        onSelect,
        onSettings: this.openSettings,
        onQuit,
        onMatchOver: (winnerId) =>
          this.setScene(
            new WinScene({
              fighterIds,
              winnerId,
              onRematch: onRestart,
              onSelect,
              onQuit,
            })
          ),
      })
    );
  };

  // While the player is somewhere else
  pauseBattle = () => {
    this.scene.pause?.();
  };

  step() {
    this.gameTime = {
      ...this.gameTime,
      previous: this.gameTime.previous + STEP_TIME,
    };

    pollGamepads();
    pollMenuInput(this.gameTime);
    this.scene.update(this.gameTime, this.ctx);
  }

  frame(time) {
    window.requestAnimationFrame(this.frame.bind(this));

    const steps = this.clock.getSteps(time);
    if (steps === 0) {
      return; // Fast monitors keep showing the last picture
    }

    for (let step = 0; step < steps; step++) {
      this.step();
    }
    this.scene.draw(this.ctx);
  }

  start() {
    registerKeyboardEvents();
    registerGamepadEvents();
    window.addEventListener("blur", this.pauseBattle);
    document.addEventListener("fullscreenchange", this.pauseBattle);

    window.requestAnimationFrame(this.frame.bind(this));
  }
}
