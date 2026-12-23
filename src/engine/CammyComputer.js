import {
  BAIT_CHANCE,
  BAIT_DISTANCE,
  BAIT_TIME,
  cammyPokes,
  cammyTactics,
  SPIN_THROUGH_CHANCE,
  SPIN_THROUGH_TIME,
  SPIRAL_ARROW_PUNISH_RANGE,
  SPIRAL_ARROW_REACH,
} from "../constants/computer.js";
import { Control } from "../constants/control.js";
import {
  BACK,
  chance,
  ComputerPlayer,
  FORWARD,
  KICKS,
  pickFrom,
  PUNCHES,
  randomBetween,
} from "./ComputerPlayer.js";

const LIGHT = 0;
const HEAVY = 2;

// Plays Cammy, who has to get past the fireballs and stay close
export class CammyComputer extends ComputerPlayer {
  tactics = cammyTactics;
  pokes = cammyPokes;
  hasAirSpecial = false;

  // Cannon Spike
  *risingAttack(strength = pickFrom([0, 1, 2])) {
    yield* this.motion(
      [[FORWARD], [Control.DOWN], [Control.DOWN, FORWARD]],
      KICKS[strength]
    );
    yield* this.finishMove();
  }

  *spiralArrow(
    strength = SPIRAL_ARROW_REACH.findIndex(
      (reach) => this.getDistance() <= reach
    )
  ) {
    yield* this.motion(
      [[Control.DOWN], [Control.DOWN, FORWARD], [FORWARD]],
      KICKS[strength]
    );
    yield* this.finishMove();
  }

  *spinKnuckle(strength = pickFrom([0, 1, 2])) {
    yield* this.motion([[BACK], [Control.DOWN], [FORWARD]], PUNCHES[strength]);
    yield* this.finishMove();
  }

  // Blocked, it would only push the opponent out of her reach
  *endCombo() {
    if (this.hasHit()) {
      yield* this.spiralArrow(HEAVY);
    }
  }

  *walkIn() {
    if (!chance(BAIT_CHANCE)) {
      yield* super.walkIn();
      return;
    }

    yield* this.holdWhile(
      () => this.getDistance() > BAIT_DISTANCE,
      700,
      FORWARD
    );
    yield* this.guard(randomBetween(BAIT_TIME));
  }

  *punish() {
    const [closest, farthest] = SPIRAL_ARROW_PUNISH_RANGE;
    const distance = this.getDistance();
    const isInRange = distance > closest && distance <= farthest;

    if (isInRange && this.getOpponentHeight() === 0) {
      yield* this.spiralArrow();
      return;
    }

    yield* super.punish();
  }

  // The light Spin Knuckle goes through it and gets her closer
  *jumpOverFireball(fireball) {
    if (
      this.getFireballTime(fireball) < SPIN_THROUGH_TIME ||
      !chance(SPIN_THROUGH_CHANCE)
    ) {
      yield* super.jumpOverFireball(fireball);
      return;
    }

    yield* this.holdWhile(
      () => this.getFireballTime(fireball) > SPIN_THROUGH_TIME,
      3000
    );
    yield* this.spinKnuckle(LIGHT);
  }
}
