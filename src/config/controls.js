import { GamepadThumbstick, Control } from "../constants/control.js";
import { MenuAction } from "../constants/menu.js";

// These always work in the menus, whatever the players change. The movement and
// attack keys of both players work too, and so do the thumbsticks
export const menuKeys = {
  [MenuAction.UP]: ["ArrowUp"],
  [MenuAction.DOWN]: ["ArrowDown"],
  [MenuAction.LEFT]: ["ArrowLeft"],
  [MenuAction.RIGHT]: ["ArrowRight"],
  [MenuAction.CONFIRM]: ["Enter", "Space"],
  [MenuAction.BACK]: ["Escape", "Backspace"],
  [MenuAction.PAUSE]: ["Escape"],
};

export const menuButtons = {
  [MenuAction.UP]: [12],
  [MenuAction.DOWN]: [13],
  [MenuAction.LEFT]: [14],
  [MenuAction.RIGHT]: [15],
  [MenuAction.CONFIRM]: [0, 9], // A, Start
  [MenuAction.BACK]: [1, 8], // B, Back
  [MenuAction.PAUSE]: [9], // Start
};

export const controls = [
  {
    gamePad: {
      [GamepadThumbstick.DEAD_ZONE]: 0.5,
      [GamepadThumbstick.HORIZONTAL_AXE_ID]: 0,
      [GamepadThumbstick.VERTICAL_AXE_ID]: 1,

      [Control.LEFT]: 14,
      [Control.RIGHT]: 15,
      [Control.UP]: 12,
      [Control.DOWN]: 13,
      [Control.LIGHT_PUNCH]: 2,
      [Control.MEDIUM_PUNCH]: 3,
      [Control.HEAVY_PUNCH]: 5,
      [Control.LIGHT_KICK]: 0,
      [Control.MEDIUM_KICK]: 1,
      [Control.HEAVY_KICK]: 4,
    },

    // Change Player 2 keybinds
    keyboard: {
      [Control.LEFT]: "ArrowLeft",
      [Control.RIGHT]: "ArrowRight",
      [Control.UP]: "ArrowUp",
      [Control.DOWN]: "ArrowDown",
      [Control.LIGHT_PUNCH]: "KeyI",
      [Control.MEDIUM_PUNCH]: "KeyO",
      [Control.HEAVY_PUNCH]: "KeyP",
      [Control.LIGHT_KICK]: "KeyK",
      [Control.MEDIUM_KICK]: "KeyL",
      [Control.HEAVY_KICK]: "Semicolon",
    },
  },
  {
    gamePad: {
      [GamepadThumbstick.DEAD_ZONE]: 0.5,
      [GamepadThumbstick.HORIZONTAL_AXE_ID]: 0,
      [GamepadThumbstick.VERTICAL_AXE_ID]: 1,

      [Control.LEFT]: 14,
      [Control.RIGHT]: 15,
      [Control.UP]: 12,
      [Control.DOWN]: 13,
      [Control.LIGHT_PUNCH]: 2,
      [Control.MEDIUM_PUNCH]: 3,
      [Control.HEAVY_PUNCH]: 5,
      [Control.LIGHT_KICK]: 0,
      [Control.MEDIUM_KICK]: 1,
      [Control.HEAVY_KICK]: 4,
    },

    // Change Player 2 keybinds
    keyboard: {
      [Control.LEFT]: "KeyA",
      [Control.RIGHT]: "KeyD",
      [Control.UP]: "KeyW",
      [Control.DOWN]: "KeyS",
      [Control.LIGHT_PUNCH]: "KeyT",
      [Control.MEDIUM_PUNCH]: "KeyY",
      [Control.HEAVY_PUNCH]: "KeyU",
      [Control.LIGHT_KICK]: "KeyG",
      [Control.MEDIUM_KICK]: "KeyH",
      [Control.HEAVY_KICK]: "KeyJ",
    },
  },
];
