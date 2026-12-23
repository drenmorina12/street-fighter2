import {
  ANNOUNCER_VOLUME,
  CHEERING_VOLUME,
  COUNTDOWN,
  COUNTDOWN_STEP_DURATION,
  FADE_DURATION,
  FIGHT_TEXT_DURATION,
  FINAL_VOICE_DURATION,
  MatchPhase,
  PERFECT_VOICE_DURATION,
  REMATCH_BLINK_DURATION,
  REMATCH_DELAY,
  ROUND_TEXT_DURATION,
  ROUND_VOICE_DURATION,
  RoundEnd,
  YOU_VOICE_DURATION,
} from "../../constants/match.js";
import { COMPUTER_ID } from "../../constants/computer.js";
import { SCREEN_HEIGHT, SCREEN_WIDTH } from "../../constants/game.js";
import { playSound } from "../../engine/soundHandler.js";
import { gameState } from "../../state/gameState.js";
import { drawFrame } from "../../utils/context.js";
import { drawCenteredText } from "../../utils/font.js";
import { LEFT_FIGHTER } from "./StatusBar.js";

const CENTER_X = SCREEN_WIDTH / 2;

// Dark band that keeps small text readable
const TEXT_BAND_Y = 51;
const TEXT_BAND_OPACITY = 0.6;

// The big messages in the middle of the screen, the voice that says them, and
// the fade between rounds
export class Announcer {
  image = document.querySelector('img[alt="misc"]');

  // prettier-ignore
  frames = new Map([
    ["fight", [16, 168, 63, 18]],
    ["round", [272, 168, 61, 21]],
    ["final-round", [256, 168, 77, 21]],
    ["time-over", [352, 112, 64, 30]],
    ["draw-game", [427, 114, 59, 26]],
    ["ko", [161, 1, 32, 14]],

    ["1", [106, 168, 9, 19]],
    ["2", [120, 168, 14, 19]],
    ["3", [136, 168, 13, 19]],
  ]);

  // prettier-ignore
  voices = {
    round: document.querySelector("audio#sound-announcer-round"),
    final: document.querySelector("audio#sound-announcer-final"),
    1: document.querySelector("audio#sound-announcer-1"),
    2: document.querySelector("audio#sound-announcer-2"),
    3: document.querySelector("audio#sound-announcer-3"),
    fight: document.querySelector("audio#sound-announcer-fight"),
    perfect: document.querySelector("audio#sound-announcer-perfect"),
    you: document.querySelector("audio#sound-announcer-you"),
    win: document.querySelector("audio#sound-announcer-win"),
    lose: document.querySelector("audio#sound-announcer-lose"),
  };
  soundCheering = document.querySelector("audio#sound-crowd-cheering");

  soundPhase = undefined;
  sounds = []; // Sounds of this phase that still have to play

  constructor(match) {
    this.match = match;
  }

  hasLostToComputer = () =>
    gameState.difficulty !== undefined &&
    this.match.getMatchWinnerId() === COMPUTER_ID;

  getIntroSounds() {
    const { voices } = this;
    const [first, second, delay] = this.match.isFinalRound()
      ? [voices.final, voices.round, FINAL_VOICE_DURATION]
      : [voices.round, voices[gameState.round], ROUND_VOICE_DURATION];

    return [
      { time: FADE_DURATION, sound: first },
      { time: FADE_DURATION + delay, sound: second },
      ...COUNTDOWN.map((number, step) => ({
        time:
          FADE_DURATION + ROUND_TEXT_DURATION + step * COUNTDOWN_STEP_DURATION,
        sound: voices[number],
      })),
    ];
  }

  getResultSounds() {
    const { winnerId, bonus } = this.match;
    const sounds = [];

    if (winnerId === undefined) {
      return sounds;
    }

    if (bonus.isPerfect) {
      sounds.push({ time: 0, sound: this.voices.perfect });
    }

    // The crowd cheers for the winner of the match
    if (
      this.match.isMatchOver() &&
      winnerId === this.match.getMatchWinnerId()
    ) {
      sounds.push({
        time: PERFECT_VOICE_DURATION,
        sound: this.soundCheering,
        volume: CHEERING_VOLUME,
      });
    }

    return sounds;
  }

  // The sounds of a phase in order, with their time since the phase started
  getSounds(phase) {
    switch (phase) {
      case MatchPhase.INTRO:
        return this.getIntroSounds();
      case MatchPhase.FIGHT:
        return [{ time: 0, sound: this.voices.fight }];
      case MatchPhase.RESULT:
        return this.getResultSounds();
      case MatchPhase.MATCH_OVER:
        if (this.match.getMatchWinnerId() === undefined) return [];
        return [
          { time: 0, sound: this.voices.you },
          {
            time: YOU_VOICE_DURATION,
            sound: this.hasLostToComputer()
              ? this.voices.lose
              : this.voices.win,
          },
        ];
      default:
        return [];
    }
  }

  update() {
    const { phase, elapsed } = this.match;

    if (phase !== this.soundPhase) {
      this.soundPhase = phase;
      this.sounds = this.getSounds(phase);
    }

    // Several can be due at once if the browser tab was hidden for a while.
    // Only the last one still fits what is on the screen
    let next;
    while (this.sounds.length > 0 && this.sounds[0].time <= elapsed) {
      next = this.sounds.shift();
    }

    if (next) {
      playSound(next.sound, next.volume ?? ANNOUNCER_VOLUME);
    }
  }

  drawFrame(ctx, frameKey, centerX, y, scale = 1) {
    const frame = this.frames.get(frameKey);
    const x = Math.floor(centerX - (frame[2] * scale) / 2);

    drawFrame(ctx, this.image, frame, x, y, 1, scale);
  }

  drawText(ctx, text, y, { centerX = CENTER_X, scale = 1 } = {}) {
    drawCenteredText(ctx, this.image, text, centerX, y, scale);
  }

  // Fills the screen with see-through black, or only a band of it
  drawShade(ctx, opacity, y = 0, height = SCREEN_HEIGHT) {
    ctx.globalAlpha = Math.min(1, Math.max(0, opacity));
    ctx.fillStyle = "#000";
    ctx.fillRect(0, y, SCREEN_WIDTH, height);
    ctx.globalAlpha = 1;
  }

  drawIntro(ctx) {
    const elapsed = this.match.elapsed - FADE_DURATION;

    if (elapsed < 0) {
      return;
    }

    if (elapsed < ROUND_TEXT_DURATION) {
      if (this.match.isFinalRound()) {
        this.drawFrame(ctx, "final-round", CENTER_X, 80);
      } else {
        this.drawFrame(ctx, "round", CENTER_X - 10, 80);
        this.drawFrame(ctx, String(gameState.round), CENTER_X + 34, 80);
      }
      return;
    }

    const step = Math.floor(
      (elapsed - ROUND_TEXT_DURATION) / COUNTDOWN_STEP_DURATION
    );
    if (step < COUNTDOWN.length) {
      this.drawFrame(ctx, String(COUNTDOWN[step]), CENTER_X, 72, 2);
    }
  }

  drawRoundOver(ctx) {
    if (this.match.roundEnd === RoundEnd.TIME_OVER) {
      this.drawFrame(ctx, "time-over", CENTER_X, 72);
      return;
    }

    if (this.match.roundEnd === RoundEnd.DOUBLE_KO) {
      this.drawText(ctx, "DOUBLE", 54);
    }
    this.drawFrame(ctx, "ko", CENTER_X, 68, 3);
  }

  drawResult(ctx) {
    const { winnerId, bonus } = this.match;

    if (winnerId === undefined) {
      this.drawFrame(ctx, "draw-game", CENTER_X, 72);
      return;
    }

    const name = gameState.fighters[winnerId].id.toUpperCase();

    const bonusY = bonus.isPerfect ? 92 : 79;

    this.drawShade(
      ctx,
      TEXT_BAND_OPACITY,
      TEXT_BAND_Y,
      bonusY + 14 - TEXT_BAND_Y
    );
    this.drawText(ctx, `${name} WINS`, 55, { scale: 2 });
    if (bonus.isPerfect) {
      this.drawText(ctx, "PERFECT!", 79);
    }
    this.drawText(ctx, `TIME ${bonus.time}  VITAL ${bonus.vital}`, bonusY);
  }

  drawMatchOver(ctx) {
    const { elapsed } = this.match;
    const winnerId = this.match.getMatchWinnerId();
    const promptY = winnerId === undefined ? 85 : 72;

    if (winnerId === undefined) {
      this.drawShade(ctx, TEXT_BAND_OPACITY, TEXT_BAND_Y + 32, 40);
      this.drawFrame(ctx, "draw-game", CENTER_X, 53);
    } else if (gameState.difficulty !== undefined) {
      this.drawShade(ctx, TEXT_BAND_OPACITY, TEXT_BAND_Y, 58);
      this.drawText(ctx, this.hasLostToComputer() ? "YOU LOSE" : "YOU WIN", 55);
    } else {
      const isLeftWinner = winnerId === LEFT_FIGHTER;

      this.drawShade(ctx, TEXT_BAND_OPACITY, TEXT_BAND_Y, 58);
      this.drawText(ctx, isLeftWinner ? "YOU WIN" : "YOU LOSE", 55, {
        centerX: SCREEN_WIDTH / 4,
      });
      this.drawText(ctx, isLeftWinner ? "YOU LOSE" : "YOU WIN", 55, {
        centerX: (SCREEN_WIDTH / 4) * 3,
      });
    }

    const isBlinkedOff =
      Math.floor(elapsed / REMATCH_BLINK_DURATION) % 2 === 1;
    if (elapsed < REMATCH_DELAY || isBlinkedOff) {
      return;
    }
    this.drawText(ctx, "PRESS ANY ATTACK", promptY);
    this.drawText(ctx, "FOR A REMATCH", promptY + 12);
    this.drawText(ctx, "ESC FOR THE MENU", promptY + 24);
  }

  draw(ctx) {
    const { phase, elapsed } = this.match;

    switch (phase) {
      case MatchPhase.INTRO:
        this.drawIntro(ctx);
        this.drawShade(ctx, 1 - elapsed / FADE_DURATION);
        break;
      case MatchPhase.FIGHT:
        if (elapsed < FIGHT_TEXT_DURATION) {
          this.drawFrame(ctx, "fight", CENTER_X, 80);
        }
        break;
      case MatchPhase.ROUND_OVER:
        this.drawRoundOver(ctx);
        break;
      case MatchPhase.RESULT:
        this.drawResult(ctx);
        break;
      case MatchPhase.MATCH_OVER:
        this.drawMatchOver(ctx);
        break;
      case MatchPhase.FADE_OUT:
        this.drawShade(ctx, elapsed / FADE_DURATION);
        break;
    }
  }
}
