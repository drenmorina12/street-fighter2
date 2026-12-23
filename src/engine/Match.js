import {
  FINAL_ROUND,
  FADE_DURATION,
  INTRO_DURATION,
  MATCH_MENU_DELAY,
  MatchPhase,
  MAX_ROUNDS,
  RESULT_DURATION,
  ROUND_OVER_MIN_DURATION,
  RoundEnd,
  TIME_BONUS,
  VITAL_BONUS,
  WINS_NEEDED,
} from "../constants/match.js";
import { HEALTH_MAX_HIT_POINTS, TIME_DELAY } from "../constants/battle.js";
import { FighterState } from "../constants/fighter.js";
import { gameState, resetMatchState } from "../state/gameState.js";
import { lockControls } from "./InputHandler.js";

// Runs the match: round intro, fight, KO or time over, result, next round
export class Match {
  phase = MatchPhase.INTRO;
  phaseStart = undefined;
  elapsed = 0; // Milliseconds since the phase started

  roundEnd = undefined;
  winnerId = undefined; // Winner of the last round, undefined after a draw
  bonus = undefined;
  timeTimer = 0;
  isRematchWanted = false;

  phases = {
    [MatchPhase.INTRO]: this.updateIntro.bind(this),
    [MatchPhase.FIGHT]: this.updateFight.bind(this),
    [MatchPhase.ROUND_OVER]: this.updateRoundOver.bind(this),
    [MatchPhase.RESULT]: this.updateResult.bind(this),
    [MatchPhase.MATCH_OVER]: this.updateMatchOver.bind(this),
    [MatchPhase.FADE_OUT]: this.updateFadeOut.bind(this),
  };

  constructor(scene) {
    this.scene = scene;
    lockControls(true);
  }

  isFinalRound = () => gameState.round >= FINAL_ROUND;

  isMatchOver = () =>
    gameState.round >= MAX_ROUNDS ||
    gameState.fighters.some(({ roundsWon }) => roundsWon >= WINS_NEEDED);

  // The fighter with the most rounds, undefined if the match is a draw
  getMatchWinnerId() {
    const [first, second] = gameState.fighters.map(
      ({ roundsWon }) => roundsWon
    );

    if (first === second) return undefined;
    return first > second ? 0 : 1;
  }

  setPhase(phase, time) {
    this.phase = phase;
    this.phaseStart = time.previous;
    this.elapsed = 0;
  }

  updateIntro(time) {
    if (this.elapsed < INTRO_DURATION) {
      return;
    }

    this.timeTimer = time.previous;
    this.setPhase(MatchPhase.FIGHT, time);
    lockControls(false);
  }

  updateFight(time) {
    const [first, second] = gameState.fighters.map(
      ({ hitPoints }) => hitPoints
    );

    if (first <= 0 && second <= 0) {
      this.endRound(time, RoundEnd.DOUBLE_KO, undefined);
      return;
    }

    if (first <= 0 || second <= 0) {
      this.endRound(time, RoundEnd.KO, first > 0 ? 0 : 1);
      return;
    }

    if (time.previous > this.timeTimer + TIME_DELAY) {
      gameState.time -= 1;
      this.timeTimer = time.previous;
    }

    if (gameState.time > 0) {
      return;
    }

    if (first === second) {
      this.endRound(time, RoundEnd.TIME_OVER, undefined);
    } else {
      this.endRound(time, RoundEnd.TIME_OVER, first > second ? 0 : 1);
    }
  }

  endRound(time, roundEnd, winnerId) {
    this.roundEnd = roundEnd;
    this.winnerId = winnerId;
    this.setPhase(MatchPhase.ROUND_OVER, time);
    lockControls(true);

    for (const fighter of this.scene.fighters) {
      fighter.isInvincible = true;
    }

    if (winnerId !== undefined) {
      gameState.fighters[winnerId].roundsWon += 1;
    }
  }

  // Wait until everyone has landed and finished their last move
  updateRoundOver(time) {
    if (
      this.elapsed < ROUND_OVER_MIN_DURATION ||
      !this.scene.fighters.every((fighter) => fighter.isSettled())
    ) {
      return;
    }

    if (this.winnerId !== undefined) {
      const winner = gameState.fighters[this.winnerId];

      this.bonus = {
        time: gameState.time * TIME_BONUS,
        vital: winner.hitPoints * VITAL_BONUS,
        isPerfect: winner.hitPoints === HEALTH_MAX_HIT_POINTS,
      };
      winner.score += this.bonus.time + this.bonus.vital;

      this.scene.fighters[this.winnerId].changeState(
        FighterState.VICTORY,
        time
      );
    }

    this.setPhase(MatchPhase.RESULT, time);
  }

  updateResult(time) {
    if (this.elapsed < RESULT_DURATION) {
      return;
    }

    this.setPhase(
      this.isMatchOver() ? MatchPhase.MATCH_OVER : MatchPhase.FADE_OUT,
      time
    );
  }

  isMenuOpen = () =>
    this.phase === MatchPhase.MATCH_OVER && this.elapsed >= MATCH_MENU_DELAY;

  requestRematch = () => {
    this.isRematchWanted = true;
  };

  updateMatchOver(time) {
    if (this.isRematchWanted) {
      this.isRematchWanted = false;
      this.setPhase(MatchPhase.FADE_OUT, time);
    }
  }

  updateFadeOut(time) {
    if (this.elapsed < FADE_DURATION) {
      return;
    }

    if (this.isMatchOver()) {
      resetMatchState();
    } else {
      gameState.round += 1;
    }

    this.scene.startRound();
    this.setPhase(MatchPhase.INTRO, time);
  }

  update(time) {
    this.phaseStart ??= time.previous;
    this.elapsed = time.previous - this.phaseStart;
    this.phases[this.phase](time);
  }
}
