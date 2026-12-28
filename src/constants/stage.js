export const STAGE_FLOOR = 216;

export const STAGE_WIDTH = 768;
export const STAGE_HEIGHT = 256;
export const STAGE_MID_POINT = STAGE_WIDTH / 2;
export const STAGE_PADDING = 256;

export const SCROLL_BOUNDRY = 100;
export const SCROLL_SPEED = 720; // At most, faster than anyone can move

export const StageId = {
  RYU: "ryu",
  KEN: "ken",
  GUILE: "guile",
  BLANKA: "blanka",
  DHALSIM: "dhalsim",
  ZANGIEF: "zangief",
};

// In the order of the stage select. The announcer says the country
export const stages = [
  { id: StageId.RYU, name: "RYU", country: "japan" },
  { id: StageId.KEN, name: "KEN", country: "usa" },
  { id: StageId.GUILE, name: "GUILE", country: "usa" },
  { id: StageId.BLANKA, name: "BLANKA", country: "brazil" },
  { id: StageId.DHALSIM, name: "DHALSIM", country: "india" },
  { id: StageId.ZANGIEF, name: "ZANGIEF", country: "ussr" },
];
