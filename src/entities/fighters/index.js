import { FighterId } from "../../constants/fighter.js";
import { Ken } from "./Ken.js";
import { Ryu } from "./Ryu.js";

export { Ken, Ryu };

const fighterClasses = {
  [FighterId.RYU]: Ryu,
  [FighterId.KEN]: Ken,
};

// Everyone who can be picked, in the order of the character select
export const roster = Object.keys(fighterClasses);

export function getFighterClass(id) {
  if (!fighterClasses[id]) {
    throw new Error("Unimplemented fighter entity request!");
  }

  return fighterClasses[id];
}
