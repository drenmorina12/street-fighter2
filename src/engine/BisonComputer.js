import {
  BISON_FIREBALL_JUMPS,
  bisonPokes,
  bisonTactics,
  BUTTON_TIME,
  DIVE_CHANCE,
  DIVE_DELAY,
  HEAD_PRESS_ANSWER_TIME,
  HIGH_KICK_CHANCE,
  HIGH_KICK_REACH,
  SHORT_KICK_REACH,
  SLIDE_REACH,
  TacticKind,
} from "../constants/computer.js";
import { Control } from "../constants/control.js";
import { FighterState } from "../constants/fighter.js";
import {
  BACK,
  chance,
  FORWARD,
  KICKS,
  pickFrom,
  PUNCHES,
  randomBetween,
} from "./ComputerPlayer.js";
import { CHARGE_TIME } from "./controlHistory.js";
import { RushComputer } from "./RushComputer.js";

// Plays Bison. He has no rising attack: the Head Press is done like one, but it
// starts too slowly to stop anyone
export class BisonComputer extends RushComputer {
  tactics = bisonTactics;
  pokes = bisonPokes;
  fireballJumps = BISON_FIREBALL_JUMPS;
  counterReach = SHORT_KICK_REACH;

  canUseHeadPress = this.canUseRisingAttack;
  canUseRisingAttack = () => false;

  *psychoCrusher(strength = pickFrom([0, 1, 2])) {
    yield* this.forwardSpecial(PUNCHES[strength]);
  }

  *scissorKick(strength = pickFrom([0, 1, 2])) {
    yield* this.forwardSpecial(KICKS[strength]);
  }

  // Hold down, then up and a kick. Bounces off to a side, sometimes with a Skull
  // Diver
  *headPress(strength = pickFrom([0, 1, 2])) {
    yield* this.holdWhile(
      () => !this.canUseHeadPress(),
      CHARGE_TIME * 1.5,
      ...this.waitingControls
    );
    yield* this.hold(BUTTON_TIME, Control.UP, KICKS[strength]);
    yield* this.holdWhile(
      () => this.isInState([FighterState.HEAD_STOMP]),
      2000
    );

    if (chance(DIVE_CHANCE * this.settings.weights[TacticKind.SPECIAL])) {
      yield* this.hold(randomBetween(DIVE_DELAY));
      yield* this.hold(BUTTON_TIME, pickFrom(PUNCHES));
    }
    yield* this.finishMove(pickFrom([BACK, BACK, FORWARD]));
  }

  *endCombo() {
    if (this.canUseForwardSpecial()) {
      yield* this.scissorKick();
    }
  }

  // His crouching kick is shorter than the others'. The standing one isn't, but
  // it goes over someone who is crouching
  *longKick() {
    if (this.getDistance() <= SHORT_KICK_REACH) {
      yield* super.longKick();
      return;
    }

    if (this.isOpponentCrouching()) {
      yield* this.sweep();
    } else {
      yield* this.attack(Control.MEDIUM_KICK);
      yield* this.finishMove();
    }
  }

  // The slide gets to someone who missed faster than he can walk
  *punish() {
    const distance = this.getDistance();
    const isInRange = distance > SHORT_KICK_REACH && distance <= SLIDE_REACH;

    if (isInRange && this.getOpponentHeight() === 0) {
      yield* this.sweep();
      return;
    }

    yield* super.punish();
  }

  // The slide goes under it
  *duckLariat() {
    if (this.getDistance() <= SLIDE_REACH && chance(this.settings.punish)) {
      yield* this.sweep();
      return;
    }

    yield* super.duckLariat();
  }

  // The heavy kick goes up high enough for someone on their way down, but it
  // doesn't win every time
  *antiAir() {
    if (!chance(HIGH_KICK_CHANCE)) {
      yield* this.guard(200);
      return;
    }

    yield* this.holdWhile(
      () => this.isOpponentInAir() && this.opponent.velocity.y < 0,
      1000
    );

    if (this.isOpponentInAir() && this.getDistance() <= HIGH_KICK_REACH) {
      yield* this.attack(Control.HEAVY_KICK);
      yield* this.finishMove();
    } else if (chance(this.settings.guard)) {
      yield* this.guard(200);
    }
  }

  // From far away, the Head Press goes over it and lands on the opponent
  *jumpOverFireball(fireball) {
    if (
      this.canUseHeadPress() &&
      this.getFireballTime(fireball) > HEAD_PRESS_ANSWER_TIME
    ) {
      yield* this.headPress();
      return;
    }

    yield* super.jumpOverFireball(fireball);
  }
}
