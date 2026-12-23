import { HEALTH_CRITICAL_HIT_POINTS } from "../../../constants/battle.js";
import {
  FighterAttackStrength,
  FighterAttackType,
  FighterHurtBox,
  FighterHurtBy,
} from "../../../constants/fighter.js";
import {
  hadoukenVelocity,
  FireballState,
  FireballCollidedState,
} from "../../../constants/fireball.js";
import { ENABLE_DEBUG, FRAME_TIME } from "../../../constants/game.js";
import {
  getActualBoxDimensions,
  boxOverlap,
} from "../../../utils/collisions.js";
import * as DEBUG from "../../../utils/entityDebug.js";

// prettier-ignore
const frames = new Map([
  ['hadoken-fireball-1', [[[400, 2756, 43, 32], [25, 16]], [-15, -13, 30, 24], [-28, -20, 56, 38]]],
  ['hadoken-fireball-2', [[[460, 2761, 56, 28], [37, 14]], [-15, -13, 30, 24], [-28, -20, 56, 38]]],
  ['hadoken-fireball-3', [[[0, 0, 0, 0], [0, 0]], [-15, -13, 30, 24], [-28, -20, 56, 38]]],

  ['hadoken-collide-1', [[[543, 2767, 26, 20], [13, 10]], [0, 0, 0, 0]]],
  ['hadoken-collide-2', [[[590, 2766, 15, 25], [9, 13]], [0, 0, 0, 0]]],
  ['hadoken-collide-3', [[[625, 2764, 28, 28], [26, 14]], [0, 0, 0, 0]]],
])

const animations = {
  [FireballState.ACTIVE]: [
    ["hadoken-fireball-1", 2],
    ["hadoken-fireball-3", 2],
    ["hadoken-fireball-2", 2],
    ["hadoken-fireball-3", 2],
  ],
  [FireballState.COLLIDED]: [
    ["hadoken-collide-1", 9],
    ["hadoken-collide-2", 5],
    ["hadoken-collide-3", 9],
  ],
};

// - spawnOffset: where it appears, seen from the fighter
// - velocity: depends on the button
const hadouken = {
  imageName: "ken",
  frames,
  animations,
  spawnOffset: { x: 76, y: -57 },
  velocity: hadoukenVelocity,
};

export class Fireball {
  animationFrame = 0;
  state = FireballState.ACTIVE;
  hasLaunched = false;

  constructor(args, time, entityList, type = hadouken) {
    const [fighter, button] = args;

    this.image = document.querySelector(`img[alt="${type.imageName}"]`);
    this.frames = type.frames;
    this.animations = type.animations;
    this.spawnOffset = type.spawnOffset;

    this.fighter = fighter;
    this.entityList = entityList;
    this.velocity = type.velocity[button];
    this.direction = this.fighter.direction;
    this.position = {
      x: this.fighter.position.x + this.spawnOffset.x * this.direction,
      y: this.fighter.position.y + this.spawnOffset.y,
    };
    this.animationTimer = time.previous;
  }

  getFrameKey = () => this.animations[this.state][this.animationFrame][0];
  getFrameDelay = () => this.animations[this.state][this.animationFrame][1];
  getHitBox = () => this.frames.get(this.getFrameKey())[1];

  hasCollidedWithOpponent(hitBox) {
    if (!this.fighter.opponent.canBeHitByFireball()) {
      return;
    }

    for (const [, hurtBox] of Object.entries(
      this.fighter.opponent.boxes.hurt
    )) {
      const [x, y, width, height] = hurtBox;
      const actualOpponentHurtBox = getActualBoxDimensions(
        this.fighter.opponent.position,
        this.fighter.opponent.direction,
        { x, y, width, height }
      );

      if (boxOverlap(hitBox, actualOpponentHurtBox)) {
        return FireballCollidedState.OPPONENT;
      }
    }
  }

  hasCollidedWithOtherFireball(hitBox) {
    const otherFireballs = this.entityList.entities.filter(
      (fireball) => fireball instanceof Fireball && fireball !== this
    );

    if (otherFireballs.length === 0) {
      return;
    }

    for (const fireball of otherFireballs) {
      const [x, y, width, height] = fireball.getHitBox();
      const otherActualHitBox = getActualBoxDimensions(
        fireball.position,
        fireball.direction,
        {
          x,
          y,
          width,
          height,
        }
      );

      if (boxOverlap(hitBox, otherActualHitBox)) {
        return FireballCollidedState.FIREBALL;
      }
    }
  }

  hasCollided() {
    const [x, y, width, height] = this.getHitBox();
    const actualHitBox = getActualBoxDimensions(this.position, this.direction, {
      x,
      y,
      width,
      height,
    });

    return (
      this.hasCollidedWithOpponent(actualHitBox) ??
      this.hasCollidedWithOtherFireball(actualHitBox)
    );
  }

  // The fireball appears at arm's length, so an opponent standing closer than
  // that is already behind it. Move it back to them and return true if so
  hasHitAtLaunch() {
    if (this.hasLaunched) {
      return false;
    }
    this.hasLaunched = true;

    const [x, y, width, height] = this.getHitBox();
    const launchBox = getActualBoxDimensions(this.position, this.direction, {
      x: -this.spawnOffset.x,
      y,
      width: this.spawnOffset.x + x + width,
      height,
    });

    if (!this.hasCollidedWithOpponent(launchBox)) {
      return false;
    }

    const distance =
      (this.fighter.opponent.position.x - this.fighter.position.x) *
      this.direction;

    this.position.x =
      this.fighter.position.x +
      Math.min(this.spawnOffset.x, distance) * this.direction;
    return true;
  }

  updateMovement(time, camera) {
    if (this.state !== FireballState.ACTIVE) {
      return;
    }

    this.position.x += this.velocity * this.direction * time.secondsPassed;

    if (
      this.position.x - camera.position.x > 384 + 56 ||
      this.position.x - camera.position.x < -56
    ) {
      this.entityList.remove(this);
    }

    const hasCollided = this.hasHitAtLaunch()
      ? FireballCollidedState.OPPONENT
      : this.hasCollided();
    if (!hasCollided) {
      return;
    }

    this.state = FireballState.COLLIDED;
    this.animationFrame = 0;
    this.animationTimer = time.previous + this.getFrameDelay() * FRAME_TIME;

    if (hasCollided !== FireballCollidedState.OPPONENT) {
      return;
    }

    this.fighter.opponent.handleAttackHit(
      time,
      FighterAttackStrength.HEAVY,
      FighterAttackType.PUNCH,
      undefined,
      FighterHurtBox.HEAD,
      FighterHurtBy.FIREBALL
    );
  }

  updateAnimation(time) {
    if (time.previous < this.animationTimer) {
      return;
    }

    this.animationFrame += 1;
    if (this.animationFrame >= this.animations[this.state].length) {
      this.animationFrame = 0;
      if (this.state === FireballState.COLLIDED) {
        this.entityList.remove(this);
      }
    }

    this.animationTimer = time.previous + this.getFrameDelay() * FRAME_TIME;
  }

  update(time, _, camera) {
    this.updateMovement(time, camera);
    this.updateAnimation(time);
  }

  draw(ctx, camera) {
    const [[[x, y, width, height], [originX, originY]], collisionDimensions] =
      this.frames.get(this.getFrameKey());

    ctx.scale(this.direction, 1);
    ctx.drawImage(
      this.image,
      x,
      y,
      width,
      height,
      Math.floor((this.position.x - camera.position.x) * this.direction) -
        originX,
      Math.floor(this.position.y - camera.position.y) - originY,
      width,
      height
    );
    ctx.setTransform(1, 0, 0, 1, 0, 0);

    if (!ENABLE_DEBUG) return;

    DEBUG.drawBox(
      ctx,
      camera,
      this.position,
      this.direction,
      collisionDimensions,
      "#FF0000"
    );
    DEBUG.drawCross(ctx, camera, this.position, "#FFF");
  }
}
