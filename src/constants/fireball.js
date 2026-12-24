import { Control } from "./control.js";

export const FireballState = {
  ACTIVE: "active",
  COLLIDED: "collided",
};

export const hadoukenVelocity = {
  [Control.LIGHT_PUNCH]: 150,
  [Control.MEDIUM_PUNCH]: 220,
  [Control.HEAVY_PUNCH]: 300,
};

// The high one is done with a punch, the low one with a kick
export const tigerShotVelocity = {
  [Control.LIGHT_PUNCH]: 160,
  [Control.MEDIUM_PUNCH]: 230,
  [Control.HEAVY_PUNCH]: 310,
  [Control.LIGHT_KICK]: 160,
  [Control.MEDIUM_KICK]: 230,
  [Control.HEAVY_KICK]: 310,
};

export const yogaFireVelocity = {
  [Control.LIGHT_PUNCH]: 130,
  [Control.MEDIUM_PUNCH]: 180,
  [Control.HEAVY_PUNCH]: 240,
};

export const sonicBoomVelocity = {
  [Control.LIGHT_PUNCH]: 130,
  [Control.MEDIUM_PUNCH]: 210,
  [Control.HEAVY_PUNCH]: 300,
};
