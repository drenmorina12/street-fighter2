import { controls } from "../config/controls.js";
import { Control, GamepadThumbstick } from "../constants/control.js";
import { FighterDirection } from "../constants/fighter.js";

const heldKeys = new Set();
const pressedKeys = new Set();

const gamePads = new Map();
const pressedButtons = new Set();

// While locked, the fighters see every control as released
let areControlsLocked = false;

const attackControls = [
  Control.LIGHT_PUNCH,
  Control.MEDIUM_PUNCH,
  Control.HEAVY_PUNCH,
  Control.LIGHT_KICK,
  Control.MEDIUM_KICK,
  Control.HEAVY_KICK,
];

const mappedKeys = controls
  .map(({ keyboard }) => Object.values(keyboard))
  .flat();

function handleKeyDown(event) {
  if (!mappedKeys.includes(event.code)) {
    return;
  }
  event.preventDefault();

  heldKeys.add(event.code);
}

function handleKeyUp(event) {
  if (!mappedKeys.includes(event.code)) {
    return;
  }
  event.preventDefault();

  heldKeys.delete(event.code);
  pressedKeys.delete(event.code);
}

function handleGamepadConnected(event) {
  const {
    gamepad: { index, axes, buttons },
  } = event;

  gamePads.set(index, { axes, buttons });
}

function handleGamepadDisconnected(event) {
  const {
    gamepad: { index },
  } = event;

  gamePads.delete(index);
}

// Control event handlers

export function registerKeyboardEvents() {
  window.addEventListener("keydown", handleKeyDown);
  window.addEventListener("keyup", handleKeyUp);
}

export function registerGamepadEvents() {
  window.addEventListener("gamepadconnected", (event) => {
    console.log("Connected");
    console.log(event);
    handleGamepadConnected(event);
  });
  window.addEventListener("gamepaddisconnected", handleGamepadDisconnected);
}

export function pollGamepads() {
  for (const gamePad of navigator.getGamepads()) {
    if (!gamePad) {
      continue;
    }

    if (gamePads.has(gamePad.index)) {
      const { index, axes, buttons } = gamePad;

      gamePads.set(index, { axes, buttons });

      for (const button in buttons) {
        const key = `${gamePad.index}-${button}`;

        if (pressedButtons.has(key) && isButtonUp(gamePad.index, button)) {
          pressedButtons.delete(key);
        }
      }
    }
  }
}

// Control helpers

export const isKeyDown = (code) => heldKeys.has(code);
export const isKeyUp = (code) => !heldKeys.has(code);

export function isKeyPressed(code) {
  if (heldKeys.has(code) && !pressedKeys.has(code)) {
    pressedKeys.add(code);
    return true;
  }

  return false;
}

export const isButtonDown = (padId, button) =>
  gamePads.get(padId)?.buttons[button].pressed ?? false;
export const isButtonUp = (padId, button) =>
  !gamePads.get(padId)?.buttons[button].pressed ?? false;

export function isButtonPressed(padId, button) {
  const key = `${padId}-${button}`;

  if (isButtonDown(padId, button) && !pressedButtons.has(key)) {
    pressedButtons.add(key);
    return true;
  }

  return false;
}

export const isAxeGreater = (padId, axeId, value) =>
  gamePads.get(padId)?.axes[axeId] >= value;
export const isAxeLower = (padId, axeId, value) =>
  gamePads.get(padId)?.axes[axeId] <= value;

const isRawControlPressed = (id, control) =>
  isKeyPressed(controls[id].keyboard[control]) ||
  isButtonPressed(id, controls[id].gamePad[control]);

// True if either player just pressed an attack, even while controls are locked
export function isAnyAttackPressed() {
  let isPressed = false;

  // Check all of them, so every held button is marked as already pressed
  for (const id of controls.keys()) {
    for (const control of attackControls) {
      isPressed = isRawControlPressed(id, control) || isPressed;
    }
  }

  return isPressed;
}

export function lockControls(isLocked) {
  areControlsLocked = isLocked;

  if (!isLocked) {
    isAnyAttackPressed(); // Attacks held since before the unlock don't come out
  }
}

export const isControlDown = (id, control) =>
  !areControlsLocked &&
  (isKeyDown(controls[id].keyboard[control]) ||
    isButtonDown(id, controls[id].gamePad[control]));

export const isControlPressed = (id, control) =>
  !areControlsLocked && isRawControlPressed(id, control);

export const isLeft = (id) =>
  isControlDown(id, Control.LEFT) ||
  (!areControlsLocked &&
    isAxeLower(
      id,
      controls[id].gamePad[GamepadThumbstick.HORIZONTAL_AXE_ID],
      -controls[id].gamePad[GamepadThumbstick.DEAD_ZONE]
    ));

export const isRight = (id) =>
  isControlDown(id, Control.RIGHT) ||
  (!areControlsLocked &&
    isAxeGreater(
      id,
      controls[id].gamePad[GamepadThumbstick.HORIZONTAL_AXE_ID],
      controls[id].gamePad[GamepadThumbstick.DEAD_ZONE]
    ));
export const isUp = (id) =>
  isControlDown(id, Control.UP) ||
  (!areControlsLocked &&
    isAxeLower(
      id,
      controls[id].gamePad[GamepadThumbstick.VERTICAL_AXE_ID],
      -controls[id].gamePad[GamepadThumbstick.DEAD_ZONE]
    ));
export const isDown = (id) =>
  isControlDown(id, Control.DOWN) ||
  (!areControlsLocked &&
    isAxeGreater(
      id,
      controls[id].gamePad[GamepadThumbstick.VERTICAL_AXE_ID],
      controls[id].gamePad[GamepadThumbstick.DEAD_ZONE]
    ));

export const isForward = (id, direction) =>
  direction === FighterDirection.RIGHT ? isRight(id) : isLeft(id);

export const isBackward = (id, direction) =>
  direction === FighterDirection.LEFT ? isRight(id) : isLeft(id);

export const isIdle = (id) =>
  !(isRight(id) || isLeft(id) || isUp(id) || isDown(id));

export const isLightPunch = (id) => isControlPressed(id, Control.LIGHT_PUNCH);
export const isMediumPunch = (id) => isControlPressed(id, Control.MEDIUM_PUNCH);
export const isHeavyPunch = (id) => isControlPressed(id, Control.HEAVY_PUNCH);

export const isLightKick = (id) => isControlPressed(id, Control.LIGHT_KICK);
export const isMediumKick = (id) => isControlPressed(id, Control.MEDIUM_KICK);
export const isHeavyKick = (id) => isControlPressed(id, Control.HEAVY_KICK);
