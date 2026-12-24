import { controls } from "../config/controls.js";
import { Control } from "../constants/control.js";

const STORAGE_KEY = "street-fighter-2-settings";

export const MAX_VOLUME = 10;
export const NORMAL_VOLUME = 5; // Plays sounds as loud as their own volume

const defaultControls = structuredClone(controls);

export const settings = {
  musicVolume: NORMAL_VOLUME,
  soundVolume: NORMAL_VOLUME,
  showIntro: true,
  showFps: true,
  showMoves: false,
};

const isVolume = (value) =>
  Number.isInteger(value) && value >= 0 && value <= MAX_VOLUME;
const isBoolean = (value) => typeof value === "boolean";

const validators = {
  musicVolume: isVolume,
  soundVolume: isVolume,
  showIntro: isBoolean,
  showFps: isBoolean,
  showMoves: isBoolean,
};

const isKey = (value) => typeof value === "string" && value !== "";
const isButton = (value) => Number.isInteger(value) && value >= 0;

// Only the controls that were changed, so new defaults still reach everyone
function getChangedControls(device, id) {
  return Object.fromEntries(
    Object.values(Control)
      .map((control) => [control, controls[id][device][control]])
      .filter(
        ([control, value]) => value !== defaultControls[id][device][control]
      )
  );
}

function applyControls(device, id, saved, isValid) {
  for (const control of Object.values(Control)) {
    if (isValid(saved?.[control])) {
      controls[id][device][control] = saved[control];
    }
  }
}

export function saveSettings() {
  const saved = {
    ...settings,
    controls: [...controls.keys()].map((id) => ({
      keyboard: getChangedControls("keyboard", id),
      gamePad: getChangedControls("gamePad", id),
    })),
  };

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  } catch {
    console.warn("The browser doesn't allow saving the settings");
  }
}

export function loadSettings() {
  let saved;

  try {
    saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
  } catch {
    console.warn("The saved settings can't be read, using the default ones");
  }

  for (const [name, isValid] of Object.entries(validators)) {
    if (isValid(saved?.[name])) {
      settings[name] = saved[name];
    }
  }

  for (const id of controls.keys()) {
    applyControls("keyboard", id, saved?.controls?.[id]?.keyboard, isKey);
    applyControls("gamePad", id, saved?.controls?.[id]?.gamePad, isButton);
  }
}

export function resetControls() {
  for (const id of controls.keys()) {
    Object.assign(controls[id].keyboard, defaultControls[id].keyboard);
    Object.assign(controls[id].gamePad, defaultControls[id].gamePad);
  }
}
