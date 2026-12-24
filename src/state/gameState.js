import { FighterId } from "../constants/fighter.js";
import { ROUND_TIME } from "../constants/match.js";
import { HEALTH_MAX_HIT_POINTS } from "../constants/battle.js";
import { StageId } from "../constants/stage.js";
import { createDefaultFighterState } from "./fighterState.js";

export const gameState = {
  round: 1,
  time: ROUND_TIME,
  stageId: StageId.KEN,
  difficulty: undefined, // Of the computer, undefined with two players
  fighters: [
    createDefaultFighterState(FighterId.RYU),
    createDefaultFighterState(FighterId.KEN),
  ],
};

export function resetRoundState() {
  gameState.time = ROUND_TIME;

  for (const fighter of gameState.fighters) {
    fighter.hitPoints = HEALTH_MAX_HIT_POINTS;
  }
}

// Keeps the same fighters and stage, unless it gets new ones
export function resetMatchState(
  fighterIds = gameState.fighters.map(({ id }) => id),
  stageId = gameState.stageId
) {
  gameState.round = 1;
  gameState.stageId = stageId;
  gameState.fighters = fighterIds.map(createDefaultFighterState);
}
