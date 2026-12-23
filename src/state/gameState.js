import { FighterId } from "../constants/fighter.js";
import { ROUND_TIME } from "../constants/match.js";
import { HEALTH_MAX_HIT_POINTS } from "../constants/battle.js";
import { createDefaultFighterState } from "./fighterState.js";

export const gameState = {
  round: 1,
  time: ROUND_TIME,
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

// Keeps the same fighters, unless it gets new ones
export function resetMatchState(
  fighterIds = gameState.fighters.map(({ id }) => id)
) {
  gameState.round = 1;
  gameState.fighters = fighterIds.map(createDefaultFighterState);
}
