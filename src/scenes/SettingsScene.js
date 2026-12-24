import { SCREEN_WIDTH } from "../constants/game.js";
import { MenuAction } from "../constants/menu.js";
import { isMenuPressed } from "../engine/MenuInput.js";
import { updateMusicVolume } from "../engine/soundHandler.js";
import { Menu } from "../entities/overlays/Menu.js";
import { MAX_VOLUME, saveSettings, settings } from "../state/settings.js";
import { drawCenteredText } from "../utils/font.js";
import { isFullScreen, toggleFullScreen } from "../utils/fullScreen.js";
import { playMenuSound } from "../utils/menuSounds.js";

const getOnOff = (isOn) => (isOn ? "ON" : "OFF");

export class SettingsScene {
  image = document.querySelector('img[alt="misc"]');

  constructor({ onControls, onClose }) {
    this.onClose = onClose;

    this.menu = new Menu(
      [
        this.getVolumeOption("MUSIC", "musicVolume"),
        this.getVolumeOption("SOUNDS", "soundVolume"),
        {
          text: "FULL SCREEN",
          getValue: () => getOnOff(isFullScreen()),
          onConfirm: toggleFullScreen,
          onChange: toggleFullScreen,
        },
        this.getToggleOption("INTRO", "showIntro"),
        this.getToggleOption("SHOW FPS", "showFps"),
        this.getToggleOption("MOVE LIST", "showMoves"),
        { text: "CONTROLS", getValue: () => ">", onConfirm: onControls },
        { text: "BACK", getValue: () => "", onConfirm: onClose },
      ],
      { y: 62, lineHeight: 19, width: 236 }
    );
  }

  getToggleOption(text, name) {
    const toggle = () => {
      settings[name] = !settings[name];
      saveSettings();
    };

    return {
      text,
      getValue: () => getOnOff(settings[name]),
      onConfirm: toggle,
      onChange: toggle,
    };
  }

  getVolumeOption(text, name) {
    return {
      text,
      getValue: () =>
        settings[name] === 0 ? "OFF" : `${settings[name]}/${MAX_VOLUME}`,
      onChange: (change) => {
        settings[name] = Math.min(
          MAX_VOLUME,
          Math.max(0, settings[name] + change)
        );
        updateMusicVolume();
        saveSettings();
      },
    };
  }

  update(time) {
    if (isMenuPressed(MenuAction.BACK)) {
      playMenuSound.back();
      this.onClose();
      return;
    }

    this.menu.update(time);
  }

  draw(ctx) {
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, ctx.canvas.width, ctx.canvas.height);

    drawCenteredText(ctx, this.image, "SETTINGS", SCREEN_WIDTH / 2, 28, 2);
    this.menu.draw(ctx);
  }
}
