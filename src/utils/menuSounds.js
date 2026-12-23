import { playSound } from "../engine/soundHandler.js";

const VOLUME = 0.05;

const getPlayer = (selector) => {
  const sound = document.querySelector(selector);
  return () => playSound(sound, VOLUME);
};

export const playMenuSound = {
  move: getPlayer("audio#sound-fighter-light-attack"),
  confirm: getPlayer("audio#sound-fighter-medium-punch-hit"),
  back: getPlayer("audio#sound-fighter-medium-attack"),
};
