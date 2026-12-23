import { Control } from "../constants/control.js";

export const controlNames = {
  [Control.UP]: "UP",
  [Control.DOWN]: "DOWN",
  [Control.LEFT]: "LEFT",
  [Control.RIGHT]: "RIGHT",
  [Control.LIGHT_PUNCH]: "LIGHT PUNCH",
  [Control.MEDIUM_PUNCH]: "MEDIUM PUNCH",
  [Control.HEAVY_PUNCH]: "HEAVY PUNCH",
  [Control.LIGHT_KICK]: "LIGHT KICK",
  [Control.MEDIUM_KICK]: "MEDIUM KICK",
  [Control.HEAVY_KICK]: "HEAVY KICK",
};

// On an Xbox controller
// prettier-ignore
const buttonNames = [
  "A", "B", "X", "Y", "LB", "RB", "LT", "RT", "BACK", "START",
  "LS", "RS", "UP", "DOWN", "LEFT", "RIGHT", "HOME",
];

const keyNames = {
  Semicolon: ";",
  Quote: "'",
  Comma: ",",
  Period: ".",
  Slash: "/",
  Backslash: "\\",
  IntlBackslash: "<",
  BracketLeft: "[",
  BracketRight: "]",
  Backquote: "`",
  Minus: "-",
  Equal: "=",
  ShiftLeft: "LSHIFT",
  ShiftRight: "RSHIFT",
  ControlLeft: "LCTRL",
  ControlRight: "RCTRL",
  AltLeft: "LALT",
  AltRight: "RALT",
  MetaLeft: "LWIN",
  MetaRight: "RWIN",
  CapsLock: "CAPS",
  Delete: "DEL",
  Insert: "INS",
  PageUp: "PGUP",
  PageDown: "PGDN",
  NumpadAdd: "NUM+",
  NumpadSubtract: "NUM-",
  NumpadMultiply: "NUM*",
  NumpadDivide: "NUM/",
  NumpadDecimal: "NUM.",
  NumpadEnter: "NUMENT",
};

const MAX_LENGTH = 6;

export const getButtonName = (button) => buttonNames[button] ?? `B${button}`;

export const getKeyName = (code) =>
  keyNames[code] ??
  code
    .replace(/^(Key|Digit|Arrow)/, "")
    .replace(/^Numpad/, "NUM")
    .toUpperCase()
    .replace(/[^A-Z0-9]/g, "")
    .slice(0, MAX_LENGTH);
