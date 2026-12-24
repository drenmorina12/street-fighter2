import { guilePokes, guileTactics } from "../constants/computer.js";
import { Control } from "../constants/control.js";
import { ChargeComputer } from "./ChargeComputer.js";
import { pickFrom, PUNCHES } from "./ComputerPlayer.js";

// Any less, and there is no time to finish a Sonic Boom before it arrives
const FIREBALL_ANSWER_TIME = 300;

// Plays Guile. His rising attack is the Flash Kick
export class GuileComputer extends ChargeComputer {
  tactics = guileTactics;
  pokes = guilePokes;

  canUseFireball = () => this.canUseForwardSpecial();

  // Sonic Boom
  *fireball(strength = pickFrom([0, 1, 2])) {
    yield* this.forwardSpecial(PUNCHES[strength]);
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
