import { Control } from "../constants/control.js";
import {
  SpecialMoveButton,
  SpecialMoveDirection,
} from "../constants/fighter.js";
import * as control from "./InputHandler.js";

const HISTORY_CAP = 20;

// The steps of a special move have to follow each other within this time
export const MOVE_DELAY = 200;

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
// With isLastHeld, the last direction still has to be held during the button press
function haveDirectionsMatched(directions, id, pressTime, isLastHeld) {
  const history = controlHistory[id];

  let index = 0;
  let deadline = pressTime - MOVE_DELAY;

  for (const [step, direction] of [...directions].reverse().entries()) {
    while (index < history.length && history[index].move !== direction) {
      index += 1;
    }
    if (index === history.length) {
      return false;
    }

    // A direction ends when the next one starts
    const endTime = history[index - 1]?.time ?? Infinity;
    if (endTime < deadline) {
      return false;
    }
    if (step === 0 && isLastHeld && endTime <= pressTime) {
      return false;
    }

    while (history[index + 1]?.move === direction) {
      index += 1;
    }
    deadline = history[index].time - MOVE_DELAY;
    index += 1;
  }

  return true;
}

// Returns the button that finished the special move, undefined if it wasn't done.
// Buttons pressed before earliestPress don't count
export function getSpecialMoveButton(specialMove, id, earliestPress) {
  const directions = specialMove.sequence.slice(0, -1);
  const buttons = specialMoveButtons[specialMove.sequence.at(-1)];

  return buttons.find((button) => {
    const pressTime = getButtonPressTime(id, button);

    return (
      pressTime >= earliestPress &&
      haveDirectionsMatched(directions, id, pressTime, specialMove.isLastHeld)
    );
  });
}
