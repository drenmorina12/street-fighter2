import { FighterId } from "../constants/fighter.js";
import { gameState } from "../state/gameState.js";
import { BisonComputer } from "./BisonComputer.js";
import { BlankaComputer } from "./BlankaComputer.js";
import { CammyComputer } from "./CammyComputer.js";
import { ComputerPlayer } from "./ComputerPlayer.js";
import { DhalsimComputer } from "./DhalsimComputer.js";
import { GuileComputer } from "./GuileComputer.js";
import { SagatComputer } from "./SagatComputer.js";
import { ZangiefComputer } from "./ZangiefComputer.js";

const computerClasses = {
  [FighterId.GUILE]: GuileComputer,
  [FighterId.CAMMY]: CammyComputer,
  [FighterId.SAGAT]: SagatComputer,
  [FighterId.BLANKA]: BlankaComputer,
  [FighterId.BISON]: BisonComputer,
  [FighterId.DHALSIM]: DhalsimComputer,
  [FighterId.ZANGIEF]: ZangiefComputer,
};

export function createComputerPlayer(fighter, scene, difficulty) {
  const { id } = gameState.fighters[fighter.playerId];
  const ComputerClass = computerClasses[id] ?? ComputerPlayer;

  return new ComputerClass(fighter, scene, difficulty);
}
