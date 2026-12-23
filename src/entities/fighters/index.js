import { FighterId } from "../../constants/fighter.js";
import { Guile } from "./Guile.js";
import { Ken } from "./Ken.js";
import { Ryu } from "./Ryu.js";

export { Guile, Ken, Ryu };

const fighterClasses = {
  [FighterId.RYU]: Ryu,
  [FighterId.KEN]: Ken,
  [FighterId.GUILE]: Guile,
};

export const isFighterAvailable = (id) => id in fighterClasses;

export function getFighterClass(id) {
  if (!fighterClasses[id]) {
    throw new Error("Unimplemented fighter entity request!");
  }

  return fighterClasses[id];
}
