import { Camera } from "../engine/Camera.js";
import { Ken, Ryu } from "../entities/fighters/index.js";
import { KenStage } from "../entities/stage/KenStage.js";
import { StatusBar } from "../entities/overlays/StatusBar.js";
import { Announcer } from "../entities/overlays/Announcer.js";
import { ComboCounter } from "../entities/overlays/ComboCounter.js";
import { FpsCounter } from "../entities/overlays/FpsCounter.js";
import { STAGE_MID_POINT, STAGE_PADDING } from "../constants/stage.js";
import { gameState, resetRoundState } from "../state/gameState.js";
import { COMPUTER_ID } from "../constants/computer.js";
import { KO_FREEZE_DELAY } from "../constants/match.js";
import {
  FighterAttackStrength,
  FighterId,
  FighterAttackBaseData,
  FIGHTER_HURT_DELAY,
  BLOCK_DAMAGE_MULTIPLIER,
  BLOCK_SCORE_MULTIPLIER,
} from "../constants/fighter.js";
import {
  LightHitSplash,
  MediumHitSplash,
  HeavyHitSplash,
  BlockSplash,
  Shadow,
} from "../entities/fighters/shared/index.js";
import { FRAME_TIME, SCREEN_WIDTH } from "../constants/game.js";
import { EntityList } from "../engine/EntityList.js";
import { Match } from "../engine/Match.js";
import { pollControl } from "../engine/controlHistory.js";
import { ComputerPlayer } from "../engine/ComputerPlayer.js";
import { setComputerPlayers } from "../engine/InputHandler.js";
import { stopSound } from "../engine/soundHandler.js";

export class BattleScene {
  fighters = [];
  camera = undefined;
  shadows = [];
  hurtTimer = undefined;
  fighterDrawOrder = [0, 1];
  computer = undefined;

  // Without a difficulty, two players fight each other
  constructor(difficulty) {
    gameState.difficulty = difficulty;
    setComputerPlayers(difficulty ? [COMPUTER_ID] : []);

    this.stage = new KenStage();
    this.match = new Match(this);

    this.startRound();
  }

  getFighterEntityClass(id) {
    switch (id) {
      case FighterId.RYU:
        return Ryu;
      case FighterId.KEN:
        return Ken;
      default:
        throw new Error("Unimplemented fighter entity request!");
    }
  }

  getFighterEntity(fighterState, index) {
    const FighterEntityClass = this.getFighterEntityClass(fighterState.id);

    return new FighterEntityClass(
      index,
      this.handleAttackHit.bind(this),
      this.entities
    );
  }

  getFighterEntities() {
    const fighterEntities = gameState.fighters.map(
      this.getFighterEntity.bind(this)
    );

    fighterEntities[0].opponent = fighterEntities[1];
    fighterEntities[1].opponent = fighterEntities[0];

    return fighterEntities;
  }

  getHitSplashClass(strength) {
    switch (strength) {
      case FighterAttackStrength.LIGHT:
        return LightHitSplash;
      case FighterAttackStrength.MEDIUM:
        return MediumHitSplash;
      case FighterAttackStrength.HEAVY:
        return HeavyHitSplash;
      default:
        throw new Error("Unknown strength requested!");
    }
  }

  // Returns true if the hit was a KO
  handleAttackHit(time, attackerId, victimId, position, strength, isBlocked) {
    const { score, damage } = FighterAttackBaseData[strength];

    gameState.fighters[attackerId].score += Math.floor(
      score * (isBlocked ? BLOCK_SCORE_MULTIPLIER : 1)
    );

    const victim = gameState.fighters[victimId];
    victim.hitPoints = Math.max(
      isBlocked ? 1 : 0, // Blocked hits can't KO
      victim.hitPoints -
        Math.floor(damage * (isBlocked ? BLOCK_DAMAGE_MULTIPLIER : 1))
    );
    const isKo = victim.hitPoints === 0;

    if (isKo) {
      this.hurtTimer = time.previous + KO_FREEZE_DELAY;
    } else if (strength !== FighterAttackStrength.THROW) {
      this.hurtTimer = time.previous + FIGHTER_HURT_DELAY * FRAME_TIME;
    }
    this.fighterDrawOrder = [victimId, attackerId]; // The attacker is drawn last, on top of the victim
    if (!position) {
      return isKo;
    }

    this.entities.add(
      isBlocked ? BlockSplash : this.getHitSplashClass(strength),
      time,
      position.x,
      position.y,
      attackerId
    );

    return isKo;
  }

  startRound() {
    resetRoundState();

    this.hurtTimer = undefined;
    this.fighterDrawOrder = [0, 1];
    this.entities = new EntityList();
    this.fighters = this.getFighterEntities();

    const { difficulty } = gameState;
    this.computer =
      difficulty &&
      new ComputerPlayer(this.fighters[COMPUTER_ID], this, difficulty);

    this.camera = new Camera(
      STAGE_MID_POINT + STAGE_PADDING - SCREEN_WIDTH / 2,
      16,
      this.fighters
    );

    this.shadows = this.fighters.map((fighter) => new Shadow(fighter));
    this.overlays = [
      new StatusBar(),
      new ComboCounter(this.fighters),
      new Announcer(this.match),
      new FpsCounter(),
    ];
  }

  updateFighters(time, ctx) {
    for (const fighter of this.fighters) {
      pollControl(time, fighter.playerId, fighter.direction);

      if (time.previous < this.hurtTimer) {
        fighter.updateHurtShake(time, this.hurtTimer);
      } else {
        fighter.update(time, ctx, this.camera);
      }
    }
  }

  updateShadows(time, ctx) {
    for (const shadow of this.shadows) {
      shadow.update(time, ctx, this.camera);
    }
  }

  updateOverlays(time, ctx) {
    for (const overlay of this.overlays) {
      overlay.update(time, ctx, this.camera);
    }
  }

  stop() {
    stopSound(this.stage.music);
  }

  update(time, ctx) {
    this.computer?.update(time);
    this.updateFighters(time, ctx);
    this.updateShadows(time, ctx);
    this.stage.update(time);
    this.entities.update(time, ctx, this.camera);
    this.camera.update(time, ctx);
    this.match.update(time);
    this.updateOverlays(time, ctx);
  }

  drawFighters(ctx) {
    for (const fighterId of this.fighterDrawOrder) {
      this.fighters[fighterId].draw(ctx, this.camera);
    }
  }

  drawShadows(ctx) {
    for (const shadow of this.shadows) {
      shadow.draw(ctx, this.camera);
    }
  }

  drawOverlays(ctx) {
    for (const overlay of this.overlays) {
      overlay.draw(ctx, this.camera);
    }
  }

  draw(ctx) {
    this.stage.drawBackground(ctx, this.camera);
    this.drawShadows(ctx);
    this.drawFighters(ctx);
    this.entities.draw(ctx, this.camera);
    this.stage.drawForeground(ctx, this.camera);
    this.drawOverlays(ctx);
  }
}
