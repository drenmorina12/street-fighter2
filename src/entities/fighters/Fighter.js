import {
  FIGHTER_START_DISTANCE,
  FighterDirection,
  FighterAttackType,
  FrameDelay,
  PUSH_FRICTION,
  FighterAttackStrength,
  FighterAttackHeight,
  FighterHurtBox,
  hurtStateValidFrom,
  FIGHTER_HURT_DELAY,
  FighterAttackBaseData,
  FIGHTER_DEFAULT_WIDTH,
  FighterHurtBy,
  BLOCK_STUN_DURATION,
  BLOCK_ATTACK_DISTANCE,
  BLOCK_FIREBALL_DISTANCE,
  BLOCK_SOUND_VOLUME,
  CLOSE_ATTACK_DISTANCE,
  FALL_SOUND_VOLUME,
  LOUD_VOICE_VOLUME,
  blockValidFrom,
  crouchAttackStates,
  crouchAttackValidFrom,
  crouchingStates,
  hurtCrouchStates,
  invincibleStates,
  KNOCKDOWN_VELOCITY,
  KO_VELOCITY,
  CANCEL_WINDOW,
  THROW_DISTANCE,
  THROW_INPUT_WINDOW,
  THROW_PROTECTION,
  THROW_STEP_VELOCITY,
  THROW_VELOCITY,
  hurtStates,
  jumpAttackStates,
  jumpStates,
  specialThrowStates,
  standingAttackStates,
  throwableStates,
  throwStates,
  throwValidFrom,
} from "../../constants/fighter.js";
import { FireballState } from "../../constants/fireball.js";
import {
  ENABLE_DEBUG,
  FRAME_TIME,
  SCREEN_WIDTH,
} from "../../constants/game.js";
import { FighterState } from "../../constants/fighter.js";
import { Control } from "../../constants/control.js";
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
import {
  getButtonPressTime,
  getSpecialMoveButton,
  MOVE_DELAY,
} from "../../engine/controlHistory.js";
import { Fireball } from "./special/Fireball.js";

const crouchAttackInputs = [
  [control.isLightPunch, FighterState.CROUCH_LIGHT_PUNCH],
  [control.isMediumPunch, FighterState.CROUCH_MEDIUM_PUNCH],
  [control.isHeavyPunch, FighterState.CROUCH_HEAVY_PUNCH],
  [control.isLightKick, FighterState.CROUCH_LIGHT_KICK],
  [control.isMediumKick, FighterState.CROUCH_MEDIUM_KICK],
  [control.isHeavyKick, FighterState.CROUCH_HEAVY_KICK],
];

const jumpAttackInputs = [
  [control.isLightPunch, FighterState.JUMP_LIGHT_PUNCH],
  [control.isMediumPunch, FighterState.JUMP_MEDIUM_PUNCH],
  [control.isHeavyPunch, FighterState.JUMP_HEAVY_PUNCH],
  [control.isLightKick, FighterState.JUMP_LIGHT_KICK],
  [control.isMediumKick, FighterState.JUMP_MEDIUM_KICK],
  [control.isHeavyKick, FighterState.JUMP_HEAVY_KICK],
];

// The frame of the animation that lets go of the fireball
const FIREBALL_FRAME = 3;

const pushableStates = [
  FighterState.IDLE,
  FighterState.CROUCH,
  ...jumpStates,
  ...jumpAttackStates,
];

const normalAttackStates = [
  ...standingAttackStates,
  ...crouchAttackStates,
  ...jumpAttackStates,
];

export class Fighter {
  frames = new Map();
  image = new Image();
  facesLeft = false; // On the sheet. A frame can say otherwise with isMirrored

  animations = {};
  animationFrame = 0;
  animationTimer = 0;

  currentState = FighterState.IDLE;
  opponent = undefined;

  gravity = 0;
  velocity = { x: 0, y: 0 };
  initialVelocity = {};
  specialMoves = [];
  specialButton = undefined; // The one that started the last special move
  fireballClass = Fireball;
  hasFired = false;
  hasTakenOff = false;
  spinsLeft = 0;
  attackStruck = false;
  attackStruckTime = 0;
  blockDistance = BLOCK_ATTACK_DISTANCE; // From here on they guard against it

  hurtBy = undefined;
  hurtShake = 0;
  hurtShakeTimer = 0;
  slideVelocity = 0;
  slideFriction = 0;
  blockStunTimer = 0;
  isInvincible = false;
  isKo = false;
  comboHits = 0; // Hits taken in a row without recovering
  throwProtectionTimer = 0;

  // Where the victim is held on each frame of a throw, seen from the attacker.
  // frame is a frame of the THROWN animation, facing 1 is the attacker's direction
  throwHolds = {};
  throwVelocity = THROW_VELOCITY;
  throwsBehind = true; // Over the attacker, or away in front of them
  throwHits = {}; // The frames of a throw that hit the victim while they are held
  throwHitsLeft = [];
  throwHitStrength = {}; // Light, unless it's in here

  // Some attacks look different when the opponent is close
  closeAttacks = {};
  farAttacks = {};
  isCloseAttack = false;

  voiceKoVolume = LOUD_VOICE_VOLUME;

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
        FighterState.THROW_FORWARD,
        FighterState.THROW_BACKWARD,
        FighterState.SPECIAL_1,
        FighterState.LOW_TIGER_SHOT,
        FighterState.SPIRAL_ARROW,
        FighterState.SPIN_KNUCKLE,
        FighterState.ELECTRIC_THUNDER,
        FighterState.PSYCHO_CRUSHER,
        FighterState.SCISSOR_KICK,
        FighterState.YOGA_FLAME,
        FighterState.YOGA_BLAST,
        FighterState.YOGA_TELEPORT,
        FighterState.PILEDRIVER_GRAB,
        FighterState.RUNNING_GRAB,
        FighterState.DOUBLE_LARIAT,
        FighterState.BANISHING_FLAT,
        ...specialThrowStates,
        FighterState.SPECIAL_LAND,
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
      validFrom: [...jumpStates, ...jumpAttackStates],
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
      attackHeight: FighterAttackHeight.LOW,
      init: this.handleAttackInit.bind(this),
      update: this.handleLightKickState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.CROUCH_MEDIUM_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.MEDIUM,
      attackHeight: FighterAttackHeight.LOW,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumKickState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.CROUCH_HEAVY_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      attackHeight: FighterAttackHeight.LOW,
      knocksDown: true,
      init: this.handleAttackInit.bind(this),
      update: this.handleMediumKickState.bind(this),
      validFrom: crouchAttackValidFrom,
    },
    [FighterState.JUMP_LIGHT_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.LIGHT,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleJumpAttackInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: jumpStates,
    },
    [FighterState.JUMP_MEDIUM_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.MEDIUM,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleJumpAttackInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: jumpStates,
    },
    [FighterState.JUMP_HEAVY_PUNCH]: {
      attackType: FighterAttackType.PUNCH,
      attackStrength: FighterAttackStrength.HEAVY,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleJumpAttackInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: jumpStates,
    },
    [FighterState.JUMP_LIGHT_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.LIGHT,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleJumpAttackInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: jumpStates,
    },
    [FighterState.JUMP_MEDIUM_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.MEDIUM,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleJumpAttackInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: jumpStates,
    },
    [FighterState.JUMP_HEAVY_KICK]: {
      attackType: FighterAttackType.KICK,
      attackStrength: FighterAttackStrength.HEAVY,
      attackHeight: FighterAttackHeight.OVERHEAD,
      init: this.handleJumpAttackInit.bind(this),
      update: this.handleJumpState.bind(this),
      validFrom: jumpStates,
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
    [FighterState.SPECIAL_LAND]: {
      init: this.handleJumpLandInit.bind(this),
      update: this.handleSpecialLandState.bind(this),
      validFrom: [
        FighterState.SHORYUKEN,
        FighterState.TATSUMAKI,
        FighterState.AIR_TATSUMAKI,
        FighterState.FLASH_KICK,
        FighterState.CANNON_SPIKE,
        FighterState.TIGER_UPPERCUT,
        FighterState.TIGER_KNEE,
        FighterState.ROLLING_ATTACK,
        FighterState.BACKSTEP_ROLL,
        FighterState.VERTICAL_ROLL,
        FighterState.ROLL_BOUNCE,
        FighterState.HEAD_STOMP,
        FighterState.STOMP_BOUNCE,
        FighterState.SKULL_DIVER,
        FighterState.DRILL_KICK,
        FighterState.YOGA_MUMMY,
      ],
    },
    [FighterState.SHOCKED]: {
      init: this.handleShockedInit.bind(this),
      update: this.handleShockedState.bind(this),
      validFrom: hurtStateValidFrom,
    },
    [FighterState.KNOCKDOWN]: {
      init: this.handleKnockdownInit.bind(this),
      update: this.handleKnockdownState.bind(this),
      validFrom: [...hurtStateValidFrom, FighterState.SHOCKED],
    },
    [FighterState.LYING]: {
      init: this.handleLyingInit.bind(this),
      update: this.handleLyingState.bind(this),
      shadow: [1.7, 1, 0, 0],
      validFrom: [FighterState.KNOCKDOWN, FighterState.TOSSED],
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
    [FighterState.THROW_FORWARD]: {
      init: this.handleThrowInit.bind(this),
      update: this.handleThrowState.bind(this),
      validFrom: throwValidFrom,
    },
    [FighterState.THROW_BACKWARD]: {
      init: this.handleThrowInit.bind(this),
      update: this.handleThrowState.bind(this),
      validFrom: throwValidFrom,
    },
    [FighterState.THROWN]: {
      init: this.handleThrownInit.bind(this),
      update: () => {}, // The attacker moves the victim
      validFrom: throwableStates,
    },
    [FighterState.TOSSED]: {
      init: this.handleTossedInit.bind(this),
      update: this.handleKnockdownState.bind(this),
      validFrom: [FighterState.THROWN],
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

  soundBlock = document.querySelector("audio#sound-fighter-block");
  soundLand = document.querySelector("audio#sound-fighter-land");
  soundFall = document.querySelector("audio#sound-fighter-fall");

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

  isOpponentWithin = (distance) =>
    Math.abs(this.opponent.position.x - this.position.x) < distance;

  // Some moves go on through the opponent after they hit
  isPassingThrough() {
    return false;
  }

  canBeHit = () =>
    !this.isInvincible && !invincibleStates.includes(this.currentState);

  // Some moves go through fireballs
  canBeHitByFireball() {
    return this.canBeHit();
  }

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

  // The two fighters pass through each other during a throw
  isInThrow = () =>
    throwStates.includes(this.currentState) ||
    throwStates.includes(this.opponent.currentState);

  canBeThrown = (time) =>
    this.canBeHit() &&
    throwableStates.includes(this.currentState) &&
    time.previous >= this.throwProtectionTimer;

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
        isInRange(this.opponent.position, this.opponent.blockDistance)) ||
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
  isBlockingHit(attackHeight) {
    const isGuardDown = control.isDown(this.playerId);

    if (
      (attackHeight === FighterAttackHeight.LOW && !isGuardDown) ||
      (attackHeight === FighterAttackHeight.OVERHEAD && isGuardDown)
    ) {
      return false;
    }

    if (
      [FighterState.BLOCK_STAND_HIT, FighterState.BLOCK_CROUCH_HIT].includes(
        this.currentState
      )
    ) {
      return true; // Letting go of back during block-stun doesn't open the guard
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

    this.pickAttackAnimation(newState);
    this.currentState = newState;
    this.setAnimationFrame(0, time);

    this.states[this.currentState].init(time, args);
  }

  pickAttackAnimation(state) {
    if (!this.closeAttacks[state]) {
      return;
    }

    this.isCloseAttack = this.isOpponentWithin(CLOSE_ATTACK_DISTANCE);
    this.animations[state] = (
      this.isCloseAttack ? this.closeAttacks : this.farAttacks
    )[state];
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

  // Unlike on the ground, the fighter keeps moving
  handleJumpAttackInit() {
    this.attackStruck = false;
    playSound(this.soundAttacks[this.states[this.currentState].attackStrength]);
  }

  handleSpecialInit(_, button) {
    this.resetVelocities();
    this.attackStruck = false;
    this.hasFired = false;
    this.hasTakenOff = false;
    this.specialButton = button;
  }

  handleHurtInit(time) {
    this.resetVelocities();
    this.hurtShake = 2;
    this.hurtShakeTimer = time.previous + FRAME_TIME;
  }

  handleShockedInit(time) {
    this.handleHurtInit(time);
    this.slideVelocity = 0;
    this.slideFriction = 0;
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
    playSound(this.soundFall, FALL_SOUND_VOLUME);
  }

  handleThrowInit(time, camera) {
    // Both buttons are used up, so they don't come out as attacks afterwards
    control.isMediumPunch(this.playerId);
    control.isMediumKick(this.playerId);

    // The victim always goes the same way. To throw them the other way, the
    // attacker first changes places with them and turns around
    const isForward = this.currentState === FighterState.THROW_FORWARD;
    if (isForward === this.throwsBehind) {
      this.position.x = this.opponent.position.x;
      this.direction = -this.direction;
    }

    this.grabOpponent(time, camera);
  }

  grabOpponent(time, camera) {
    this.resetVelocities();
    this.resetSlide();
    this.throwHitsLeft = [...(this.throwHits[this.currentState] ?? [])];

    this.opponent.changeState(FighterState.THROWN, time);
    this.holdOpponent(time, camera);
    playSound(this.soundAttacks[FighterAttackStrength.MEDIUM]);
  }

  handleThrownInit() {
    this.resetVelocities();
    this.resetSlide();
    this.hurtBy = undefined;
  }

  handleTossedInit(time, { x, y, isHarmless = false }) {
    this.velocity = { x, y };

    // A throw that ends after the round is over does no damage
    if (!isHarmless && !this.isInvincible) {
      this.takeDamage(time, undefined, FighterAttackStrength.THROW, false);
    }
  }

  takeDamage(time, hitPosition, attackStrength, isBlocked) {
    this.isKo = this.onAttackHit(
      time,
      this.opponent.playerId,
      this.playerId,
      hitPosition,
      attackStrength,
      isBlocked
    );

    if (this.isKo) {
      playSound(this.voiceKo, this.voiceKoVolume);
    }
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
      return;
    }

    // Only one attack per jump
    if (!jumpStates.includes(this.currentState)) {
      return;
    }

    for (const [isPressed, state] of jumpAttackInputs) {
      if (isPressed(this.playerId)) {
        this.changeState(state, time);
        return;
      }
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

  handleFireballState(time) {
    if (!this.hasFired && this.animationFrame === FIREBALL_FRAME) {
      this.hasFired = true;
      this.entityList.add(this.fireballClass, time, this, this.specialButton);
    }

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  // True when the animation is about to go past the last frame of a spin
  hasFinishedSpin = ({ last }, time) =>
    this.animationFrame === last && time.previous > this.animationTimer;

  // Goes back to the first frame of a spin until there are none left
  repeatSpin(spin, time) {
    if (this.spinsLeft > 1 && this.hasFinishedSpin(spin, time)) {
      this.spinsLeft -= 1;
      this.setAnimationFrame(spin.first, time);
    }
  }

  // Jumps on the take-off frame, how high depends on the button
  handleSpecialRise(time, takeOffFrame, velocities) {
    if (this.animationFrame < takeOffFrame) {
      return;
    }

    if (!this.hasTakenOff) {
      this.hasTakenOff = true;
      this.velocity = { ...velocities[this.specialButton] };
    }
    this.handleSpecialFall(time);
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
    this.protectFromThrows(time);
    this.returnToNeutral(time);
  }

  // A fighter who just recovered can't be thrown right away
  protectFromThrows(time) {
    this.throwProtectionTimer = time.previous + THROW_PROTECTION;
  }

  holdOpponent(time, camera) {
    const { opponent } = this;
    const { frame, x, y, facing, velocity } =
      this.throwHolds[this.currentState][this.animationFrame];

    this.velocity.x = velocity ?? 0;
    opponent.setAnimationFrame(frame, time);

    // Without a position, the opponent stays where they are
    if (x === undefined) {
      return;
    }

    opponent.direction = this.direction * facing;
    opponent.position.x = Math.min(
      Math.max(
        this.position.x + x * this.direction,
        camera.position.x + FIGHTER_DEFAULT_WIDTH
      ),
      camera.position.x + SCREEN_WIDTH - FIGHTER_DEFAULT_WIDTH
    );
    opponent.position.y = this.position.y + y;
  }

  // Blanka's bites, for example
  hitThrownOpponent(time) {
    const strength =
      this.throwHitStrength[this.currentState] ?? FighterAttackStrength.LIGHT;
    const sounds =
      this.soundHits[strength] ?? this.soundHits[FighterAttackStrength.HEAVY];

    playSound(sounds[FighterAttackType.PUNCH]);

    // Nothing counts anymore after the round is over
    if (!this.opponent.isInvincible) {
      this.opponent.takeDamage(time, undefined, strength, false);
    }
  }

  handleThrowState(time, _, camera) {
    const { opponent } = this;
    const side = this.throwsBehind ? 1 : -1;

    if (this.animationFrame === this.throwHitsLeft[0]) {
      this.throwHitsLeft.shift();
      this.hitThrownOpponent(time);
    }

    if (opponent.currentState === FighterState.THROWN) {
      if (this.animationFrame < this.throwHolds[this.currentState].length) {
        this.holdOpponent(time, camera);
        return;
      }

      opponent.direction = this.direction * side; // Falls away from the attacker
      opponent.changeState(
        FighterState.TOSSED,
        time,
        this.throwVelocity[this.currentState]
      );
    }

    // In a corner the victim lands on the attacker's feet, so make some room
    const isTooClose =
      Math.abs(opponent.position.x - this.position.x) <
      this.boxes.push.width + 1;
    this.velocity.x = isTooClose ? THROW_STEP_VELOCITY * side : 0;

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.IDLE, time);
  }

  // Everyone lights up for a moment, even in the air, and falls afterwards
  handleShockedState(time) {
    this.hurtShake = 0;
    this.hurtShakeTimer = 0;

    if (!this.isAnimationCompleted()) {
      return;
    }
    this.changeState(FighterState.KNOCKDOWN, time);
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
    this.protectFromThrows(time);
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
    this.protectFromThrows(time);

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
    knocksDown = false,
    attackHeight = undefined,
    isShocking = false
  ) {
    const isBlocked = this.isBlockingHit(attackHeight);
    const { velocity, friction } = FighterAttackBaseData[attackStrength].slide;

    if (isBlocked) {
      this.comboHits = 0;
    } else {
      this.comboHits = hurtStates.includes(this.currentState)
        ? this.comboHits + 1
        : 1;
    }

    this.hurtBy = hurtBy;
    this.slideVelocity = velocity;
    this.slideFriction = friction;

    if (isBlocked) {
      playSound(this.soundBlock, BLOCK_SOUND_VOLUME);
    } else {
      playSound(this.soundHits[attackStrength][attackType]);
    }
    this.takeDamage(time, hitPosition, attackStrength, isBlocked);

    if (isBlocked) {
      this.changeState(
        control.isDown(this.playerId)
          ? FighterState.BLOCK_CROUCH_HIT
          : FighterState.BLOCK_STAND_HIT,
        time,
        attackStrength
      );
    } else if (isShocking) {
      this.changeState(FighterState.SHOCKED, time);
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

    if (
      !this.isInThrow() &&
      !this.isPassingThrough() &&
      !this.opponent.isPassingThrough() &&
      this.hasCollidedWithOpponent()
    ) {
      if (this.position.x <= this.opponent.position.x) {
        this.position.x = Math.max(
          this.opponent.position.x +
            this.opponent.boxes.push.x -
            (this.boxes.push.x + this.boxes.push.width),
          camera.position.x + FIGHTER_DEFAULT_WIDTH
        );

        if (pushableStates.includes(this.opponent.currentState)) {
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

        if (pushableStates.includes(this.opponent.currentState)) {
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
    const {
      attackStrength,
      attackType,
      attackHeight,
      knocksDown,
      isShocking,
    } = this.states[this.currentState];

    if (
      !attackType ||
      this.attackStruck ||
      this.boxes.hit.width === 0 || // This frame has no hitbox
      !this.opponent.canBeHit()
    ) {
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
      this.attackStruckTime = time.previous;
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
        knocksDown,
        attackHeight,
        isShocking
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

  // How far back a button press still counts for a special move. Undefined if
  // the fighter has to finish the current move first
  getEarliestSpecialPress(time) {
    if (!normalAttackStates.includes(this.currentState)) {
      return time.previous - MOVE_DELAY;
    }

    // A button pressed slightly early comes out as a normal attack first, so a
    // special move can still replace it before it can hit
    if (this.isAttackStartup()) {
      return time.previous - MOVE_DELAY;
    }

    // Combos: a normal attack that just hit can be cancelled with a new press
    const cancelEnd =
      this.attackStruckTime + (FIGHTER_HURT_DELAY + CANCEL_WINDOW) * FRAME_TIME;
    if (
      this.attackStruck &&
      time.previous <= cancelEnd &&
      !jumpAttackStates.includes(this.currentState)
    ) {
      return this.attackStruckTime;
    }
  }

  updateSpecialMoves(time) {
    for (const specialMove of this.specialMoves) {
      const { state, maxHeight = Infinity, taps, isPair } = specialMove;

      // The first button starts an attack, so the last one has to cancel it at
      // any time
      const earliestPress = taps || isPair
        ? time.previous - MOVE_DELAY
        : this.getEarliestSpecialPress(time);

      if (
        earliestPress === undefined ||
        !this.states[state].validFrom.includes(this.currentState) ||
        STAGE_FLOOR - this.position.y > maxHeight
      ) {
        continue;
      }

      const button = getSpecialMoveButton(
        specialMove,
        this.playerId,
        earliestPress
      );

      if (button) {
        this.changeState(state, time, button);
        return;
      }
    }
  }

  // Medium punch and medium kick together, while holding forward or back.
  // If the opponent is out of reach, the first button's attack just comes out
  updateThrow(time, camera) {
    const isForward = control.isForward(this.playerId, this.direction);
    const isBackward = control.isBackward(this.playerId, this.direction);

    if (
      !throwValidFrom.includes(this.currentState) ||
      (normalAttackStates.includes(this.currentState) &&
        !this.isAttackStartup()) ||
      isForward === isBackward ||
      this.direction !== this.getDirection()
    ) {
      return;
    }

    const areButtonsPressed = [Control.MEDIUM_PUNCH, Control.MEDIUM_KICK].every(
      (button) =>
        getButtonPressTime(this.playerId, button) >=
        time.previous - THROW_INPUT_WINDOW
    );
    const isInReach =
      Math.abs(this.opponent.position.x - this.position.x) <= THROW_DISTANCE;

    if (!areButtonsPressed || !isInReach || !this.opponent.canBeThrown(time)) {
      return;
    }

    this.changeState(
      isForward ? FighterState.THROW_FORWARD : FighterState.THROW_BACKWARD,
      time,
      camera
    );
  }

  updatePosition(time) {
    this.position.x +=
      (this.velocity.x + this.slideVelocity) *
      this.direction *
      time.secondsPassed;
    this.position.y += this.velocity.y * time.secondsPassed;
  }

  update(time, ctx, camera) {
    this.states[this.currentState].update(time, ctx, camera);
    this.updateSpecialMoves(time);
    this.updateThrow(time, camera);
    this.updateSlide(time);
    this.updatePosition(time);
    this.updateAnimation(time);
    this.updateStageConstraints(time, ctx, camera);
    this.updateAttackBoxCollided(time);
  }

  // Where a frame is on the sheet, and its origin
  getSprite(frameKey) {
    return this.frames.get(frameKey)[0];
  }

  drawSprite(ctx, camera, sprite) {
    const [
      [x, y, width, height],
      [originX, originY],
      isMirrored = this.facesLeft,
    ] = sprite;

    const drawDirection = isMirrored ? -this.direction : this.direction;
    const drawOriginX = isMirrored ? width - originX : originX;

    ctx.scale(drawDirection, 1);
    ctx.drawImage(
      this.image,
      x,
      y,
      width,
      height,
      Math.floor(
        (this.position.x - this.hurtShake - camera.position.x) * drawDirection
      ) - drawOriginX,
      Math.floor(this.position.y - camera.position.y) - originY,
      width,
      height
    );
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  draw(ctx, camera) {
    const [frameKey] = this.animations[this.currentState][this.animationFrame];
    this.drawSprite(ctx, camera, this.getSprite(frameKey));

    if (!ENABLE_DEBUG) return;

    DEBUG.drawCollisionInfo(this, ctx, camera);
  }
}
