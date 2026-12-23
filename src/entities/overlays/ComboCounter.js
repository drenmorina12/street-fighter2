import { COMBO_TEXT_DURATION } from "../../constants/fighter.js";
import { SCREEN_WIDTH } from "../../constants/game.js";
import { drawText, getTextWidth } from "../../utils/font.js";
import { LEFT_FIGHTER } from "./StatusBar.js";

const TEXT_POSITION = { x: 16, y: 60 };

// Shows "2 HITS" on the attacker's side when hits land in a row
export class ComboCounter {
  image = document.querySelector('img[alt="misc"]');

  constructor(fighters) {
    this.combos = fighters.map((fighter) => ({
      fighter,
      lastHits: 0,
      text: "",
      hideTime: 0,
    }));
  }

  update(time) {
    for (const combo of this.combos) {
      const { comboHits } = combo.fighter.opponent;

      if (comboHits !== combo.lastHits && comboHits > 1) {
        combo.text = `${comboHits} HITS`;
        combo.hideTime = time.previous + COMBO_TEXT_DURATION;
      }
      combo.lastHits = comboHits;

      if (time.previous > combo.hideTime) {
        combo.text = "";
      }
    }
  }

  draw(ctx) {
    for (const { fighter, text } of this.combos) {
      const x =
        fighter.playerId === LEFT_FIGHTER
          ? TEXT_POSITION.x
          : SCREEN_WIDTH - TEXT_POSITION.x - getTextWidth(text);

      drawText(ctx, this.image, text, x, TEXT_POSITION.y);
    }
  }
}
