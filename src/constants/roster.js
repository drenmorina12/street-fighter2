import { FighterId } from "./fighter.js";

export const ROSTER_COLUMNS = 4;

// Everyone on the character select, in the order of its grid. The ones without
// a class in entities/fighters can't be picked yet.
// - name, portrait: in character-select-world-warrior.png
// - versusName, versusPortrait: in champion-edition.png
// - winPortrait, beatenPortraits: in portraits-world-warrior.png
// - secondCostume: the colors of all portraits when the opponent is the same
//   fighter, they match the second costume of the sprites
// - keptAreas: faces in each image where the colors stay the same, for eyes,
//   teeth and blood
// prettier-ignore
export const roster = [
  {
    id: FighterId.RYU,
    name: [40, 254, 47, 15],
    portrait: [15, 153, 96, 96],
    versusName: [423, 37, 47, 15],
    versusPortrait: [386, 138, 128, 128],
    winPortrait: [131, 0, 128, 112],
    beatenPortraits: [
      [260, 0, 128, 112],
      [389, 0, 128, 112],
      [518, 0, 128, 112],
    ],
    winQuote: ["YOU MUST DEFEAT SHENG LONG", "TO STAND A CHANCE."],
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
    keptAreas: {
      "character-select": [[45, 191, 40, 10]],
      versus: [[442, 190, 44, 32]],
      portraits: [
        [187, 38, 44, 42],
        [316, 38, 44, 42],
        [445, 38, 44, 42],
        [574, 38, 44, 42],
      ],
    },
  },
  {
    id: "E.Honda",
    name: [121, 254, 95, 15],
    portrait: [121, 153, 96, 96],
    versusName: [536, 37, 95, 15],
    versusPortrait: [515, 138, 128, 128],
    winPortrait: [130, 226, 128, 104],
    beatenPortraits: [
      [258, 234, 127, 96],
      [386, 234, 127, 96],
      [514, 234, 127, 96],
    ],
    winQuote: ["CAN'T YOU DO BETTER", "THAN THAT?"],
  },
  {
    id: "Blanka",
    name: [226, 254, 96, 15],
    portrait: [226, 153, 96, 96],
    versusName: [398, 54, 96, 15],
    versusPortrait: [644, 138, 128, 128],
    winPortrait: [131, 441, 125, 95],
    beatenPortraits: [
      [257, 441, 125, 95],
      [383, 436, 124, 100],
      [508, 436, 124, 100],
    ],
    winQuote: ["SEEING YOU IN ACTION", "IS A JOKE!"],
  },
  {
    id: FighterId.GUILE,
    name: [343, 254, 74, 15],
    portrait: [332, 153, 96, 96],
    versusName: [544, 54, 74, 15],
    versusPortrait: [773, 138, 128, 128],
    winPortrait: [131, 641, 128, 112],
    beatenPortraits: [
      [260, 641, 108, 112],
      [369, 641, 108, 112],
      [478, 641, 108, 112],
    ],
    winQuote: ["ARE YOU MAN ENOUGH", "TO FIGHT WITH ME?"],
    secondCostume: [
      [0xa8c888, 0x70c0f0],
      [0x88a860, 0x4090f0],
      [0x608840, 0x2060d0],
      [0x508850, 0x2060d0],
      [0x306030, 0x103090],
      [0x104010, 0x102060],
    ],
  },
  {
    id: FighterId.KEN,
    name: [38, 380, 50, 15],
    portrait: [15, 279, 96, 96],
    versusName: [423, 71, 50, 15],
    versusPortrait: [386, 267, 128, 128],
    winPortrait: [131, 113, 128, 112],
    beatenPortraits: [
      [260, 113, 128, 112],
      [389, 113, 128, 112],
      [518, 113, 128, 112],
    ],
    winQuote: ["ATTACK ME IF YOU DARE,", "I WILL CRUSH YOU!"],
    secondCostume: [
      [0xf80000, 0x8830f8],
      [0xd80000, 0x7010c8],
      [0xb80000, 0x6000b8],
      [0x980000, 0x500088],
      [0x700000, 0x400060],
    ],
    keptAreas: {
      portraits: [
        [316, 151, 44, 42],
        [445, 151, 44, 42],
        [574, 151, 44, 42],
      ],
    },
  },
  {
    id: "Chun Li",
    name: [121, 380, 95, 15],
    portrait: [121, 279, 96, 96],
    versusName: [536, 71, 95, 15],
    versusPortrait: [515, 267, 128, 128],
    winPortrait: [131, 332, 128, 103],
    beatenPortraits: [
      [513, 331, 128, 104],
      [642, 331, 125, 104],
      [768, 331, 128, 104],
    ],
    winQuote: ["I'M THE STRONGEST WOMAN", "IN THE WORLD!"],
  },
  {
    id: "Zangief",
    name: [227, 380, 95, 15],
    portrait: [227, 279, 96, 96],
    versusName: [401, 88, 95, 15],
    versusPortrait: [644, 267, 128, 128],
    winPortrait: [131, 544, 128, 96],
    beatenPortraits: [
      [260, 537, 128, 103],
      [389, 544, 128, 96],
      [518, 537, 128, 103],
    ],
    winQuote: ["MY STRENGTH IS MUCH", "GREATER THAN YOURS!"],
  },
  {
    id: "Dhalsim",
    name: [333, 380, 95, 15],
    portrait: [333, 279, 96, 96],
    versusName: [530, 88, 95, 15],
    versusPortrait: [773, 267, 128, 128],
    winPortrait: [131, 754, 128, 112],
    beatenPortraits: [
      [260, 755, 128, 111],
      [389, 760, 128, 106],
      [518, 754, 128, 112],
    ],
    winQuote: ["I WILL MEDITATE", "AND THEN DESTROY YOU."],
  },
];
