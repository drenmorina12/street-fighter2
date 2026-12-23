import { Fighter } from "./Fighter.js";
import {
  AIR_TATSUMAKI_BOOST,
  FighterAttackStrength,
  FighterAttackType,
  FighterState,
  LOUD_VOICE_VOLUME,
  SHORYUKEN_VELOCITY,
  SpecialMoveButton,
  SpecialMoveDirection,
  TATSUMAKI_HEIGHT,
  TATSUMAKI_SPINS,
  TATSUMAKI_VELOCITY,
  jumpAttackStates,
  jumpStates,
  specialMoveValidFrom,
} from "../../constants/fighter.js";
import { STAGE_FLOOR } from "../../constants/stage.js";
import { playSound } from "../../engine/soundHandler.js";
import { Fireball } from "./special/Fireball.js";

// Frames of the Tatsumaki animations
const TATSUMAKI_SPIN = { first: 4, last: 7 };
const AIR_TATSUMAKI_SPIN = { first: 2, last: 5 };

const SHORYUKEN_TAKE_OFF = 2;

// Ken and Ryu share their special moves
export class Shoto extends Fighter {
  // Earlier moves win if an input matches more than one. The diagonals count as
  // the end of a move too, because it's hard to let go of down in time on a
  // keyboard
  specialMoves = [
    {
      state: FighterState.SHORYUKEN,
      sequence: [
        SpecialMoveDirection.FORWARD,
        SpecialMoveDirection.DOWN,
        SpecialMoveDirection.FORWARD_DOWN,
        SpecialMoveButton.ANY_PUNCH,
      ],
      // Walking forward into a Hadouken goes through the same directions, but
      // ends on forward
      cancelledBy: SpecialMoveDirection.FORWARD,
    },
    {
      state: FighterState.SPECIAL_1,
      sequence: [
        SpecialMoveDirection.DOWN,
        [SpecialMoveDirection.FORWARD, SpecialMoveDirection.FORWARD_DOWN],
        SpecialMoveButton.ANY_PUNCH,
      ],
    },
    {
      state: FighterState.TATSUMAKI,
      sequence: [
        SpecialMoveDirection.DOWN,
        [SpecialMoveDirection.BACKWARD, SpecialMoveDirection.BACKWARD_DOWN],
        SpecialMoveButton.ANY_KICK,
      ],
    },
    {
      state: FighterState.AIR_TATSUMAKI,
      sequence: [
        SpecialMoveDirection.DOWN,
        [SpecialMoveDirection.BACKWARD, SpecialMoveDirection.BACKWARD_DOWN],
        SpecialMoveButton.ANY_KICK,
      ],
    },
  ];

  gravity = 1000;

  fireball = { fired: false, strength: undefined };
  specialButton = undefined;
  spinsLeft = 0;

  constructor(playerId, onAttackHit, entityList) {
    super(playerId, onAttackHit, entityList);

    this.states[FighterState.SPECIAL_1] = {
      init: this.handleHadoukenInit.bind(this),
      update: this.handleHadoukenState.bind(this),
      shadow: [1.6, 1, 22, 0],
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.SHORYUKEN] = {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleShoryukenInit.bind(this),
      update: this.handleShoryukenState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.TATSUMAKI] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleTatsumakiInit.bind(this),
      update: this.handleTatsumakiState.bind(this),
      validFrom: specialMoveValidFrom,
    };
    this.states[FighterState.AIR_TATSUMAKI] = {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleAirTatsumakiInit.bind(this),
      update: this.handleAirTatsumakiState.bind(this),
      validFrom: [...jumpStates, ...jumpAttackStates],
    };
    this.states[FighterState.SPECIAL_LAND] = {
      init: this.handleJumpLandInit.bind(this),
      update: this.handleSpecialLandState.bind(this),
      validFrom: [
        FighterState.SHORYUKEN,
        FighterState.TATSUMAKI,
        FighterState.AIR_TATSUMAKI,
      ],
    };

    this.states[FighterState.IDLE].validFrom.push(
      FighterState.SPECIAL_1,
      FighterState.SPECIAL_LAND
    );
  }

  // Hadouken

  handleHadoukenInit(_, strength) {
    this.resetVelocities();
    playSound(this.voiceHadouken);
    this.fireball = { fired: false, strength };
  }

  handleHadoukenState(time) {
    if (!this.fireball.fired && this.animationFrame === 3) {
      this.fireball.fired = true;
      this.entityList.add.call(
        this.entityList,
        Fireball,
        time,
        this,
        this.fireball.strength
      );
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  // Shoryuken and Tatsumaki

  handleShoryukenInit(_, button) {
    this.resetVelocities();
    this.attackStruck = false;
    this.specialButton = button;
    playSound(this.voiceShoryuken, LOUD_VOICE_VOLUME);
  }

  // Falls until the feet touch the floor
  handleSpecialFall(time) {
    this.velocity.y += this.gravity * time.secondsPassed;

    if (this.velocity.y > 0 && this.position.y >= STAGE_FLOOR) {
      this.position.y = STAGE_FLOOR;
      this.changeState(FighterState.SPECIAL_LAND, time);
    }
  }

  handleSpecialLandState(time) {
    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  // The first frames have no hurtboxes and the rising one has none for the
  // feet, so the Shoryuken goes through attacks and over fireballs
  handleShoryukenState(time) {
    if (this.animationFrame < SHORYUKEN_TAKE_OFF) {
      return;
    }

    if (this.position.y === STAGE_FLOOR && this.velocity.y === 0) {
      this.velocity = { ...SHORYUKEN_VELOCITY[this.specialButton] };
    }
    this.handleSpecialFall(time);
  }

  handleTatsumakiInit(_, button) {
    this.resetVelocities();
    this.attackStruck = false;
    this.spinsLeft = TATSUMAKI_SPINS[button];
    playSound(this.voiceTatsumaki, LOUD_VOICE_VOLUME);
  }

  // True when the animation is about to go past the last frame of a spin
  hasFinishedSpin = ({ last }, time) =>
    this.animationFrame === last && time.previous > this.animationTimer;

  // Lifts off, spins at the same height, then falls
  handleTatsumakiState(time) {
    if (this.animationFrame === 0) {
      return;
    }

    if (this.animationFrame < TATSUMAKI_SPIN.first) {
      const top = STAGE_FLOOR - TATSUMAKI_HEIGHT;

      if (this.position.y > top) {
        this.velocity.y = TATSUMAKI_VELOCITY.y;
      } else {
        this.position.y = top;
        this.velocity.y = 0;
      }
    } else if (this.animationFrame <= TATSUMAKI_SPIN.last) {
      this.velocity = { x: TATSUMAKI_VELOCITY.x, y: 0 };

      if (this.spinsLeft > 1 && this.hasFinishedSpin(TATSUMAKI_SPIN, time)) {
        this.spinsLeft -= 1;
        this.setAnimationFrame(TATSUMAKI_SPIN.first, time);
      }
    } else {
      this.velocity.x = TATSUMAKI_VELOCITY.x / 2;
      this.handleSpecialFall(time);
    }
  }

  handleAirTatsumakiInit(_, button) {
    this.attackStruck = false;
    this.velocity.x *= AIR_TATSUMAKI_BOOST[button];
    playSound(this.voiceTatsumaki, LOUD_VOICE_VOLUME);
  }

  // Keeps spinning along the jump until the landing
  handleAirTatsumakiState(time) {
    if (this.hasFinishedSpin(AIR_TATSUMAKI_SPIN, time)) {
      this.setAnimationFrame(AIR_TATSUMAKI_SPIN.first, time);
    }
    this.handleSpecialFall(time);
  }
}
