import {
  BLANKA_FIREBALL_JUMPS,
  blankaPokes,
  blankaTactics,
  TAP_TIME,
  THUNDER_REACH,
  THUNDER_TIME,
} from "../constants/computer.js";
import { KICKS, pickFrom, PUNCHES, randomBetween } from "./ComputerPlayer.js";
import { RushComputer } from "./RushComputer.js";

const HEAVY = 2;

// Plays Blanka. His rising attack is the Vertical Roll
export class BlankaComputer extends RushComputer {
  tactics = blankaTactics;
  pokes = blankaPokes;
  walkInDistance = [70, 135]; // He can hit from further away than the others
  fireballJumps = BLANKA_FIREBALL_JUMPS;

  *rollingAttack(strength = pickFrom([0, 1, 2])) {
    yield* this.forwardSpecial(PUNCHES[strength]);
  }

  *backstepRoll(strength = pickFrom([0, 1, 2])) {
    yield* this.forwardSpecial(KICKS[strength]);
  }

  // Taps the punches one after the other, for as long as the opponent is close
  *electricThunder() {
    const end = this.time + randomBetween(THUNDER_TIME);
    let taps = 0;

    while (
      taps <= PUNCHES.length ||
      (this.time < end && this.getDistance() < THUNDER_REACH)
    ) {
      yield* this.hold(TAP_TIME, PUNCHES[taps % PUNCHES.length]);
      taps += 1;
    }
    yield* this.finishMove();
  }

  *endCombo() {
    if (this.canUseForwardSpecial()) {
      yield* this.rollingAttack(HEAVY);
    }
  }
}
