import { FighterId } from "../../constants/fighter.js";
import { Blanka } from "./Blanka.js";
import { Cammy } from "./Cammy.js";
import { Guile } from "./Guile.js";
import { Ken } from "./Ken.js";
import { Ryu } from "./Ryu.js";
import { Sagat } from "./Sagat.js";

export { Blanka, Cammy, Guile, Ken, Ryu, Sagat };

const fighterClasses = {
  [FighterId.RYU]: Ryu,
  [FighterId.KEN]: Ken,
  [FighterId.GUILE]: Guile,
  [FighterId.CAMMY]: Cammy,
  [FighterId.SAGAT]: Sagat,
  [FighterId.BLANKA]: Blanka,
};

export const isFighterAvailable = (id) => id in fighterClasses;

export function getFighterClass(id) {
  if (!fighterClasses[id]) {
    throw new Error("Unimplemented fighter entity request!");
  }

  return fighterClasses[id];
}
