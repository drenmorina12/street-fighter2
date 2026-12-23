import { Control } from "./control.js";

export const FireballState = {
  ACTIVE: "active",
  COLLIDED: "collided",
};

export const FireballCollidedState = {
  NONE: "none",
  OPPONENT: "opponent",
  FIREBALL: "fireball",
};

export const hadoukenVelocity = {
  [Control.LIGHT_PUNCH]: 150,
  [Control.MEDIUM_PUNCH]: 220,
  [Control.HEAVY_PUNCH]: 300,
};

export const sonicBoomVelocity = {
  [Control.LIGHT_PUNCH]: 130,
  [Control.MEDIUM_PUNCH]: 210,
  [Control.HEAVY_PUNCH]: 300,
};
