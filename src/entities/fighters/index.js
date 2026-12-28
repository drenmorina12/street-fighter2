import { FighterId } from "../../constants/fighter.js";
import { Bison } from "./Bison.js";
import { Blanka } from "./Blanka.js";
import { Cammy } from "./Cammy.js";
import { Dhalsim } from "./Dhalsim.js";
import { Guile } from "./Guile.js";
import { Ken } from "./Ken.js";
import { Ryu } from "./Ryu.js";
import { Sagat } from "./Sagat.js";
import { Zangief } from "./Zangief.js";

export { Bison, Blanka, Cammy, Dhalsim, Guile, Ken, Ryu, Sagat, Zangief };

const fighterClasses = {
  [FighterId.RYU]: Ryu,
  [FighterId.KEN]: Ken,
  [FighterId.GUILE]: Guile,
  [FighterId.CAMMY]: Cammy,
  [FighterId.SAGAT]: Sagat,
  [FighterId.BLANKA]: Blanka,
  [FighterId.BISON]: Bison,
  [FighterId.DHALSIM]: Dhalsim,
  [FighterId.ZANGIEF]: Zangief,
};

export const isFighterAvailable = (id) => id in fighterClasses;

export function getFighterClass(id) {
  if (!fighterClasses[id]) {
    throw new Error("Unimplemented fighter entity request!");
  }

  return fighterClasses[id];
}
