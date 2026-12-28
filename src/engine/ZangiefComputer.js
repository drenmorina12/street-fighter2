import {
  BAIT_DISTANCE,
  BAIT_TIME,
  BANISHING_FLAT_REACH,
  BUTTON_TIME,
  FLAT_ANSWER_CHANCE,
  FLAT_ANSWER_TIME,
  GRAB_APPROACH_CHANCE,
  LARIAT_ANTI_AIR_CHANCE,
  LARIAT_REACH,
  LARIAT_THROUGH_CHANCE,
  LARIAT_THROUGH_TIME,
  LOW_HEIGHT,
  MAX_FIREBALL_JUMP_CHANCE,
  PILEDRIVER_GRAB_REACH,
  RUNNING_GRAB_REACHES,
  RUSH_JUMP_CHANCE,
  SPLASH_CHANCE,
  SPLASH_DELAY,
  ZANGIEF_DOWN_DISTANCE,
  ZANGIEF_FIREBALL_JUMPS,
  zangiefPokes,
  zangiefTactics,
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

// Starting forwards, he comes closer while he does it
const halfCircle = [[FORWARD], [Control.DOWN], [BACK]];

const twoPunches = [Control.LIGHT_PUNCH, Control.MEDIUM_PUNCH];
const twoKicks = [Control.LIGHT_KICK, Control.MEDIUM_KICK];

// Plays Zangief. After blocking an attack he answers with a Spinning Piledriver,
// where the others use their rising attack
export class ZangiefComputer extends ComputerPlayer {
  tactics = zangiefTactics;
  pokes = zangiefPokes;
  hasAirSpecial = false;
  hasRisingCombo = false;
  walkInDistance = [60, 105];
  fireballJumps = ZANGIEF_FIREBALL_JUMPS;
  reversalReach = PILEDRIVER_GRAB_REACH[HEAVY];
  downDistance = ZANGIEF_DOWN_DISTANCE;

  // Without a fireball of his own, he has to get past them more often
  getFireballJumpChance() {
    return Math.min(
      super.getFireballJumpChance() + RUSH_JUMP_CHANCE * this.settings.punish,
      MAX_FIREBALL_JUMP_CHANCE
    );
  }

  // Fireballs stop these special moves
  getTacticWeight(tactic) {
    const isStopped =
      ["banishingFlat", "runningGrab"].includes(tactic.action) &&
      this.getActiveFireballs().length > 0;

    return isStopped ? 0 : super.getTacticWeight(tactic);
  }

  // The lightest button that gets there, those are faster or safer
  pickStrength(reaches) {
    const distance = this.getDistance();
    const strength = reaches.findIndex((reach) => reach >= distance);

    return strength < 0 ? HEAVY : strength;
  }

  // Stops just out of reach, like Cammy. A kick meant to stop him misses
  *walkIn() {
    if (!chance(this.settings.punish)) {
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

  *piledriver() {
    yield* this.holdWhile(
      () => this.getDistance() > PILEDRIVER_GRAB_REACH[HEAVY],
      400,
      FORWARD
    );
    yield* this.motion(
      halfCircle,
      PUNCHES[this.pickStrength(PILEDRIVER_GRAB_REACH)]
    );
    yield* this.finishMove();
  }

  *risingAttack() {
    yield* this.piledriver();
  }

  *runningGrab() {
    yield* this.motion(
      halfCircle,
      KICKS[this.pickStrength(RUNNING_GRAB_REACHES)]
    );
    yield* this.finishMove();
  }

  *banishingFlat(strength = this.pickStrength(BANISHING_FLAT_REACH)) {
    yield* this.motion(
      [[FORWARD], [Control.DOWN], [Control.DOWN, FORWARD]],
      PUNCHES[strength]
    );
    yield* this.finishMove();
  }

  *lariat(buttons = pickFrom([twoPunches, twoKicks])) {
    yield* this.hold(BUTTON_TIME, ...buttons);
    yield* this.finishMove();
  }

  *endCombo() {
    yield* this.banishingFlat(HEAVY);
  }

  *jumpIn() {
    if (!chance(SPLASH_CHANCE)) {
      yield* super.jumpIn();
      return;
    }

    yield* this.jump(FORWARD);
    yield* this.hold(randomBetween(SPLASH_DELAY));
    yield* this.hold(
      BUTTON_TIME,
      Control.DOWN,
      pickFrom([Control.HEAVY_PUNCH, Control.MEDIUM_KICK])
    );
    yield* this.finishMove();
  }

  // Someone who walks in might get close enough for a grab
  *stopApproach() {
    if (!chance(GRAB_APPROACH_CHANCE)) {
      yield* super.stopApproach();
      return;
    }

    yield* this.holdWhile(
      () => this.getDistance() > PILEDRIVER_GRAB_REACH[HEAVY],
      600,
      BACK,
      Control.DOWN
    );
    if (this.getDistance() <= PILEDRIVER_GRAB_REACH[HEAVY]) {
      yield* this.piledriver();
    }
  }

  *punish() {
    yield* this.holdWhile(
      () => this.getOpponentHeight() > LOW_HEIGHT,
      1000,
      Control.DOWN
    );

    const distance = this.getDistance();
    if (distance <= PILEDRIVER_GRAB_REACH[HEAVY]) {
      yield* this.piledriver();
    } else if (distance <= BANISHING_FLAT_REACH[HEAVY]) {
      yield* this.banishingFlat();
    } else {
      yield* super.punish();
    }
  }

  *antiAir() {
    if (!chance(LARIAT_ANTI_AIR_CHANCE)) {
      yield* this.guard(200);
      return;
    }

    yield* this.holdWhile(
      () => this.getDistance() > LARIAT_REACH && this.isOpponentInAir(),
      1000
    );

    if (this.getOpponentHeight() > LOW_HEIGHT) {
      yield* this.lariat(twoKicks);
    } else if (chance(this.settings.guard)) {
      yield* this.guard(200);
    }
  }

  // The lariat goes through it, and the hand of the Banishing Flat stops it
  *jumpOverFireball(fireball) {
    const time = this.getFireballTime(fireball);

    const [latest, earliest] = LARIAT_THROUGH_TIME;

    if (time > FLAT_ANSWER_TIME && chance(FLAT_ANSWER_CHANCE)) {
      yield* this.banishingFlat(LIGHT);
      return;
    }

    // Someone with long arms still hits him while he spins
    const canSpin = time > latest && !this.isOutranged();
    if (canSpin && chance(LARIAT_THROUGH_CHANCE)) {
      yield* this.holdWhile(
        () => this.getFireballTime(fireball) > earliest,
        3000
      );
      yield* this.lariat(twoPunches);
      return;
    }

    yield* super.jumpOverFireball(fireball);
  }
}
