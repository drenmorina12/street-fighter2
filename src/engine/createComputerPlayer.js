import { FighterId } from "../constants/fighter.js";
import { gameState } from "../state/gameState.js";
import { CammyComputer } from "./CammyComputer.js";
import { ComputerPlayer } from "./ComputerPlayer.js";
import { GuileComputer } from "./GuileComputer.js";

const computerClasses = {
  [FighterId.GUILE]: GuileComputer,
  [FighterId.CAMMY]: CammyComputer,
};

export function createComputerPlayer(fighter, scene, difficulty) {
  const { id } = gameState.fighters[fighter.playerId];
  const ComputerClass = computerClasses[id] ?? ComputerPlayer;

  return new ComputerClass(fighter, scene, difficulty);
}
