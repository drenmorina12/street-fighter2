import { FighterId } from "./fighter.js";

export const ROSTER_COLUMNS = 4;

// Everyone on the character select, in the order of its grid. The ones without
// a class in entities/fighters can't be picked yet.
// - name, portrait: in character-select-world-warrior.png
// - versusName, versusPortrait: in champion-edition.png
// - secondCostume: the colors of both portraits when the opponent is the same
//   fighter, they match the second costume of the sprites
// prettier-ignore
export const roster = [
  {
    id: FighterId.RYU,
    name: [40, 254, 47, 15],
    portrait: [15, 153, 96, 96],
    versusName: [423, 37, 47, 15],
    versusPortrait: [386, 138, 128, 128],
    secondCostume: [
      [0xf8f8f8, 0xafccf3],
      [0xd8d8b8, 0x82b1e6],
      [0xb8d8b8, 0x82b1e6],
      [0xb8a888, 0x6195d9],
      [0x88a888, 0x6195d9],
      [0xa88870, 0x0067be],
      [0x708870, 0x0067be],
      [0x706050, 0x011ca1],
      [0xf80000, 0xdb6762],
      [0xb80000, 0xa3312a],
    ],
  },
  {
    id: "E.Honda",
    name: [121, 254, 95, 15],
    portrait: [121, 153, 96, 96],
    versusName: [536, 37, 95, 15],
    versusPortrait: [515, 138, 128, 128],
  },
  {
    id: "Blanka",
    name: [226, 254, 96, 15],
    portrait: [226, 153, 96, 96],
    versusName: [398, 54, 96, 15],
    versusPortrait: [644, 138, 128, 128],
  },
  {
    id: "Guile",
    name: [343, 254, 74, 15],
    portrait: [332, 153, 96, 96],
    versusName: [544, 54, 74, 15],
    versusPortrait: [773, 138, 128, 128],
  },
  {
    id: FighterId.KEN,
    name: [38, 380, 50, 15],
    portrait: [15, 279, 96, 96],
    versusName: [423, 71, 50, 15],
    versusPortrait: [386, 267, 128, 128],
    secondCostume: [
      [0xf80000, 0x8830f8],
      [0xd80000, 0x7010c8],
      [0xb80000, 0x6000b8],
      [0x980000, 0x500088],
      [0x700000, 0x400060],
    ],
  },
  {
    id: "Chun Li",
    name: [121, 380, 95, 15],
    portrait: [121, 279, 96, 96],
    versusName: [536, 71, 95, 15],
    versusPortrait: [515, 267, 128, 128],
  },
  {
    id: "Zangief",
    name: [227, 380, 95, 15],
    portrait: [227, 279, 96, 96],
    versusName: [401, 88, 95, 15],
    versusPortrait: [644, 267, 128, 128],
  },
  {
    id: "Dhalsim",
    name: [333, 380, 95, 15],
    portrait: [333, 279, 96, 96],
    versusName: [530, 88, 95, 15],
    versusPortrait: [773, 267, 128, 128],
  },
];
