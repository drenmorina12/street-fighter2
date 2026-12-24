import {
  HIGH_FIREBALL_HEIGHT,
  sagatPokes,
  sagatTactics,
  TIGER_SHOT_ANSWER_CHANCE,
  TIGER_SHOT_ANSWER_TIME,
} from "../constants/computer.js";
import { Control } from "../constants/control.js";
import { STAGE_FLOOR } from "../constants/stage.js";
import {
  chance,
  ComputerPlayer,
  FORWARD,
  KICKS,
  pickFrom,
  PUNCHES,
} from "./ComputerPlayer.js";

const HEAVY = 2;

const randomStrength = () => pickFrom([0, 1, 2]);

// Plays Sagat. The Tiger Uppercut is done like the Shoryuken, so that one comes
// from ComputerPlayer
export class SagatComputer extends ComputerPlayer {
  tactics = sagatTactics;
  pokes = sagatPokes;
  hasAirSpecial = false;

  // Tiger Shot. The high one goes over someone who is crouching, the low one is
  // easier to jump over
  *fireball(
    strength = randomStrength(),
    isLow = chance(this.isOpponentCrouching() ? 0.8 : 0.45)
  ) {
    const buttons = isLow ? KICKS : PUNCHES;

    yield* this.motion(
      [[Control.DOWN], [Control.DOWN, FORWARD], [FORWARD]],
      buttons[strength]
    );
    yield* this.finishMove();
  }

  *tigerKnee(strength = randomStrength()) {
    yield* this.motion(
      [[FORWARD], [Control.DOWN], [Control.DOWN, FORWARD]],
      KICKS[strength]
    );
    yield* this.finishMove();
  }

  // The low one hits both standing and crouching opponents
  *endCombo() {
    yield* this.fireball(HEAVY, true);
  }

  // Two fireballs that meet are both gone
  *jumpOverFireball(fireball) {
    if (
      this.getFireballTime(fireball) > TIGER_SHOT_ANSWER_TIME &&
      chance(TIGER_SHOT_ANSWER_CHANCE)
    ) {
      const height = STAGE_FLOOR - fireball.position.y;
      yield* this.fireball(randomStrength(), height < HIGH_FIREBALL_HEIGHT);
      return;
    }

    yield* super.jumpOverFireball(fireball);
  }
}
