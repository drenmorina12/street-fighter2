import { StageId } from "../../constants/stage.js";
import { BlankaStage } from "./BlankaStage.js";
import { DhalsimStage } from "./DhalsimStage.js";
import { GuileStage } from "./GuileStage.js";
import { KenStage } from "./KenStage.js";
import { RyuStage } from "./RyuStage.js";

const stageClasses = {
  [StageId.RYU]: RyuStage,
  [StageId.KEN]: KenStage,
  [StageId.GUILE]: GuileStage,
  [StageId.BLANKA]: BlankaStage,
  [StageId.DHALSIM]: DhalsimStage,
};

export function createStage(id) {
  if (!stageClasses[id]) {
    throw new Error("Unimplemented stage requested!");
  }

  return new stageClasses[id]();
}
