import {
  BUTTON_TIME,
  guilePokes,
  guileTactics,
} from "../constants/computer.js";
import { Control } from "../constants/control.js";
import { SpecialMoveDirection } from "../constants/fighter.js";
import {
  BACK,
  chance,
  ComputerPlayer,
  FORWARD,
  KICKS,
  pickFrom,
  PUNCHES,
} from "./ComputerPlayer.js";
import { CHARGE_TIME, isCharged } from "./controlHistory.js";

// Charges both special moves and blocks at the same time
const CHARGE_CONTROLS = [BACK, Control.DOWN];

// Any less, and there is no time to finish a Sonic Boom before it arrives
const FIREBALL_ANSWER_TIME = 300;

// Plays Guile. His special moves need a charge, so it holds back and down
// whenever there is nothing else to do
export class GuileComputer extends ComputerPlayer {
  tactics = guileTactics;
  pokes = guilePokes;
  crouchControls = CHARGE_CONTROLS;
  waitingControls = CHARGE_CONTROLS;
  hasAirSpecial = false;

  canUseFireball = () =>
    isCharged(this.time, this.fighter.playerId, SpecialMoveDirection.BACKWARD);
  canUseRisingAttack = () =>
    isCharged(this.time, this.fighter.playerId, SpecialMoveDirection.DOWN);

  *finishMove() {
    const isCharging = chance(this.settings.guard);

    yield* super.finishMove(...(isCharging ? CHARGE_CONTROLS : []));
  }

  // Sonic Boom, charges first if it has to
  *fireball(strength = pickFrom([0, 1, 2])) {
    yield* this.holdWhile(
      () => !this.canUseFireball(),
      CHARGE_TIME * 1.5,
      ...CHARGE_CONTROLS
    );
    yield* this.hold(BUTTON_TIME, FORWARD, PUNCHES[strength]);
    yield* this.finishMove();
  }

  // Flash Kick. Without a charge, the uppercut from a crouch
  *risingAttack(strength = pickFrom([0, 1, 2])) {
    if (this.canUseRisingAttack()) {
      yield* this.hold(BUTTON_TIME, Control.UP, KICKS[strength]);
    } else {
      yield* this.attack(Control.HEAVY_PUNCH, true);
    }
    yield* this.finishMove();
  }

  *sobat() {
    yield* this.attack(Control.MEDIUM_KICK);
    yield* this.finishMove();
  }

  // A charged Sonic Boom cancels the other fireball
  *jumpOverFireball(fireball) {
    if (
      this.canUseFireball() &&
      this.getFireballTime(fireball) > FIREBALL_ANSWER_TIME
    ) {
      yield* this.fireball();
      return;
    }

    yield* super.jumpOverFireball(fireball);
  }
}
