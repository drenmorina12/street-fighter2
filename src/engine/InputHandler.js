import { controls, menuButtons, menuKeys } from "../config/controls.js";
import { Control, GamepadThumbstick } from "../constants/control.js";
import { FighterDirection } from "../constants/fighter.js";
import { MenuAction } from "../constants/menu.js";

const heldKeys = new Set();
const pressedKeys = new Set();

const gamePads = new Map();
const pressedButtons = new Set();

// While locked, the fighters see every control as released
let areControlsLocked = false;

// Fighters played by the computer, with the controls it holds down. They ignore
// the keyboard and gamepads
const computerControls = new Map();
const pressedComputerControls = new Map();

export const attackControls = [
  Control.LIGHT_PUNCH,
  Control.MEDIUM_PUNCH,
  Control.HEAVY_PUNCH,
  Control.LIGHT_KICK,
  Control.MEDIUM_KICK,
  Control.HEAVY_KICK,
];

// Gets the next key instead of the game, to change a control
let onKeyCaptured = undefined;

// Players can change their controls, so this is checked again for every key
const isMappedKey = (code) =>
  controls.some(({ keyboard }) => Object.values(keyboard).includes(code)) ||
  Object.values(menuKeys).flat().includes(code);

function handleKeyDown(event) {
  if (onKeyCaptured) {
    event.preventDefault();

    if (!event.repeat) {
      const capture = onKeyCaptured;
      onKeyCaptured = undefined;
      capture(event.code);
    }
    return;
  }

  if (!isMappedKey(event.code)) {
    return;
  }
  event.preventDefault();

  // The browser repeats keys that are held down
  if (!event.repeat) {
    heldKeys.add(event.code);
  }
}

function handleKeyUp(event) {
  if (isMappedKey(event.code)) {
    event.preventDefault();
  }

  heldKeys.delete(event.code);
  pressedKeys.delete(event.code);
}

// Without the focus, the browser doesn't say when a key goes up
function releaseKeys() {
  heldKeys.clear();
  pressedKeys.clear();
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
  window.addEventListener("blur", releaseKeys);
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

// Calls onCapture with the next key, any key. Nothing stops waiting for one
export function captureNextKey(onCapture) {
  onKeyCaptured = onCapture;
}

// Everything that is held down right now, for the menus. Buttons are written as
// "0-12", the pad and the button. Thumbsticks look like the d-pad there
export function getHeldInputs() {
  const { gamePad } = controls[0];
  const deadZone = gamePad[GamepadThumbstick.DEAD_ZONE];
  const inputs = new Set(heldKeys);

  for (const [padId, { axes, buttons }] of gamePads) {
    for (const [button, { pressed }] of [...buttons].entries()) {
      if (pressed) inputs.add(`${padId}-${button}`);
    }

    const x = axes[gamePad[GamepadThumbstick.HORIZONTAL_AXE_ID]];
    const y = axes[gamePad[GamepadThumbstick.VERTICAL_AXE_ID]];
    const [up] = menuButtons[MenuAction.UP];
    const [down] = menuButtons[MenuAction.DOWN];
    const [left] = menuButtons[MenuAction.LEFT];
    const [right] = menuButtons[MenuAction.RIGHT];

    if (y <= -deadZone) inputs.add(`${padId}-${up}`);
    if (y >= deadZone) inputs.add(`${padId}-${down}`);
    if (x <= -deadZone) inputs.add(`${padId}-${left}`);
    if (x >= deadZone) inputs.add(`${padId}-${right}`);
  }

  return inputs;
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

// Computer controls

export function setComputerPlayers(ids) {
  computerControls.clear();
  pressedComputerControls.clear();

  for (const id of ids) {
    computerControls.set(id, []);
    pressedComputerControls.set(id, new Set());
  }
}

export function setComputerControls(id, heldControls) {
  const pressedControls = pressedComputerControls.get(id);

  computerControls.set(id, heldControls);
  for (const control of pressedControls) {
    if (!heldControls.includes(control)) {
      pressedControls.delete(control);
    }
  }
}

const isComputer = (id) => computerControls.has(id);

function isComputerControlPressed(id, control) {
  const pressedControls = pressedComputerControls.get(id);

  if (
    computerControls.get(id).includes(control) &&
    !pressedControls.has(control)
  ) {
    pressedControls.add(control);
    return true;
  }

  return false;
}

// The first gamepad plays on the left, that's fighter 1
export const getPadId = (id) => 1 - id;

export const hasGamePad = (id) => gamePads.has(getPadId(id));

const isRawControlPressed = (id, control) =>
  isComputer(id)
    ? isComputerControlPressed(id, control)
    : isKeyPressed(controls[id].keyboard[control]) ||
      isButtonPressed(getPadId(id), controls[id].gamePad[control]);

// True if a player just pressed an attack, even while controls are locked
export function isAnyAttackPressed() {
  let isPressed = false;

  // Check all of them, so every held button is marked as already pressed
  for (const id of controls.keys()) {
    if (isComputer(id)) {
      continue;
    }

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
  (isComputer(id)
    ? computerControls.get(id).includes(control)
    : isKeyDown(controls[id].keyboard[control]) ||
      isButtonDown(getPadId(id), controls[id].gamePad[control]));

// True while the thumbstick is pushed along an axis, direction is -1 or 1
function isThumbstickPushed(id, axis, direction) {
  if (areControlsLocked || isComputer(id)) {
    return false;
  }

  const axeId = controls[id].gamePad[axis];
  const deadZone = controls[id].gamePad[GamepadThumbstick.DEAD_ZONE];

  return direction > 0
    ? isAxeGreater(getPadId(id), axeId, deadZone)
    : isAxeLower(getPadId(id), axeId, -deadZone);
}

export const isControlPressed = (id, control) =>
  !areControlsLocked && isRawControlPressed(id, control);

export const isLeft = (id) =>
  isControlDown(id, Control.LEFT) ||
  isThumbstickPushed(id, GamepadThumbstick.HORIZONTAL_AXE_ID, -1);

export const isRight = (id) =>
  isControlDown(id, Control.RIGHT) ||
  isThumbstickPushed(id, GamepadThumbstick.HORIZONTAL_AXE_ID, 1);
export const isUp = (id) =>
  isControlDown(id, Control.UP) ||
  isThumbstickPushed(id, GamepadThumbstick.VERTICAL_AXE_ID, -1);
export const isDown = (id) =>
  isControlDown(id, Control.DOWN) ||
  isThumbstickPushed(id, GamepadThumbstick.VERTICAL_AXE_ID, 1);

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
