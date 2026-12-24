import { BUTTON_TIME } from "../constants/computer.js";
import { Control } from "../constants/control.js";
import { SpecialMoveDirection } from "../constants/fighter.js";
import {
  BACK,
  chance,
  ComputerPlayer,
  FORWARD,
  KICKS,
  pickFrom,
} from "./ComputerPlayer.js";
import { CHARGE_TIME, isCharged } from "./controlHistory.js";

// Charges in both directions and blocks at the same time
const CHARGE_CONTROLS = [BACK, Control.DOWN];

// Plays a fighter whose special moves need a charge. It holds back and down
// whenever there is nothing else to do
export class ChargeComputer extends ComputerPlayer {
  crouchControls = CHARGE_CONTROLS;
  waitingControls = CHARGE_CONTROLS;
  hasAirSpecial = false;

  canUseForwardSpecial = () =>
    isCharged(this.time, this.fighter.playerId, SpecialMoveDirection.BACKWARD);
  canUseRisingAttack = () =>
    isCharged(this.time, this.fighter.playerId, SpecialMoveDirection.DOWN);

  *finishMove() {
    const isCharging = chance(this.settings.guard);

    yield* super.finishMove(...(isCharging ? CHARGE_CONTROLS : []));
  }

  // Hold back, then forward and the button. Charges first if it has to
  *forwardSpecial(button) {
    yield* this.holdWhile(
      () => !this.canUseForwardSpecial(),
      CHARGE_TIME * 1.5,
      ...CHARGE_CONTROLS
    );
    yield* this.hold(BUTTON_TIME, FORWARD, button);
    yield* this.finishMove();
  }

  // Hold down, then up and a kick. Without a charge, the heavy punch from a
  // crouch
  *risingAttack(strength = pickFrom([0, 1, 2])) {
    if (this.canUseRisingAttack()) {
      yield* this.hold(BUTTON_TIME, Control.UP, KICKS[strength]);
    } else {
      yield* this.attack(Control.HEAVY_PUNCH, true);
    }
    yield* this.finishMove();
  }
}
