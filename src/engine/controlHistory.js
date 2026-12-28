import { Control } from "../constants/control.js";
import {
  SpecialMoveButton,
  SpecialMoveDirection,
} from "../constants/fighter.js";
import * as control from "./InputHandler.js";

const HISTORY_CAP = 20;

// How long a button press is remembered for a special move
export const MOVE_DELAY = 200;

// The steps of a special move have to follow each other within this time. Lower
// makes special moves harder, higher makes them come out by accident
export const DIRECTION_DELAY = 300;

// Charge moves: how long the direction has to be held, how long the charge lasts
// after letting go, and how early the button can come before the last direction
export const CHARGE_TIME = 800;
const CHARGE_KEEP_TIME = 250;
const CHARGE_EARLY_PRESS = 100;

// Moves that need two buttons: how far apart they can be pressed
const PAIR_TIME = 100;

// Moves that need fast tapping: how long the taps can take in total
export const TAPPING_TIME = 800;

// What can be charged, and the direction that uses the charge
const chargeEnds = {
  [SpecialMoveDirection.BACKWARD]: SpecialMoveDirection.FORWARD,
  [SpecialMoveDirection.DOWN]: SpecialMoveDirection.UP,
};

const createCharges = () => ({
  [SpecialMoveDirection.BACKWARD]: { fullUntil: -Infinity },
  [SpecialMoveDirection.DOWN]: { fullUntil: -Infinity },
});

// - heldSince: when the player started holding the direction
// - fullUntil: the last time it was held for long enough
// - usedAt: when the opposite direction was pressed with a full charge
const charges = [createCharges(), createCharges()];

export const controlHistory = [
  [
    {
      time: 0,
      move: undefined,
      buttons: [false, false, false, false, false, false],
    },
  ],
  [
    {
      time: 0,
      move: undefined,
      buttons: [false, false, false, false, false, false],
    },
  ],
];

export const buttonOrder = [
  Control.LIGHT_KICK,
  Control.MEDIUM_KICK,
  Control.HEAVY_KICK,
  Control.LIGHT_PUNCH,
  Control.MEDIUM_PUNCH,
  Control.HEAVY_PUNCH,
];

const specialMoveButtons = {
  [SpecialMoveButton.ANY_PUNCH]: [
    Control.LIGHT_PUNCH,
    Control.MEDIUM_PUNCH,
    Control.HEAVY_PUNCH,
  ],
  [SpecialMoveButton.ANY_KICK]: [
    Control.LIGHT_KICK,
    Control.MEDIUM_KICK,
    Control.HEAVY_KICK,
  ],
};

function getMoveDirection(controls) {
  if (controls.forward) {
    if (controls.down) return SpecialMoveDirection.FORWARD_DOWN;
    if (controls.up) return SpecialMoveDirection.FORWARD_UP;
    return SpecialMoveDirection.FORWARD;
  } else if (controls.backward) {
    if (controls.down) return SpecialMoveDirection.BACKWARD_DOWN;
    if (controls.up) return SpecialMoveDirection.BACKWARD_UP;
    return SpecialMoveDirection.BACKWARD;
  } else if (controls.down) {
    return SpecialMoveDirection.DOWN;
  } else if (controls.up) {
    return SpecialMoveDirection.UP;
  }

  return SpecialMoveDirection.NONE;
}

const isSideways = ({ move }) =>
  move === SpecialMoveDirection.FORWARD ||
  move === SpecialMoveDirection.BACKWARD;

function getCurrentControlSnapshot(time, id, polledControls) {
  return {
    time: time.previous,
    move: getMoveDirection(polledControls),
    buttons: buttonOrder.map((button) => control.isControlDown(id, button)),
  };
}

function isLastSnapshotDifferent(snapshot, id) {
  if (
    controlHistory[id][0].move !== snapshot.move ||
    controlHistory[id][0].buttons.some(
      (button, index) => snapshot.buttons[index] !== button
    )
  ) {
    return true;
  }

  return false;
}

// Diagonals charge both of their directions. This isn't in the history, because
// a charge can take longer than what it remembers
function updateCharges({ previous }, id, polledControls) {
  for (const [direction, end] of Object.entries(chargeEnds)) {
    const charge = charges[id][direction];

    if (polledControls[end]) {
      if (previous <= charge.fullUntil + CHARGE_KEEP_TIME) {
        charge.usedAt = previous;
        charge.fullUntil = -Infinity;
      }
      charge.heldSince = undefined;
    } else if (polledControls[direction]) {
      charge.heldSince ??= previous;
      if (previous >= charge.heldSince + CHARGE_TIME) {
        charge.fullUntil = previous;
      }
    } else {
      charge.heldSince = undefined;
    }
  }
}

export const isCharged = (time, id, direction) =>
  time <= charges[id][direction].fullUntil + CHARGE_KEEP_TIME;

export function pollControl(time, id, direction) {
  const polledControls = {
    [SpecialMoveDirection.FORWARD]: control.isForward(id, direction),
    [SpecialMoveDirection.BACKWARD]: control.isBackward(id, direction),
    [SpecialMoveDirection.DOWN]: control.isDown(id),
    [SpecialMoveDirection.UP]: control.isUp(id),
  };
  updateCharges(time, id, polledControls);

  const currentControlSnapshot = getCurrentControlSnapshot(
    time,
    id,
    polledControls
  );

  if (!isLastSnapshotDifferent(currentControlSnapshot, id)) {
    return;
  }

  // if (id === 0) {
  //   console.log(currentControlSnapshot);
  // }

  controlHistory[id].unshift(currentControlSnapshot);
  if (controlHistory[id].length >= HISTORY_CAP) {
    controlHistory[id].pop();
  }
}

// When the button was last pressed, undefined if the history doesn't have it
export function getButtonPressTime(id, button) {
  const history = controlHistory[id];
  const buttonIndex = buttonOrder.indexOf(button);

  let index = history.findIndex(({ buttons }) => buttons[buttonIndex]);
  if (index === -1) {
    return undefined;
  }

  while (history[index + 1]?.buttons[buttonIndex]) {
    index += 1;
  }
  return history[index].time;
}

// Goes back through the history to check that the directions were done in order.
// A step can be a list, then any of its directions will do. Going on to the
// cancelledBy direction before the button press makes it a different move.
// Usually there can be other directions in between, but with isStrict not
// forward or backward
function haveDirectionsMatched(
  steps,
  id,
  pressTime,
  { cancelledBy, isStrict }
) {
  const history = controlHistory[id];

  let index = 0;
  let stepStart = 0;
  let deadline = pressTime - DIRECTION_DELAY;

  for (const [stepIndex, step] of [...steps].reverse().entries()) {
    const isLastStep = stepIndex === 0;
    const directions = [step].flat();

    while (
      index < history.length &&
      !directions.includes(history[index].move)
    ) {
      const { move, time } = history[index];

      if (isLastStep && move === cancelledBy && time <= pressTime) {
        return false;
      }
      if (isStrict && !isLastStep && isSideways(history[index])) {
        return false;
      }
      index += 1;
    }
    if (index === history.length) {
      return false;
    }

    stepStart = index;

    // A direction ends when the next one starts
    const endTime = history[index - 1]?.time ?? Infinity;
    const { move } = history[index];

    while (history[index + 1]?.move === move) {
      index += 1;
    }
    const startTime = history[index].time;

    if (endTime < deadline) {
      return false;
    }

    // Holding the last direction for longer is just walking or blocking
    const heldTime = Math.min(endTime, pressTime) - startTime;
    if (isLastStep && heldTime > DIRECTION_DELAY) {
      return false;
    }

    deadline = startTime - DIRECTION_DELAY;
    index += 1;
  }

  // Crouching again after a step to the side is not part of the motion, just a
  // normal crouch. Coming back from a diagonal is fine
  const motion = history
    .slice(0, stepStart)
    .filter(({ time }) => time <= pressTime);
  const lastSideways = Math.max(motion.findIndex(isSideways), 0);

  return !motion
    .slice(0, lastSideways)
    .some(({ move }) => move === SpecialMoveDirection.DOWN);
}

function isChargeUsed(charge, id, pressTime) {
  const { usedAt } = charges[id][charge];

  return (
    pressTime >= usedAt - CHARGE_EARLY_PRESS &&
    pressTime <= usedAt + DIRECTION_DELAY
  );
}

// Returns the last one of the buttons, if they were pressed often enough in a
// short time. It doesn't matter which ones
function getTappedButton(buttons, taps, id, earliestPress) {
  const history = controlHistory[id];

  const presses = history.flatMap((snapshot, index) =>
    buttons
      .filter((button) => {
        const buttonIndex = buttonOrder.indexOf(button);
        return (
          snapshot.buttons[buttonIndex] &&
          !history[index + 1]?.buttons[buttonIndex]
        );
      })
      .map((button) => ({ button, time: snapshot.time }))
  );
  const first = presses[taps - 1];
  const last = presses[0];

  if (
    first &&
    last.time >= earliestPress &&
    last.time - first.time <= TAPPING_TIME
  ) {
    return last.button;
  }
}

// Returns the last one of the buttons, if two of them were pressed together
function getPairedButton(buttons, id, earliestPress) {
  const [last, first] = buttons
    .map((button) => ({ button, time: getButtonPressTime(id, button) }))
    .filter(({ time }) => time >= earliestPress)
    .sort((a, b) => b.time - a.time);

  if (first && last.time - first.time <= PAIR_TIME) {
    return last.button;
  }
}

// Returns the button that finished the special move, undefined if it wasn't done.
// Buttons pressed before earliestPress don't count
export function getSpecialMoveButton(specialMove, id, earliestPress) {
  const { sequence, charge, taps, isPair } = specialMove;
  const directions = sequence.slice(0, -1);
  const buttons = specialMoveButtons[sequence.at(-1)];

  if (taps) {
    return getTappedButton(buttons, taps, id, earliestPress);
  }
  if (isPair) {
    return getPairedButton(buttons, id, earliestPress);
  }

  return buttons.find((button) => {
    const pressTime = getButtonPressTime(id, button);

    return (
      pressTime >= earliestPress &&
      (charge
        ? isChargeUsed(charge, id, pressTime)
        : haveDirectionsMatched(directions, id, pressTime, specialMove))
    );
  });
}
