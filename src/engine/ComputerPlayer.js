import {
  ANTI_AIR_DISTANCE,
  APPROACH_DISTANCE,
  BUTTON_TIME,
  COMBO_REACH,
  CROUCH_TIME,
  difficultySettings,
  DOWN_DISTANCE,
  FIREBALL_ANSWER_RANGE,
  FIREBALL_CONTACT_DISTANCE,
  FIREBALL_JUMPS,
  HEALTH_LEAD,
  JAB_REACH,
  JUMP_ATTACK_DELAY,
  JUMP_IN_RANGE,
  LARIAT_CAUTION_TIME,
  LARIAT_SAFE_ACTIONS,
  LONG_KICK_REACH,
  LOW_HEIGHT,
  MAX_FIREBALL_JUMP_CHANCE,
  MOTION_STEP_TIME,
  OUTRANGED_WEIGHTS,
  PASSIVE_WEIGHT,
  pokes,
  PRESSURE_DISTANCE,
  PRESSURE_GUARD_WEIGHT,
  PRESSURE_TIME,
  PUNISH_REACH,
  REACTION_VARIATION,
  REVERSAL_LEAD_TIME,
  REVERSAL_REACH,
  STRONG_COMBO_REACH,
  SWEEP_REACH,
  TacticKind,
  tactics,
  THROW_REACH,
  THROW_WEIGHT_PER_BLOCK,
  THUNDER_REACH,
} from "../constants/computer.js";
import { Control } from "../constants/control.js";
import {
  BLOCK_ATTACK_DISTANCE,
  FighterAttackStrength,
  FighterDirection,
  FighterHurtBy,
  FighterState,
  hurtStates,
  jumpAttackStates,
  jumpStates,
  specialThrowStates,
  standingAttackStates,
  crouchAttackStates,
  crouchingStates,
} from "../constants/fighter.js";
import { FireballState } from "../constants/fireball.js";
import { MatchPhase } from "../constants/match.js";
import { STAGE_FLOOR } from "../constants/stage.js";
import { Fireball } from "../entities/fighters/special/Fireball.js";
import { gameState } from "../state/gameState.js";
import { setComputerControls } from "./InputHandler.js";

// Seen from the computer's fighter, turned into left and right when pressed
export const FORWARD = "forward";
export const BACK = "back";

// Buttons, from light to heavy
export const PUNCHES = [
  Control.LIGHT_PUNCH,
  Control.MEDIUM_PUNCH,
  Control.HEAVY_PUNCH,
];
export const KICKS = [
  Control.LIGHT_KICK,
  Control.MEDIUM_KICK,
  Control.HEAVY_KICK,
];

const LIGHT = 0;
const HEAVY = 2;

const airStates = [
  ...jumpStates,
  ...jumpAttackStates,
  FighterState.AIR_TATSUMAKI,
  FighterState.DRILL_KICK,
  FighterState.YOGA_MUMMY,
];

const downStates = [
  FighterState.SHOCKED,
  FighterState.KNOCKDOWN,
  FighterState.TOSSED,
  FighterState.LYING,
  FighterState.GET_UP,
];

const blockHitStates = [
  FighterState.BLOCK_STAND_HIT,
  FighterState.BLOCK_CROUCH_HIT,
];

// The computer can't do anything until these are over
const helplessStates = [
  ...hurtStates,
  ...downStates,
  ...blockHitStates,
  FighterState.THROWN,
];

const grabStates = [FighterState.PILEDRIVER_GRAB, FighterState.RUNNING_GRAB];

const fireballStates = [FighterState.SPECIAL_1, FighterState.LOW_TIGER_SHOT];

const busyStates = [
  ...helplessStates,
  ...standingAttackStates,
  ...crouchAttackStates,
  ...airStates,
  FighterState.JUMP_START,
  FighterState.JUMP_LAND,
  ...fireballStates,
  FighterState.SHORYUKEN,
  FighterState.TATSUMAKI,
  FighterState.FLASH_KICK,
  FighterState.SPIRAL_ARROW,
  FighterState.CANNON_SPIKE,
  FighterState.SPIN_KNUCKLE,
  FighterState.TIGER_UPPERCUT,
  FighterState.TIGER_KNEE,
  FighterState.ROLLING_ATTACK,
  FighterState.BACKSTEP_ROLL,
  FighterState.VERTICAL_ROLL,
  FighterState.ROLL_BOUNCE,
  FighterState.ELECTRIC_THUNDER,
  FighterState.PSYCHO_CRUSHER,
  FighterState.SCISSOR_KICK,
  FighterState.HEAD_STOMP,
  FighterState.STOMP_BOUNCE,
  FighterState.SKULL_DIVER,
  FighterState.YOGA_FLAME,
  FighterState.YOGA_BLAST,
  FighterState.YOGA_TELEPORT,
  FighterState.PILEDRIVER_GRAB,
  FighterState.RUNNING_GRAB,
  FighterState.DOUBLE_LARIAT,
  FighterState.BANISHING_FLAT,
  ...specialThrowStates,
  FighterState.SPECIAL_LAND,
  FighterState.THROW_FORWARD,
  FighterState.THROW_BACKWARD,
];

const lastingSpecialStates = [
  FighterState.SHORYUKEN,
  FighterState.TATSUMAKI,
  FighterState.FLASH_KICK,
  FighterState.CANNON_SPIKE,
  FighterState.TIGER_UPPERCUT,
  FighterState.VERTICAL_ROLL,
  FighterState.YOGA_BLAST,
];

export const chance = (probability) => Math.random() < probability;
export const randomBetween = ([min, max]) => min + Math.random() * (max - min);
export const pickFrom = (list) => list[Math.floor(Math.random() * list.length)];

const randomStrength = () => pickFrom([0, 1, 2]);

function pickWeighted(options) {
  const total = options.reduce((sum, { weight }) => sum + weight, 0);
  let roll = Math.random() * total;

  return options.find(({ weight }) => (roll -= weight) < 0) ?? options.at(-1);
}

// Plays a fighter by holding down controls, the same way a person does. It sees
// where the opponent is right away, but what they do only after its reaction
// time.
//
// Actions are generators: each yield is one frame, with the controls set by the
// last press(). A reaction can replace the current action at any time.
//
// This one knows the moves of Ken and Ryu. For another fighter, make a class that
// extends it and add that to createComputerPlayer
export class ComputerPlayer {
  tactics = tactics;
  pokes = pokes;
  crouchControls = [Control.DOWN];
  waitingControls = []; // Held while it waits for the right moment
  hasAirSpecial = true;
  hasRisingCombo = true; // Its rising attack is fast enough for combos
  walkInDistance = [50, 110]; // How close it walks up to someone
  fireballJumps = FIREBALL_JUMPS;
  jumpAttackDelay = JUMP_ATTACK_DELAY;
  counterReach = PUNISH_REACH; // For hitting back after a block
  reversalReach = REVERSAL_REACH; // And for doing it with a rising attack
  downDistance = DOWN_DISTANCE;

  time = 0;
  controls = [];
  action = undefined;
  wasHelpless = false;

  // What the opponent did, oldest first. The view is the one it reacts to
  history = [];
  view = undefined;
  seenMoveId = 0;
  seenFireballs = new WeakSet();
  castTime = 0; // When the opponent started their last fireball
  lastAttackTime = -Infinity; // When it last noticed an attack
  lastLariatTime = -Infinity;

  fireballsInARow = 0; // Without any other attack in between
  blockedInARow = 0; // Its own attacks that the opponent blocked
  wasStruck = false;

  constructor(fighter, scene, difficulty) {
    this.fighter = fighter;
    this.opponent = fighter.opponent;
    this.scene = scene;
    this.settings = difficultySettings[difficulty];
    this.updateReactionTime();
  }

  // What it knows

  getDistance = () => Math.abs(this.opponent.position.x - this.fighter.position.x);
  getOpponentHeight = () => STAGE_FLOOR - this.opponent.position.y;

  isInState = (states) => states.includes(this.fighter.currentState);
  isOpponentInAir = () =>
    airStates.includes(this.view.state) && this.getOpponentHeight() > 0;
  isOpponentDown = () => downStates.includes(this.view.state);
  isOpponentCrouching = () => crouchingStates.includes(this.view.state);
  isOutranged = () => this.opponent.blockDistance > BLOCK_ATTACK_DISTANCE;

  // Its own attack just landed. No need to react, it was waiting for this
  hasHit = () =>
    this.fighter.attackStruck && hurtStates.includes(this.opponent.currentState);

  updateReactionTime() {
    const variation = 1 + (Math.random() * 2 - 1) * REACTION_VARIATION;
    this.reactionTime = this.settings.reactionTime * variation;
  }

  getActiveFireballs = () =>
    this.scene.entities.entities.filter(
      (entity) =>
        entity instanceof Fireball &&
        entity.fighter === this.opponent &&
        entity.state === FireballState.ACTIVE
    );

  // How long until the fireball touches the fighter (ms), negative once it's
  // past. The speed is how fast the fighter moves towards it
  getFireballTime({ position, direction, velocity }, speed = 0) {
    const distance = (this.fighter.position.x - position.x) * direction;
    return (
      ((distance - FIREBALL_CONTACT_DISTANCE) / (velocity + speed)) * 1000
    );
  }

  updateView() {
    const { currentState, animationFrame } = this.opponent;
    const last = this.history.at(-1);

    // The same attack twice in a row starts again from its first frame
    const isNewMove =
      last?.state !== currentState || animationFrame < last.animationFrame;

    if (isNewMove && fireballStates.includes(currentState)) {
      this.castTime = this.time;
    }

    this.history.push({
      time: this.time,
      state: currentState,
      animationFrame,
      moveId: (last?.moveId ?? 0) + (isNewMove ? 1 : 0),
    });

    while (
      this.history.length > 1 &&
      this.history[1].time <= this.time - this.reactionTime
    ) {
      this.history.shift();
    }
    this.view = this.history[0];

    if (this.opponent.states[this.view.state].attackType) {
      this.lastAttackTime = this.time;
    }
    if (this.view.state === FighterState.DOUBLE_LARIAT) {
      this.lastLariatTime = this.time;
    }
  }

  hasBlockedFireball = () => this.fighter.hurtBy === FighterHurtBy.FIREBALL;

  // Keeps track of how often the opponent blocks
  updateBlocked() {
    const { attackStruck } = this.fighter;

    if (attackStruck && !this.wasStruck) {
      const isBlocked = blockHitStates.includes(this.opponent.currentState);
      this.blockedInARow = isBlocked ? this.blockedInARow + 1 : 0;
    }
    this.wasStruck = attackStruck;
  }

  // Pressing buttons

  press(...controls) {
    const isFacingRight =
      this.fighter.getDirection() === FighterDirection.RIGHT;

    this.controls = controls.map((control) => {
      if (control === FORWARD) {
        return isFacingRight ? Control.RIGHT : Control.LEFT;
      }
      if (control === BACK) {
        return isFacingRight ? Control.LEFT : Control.RIGHT;
      }
      return control;
    });
  }

  *hold(duration, ...controls) {
    const end = this.time + duration;

    do {
      this.press(...controls);
      yield;
    } while (this.time < end);
  }

  *holdWhile(condition, timeLimit, ...controls) {
    const end = this.time + timeLimit;

    while (this.time < end && condition()) {
      this.press(...controls);
      yield;
    }
  }

  // The button goes with the last direction
  *motion(directions, button) {
    for (const direction of directions.slice(0, -1)) {
      yield* this.hold(MOTION_STEP_TIME, ...direction);
    }
    yield* this.hold(BUTTON_TIME, ...directions.at(-1), button);
  }

  *finishMove(...controls) {
    yield* this.holdWhile(() => this.isInState(busyStates), 3000, ...controls);
  }

  *attack(button, isLow) {
    const controls = isLow ? this.crouchControls : [];

    if (isLow && !this.isInState([FighterState.CROUCH])) {
      yield* this.hold(CROUCH_TIME, ...controls);
    }
    yield* this.hold(BUTTON_TIME, ...controls, button);
  }

  // Special moves

  canUseFireball = () => true;
  canUseRisingAttack = () => true;

  // Hadouken
  *fireball(strength = randomStrength()) {
    yield* this.motion(
      [[Control.DOWN], [Control.DOWN, FORWARD], [FORWARD]],
      PUNCHES[strength]
    );
    yield* this.finishMove();
  }

  // Shoryuken
  *risingAttack(strength = randomStrength()) {
    yield* this.motion(
      [[FORWARD], [Control.DOWN], [Control.DOWN, FORWARD]],
      PUNCHES[strength]
    );
    yield* this.finishMove();
  }

  *tatsumaki(strength = randomStrength()) {
    yield* this.motion(
      [[Control.DOWN], [Control.DOWN, BACK], [BACK]],
      KICKS[strength]
    );
    yield* this.finishMove();
  }

  // Actions

  *walkIn() {
    const target = randomBetween(this.walkInDistance);
    const time = randomBetween([250, 700]);

    yield* this.holdWhile(() => this.getDistance() > target, time, FORWARD);
  }

  *retreat() {
    yield* this.hold(randomBetween([200, 500]), BACK);
  }

  *poke() {
    const isStandingUseless = this.isOpponentCrouching();
    const options = this.pokes.filter(
      ({ isLow, reach }) =>
        reach >= this.getDistance() && (isLow || !isStandingUseless)
    );

    if (options.length > 0) {
      const { button, isLow } = pickFrom(options);
      yield* this.attack(button, isLow);
      yield* this.finishMove();
    }
  }

  *sweep() {
    yield* this.attack(Control.HEAVY_KICK, true);
    yield* this.finishMove();
  }

  // A low kick that turns into a special move if it touches the opponent
  *combo() {
    yield* this.holdWhile(() => this.getDistance() > COMBO_REACH, 300, FORWARD);
    yield* this.attack(Control.MEDIUM_KICK, true);
    yield* this.cancelIntoSpecial();
  }

  *cancelIntoSpecial() {
    yield* this.holdWhile(
      () => !this.fighter.attackStruck,
      150,
      ...this.waitingControls
    );

    if (this.fighter.attackStruck) {
      const isStrong =
        this.hasRisingCombo &&
        this.settings.hasStrongCombos &&
        this.hasHit() &&
        this.getDistance() <= STRONG_COMBO_REACH;

      if (isStrong && this.canUseRisingAttack()) {
        yield* this.risingAttack();
      } else {
        yield* this.endCombo();
      }
    }
    yield* this.finishMove();
  }

  // From too far away for the rising attack
  *endCombo() {
    if (this.canUseFireball()) {
      yield* this.fireball(HEAVY);
    }
  }

  *throwOpponent() {
    yield* this.holdWhile(
      () => this.getDistance() > THROW_REACH,
      400,
      FORWARD
    );

    if (this.getDistance() > THROW_REACH) {
      yield* this.poke();
      return;
    }

    yield* this.hold(
      BUTTON_TIME,
      pickFrom([FORWARD, BACK]),
      Control.MEDIUM_PUNCH,
      Control.MEDIUM_KICK
    );
    yield* this.finishMove();
  }

  // The direction counts when the feet leave the floor, so it's held until then
  *jump(...directions) {
    yield* this.holdWhile(
      () => !this.isInState(airStates),
      600,
      Control.UP,
      ...directions
    );
  }

  *jumpIn() {
    yield* this.jump(FORWARD);

    if (
      this.hasAirSpecial &&
      chance(0.15 * this.settings.weights[TacticKind.SPECIAL])
    ) {
      yield* this.hold(randomBetween([100, 250]));
      yield* this.tatsumaki();
      return;
    }

    yield* this.hold(this.jumpAttackDelay);
    yield* this.attack(
      pickFrom([Control.HEAVY_KICK, Control.HEAVY_PUNCH, Control.MEDIUM_KICK])
    );
    yield* this.holdWhile(() => this.isInState(airStates), 1000);

    if (this.hasHit() && chance(this.settings.weights[TacticKind.COMBO] / 2)) {
      yield* this.holdWhile(() => this.isInState(busyStates), 200);
      yield* this.combo();
    }
  }

  // Blocks low, except against jump attacks
  *guard(duration = randomBetween([300, 700])) {
    const end = this.time + duration;

    while (this.time < end || this.isOpponentInAir()) {
      if (this.isOpponentInAir()) {
        this.press(BACK);
      } else {
        this.press(BACK, Control.DOWN);
      }
      yield;
    }
  }

  // Stays near an opponent on the floor, ready for when they get up
  *waitForOpponent() {
    const target = randomBetween(this.downDistance);
    const isBlocking = chance(this.settings.guard);

    yield* this.holdWhile(() => this.getDistance() > target, 1000, FORWARD);
    yield* this.holdWhile(
      () => this.isOpponentDown(),
      1500,
      ...(isBlocking ? [BACK, Control.DOWN] : [])
    );
  }

  // Reactions

  // Waits until it can move again after a hit, a block or a fall
  *recover() {
    const isBlocking = chance(this.settings.guard);
    const guard = isBlocking ? [BACK, Control.DOWN] : [];

    if (this.isInState(blockHitStates) && this.hasBlockedFireball()) {
      yield* this.holdWhile(
        () => this.isInState(blockHitStates),
        1000,
        ...guard
      );
      yield* this.answerFireballs();
      return;
    }

    if (this.isInState(blockHitStates) && chance(this.settings.punish)) {
      yield* this.counter(guard);
      return;
    }

    yield* this.holdWhile(() => this.isInState(helplessStates), 5000, ...guard);
    if (isBlocking) {
      yield* this.guard(randomBetween([100, 400]));
    }
  }

  // Right after a fireball. If the next one comes at once, a jump that starts
  // now goes over it
  *answerFireballs() {
    const [closest, farthest] = FIREBALL_ANSWER_RANGE;
    const distance = this.getDistance();

    if (
      distance >= closest &&
      distance <= farthest &&
      chance(this.getFireballJumpChance())
    ) {
      yield* this.jumpCloser();
    }
  }

  // The normal attack for someone up to LONG_KICK_REACH away
  *longKick() {
    yield* this.attack(Control.MEDIUM_KICK, true);
    yield* this.cancelIntoSpecial();
  }

  // Hits back after blocking an attack
  *counter(guard) {
    const isHeavy =
      this.opponent.states[this.opponent.currentState].attackStrength ===
      FighterAttackStrength.HEAVY;

    yield* this.holdWhile(
      () =>
        this.isInState(blockHitStates) &&
        this.fighter.blockStunTimer - this.time > REVERSAL_LEAD_TIME,
      1000,
      ...guard
    );
    if (this.getDistance() <= this.reversalReach && this.canUseRisingAttack()) {
      yield* this.risingAttack(LIGHT);
      return;
    }

    yield* this.holdWhile(() => this.isInState(blockHitStates), 1000, ...guard);
    const distance = this.getDistance();

    // Heavy attacks take longer to recover from. Lighter ones need a quick
    // answer, or a long one if the opponent has to step in again
    if (!isHeavy && distance <= JAB_REACH) {
      yield* this.attack(Control.LIGHT_PUNCH, true);
      yield* this.finishMove();
    } else if (distance <= this.counterReach) {
      yield* this.longKick();
    } else if (this.isOutranged() && chance(this.settings.punish)) {
      yield* this.jumpCloser(); // Staying here would only get it hit again
    } else if (guard.length > 0) {
      yield* this.guard(300);
    }
  }

  *antiAir() {
    yield* this.holdWhile(
      () => this.getDistance() > ANTI_AIR_DISTANCE && this.isOpponentInAir(),
      1000,
      ...this.waitingControls
    );

    if (this.getOpponentHeight() > LOW_HEIGHT) {
      yield* this.risingAttack(LIGHT);
    } else if (chance(this.settings.guard)) {
      yield* this.guard(200);
    }
  }

  *jumpOverFireball(fireball) {
    // Forward if there is still time for it, else straight up
    const jump = this.fireballJumps.find(
      ({ speed, latest }) => this.getFireballTime(fireball, speed) >= latest
    );

    if (!jump) {
      if (chance(this.settings.guard)) {
        yield* this.guardFireball(fireball);
      }
      return;
    }

    yield* this.holdWhile(
      () => this.getFireballTime(fireball, jump.speed) > jump.earliest,
      3000
    );

    if (jump.isForward) {
      yield* this.jumpCloser();
    } else {
      yield* this.jump();
      yield* this.finishMove();
      yield* this.answerFireballs();
    }
  }

  // Jumps at someone who throws fireballs. From too far away for a jump attack
  // it kicks after landing, they are often still busy with the throw
  *jumpCloser() {
    const [, farthest] = JUMP_IN_RANGE;

    if (this.getDistance() <= farthest) {
      yield* this.jumpIn();
      return;
    }

    yield* this.jump(FORWARD);
    yield* this.finishMove();

    if (
      this.getDistance() <= LONG_KICK_REACH &&
      chance(this.settings.punish)
    ) {
      yield* this.longKick();
    }
  }

  *guardFireball(fireball) {
    yield* this.holdWhile(
      () =>
        fireball.state === FireballState.ACTIVE &&
        this.getFireballTime(fireball) > -300,
      3000,
      BACK,
      Control.DOWN
    );
  }

  // Waits for someone who walks in, and kicks as soon as they are close enough
  *stopApproach() {
    const guard = chance(this.settings.guard) ? [BACK, Control.DOWN] : [];

    yield* this.holdWhile(
      () => this.getDistance() > LONG_KICK_REACH,
      600,
      ...guard
    );
    if (this.getDistance() <= LONG_KICK_REACH) {
      yield* this.longKick();
    }
  }

  *stopGrab() {
    yield* this.stopApproach();
  }

  // Gets away from the Electric Thunder, then kicks from out of its reach
  *avoidThunder() {
    const isOver = () => this.view.state !== FighterState.ELECTRIC_THUNDER;

    yield* this.holdWhile(
      () => this.getDistance() < THUNDER_REACH && !isOver(),
      1500,
      BACK
    );

    if (
      this.getDistance() <= LONG_KICK_REACH &&
      chance(this.settings.punish)
    ) {
      yield* this.longKick();
    } else {
      yield* this.holdWhile(() => !isOver(), 300, BACK, Control.DOWN);
    }
  }

  // Zangief spins over someone who is crouching, but his legs can be kicked
  *duckLariat() {
    yield* this.holdWhile(
      () =>
        this.view.state === FighterState.DOUBLE_LARIAT &&
        this.getDistance() > this.counterReach,
      1500,
      BACK,
      Control.DOWN
    );

    if (
      this.getDistance() <= this.counterReach &&
      chance(this.settings.punish)
    ) {
      yield* this.longKick();
    } else {
      yield* this.guard(200);
    }
  }

  // Hits back after an attack that missed
  *punish() {
    yield* this.holdWhile(() => this.getDistance() > SWEEP_REACH, 300, FORWARD);
    yield* this.holdWhile(
      () => this.getOpponentHeight() > LOW_HEIGHT,
      1000,
      Control.DOWN
    );

    const distance = this.getDistance();
    if (
      distance <= PUNISH_REACH &&
      chance(this.settings.weights[TacticKind.COMBO])
    ) {
      yield* this.combo();
    } else if (distance <= SWEEP_REACH) {
      yield* this.sweep();
    }
  }

  // Goes up with each fireball in a row, but it never becomes predictable
  getFireballJumpChance() {
    const { jumpFireball, adapts } = this.settings;
    const habit = adapts * Math.max(0, this.fireballsInARow - 1);
    return Math.min(jumpFireball + habit, MAX_FIREBALL_JUMP_CHANCE);
  }

  // The pose gives a fireball away, so the reaction time starts with that
  getFireballReaction() {
    if (this.time < this.castTime + this.reactionTime) {
      return;
    }

    const fireball = this.getActiveFireballs().find(
      (fireball) =>
        !this.seenFireballs.has(fireball) && this.getFireballTime(fireball) > 0
    );

    if (!fireball) {
      return;
    }
    this.seenFireballs.add(fireball);
    this.fireballsInARow += 1;

    if (chance(this.getFireballJumpChance())) {
      return this.jumpOverFireball(fireball);
    }
    if (chance(this.settings.guard)) {
      return this.guardFireball(fireball);
    }
  }

  getMoveReaction() {
    const { moveId, state } = this.view;

    if (moveId === this.seenMoveId) {
      return;
    }
    this.seenMoveId = moveId;

    const [, farthestJump] = JUMP_IN_RANGE;
    if (jumpStates.includes(state) && this.getDistance() < farthestJump) {
      if (chance(this.settings.antiAir)) return this.antiAir();
      if (chance(this.settings.guard)) return this.guard();
      return;
    }

    if (
      state === FighterState.WALK_FORWARDS &&
      this.getDistance() < APPROACH_DISTANCE &&
      chance(this.settings.punish)
    ) {
      return this.stopApproach();
    }

    // Blocking doesn't help against these, a kick from out of reach does
    if (grabStates.includes(state) && chance(this.settings.punish)) {
      return this.stopGrab();
    }

    if (!this.opponent.states[state].attackType) {
      return;
    }
    this.fireballsInARow = 0;

    if (state === FighterState.ELECTRIC_THUNDER) {
      return chance(this.settings.guard) ? this.avoidThunder() : undefined;
    }
    if (state === FighterState.DOUBLE_LARIAT) {
      return chance(this.settings.guard) ? this.duckLariat() : undefined;
    }

    // Still coming: block. Already missed: hit back
    const isComing =
      this.opponent.currentState === state && this.opponent.isAttackActive();
    const isMissed =
      !this.opponent.attackStruck &&
      (!isComing || lastingSpecialStates.includes(state));

    if (isMissed && chance(this.settings.punish)) {
      return state === FighterState.TATSUMAKI
        ? this.guard()
        : this.punish();
    }
    if (chance(this.settings.guard)) {
      return this.guard();
    }
  }

  getReaction() {
    const isHelpless = this.isInState(helplessStates);
    const hasJustBeenHit = isHelpless && !this.wasHelpless;
    this.wasHelpless = isHelpless;

    if (hasJustBeenHit) {
      return this.recover();
    }
    if (this.isInState(busyStates)) {
      return; // It will notice once it can move again
    }

    return this.getFireballReaction() ?? this.getMoveReaction();
  }

  // Choosing what to do next

  getTacticWeight({ action, weight, kind, isPassive, isAnswerToFireballs }) {
    const { hitPoints } = gameState.fighters[this.fighter.playerId];
    const lead =
      hitPoints - gameState.fighters[this.opponent.playerId].hitPoints;

    let result = weight * (this.settings.weights[kind] ?? 1);

    if (isPassive && lead > HEALTH_LEAD) result *= PASSIVE_WEIGHT.ahead;
    if (isPassive && lead < -HEALTH_LEAD) result *= PASSIVE_WEIGHT.behind;
    if (isAnswerToFireballs) {
      result *= 1 + this.settings.adapts * 5 * this.fireballsInARow;
    }
    if (this.isOutranged() && this.settings.adapts > 0) {
      result *= OUTRANGED_WEIGHTS[action] ?? 1;
    }
    if (kind === TacticKind.THROW) {
      result *= 1 + this.blockedInARow * THROW_WEIGHT_PER_BLOCK;
    }
    if (kind === TacticKind.GUARD && this.isUnderPressure()) {
      result *= PRESSURE_GUARD_WEIGHT;
    }
    if (this.isLariatNear() && !LARIAT_SAFE_ACTIONS.includes(action)) {
      result *= 1 - this.settings.punish;
    }

    return result;
  }

  // Whoever does it once might go on
  isLariatNear = () => this.time < this.lastLariatTime + LARIAT_CAUTION_TIME;

  isUnderPressure = () =>
    this.time < this.lastAttackTime + PRESSURE_TIME &&
    this.getDistance() < PRESSURE_DISTANCE;

  *pause() {
    const isBlocking = chance(this.settings.guard);

    yield* this.hold(
      randomBetween(this.settings.pause),
      ...(isBlocking ? [BACK, Control.DOWN] : [])
    );
    yield* this.hold(0, ...this.waitingControls);
  }

  *decide() {
    this.updateReactionTime();

    // Turn around first, or the special moves go the wrong way
    if (this.fighter.direction !== this.fighter.getDirection()) {
      yield* this.hold(0);
      return;
    }

    if (this.isOpponentDown()) {
      yield* this.waitForOpponent();
      return;
    }

    const distance = this.getDistance();
    const options = this.tactics
      .filter(({ range: [min, max] }) => distance >= min && distance <= max)
      .map((tactic) => ({ ...tactic, weight: this.getTacticWeight(tactic) }));

    yield* this[pickWeighted(options).action]();
    yield* this.pause();
  }

  update(time) {
    this.time = time.previous;
    this.updateView();
    this.updateBlocked();

    if (this.scene.match.phase !== MatchPhase.FIGHT) {
      this.action = undefined;
      this.press();
    } else {
      this.action = this.getReaction() ?? this.action;

      if (!this.action || this.action.next().done) {
        this.action = this.decide();
        this.action.next();
      }
    }

    setComputerControls(this.fighter.playerId, this.controls);
  }
}
