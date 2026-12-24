import {
  CLOSE_COMBO_REACH,
  MAX_FIREBALL_JUMP_CHANCE,
  RUSH_JUMP_CHANCE,
  TacticKind,
} from "../constants/computer.js";
import { Control } from "../constants/control.js";
import { ChargeComputer } from "./ChargeComputer.js";
import { pickFrom } from "./ComputerPlayer.js";

// Plays a charge fighter without a fireball, who flies at the opponent instead
export class RushComputer extends ChargeComputer {
  hasRisingCombo = false;

  // Walking in would lose the charge, so from close by it kicks right away
  *combo() {
    if (
      !this.canUseForwardSpecial() ||
      this.getDistance() > CLOSE_COMBO_REACH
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

  // Fireballs stop these special moves
  getTacticWeight(tactic) {
    const isStopped =
      tactic.kind === TacticKind.SPECIAL &&
      this.getActiveFireballs().length > 0;

    return isStopped ? 0 : super.getTacticWeight(tactic);
  }

  // Without a fireball of its own, it has to get past them more often
  getFireballJumpChance() {
    return Math.min(
      super.getFireballJumpChance() + RUSH_JUMP_CHANCE * this.settings.punish,
      MAX_FIREBALL_JUMP_CHANCE
    );
  }
}
