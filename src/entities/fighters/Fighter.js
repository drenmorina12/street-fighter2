import {
  FIGHTER_START_DISTANCE,
  FighterDirection,
  FighterAttackType,
  FrameDelay,
  PUSH_FRICTION,
  FighterAttackStrength,
  FighterHurtBox,
  hurtStateValidFrom,
  FIGHTER_HURT_DELAY,
  FighterAttackBaseData,
  FIGHTER_DEFAULT_WIDTH,
  FighterHurtBy,
  BLOCK_STUN_DURATION,
  BLOCK_ATTACK_DISTANCE,
  BLOCK_FIREBALL_DISTANCE,
  blockValidFrom,
  crouchAttackStates,
  crouchAttackValidFrom,
  crouchingStates,
  hurtCrouchStates,
  invincibleStates,
  KNOCKDOWN_VELOCITY,
  KO_VELOCITY,
} from "../../constants/fighter.js";
import { FireballState } from "../../constants/fireball.js";
import {
  ENABLE_DEBUG,
  FRAME_TIME,
  SCREEN_WIDTH,
} from "../../constants/game.js";
import { FighterState } from "../../constants/fighter.js";
import {
  STAGE_FLOOR,
  STAGE_MID_POINT,
  STAGE_PADDING,
} from "../../constants/stage.js";
import * as control from "../../engine/InputHandler.js";
import {
  boxOverlap,
  getActualBoxDimensions,
  rectsOverlap,
} from "../../utils/collisions.js";
import * as DEBUG from "../../utils/fighterDebug.js";
import { playSound, stopSound } from "../../engine/soundHandler.js";
import { hasSpecialMoveBeenExecuted } from "../../engine/controlHistory.js";
import { Fireball } from "./special/Fireball.js";

const crouchAttackInputs = [
  [control.isLightPunch, FighterState.CROUCH_LIGHT_PUNCH],
  [control.isMediumPunch, FighterState.CROUCH_MEDIUM_PUNCH],
  [control.isHeavyPunch, FighterState.CROUCH_HEAVY_PUNCH],
  [control.isLightKick, FighterState.CROUCH_LIGHT_KICK],
  [control.isMediumKick, FighterState.CROUCH_MEDIUM_KICK],
  [control.isHeavyKick, FighterState.CROUCH_HEAVY_KICK],
];

export class Fighter {
  frames = new Map();
  image = new Image();

  animations = {};
  animationFrame = 0;
  animationTimer = 0;

  currentState = FighterState.IDLE;
  opponent = undefined;

  gravity = 0;
  velocity = { x: 0, y: 0 };
  initialVelocity = {};
  attackStruck = false;

  hurtBy = undefined;
  hurtShake = 0;
  hurtShakeTimer = 0;
  slideVelocity = 0;
  slideFriction = 0;
  blockStunTimer = 0;
  isInvincible = false;
  isKo = false;

  boxes = {
    push: { x: 0, y: 0, width: 0, height: 0 },
    hit: { x: 0, y: 0, width: 0, height: 0 },
    hurt: {
      [FighterHurtBox.HEAD]: [0, 0, 0, 0],
      [FighterHurtBox.BODY]: [0, 0, 0, 0],
      [FighterHurtBox.FEET]: [0, 0, 0, 0],
    },
  };

  states = {
    [FighterState.IDLE]: {
      init: this.handleIdleInit.bind(this),
      update: this.handleIdleState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
        FighterState.JUMP_UP,
        FighterState.JUMP_FORWARDS,
        FighterState.JUMP_BACKWARDS,
        FighterState.CROUCH_UP,
        FighterState.JUMP_LAND,
        FighterState.IDLE_TURN,
        FighterState.LIGHT_PUNCH,
        FighterState.MEDIUM_PUNCH,
        FighterState.HEAVY_PUNCH,
        FighterState.LIGHT_KICK,
        FighterState.MEDIUM_KICK,
        FighterState.HEAVY_KICK,
        FighterState.HURT_HEAD_LIGHT,
        FighterState.HURT_HEAD_MEDIUM,
        FighterState.HURT_HEAD_HEAVY,
        FighterState.HURT_BODY_LIGHT,
        FighterState.HURT_BODY_MEDIUM,
        FighterState.HURT_BODY_HEAVY,
        FighterState.BLOCK_STAND,
        FighterState.BLOCK_STAND_HIT,
        FighterState.GET_UP,
      ],
    },
    [FighterState.WALK_FORWARDS]: {
      init: this.handleMoveInit.bind(this),
      update: this.handleWalkForwardState.bind(this),
      validFrom: [FighterState.IDLE, FighterState.WALK_BACKWARDS],
    },
    [FighterState.WALK_BACKWARDS]: {
      init: this.handleMoveInit.bind(this),
      update: this.handleWalkBackwardsState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.BLOCK_STAND,
      ],
    },
    [FighterState.JUMP_START]: {
      init: this.handleJumpStartInit.bind(this),
      update: this.handleJumpStartState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
        FighterState.JUMP_LAND,
        FighterState.IDLE_TURN,
        FighterState.BLOCK_STAND,
      ],
    },
    [FighterState.JUMP_UP]: {
      init: this.handleJumpInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: [FighterState.JUMP_START],
    },
    [FighterState.JUMP_FORWARDS]: {
      init: this.handleJumpInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: [FighterState.JUMP_START],
    },
    [FighterState.JUMP_BACKWARDS]: {
      init: this.handleJumpInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: [FighterState.JUMP_START],
    },
    [FighterState.JUMP_LAND]: {
      init: this.handleJumpLandInit.bind(this),
      update: this.handleJumpLandState.bind(this),
      validFrom: [
        FighterState.JUMP_UP,
        FighterState.JUMP_BACKWARDS,
        FighterState.JUMP_FORWARDS,
      ],
    },
    [FighterState.CROUCH]: {
      init: () => {},
      update: this.handleCrouchState.bind(this),
      validFrom: [
        FighterState.CROUCH_DOWN,
        FighterState.CROUCH_TURN,
        FighterState.BLOCK_CROUCH,
        FighterState.BLOCK_CROUCH_HIT,
        ...crouchAttackStates,
        ...hurtCrouchStates,
      ],
    },
    [FighterState.CROUCH_DOWN]: {
      init: this.handleCrouchDownInit.bind(this),
      update: this.handleCrouchDownState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
      ],
    },
    [FighterState.CROUCH_UP]: {
      init: () => {},
      update: this.handleCrouchUpState.bind(this),
      validFrom: [
        FighterState.CROUCH,
        FighterState.BLOCK_CROUCH,
        FighterState.BLOCK_CROUCH_HIT,
        ...crouchAttackStates,
        ...hurtCrouchStates,
      ],
    },
    [FighterState.IDLE_TURN]: {
      init: () => {},
      update: this.handleIdleTurnState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.JUMP_LAND,
        FighterState.WALK_BACKWARDS,
        FighterState.WALK_FORWARDS,
      ],
    },
    [FighterState.CROUCH_TURN]: {
      init: () => {},
      update: this.handleCrouchTurnState.bind(this),
      validFrom: [FighterState.CROUCH],
    },
    [FighterState.LIGHT_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.LIGHT,
      init: this.handleAttackInit.bind(this),
      update: this.handleLightPunchState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
      ],
    },
    [FighterState.MEDIUM_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.MEDIUM,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumPunchState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
      ],
    },
    [FighterState.HEAVY_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumPunchState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
      ],
    },
    [FighterState.LIGHT_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.LIGHT,
      init: this.handleAttackInit.bind(this),
      update: this.handleLightKickState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
      ],
    },
    [FighterState.MEDIUM_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.MEDIUM,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumKickState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
      ],
    },
    [FighterState.HEAVY_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumKickState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.WALK_FORWARDS,
        FighterState.WALK_BACKWARDS,
      ],
    },
    [FighterState.HURT_HEAD_LIGHT]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.HURT_HEAD_MEDIUM]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.HURT_HEAD_HEAVY]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.HURT_BODY_LIGHT]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.HURT_BODY_MEDIUM]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.HURT_BODY_HEAVY]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.CROUCH_LIGHT_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.LIGHT,
      init: this.handleAttackInit.bind(this),
      update: this.handleLightPunchState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.CROUCH_MEDIUM_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.MEDIUM,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumPunchState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.CROUCH_HEAVY_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumPunchState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.CROUCH_LIGHT_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.LIGHT,
      init: this.handleAttackInit.bind(this),
      update: this.handleLightKickState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.CROUCH_MEDIUM_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.MEDIUM,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumKickState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.CROUCH_HEAVY_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      knocksDown: true,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumKickState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.HURT_CROUCH_LIGHT]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.HURT_CROUCH_MEDIUM]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.HURT_CROUCH_HEAVY]: {
      init: this.handleHurtInit.bind(this),
      update: this.handleHurtState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.KNOCKDOWN]: {
      init: this.handleKnockdownInit.bind(this),
      update: this.handleKnockdownState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.LYING]: {
      init: this.handleLyingInit.bind(this),
      update: this.handleLyingState.bind(this),
      shadow: [1.7, 1, 0, 0],
      validFrom: [FighterState.KNOCKDOWN],
    },
    [FighterState.GET_UP]: {
      init: () => {},
      update: this.handleGetUpState.bind(this),
      validFrom: [FighterState.LYING],
    },
    [FighterState.VICTORY]: {
      init: () => {},
      update: () => {},
      validFrom: [FighterState.IDLE],
    },
    [FighterState.BLOCK_STAND]: {
      init: this.handleBlockInit.bind(this),
      update: this.handleBlockStandState.bind(this),
      validFrom: [
        FighterState.IDLE,
        FighterState.IDLE_TURN,
        FighterState.WALK_BACKWARDS,
        FighterState.BLOCK_CROUCH,
        FighterState.BLOCK_STAND_HIT,
        FighterState.BLOCK_CROUCH_HIT,
      ],
    },
    [FighterState.BLOCK_CROUCH]: {
      init: this.handleBlockInit.bind(this),
      update: this.handleBlockCrouchState.bind(this),
      validFrom: [
        FighterState.CROUCH,
        FighterState.CROUCH_DOWN,
        FighterState.CROUCH_TURN,
        FighterState.BLOCK_STAND,
        FighterState.BLOCK_STAND_HIT,
        FighterState.BLOCK_CROUCH_HIT,
      ],
    },
    [FighterState.BLOCK_STAND_HIT]: {
      init: this.handleBlockHitInit.bind(this),
      update: this.handleBlockHitState.bind(this),
      validFrom: blockValidFrom,
    },
    [FighterState.BLOCK_CROUCH_HIT]: {
      init: this.handleBlockHitInit.bind(this),
      update: this.handleBlockHitState.bind(this),
      validFrom: blockValidFrom,
    },
  };

  // prettier-ignore
  soundAttacks = {
    [FighterAttackStrength.LIGHT]: document.querySelector("audio#sound-fighter-light-attack"),
    [FighterAttackStrength.MEDIUM]: document.querySelector("audio#sound-fighter-medium-attack"),
    [FighterAttackStrength.HEAVY]: document.querySelector("audio#sound-fighter-heavy-attack"),
  }

  // prettier-ignore
  soundHits = {
    [FighterAttackStrength.LIGHT]: {
      [FighterAttackType.PUNCH]: document.querySelector("audio#sound-fighter-light-punch-hit"),
      [FighterAttackType.KICK]: document.querySelector("audio#sound-fighter-light-kick-hit"),
    },
    [FighterAttackStrength.MEDIUM]: {
      [FighterAttackType.PUNCH]: document.querySelector("audio#sound-fighter-medium-punch-hit"),
      [FighterAttackType.KICK]: document.querySelector("audio#sound-fighter-medium-kick-hit"),
    },
    [FighterAttackStrength.HEAVY]: {
      [FighterAttackType.PUNCH]: document.querySelector("audio#sound-fighter-heavy-punch-hit"),
      [FighterAttackType.KICK]: document.querySelector("audio#sound-fighter-heavy-kick-hit"),
    },
  }

  soundLand = document.querySelector("audio#sound-fighter-land");

  constructor(playerId, onAttackHit, entityList) {
    this.playerId = playerId;
    this.onAttackHit = onAttackHit;
    this.entityList = entityList;

    this.position = {
      x:
        STAGE_MID_POINT +
        STAGE_PADDING +
        (playerId === 1 ? -FIGHTER_START_DISTANCE : FIGHTER_START_DISTANCE),
      y: STAGE_FLOOR,
    };

    // Fighter 1 starts on the left, facing right
    this.direction =
      playerId === 1 ? FighterDirection.RIGHT : FighterDirection.LEFT;
  }

  isAnimationCompleted = () =>
    this.animations[this.currentState][this.animationFrame][1] ===
    FrameDelay.TRANSITION;

  hasCollidedWithOpponent = () =>
    rectsOverlap(
      this.position.x + this.boxes.push.x,
      this.position.y + this.boxes.push.y,
      this.boxes.push.width,
      this.boxes.push.height,
      this.opponent.position.x + this.opponent.boxes.push.x,
      this.opponent.position.y + this.opponent.boxes.push.y,
      this.opponent.boxes.push.width,
      this.opponent.boxes.push.height
    );

  canBeHit = () =>
    !this.isInvincible && !invincibleStates.includes(this.currentState);

  // True once the fighter has nothing left to do after a round ends
  isSettled() {
    if (this.isKo) {
      return (
        this.currentState === FighterState.LYING && this.isAnimationCompleted()
      );
    }

    return this.currentState === FighterState.IDLE;
  }

  isCrouching = () => crouchingStates.includes(this.currentState);

  // True while the current attack can still hit something
  isAttackActive() {
    if (!this.states[this.currentState].attackType || this.attackStruck) {
      return false;
    }

    return this.animations[this.currentState]
      .slice(this.animationFrame)
      .some(([frameKey]) => this.getBoxes(frameKey).hit.width > 0);
  }

  // True until the current attack reaches its first frame that can hit
  isAttackStartup = () => this.isAttackActive() && this.boxes.hit.width === 0;

  isThreatened() {
    const isInRange = ({ x }, range) => Math.abs(x - this.position.x) < range;

    return (
      (this.opponent.isAttackActive() &&
        isInRange(this.opponent.position, BLOCK_ATTACK_DISTANCE)) ||
      this.entityList.entities.some(
        (entity) =>
          entity instanceof Fireball &&
          entity.fighter === this.opponent &&
          entity.state === FireballState.ACTIVE &&
          isInRange(entity.position, BLOCK_FIREBALL_DISTANCE)
      )
    );
  }

  // Holding back while an attack is coming: take the guard pose
  shouldGuard = () =>
    control.isBackward(this.playerId, this.direction) && this.isThreatened();

  // Decides if a hit that just landed is blocked
  isBlockingHit() {
    if (
      [FighterState.BLOCK_STAND_HIT, FighterState.BLOCK_CROUCH_HIT].includes(
        this.currentState
      )
    ) {
      return true; // Block-stun can't be broken by a second hit
    }

    return (
      blockValidFrom.includes(this.currentState) &&
      control.isBackward(this.playerId, this.getDirection())
    );
  }

  resetVelocities() {
    this.velocity = { x: 0, y: 0 };
  }

  resetSlide(transferToOpponent = false) {
    if (transferToOpponent && this.hurtBy === FighterHurtBy.FIGHTER) {
      this.opponent.slideVelocity = this.slideVelocity;
      this.opponent.slideFriction = this.slideFriction;
    }
    this.slideFriction = 0;
    this.slideVelocity = 0;
  }

  getDirection() {
    if (
      this.position.x + this.boxes.push.x + this.boxes.push.width <=
      this.opponent.position.x + this.opponent.boxes.push.x
    ) {
      return FighterDirection.RIGHT;
    } else if (
      this.position.x + this.boxes.push.x >=
      this.opponent.position.x +
        this.opponent.boxes.push.x +
        this.opponent.boxes.push.width
    ) {
      return FighterDirection.LEFT;
    }

    return this.direction;
  }

  getBoxes(frameKey) {
    const [
      ,
      [pushX = 0, pushY = 0, pushWidth = 0, pushHeight = 0] = [],
      [head = [0, 0, 0, 0], body = [0, 0, 0, 0], feet = [0, 0, 0, 0]] = [],
      [hitX = 0, hitY = 0, hitWidth = 0, hitHeight = 0] = [],
    ] = this.frames.get(frameKey);

    return {
      push: { x: pushX, y: pushY, width: pushWidth, height: pushHeight },
      hit: { x: hitX, y: hitY, width: hitWidth, height: hitHeight },
      hurt: {
        [FighterHurtBox.HEAD]: head,
        [FighterHurtBox.BODY]: body,
        [FighterHurtBox.FEET]: feet,
      },
    };
  }

  getHitState(attackStrength, hitLocation) {
    const isCrouching = this.isCrouching();

    switch (attackStrength) {
      case FighterAttackStrength.LIGHT:
        if (isCrouching) return FighterState.HURT_CROUCH_LIGHT;
        if (hitLocation === FighterHurtBox.HEAD) {
          return FighterState.HURT_HEAD_LIGHT;
        }
        return FighterState.HURT_BODY_LIGHT;

      case FighterAttackStrength.MEDIUM:
        if (isCrouching) return FighterState.HURT_CROUCH_MEDIUM;
        if (hitLocation === FighterHurtBox.HEAD) {
          return FighterState.HURT_HEAD_MEDIUM;
        }
        return FighterState.HURT_BODY_MEDIUM;

      case FighterAttackStrength.HEAVY:
        if (isCrouching) return FighterState.HURT_CROUCH_HEAVY;
        if (hitLocation === FighterHurtBox.HEAD) {
          return FighterState.HURT_HEAD_HEAVY;
        }
        return FighterState.HURT_BODY_HEAVY;
    }
  }

  setAnimationFrame(frame, time) {
    const animation = this.animations[this.currentState];

    this.animationFrame = frame;
    if (this.animationFrame >= animation.length) {
      this.animationFrame = 0;
    }

    const [frameKey, frameDelay] = animation[this.animationFrame];
    this.boxes = this.getBoxes(frameKey);
    this.animationTimer = time.previous + frameDelay * FRAME_TIME;
  }

  changeState(newState, time, args) {
    if (!this.states[newState].validFrom.includes(this.currentState)) {
      console.warn(
        `Illegal transition from ${this.currentState} to ${newState}`
      );
      return;
    }

    this.currentState = newState;
    this.setAnimationFrame(0, time);

    this.states[this.currentState].init(time, args);
  }

  // Go back to standing or crouching after an attack, a hit or a block
  returnToNeutral(time) {
    if (!this.isCrouching()) {
      this.changeState(FighterState.IDLE, time);
    } else if (control.isDown(this.playerId)) {
      this.changeState(FighterState.CROUCH, time);
    } else {
      this.changeState(FighterState.CROUCH_UP, time);
    }
  }

  // Handle Inits

  handleIdleInit() {
    this.resetVelocities();
    this.attackStruck = false;
  }

  handleMoveInit() {
    this.velocity.x = this.initialVelocity.x[this.currentState] ?? 0;
  }

  handleJumpInit() {
    this.velocity.y = this.initialVelocity.jump;
    this.handleMoveInit();
  }

  handleCrouchDownInit() {
    this.resetVelocities();
  }

  handleJumpStartInit() {
    this.resetVelocities();
  }

  handleJumpLandInit() {
    this.resetVelocities();
    playSound(this.soundLand);
  }

  handleAttackInit() {
    this.resetVelocities();
    this.attackStruck = false;
    playSound(this.soundAttacks[this.states[this.currentState].attackStrength]);
  }

  handleHurtInit(time) {
    this.resetVelocities();
    this.hurtShake = 2;
    this.hurtShakeTimer = time.previous + FRAME_TIME;
  }

  handleKnockdownInit(time) {
    const { x, y } = this.isKo ? KO_VELOCITY : KNOCKDOWN_VELOCITY;

    this.handleHurtInit(time);
    this.slideVelocity = 0;
    this.slideFriction = 0;
    this.direction = this.getDirection(); // Always fall away from the opponent
    this.velocity = { x, y };
  }

  handleLyingInit() {
    this.resetVelocities();
    this.hurtBy = undefined;
    playSound(this.soundLand);
  }

  handleBlockInit() {
    this.resetVelocities();
  }

  handleBlockHitInit(time, attackStrength) {
    this.resetVelocities();
    this.blockStunTimer =
      time.previous +
      (FIGHTER_HURT_DELAY + BLOCK_STUN_DURATION[attackStrength]) * FRAME_TIME;
  }

  // Handle States

  handleIdleState(time) {
    if (control.isUp(this.playerId)) {
      this.changeState(FighterState.JUMP_START, time);
    } else if (control.isDown(this.playerId)) {
      this.changeState(FighterState.CROUCH_DOWN, time);
    } else if (this.shouldGuard()) {
      this.changeState(FighterState.BLOCK_STAND, time);
    } else if (control.isBackward(this.playerId, this.direction)) {
      this.changeState(FighterState.WALK_BACKWARDS, time);
    } else if (control.isForward(this.playerId, this.direction)) {
      this.changeState(FighterState.WALK_FORWARDS, time);
    } else if (control.isLightPunch(this.playerId)) {
      // this.changeState(FighterState.SPECIAL_1, time);
      this.changeState(FighterState.LIGHT_PUNCH, time);
    } else if (control.isMediumPunch(this.playerId)) {
      this.changeState(FighterState.MEDIUM_PUNCH, time);
    } else if (control.isHeavyPunch(this.playerId)) {
      this.changeState(FighterState.HEAVY_PUNCH, time);
    } else if (control.isLightKick(this.playerId)) {
      this.changeState(FighterState.LIGHT_KICK, time);
    } else if (control.isMediumKick(this.playerId)) {
      this.changeState(FighterState.MEDIUM_KICK, time);
    } else if (control.isHeavyKick(this.playerId)) {
      this.changeState(FighterState.HEAVY_KICK, time);
    }

    const newDirection = this.getDirection();

    if (newDirection !== this.direction) {
      this.direction = newDirection;
      this.changeState(FighterState.IDLE_TURN, time);
    }
  }

  handleWalkForwardState(time) {
    if (!control.isForward(this.playerId, this.direction)) {
      this.changeState(FighterState.IDLE, time);
    } else if (control.isUp(this.playerId)) {
      this.changeState(FighterState.JUMP_START, time);
    } else if (control.isDown(this.playerId)) {
      this.changeState(FighterState.CROUCH_DOWN, time);
    }

    if (control.isLightPunch(this.playerId)) {
      this.changeState(FighterState.LIGHT_PUNCH, time);
    } else if (control.isMediumPunch(this.playerId)) {
      this.changeState(FighterState.MEDIUM_PUNCH, time);
    } else if (control.isHeavyPunch(this.playerId)) {
      this.changeState(FighterState.HEAVY_PUNCH, time);
    } else if (control.isLightKick(this.playerId)) {
      this.changeState(FighterState.LIGHT_KICK, time);
    } else if (control.isMediumKick(this.playerId)) {
      this.changeState(FighterState.MEDIUM_KICK, time);
    } else if (control.isHeavyKick(this.playerId)) {
      this.changeState(FighterState.HEAVY_KICK, time);
    }

    this.direction = this.getDirection();
  }

  handleWalkBackwardsState(time) {
    if (this.shouldGuard() && !control.isUp(this.playerId)) {
      this.changeState(FighterState.BLOCK_STAND, time);
      return;
    }

    if (!control.isBackward(this.playerId, this.direction)) {
      this.changeState(FighterState.IDLE, time);
    } else if (control.isUp(this.playerId)) {
      this.changeState(FighterState.JUMP_START, time);
    } else if (control.isDown(this.playerId)) {
      this.changeState(FighterState.CROUCH_DOWN, time);
    }

    if (control.isLightPunch(this.playerId)) {
      this.changeState(FighterState.LIGHT_PUNCH, time);
    } else if (control.isMediumPunch(this.playerId)) {
      this.changeState(FighterState.MEDIUM_PUNCH, time);
    } else if (control.isHeavyPunch(this.playerId)) {
      this.changeState(FighterState.HEAVY_PUNCH, time);
    } else if (control.isLightKick(this.playerId)) {
      this.changeState(FighterState.LIGHT_KICK, time);
    } else if (control.isMediumKick(this.playerId)) {
      this.changeState(FighterState.MEDIUM_KICK, time);
    } else if (control.isHeavyKick(this.playerId)) {
      this.changeState(FighterState.HEAVY_KICK, time);
    }

    this.direction = this.getDirection();
  }

  // Guard or attack from a crouch. Returns true if the state has changed
  handleCrouchActions(time) {
    if (this.shouldGuard()) {
      this.changeState(FighterState.BLOCK_CROUCH, time);
      return true;
    }

    for (const [isPressed, state] of crouchAttackInputs) {
      if (isPressed(this.playerId)) {
        this.changeState(state, time);
        return true;
      }
    }

    return false;
  }

  handleCrouchState(time) {
    const newDirection = this.getDirection();
    const hasTurned = newDirection !== this.direction;
    this.direction = newDirection;

    if (!control.isDown(this.playerId)) {
      this.changeState(FighterState.CROUCH_UP, time);
    } else if (!this.handleCrouchActions(time) && hasTurned) {
      this.changeState(FighterState.CROUCH_TURN, time);
    }
  }

  handleCrouchDownState(time) {
    if (control.isDown(this.playerId) && this.handleCrouchActions(time)) {
      return;
    }

    if (this.isAnimationCompleted()) {
      this.changeState(FighterState.CROUCH, time);
    }

    if (!control.isDown(this.playerId)) {
      this.currentState = FighterState.CROUCH_UP;
      this.setAnimationFrame(
        Math.max(
          0,
          this.animations[FighterState.CROUCH_UP][this.animationFrame].length -
            this.animationFrame
        ),
        time
      );
    }
  }

  handleCrouchUpState(time) {
    if (this.isAnimationCompleted()) {
      this.changeState(FighterState.IDLE, time);
    }
  }

  handleJumpState(time) {
    this.velocity.y += this.gravity * time.secondsPassed;

    if (this.position.y > STAGE_FLOOR) {
      this.position.y = STAGE_FLOOR;
      this.changeState(FighterState.JUMP_LAND, time);
    }
  }

  handleJumpStartState(time) {
    if (this.isAnimationCompleted()) {
      if (control.isBackward(this.playerId, this.direction)) {
        this.changeState(FighterState.JUMP_BACKWARDS, time);
      } else if (control.isForward(this.playerId, this.direction)) {
        this.changeState(FighterState.JUMP_FORWARDS, time);
      } else {
        this.changeState(FighterState.JUMP_UP, time);
      }
    }
  }

  handleJumpLandState(time) {
    if (this.animationFrame < 1) {
      return;
    }

    let newState = FighterState.IDLE;

    if (!control.isIdle(this.playerId)) {
      this.direction = this.getDirection();
      this.handleIdleState(time);
    } else {
      const newDirection = this.getDirection();
      if (newDirection !== this.direction) {
        this.direction = newDirection;
        newState = FighterState.IDLE_TURN;
      } else {
        if (!this.isAnimationCompleted()) {
          return;
        }
      }
    }

    this.changeState(newState, time);
  }

  handleIdleTurnState(time) {
    this.handleIdleState(time);

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  handleCrouchTurnState(time) {
    this.handleCrouchState(time);

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.CROUCH, time);
  }

  handleLightAttackReset(time) {
    this.setAnimationFrame(0, time);
    this.handleAttackInit();
  }

  handleLightPunchState(time) {
    if (this.animationFrame < 2) {
      return;
    }

    if (control.isLightPunch(this.playerId)) {
      this.handleLightAttackReset(time);
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.returnToNeutral(time);
  }

  handleMediumPunchState(time) {
    if (!this.isAnimationCompleted()) {
      return;
    }
    this.returnToNeutral(time);
  }

  handleLightKickState(time) {
    if (this.animationFrame < 2) {
      return;
    }

    if (control.isLightKick(this.playerId)) {
      this.handleLightAttackReset(time);
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.returnToNeutral(time);
  }

  handleMediumKickState(time) {
    if (!this.isAnimationCompleted()) {
      return;
    }
    this.returnToNeutral(time);
  }

  handleHurtState(time) {
    // Hit out of the air: fall to the floor before recovering
    if (this.position.y < STAGE_FLOOR) {
      this.velocity.y += this.gravity * time.secondsPassed;
      return;
    }

    this.position.y = STAGE_FLOOR;
    this.velocity.y = 0;

    if (!this.isAnimationCompleted(time)) {
      return;
    }
    this.hurtShake = 0;
    this.hurtShakeTimer = 0;
    this.hurtBy = undefined;
    this.returnToNeutral(time);
  }

  handleKnockdownState(time) {
    this.hurtShake = 0;
    this.hurtShakeTimer = 0;
    this.velocity.y += this.gravity * time.secondsPassed;

    if (this.velocity.y > 0 && this.position.y >= STAGE_FLOOR) {
      this.position.y = STAGE_FLOOR;
      this.changeState(FighterState.LYING, time);
    }
  }

  handleLyingState(time) {
    if (this.isKo || !this.isAnimationCompleted()) {
      return;
    }

    this.direction = this.getDirection();
    this.changeState(FighterState.GET_UP, time);
  }

  handleGetUpState(time) {
    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  handleBlockStandState(time) {
    this.direction = this.getDirection();

    if (control.isUp(this.playerId)) {
      this.changeState(FighterState.JUMP_START, time);
    } else if (!control.isBackward(this.playerId, this.direction)) {
      this.changeState(FighterState.IDLE, time);
    } else if (!this.isThreatened()) {
      this.changeState(FighterState.WALK_BACKWARDS, time);
    } else if (control.isDown(this.playerId)) {
      this.changeState(FighterState.BLOCK_CROUCH, time);
    }
  }

  handleBlockCrouchState(time) {
    this.direction = this.getDirection();

    if (!this.shouldGuard()) {
      this.returnToNeutral(time);
    } else if (!control.isDown(this.playerId)) {
      this.changeState(FighterState.BLOCK_STAND, time);
    }
  }

  handleBlockHitState(time) {
    if (time.previous < this.blockStunTimer) {
      return;
    }

    this.hurtBy = undefined;
    this.direction = this.getDirection();

    if (!this.shouldGuard()) {
      this.returnToNeutral(time);
    } else if (control.isDown(this.playerId)) {
      this.changeState(FighterState.BLOCK_CROUCH, time);
    } else {
      this.changeState(FighterState.BLOCK_STAND, time);
    }
  }

  handleAttackHit(
    time,
    attackStrength,
    attackType,
    hitPosition,
    hurtLocation,
    hurtBy,
    knocksDown = false
  ) {
    const isBlocked = this.isBlockingHit();
    const { velocity, friction } = FighterAttackBaseData[attackStrength].slide;

    this.hurtBy = hurtBy;
    this.slideVelocity = velocity;
    this.slideFriction = friction;

    // No block sound yet, so every blocked attack uses the softest hit sound
    playSound(
      this.soundHits[isBlocked ? FighterAttackStrength.LIGHT : attackStrength][
        attackType
      ]
    );
    this.isKo = this.onAttackHit(
      time,
      this.opponent.playerId,
      this.playerId,
      hitPosition,
      attackStrength,
      isBlocked
    );

    if (isBlocked) {
      this.changeState(
        control.isDown(this.playerId)
          ? FighterState.BLOCK_CROUCH_HIT
          : FighterState.BLOCK_STAND_HIT,
        time,
        attackStrength
      );
    } else if (this.isKo || knocksDown) {
      this.changeState(FighterState.KNOCKDOWN, time);
    } else {
      this.changeState(this.getHitState(attackStrength, hurtLocation), time);
    }

    if (!ENABLE_DEBUG) return;

    DEBUG.logHit(this.opponent, attackStrength, hurtLocation, isBlocked);
  }

  // Updates

  updateStageConstraints(time, ctx, camera) {
    if (
      this.position.x >
      camera.position.x + SCREEN_WIDTH - FIGHTER_DEFAULT_WIDTH
    ) {
      this.position.x =
        camera.position.x + SCREEN_WIDTH - FIGHTER_DEFAULT_WIDTH;
      this.resetSlide(true);
    }

    if (this.position.x < camera.position.x + FIGHTER_DEFAULT_WIDTH) {
      this.position.x = camera.position.x + FIGHTER_DEFAULT_WIDTH;
      this.resetSlide(true);
    }

    if (this.hasCollidedWithOpponent()) {
      if (this.position.x <= this.opponent.position.x) {
        this.position.x = Math.max(
          this.opponent.position.x +
            this.opponent.boxes.push.x -
            (this.boxes.push.x + this.boxes.push.width),
          camera.position.x + FIGHTER_DEFAULT_WIDTH
        );

        if (
          [
            FighterState.IDLE,
            FighterState.CROUCH,
            FighterState.JUMP_UP,
            FighterState.JUMP_BACKWARDS,
            FighterState.JUMP_FORWARDS,
          ].includes(this.opponent.currentState)
        ) {
          this.opponent.position.x += PUSH_FRICTION * time.secondsPassed;
        }
      }

      if (this.position.x >= this.opponent.position.x) {
        this.position.x = Math.min(
          this.opponent.position.x +
            this.opponent.boxes.push.x +
            this.opponent.boxes.push.width +
            (this.boxes.push.width + this.boxes.push.x),
          camera.position.x + SCREEN_WIDTH - FIGHTER_DEFAULT_WIDTH
        );

        if (
          [
            FighterState.IDLE,
            FighterState.CROUCH,
            FighterState.JUMP_UP,
            FighterState.JUMP_BACKWARDS,
            FighterState.JUMP_FORWARDS,
          ].includes(this.opponent.currentState)
        ) {
          this.opponent.position.x -= PUSH_FRICTION * time.secondsPassed;
        }
      }
    }
  }

  updateAnimation(time) {
    const animation = this.animations[this.currentState];
    if (
      animation[this.animationFrame][1] <= FrameDelay.FREEZE ||
      time.previous <= this.animationTimer
    ) {
      return;
    }

    this.setAnimationFrame(this.animationFrame + 1, time);
  }

  updateAttackBoxCollided(time) {
    const { attackStrength, attackType, knocksDown } =
      this.states[this.currentState];

    if (!attackType || this.attackStruck || !this.opponent.canBeHit()) {
      return;
    }

    const actualHitBox = getActualBoxDimensions(
      this.position,
      this.direction,
      this.boxes.hit
    );

    for (const [hurtLocation, hurtBox] of Object.entries(
      this.opponent.boxes.hurt
    )) {
      const [x, y, width, height] = hurtBox;
      const actualOpponentHurtBox = getActualBoxDimensions(
        this.opponent.position,
        this.opponent.direction,
        { x, y, width, height }
      );

      if (!boxOverlap(actualHitBox, actualOpponentHurtBox)) {
        continue;
      }

      this.attackStruck = true;
      stopSound(this.soundAttacks[attackStrength]);

      const hitPosition = {
        x:
          (actualHitBox.x +
            actualHitBox.width / 2 +
            actualOpponentHurtBox.x +
            actualOpponentHurtBox.width / 2) /
          2,
        y:
          (actualHitBox.y +
            actualHitBox.height / 2 +
            actualOpponentHurtBox.y +
            actualOpponentHurtBox.height / 2) /
          2,
      };

      hitPosition.x -= 4 - Math.random() * 8;
      hitPosition.y -= 4 - Math.random() * 8;

      this.opponent.handleAttackHit(
        time,
        attackStrength,
        attackType,
        hitPosition,
        hurtLocation,
        FighterHurtBy.FIGHTER,
        knocksDown
      );

      return;
    }
  }

  updateHurtShake(time, delay) {
    if (this.hurtShakeTimer === 0 || time.previous <= this.hurtShakeTimer) {
      return;
    }

    const shakeAmount =
      delay - time.previous < (FIGHTER_HURT_DELAY * FRAME_TIME) / 2 ? 1 : 2;

    this.hurtShake = shakeAmount - this.hurtShake;
    this.hurtShakeTimer = time.previous + FRAME_TIME;
  }

  updateSlide(time) {
    if (this.slideVelocity >= 0) {
      return;
    }

    this.slideVelocity += this.slideFriction * time.secondsPassed;

    if (this.slideVelocity < 0) {
      return;
    }

    this.resetSlide();
  }

  updateSpecialMoves(time) {
    for (const specialMove of this.specialMoves) {
      const resultArgs = hasSpecialMoveBeenExecuted(
        specialMove,
        this.playerId,
        time
      );

      // A punch pressed slightly early comes out as a crouch punch first,
      // so a special can still replace it before it can hit
      const canStart =
        !crouchAttackStates.includes(this.currentState) ||
        this.isAttackStartup();

      if (resultArgs && canStart) {
        this.changeState(specialMove.state, time, resultArgs);
      }
    }
  }

  updatePosition(time) {
    this.position.x +=
      (this.velocity.x + this.slideVelocity) *
      this.direction *
      time.secondsPassed;
    this.position.y += this.velocity.y * time.secondsPassed;
  }

  update(time, ctx, camera) {
    this.states[this.currentState].update(time, ctx);
    this.updateSpecialMoves(time);
    this.updateSlide(time);
    this.updatePosition(time);
    this.updateAnimation(time);
    this.updateStageConstraints(time, ctx, camera);
    this.updateAttackBoxCollided(time);
  }

  draw(ctx, camera) {
    const [frameKey] = this.animations[this.currentState][this.animationFrame];
    const [[[x, y, width, height], [originX, originY]]] =
      this.frames.get(frameKey);

    ctx.scale(this.direction, 1);
    ctx.drawImage(
      this.image,
      x,
      y,
      width,
      height,
      Math.floor(
        (this.position.x - this.hurtShake - camera.position.x) * this.direction
      ) - originX,
      Math.floor(this.position.y - camera.position.y) - originY,
      width,
      height
    );
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (!ENABLE_DEBUG) return;

    DEBUG.drawCollisionInfo(this, ctx, camera);
  }
}
