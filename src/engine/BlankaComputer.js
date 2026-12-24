import {
  BLANKA_COMBO_REACH,
  BLANKA_FIREBALL_JUMPS,
  BLANKA_JUMP_CHANCE,
  blankaPokes,
  blankaTactics,
  MAX_FIREBALL_JUMP_CHANCE,
  TacticKind,
  TAP_TIME,
  THUNDER_REACH,
  THUNDER_TIME,
} from "../constants/computer.js";
import { Control } from "../constants/control.js";
import { ChargeComputer } from "./ChargeComputer.js";
import { KICKS, pickFrom, PUNCHES, randomBetween } from "./ComputerPlayer.js";

const HEAVY = 2;

// Plays Blanka. His rising attack is the Vertical Roll
export class BlankaComputer extends ChargeComputer {
  tactics = blankaTactics;
  pokes = blankaPokes;
  hasRisingCombo = false;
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

  // Walking in would lose the charge, so from close by it kicks right away
  *combo() {
    if (
      !this.canUseForwardSpecial() ||
      this.getDistance() > BLANKA_COMBO_REACH
    ) {
      yield* super.combo();
      return;
    }

    yield* this.attack(
      pickFrom([Control.MEDIUM_KICK, Control.MEDIUM_PUNCH]),
      true
    );
    yield* this.cancelIntoSpecial();
  }

  *endCombo() {
    if (this.canUseForwardSpecial()) {
      yield* this.rollingAttack(HEAVY);
    }
  }

  // Fireballs stop his rolls
  getTacticWeight(tactic) {
    const isStopped =
      tactic.kind === TacticKind.SPECIAL &&
      this.getActiveFireballs().length > 0;

    return isStopped ? 0 : super.getTacticWeight(tactic);
  }

  // He has no fireball of his own, so he has to get past them more often
  getFireballJumpChance() {
    return Math.min(
      super.getFireballJumpChance() + BLANKA_JUMP_CHANCE * this.settings.punish,
      MAX_FIREBALL_JUMP_CHANCE
    );
  }
}
