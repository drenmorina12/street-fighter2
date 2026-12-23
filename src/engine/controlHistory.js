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

function getCurrentControlSnapshot(time, id, direction) {
  const polledControls = {
    forward: control.isForward(id, direction),
    backward: control.isBackward(id, direction),
    down: control.isDown(id, direction),
    up: control.isUp(id, direction),
  };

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

export function pollControl(time, id, direction) {
  const currentControlSnapshot = getCurrentControlSnapshot(time, id, direction);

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
// cancelledBy direction before the button press makes it a different move
function haveDirectionsMatched(steps, id, pressTime, cancelledBy) {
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

// Returns the button that finished the special move, undefined if it wasn't done.
// Buttons pressed before earliestPress don't count
export function getSpecialMoveButton(specialMove, id, earliestPress) {
  const { sequence, cancelledBy } = specialMove;
  const directions = sequence.slice(0, -1);
  const buttons = specialMoveButtons[sequence.at(-1)];

  return buttons.find((button) => {
    const pressTime = getButtonPressTime(id, button);

    return (
      pressTime >= earliestPress &&
      haveDirectionsMatched(directions, id, pressTime, cancelledBy)
    );
  });
}
