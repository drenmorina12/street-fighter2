import { FRAME_TIME } from "./game.js";

export const MatchPhase = {
  INTRO: "intro",
  FIGHT: "fight",
  ROUND_OVER: "round-over",
  RESULT: "result",
  MATCH_OVER: "match-over",
  FADE_OUT: "fade-out",
};

export const RoundEnd = {
  KO: "ko",
  DOUBLE_KO: "double-ko",
  TIME_OVER: "time-over",
};

export const ROUND_TIME = 99;
export const WINS_NEEDED = 2;
export const MAX_ROUNDS = 4; // Only reached if a round ends in a draw
export const FINAL_ROUND = 3; // From this round on, the intro says "F.ROUND"

export const TIME_BONUS = 100; // Score for each second left
export const VITAL_BONUS = 100; // Score for each hit point left

export const KO_FREEZE_DELAY = 45 * FRAME_TIME;

// Durations in milliseconds
export const FADE_DURATION = 400;
export const ROUND_TEXT_DURATION = 1500; // Long enough to say "Final round"
export const COUNTDOWN = [3, 2, 1]; // Empty this to go straight to "FIGHT!"
export const COUNTDOWN_STEP_DURATION = 500;
export const FIGHT_TEXT_DURATION = 800;
export const ROUND_OVER_MIN_DURATION = 2200;
export const RESULT_DURATION = 3500;
export const REMATCH_DELAY = 1000;
export const REMATCH_BLINK_DURATION = 500;

// The announcer says one word per file. These are the times until the next word
export const ROUND_VOICE_DURATION = 800;
export const FINAL_VOICE_DURATION = 700;
export const YOU_VOICE_DURATION = 500;
export const PERFECT_VOICE_DURATION = 500;

export const ANNOUNCER_VOLUME = 0.07;
export const CHEERING_VOLUME = 0.05;

export const INTRO_DURATION =
  FADE_DURATION +
  ROUND_TEXT_DURATION +
  COUNTDOWN.length * COUNTDOWN_STEP_DURATION;
