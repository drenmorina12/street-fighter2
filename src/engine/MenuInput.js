import { controls, menuButtons, menuKeys } from "../config/controls.js";
import { Control } from "../constants/control.js";
import {
  MenuAction,
  REPEAT_DELAY,
  REPEAT_INTERVAL,
} from "../constants/menu.js";
import { attackControls, getHeldInputs, getPadId } from "./InputHandler.js";

const PLAYER_IDS = [...controls.keys()];

// With two players, these belong to one of them. The others belong to both
const ENTER_PLAYER_ID = 0; // Plays with the arrow keys next to it
const SPACE_PLAYER_ID = 1;

const directionControls = {
  [MenuAction.UP]: Control.UP,
  [MenuAction.DOWN]: Control.DOWN,
  [MenuAction.LEFT]: Control.LEFT,
  [MenuAction.RIGHT]: Control.RIGHT,
};

let heldInputs = new Set();
let newInputs = new Set();
const repeatTimes = new Map(); // When a held input counts again

// Has to run once per frame, in every scene. That way a button that is still
// held from before never counts as pressed in a new menu
export function pollMenuInput(time) {
  const inputs = getHeldInputs();

  newInputs = new Set([...inputs].filter((input) => !heldInputs.has(input)));
  heldInputs = inputs;

  for (const input of repeatTimes.keys()) {
    if (!inputs.has(input)) repeatTimes.delete(input);
  }
  for (const input of newInputs) {
    repeatTimes.set(input, time.previous + REPEAT_DELAY);
  }
}

function getKeys(action, playerId) {
  const { keyboard } = controls[playerId];

  const fixedKeys = menuKeys[action].filter((code) => {
    if (code === "Space") return playerId === SPACE_PLAYER_ID;
    if (code === "Enter" || code.startsWith("Arrow")) {
      return playerId === ENTER_PLAYER_ID;
    }
    return true;
  });

  if (directionControls[action]) {
    return [keyboard[directionControls[action]], ...fixedKeys];
  }
  if (action !== MenuAction.CONFIRM) {
    return fixedKeys;
  }

  // Unless someone attacks with a key that already does something else here
  const otherKeys = Object.entries(menuKeys)
    .filter(([otherAction]) => otherAction !== MenuAction.CONFIRM)
    .flatMap(([, codes]) => codes);
  const attackKeys = attackControls
    .map((control) => keyboard[control])
    .filter((code) => !otherKeys.includes(code));

  return [...attackKeys, ...fixedKeys];
}

const getInputs = (action, playerId) => [
  ...getKeys(action, playerId),
  ...menuButtons[action].map((button) => `${getPadId(playerId)}-${button}`),
];

function isRepeated(input, time) {
  if (!heldInputs.has(input) || time.previous < repeatTimes.get(input)) {
    return false;
  }

  repeatTimes.set(input, time.previous + REPEAT_INTERVAL);
  return true;
}

// Without a playerId, anyone counts. Directions repeat if they get the time
export const isMenuPressed = (action, { playerId, time } = {}) =>
  (playerId === undefined ? PLAYER_IDS : [playerId])
    .flatMap((id) => getInputs(action, id))
    .some((input) => newInputs.has(input) || (time && isRepeated(input, time)));

// The button that was just pressed on any gamepad, to change a control
export function getNewButton() {
  const input = [...newInputs].find((input) => /^\d+-\d+$/.test(input));

  return input && Number(input.split("-")[1]);
}
