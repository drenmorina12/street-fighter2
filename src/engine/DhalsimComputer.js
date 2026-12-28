import {
  BUTTON_TIME,
  DHALSIM_FIREBALL_JUMPS,
  dhalsimPokes,
  dhalsimTactics,
  LONG_PUNCH_REACH,
  LOW_HEIGHT,
  SLOW_JUMP_ATTACK_DELAY,
  STEEP_DIVE_DISTANCE,
  STRETCH_KICK_CHANCE,
  STRETCH_KICK_RANGE,
  TELEPORT_ANSWER_CHANCE,
  TELEPORT_ANSWER_TIME,
  YOGA_DISTANCE,
  YOGA_DIVE_DELAY,
  YOGA_FIRE_ANSWER_CHANCE,
  YOGA_FIRE_ANSWER_TIME,
  YOGA_SLIDE_REACH,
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

const HEAVY = 2;
const CLOSE_DISTANCE = [50, 110];
const SHORT_POKES = 5; // How many of them, the list starts with the shortest

const randomStrength = () => pickFrom([0, 1, 2]);

// Plays Dhalsim. The Yoga Fire is done like the Hadouken, so that one comes from
// ComputerPlayer
export class DhalsimComputer extends ComputerPlayer {
  tactics = dhalsimTactics;
  pokes = dhalsimPokes;
  hasAirSpecial = false;
  hasRisingCombo = false;
  fireballJumps = DHALSIM_FIREBALL_JUMPS;
  jumpAttackDelay = SLOW_JUMP_ATTACK_DELAY;
  counterReach = YOGA_SLIDE_REACH;

  canUseRisingAttack = () => false;

  // Someone who doesn't know him well gets too close
  *walkIn() {
    const isCareful = chance(this.settings.keepsDistance);

    this.walkInDistance = isCareful ? YOGA_DISTANCE : CLOSE_DISTANCE;
    yield* super.walkIn();
  }

  // And uses attacks that are too short, even when the long ones would reach
  *poke() {
    if (chance(this.settings.keepsDistance)) {
      yield* super.poke();
      return;
    }

    const { button, isLow } = pickFrom(this.pokes.slice(0, SHORT_POKES));
    yield* this.attack(button, isLow);
    yield* this.finishMove();
  }

  *yogaFlame(strength = randomStrength()) {
    yield* this.motion(
      [[Control.DOWN], [Control.DOWN, BACK], [BACK]],
      PUNCHES[strength]
    );
    yield* this.finishMove();
  }

  // Behind the opponent with a punch, away from them with a kick
  *teleport(button = pickFrom(PUNCHES)) {
    yield* this.motion(
      [[FORWARD], [Control.DOWN], [Control.DOWN, FORWARD]],
      button
    );
    yield* this.finishMove();
  }

  *escape() {
    yield* this.teleport(pickFrom(KICKS));
  }

  // Jumps and comes down feet or head first, steeper from close by
  *dive() {
    const button =
      this.getDistance() < STEEP_DIVE_DISTANCE
        ? Control.HEAVY_KICK
        : pickFrom([
            Control.LIGHT_KICK,
            Control.MEDIUM_KICK,
            Control.HEAVY_PUNCH,
          ]);

    yield* this.jump(FORWARD);
    yield* this.hold(randomBetween(YOGA_DIVE_DELAY));
    yield* this.hold(BUTTON_TIME, Control.DOWN, button);
    yield* this.finishMove();
  }

  // The chop goes straight up, the kick reaches further
  *antiAir() {
    const [closest, farthest] = STRETCH_KICK_RANGE;

    if (!chance(STRETCH_KICK_CHANCE)) {
      yield* this.guard(200);
      return;
    }

    yield* this.holdWhile(
      () => this.getDistance() > farthest && this.isOpponentInAir(),
      1000
    );

    if (this.isOpponentInAir() && this.getOpponentHeight() > LOW_HEIGHT) {
      const isClose = this.getDistance() < closest;
      yield* this.attack(
        isClose ? Control.HEAVY_PUNCH : Control.HEAVY_KICK,
        isClose
      );
      yield* this.finishMove();
    } else if (chance(this.settings.guard)) {
      yield* this.guard(200);
    }
  }

  // He doesn't have to wait until someone gets close
  *stopApproach() {
    yield* this.poke();
  }

  // Most of his attacks take too long for this
  *stopGrab() {
    yield* this.punish();
  }

  // Slides in, or hits from where he is
  *punish() {
    yield* this.holdWhile(
      () => this.getOpponentHeight() > LOW_HEIGHT,
      1000,
      Control.DOWN
    );

    const distance = this.getDistance();
    if (distance <= YOGA_SLIDE_REACH) {
      yield* this.longKick();
    } else if (distance <= LONG_PUNCH_REACH) {
      yield* this.attack(PUNCHES[HEAVY]);
      yield* this.finishMove();
    }
  }

  // A teleport goes through it, and a Yoga Fire stops it
  *jumpOverFireball(fireball) {
    const time = this.getFireballTime(fireball);

    if (time > TELEPORT_ANSWER_TIME && chance(TELEPORT_ANSWER_CHANCE)) {
      yield* this.teleport();
      return;
    }
    if (time > YOGA_FIRE_ANSWER_TIME && chance(YOGA_FIRE_ANSWER_CHANCE)) {
      yield* this.fireball();
      return;
    }

    yield* super.jumpOverFireball(fireball);
  }
}
