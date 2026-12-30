import { STEP_TIME } from "../constants/game.js";

// A 60 Hz monitor is never exactly that fast. If it's this close, every frame is
// one step, so none is shown twice or left out. Same for 120 or 240 Hz
const MONITOR_TOLERANCE = 0.05;

// Part of a step. A frame that comes this much too early still gets its step
const EARLY_TOLERANCE = 0.25;

// After a longer break, the game just goes on where it stopped
const MAX_STEPS = 6;

function getSteadyTime(time) {
  const framesPerStep = Math.max(Math.round(STEP_TIME / time), 1);
  const steadyTime = STEP_TIME / framesPerStep;

  return Math.abs(time / steadyTime - 1) <= MONITOR_TOLERANCE
    ? steadyTime
    : time;
}

// Splits the time into steps that always have the same length. Slow monitors
// need more than one per frame, fast ones have frames without any
export class StepClock {
  lastFrameTime = undefined;
  timeLeft = 0; // That hasn't become a step yet

  // How many steps the game has to take in this frame
  getSteps(time) {
    this.timeLeft += getSteadyTime(time - (this.lastFrameTime ?? time));
    this.lastFrameTime = time;

    const steps = Math.floor(this.timeLeft / STEP_TIME + EARLY_TOLERANCE);
    this.timeLeft -= steps * STEP_TIME;

    return Math.min(steps, MAX_STEPS);
  }
}
