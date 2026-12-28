import { Camera } from "../engine/Camera.js";
import { getFighterClass } from "../entities/fighters/index.js";
import { createStage } from "../entities/stage/index.js";
import { StatusBar } from "../entities/overlays/StatusBar.js";
import { Announcer } from "../entities/overlays/Announcer.js";
import { ComboCounter } from "../entities/overlays/ComboCounter.js";
import { FpsCounter } from "../entities/overlays/FpsCounter.js";
import { MoveList } from "../entities/overlays/MoveList.js";
import { PauseMenu } from "../entities/overlays/PauseMenu.js";
import { STAGE_MID_POINT, STAGE_PADDING } from "../constants/stage.js";
import { gameState, resetRoundState } from "../state/gameState.js";
import { COMPUTER_ID } from "../constants/computer.js";
import { KO_FREEZE_DELAY } from "../constants/match.js";
import {
  FighterAttackStrength,
  FighterAttackBaseData,
  FIGHTER_HURT_DELAY,
  FighterState,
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
import { createComputerPlayer } from "../engine/createComputerPlayer.js";
import {
  isAnyAttackPressed,
  setComputerPlayers,
} from "../engine/InputHandler.js";
import { isMenuPressed } from "../engine/MenuInput.js";
import {
  pauseMusic,
  playMusic,
  resumeMusic,
  stopMusic,
} from "../engine/soundHandler.js";
import { MenuAction } from "../constants/menu.js";
import { getSecondCostume } from "../utils/recolor.js";

const MUSIC_VOLUME = 0.03;

export class BattleScene {
  fighters = [];
  camera = undefined;
  shadows = [];
  hurtTimer = undefined;
  fighterDrawOrder = [0, 1];
  computer = undefined;
  menu = undefined; // The pause menu

  isPaused = false;
  lastTime = undefined; // When the fight was last updated
  pauseTime = undefined; // When the fight stopped, until it continues
  timePaused = 0; // In total (ms)

  // Without a difficulty, two players fight each other. The actions are for the
  // pause menu: onRestart, onSelect, onSettings and onQuit. After the match,
  // onMatchOver gets the id of the winner, or undefined after a draw
  constructor(difficulty, actions = {}) {
    this.actions = actions;
    gameState.difficulty = difficulty;
    setComputerPlayers(difficulty ? [COMPUTER_ID] : []);

    this.match = new Match(this);

    this.startRound();
    playMusic(this.stage.music, MUSIC_VOLUME);
  }

  getFighterEntity(fighterState, index) {
    const FighterEntityClass = getFighterClass(fighterState.id);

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

    if (gameState.fighters[0].id === gameState.fighters[1].id) {
      this.changeCostume(fighterEntities[0]);
    }

    return fighterEntities;
  }

  async changeCostume(fighter) {
    fighter.image = await getSecondCostume(fighter);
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
    const { score, damage, slide } = FighterAttackBaseData[strength];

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
    } else if (slide) {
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

    this.menu = undefined;
    this.hurtTimer = undefined;
    this.fighterDrawOrder = [0, 1];
    this.stage = createStage(gameState.stageId); // With nothing broken
    this.entities = new EntityList();
    this.fighters = this.getFighterEntities();

    const { difficulty } = gameState;
    this.computer =
      difficulty &&
      createComputerPlayer(this.fighters[COMPUTER_ID], this, difficulty);

    this.camera = new Camera(
      STAGE_MID_POINT + STAGE_PADDING - SCREEN_WIDTH / 2,
      16,
      this.fighters
    );

    this.shadows = this.fighters.map((fighter) => new Shadow(fighter));
    this.moveList = new MoveList(this.fighters, this.match);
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

  // Whoever is held in a throw is drawn first, behind the other one
  updateDrawOrder() {
    const thrown = this.fighters.find(
      (fighter) => fighter.currentState === FighterState.THROWN
    );

    if (thrown) {
      this.fighterDrawOrder = [thrown.playerId, thrown.opponent.playerId];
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
    stopMusic();
  }

  pause = () => {
    if (this.menu) {
      return;
    }

    this.isPaused = true;
    this.pauseTime = this.lastTime;
    this.menu = new PauseMenu({ ...this.actions, onResume: this.resume });
    pauseMusic();
  };

  resume = () => {
    this.isPaused = false;
    this.menu = undefined;
    isAnyAttackPressed(); // The one that closed the menu doesn't come out
    resumeMusic();
  };

  // The time without the pauses, so everything continues where it stopped
  getGameTime({ previous, secondsPassed }) {
    if (this.pauseTime !== undefined) {
      this.timePaused += previous - secondsPassed * 1000 - this.pauseTime;
      this.pauseTime = undefined;
    }
    this.lastTime = previous;

    return { previous: previous - this.timePaused, secondsPassed };
  }

  update(time, ctx) {
    if (!this.menu && isMenuPressed(MenuAction.PAUSE)) {
      this.pause();
    } else if (this.menu) {
      this.menu.update(time);
    }

    if (this.isPaused) {
      return;
    }

    this.updateBattle(this.getGameTime(time), ctx);

    if (this.match.isFinished()) {
      this.actions.onMatchOver?.(this.match.getMatchWinnerId());
    }
  }

  updateBattle(time, ctx) {
    this.computer?.update(time);
    this.updateFighters(time, ctx);
    this.updateDrawOrder();
    this.updateShadows(time, ctx);
    this.moveList.update(time);
    this.stage.update(time, this);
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
    this.moveList.draw(ctx); // Behind the fighters, so it never hides them
    this.drawShadows(ctx);
    this.drawFighters(ctx);
    this.entities.draw(ctx, this.camera);
    this.stage.drawForeground(ctx, this.camera);
    this.drawOverlays(ctx);
    this.menu?.draw(ctx);
  }
}
